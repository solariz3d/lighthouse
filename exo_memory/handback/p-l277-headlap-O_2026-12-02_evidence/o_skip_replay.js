// o_skip_replay.js (pane O, L277; scratch, read-only): over the real ledger, every moment the L277 rule would have skipped a
// lap that was in fact LIVE: lap X open (newest chain row not `filed`), another lap Y FILED after X's last row, and X writes a
// later row of its own (so it was not abandoned). For each, how long X was skipped (from Y's filing to X's next row) and
// whether X was the head the old rule would have named at that moment (the newest open lap).
//   usage: node o_skip_replay.js <lap.jsonl>
'use strict';
const fs = require('fs');
const rows = fs.readFileSync(process.argv[2], 'utf8').split('\n').map((l) => { try { return JSON.parse(l); } catch (e) { return null; } })
  .filter((r) => r && r.lap && Number.isFinite(r.at)).sort((a, b) => a.at - b.at);
const chainNewest = new Map(), lastAny = new Map(), cases = [];
const isOpen = (lap) => chainNewest.has(lap) && chainNewest.get(lap).chain !== 'filed';
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  if (r.stage === 'chain' && r.chain === 'filed') {
    // the laps open just before this filing whose last row is older than it: the rule skips each from now
    for (const [lap] of chainNewest) {
      if (lap === r.lap || !isOpen(lap) || !(lastAny.get(lap) < r.at)) continue;
      const next = rows.slice(i + 1).find((x) => x.lap === lap);
      if (!next) continue;                                   // never touched again: abandoned, the case the rule is for
      const openNow = [...chainNewest.keys()].filter((l) => l !== r.lap && isOpen(l)).sort((a, b) => lastAny.get(b) - lastAny.get(a));
      cases.push({ skipped: lap, by: r.lap, filedAt: new Date(r.at).toISOString(), lastRow: new Date(lastAny.get(lap)).toISOString(),
        nextRow: new Date(next.at).toISOString(), nextStage: next.stage === 'chain' ? next.chain : next.stage, skippedMin: Math.round((next.at - r.at) / 60000),
        wasOldHead: openNow[0] === lap, holder: chainNewest.get(lap).holder });
    }
  }
  if (r.stage === 'chain') chainNewest.set(r.lap, r);
  lastAny.set(r.lap, Math.max(lastAny.get(r.lap) || -Infinity, r.at));
}
const ledgerSpan = rows.length ? [new Date(rows[0].at).toISOString(), new Date(rows[rows.length - 1].at).toISOString()] : null;
console.log(JSON.stringify({ rows: rows.length, span: ledgerSpan, liveLapsSkipped: cases.length, whilePanesHeld: cases.filter((c) => c.holder === 'panes').length, cases }, null, 1));
