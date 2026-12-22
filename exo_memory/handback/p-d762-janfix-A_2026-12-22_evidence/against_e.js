'use strict';
// My two plans beside E's two, by name. node against_e.js <my live> <my asof> <E live> <E asof>. Reads only.
const fs = require('fs'), [live, asof, eLive, eAsof] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const gb = (xs) => (xs.reduce((a, x) => a + x.bytes, 0) / 1e9).toFixed(2), names = (p) => new Set([...p.classes.d, ...p.classes.e].map((x) => x.path));
const why = (p, q) => Object.entries({ ...p.kept.d, ...p.kept.e }).filter(([, v]) => v.includes(q)).map(([k]) => k).join('; ') || 'not seen';
for (const [n, p] of Object.entries({ live, asof, 'E live': eLive, 'E asof': eAsof })) console.log(`${n} ${p.at}: builds ${p.classes.d.length} (${gb(p.classes.d)} GB), worktrees ${p.classes.e.length} (${gb(p.classes.e)} GB), both ${gb([...p.classes.d, ...p.classes.e])} GB`);
for (const [n, mine, hers] of [['live', live, eLive], ['asof', asof, eAsof]]) {
  const m = names(mine), h = names(hers);
  for (const q of h) if (!m.has(q)) console.log(`${n}: in E's, not in mine: ${q} -> ${why(mine, q)}`);
  for (const q of m) if (!h.has(q)) console.log(`${n}: in mine, not in E's: ${q} (E: ${why(hers, q)})`);
}
for (const k of ['a commit only its own history names', 'it could not be read', 'something in it that cargo did not write']) for (const [n, p] of [['live', live], ['asof', asof]]) console.log(`${n}, kept for "${k}": ${[...(p.kept.d[k] || []), ...(p.kept.e[k] || [])].join(', ') || 'none'}`);
