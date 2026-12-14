// tapfails.cjs <suite.tap> : every leaf `not ok` in a node --test TAP file, grouped by test file, with its location and first error line
const fs = require('fs');
const L = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/);
const out = [];
for (let i = 0; i < L.length; i++) {
  const m = L[i].match(/^(\s*)not ok \d+ - (.*)$/); if (!m) continue;
  const ind = m[1].length, blk = {};
  let j = i + 1; if (/^\s*---\s*$/.test(L[j] || '')) { j++;
    for (; j < L.length && !/^\s*\.\.\.\s*$/.test(L[j]); j++) {
      const k = L[j].match(/^\s*(location|failureType|error|code):\s*(.*)$/); if (k && !(k[1] in blk)) blk[k[1]] = k[2];
      if (blk.error === '|-' || blk.error === '>-' || blk.error === '|') blk.error = (L[j + 1] || '').trim();
    } }
  if (blk.failureType === "'subtestsFailed'") continue;
  const loc = (blk.location || '').replace(/^'|'$/g, '');
  const f = (loc.match(/consonance[\\\/]+[^:']*\.js/) || [loc])[0].replace(/\\\\/g, '\\');
  out.push({ file: f, test: m[2].trim(), loc: (loc.match(/:(\d+):\d+$/) || [, '?'])[1], type: blk.failureType || '', err: (blk.error || '').slice(0, 200) });
}
const by = {}; for (const o of out) (by[o.file] = by[o.file] || []).push(o);
for (const f of Object.keys(by).sort()) { console.log(`${f}  (${by[f].length})`); for (const o of by[f]) console.log(`  L${o.loc} ${o.type} | ${o.test.slice(0, 140)} | ${o.err}`); }
console.log(`leaf not ok: ${out.length}, files: ${Object.keys(by).length}`);
