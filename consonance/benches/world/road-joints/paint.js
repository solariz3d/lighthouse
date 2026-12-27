'use strict';
/* paint.js: the painted lines at every end of every road, as the checkout draws them, and what breaks where one goes on into the next.
 *
 *   readPaint(checkout) -> Map, a road's name to [first, last]: { middle, dash, edge, shows }     or it throws, where the checkout has no paint to read
 *     middle   the line down the middle there: 0 none, 1 broken, 2 double
 *     dash     m from the end back along the road to the middle of the nearest dash, 0 to `every`; every: from one dash to the next
 *     edge     m from the road's middle to its white line
 *     shows    is the line drawn right up to the end, or does it leave off a little before
 *   breaksAt(a, b, set) -> [what a driver sees change], for two such ends, one going on into the other
 *
 * It asks the checkout's own modules, those that make the desert's roads (outside/made.js, roadside/lay.js, roadside/place.js), so a rule changed there is seen here. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { pathToFileURL } = require('url');

const EVERY = 9, LINE_AT = 0.35, WHOLE = 1.1;   // m, as roadside/ring/kept.js and ranks.js have them: from dash to dash; an edge line's place at the least; a line this near another road's tar is fading out
const NAMES = ['no line', 'a broken line', 'a double line'];

async function readPaint(checkout) {
  const world = path.join(path.resolve(checkout), 'app', 'home', 'world'), of = (f) => import(pathToFileURL(path.join(world, f)).href), dir = path.join(world, 'outside');
  const [L, F, M, Lay, Place] = await Promise.all(['outside/land.js', 'outside/landfile.js', 'outside/made.js', 'roadside/lay.js', 'roadside/place.js'].map(of)), halves = F.HALVES || F.default.HALVES, parse = L.parseLand || L.default.parseLand;
  const raw = zlib.gunzipSync(Buffer.concat(halves.map((n) => fs.readFileSync(path.join(dir, n))))), land = parse(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const roads = M.roadsHere(), beds = new Map(), { lengths } = M.tarOf({ land, beds }).paved, out = new Map();
  for (const road of roads) { if (road.kind !== 'paved' || road.closed) continue; const mine = lengths.filter((g) => g.data.road === road.name && !g.data.mouth); if (!mine.length) continue;
    const line = Lay.layLine(road, { land, roads, bed: beds.get(road.name) }), dress = Place.dressOf(line, { lamps: [] }, roads), rows = line.stations.length;
    out.set(road.name, [0, 1].map((end) => { const g = mine[end ? mine.length - 1 : 0], { aRoad: [R], aRank: [K], aSide: [S] } = g.attributes, n = R.length / 4, first = end ? n - g.data.across : 0, at = first + (g.data.across >> 1), share = K[4 * at + 3], every = EVERY * (share > 0 ? share : 1), s = R[4 * at + 1], past = ((s % every) + every) % every;
      let near = Infinity; for (let i = first; i < first + g.data.across; i++) if (Math.abs(R[4 * i]) <= R[4 * i + 2]) near = Math.min(near, K[4 * i + 2]);
      return { middle: share > 0 ? dress[4 * (end ? rows - 1 : 0)] : 0, dash: end ? past : (every - past) % every, every, edge: R[4 * at + 2] - Math.max(S[2 * at], LINE_AT), shows: near >= WHOLE }; })); }
  return out;
}

function breaksAt(a, b, { dash, edge }) {
  const out = []; if (a.middle !== b.middle) out.push({ what: 'middle', size: Math.abs(a.middle - b.middle), say: NAMES[a.middle] + ' goes over into ' + NAMES[b.middle] });
  // how far the two nearest dashes are from being one, or a whole number of steps apart
  if (a.middle === 1 && b.middle === 1) { const every = (a.every + b.every) / 2, both = (a.dash + b.dash) % every, off = Math.min(both, every - both); if (off > dash) out.push({ what: 'dash', size: off, say: 'the dashes are ' + off.toFixed(1) + ' m out of step' }); }
  const step = Math.abs(a.edge - b.edge); if (step > edge) out.push({ what: 'edge', size: step, say: 'each edge line steps ' + step.toFixed(2) + ' m aside' });
  if (!a.shows || !b.shows) out.push({ what: 'gap', size: 1, say: 'the lines leave off a little before the joint' });
  return out;
}
module.exports = { readPaint, breaksAt };
