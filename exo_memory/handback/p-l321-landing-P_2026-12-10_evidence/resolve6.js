// L321 landing: CHANGELOG ours (A) then theirs (C); MAP: theirs' settings line (C changed it; ours == base) then ours' textures line. Fails loud on any other shape.
const fs = require('fs');
function hunks(f) { const L = fs.readFileSync(f, 'utf8').split(/\r?\n/); const out = []; let i = 0, n = 0; const nl = fs.readFileSync(f,'utf8').includes('\r\n') ? '\r\n' : '\n';
  const res = []; while (i < L.length) { if (L[i].startsWith('<<<<<<< ')) { const o = [], t = []; i++; while (!L[i].startsWith('=======')) o.push(L[i++]); i++; while (!L[i].startsWith('>>>>>>> ')) t.push(L[i++]); i++; res.push({ o, t, at: out.length }); out.push(null); n++; } else out.push(L[i++]); }
  return { out, res, nl }; }
function write(f, pick) { const { out, res, nl } = hunks(f); if (res.length !== 1) throw new Error(f + ': ' + res.length + ' hunks');
  const r = res[0]; const lines = pick(r.o, r.t); const all = []; for (const x of out) { if (x === null) all.push(...lines); else all.push(x); } fs.writeFileSync(f, all.join(nl)); }
write('CHANGELOG.md', (o, t) => { if (o.length !== 9 || t.length !== 1 || !o[0].includes('Textures') || !t[0].includes('Profiles')) throw new Error('CHANGELOG shape'); return [...o, ...t]; });
write('MAP.md', (o, t) => { if (o.length !== 2 || t.length !== 1 || !o[0].startsWith('- `app/home/settings/`') || !o[1].startsWith('- `app/home/textures/`') || !t[0].startsWith('- `app/home/settings/`')) throw new Error('MAP shape'); return [t[0], o[1]]; });
console.log('resolved');
