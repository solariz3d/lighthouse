// D688 Amended 11:4x calibration: run the amended rule over the room's newest packets.
// For each: its own TIER line (if any) and decide()'s verdict; and, as if it were "just do it", which prove-it areas it would be refused for.
// Run: node calib.js <worktree> [n]
'use strict';
const fs = require('fs');
const path = require('path');
const wt = process.argv[2], n = Number(process.argv[3] || 40);
const G = require(path.join(wt, 'consonance', 'hooks', 'tier-gate.js'));
const loop = path.join(wt, 'exo_memory', 'loop');
const files = fs.readdirSync(loop).filter((f) => /^packet_.*\.md$/.test(f)).map((f) => ({ f, t: fs.statSync(path.join(loop, f)).mtimeMs }))
  .sort((a, b) => b.t - a.t).slice(0, n).map((x) => x.f);
const JUST = 'TIER: just do it — seen at once: yes; cheap to undo: yes';
let asJustRefused = 0;
for (const f of files) {
  const text = fs.readFileSync(path.join(loop, f), 'utf8');
  const lines = text.split(/\r?\n/);
  const own = lines.slice(0, 15).map(G.parseTier).find(Boolean);
  const d = G.decide(text, { name: f });
  const ownTxt = own ? own.tier + (own.category ? ` (${own.category})` : '') : 'no TIER';
  // as just do it: replace the top TIER line, or put one after the title; date the name today so the gate reads it
  const idx = lines.findIndex((l, i) => i < 15 && G.parseTier(l));
  const as = lines.slice();
  if (idx >= 0) as[idx] = JUST; else as.splice(1, 0, '', JUST);
  const dj = G.decide(as.join('\n'), { name: 'packet_calib_2026-12-02.md' });
  const area = dj.decision === 'deny' && /touches a prove-it area: ([^\n]*)/.exec(dj.reason);
  if (area) asJustRefused++;
  console.log(`${f}\n  own: ${ownTxt} -> ${d.decision}${d.decision === 'deny' ? ' (' + d.reason.split('\n')[0].replace(/^tier gate \(D688\): \S+ is refused\. /, '').slice(0, 110) + ')' : ''}`
    + `\n  as just do it: ${area ? 'REFUSED, areas ' + area[1] + '\n' + dj.reason.split('\n').filter((l) => /^  \S[^:]*: /.test(l)).map((l) => '    ' + l.trim().slice(0, 150)).join('\n') : dj.decision === 'deny' ? 'refused for another reason: ' + dj.reason.split('\n')[0].replace(/^tier gate \(D688\): \S+ is refused\. /, '').slice(0, 90) : 'allowed'}`);
}
console.log(`\n${files.length} packets; as just do it, ${asJustRefused} refused for a prove-it area`);
