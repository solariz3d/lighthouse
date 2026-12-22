// Every packet on disk that has a READ FIRST list and would be refused as a new packet: does it name a research file anywhere else?
// usage: node readfirst_refused_lists.cjs <worktree> <loop folder>
const fs = require('fs'), path = require('path');
const G = require(path.join(process.argv[2], 'consonance/hooks/tier-gate.js'));
const dir = process.argv[3];
const files = fs.readdirSync(dir).filter((f) => /^packet_.*\.md$/.test(f));
let asNew = 0, asExisting = 0, withList = 0; const rows = [];
for (const f of files) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8');
  if (G.decideReadFirst(text, { name: f, prior: text }).decision === 'deny') asExisting++;
  if (G.decideReadFirst(text, { name: f, prior: null }).decision !== 'deny') continue;
  asNew++;
  if (!/^\s*(?:#{1,6}\s*|[-*]\s*|\*\*)?READ FIRST\b(?!\s+opened)/m.test(text)) continue;
  withList++;
  const elsewhere = (text.match(/research[\/\\][\w.\-]+\.md/g) || []).filter((p) => !/INDEX\.md$/i.test(p));
  rows.push(`${f} | research files named anywhere in the packet: ${elsewhere.length ? [...new Set(elsewhere)].join(', ') : 'none'}`);
}
console.log(`packets ${files.length}; refused as existing ${asExisting}; refused as new ${asNew}; of those, with a READ FIRST list ${withList}`);
rows.forEach((r) => console.log('  ' + r));
