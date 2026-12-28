'use strict';
// A made-up checkout: a ring for a road, and a driver's rule as the settings give it. The real exporter is the T-180 repository's own tests'.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { run, placesOf } = require('./run.js');
const { roadOf, begunAt } = require('./track.js');
const { lapOf } = require('./lap.js');
const steady = require('./steady.js');

const RING = `const N = 120, R = 100; const secs = Array.from({ length: N }, (_, i) => { const a = 2 * Math.PI * i / N, c = Math.cos(a), s = Math.sin(a); const P = [-6, 0, 6].map((v) => [(R - v) * c, 0, (R - v) * s]).reverse(); return { P, N: P.map(() => [0, 1, 0]) }; });`;
function checkout(t, rule) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'opponents-lap-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  put('src/core/document.js', 'exports.parse = JSON.parse;'); put('src/core/adapter.js', 'exports.toSegments = () => []; exports.toPath = () => ({ path: {} }); exports.offsetPath = (a, b, q) => q;');
  put('src/export/ailine.js', `${RING} exports.generateAiLine = () => 1; exports.encodeAiLine = () => 1; exports.readAiLine = () => ({ points: secs.map((q) => ({ pos: q.P[1] })), extra: secs.map(() => ({ sideLeft: 6, sideRight: 6, nx: 0, ny: 1, nz: 0 })) });`);
  put('src/export/fromwords.js', `const fs = require('fs'), path = require('path'); ${RING} exports._internal = { aiInput: () => ({ dsn: { stations: secs.map(() => ({})) }, secs }) };
    exports.exportSegments = (s, m, o) => { if (m.name === 'bad') { const e = new Error('no straight'); e.code = 'RED'; throw e; } const dir = path.join(o.outDir, 't180b_' + m.name); fs.mkdirSync(path.join(dir, 'ai'), { recursive: true }); fs.writeFileSync(path.join(dir, 'ai/fast_lane.ai'), ''); fs.writeFileSync(path.join(dir, 'room.json'), JSON.stringify([o.markers.grid.count, o.markers.pits.count])); return { folders: [{ dir }] }; };`);
  put('app/core/coreshell.js', 'exports.startLayout = () => ({ grid: { count: 4 }, pits: { count: 2 } });'); put('rule.js', `const steady = require(${JSON.stringify(path.join(__dirname, 'steady.js'))}).make; exports.make = (line, { skill, luck }) => { const drive = steady(line, { skill, luck }); return (now) => (${rule} || now.m < 100 ? drive(now) : [40, 0]); };`);
  for (const n of ['good', 'bad']) put(`tracks/${n}.core2.json`, JSON.stringify({ closed: true, start: { pos: [0, 0, 0] } })); put('tracks/open.core2.json', '{"closed":false}'); const out = path.join(dir, 'out'); fs.mkdirSync(out); return { dir, out, tracks: path.join(dir, 'tracks'), rule: path.join(dir, 'rule.js') };
}
const go = async (c, more) => { const said = [], code = await run({ inputs: { checkout: c.dir, tracks: c.tracks, rule: c.rule, ...more }, out: c.out, log: (l) => said.push(l) }); return { code, text: said.join('\n') }; };

test('a-few-samples: each track has its rows, is written with room for the cars, and one the exporter refuses says so', async (t) => {
  const c = checkout(t, 'skill < 1'), r = await go(c, { export: 'yes', cars: '8' }); assert.strictEqual(r.code, 0, r.text); assert.match(r.text, /weakest +6 of 6 hold/); assert.match(r.text, /strongest +0 of 6 hold.*off at \d/); assert.match(r.text, /bad:.*THE EXPORTER REFUSES IT: RED: no straight/); assert.match(r.text, /open: not judged: it does not close/);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(c.out, 'tracks/t180b_good/room.json'), 'utf8')), [8, 8]); });
test('how-sure: every pressing has a row of its own', async (t) => { const c = checkout(t, 'true'), r = await go(c, { hold: '8,16', skill: '0' }); assert.match(r.text, /middle +pressed 8 +6 of 6 hold/); assert.match(r.text, /middle +pressed 16 +6 of 6 hold/); });
test('the road is as wide and as high to the right as its cross-sections say', () => {
  const secs = Array.from({ length: 200 }, (_, i) => { const a = 2 * Math.PI * i / 200, c = Math.cos(a), s = Math.sin(a); return { P: [6, 0, -6].map((v) => [(100 - v) * c, v / 2, (100 - v) * s]) }; }), { road } = roadOf(secs); assert.ok(Math.abs(road.w[3] - 12) < 0.01); assert.ok(Math.abs(road.tar(3, 4) - 2) < 0.01, String(road.tar(3, 4))); });
