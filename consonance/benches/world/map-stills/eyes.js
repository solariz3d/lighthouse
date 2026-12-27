'use strict';
/* eyes.js: cameras that are asked for and stand in no table: a point over the ground, or a driver's place on a road. It reads words and a checkout's own table of
 * roads and opens nothing, so whatever is wrong is said before a browser starts.
 *
 *   eyesOf(words, root) -> [{ name, group: 'eyes', eye, at, lens }]     root: the checkout whose roads are meant
 *     words   eyes with ; between them, or a .json file: { "<name>": "<eye>", ... } or [ "<eye>", ... ]
 *     an eye  [name:] x,z,up to x,z,up [lens mm]                         world metres; up: metres over the ground there
 *             y3.5 in up's place is a height in the world, or from the zero of the place whose frame it is: for an eye under a roof, in a cave, on a deck
 *             a point may be in a place's own frame: <place> x,z,up (motel 18,56,2), and the two may be in different ones
 *             [name:] <road> @ <metres along it> [back] [ahead <metres>] [lens mm]     back: driving it the other way
 *   placesOf(root) -> { rows: { <name>: its row of the plan }, toWorld }     every place of a checkout: its plan's, and its stops' where they have a list of their own
 *   eye, at   [x, z, up], and on a bridge or its way up [x, z, up, deck, share]: so much of the way from the ground to the deck (run.js stand) */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const T = require('../../lib/tree.js');

const DRIVER = 1.15, TAR = 0.04, AHEAD = 60, LENS = 24, LOWEST = 0.3;   // m: a driver's eyes over the tar, the tar over the ground, how far on he looks; mm
const LANE = 2.5, EASE = 20;                                             // m: his place right of the middle is a quarter of the road, at most this; a road eases up to a deck over so much
const FORMS = 'an eye is  x,z,up to x,z,up  (world metres, up over the ground: where it stands, then what it looks at; <place> x,z,up is a point in the own frame of that place; y3.5 instead of up is a height of its own, for under a roof) or  <road> @ <metres along it> [back] [ahead <metres>];  a name: may stand before it and lens <mm> after it, and ; goes between two eyes';

async function roadsOf(root) {
  const f = path.join(root, 'app/home/world/outside/network.js'); if (!fs.existsSync(f)) throw T.refuse(`${root} has no table of roads (no ${path.basename(f)}); give as roads a checkout that has the road`);
  let m; try { m = await import(pathToFileURL(f).href); } catch (e) { throw T.refuse(`the roads of ${root} could not be read: ${e.message}`); }
  if (!Array.isArray(m.ROADS)) throw T.refuse(`${f} gives no list of ROADS`);
  return { roads: m.ROADS, bridges: m.BRIDGES || [] };
}
async function placesOf(root) {
  const dir = path.join(root, 'app/home/world/areas'), rows = {}; let toWorld = null;
  for (const f of ['plan.js', 'stops/index.js'].map((n) => path.join(dir, n))) { if (!fs.existsSync(f)) continue; let m; try { m = await import(pathToFileURL(f).href); } catch (e) { throw T.refuse(`the places of ${root} could not be read: ${e.message}`); }
    toWorld = toWorld || m.toWorld; for (const k of ['AREAS', 'BESIDE', 'STOPS']) for (const [n, p] of Object.entries(m[k] || {})) if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) rows[n] = p; }
  if (!toWorld || !Object.keys(rows).length) throw T.refuse(`${root} has no plan of its places; give the points in world metres`);
  return { rows, toWorld };
}
const NUM = '\\s*-?\\d+(?:\\.\\d+)?\\s*', POINT = new RegExp(`^(?:([A-Za-z][\\w-]*)\\s+)?(${NUM},${NUM},(?:\\s*y)?${NUM})$`);
function onRoad({ roads, bridges }, root, said, { name, metres, back, ahead }) {
  const R = roads.find((r) => r.name.toLowerCase() === name.toLowerCase());
  if (!R) { const near = roads.filter((r) => name.toLowerCase().split(/\W+/).some((w) => w.length > 3 && r.name.toLowerCase().includes(w))); throw T.refuse(`there is no road called ${name} in ${root}. ${near.length ? 'Like it' : 'There are'}: ${(near.length ? near : roads).map((r) => r.name).join('; ')}. If it is in another checkout only, give that one as roads`); }
  const p = [...R.p], y = R.y ? [...R.y] : null; if (R.closed && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) > 0.01) { p.push(p[0]); if (y) y.push(y[0]); }
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const all = s.at(-1), way = back ? -1 : 1, on = metres + way * ahead;
  if (metres > all) throw T.refuse(`${said}: ${R.name} is ${Math.floor(all)} m long`);
  if (!R.closed && (on < 0 || on > all)) throw T.refuse(`${said}: ${ahead} m ahead is past the end of ${R.name}, which is ${Math.floor(all)} m long. Give a smaller ahead, or drive it the other way (${back ? 'without back' : 'back'})`);
  const spot = (q) => { const d = R.closed ? ((q % all) + all) % all : q; let i = 1; while (i < s.length - 1 && (s[i] < d || s[i] === s[i - 1])) i++;
    const [a, b] = [p[i - 1], p[i]], l = s[i] - s[i - 1], t = (d - s[i - 1]) / l, side = way * Math.min(LANE, (R.w || 7) / 4);   // right of the way he drives
    const out = [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * side, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * side, DRIVER + TAR];
    for (const B of bridges) { const off = Math.max(B.from - d, d - B.to, 0) / EASE; if (B.road === R.name && off < 1) return [...out, y ? y[i - 1] + (y[i] - y[i - 1]) * t : B.deck, 1 - off * off * (3 - 2 * off)]; }
    return out; };
  return { eye: spot(metres), at: spot(on) };
}

