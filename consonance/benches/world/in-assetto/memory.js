'use strict';
/* memory.js: how much memory the open game takes. One helper stands by and answers when it is asked, so that nothing is started while frames are timed.
 *   memoryOf(pid, say) -> { ask(when), end() }; end() -> { rows: [{ when, game, card, free }] } in GB, or { rows, why } when it could not be read
 * game: what the game has claimed for itself. card: what the graphics card holds for every program together. free: what the machine has left. */
const { spawn } = require('child_process'), os = require('os');
const HELPER = `$ErrorActionPreference='Stop'; $p=[Diagnostics.Process]::GetProcessById([int]$env:VISIT_PID); $smi=Get-Command nvidia-smi -ErrorAction SilentlyContinue
while(($w=[Console]::In.ReadLine()) -ne $null){ $p.Refresh(); if($p.HasExited){break}; $c=''; if($smi){ $c=[string](& $smi.Source --query-gpu=memory.used --format=csv,noheader,nounits | Select-Object -First 1) }; [Console]::Out.WriteLine($w + ';' + $p.PrivateMemorySize64 + ';' + $c.Trim()); [Console]::Out.Flush() }`;
/** one answer of the helper; an answer in another form is none */
function rowOf(line, free) { const m = /^(\w+);(\d+);(\d*)$/.exec(line.trim()); return m ? { when: m[1], game: Number(m[2]) / 1e9, card: m[3] ? Number(m[3]) * 1048576 / 1e9 : null, free: free / 1e9 } : null; }
function memoryOf(pid, say = () => {}) {
  const rows = []; let why = pid ? null : 'the game was gone before it could be asked', rest = '', p = null, over = Promise.resolve();
  if (pid) {
    p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', HELPER], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, VISIT_PID: String(pid) } }); let err = '';
    p.stdin.on('error', () => {}); p.stderr.on('data', (d) => { err += d; });   // the helper ends with the game, and a question may still be on its way
    p.stdout.on('data', (d) => { rest += d; const l = rest.split('\n'); rest = l.pop(); for (const x of l) { const r = rowOf(x, os.freemem()); if (r) rows.push(r); } });
    over = new Promise((ok) => { p.on('error', (e) => { why = e.message; ok(); }); p.on('close', () => { if (!rows.length) why = err.trim().split('\n')[0] || 'no answer'; ok(); }); });
  }
  return { ask(when) { if (p && p.stdin.writable) p.stdin.write(when + '\n'); }, async end() { if (p) { p.stdin.end(); const t = setTimeout(() => p.kill(), 5000); await over; clearTimeout(t); } if (why) say('the memory was not read: ' + why); return { rows, ...(why ? { why } : {}) }; } };
}
/** the most taken and the least left */
const mostOf = (m) => { const r = m?.rows || [], top = (k) => { const v = r.map((x) => x[k]).filter(Number.isFinite); return v.length ? Math.max(...v) : null; }; return { game: top('game'), card: top('card'), free: r.length ? Math.min(...r.map((x) => x.free)) : null }; };
module.exports = { memoryOf, mostOf, rowOf };
