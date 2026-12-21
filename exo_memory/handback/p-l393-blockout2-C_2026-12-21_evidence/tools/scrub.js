// one-off: the builder files carry no room words (pane letters, hand-backs, lap ids); and the constants block made whole again
const fs = require('fs'), D = 'C:/consonance-scratch/c-l393-blockout/blender/hub/';
const edit = (f, pairs) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${f}: missing ${a.slice(0, 70)}`); s = s.split(a).join(b); } fs.writeFileSync(D + f, s); };
edit('drive.js', [
  ["const EDGE_TOL_M = 1e-4;\n", "const EDGE_TOL_M = 1e-4;       // a route's vertex this close to an edge radius or line is on it\n"],
  ["// the loops filling each deck between its inner loop and its outer edge (deckMesh ): how many, at what bearing step, and how much closer together near\n// the inner loop (power), chosen by the worst triangle's long edge squared over twice its area (the hand-back has the trials)",
   "// the loops filling each deck between its inner loop and its outer edge (deckMesh's fill): how many, at what bearing step, and how much closer together\n// near the inner loop (power), chosen by the worst triangle's long edge squared over twice its area (about 15, where one loop to the edge gave 200)"],
  ["const JAMB_CLEAR = 0.2 * Math.PI / 180;   // the well's circle points kept this far (in bearing) from a jamb, so no sliver stands beside it         // a deck's band of radial quads round the well, out from its face (deckMesh)       // a route's vertex this close to an edge radius or line is on it",
   "const JAMB_CLEAR = 0.2 * Math.PI / 180;   // the well's circle points kept this far (in bearing) from a jamb, so no sliver stands beside it"],
  ["// WHAT IS A ROUTE, WHAT IS A DECK (the drivetest's §6, read before laying any of this):", "// WHAT IS A ROUTE, WHAT IS A DECK (as the builder-laid test piece, blender/drivetest, found them):"],
  ["// THE MESH SETTINGS are the drivetest's (its §4), not the builder's defaults:", "// THE MESH SETTINGS are the builder-laid test piece's, not the builder's defaults:"],
  ["misplaces a point on a sliver by centimetres: the first build's correction)", "misplaced a point on a 24 m sliver by 12 to 20 mm here)"],
]);
edit('seams.py', [["read up to 23 mm where the exported triangles stand 0.2 mm off (the first build's correction, in the hand-back).", "read up to 23 mm where the exported triangles stand 0.2 mm off."]]);
edit('build_hub.py', [["(where his track will join)", "(where a track will join)"], ["(the first build wound all six inward; qa_check found it)", "(wound the other way, all six faced inward)"]]);
edit('check.js', [
  ["//   Seam-a: A's rule (the drivetest's checker, blender/testpiece/measure.js, given with --a-rule as a folder holding it and its imports), unedited, on", "//   Seam-a: the test piece's rule (blender/testpiece/measure.js, given with --piece-rule as a folder holding it and its imports), unedited, on"],
  ["  // seam-a: A's rule, unedited, on the same file", "  // seam-a: the test piece's rule, unedited, on the same file"],
  ["`seam-a: A's rule finds", "`seam-a: the test piece's rule finds"],
  ["--a-rule", "--piece-rule"], ["(arg('--a-rule'))", "(arg('--piece-rule'))"], ["path.resolve(arg('--a-rule'))", "path.resolve(arg('--piece-rule'))"],
]);
edit('build_hub.js', [["--a-rule", "--piece-rule"]]);
console.log('scrubbed');
