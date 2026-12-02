// o_floor_replay.js (pane O, L277 "Ruled 05:2x"; scratch, read-only): the 100 live episodes of o_skip_replay.js, judged by the
// REAL headLap of the given chain-status.js. For each, the ledger as it stood at T (rows with at <= T), with every OTHER open
// lap's chain rows taken out so nothing competes for head, is passed to headLap(rows, T) at two moments: just after the filing
// that passed the lap over, and just before the lap's own next row. KEPT means headLap names the lap at both.
//   usage: node o_floor_replay.js <chain-status.js> <lap.jsonl> <skip_replay.json>
'use strict';
const fs = require('fs');
const cs = require(process.argv[2]);
const rows = fs.readFileSync(process.argv[3], 'utf8').split('\n').map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter((r) => r && r.lap);
const o = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
const ep = new Map(); for (const c of o.cases) { const k = c.skipped + '|' + c.nextRow; const p = ep.get(k); if (!p || c.filedAt < p.filedAt) ep.set(k, c); }
const live = [...ep.values()].filter((c) => !['filed', 'void'].includes(c.nextStage));
const at = (lap, T) => {
  const upTo = rows.filter((r) => Number.isFinite(r.at) && r.at <= T);
  const open = new Set(cs.openLaps(upTo).map((r) => r.lap));
  const sub = upTo.filter((r) => r.lap === lap || r.stage !== 'chain' || !open.has(r.lap));
  const h = cs.headLap(sub, T);
  return h ? h.lap : null;
};
const out = { live: live.length, kept: 0, notKept: [] };
for (const c of live) {
  const t1 = Date.parse(c.filedAt) + 1, t2 = Date.parse(c.nextRow) - 1;
  const a = at(c.skipped, t1), b = at(c.skipped, Math.max(t1, t2));
  if (a === c.skipped && b === c.skipped) out.kept++;
  else out.notKept.push({ lap: c.skipped, by: c.by, lastRow: c.lastRow, filedAt: c.filedAt, nextRow: c.nextRow, nextStage: c.nextStage, holder: c.holder,
    silentH: +((Date.parse(c.nextRow) - Date.parse(c.lastRow)) / 3600e3).toFixed(2), headAfterFiling: a, headBeforeNextRow: b });
}
console.log(JSON.stringify(out, null, 1));
