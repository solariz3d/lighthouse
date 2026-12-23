// The list casting its OWN shadow: the road and the palm close by, in a page that has no tiles in it at all. To hold against pics.js's road_tiles.png and under_tiles.png.
// node shadow.js <checkout> <out dir> <date>
const fs = require('fs'), Module = require('module'), F = 'C:/consonance-scratch/c-l404-out/pics.js'; let t = fs.readFileSync(F, 'utf8');
const cut = (a, b, to) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0 || t.split(a).length !== 2) throw new Error('not once: ' + a); t = t.slice(0, i) + to + t.slice(j); };
cut("to: `  { const v = {", "}];\n(async", "to: `  { const l = kit.list(G.palm, at.palm, { tile: 150, ${O} }); group.add(l); window.__palms = { v: { tiles: l }, group }; }\\n` ");
cut("for (const k of ['again', 'one', 'three', 'none'])", " { const me", "for (const k of ['again'])");
cut("out.png = {", " T.arm('tiles'); return out;", "out.png = { list: await b64(P.tiles.c) };");
cut("for (const [id, pose] of Object.entries(POSES)) {", " const calm", "for (const [id, pose] of Object.entries(POSES)) { if (!['road', 'under'].includes(id)) continue;");
const m = new Module(F); m.filename = F; m.paths = Module._nodeModulePaths(__dirname); m._compile(t, F);
