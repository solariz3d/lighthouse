'use strict';
// Probe 2: grandchildren through cmd /c and powershell (the shapes runCli's --cmd programs take), with a sleeper cmd cannot misparse.
const { spawn, spawnSync } = require('child_process');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shapes = {
  b_via_cmd: "const c=require('child_process').spawn('cmd',['/c','node','-e','setInterval(Date.now,9e3)'],{stdio:'ignore',windowsHide:true});console.log('PIDS '+c.pid);setInterval(Date.now,9e3)",
  e_via_powershell: "const c=require('child_process').spawn('powershell',['-NoProfile','-Command','node -e \"setInterval(Date.now,9e3)\"'],{stdio:'ignore',windowsHide:true});console.log('PIDS '+c.pid);setInterval(Date.now,9e3)",
  f_spawnSync_cmd: "console.log('PIDS '+process.pid);require('child_process').spawnSync('cmd',['/c','node','-e','setInterval(Date.now,9e3)'],{stdio:'ignore',windowsHide:true})",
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
    await sleep(2500);
    const kids = descendants(h.pid);
    h.kill('SIGKILL');
    await sleep(1500);
    console.log(`${name}: holder ${h.pid} killed alone -> ${kids.map((k) => `${k.name}(${k.pid}, parent ${k.ppid}): ${alive(k.pid) ? 'ALIVE' : 'dead'}`).join('; ') || '(no descendants seen)'}`);
    for (const k of kids) { try { process.kill(k.pid); } catch (_) {} }
  }
})();
