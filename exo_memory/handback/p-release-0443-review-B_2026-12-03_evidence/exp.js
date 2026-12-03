// exp.js <tree>: pane C, 0.4.43 review R2. On one tree (git archive of a commit), for fixtures closed and open: build as ailine_vertical.test.js's testBuild
// does (open: startLayout open + test export; closed: the lap), then print the AI line's sha256, point count, first and last points, their distance along the
// built road's centreline from its start and from its end, and (tip only) outline.png's size, width x height, and the size the app's stored-block writer gives.
'use strict';
const path = require('path'), fs = require('fs'), crypto = require('crypto'), zlib = require('zlib');
const T = path.resolve(process.argv[2]), r = (p) => require(path.join(T, p));
const D = r('src/core/document.js'), AD = r('src/core/adapter.js'), FW = r('src/export/fromwords.js'), { readAiLine } = r('src/export/ailine.js');
const { startLayout } = r('app/core/coreshell.js'), TF = r('src/export/trackfiles.js');
let shim = null; try { shim = r('app/export/node-shim.js'); } catch (e) { /* base may differ */ }
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
const FX = path.join(__dirname, 't_ccd7791', 'test', 'fixtures');   // the same fixture bytes for both trees
const rows = [['F1-bowl-default-lap-closed.core2.json', false], ['F2-halfpipe-default-lap-closed.core2.json', false], ['F6-bowl-r-brushed.core2.json', false],
  ['F5-flat-20m-bank-30.core2.json', true], ['F7-hill-then-jump.core2.json', true], ['F8-mixed-families.core2.json', true], ['F3-bowl-narrow-12m-cap-binds.core2.json', true]];
for (const [file, open] of rows) {
  try {
    const doc = D.parse(fs.readFileSync(path.join(FX, file), 'utf8')), segs = AD.toSegments(doc), lift = (q) => AD.offsetPath(doc, segs, q);
    const start = { pos: doc.start.pos.slice(), theta: doc.start.heading, p: doc.start.pitch };
    const b = FW.buildFromSegments(segs, { name: 'rv', liftPath: lift, start }, { markers: startLayout(segs, lift, start, open ? { open: true } : {}), test: open });
    const P = readAiLine(b.ai).points.map((q) => q.pos);
    // the built road's centreline: b.path's stations (pos, s), nearest station to each end point
    const st = (b.path && (b.path.stations || b.path.pts || b.path)) || [];
    const sp = Array.isArray(st) ? st : []; let s0 = null, s1 = null, L = null;
    if (sp.length && sp[0].pos) { L = sp[sp.length - 1].s - sp[0].s; const near = (p) => { let best = null, bd = Infinity; for (const x of sp) { const d = Math.hypot(x.pos[0] - p[0], x.pos[1] - p[1], x.pos[2] - p[2]); if (d < bd) { bd = d; best = x; } } return { s: best.s - sp[0].s, off: bd }; };
      const a = near(P[0]), z = near(P[P.length - 1]); s0 = `${a.s.toFixed(3)} (off ${a.off.toFixed(3)})`; s1 = `${(L - z.s).toFixed(3)} (off ${z.off.toFixed(3)})`; }
    let png = '';
    if (open && TF.outlinePng && b.path) { const o = TF.outlinePng(b.scene, b.path), w = o.readUInt32BE(16), h = o.readUInt32BE(20);
      // the app's size: the same picture through the app's stored-block deflate
      let app = '-'; if (shim && shim.deflateSync) { let i = 8, idat = []; while (i < o.length) { const n = o.readUInt32BE(i), ty = o.toString('ascii', i + 4, i + 8); if (ty === 'IDAT') idat.push(o.subarray(i + 8, i + 8 + n)); i += 12 + n; }
        const raw = zlib.inflateSync(Buffer.concat(idat)), st2 = shim.deflateSync(raw); app = o.length - Buffer.concat(idat).length + st2.length; }
      png = ` outline.png ${w}x${h} node ${o.length} B, app ${app} B`; }
    console.log(`${file} ${open ? 'OPEN' : 'closed'}: ai ${sha(b.ai)} ${b.ai.length} B, ${P.length} pts; first ${P[0].map((v) => v.toFixed(3))} last ${P[P.length - 1].map((v) => v.toFixed(3))}; road ${L === null ? '?' : L.toFixed(1)} m, first in ${s0}, last before end ${s1}; path keys ${b.path ? Object.keys(b.path).slice(0, 6) : '-'}${png}`);
  } catch (e) { console.log(`${file}: ERROR ${e.code || ''} ${e.message.split('\n')[0]}`); }
}
