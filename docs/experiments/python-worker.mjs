import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = process.argv[2];
const profile = mkdtempSync(join(tmpdir(), "python-lesson-"));
const worker = `import {loadPyodide} from "/pyodide.mjs";
const py=await loadPyodide({indexURL:location.origin+"/"});
onmessage=({data})=>{
 if(data==="busy"){postMessage("starting");py.runPython("sum(range(50000000))");return}
 const t=performance.now();
 const answer=py.runPython("sum([25, 50, 125])");
 postMessage({answer,elapsed:performance.now()-t,storage:typeof indexedDB,network:typeof fetch});
};
postMessage("ready");`;
const page = `<img src="/hold"><script>
const runs=[];
function launch(){
 const t=performance.now();
 const w=new Worker("/trial.mjs",{type:"module"});
 const report=data=>fetch("/result",{method:"POST",body:JSON.stringify(data)});
 w.onerror=e=>report({error:e.message});
 let ready;
 w.onmessage=({data})=>{
 if(data==="ready"){ready=performance.now()-t;w.postMessage("compute");return}
 if(data==="starting"){w.terminate();launch();return}
 runs.push({...data,ready});
 if(runs.length===1)w.postMessage("busy");
 else{w.terminate();report(runs)}
 };
}
launch();
</script>`;
const types = {
  "pyodide.mjs": "text/javascript",
  "pyodide.asm.mjs": "text/javascript",
  "pyodide.asm.wasm": "application/wasm",
  "python_stdlib.zip": "application/zip",
  "pyodide-lock.json": "application/json",
};
const assets = new Map(
  Object.entries(types).map(([name, type]) => [
    "/" + name,
    [type, readFileSync(join(root, name))],
  ]),
);
assets.set("/trial.mjs", ["text/javascript", worker]);
assets.set("/", ["text/html", page]);
let hold, result;
const server = createServer((req, res) => {
  if (req.url === "/hold") {
    hold = res;
    return;
  }
  if (req.url === "/result") {
    let value = "";
    req.on("data", (chunk) => (value += chunk));
    req.on("end", () => {
      result = value;
      res.end();
      hold?.end();
    });
    return;
  }
  const file = assets.get(req.url);
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "Content-Type": file[0] });
  res.end(file[1]);
});
server.listen(0, "127.0.0.1", async () => {
  try {
    await new Promise((resolve, reject) => {
      const edge = spawn(
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        [
          "--headless=new",
          "--disable-background-networking",
          "--no-first-run",
          "--disable-extensions",
          "--disable-gpu",
          "--dump-dom",
          "--timeout=20000",
          "--user-data-dir=" + profile,
          "http://127.0.0.1:" + server.address().port,
        ],
        { windowsHide: true, stdio: "ignore", timeout: 30000 },
      );
      edge.on("error", reject);
      edge.on("exit", resolve);
    });
    console.log(result);
    assert.ok(result);
    const runs = JSON.parse(result);
    assert.deepEqual(
      runs.map((r) => r.answer),
      [200, 200],
    );
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
