// q1.js (pane B, D683 read: copied from D680 role 3; variants none | explicit (width 2, slope 25, depth 1.5 written) | thin (1.4999 m, a red control) | flat (slope 0, a red control on the branch)):
// (D680 header follows) every FILE the app's export writes, hashed whole, for each track given, through <tree>'s own shell and exporter.
// A closed track takes buildExport(); an open one buildExport({ test: true }) (the page's Test export). Written by file NUMBER (tNN / fixture index): no name,
// no geometry; the folder name is replaced by its index, the files inside keep their path below it (they are the export's own names: models, ini, ai ...).
//   node q1.js <tree> <variant> <out.json> <track files...>
//   variant: none | w3 (edgeApronM 3 m, a width-only track) | thin (underside 1.4999 m) | steep (slope 25.01 deg)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, VARIANT, OUT, ...FILES] = process.argv.slice(2);
const D = require(path.join(T, 'src/core/document.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js'));
const { makeExporter } = require(path.join(T, 'app/export/export.js'));
const VARY = { none: (d) => d, explicit: (d) => D.setUndersideDepth(D.setEdgeApronSlope(D.setEdgeApron(d, 2), 25), 1.5), thin: (d) => D.setUndersideDepth(d, 1.4999), flat: (d) => D.setEdgeApronSlope(d, 0) }[VARIANT];
if (!VARY) throw new Error('unknown variant ' + VARIANT);
const get = async (rel) => fs.readFileSync(path.join(T, rel), 'utf8');
const sha = (b) => crypto.createHash('sha256').update(typeof b === 'string' ? Buffer.from(b, 'utf8') : Buffer.from(b.buffer ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : b)).digest('hex');
(async () => {
  const ex = await makeExporter(get), out = [];
  for (const f of FILES) {
    const id = path.basename(f).replace(/\.t180track$/, ''), row = { id: /^t\d\d$/.test(id) ? id : `fx${FILES.indexOf(f)}`, variant: VARIANT };
    const t0 = Date.now();
    try {
      const doc = VARY(D.parse(fs.readFileSync(f, 'utf8')));
      row.closed = !!doc.closed;
      const sh = await createCoreShell({ autosaveMs: 0, exporter: ex }); sh.adopt(doc);
      const r = sh.buildExport(doc.closed ? {} : { test: true });
      row.files = {};
      r.folders.forEach((fo, k) => { for (const x of fo.files) row.files[`${k}/${x.path.split(fo.folder).join("<F>")}`] = { sha: sha(x.bytes), n: (x.bytes.length || x.bytes.byteLength) }; });
    } catch (e) { row.refused = e.code || e.name || 'ERROR'; row.why = String(e.message).slice(0, 80).replace(/[A-Za-z]:[\\/][^ ]*/g, '<path>'); }
    row.ms = Date.now() - t0;
    out.push(row);
    process.stderr.write(`${row.id} ${row.refused || Object.keys(row.files).length + ' files'} ${row.ms} ms\n`);
  }
  fs.writeFileSync(OUT, JSON.stringify(out));
})().catch((e) => { console.error(e); process.exit(1); });
