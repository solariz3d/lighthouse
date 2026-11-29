'use strict';
// The D680 merge steps (O's hand-back §2.7, the chair's dispatch of 12:44:51Z): fromwords calls layEdge once; layEdge reads A's apronSettingsOf; edgeReachM too;
// coreshell spreads edgeOptsOf.
module.exports = {
  'src/export/edgelay.js': [
    [`const { withUnderskin, UNDERSKIN_OFFSET_M } = require('./underskin.js');
const { withApron, APRON_WIDTH_M } = require('./apron.js');`,
     `const { withUnderskin } = require('./underskin.js');
const { withApron, apronSettingsOf } = require('./apron.js');`],
    [`function edgeReachM(o = {}) { return (o.edgeApronM === undefined ? APRON_WIDTH_M : o.edgeApronM) + (o.undersideDepthM === undefined ? UNDERSKIN_OFFSET_M : o.undersideDepthM); }`,
     `function edgeReachM(o = {}) { const a = apronSettingsOf(o); return a.widthM + a.depthM; }`],
    [`function layEdge(scene, mesh, segs, o = {}, lane = null) {
  const aproned = withApron(withUnderskin(scene, mesh, segs), mesh, segs, { widthM: o.edgeApronM === undefined ? APRON_WIDTH_M : o.edgeApronM, lane });`,
     `function layEdge(scene, mesh, segs, o = {}, lane = null) {
  // the merge of A's D680 role 2 (pane C): the width, the slope and the underside's depth, each the default when unset, read in the one place the export reads them
  const a = apronSettingsOf(o);
  const aproned = withApron(withUnderskin(scene, mesh, segs, { depthM: a.depthM }), mesh, segs, { widthM: a.widthM, slopeDeg: a.slopeDeg, depthM: a.depthM, lane });`],
    [`//                                         (underskin.js withUnderskin), the apron at \`o.edgeApronM\` (default APRON_WIDTH_M) with the pit lane's span \`lane\` (apron.js withApron),`,
     `//                                         (underskin.js withUnderskin) at the track's depth, the apron at its width and slope (apron.js apronSettingsOf: \`edgeApronM\`,
//                                         \`edgeApronSlopeDeg\`, \`undersideDepthM\`, each the default when unset) with the pit lane's span \`lane\` (apron.js withApron),`],
    [`//                                         \`undersideDepthM\` (the last two from A's D680 role 2; until that merge the export reads only the first)`,
     `//                                         \`undersideDepthM\` (the last two from A's D680 role 2; the export and the preview read all three since the merge)`],
  ],
  'src/export/fromwords.js': [
    [`const { withUnderskin } = require('./underskin.js');
const { withApron, apronSettingsOf } = require('./apron.js');`,
     `const { apronSettingsOf } = require('./apron.js');   // the apron's settings, for the pass-clearance warning (the lay itself is edgelay.js layEdge)
const { layEdge } = require('./edgelay.js');   // THE EDGE: the underside skin, the apron and the light hull, one composition the export and the preview share (D680)`],
    [`const { withLightHull } = require('./lighthull.js');   // the hull's bottom with as few triangles as its shape needs
`, ``],
    [`  try { aproned = withApron(withUnderskin(boxed, mesh, segs, { depthM: apr.depthM }), mesh, segs, { widthM: apr.widthM, slopeDeg: apr.slopeDeg, depthM: apr.depthM, lane: laneSpan }); } catch (e) { throw new ExportError('BAD_OPTION', e.message); }
  // the hull's bottom redrawn light (src/export/lighthull.js): drawn only, every physics node as it was; \`lightHull: false\` keeps the full skin, for a before/after comparison only
  if (o.lightHull !== false) aproned = withLightHull(aproned, mesh, segs);`,
     `  // the skin, the apron and the hull's bottom redrawn light (src/export/lighthull.js: drawn only, every physics node as it was; \`lightHull: false\` keeps the full skin,
  // for a before/after comparison only), as ONE call the preview makes too (src/export/edgelay.js layEdge; the D680 merge, pane C). A refusal from any of the three is
  // the option's (before the merge the light hull was outside this catch; it throws nothing of its own)
  try { aproned = layEdge(boxed, mesh, segs, o, laneSpan); } catch (e) { throw new ExportError('BAD_OPTION', e.message); }`],
  ],
  'app/core/coreshell.js': [
    [`      // D572: the track's edge apron width (Track ▸ Edge apron) when it set one; a track that never did leaves it out, so the exporter's default holds
      if (doc().edgeApronM !== undefined) opts = { edgeApronM: doc().edgeApronM, ...opts };
      // D680: its slope and the underside's depth the same way
      if (doc().edgeApronSlopeDeg !== undefined) opts = { edgeApronSlopeDeg: doc().edgeApronSlopeDeg, ...opts };
      if (doc().undersideDepthM !== undefined) opts = { undersideDepthM: doc().undersideDepthM, ...opts };`,
     `      // D572 / D680: the track's edge fields (Track ▸ Edge apron: its width, slope and underside depth) when it set them; a track that never did leaves them out, so
      // the exporter's defaults hold. Read by src/export/edgelay.js edgeOptsOf, the preview's own reading, so the two cannot disagree on which fields count (the merge, pane C)
      opts = { ...require('../../src/export/edgelay.js').edgeOptsOf(doc()), ...opts };`],
  ],
};
