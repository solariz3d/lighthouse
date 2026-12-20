// E's varied check: old vs new requiresOf over EVERY .js under consonance/ and dev/ (not only install.ps1's $files), from E's checkout of d752-reds-p-P.
// Prints every require the new parse drops, with its line, so a dropped REAL require would show.
const fs = require('fs'), path = require('path');
const root = process.argv[2];
const L = require(path.join(root, 'consonance/tools/landed-live.js'));
const oldOf = (text, to) => { const dir = path.win32.dirname(String(to)), out = []; for (const m of String(text).matchAll(/require\(\s*(['"])(\.{1,2}\/[^'"]+)\1\s*\)/g)) { let p = path.win32.normalize(path.win32.join(dir === '.' ? '' : dir, m[2].replace(/\//g, '\\'))); if (!/\.\w+$/.test(p)) p += '.js'; out.push(p.toLowerCase()); } return out; };
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', 'target', '.git', 'dist'].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(c?js)$/.test(e.name)) files.push(p); } })(path.join(root, 'consonance')); 
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', 'target', '.git'].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(c?js)$/.test(e.name)) files.push(p); } })(path.join(root, 'dev'));
let n = 0, diff = 0;
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8'); if (!t.includes('require(')) continue; n++;
  const a = oldOf(t, 'x\\y.js'), b = L.requiresOf(t, 'x\\y.js');
  const bc = {}; for (const x of b) bc[x] = (bc[x] || 0) + 1;
  const dropped = []; for (const x of a) { if (bc[x]) bc[x]--; else dropped.push(x); }
  const added = Object.entries(bc).filter(([, c]) => c > 0);
  if (dropped.length || added.length) { diff++; console.log(path.relative(root, f), 'dropped:', dropped.join(' '), added.length ? 'ADDED: ' + JSON.stringify(added) : '');
    for (const x of dropped) { const leaf = x.split('\\').pop().replace(/\.js$/, ''); t.split('\n').forEach((ln, i) => { if (ln.includes('require(') && ln.includes(leaf)) console.log('   ', i + 1 + ':', ln.trim().slice(0, 150)); }); } }
}
console.log(`files with require(: ${n}; differing: ${diff}`);
