'use strict';
/* load.js: WHICH OF THE TWO IS THE LIMIT, the processor or the card? The patch's own app kit answers 0 to both, so they are read from outside while the game runs.
 *   loadOf(pid, say, { own }) -> { rows, end() }; own: false only looks, and sets nothing: for a game that was not opened here. end() -> { rows, cpus, priority, why? }
 *     rows: [{ t, card }] and [{ t, thread, all }] in one list. t: seconds since 1970, the end of what it covers. card: how much of the last half second the graphics card was at work, %, for every program
 *     together (nvidia-smi). thread: how much of the last second the game's busiest thread had a processor, %; all: the same for all its threads together, so 400 is four processors' worth
 *     cpus: how many logical processors the game may use. It is given all of them first: a program started from a queue that keeps to half of them would keep to that half as well, and to the queue's low priority; Content Manager gives the game the one above normal
 *   between(rows, from, to) -> { card, thread, all } the means in that time, null where nothing was read       limitOf({ card, thread }) -> 'card', 'processor' or 'neither'
 * A frame waits for the slower of the two: a card that is always at work is the limit; a card that waits, with one thread always at work, says the processor is. */
const { spawn } = require('child_process'), os = require('os');
const EVERY = 500, FULL_CARD = 93, FULL_THREAD = 85;   // ms between two answers of the card; %, from where on it counts as always at work (a thread that hands over its frame rests a moment each time)
const THREADS = `$ErrorActionPreference='Stop'; $p=[Diagnostics.Process]::GetProcessById([int]$env:VISIT_PID); $n=[Environment]::ProcessorCount; $all=[int64]0; for($i=0;$i -lt [int]$env:VISIT_CPUS;$i++){ $all=$all -bor ([int64]1 -shl $i) }
if($env:VISIT_OWN -eq 'yes'){ try { $p.ProcessorAffinity=[IntPtr]$all } catch {}; try { $p.PriorityClass='AboveNormal' } catch {}; $p.Refresh() }; $m=[int64]$p.ProcessorAffinity; $c=0; while($m -ne 0){ $c+=[int]($m -band 1); $m=($m -shr 1) -band [int64]0x7FFFFFFFFFFFFFFF }; [Console]::Out.WriteLine('cpus;'+$c+';'+$p.PriorityClass); [Console]::Out.Flush()
$epoch=[DateTime]::new(1970,1,1,0,0,0,[DateTimeKind]::Utc); $was=@{}; $w=[Diagnostics.Stopwatch]::StartNew(); $at=0.0
while($true){ [Threading.Thread]::Sleep(1000); $p.Refresh(); if($p.HasExited){break}; $now=$w.Elapsed.TotalMilliseconds; $most=0.0; $sum=0.0; $new=@{}
 foreach($t in $p.Threads){ try { $ms=$t.TotalProcessorTime.TotalMilliseconds; $id=$t.Id; $new[$id]=$ms; if($was.ContainsKey($id)){ $d=$ms-$was[$id]; $sum+=$d; if($d -gt $most){$most=$d} } } catch {} }
 if($was.Count){ $s=($now-$at)/100; $c=[Globalization.CultureInfo]::InvariantCulture; [Console]::Out.WriteLine('load;'+(([DateTime]::UtcNow-$epoch).TotalSeconds).ToString('F2',$c)+';'+($most/$s).ToString('F1',$c)+';'+($sum/$s).ToString('F1',$c)); [Console]::Out.Flush() }; $was=$new; $at=$now }`;
/** one line of either reader; a line in another form is none */
function rowOf(line, now) {
  const a = /^load;([\d.]+);([\d.]+);([\d.]+)$/.exec(line.trim()); if (a) return { t: Number(a[1]), thread: Math.min(100, Number(a[2])), all: Number(a[3]) };
  const c = /^(\d{1,3})(?:\s*%)?$/.exec(line.trim()); return c ? { t: now, card: Number(c[1]) } : null; }
const linesTo = (stream, one) => { let rest = ''; stream.on('data', (d) => { rest += d; const l = rest.split('\n'); rest = l.pop(); l.forEach(one); }); };
function loadOf(pid, say = () => {}, { own = true } = {}) {
  const rows = [], whys = []; let cpus = null, priority = null; const going = []; const begin = (what, exe, args, env) => { const p = spawn(exe, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env }); let err = ''; p.stderr.on('data', (d) => { err += d; });
    linesTo(p.stdout, (x) => { const c = /^cpus;(\d+);(\w+)$/.exec(x.trim()); if (c) { cpus = Number(c[1]); priority = c[2]; return; } const r = rowOf(x, Date.now() / 1000); if (r) rows.push(r); });
    going.push({ p, over: new Promise((ok) => { p.on('error', (e) => { whys.push(what + ': ' + e.message); ok(); }); p.on('close', () => { if (err.trim()) whys.push(what + ': ' + err.trim().split('\n')[0]); ok(); }); }) }); };
  if (pid) { begin('the threads', 'powershell', ['-NoProfile', '-NonInteractive', '-Command', THREADS], { ...process.env, VISIT_PID: String(pid), VISIT_OWN: own ? 'yes' : 'no', VISIT_CPUS: String(Math.min(62, os.cpus().length)) }); begin('the card', 'nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits', '-lms', String(EVERY)], process.env); }
  return { rows, async end() { for (const g of going) g.p.kill(); await Promise.race([Promise.all(going.map((g) => g.over)), new Promise((ok) => setTimeout(ok, 3000))]);
    if (!rows.some((r) => r.thread !== undefined)) whys.push('no answer about the threads'); if (!rows.some((r) => r.card !== undefined)) whys.push('no answer about the card'); if (whys.length) say('the load was not all read: ' + whys.join('; ')); return { rows, cpus, priority, ...(whys.length ? { why: whys.join('; ') } : {}) }; } };
}
const mean = (l) => (l.length ? l.reduce((n, x) => n + x, 0) / l.length : null);
/** what lies wholly in that time: a row speaks for the time before it */
function between(rows, from, to) { const at = (k, span) => rows.filter((r) => r[k] !== undefined && r.t - span >= from - 0.1 && r.t <= to + 0.1).map((r) => r[k]); return { card: mean(at('card', EVERY / 1000)), thread: mean(at('thread', 1)), all: mean(at('all', 1)) }; }
const limitOf = ({ card, thread } = {}) => (!Number.isFinite(card) || !Number.isFinite(thread) ? '?' : card >= FULL_CARD ? 'card' : thread >= FULL_THREAD ? 'processor' : 'neither');
module.exports = { loadOf, between, limitOf, rowOf, FULL_CARD, FULL_THREAD };
