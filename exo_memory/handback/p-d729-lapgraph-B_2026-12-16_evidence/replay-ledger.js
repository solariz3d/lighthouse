// Replay the live ledger's shell rows (graph-write-gate.jsonl; targets cut at 160 characters, the 4 commands found whole in transcripts
// used whole) through the base gate (HEAD) and the fixed gate, with the live registry, all as a pane (never the chair's env).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const wt = process.argv[2], full = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const fixed = require(path.join(wt, 'consonance/hooks/graph-write-gate.js'));
const bf = path.join(wt, 'consonance/hooks/gwg.base.tmp.js');
fs.writeFileSync(bf, spawnSync('git', ['-C', wt, 'show', 'HEAD:consonance/hooks/graph-write-gate.js'], { encoding: 'utf8' }).stdout);
const base = require(bf); fs.rmSync(bf);
const reg = fixed.readRegistry('C:/Consonance/data');
const rows = fs.readFileSync('C:/Consonance/data/graph-write-gate.jsonl', 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
  .filter((r) => r.tool === 'Bash' || r.tool === 'PowerShell');
const tally = {};
for (const r of rows) {
  const cmd = full[r.t] || r.target;
  const p = { tool_name: r.tool, tool_input: { command: cmd }, session_id: 'pane' };
  const a = base.decide(p, reg, { CONSONANCE_PANE: 'pane' }).decision, b = fixed.decide(p, reg, { CONSONANCE_PANE: 'pane' }).decision;
  const k = `${r.decision.padEnd(5)} (${(r.why || '').slice(0, 22)}) base ${a} -> fixed ${b}`;
  tally[k] = (tally[k] || 0) + 1;
  if (a !== b || r.why.startsWith('the chair')) process.stdout.write(`${r.t.slice(0, 19)} ${full[r.t] ? 'whole' : 'cut  '} base ${a} fixed ${b} | ${cmd.replace(/\n/g, '\\n').slice(0, 110)}\n`);
}
console.log(tally);
