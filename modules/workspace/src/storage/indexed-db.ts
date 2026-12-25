import { z } from "zod";

const name = z.string().trim().min(1);
const content = z.string().min(1);
const revision = z.int().positive();
const snapshot = z.strictObject({ revision, content });
const command = z.strictObject({
  name,
  base: z.int().nonnegative(),
  content,
  checkpoint: name.optional(),
});
type Snapshot = z.infer<typeof snapshot>;
const drafts = "drafts",
  points = "checkpoints";

export function openWorkspace(factory: IDBFactory) {
  return new Promise<ReturnType<typeof connect>>((resolve, reject) => {
    const open = factory.open("visual-workspace", 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore(drafts);
      open.result.createObjectStore(points);
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => resolve(connect(open.result));
  });
}

function connect(db: IDBDatabase) {
  db.onversionchange = () => db.close();

  function readRecord(store: string, key: IDBValidKey) {
    return new Promise<Snapshot | undefined>((resolve, reject) => {
      const tx = db.transaction(store);
      const request = tx.objectStore(store).get(key);
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => {
        const result: unknown = request.result;
        if (result === undefined) {
          resolve(undefined);
          return;
        }
        const parsed = snapshot.safeParse(result);
        if (parsed.success) resolve(parsed.data);
        else reject(parsed.error);
      };
    });
  }

  function keys(store: string) {
    return new Promise<IDBValidKey[]>((resolve, reject) => {
      const tx = db.transaction(store);
      const request = tx.objectStore(store).getAllKeys();
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => resolve(request.result);
    });
  }

  async function save(input: unknown) {
    const edit = command.parse(input);
    const next = snapshot.parse({
      revision: edit.base + 1,
      content: edit.content,
    });
    return new Promise<Snapshot>((resolve, reject) => {
      const tx = db.transaction(
        edit.checkpoint ? [drafts, points] : [drafts],
        "readwrite",
      );
      let failure: unknown;
      tx.onabort = () => reject(failure ?? tx.error);
      tx.oncomplete = () => resolve(next);
      const heads = tx.objectStore(drafts);
      const current = heads.get(edit.name);
      current.onsuccess = () => {
        try {
          const prior = snapshot.optional().parse(current.result);
          if ((prior?.revision ?? 0) !== edit.base)
            throw new DOMException(
              "Workspace changed. Keep your edit as a copy.",
              "ConflictError",
            );
          heads.put(next, edit.name);
          if (edit.checkpoint)
            tx.objectStore(points).add(next, [edit.name, edit.checkpoint]);
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
    });
  }

  return {
    save,
    async read(key: unknown) {
      return readRecord(drafts, name.parse(key));
    },
    async restore(source: unknown, label: unknown, destination: unknown) {
      const saved = await readRecord(points, [
        name.parse(source),
        name.parse(label),
      ]);
      if (!saved) throw new RangeError("Unknown checkpoint");
      return save({ name: destination, base: 0, content: saved.content });
    },
    async names() {
      return name.array().parse(await keys(drafts));
    },
    async checkpoints(key: unknown) {
      const target = name.parse(key);
      const all = z
        .tuple([name, name])
        .array()
        .parse(await keys(points));
      return all
        .filter(([owner]) => owner === target)
        .map(([, label]) => label);
    },
    close: () => db.close(),
  };
}
