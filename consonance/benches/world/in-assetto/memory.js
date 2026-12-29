'use strict';
/* memory.js: how much memory the open game takes. One helper stands by and answers when it is asked, so that nothing is started while frames are timed.
 *   memoryOf(pid, say) -> { ask(when, stop), last(), end() }; end() -> { rows: [{ when, stop, game, card, free, used, own, lent, promise }] } in GB, or { rows, why } when it could not be read
 * game: what the game has claimed for itself. card: what the graphics card holds for EVERY program together. free: what the machine has left.
 * used: what of the claimed lies in the machine's memory now, files that are only looked into left out (Windows takes some of it away when room is short, so it is the least of it). own: the GAME'S OWN share of the card, by its process number.
 * lent: what the card's driver keeps for it in the machine's memory instead, as when the card is full. promise: what Windows can still promise to any program before its page file has to grow.
 * Windows counts own and lent once a second, so an answer takes over a second. A row with a stop was asked for as that stop ended. */
const { spawn } = require('child_process'), os = require('os');
const HELPER = `$ErrorActionPreference='Stop'; $p=[Diagnostics.Process]::GetProcessById([int]$env:VISIT_PID); $smi=Get-Command nvidia-smi -ErrorAction SilentlyContinue
while(($w=[Console]::In.ReadLine()) -ne $null){ $p.Refresh(); if($p.HasExited){break}; $c=''; if($smi){ $c=[string](& $smi.Source --query-gpu=memory.used --format=csv,noheader,nounits | Select-Object -First 1) }; $claimed=$p.PrivateMemorySize64; $used=''; $own='';$lent='';$left=''
 try { $g='\\GPU Process Memory(pid_'+$p.Id+'_*)\\'; $s=(Get-Counter ($g+'Dedicated Usage'),($g+'Shared Usage'),('\\Process('+$p.ProcessName+')\\Working Set - Private') -ErrorAction SilentlyContinue).CounterSamples; $used=[string][int64](($s | Where-Object { $_.Path -like '*working set - private' } | Measure-Object CookedValue -Sum).Sum); $there=@($s | Where-Object { $_.Path -like '*gpu process memory*' }).Count; if($there){ $own=[string][int64](($s | Where-Object { $_.Path -like '*dedicated usage' } | Measure-Object CookedValue -Sum).Sum); $lent=[string][int64](($s | Where-Object { $_.Path -like '*shared usage' } | Measure-Object CookedValue -Sum).Sum) } } catch {}
 try { $left=[string]([int64](Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory*1024) } catch {}
 [Console]::Out.WriteLine($w + ';' + $claimed + ';' + $c.Trim() + ';' + $used + ';' + $own + ';' + $lent + ';' + $left); [Console]::Out.Flush() }`;
/** one answer of the helper; an answer in another form is none */
function rowOf(line, free) { const m = /^(\w+)(?::([\w-]+))?;(\d+);(\d*)(?:;(\d*);(\d*);(\d*);(\d*))?$/.exec(line.trim()), gb = (v) => (v ? Number(v) / 1e9 : null); return m ? { when: m[1], ...(m[2] ? { stop: m[2] } : {}), game: Number(m[3]) / 1e9, card: m[4] ? Number(m[4]) * 1048576 / 1e9 : null, free: free / 1e9, ...(m[5] !== undefined ? { used: gb(m[5]), own: gb(m[6]), lent: gb(m[7]), promise: gb(m[8]) } : {}) } : null; }
function memoryOf(pid, say = () => {}) {
  const rows = []; let why = pid ? null : 'the game was gone before it could be asked', rest = '', p = null, over = Promise.resolve();
  if (pid) {
    p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', HELPER], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, VISIT_PID: String(pid) } }); let err = '';
    p.stdin.on('error', () => {}); p.stderr.on('data', (d) => { err += d; });   // the helper ends with the game, and a question may still be on its way
    p.stdout.on('data', (d) => { rest += d; const l = rest.split('\n'); rest = l.pop(); for (const x of l) { const r = rowOf(x, os.freemem()); if (r) rows.push(r); } });
    over = new Promise((ok) => { p.on('error', (e) => { why = e.message; ok(); }); p.on('close', () => { if (!rows.length) why = err.trim().split('\n')[0] || 'no answer'; ok(); }); });
  }
  return { ask(when, stop) { if (p && p.stdin.writable) p.stdin.write(when + (stop ? ':' + stop : '') + '\n'); }, last: () => rows[rows.length - 1] || null, async end() { if (p) { p.stdin.end(); const t = setTimeout(() => p.kill(), 5000); await over; clearTimeout(t); } if (why) say('the memory was not read: ' + why); return { rows, ...(why ? { why } : {}) }; } };
}
/** the most taken and the least left */
const mostOf = (m) => { const r = m?.rows || [], top = (k) => { const v = r.map((x) => x[k]).filter(Number.isFinite); return v.length ? Math.max(...v) : null; }; return { game: top('game'), card: top('card'), free: r.length ? Math.min(...r.map((x) => x.free)) : null }; };
/** the same of the figures that are the game's own: the most in use, on the card and lent, and the least Windows could still promise */
const ownOf = (m) => { const r = m?.rows || [], v = (k) => r.map((x) => x[k]).filter(Number.isFinite), top = (k) => (v(k).length ? Math.max(...v(k)) : null); return { used: top('used'), own: top('own'), lent: top('lent'), promise: v('promise').length ? Math.min(...v('promise')) : null }; };
module.exports = { memoryOf, mostOf, ownOf, rowOf };
