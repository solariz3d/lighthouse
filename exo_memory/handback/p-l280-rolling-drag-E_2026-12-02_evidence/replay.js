// replay.js <worktree> <calls.json> [reps]: the rolling drag's distinct spanHolds calls, in order, in a fresh process (cold memo): ms each, median and p95,
// and the answers (each must equal the recorded one). With reps > 1, each rep runs in a child process so the memo is cold each time.
const path = require('path'), fs = require('fs'), { spawnSync } = require('child_process');
const [wt, file, reps = '1', child] = process.argv.slice(2);
if (Number(reps) > 1 && !child) {
  const all = [];
  for (let k = 0; k < Number(reps); k++) { const r = spawnSync(process.execPath, [__filename, wt, file, '1', 'child'], { encoding: 'utf8' }); all.push(JSON.parse(r.stdout.trim().split('\n').pop())); }
  const meds = all.map((x) => x.med), tot = all.map((x) => x.total);
  console.log(`${wt}: ${reps} cold replays; per-probe median ${meds.map((x) => x.toFixed(2)).join(' ')}; total ms ${tot.map((x) => x.toFixed(0)).join(' ')}; answers all as recorded: ${all.every((x) => x.same)}`);
  return;
}
const EXT = require(path.join(wt, 'src/core/extend.js'));
const seen = new Set(), calls = JSON.parse(fs.readFileSync(file, 'utf8')).filter((c) => { const k = JSON.stringify([c.ch, c.a, c.b, c.base, c.span]); if (seen.has(k)) return false; seen.add(k); return true; });
EXT.spanHolds('phi', 0, 0.001, { step: 0.5, length: 300 }, 200);   // load the adapter and warm the code on another base (its own probe base)
const ms = []; let same = true;
for (const c of calls) { const t0 = process.hrtime.bigint(), r = EXT.spanHolds(c.ch, c.a, c.b, c.base, c.span); ms.push(Number(process.hrtime.bigint() - t0) / 1e6); if (r !== c.r) same = false; }
const s = ms.slice().sort((a, b) => a - b);
const out = { n: ms.length, med: s[Math.floor(s.length / 2)], p95: s[Math.floor(0.95 * s.length)], first: ms[0], total: ms.reduce((a, b) => a + b, 0), same };
if (child) console.log(JSON.stringify(out)); else console.log(JSON.stringify(out), '\n', ms.map((x) => x.toFixed(2)).join(' '));
