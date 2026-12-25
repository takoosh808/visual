import { createServer } from "node:http";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const results = [];
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "lesson-"));
const html = `<body>pending<img src='/hold'><script>
const req=indexedDB.open("lesson",1)
req.onupgradeneeded=()=>req.result.createObjectStore("work")
req.onerror=()=>document.body.textContent=req.error.name
req.onsuccess=()=>{
 const db=req.result
 const read=label=>{
 const q=db.transaction("work").objectStore("work").get(1)
 q.onsuccess=()=>fetch("/result",{method:"POST",body:label+JSON.stringify(q.result)})
 }
 const t=db.transaction("work","readwrite")
 const s=t.objectStore("work")
 s.get(1).onsuccess=e=>{
 if(e.target.result){t.oncomplete=()=>read("REOPEN ");return}
 s.put({revision:1,attempts:[150,75]},1)
 t.oncomplete=()=>{
 const u=db.transaction("work","readwrite")
 u.onabort=()=>read("ABORT ")
 u.objectStore("work").put({revision:2,attempts:[100,75]},1).onsuccess=()=>u.abort()
 }
 }
}
</script>`;
let waiting;
const server = createServer((req, res) => {
  if (req.url === "/hold") {
    waiting = res;
    return;
  }
  if (req.url === "/result") {
    let value = "";
    req.on("data", (b) => (value += b));
    req.on("end", () => {
      results.push(value);
      console.log(value);
      res.end();
      waiting.end();
    });
    return;
  }
  res.setHeader("Content-Type", "text/html");
  res.end(html);
});
server.listen(0, "127.0.0.1", async () => {
  for (let i = 0; i < 2; i++)
    await new Promise((resolve) => {
      const edge = spawn(
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        [
          "--headless=new",
          "--disable-background-networking",
          "--no-first-run",
          "--disable-extensions",
          "--disable-gpu",
          "--dump-dom",
          "--timeout=8000",
          "--user-data-dir=" + dir,
          "http://127.0.0.1:" + server.address().port,
        ],
        { windowsHide: true, stdio: "ignore" },
      );
      edge.on("exit", resolve);
    });
  server.close();
  assert.deepEqual(results, [
    'ABORT {"revision":1,"attempts":[150,75]}',
    'REOPEN {"revision":1,"attempts":[150,75]}',
  ]);
});
