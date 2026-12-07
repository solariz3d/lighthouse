// shamap.js (pane P, D706): the strike's old -> new sha map, paired by position over base..oldHead and base..newHead (rev-list
// --reverse --topo-order, as strike.js walked it). Each pair's author name, author email, author date and subject are compared (none
// printed but the date), and the pairing is checked against strike.js's own log (strike.json). Writes markdown to stdout.
// usage: node shamap.js <repo> <strike.json>
'use strict';
const { execFileSync } = require('child_process');
const [repo, js] = process.argv.slice(2);
const git = (a) => execFileSync('git', a, { cwd: repo, maxBuffer: 1 << 28, windowsHide: true }).toString('utf8');
const J = require(require('path').resolve(js));
const SEP = '\x1f';
const walk = (head) => git(['log', '--reverse', '--topo-order', `--format=%H${SEP}%an${SEP}%ae${SEP}%aI${SEP}%s`, `${J.base}..${head}`]).split('\n').filter(Boolean).map((l) => l.split(SEP));
const O = walk(J.oldHead), N = walk(J.newHead);
if (O.length !== J.count || N.length !== J.count) throw new Error(`counts: old ${O.length}, new ${N.length}, log ${J.count}`);
const logMap = new Map(J.rewritten.map((r) => [r.old, r.neu]));
let mismatch = 0, logDisagree = 0, same = 0; const rows = [];
for (let i = 0; i < O.length; i++) {
  const [os, ...om] = O[i], [ns, ...nm] = N[i];
  const meta = om.every((x, k) => x === nm[k]); if (!meta) mismatch++;
  const expect = logMap.get(os) || os; if (expect !== ns) logDisagree++;
  if (os === ns) same++;
  rows.push(`| ${i + 1} | ${os} | ${ns} | ${os === ns ? 'unchanged' : 'rewritten'} | ${om[2].slice(0, 19)} |${meta ? '' : ' **MISMATCH**'}`);
}
console.log(`# The D706 strike's sha map (old -> new), 2026-12-07

**To resolve an old sha:** search this file for its first 9 or more characters; column 3 is the sha that holds the same commit on main
now. An old sha not in this file was never in the rewritten range and still resolves as it is. The old commits themselves are reachable
only through \`refs/backup/pre-strike-11026b8b7\` on machine D, which stays until his word.

- The range: \`${J.base.slice(0, 9)}..${J.oldHead.slice(0, 9)}\` (old main) against \`${J.base.slice(0, 9)}..${J.newHead.slice(0, 9)}\` (rewritten main), ${O.length} commits each, paired by position (\`git log --reverse --topo-order\`, the order \`strike.js\` rewrote in).
- **Checked, every pair:** author name, author email, author date and subject equal: **${O.length - mismatch} of ${O.length} match, ${mismatch} mismatch**.
- **Checked against \`strike.js\`'s own log:** the position pairing gives the sha the rewrite recorded for every commit: **${logDisagree} disagree**.
- ${same} commits are unchanged (before the first figure commit, faac39542); ${O.length - same} were rewritten.
- Written by pane P (sibling-372c8abc), machine D, with \`shamap.js\` (handback/p-d706-strike-P_2026-12-07_evidence/). Emails and subjects are compared, not printed.

| # | old sha | new sha | | author date |
|---|---|---|---|---|
${rows.join('\n')}`);
