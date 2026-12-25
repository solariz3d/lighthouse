'use strict';
/* builder.js: the pictures of map-stills with the track builder's page in place of the hub's: page builder. Cameras are your own (eyes); it is always the builder's own day.
 * Each picture waits until all that its camera calls for is in. road yes lays a road past the butte north of the hub first. */
const path = require('path'), T = require('../../lib/tree.js'), { openBuilder } = require('./builderworld.js'), { eyesOf } = require('./eyes.js');
const WAIT = 240;   // s
async function pictures({ inputs, out, log }) {
  const root = path.resolve(inputs.checkout || ''), eyes = await eyesOf(inputs.eyes, inputs.roads ? path.resolve(inputs.roads) : root);
  if (!inputs.checkout || !eyes.length) throw T.refuse('page builder needs a checkout and eyes');
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'builder stills ' + path.basename(root));
  const b = await openBuilder({ root, log }); let bad = 0;
  try {
    log(`he can draw after ${b.drawS.toFixed(1)} s, the land stands after ${b.landS.toFixed(1)} s`); if (inputs.road === 'yes') await b.road();
    for (const e of eyes) {
      await b.stand(e.eye, e.at, 2 * Math.atan(12 / e.lens)); await new Promise((r) => setTimeout(r, 400)); const s = await b.whole(WAIT);
      if (s === null) { bad++; log(`FAULT ${e.name}: not all in after ${WAIT} s`); }
      const file = path.join(out, `builder_${e.name}.jpg`); await b.page.screenshot({ path: file, type: 'jpeg', quality: 88 }); log(`${file}, ${((Date.now() - b.t0) / 1000).toFixed(0)} s after the address`);
    }
    const S = await b.state(); if (S && S.areas) { for (const l of [S.areas, S.stops]) if (l) { log('standing: ' + Object.entries(l.areas).map(([n, a]) => n + (a.side === 'near' ? ' (near)' : '')).join(', ')); for (const [n, w] of Object.entries(l.failed)) { bad++; log(`FAULT ${n} is left out: ${w}`); } } }
    for (const e of new Set(b.errors)) if (/^warn/.test(e)) log('note ' + e.slice(0, 160)); else { bad++; log('FAULT ' + e); } for (const m of new Set(b.missing)) log('note not found: ' + m);
  } finally { await b.close(); }
  return bad ? 1 : 0;
}
module.exports = { pictures };
