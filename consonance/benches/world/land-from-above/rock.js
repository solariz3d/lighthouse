'use strict';
/* rock.js: the rock of a road that is in the checkout's network and not yet in its land. It is made by the checkout's own kit (tools/land/highrock.cjs, with the noise and the numbers of
 * tools/hub-land.cjs), so what is seen here is what the bake will do, but for two things: the rain, which cuts gullies in it, and the tiles, for here every point is worked out.
 *
 *   rockOf({ checkout, network, plan, half, names, near, step }) -> (x, z, h) => the new height      names in the order the bake cuts them: the last one wins where two meet */
const fs = require('fs');
const path = require('path');
const { refuse } = require('../../lib/tree.js');

/** The kit hub-land.cjs hands to every rock tool, read out of that file: it bakes as soon as it is loaded, so it cannot be asked. */
function kitOf(checkout, network, plan, half) {
  const file = path.join(checkout, 'tools', 'hub-land.cjs'); if (!fs.existsSync(file)) throw refuse(checkout + ' has no tools/hub-land.cjs, so its rock cannot be tried');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/), from = lines.findIndex((l) => l.startsWith('const P = new Uint8Array(512)')), to = lines.findIndex((l) => l.startsWith('const mix = '));
  const one = (start) => { const l = lines.find((t) => t.startsWith(start)); if (!l) throw refuse('tools/hub-land.cjs of ' + checkout + ' has no line that begins with "' + start + '": rock.js of this bench has to be brought up to it'); return l; };
  if (from < 0 || to < from) throw refuse('tools/hub-land.cjs of ' + checkout + ' no longer has its noise where this bench looks for it: rock.js has to be brought up to it');
  const text = [...lines.slice(from, to + 1), one('const crack = '), one('const UP = '), one('const flutes = '), one('const bend = '), one('const CLIMB = '), 'return { noise, ss, mix, flutes, bend, CLIMB, VERGE, SINK, FOOT, ROUND };'].join('\n');
  return { NET: network, toLocal: plan.toLocal, outside: plan.outside, HALF: half, ...new Function('NET', text)(network) };
}

function rockOf({ checkout, network, plan, half, names, near, step = 2.5 }) {
  const roads = names.map((n) => network.ROADS.find((R) => R.name.toLowerCase() === n.toLowerCase()));
  roads.forEach((R, i) => { if (!R) throw refuse('rock: the checkout has no road called ' + JSON.stringify(names[i])); if (!R.rock || !R.y) throw refuse('rock: ' + JSON.stringify(R.name) + ' does not say what it does to the rock (rock: { heaps, takes, over, face }, as outside/north_line.js does), so there is nothing to try'); });
  const kit = kitOf(checkout, network, plan, half), highrock = require(path.join(checkout, 'tools', 'land', 'highrock.cjs'));
  const cuts = roads.map((R) => { const k = highrock(kit, R.rock); return { k, lim: k.wallRoad(R, () => step) }; });
  // over the bed of a road that stands, and has no wall, it lifts nothing; from the bed's edge it rises gently, as in the bake
  const beds = network.ROADS.filter((R) => !R.wall && !roads.includes(R)).map((R) => [near(R, 60), R.w / 2 + (R.gravel || 1) + Math.SQRT2 * step]);
  return (x, z, was) => {
    let h = was; for (const { k, lim } of cuts) h = k.onWall(lim, x, z, h);
    if (h > was + 0.01) for (const [bed, wide] of beds) { const q = bed(x, z); if (q) { const e = Math.max(0, q.d - wide); h = Math.min(h, was + 0.18 * e + 0.02 * e * e); } }
    return h;
  };
}
module.exports = { rockOf };
