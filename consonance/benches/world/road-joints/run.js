'use strict';
/* run.js: a checkout's road network, read for bad joints before anything is baked: where one road breaks where another begins, or inside itself.
 * Only the rows of roads are read (and the ground, for a road with no heights of its own that meets one that has them; for paint, the checkout's own modules make its roads). Nothing is written but the results.
 *
 *   sharp    a sharp point inside a road, with the radius that angle means at that spacing
 *   angle    two roads that meet end to end and do not go on in one line
 *   height   a step in height where a road's end meets another road, at its end or its side
 *   width    a width that jumps where two roads meet end to end
 *   loose    an end that lies on no other road
 *   beside   the same, but another road's edge is close by: a stub
 *   slant    an end that comes on to another road's side neither square nor along it
 *   paint    the painted lines change where one road goes on into the next: another middle line, dashes out of step, an edge line that steps aside, a line that leaves off (paint.js)
 *
 * A row is a FAULT, or it is told as fair: a bend that turns the same way at the points beside it, or a loose end the network itself explains. */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { refuse } = require('../../lib/tree.js');
const heavy = require('../../../tools/heavy-run.js');
const { dataDir } = require('../../../tools/state-manifest.js');
const { readPaint, breaksAt } = require('./paint.js');

const KINDS = ['sharp', 'angle', 'height', 'width', 'loose', 'beside', 'slant', 'paint'];
const NET = ['app', 'home', 'world', 'outside', 'network.js'];
const SAME = 0.05;      // m: two points nearer than this are one point
const ALONE = 2.5;      // a point that bends this many times more than both points beside it stands alone: a kink, however wide the spacing
const BACK = 6;         // m: the way a road comes in on another's side is taken over its last metres, so that one short piece does not decide it
const GOES_ON = 45;     // degrees: of three ends in one place, two that turn less than this are one road going on, and the third is a side road
const CROWN = 0.02;     // m a metre: how much each half of a straight road that is laid with a lean falls outward
const D = 180 / Math.PI, mix = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const unit = (a, b) => { const l = dist(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const between = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * D;
const f1 = (v) => v.toFixed(1), f2 = (v) => v.toFixed(2);

// ---- reading ----
function lineOf(R, i) {
  const what = 'the road ' + JSON.stringify(R && R.name || 'number ' + (i + 1));
  if (!R || !Array.isArray(R.p) || !R.p.every((q) => q && Number.isFinite(q[0]) && Number.isFinite(q[1]))) throw refuse(what + ' has no line of points [x, z]');
  if (!(R.w > 0)) throw refuse(what + ' has no width');
  const heights = R.y ? Array.from(R.y) : null; if (heights && (heights.length !== R.p.length || !heights.every(Number.isFinite))) throw refuse(what + ' needs one height for each point: it has ' + heights.length + ' for ' + R.p.length);
  const lean = R.lean && R.lean.length === R.p.length ? Array.from(R.lean) : null, keep = [];
  R.p.forEach((q, k) => { if (!keep.length || dist(q, R.p[keep[keep.length - 1]]) > SAME) keep.push(k); else if (k === R.p.length - 1 && keep.length > 1) keep[keep.length - 1] = k; });
  const closed = !!R.closed; if (closed && dist(R.p[keep[0]], R.p[keep[keep.length - 1]]) > SAME) keep.push(0);
  if (keep.length < 2) throw refuse(what + ' has all its points in one place');
  const p = keep.map((k) => [R.p[k][0], R.p[k][1]]), s = [0]; for (let k = 1; k < p.length; k++) s.push(s[k - 1] + dist(p[k], p[k - 1]));
  return { name: String(R.name), w: R.w, half: R.w / 2, closed, runsOn: !!R.runsOn, into: R.into || '', p, s, L: s[s.length - 1], y: heights && keep.map((k) => heights[k]), lean: lean && keep.map((k) => lean[k]) };
}
async function network(checkout) {
  const file = path.join(path.resolve(checkout), ...NET);
  if (!fs.existsSync(file)) throw refuse(checkout + ' has no road network: ' + NET.join('/') + ' is not in it');
  let m; try { m = await import(pathToFileURL(file).href + '?at=' + fs.statSync(file).mtimeMs); } catch (e) { throw refuse('the road network does not load, somebody may be editing it: ' + e.message); }
  if (!Array.isArray(m.ROADS) || !m.ROADS.length) throw refuse('the road network has no ROADS');
  return { roads: m.ROADS.map(lineOf), flats: Array.isArray(m.FLATS) ? m.FLATS : [] };
}
const fall = (lean, v) => lean * v - Math.max(0, CROWN - Math.abs(lean)) * Math.abs(v);
/** The nearest place on a road's middle: d metres off, s along, v to its right, way its direction there, y its height at that side place (null: none of its own) */
function nearest(R, [x, z]) {
  let best = null;
  for (let k = 1; k < R.p.length; k++) {
    const a = R.p[k - 1], b = R.p[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
    if (!best || d < best.d) best = { d, k, t };
  }
  const { d, k, t } = best, a = R.p[k - 1], way = unit(a, R.p[k]), v = way[0] * (z - a[1]) - way[1] * (x - a[0]);
  return { d, way, v, s: mix(R.s[k - 1], R.s[k], t), y: R.y ? mix(R.y[k - 1], R.y[k], t) + (R.lean ? fall(mix(R.lean[k - 1], R.lean[k], t), v) : 0) : null };
}
/** [x, z, height or null] at s metres along */
function pointAt(R, s) { let k = 1; while (k < R.p.length - 1 && R.s[k] < s) k++; const t = (s - R.s[k - 1]) / (R.s[k] - R.s[k - 1]); return [mix(R.p[k - 1][0], R.p[k][0], t), mix(R.p[k - 1][1], R.p[k][1], t), R.y ? mix(R.y[k - 1], R.y[k], t) : null]; }
/** Where a road that ends on another's side comes off that one's tar: the end itself lies under it. -> { at, a: its height there, b: the other's at its edge, d }. One that never comes off: its end */
function leaves(A, h) {
  for (let d = 0; d <= Math.min(A.R.L, 8 * h.R.half); d += 0.25) { const q = pointAt(A.R, A.e ? A.R.L - d : d), n = nearest(h.R, q); if (n.d >= h.R.half) return { at: q, a: q[2], b: n.y, d }; }
  return { at: A.at, a: A.y, b: h.y, d: 0 };
}
/** The two ends of a road. out: the way it points past its end, by its last piece; came: the same over its last metres */
const endsOf = (R) => (R.closed ? [] : [0, 1].map((e) => {
  const n = R.p.length - 1, at = R.p[e ? n : 0], back = Math.min(BACK, R.L);
  return { R, e, at, along: e ? R.L : 0, y: R.y ? R.y[e ? n : 0] : null, out: unit(R.p[e ? n - 1 : 1], at), came: unit(pointAt(R, e ? R.L - back : back), at) };
}));
/** Level ground this place lies on, by name. heading is the way its depth runs */
function flatAt(flats, [x, z]) {
  const f = flats.find((q) => { const h = q.heading / D, dx = x - q.x, dz = z - q.z; return Math.abs(dx * Math.cos(h) + dz * Math.sin(h)) <= q.d / 2 && Math.abs(dz * Math.cos(h) - dx * Math.sin(h)) <= q.w / 2; });
  return f ? String(f.name) : '';
}

// ---- the tests ----
function sharpIn(R, set) {
  const n = R.p.length, last = n - 1, ring = R.closed, at = (i) => R.p[ring ? ((i % last) + last) % last : i], turn = new Map(), rows = [];
  for (let i = ring ? 0 : 1; i < last; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), u = unit(a, b), v = unit(b, c), deg = between(u, v), la = dist(a, b), lb = dist(b, c);
    turn.set(i, { i, deg, sign: Math.sign(u[0] * v[1] - u[1] * v[0]), k: deg / (la + lb), gap: Math.min(la, lb), r: Math.min(la, lb) / (2 * Math.sin(Math.max(1e-9, deg / 2 / D))) });
  }
  const by = (i) => turn.get(ring ? ((i % last) + last) % last : i), same = (q, o) => (o && o.sign === q.sign ? o : { k: 0, deg: 0 });   // a turn the other way holds no bend up: that is a zigzag
  let group = null;
  for (const q of turn.values()) {
    if (q.deg <= set.angle) { group = null; continue; }
    const l = same(q, by(q.i - 1)), r = same(q, by(q.i + 1)), alone = q.k > ALONE * Math.max(l.k, r.k), off = q.r * (1 - Math.cos(q.deg / 2 / D)), coarse = off > set.flat, fault = q.r < set.radius || alone || coarse, here = { ...q, fault, alone, off, coarse, beside: [l.deg, r.deg] };
    if (group && group.sign === q.sign) { group.points++; group.total += q.deg; if ((fault && !group.worst.fault) || (fault === group.worst.fault && q.r < group.worst.r)) group.worst = here; } else { group = { sign: q.sign, points: 1, total: q.deg, worst: here }; rows.push(group); }
  }
  return rows.map(({ points, total, worst: w }) => ({
    kind: 'sharp', fault: w.fault, roads: [R.name], x: R.p[w.i][0], z: R.p[w.i][1], along: R.s[w.i], deg: w.deg, radius: w.r, spacing: w.gap, off: w.off, beside: w.beside, points, turned: total, score: Math.max(set.radius / w.r, w.off / set.flat, w.alone ? 1 + w.deg / set.angle : 0),
    say: f1(w.deg) + ' deg at points ' + f1(w.gap) + ' m apart, a ' + f1(w.r) + ' m bend' + (w.alone ? '; it stands alone (' + w.beside.map(f1).join(' and ') + ' beside it)' : '') + (w.coarse ? '; too few points: its flat sides lie ' + f2(w.off) + ' m off the round' : '') + (points > 1 ? '; ' + points + ' such points, ' + Math.round(total) + ' deg in all' : ''),
  }));
}
const place = (A, more) => ({ x: A.at[0], z: A.at[1], along: A.along, end: A.e ? 'last' : 'first', ...more });

function jointsOf(all, flats, ground, set, paint = null) {
  const ends = all.flatMap(endsOf), rows = [], pairs = [], noHeight = new Set();
  const turnOf = (A, B) => between(A.out, [-B.out[0], -B.out[1]]);
  for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) { const A = ends[i], B = ends[j]; if (dist(A.at, B.at) <= set.meet && !(A.R === B.R && A.R.L < 4 * set.meet)) pairs.push({ A, B, deg: turnOf(A, B) }); }
  const on = (A) => all.filter((R) => R !== A.R).map((R) => ({ R, ...nearest(R, A.at) })).filter((h) => h.d <= h.R.half + SAME), hosts = new Map(ends.map((A) => [A, on(A)]));
  const passes = (h) => h.R.closed || (h.s > set.meet && h.s < h.R.L - set.meet), side = new Map(), joined = new Set();
  /** a height at each of the two, with the ground's where a road has none of its own; two with none lie on the same ground, so there is no step to find */
  const step = (A, a, b, other, more, where = A.at) => {
    let by = '', limit = set.step; if (a === null && b === null) { noHeight.add(A.R.name); noHeight.add(other); return; }
    if (a === null || b === null) { if (!ground) { noHeight.add(a === null ? A.R.name : other); return; } const g = ground(where[0], where[1]); by = a === null ? A.R.name : other; if (a === null) a = g; else b = g; limit = set.groundStep; }
    const off = a - b; if (Math.abs(off) > limit) rows.push(place(A, { kind: 'height', fault: true, roads: [A.R.name, other], step: Math.abs(off), heights: [a, b], ground: by, score: Math.abs(off) / limit, say: f2(Math.abs(off)) + ' m step, ' + f2(a) + ' on ' + f2(b) + more + (by ? '; the height of ' + by + ' is the baked ground\'s' : '') }));
  };
  for (const { A, B, deg } of pairs) {
    if (hosts.get(A).some((h) => h.R !== B.R && passes(h))) continue;   // both end on a road that goes through: each is looked at against that one
    if (deg >= GOES_ON) {   // a third end here that one of the two goes on into makes the other a side road
      const third = pairs.filter((q) => q.deg < GOES_ON && q.A.R !== q.B.R), a = third.find((q) => q.A === A || q.B === A), b = third.find((q) => q.A === B || q.B === B);
      if (a && !b) { side.set(B, A.R); continue; } if (b && !a) { side.set(A, B.R); continue; } if (a && b) continue;
    }
    joined.add(A); joined.add(B); const roads = [A.R.name, B.R.name];
    if (deg > set.joint) rows.push(place(A, { kind: 'angle', fault: true, roads, deg, widths: [A.R.w, B.R.w], gap: dist(A.at, B.at), along2: B.along, score: deg / set.joint, say: f1(deg) + ' deg apart, end to end, ' + A.R.w + ' m against ' + B.R.w + ' m wide' }));
    const jump = Math.abs(A.R.w - B.R.w); if (jump > set.width) rows.push(place(A, { kind: 'width', fault: true, roads, jump, widths: [A.R.w, B.R.w], along2: B.along, score: jump / set.width, say: A.R.w + ' m wide against ' + B.R.w + ' m, ' + f1(jump / 2) + ' m at each edge, with no easing in the network' }));
    step(A, A.y, B.y, B.R.name, ', end to end');
    const mine = paint && paint.get(A.R.name), its = paint && paint.get(B.R.name); if (deg < GOES_ON && mine && its) for (const q of breaksAt(mine[A.e], its[B.e], { dash: set.dash, edge: set.edge })) rows.push(place(A, { kind: 'paint', fault: true, roads, what: q.what, size: q.size, along2: B.along, score: 1 + q.size, say: q.say }));
  }
  for (const A of ends) {
    if (joined.has(A)) continue;
    const forced = side.get(A), h = forced ? { R: forced, ...nearest(forced, A.at) } : hosts.get(A).sort((a, b) => a.d / a.R.half - b.d / b.R.half)[0];
    if (h) {
      const to = between(A.came, h.way), deg = Math.min(to, 180 - to), names = [A.R.name, h.R.name];
      if (deg > set.along && deg < 90 - set.square) rows.push(place(A, { kind: 'slant', fault: true, roads: names, deg, along2: h.s, score: 1 + Math.min(deg - set.along, 90 - set.square - deg) / 45, say: f1(deg) + ' deg to the side of the other (90 is square, 0 along it)' }));
      const o = leaves(A, h); step(A, o.a, o.b, h.R.name, o.d ? ', at its edge, ' + f1(o.d) + ' m from this end' : ', on its side', o.at); continue;
    }
    if (pairs.some((q) => q.A === A || q.B === A)) continue;
    const near = all.filter((R) => R !== A.R).map((R) => ({ R, ...nearest(R, A.at) })).map((q) => ({ ...q, gap: q.d - q.R.half })).sort((a, b) => a.gap - b.gap)[0], flat = flatAt(flats, A.at), goes = A.e === 1 && (A.R.runsOn || A.R.into);
    const kind = near && near.gap <= set.beside ? 'beside' : 'loose', why = goes ? '; its row says it runs on' + (A.R.into ? ' into ' + A.R.into : '') : flat ? '; it lies on the level ground "' + flat + '"' : '';
    rows.push(place(A, { kind, fault: !why, roads: near ? [A.R.name, near.R.name] : [A.R.name], gap: near ? near.gap : null, flat, runsOn: !!goes, score: kind === 'beside' ? 3 : 1, say: 'its ' + (A.e ? 'last' : 'first') + ' end lies on no road' + (near ? ', ' + f1(near.gap) + ' m from the edge of ' + near.R.name : '') + why }));
  }
  return { rows, noHeight: [...noHeight] };
}

// ---- the settings ----
function amount(text, what, min, max = Infinity) { const v = String(text).trim() === '' ? NaN : Number(text); if (!(v >= min && v <= max)) throw refuse(what + ' is a number from ' + min + (max < Infinity ? ' to ' + max : ' up') + ', got ' + JSON.stringify(text)); return v; }
function read(inputs) {
  const n = (k, min, max) => amount(inputs[k], k, min, max), only = String(inputs.only || '').split(',').map((v) => v.trim()).filter(Boolean), bad = only.find((v) => !KINDS.includes(v));
  if (bad) throw refuse('only takes ' + KINDS.join(', ') + ', with commas between; got ' + JSON.stringify(bad));
  let near = null; if (inputs.near) { near = String(inputs.near).split(',').map((v) => (v.trim() === '' ? NaN : Number(v))); if (near.length !== 3 || !near.every(Number.isFinite) || near[2] <= 0) throw refuse('near is x,z,metres: a place, and how far round it; got ' + JSON.stringify(inputs.near)); }
  return { only: only.length ? only : KINDS, near, names: String(inputs.roads || '').split(';').map((v) => v.trim()).filter(Boolean), rows: n('rows', 1),
    angle: n('angle', 0, 180), radius: n('radius', 0), flat: n('flat', 0.001), joint: n('joint', 0, 180), step: n('step', 0), groundStep: n('ground-step', 0), width: n('width', 0), meet: n('meet', 0.01, 50), beside: n('beside', 0), dash: n('dash', 0), edge: n('edge', 0), square: n('square', 0, 90), along: n('along', 0, 90) };
}
function wanted(roads, names) {
  return names.map((name) => { const low = name.toLowerCase(), R = roads.find((q) => q.name.toLowerCase() === low); if (R) return R.name; const like = roads.map((q) => q.name).filter((v) => low.split(/[^a-z0-9]+/).some((w) => w.length > 3 && v.toLowerCase().includes(w)));
    throw refuse('there is no road called ' + JSON.stringify(name) + '; there are: ' + (like.length ? like : roads.map((q) => q.name)).slice(0, 40).join('; ')); });
}
/** Not beside somebody's timing, unless this run is inside a slot that is held right now. */
function giveWay() {
  const dir = dataDir(), mine = process.env.CONSONANCE_HEAVY_RUN_TOKEN; if (dir && !fs.existsSync(path.join(dir, heavy.HOLD_NAME))) return;
  if (dir && mine && ['heavy-run.lock', 'heavy-run.2.lock'].some((f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).token === mine; } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return false; throw e; } })) return;
  const { hold } = heavy.status(); if (hold.state === 'stands') throw refuse('somebody has the machine to himself (' + ((hold.holder || {}).cmd || 'an exclusive hold') + '), so nothing was started; run it again when that is over');
}
async function groundOf(inputs, log) {
  if (inputs.ground === 'no') return null;
  try { return (await require('../land-from-above/open.js').openLand({ checkout: inputs.checkout })).at; } catch (e) { if (inputs.ground === 'yes') throw e; log('the ground was not read, so a road with no height of its own has none here: ' + e.message); return null; }
}

