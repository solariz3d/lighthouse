// exp.js <tree> <label> <outRoot> <fixture,...>: pane C, L279 read (C3). The EXPORT written as files, through src/export/fromwords.js exportSegments with the arguments
// app/core/coreshell.js exportArgs builds (the track's edge fields by edgelay.js edgeOptsOf, startLayout's markers, open tracks as the TEST export), and every file's
// sha256. Fixtures: his:<n>[:slope=<deg>] (his copies, numbered as sorted; a pit lane is left out of the meta, on both trees alike), or mine: flat, cupturn, climbturn,
// each with its slope set. No names written.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3], OUT = path.resolve(process.argv[4]), FIX = process.argv[5].split(',');
const D = require(path.join(T, 'src/core/document.js')), FW = require(path.join(T, 'src/export/fromwords.js')), { extend } = require(path.join(T, 'src/core/extend.js'));
const TB = require(path.join(T, 'src/core/turnby.js')), { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js')), { edgeOptsOf } = require(path.join(T, 'src/export/edgelay.js'));
const { startLayout } = require(path.join(T, 'app/core/startlayout.js'));
const HIS = path.resolve(__dirname, '../l281/tcp'), hisFiles = fs.readdirSync(HIS).filter((f) => f.endsWith('.t180track')).sort();
const MINE = {
  flat: () => ({ ...extend(D.createDoc('flat'), { length: 200, family: 'bowl', first: { w: 20, c: 0 } }), edgeApronSlopeDeg: 0, undersideDepthM: 3 }),
  cupturn: () => ({ ...extend(extend(D.createDoc('cupturn'), { length: 120, family: 'bowl', first: { w: 31, c: 15.5 } }), { length: 300, targets: { kh: 1 / 250 } }), edgeApronSlopeDeg: 10, undersideDepthM: 2 }),
  climbturn: () => ({ ...extend(extend(D.createDoc('climbturn'), { length: 120, family: 'bowl', first: { w: 20, c: 0 } }), { length: 400, targets: { kh: -1 / 300, kv: 1 / 1500 } }), edgeApronSlopeDeg: 20, edgeApronM: 1.5 }),
};
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const fx of FIX) {
  const [kind, id, opt] = fx.split(':'); let doc;
  try {
    doc = kind === 'his' ? D.parse(fs.readFileSync(path.join(HIS, hisFiles[Number(id) - 1]), 'utf8')) : MINE[id]();
    if (opt && opt.startsWith('slope=')) doc = { ...doc, edgeApronSlopeDeg: Number(opt.slice(6)) };
    const r = resolveDoc(doc), test = !doc.closed, dir = path.join(OUT, `${LABEL}_${fx.replace(/[:=]/g, '_')}`); fs.mkdirSync(dir, { recursive: true });
    const markers = startLayout(r.segments, r.lift, r.start, { open: test });
    const t0 = Date.now(), res = FW.exportSegments(r.segments, { name: 'fixture', description: 'fixture', via: 'src/core/adapter.js toSegments', liftPath: r.lift, start: r.start }, { outDir: dir, variant: 'block', markers, author: 'fixture', ...edgeOptsOf(doc), ...(test ? { test: true } : {}) });
    const files = walk(dir).map((f) => [path.relative(dir, f).split(path.sep).join('/'),sha(fs.readFileSync(f))]).sort();
    console.log(JSON.stringify({ tree: LABEL, fixture: fx, edge: edgeOptsOf(doc), kn5Sha: res.kn5Sha, kn5Bytes: res.kn5Bytes, aiSha: res.aiSha, files, ms: Date.now() - t0 }));
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (e) { console.log(JSON.stringify({ tree: LABEL, fixture: fx, error: `${e.code || ''} ${String(e.message).slice(0, 200)}` })); }
}
