// Probe: which descendants of a node holder outlive a kill of the holder ALONE (TerminateProcess)?
// Shapes: (a) node -> node (direct), (b) node -> cmd /c node (grandchild through cmd), (c) node -> node -> node (grandchild through node),
// (d) node -> detached node. Prints, per shape, whether each descendant is alive 1.5 s after the holder's kill.
'use strict';
const { spawn, spawnSync } = require('child_process');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SLEEPER = "setTimeout(()=>{},30000)";
const shapes = {
  a_direct: `const c=require('child_process').spawn(process.execPath,['-e',${JSON.stringify(SLEEPER)}],{stdio:'ignore',windowsHide:true});console.log('PIDS '+c.pid);setTimeout(()=>{},30000)`,
  b_via_cmd: `const c=require('child_process').spawn('cmd',['/c',process.execPath,'-e',${JSON.stringify(SLEEPER)}],{stdio:'ignore',windowsHide:true});console.log('PIDS '+c.pid);setTimeout(()=>{},30000)`,
  c_via_node: `const c=require('child_process').spawn(process.execPath,['-e',${JSON.stringify("const g=require('child_process').spawn(process.execPath,['-e','setTimeout(()=>{},30000)'],{stdio:'ignore',windowsHide:true});setTimeout(()=>{},30000)")}],{stdio:'ignore',windowsHide:true});console.log('PIDS '+c.pid);setTimeout(()=>{},30000)`,
  d_detached: `const c=require('child_process').spawn(process.execPath,['-e',${JSON.stringify(SLEEPER)}],{stdio:'ignore',windowsHide:true,detached:true});c.unref();console.log('PIDS '+c.pid);setTimeout(()=>{},30000)`,
};
function descendants(root) {
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "{0}|{1}|{2}" -f $_.ProcessId, $_.ParentProcessId, $_.Name }'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
  const rows = r.stdout.split(/\r?\n/).filter(Boolean).map((l) => l.split('|')).map(([p, pp, n]) => ({ pid: +p, ppid: +pp, name: n }));
  const out = []; const q = [root];
  while (q.length) { const p = q.shift(); for (const x of rows) if (x.ppid === p && !out.some((o) => o.pid === x.pid)) { out.push(x); q.push(x.pid); } }
  return out;
}
(async () => {
  for (const [name, src] of Object.entries(shapes)) {
    const h = spawn(process.execPath, ['-e', src], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    let out = ''; h.stdout.on('data', (b) => { out += b; });
    while (!/PIDS/.test(out)) await sleep(50);
    await sleep(1500);   // let grandchildren start
    const kids = descendants(h.pid);
    h.kill('SIGKILL');
    await sleep(1500);
    const res = kids.map((k) => `${k.name}(${k.pid}, parent ${k.ppid}): ${alive(k.pid) ? 'ALIVE' : 'dead'}`);
    console.log(`${name}: holder ${h.pid} killed alone -> ${res.join('; ') || '(no descendants seen)'}`);
    for (const k of kids) { try { process.kill(k.pid); } catch (_) {} }
  }
})();