async function paintOf(checkout, log) { try { return await readPaint(checkout); } catch (e) { log('the paint was not read, so no painted line was looked at: ' + e.message.split('\n')[0]); return null; } }

async function run({ inputs, out, log }) {
  giveWay();
  const set = read(inputs), { roads, flats } = await network(inputs.checkout), names = wanted(roads, set.names), ground = set.only.includes('height') && roads.some((R) => !R.y) ? await groundOf(inputs, log) : null, paint = set.only.includes('paint') ? await paintOf(inputs.checkout, log) : null;
  const joints = jointsOf(roads, flats, ground, set, paint), rows = [...roads.flatMap((R) => sharpIn(R, set)), ...joints.rows]
    .filter((r) => set.only.includes(r.kind) && (!names.length || r.roads.some((n) => names.includes(n))) && (!set.near || Math.hypot(r.x - set.near[0], r.z - set.near[1]) <= set.near[2]))
    .sort((a, b) => b.fault - a.fault || b.score - a.score);
  const pad = (v, n) => String(v).padEnd(n), text = rows.map((r) => pad(r.kind, 8) + pad(r.fault ? 'FAULT' : 'fair', 7) + pad(Math.round(r.x) + ',' + Math.round(r.z), 13) + pad(Math.round(r.along) + ' m', 8) + r.roads.join(' + ') + ' | ' + r.say);
  const head = pad('kind', 8) + pad('', 7) + pad('x,z', 13) + pad('along', 8) + 'roads | what', count = (list) => KINDS.map((k) => [k, list.filter((r) => r.kind === k).length]).filter(([, n]) => n).map(([k, n]) => k + ' ' + n).join(', ') || 'none';
  const silent = joints.noHeight.filter((n) => !names.length || names.includes(n)), heights = !set.only.includes('height') || !silent.length ? [] : ['height not compared at some joint of these, which have no height of their own: ' + silent.join('; ')];
  const end = roads.length + ' roads; faults: ' + count(rows.filter((r) => r.fault)) + '; fair: ' + count(rows.filter((r) => !r.fault));
  fs.writeFileSync(path.join(out, 'joints.json'), JSON.stringify({ set, roads: roads.length, noHeight: silent, rows }, null, 1) + '\n');
  fs.writeFileSync(path.join(out, 'joints.txt'), [head, ...text, ...heights, end].join('\n') + '\n');
  if (rows.length) log([head, ...text.slice(0, set.rows)].join('\n')); if (rows.length > set.rows) log('and ' + (rows.length - set.rows) + ' more, in joints.txt'); for (const h of heights) log(h); log(end);
  return 0;
}
module.exports = { run, leftIn: () => [] };
