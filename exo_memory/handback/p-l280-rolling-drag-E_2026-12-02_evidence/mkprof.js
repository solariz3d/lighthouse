// mkprof.js <worktree> <out.js> [tail.js]: the D642 test file's harness (everything before its first test), with paths made absolute, plus a tail (prof-tail.js)
const fs = require('fs'), path = require('path');
const [wt, out, tail = 'prof-tail.js'] = process.argv.slice(2);
const fwd = (p) => p.split(path.sep).join('/');
let src = fs.readFileSync(path.join(wt, 'app/test/core-extra-bank-drag-cost.test.js'), 'utf8');
src = src.slice(0, src.indexOf("test('D642"));
const T = fwd(path.join(wt, 'app/test'));
src = src.replace(/require\('(\.\.?\/[^']+)'\)/g, (m, p) => `require(${JSON.stringify(path.posix.join(T, p))})`);
fs.writeFileSync(out, src + '\n' + fs.readFileSync(path.join(__dirname, tail), 'utf8').split('__WT__').join(fwd(wt)));
