// The eight real packets that last lap's sweep found would pass as "check it" on the refusal's own advice: each rewritten as check it
// (its two answers kept) and judged as a new packet by the gate in the worktree given.
// usage: node title_rule_on_the_eight.cjs <worktree> <loop folder>
const fs = require('fs'), path = require('path');
const G = require(path.join(process.argv[2], 'consonance/hooks/tier-gate.js'));
const dir = process.argv[3];
const eight = ['l381_attic', 'l383', 'l393_land', 'l393_tools', 'l393_blockout2', 'l393_seam', 'l393_drivetest', 'l397_paneverb'];
let caught = 0;
for (const k of eight) {
  const f = fs.readdirSync(dir).find((n) => n.startsWith('packet_' + k + '_') || n.startsWith('packet_' + k + '.'));
  if (!f) { console.log(k.padEnd(16), 'NOT FOUND'); continue; }
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/);
  const i = lines.findIndex((l) => /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER/i.test(l));
  const t = G.parseTier(lines[i]);
  if (!t) { console.log(k.padEnd(16), 'TIER line not read:', lines[i]); continue; }
  lines[i] = `TIER: check it — seen at once: ${t.seen}; cheap to undo: ${t.cheap}`;
  const d = G.decide(lines.join('\n'), { name: f, prior: null });
  const title = (lines.slice(0, 15).find((l) => /^\s*#\s/.test(l)) || '').trim().slice(0, 90);
  const byTitle = d.decision === 'deny' && /its title names/.test(d.reason);
  if (byTitle) caught++;
  console.log(k.padEnd(16), (d.decision + (byTitle ? ' (title rule)' : d.decision === 'deny' ? ' (another rule: ' + d.reason.split('\n')[0].slice(40, 130) + ')' : '')).padEnd(22), '|', title);
}
console.log(`as check it with their own answers: ${caught} of ${eight.length} are refused by the title rule`);
