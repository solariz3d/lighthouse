// marker1.js (pane B, D680 role 3, Q1): the export's marker file (.t180b-builder.json) for one FIXTURE track, as each tree writes it, twice per tree; prints the
// keys whose values differ (between trees, and between the two runs of one tree), with both values when they are not a path. Fixture only: no track of his.
//   node marker1.js <base tree> <branch tree> <fixture>
'use strict';
const fs = require('fs'), path = require('path');
const [B, T, F] = process.argv.slice(2);
async function marker(tree) {
  const D = require(path.join(tree, 'src/core/document.js')), { createCoreShell } = require(path.join(tree, 'app/core/coreshell.js')), { makeExporter } = require(path.join(tree, 'app/export/export.js'));
  const doc = D.parse(fs.readFileSync(F, 'utf8')), sh = await createCoreShell({ autosaveMs: 0, exporter: await makeExporter(async (rel) => fs.readFileSync(path.join(tree, rel), 'utf8')) });
  sh.adopt(doc);
  const r = sh.buildExport(doc.closed ? {} : { test: true }), f = r.folders[0].files.find((x) => /\.t180b-builder\.json$/.test(x.path));
  return JSON.parse(typeof f.bytes === 'string' ? f.bytes : Buffer.from(f.bytes).toString('utf8'));
}
const flat = (o, p = '', out = {}) => { for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, `${p}${k}.`, out); else out[`${p}${k}`] = JSON.stringify(v); } return out; };
const cmp = (a, b, label) => { const x = flat(a), y = flat(b), keys = [...new Set([...Object.keys(x), ...Object.keys(y)])]; console.log(label, JSON.stringify(keys.filter((k) => x[k] !== y[k]).map((k) => [k, x[k], y[k]]))); };
(async () => {
  const b1 = await marker(B), b2 = await marker(B);
  for (const k of Object.keys(require.cache)) delete require.cache[k];
  const t1 = await marker(T);
  console.log('keys', JSON.stringify(Object.keys(flat(b1))));
  cmp(b1, b2, 'base vs base again:'); cmp(b1, t1, 'base vs branch:');
})().catch((e) => { console.error(e); process.exit(1); });
