// D749 pass 3 (C): the red check for the FINAL tests. Puts 1437b8bff's chair_inject (the pass-2 wiring, before fix (a)) into a
// tree that carries the final tests, so those tests are run against the code they were written to catch. Only the one fn body
// changes; everything else (the helpers, the test module) is the fix commit's.
// Run: node splice-old-chair-inject.js <old mcp.rs> <tree's mcp.rs, rewritten in place>
const fs = require('fs');
const [oldPath, newPath] = process.argv.slice(2);
if (!oldPath || !newPath) { console.error('usage: node splice-old-chair-inject.js <old mcp.rs> <tree mcp.rs>'); process.exit(2); }
const head = '    async fn chair_inject(';
const fnOf = (src) => {
  const a = src.indexOf(head);
  if (a < 0 || src.indexOf(head, a + 1) >= 0) throw new Error('chair_inject not found exactly once');
  const b = src.indexOf('\n    }\n', a);
  if (b < 0) throw new Error('chair_inject has no end');
  return [a, b + '\n    }\n'.length];
};
const oldSrc = fs.readFileSync(oldPath, 'utf8');
const newSrc = fs.readFileSync(newPath, 'utf8');
if (oldSrc.includes('\r\n') || newSrc.includes('\r\n')) { console.error('CRLF in a source; anchors are LF'); process.exit(2); }
const [oa, ob] = fnOf(oldSrc);
const [na, nb] = fnOf(newSrc);
const out = newSrc.slice(0, na) + oldSrc.slice(oa, ob) + newSrc.slice(nb);
fs.writeFileSync(newPath, out);
console.log(`spliced: old fn ${ob - oa} bytes over new fn ${nb - na} bytes; old has retake_line: ${oldSrc.slice(oa, ob).includes('retake_line')}; result has retake_line in chair_inject: ${out.slice(na, na + (ob - oa)).includes('retake_line')}`);
