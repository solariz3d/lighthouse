// L321 landing, E's merge: MAP.md's two hunks; every line changed on one side only. Each pick checks the line it drops equals the base's. Fails loud otherwise.
const fs = require('fs');
const base = new Set(fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/));
const raw = fs.readFileSync('MAP.md', 'utf8'), nl = raw.includes('\r\n') ? '\r\n' : '\n', L = raw.split(/\r?\n/);
const out = []; let i = 0, k = 0;
const isBase = (x, what) => { if (!base.has(x)) throw new Error('not base: ' + what); };
while (i < L.length) {
  if (!L[i].startsWith('<<<<<<< ')) { out.push(L[i++]); continue; }
  const o = [], t = []; i++; while (!L[i].startsWith('=======')) o.push(L[i++]); i++; while (!L[i].startsWith('>>>>>>> ')) t.push(L[i++]); i++;
  if (k === 0) { if (o.length !== 2 || t.length !== 2) throw new Error('h0 shape'); isBase(o[0], 'h0 ours world'); isBase(t[1], 'h0 theirs lib'); if (base.has(t[0]) || base.has(o[1])) throw new Error('h0 picks are base'); out.push(t[0], o[1]); }
  else if (k === 1) { if (o.length !== 3 || t.length !== 2) throw new Error('h1 shape'); isBase(o[0], 'h1 ours world.rs'); isBase(o[1], 'h1 ours replays.rs'); if (!o[2].startsWith('- `src/profiles.rs`') || base.has(o[2])) throw new Error('h1 profiles'); out.push(t[0], t[1], o[2]); }
  else throw new Error('extra hunk'); k++;
}
if (k !== 2) throw new Error('hunks ' + k);
fs.writeFileSync('MAP.md', out.join(nl)); console.log('resolved 2');
