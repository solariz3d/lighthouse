'use strict';
// steps.js <worktree>: the D680 merge steps (O's §2.7), as exact string replacements; refuses if any anchor is not found exactly once.
const fs = require('fs'), path = require('path');
const W = path.resolve(require.main === module ? process.argv[2] : process.cwd());
function swap(file, pairs) {
  const p = path.join(W, file); let t = fs.readFileSync(p, 'utf8'); const eol = t.includes('\r\n') ? '\r\n' : '\n';
  for (const [from, to] of pairs) {
    const f = from.replace(/\n/g, eol), n = t.split(f).length - 1;
    if (n !== 1) throw new Error(`${file}: anchor found ${n} times: ${from.slice(0, 80)}`);
    t = t.replace(f, () => to.replace(/\n/g, eol));
  }
  fs.writeFileSync(p, t); console.log('edited', file);
}
module.exports = { swap };
if (require.main === module) {
  const spec = require(path.resolve(process.argv[3]));
  for (const [file, pairs] of Object.entries(spec)) swap(file, pairs);
}
