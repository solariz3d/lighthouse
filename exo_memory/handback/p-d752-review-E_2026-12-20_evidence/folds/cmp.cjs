// Pull each named definition from two files and compare them after dropping `G.` in the slot's copy.
const fs = require('fs');
const [a, b] = process.argv.slice(2).map((p) => fs.readFileSync(p, 'utf8'));
function grab(src, name) {
  const lines = src.split('\n');
  const i = lines.findIndex((l) => new RegExp('^(?:function ' + name + '\\(|const ' + name + ' = )').test(l));
  if (i < 0) return null;
  if (lines[i].startsWith('const ')) return lines[i];
  let j = i; while (lines[j] !== '}') j++;
  return lines.slice(i, j + 1).join('\n');
}
for (const n of ['CD_WORDS', 'splitTop', 'cdTarget', 'escRe', 'shellCalls', 'cdRelativeMatch']) {
  const x = grab(a, n), y = grab(b, n);
  const xs = x && x.replace(/\bG\./g, '');
  console.log(n.padEnd(16), x ? x.length : 'none', y ? y.length : 'none', xs === y ? 'SAME (slot G. dropped)' : 'DIFFER');
  if (x && y && xs !== y) { const xl = xs.split('\n'), yl = y.split('\n'); for (let k = 0; k < Math.max(xl.length, yl.length); k++) if (xl[k] !== yl[k]) console.log('  slot:', xl[k], '\n  gate:', yl[k]); }
}
