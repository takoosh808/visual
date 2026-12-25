# Browser autosave and classroom recovery

An autosave can recover a draft after a reload. A checkpoint can recover an earlier experiment after a mistaken edit. Both can disappear together when someone clears site data. For a student changing lab computers, the recovery path is an export kept outside the browser's site storage. [WHATWG Storage Standard, persistence and clearing](https://storage.spec.whatwg.org/)

## What each API provides

- **IndexedDB** can commit a revision and its experiment index entry together. A disk error at commit aborts the transaction. The transaction's `complete` event signals success, even though individual requests may have succeeded earlier. The `strict` durability option is a hint. [W3C IndexedDB 3, transactions and commit](https://www.w3.org/TR/IndexedDB-3/)
- **Web Storage** exposes string keys and values. The HTML standard advises assuming no locking between tabs. Access can throw `SecurityError`, and writes can throw `QuotaExceededError`. A last-opened experiment ID is a possible use if the app can recover when that hint is missing or stale. [WHATWG HTML, Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html)
- **Origin private file system (OPFS)** provides a directory tree through `navigator.storage.getDirectory()`. Files live in a storage bucket and may be inaccessible through the operating system's file manager. A large dataset could live here, but a portable export would still need to include the dataset or identify exactly how to restore it. [WHATWG File System, section 3](https://fs.spec.whatwg.org/)

## Quota and retention

`navigator.storage.estimate()` reports approximate usage and quota. Treat these as advance warning only. Best-effort data can be evicted under storage pressure. Check the result of `persist()` before reporting that persistence was granted. Users can still clear persistent data. [WHATWG Storage Standard, sections 6–8](https://storage.spec.whatwg.org/)

## Proposed recovery checks

These are candidate acceptance tests for any implementation. No storage API or save interval is selected here.

1. Edit experiment A, switch to B before A finishes saving, then reload. Verify each draft belongs to its original experiment ID. Show “Saved in this browser” only for a committed revision that still matches the editor.
2. Open the same experiment in two tabs. Save in one, then save a stale edit in the other. Compare the base revision and update the head in one atomic operation. Offer to keep the conflicting edit as a copy.
3. Create a named checkpoint, edit again, then interrupt a save. Reopen the last committed draft and verify the checkpoint still restores independently. Restore into a copy to preserve subsequent work.
4. Block storage access or exhaust quota. Keep the current edit in memory, mark it unsaved, and offer retry and export directly from memory. Warn that closing the tab can lose pending changes.
5. Export a named experiment with its draft, checkpoints, inputs, and any required datasets. Import into a clean browser profile and compare the restored experiment and results. Reject malformed or unsupported versions before modifying existing work.
