// samecopy.js <src root> <copy root> [<list file of relative paths>]: every file of the copy (or of the list) byte- and time-equal to its source
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [src, cp, list] = process.argv.slice(2);
const walk = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d, path.join(r, e.name)) : [path.join(r, e.name)]);
const rels = list ? fs.readFileSync(list, 'utf8').split('\n').filter(Boolean) : walk(cp);
const h = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
let bad = 0;
for (const r of rels) { const a = path.join(src, r), b = path.join(cp, r); if (h(a) !== h(b) || Math.abs(fs.statSync(a).mtimeMs - fs.statSync(b).mtimeMs) > 2) { bad++; if (bad < 5) console.log('DIFF', r.replace(/<N2-3>[a-z0-9_]*/gi, '<N2-3>')); } }
console.log(`${rels.length} files, ${bad} differ`);
