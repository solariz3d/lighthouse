'use strict';
// What the page waits on while the places come in: every pipeline from its ask to its answer, the bytes handed to the card, and the frames. `probe` goes into the page before anything of its own runs.
function probe() {
  const B = window.__waits = { pipes: [], sends: [], frames: [] }, now = () => performance.now(); if (!window.GPUDevice) return;
  const D = GPUDevice.prototype, Q = GPUQueue.prototype, own = D.createRenderPipelineAsync, plain = D.createRenderPipeline;
  D.createRenderPipelineAsync = function (d) { const r = [now(), 0]; B.pipes.push(r); const p = own.call(this, d), over = () => { r[1] = now(); }; p.then(over, over); return p; };
  D.createRenderPipeline = function (d) { const t = now(), p = plain.call(this, d); B.pipes.push([t, now(), 'plain']); return p; };
  let bytes = 0, cost = 0, pictures = 0;
  const wrap = (k, count) => { const was = Q[k]; Q[k] = function (...a) { const t = now(), r = was.apply(this, a); cost += now() - t; const n = count(a); bytes += n; if (k !== 'writeBuffer') pictures += n; return r; }; };
  wrap('writeTexture', (a) => a[1].byteLength || 0); wrap('writeBuffer', (a) => (a[4] !== undefined ? a[4] * (a[2].BYTES_PER_ELEMENT || 1) : a[2].byteLength || 0)); wrap('copyExternalImageToTexture', (a) => (a[2].width || a[2][0] || 0) * (a[2].height || a[2][1] || 0) * 4);
  const go = () => { const t = now(); B.frames.push(t); if (bytes) { B.sends.push([t, bytes, pictures, cost]); bytes = cost = pictures = 0; } requestAnimationFrame(go); }; requestAnimationFrame(go);
}
// between two moments (ms): what was built, sent and drawn. A frame counts as sending a picture from 200 KB on, for uniforms go every frame
function told(B, from, to) {
  const inside = B.pipes.filter((p) => p[0] >= from && p[0] < to && p[2] !== 'plain' && p[1]), ms = inside.map((p) => p[1] - p[0]).sort((a, b) => a - b); let busy = 0, end = from;
  for (const [a, b] of [...inside].sort((x, y) => x[0] - y[0])) { const s = Math.max(a, end), e = Math.min(b, to); if (e > s) { busy += e - s; end = e; } }
  const F = B.frames.filter((t) => t >= from && t < to), S = B.sends.filter((s) => s[0] >= from && s[0] < to), full = S.filter((s) => s[2] >= 200e3), sum = (l, k) => l.reduce((n, x) => n + x[k], 0), step = F.length > 1 ? (F[F.length - 1] - F[0]) / (F.length - 1) : 0;
  return { seconds: (to - from) / 1000, frames: F.length, step, pipes: ms.length, plain: B.pipes.filter((p) => p[2] === 'plain' && p[0] >= from && p[0] < to).length, built: ms.reduce((a, b) => a + b, 0) / 1000, middle: ms.length ? ms[ms.length >> 1] : 0, slowest: ms.length ? ms[ms.length - 1] : 0, busy: busy / 1000,
    pictureMB: sum(S, 2) / 1e6, otherMB: (sum(S, 1) - sum(S, 2)) / 1e6, inCalls: sum(S, 3) / 1000, sending: full.length, sendingSeconds: full.length * step / 1000 };
}
const line = (t) => `${t.seconds.toFixed(1)} s, ${t.frames} frames of ${t.step.toFixed(2)} ms | shaders ${t.pipes} (and ${t.plain} the blocking way), middle ${t.middle.toFixed(0)} ms, slowest ${t.slowest.toFixed(0)}, one at least under way for ${t.busy.toFixed(1)} s, ${t.built.toFixed(1)} s in sum | pictures ${t.pictureMB.toFixed(0)} MB in ${t.sending} frames, ${t.sendingSeconds.toFixed(1)} s of them, other ${t.otherMB.toFixed(0)} MB, the calls ${t.inCalls.toFixed(2)} s`;
// what the program and every process under it hold for themselves (private bytes), and what they hold on the card, by process
function memory(pid) {
  const ps = `$a=Get-CimInstance Win32_Process|Select-Object ProcessId,ParentProcessId,PrivatePageCount,CommandLine;$k=@(${pid});do{$n=$k.Count;$k+=@($a|?{$k -contains $_.ParentProcessId -and $k -notcontains $_.ProcessId}|%{$_.ProcessId})}while($k.Count -gt $n);$g=@{};(Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage' -ErrorAction SilentlyContinue).CounterSamples|%{if($_.InstanceName -match 'pid_(\\d+)_'){$g[[int]$Matches[1]]+=$_.CookedValue}};$a|?{$k -contains $_.ProcessId}|%{$t=if($_.CommandLine -match '--type=([a-z-]+)'){$Matches[1]}else{'main'};'{0} {1} {2}' -f $t,$_.PrivatePageCount,[long]$g[[int]$_.ProcessId]}`;
  const r = require('child_process').spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 40000, windowsHide: true }), l = String(r.stdout || '').trim().split(/\r?\n/).map((x) => x.split(' ')).filter((x) => x.length === 3); if (!l.length) return 'NOT READ ' + String(r.stderr).slice(0, 200);
  const gb = (n) => (n / 1e9).toFixed(2), sum = (k) => l.reduce((n, x) => n + Number(x[k]), 0); return `${gb(sum(1))} GB, and ${gb(sum(2))} GB on the card (${l.filter((x) => +x[1] > 2e8 || +x[2] > 2e8).map((x) => `${x[0]} ${gb(x[1])} / ${gb(x[2])}`).join(', ')})`;
}
module.exports = { probe, told, line, memory };