function listOf(words) {   // [[name or '', what it says]]
  if (!/\.json$/i.test(words.trim())) return words.split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^([A-Za-z0-9][\w-]*)\s*:\s*(.*)$/.exec(x); return m ? [m[1], m[2]] : ['', x]; });
  const f = path.resolve(words.trim()); let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw T.refuse(`the eyes could not be read from ${f}: ${e.message}`); }
  const l = Array.isArray(j) ? j.map((x) => ['', x]) : Object.entries(j || {}); if (!l.length || l.some(([, x]) => typeof x !== 'string')) throw T.refuse(`${f} holds { "<name>": "<eye>" } or [ "<eye>" ]; ${FORMS}`);
  return l;
}
async function eyesOf(words, root) {
  if (!String(words || '').trim()) return [];
  const out = [], list = listOf(words); if (!list.length) throw T.refuse(FORMS);
  let table = null, plan = null;
  for (const [given, says] of list) {
    const wrong = (why) => T.refuse(`${JSON.stringify(says)}: ${why}`), l = /^(.*?)[\s,]+lens\s+(\S+)$/i.exec(says), text = (l ? l[1] : says).trim(), lens = l ? Number(l[2]) : LENS; let e, name;
    if (given && !/^[A-Za-z0-9][\w-]*$/.test(given)) throw wrong(`its name ${JSON.stringify(given)} becomes a file's: letters, digits, - and _ only`);
    if (!(lens >= 8 && lens <= 800)) throw wrong('lens is 8 to 800 mm');
    if (text.includes('@')) {
      const m = /^(.+?)\s*@\s*(\d+(?:\.\d+)?)\s*(?:m\b)?[\s,]*(back)?[\s,]*(?:ahead\s+(\d+(?:\.\d+)?))?$/i.exec(text); if (!m) throw wrong(FORMS);
      const road = { name: m[1], metres: Number(m[2]), back: !!m[3], ahead: m[4] === undefined ? AHEAD : Number(m[4]) }; if (!(road.ahead >= 1)) throw wrong('ahead is 1 m or more');
      table = table || await roadsOf(root); e = onRoad(table, root, says, road); name = `${road.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Math.round(road.metres)}${road.back ? '-back' : ''}`;
    } else {
      const two = text.split(/\s+to\s+/).map((q) => POINT.exec(q.trim())); if (two.length !== 2 || two.includes(null)) throw wrong(FORMS);
      const pts = []; for (const [, place, nums] of two) { const [x, z] = nums.split(',').map(Number), last = nums.split(',')[2].trim(), high = last.startsWith('y'), up = Number(last.replace(/^y/, '')), own = (a, b, zero) => (high ? [a, b, 0, zero + up, 1] : [a, b, up]); if (!place) { pts.push(own(x, z, 0)); continue; }
        plan = plan || await placesOf(root); const p = Object.hasOwn(plan.rows, place) ? plan.rows[place] : null; if (!p) throw wrong(`there is no place called ${place} in ${root}: ${Object.keys(plan.rows).join(', ')}. If it is in another checkout only, give that one as roads`); if (high && !Number.isFinite(p.y)) throw wrong(`${place} has no height of its own in the plan; give up over the ground`); pts.push(own(...plan.toWorld(p, x, z), p.y)); }
      if (pts[0].length === 3 && pts[0][2] < LOWEST) throw wrong(`the eye itself stands ${LOWEST} m or more over the ground`); if (pts[0].every((x, i) => x === pts[1][i])) throw wrong('it looks at the place where it stands');
      e = { eye: pts[0], at: pts[1] }; name = `eye_${Math.round(pts[0][0])}_${Math.round(pts[0][1])}`;
    }
    name = given || name; if (out.some((o) => o.name.toLowerCase() === name.toLowerCase())) throw wrong(`two eyes are called ${name}; put a name: before each`);
    out.push({ name, group: 'eyes', says: given ? says : '', lens, read: !!(table || plan), ...e });
  }
  return out;
}
module.exports = { eyesOf, placesOf };
