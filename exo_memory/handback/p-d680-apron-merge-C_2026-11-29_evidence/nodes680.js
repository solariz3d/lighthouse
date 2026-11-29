// nodes680.js <tree> <copiesDir> <variant> <out.json>: pane C, D680 merge. Every *.t180track in <copiesDir> (copies of his saved tracks, plus the closed fixtures)
// is opened by <tree>'s own document.js, given <variant>'s edge fields, and exported through <tree>'s shell exportArgs and fromwords.js buildFromSegments, as A's
// export-apron-tunable.test.js nodesOf does. Written out per file, by NUMBER (no file name, no geometry): the refusal's code, or each mesh node's sha256 over its
// material, positions, normals, uvs and indices.
//   variant: none (the file as saved) | today (25° and 1.5 m written) | thinner (an underside 0.1 mm thinner: the red control) | steeper (a slope 0.01° steeper)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [, , TREE, DIR, VARIANT, OUT] = process.argv;
if (!TREE || !DIR || !VARIANT || !OUT) { console.error('usage: nodes680.js <tree> <copiesDir> <variant> <out.json>'); process.exit(2); }
const D = require(path.join(TREE, 'src', 'core', 'document.js'));
const FW = require(path.join(TREE, 'src', 'export', 'fromwords.js'));
const { createCoreShell } = require(path.join(TREE, 'app', 'core', 'coreshell.js'));
const VARIANTS = {
  none: (d) => d,
  today: (d) => D.setUndersideDepth(D.setEdgeApronSlope(d, 25), 1.5),
  thinner: (d) => D.setUndersideDepth(d, 1.4999),
  steeper: (d) => D.setEdgeApronSlope(d, 25.01),
};
const vary = VARIANTS[VARIANT];
if (!vary) { console.error(`unknown variant ${VARIANT}`); process.exit(2); }
const bytesOf = (n) => Buffer.concat([Buffer.from(String(n.material)), ...[n.positions, n.normals, n.uvs, n.indices].map((a) => (a ? Buffer.from(a.buffer, a.byteOffset, a.byteLength) : Buffer.alloc(0)))]);
(async () => {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.t180track') || f.endsWith('.json')).sort(), out = [];
  let n = 0;
  for (const f of files) {
    const row = { n: ++n };
    try {
      const doc = vary(D.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
      const sh = await createCoreShell({ autosaveMs: 0 }); sh.adopt(doc);
      const [segs, meta, o] = sh.exportArgs({}), r = FW.buildFromSegments(segs, meta, o), nodes = {};
      (function walk(x) { if (x.type === 'mesh') nodes[x.name] = crypto.createHash('sha256').update(bytesOf(x)).digest('hex'); for (const c of x.children || []) walk(c); })(r.acScene.root);
      row.nodes = nodes;
    } catch (e) { row.refused = e.code || e.name || 'ERROR'; }
    out.push(row);
    process.stderr.write(`${row.n}${row.refused ? ' ' + row.refused : ''} `);
  }
  fs.writeFileSync(OUT, JSON.stringify(out));
  process.stderr.write('\n');
})().catch((e) => { console.error(e); process.exit(1); });
