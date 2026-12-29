'use strict';
// which paint names stand in several models with another make (shader, figures, pictures)? Reads only the head of each model.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const dir = process.argv[2], by = new Map();
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.kn5'))) {
  const fd = fs.openSync(path.join(dir, f), 'r'); let o = 6;
  const take = (n) => { const b = Buffer.alloc(n); let got = 0; while (got < n) { const r = fs.readSync(fd, b, got, n - got, o + got); if (!r) throw new Error(f + ' ends early'); got += r; } o += n; return b; };
  const i32 = () => take(4).readInt32LE(0), str = () => take(i32()).toString('utf8');
  if (i32() > 5) i32();
  const pics = new Map(); for (let k = i32(); k > 0; k--) { i32(); const n = str(), size = i32(), b = take(size); pics.set(n, size + ':' + crypto.createHash('md5').update(b).digest('hex').slice(0, 8)); }
  for (let k = i32(); k > 0; k--) {
    const name = str(), shader = str(), flags = take(6).toString('hex'), props = [], maps = [];
    for (let p = i32(); p > 0; p--) { const n = str(), v = take(40); props.push(n + '=' + +v.readFloatLE(0).toFixed(5) + (v.subarray(4).some((x) => x) ? '/' + [24, 28, 32].map((q) => +v.readFloatLE(q).toFixed(3)) : '')); }
    for (let s = i32(); s > 0; s--) { const slot = str(); i32(); const t = str(); maps.push(slot + '=' + t + '#' + (pics.get(t) || 'NOT IN THIS MODEL')); }
    const make = [shader, flags, props.join(' '), maps.join(' ')].join(' | ');
    if (!by.has(name)) by.set(name, new Map()); const m = by.get(name); if (!m.has(make)) m.set(make, []); m.get(make).push(f);
  }
  fs.closeSync(fd);
}
const many = [...by].filter(([, m]) => m.size > 1);
console.log(`${by.size} names, ${many.length} of them with more than one make`);
for (const [n, m] of many) { console.log(`\n${n}: ${m.size} makes`); for (const [k, fs_] of [...m].slice(0, 6)) console.log(`   ${fs_.length} models (${fs_.slice(0, 5).join(', ')}): ${k.slice(0, 700)}`); }
