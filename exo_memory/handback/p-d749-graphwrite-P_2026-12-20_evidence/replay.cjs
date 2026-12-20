// usage: node replay.cjs <gate.js> <registry dir> <ledger.jsonl> [recovered.json]
// Replays every deny row of the graph-write ledger through <gate.js>'s decide(), as a pane, against the registry in <registry dir>.
// The command is the row's 160-char target, or the full command from recovered.json when the transcript still had it.
// Prints one line per row (decision, then the first 100 chars) and the totals.
'use strict';
const fs = require('fs');
const path = require('path');
const [gate, regDir, ledger, recovered] = process.argv.slice(2);
const G = require(path.resolve(gate));
const reg = G.readRegistry(regDir);
const rows = fs.readFileSync(ledger, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.decision === 'deny' && r.target);
const full = new Map();
if (recovered) for (const x of JSON.parse(fs.readFileSync(recovered, 'utf8'))) if (x.full) full.set(x.t, x.full);
const tally = {};
for (const r of rows) {
  const cmd = full.get(r.t) || r.target;
  const d = G.decide({ tool_name: r.tool, tool_input: { command: cmd }, session_id: 'replay' }, reg, { CONSONANCE_PANE: 'replay' });
  tally[d.decision] = (tally[d.decision] || 0) + 1;
  console.log(`${d.decision.padEnd(5)} ${full.has(r.t) ? 'FULL' : '160 '} ${r.t.slice(0, 16)} ${JSON.stringify(cmd.slice(0, 100))}`);
}
console.log('registry rows', reg.rows.length, 'bad', reg.bad, '| replayed', rows.length, JSON.stringify(tally));