test('a lap begun half way round is the same road, told from there', () => { const road = { p: [0, 1, 2, 3], w: [5, 6, 7, 8], tar: (i, v) => 10 * i + v }, g = begunAt(0.5, road, { x: [0, 1, 2, 3] }); assert.deepStrictEqual([g.road.p, g.road.w, g.line.x, g.road.tar(1, 0.5)], [[2, 3, 0, 1], [7, 8, 5, 6], [2, 3, 0, 1], 30.5]); });
test('places close to each other are one, with the laps that met it and the worst of them', () => { const l = placesOf([{ off: [{ at: 100, over: 1 }] }, { off: [{ at: 130, over: 4 }, { at: 900, over: 2 }] }], (r) => r.off, 'over'); assert.deepStrictEqual(l.map((q) => [q.at, q.to, q.big, q.laps.size]), [[100, 130, 4, 2], [900, 900, 2, 1]]); });
test('a rule that does not load, or is none, is said before a lap is driven; with none given the careful one drives', async (t) => {
  const c = checkout(t, 'true'); await assert.rejects(go(c, { rule: path.join(c.dir, 'none.js') }), /does not load/); await assert.rejects(go(c, { rule: path.join(c.dir, 'src/core/document.js') }), /has no make/); const r = await go(c, { rule: '' }); assert.match(r.text, /nobody's/); assert.match(r.text, /middle +6 of 6 hold/); });
// a closed road from straights and bends, [metres, radius or 0], 14 m wide, its height given by the metre
function made(parts, high = () => 0) {
  let x = 0, z = 0, a = 0; const p = []; for (const [long, r] of parts) { const n = Math.round(long / 4), d = long / n; for (let i = 0; i < n; i++) { p.push([x, z]); a += r ? d / r / 2 : 0; x += d * Math.cos(a); z += d * Math.sin(a); a += r ? d / r / 2 : 0; } }
  const n = p.length, y = p.map((_, i) => high(4 * i)), all = (v) => new Array(n).fill(v); assert.ok(Math.hypot(x, z) < 1, 'the made road closes'); return { road: { p, w: all(14), tar: (i) => y[i] }, line: { x: p.map((q) => q[0]), y, z: p.map((q) => q[1]), left: all(7), right: all(7) } };
}
const oval = (straight, r) => [[straight, 0], [Math.PI * r, r], [straight, 0], [Math.PI * r, r]];
test('a driver who asks for no turn leaves the road at the first bend, and one who asks for nothing stands', () => {
  const { road, line } = made(oval(300, 200)), l = lapOf({ make: () => ({ vl }) => [0, vl < 40 ? 5 : 0] }, road, line, { hold: 16 }); assert.ok(!l.round); assert.ok(l.off[0].at > 300 && l.off[0].at < 420, JSON.stringify(l.off)); assert.ok(lapOf({ make: () => ({ v }) => [0, -v] }, road, line).stood); });
test('the careful driver comes home round an oval, the strongest first, and over a crest a fast one flies unless pressed down', () => {
  const { road, line } = made(oval(300, 200)), laps = [-1, 0, 1].map((skill) => lapOf(steady, road, line, { skill, hold: 16 })); assert.ok(laps.every((l) => l.round), JSON.stringify(laps)); assert.ok(laps[2].time < laps[0].time);
  const fast = { make: (L) => ({ m, e, vl, vs, pull }) => [vl * vl * L.bend(m) - 2 * e - 3 * vs - pull[0], 100 - vl - pull[1]] }, c = made(oval(800, 200), (m) => 6 * Math.exp(-(((m - 500) / 40) ** 2))); assert.ok(lapOf(fast, c.road, c.line, { hold: 0 }).flights.some((f) => f.at > 430 && f.at < 600 && f.high > 2)); assert.equal(lapOf(fast, c.road, c.line, { hold: 200 }).flights.length, 0); });
test('a rule that gives no numbers is an error, never a lap', () => { const { road, line } = made(oval(300, 200)); assert.throws(() => lapOf({ make: () => () => [NaN, 0] }, road, line), /asked for/); });
test('another-driver: the same track with a rule of one\'s own is that rule\'s lap, not the careful one\'s', async (t) => {
  const c = checkout(t, 'false'), own = await go(c, { rule: c.rule, skill: '0' }), careful = await go(c, { rule: '', skill: '0' }); assert.match(own.text, /middle +0 of 6 hold.*off at \d/); assert.match(careful.text, /middle +6 of 6 hold/); });
