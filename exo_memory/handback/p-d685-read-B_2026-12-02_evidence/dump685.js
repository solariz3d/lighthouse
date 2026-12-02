// dump685.js (pane B, D685): build685.js, test export only, and the AI line written to local-ai/<tree>/<doc>.ai (local, never committed: his tracks are in it)
// path), printing one JSON line per mode: the AI line's sha256, size, point count, first/last point, and every file's sha256. Writes nothing.
//   node build685.js <tree> <doc> <lap|test>...
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [tree, docf, ...modes] = process.argv.slice(2), R = path.resolve(tree);
const C = require(path.join(R, 'app/core/coreshell.js')), D = require(path.join(R, 'src/core/document.js'));
const { makeExporter } = require(path.join(R, 'app/export/export.js')), AI = require(path.join(R, 'src/export/ailine.js'));
const get = async (p) => fs.readFileSync(path.join(R, p), 'utf8'), sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
const noStorage = { openDoc: async () => { throw new Error('none'); }, listDocs: async () => [] };
(async () => {
  let doc; try { doc = D.parse(fs.readFileSync(docf, 'utf8')); } catch (e) { for (const m of modes) console.log(JSON.stringify({ doc: path.basename(docf), mode: m, err: 'PARSE ' + (e.code || e.message.slice(0, 60)) })); return; }
  for (const mode of modes) {
    const row = { doc: path.basename(docf), mode, closed: !!doc.closed };
    try {
      const sh = await C.createCoreShell({ storage: noStorage, exporter: await makeExporter(get), autosaveMs: 0 }); sh.adopt(doc);
      const out = sh.buildExport(mode === 'test' ? { test: true } : {}), files = {};
      for (const f of out.folders) for (const x of f.files) files[`${f.folder}/${x.path}`] = Buffer.from(typeof x.bytes === "string" ? Buffer.from(x.bytes) : x.bytes);
      const aiK = Object.keys(files).filter((k) => /fast_lane\.ai$/.test(k));
      row.files = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.replace(/^[^/]+\//, ''), sha(v) + ':' + v.length]));
      for (const k of aiK) { const o = path.join(__dirname, 'local-ai', path.basename(R)); fs.mkdirSync(o, { recursive: true }); fs.writeFileSync(path.join(o, path.basename(docf) + '.ai'), files[k]); }
      row.ai = aiK.map((k) => { const b = files[k], L = AI.readAiLine(b), P = L.points; return { k: k.replace(/^[^/]+\//, ''), sha: sha(b), size: b.length, n: P.length, p0: P[0].pos.map((x) => +x.toFixed(4)), pN: P[P.length - 1].pos.map((x) => +x.toFixed(4)) }; });
    } catch (e) { row.err = (e.code || e.name) + ' ' + String(e.message).slice(0, 90); }
    console.log(JSON.stringify(row));
  }
})();
