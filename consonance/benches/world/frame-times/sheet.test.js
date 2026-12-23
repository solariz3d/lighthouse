'use strict';
/* The cost sheet's arithmetic, on small hand-made frames: no browser. */
const test = require('node:test');
const assert = require('node:assert');
const { median, table, text } = require('./sheet.js');

const frames = (ms, n = 5) => Array.from({ length: n }, (_, i) => ms + (i - (n - 1) / 2) * 0.01);   // n values around ms, their median ms
/** One measured row: script, card and whole in ms; card null = the card's clock was not read. */
const row = (id, script, card, whole, more = {}) => ({ id, what: 'the ' + id, script: frames(script), card: card === null ? [] : frames(card), whole: frames(whole), draws: 100, triangles: 1000000, ...more });
const nothing = (script = 5, card = 8, whole = 10, more) => row('nothing', script, card, whole, more);
const place = (rows, missing = []) => ({ id: 'hub', what: "the hub's own camera", rows, missing });
const raw = (rows, { missing, later = [], plant = 0, clock = true } = {}) => ({ plant, clock, openings: [{ id: 'main', what: 'as it ships', places: [place(rows, missing)] }, ...later] });
const first = (...a) => table(raw(...a)).places[0];
const get = (p, id) => p.rows.find((r) => r.id === id);
const times = ({ script, card, whole }) => [script, card, whole];
const PAIR = [nothing(), row('field-off', 3, 5, 6, { what: 'the mirror field', draws: 90, triangles: 400000, bytes: 5300000 }), row('field-plain', 4.5, 6, 7.5, { what: 'the mirror field' }), nothing()];
const plants = ({ script = [9, 8, 14], card = [5, 12, 14], end = [5, 8, 10], plant = 4 } = {}) => table(raw([nothing(), row('planted-script', ...script, { kind: 'planted' }), nothing(), row('planted-card', ...card, { kind: 'planted' }), nothing(...end)], { plant }));

test('the median of an odd, an even and an empty list', () => {
  assert.strictEqual(median([9, 1, 10]), 9);
  assert.strictEqual(median([4, 1, 10, 2]), 3);
  assert.strictEqual(median([]), null);
});

test('a cost is taken against the frames with nothing off on either side, so a drift is not a cost', () => {
  const p = first([nothing(5, 8, 10), row('mirror', 5, 8, 9), nothing(5, 8, 12), nothing(5, 8, 30)]);
  assert.strictEqual(get(p, 'mirror').whole, 2);
});

test('with nothing-off frames on one side only, that side is the baseline', () => {
  assert.strictEqual(get(first([nothing(5, 8, 10), row('mirror', 5, 8, 9)]), 'mirror').whole, 1);
});

test('a row with no nothing-off frames beside it is missing, with the reason', () => {
  const p = first([row('mirror', 5, 8, 9)]);
  assert.deepStrictEqual(p.rows, []);
  assert.deepStrictEqual(p.missing, [{ id: 'mirror', what: 'the mirror', why: 'no frames with nothing switched off beside it' }]);
});

test('draws and triangles saved are counted, and the bytes pass through', () => {
  const p = first([nothing(5, 8, 10, { draws: 310, triangles: 1200000 }), row('mirror', 4, 6, 7, { draws: 296, triangles: 1100000, bytes: 7 }), nothing()]), r = get(p, 'mirror');
  assert.deepStrictEqual([r.draws, r.triangles, r.bytes], [14, 100000, 7]);
  assert.deepStrictEqual([p.base.draws, p.base.triangles], [310, 1200000]);
});

test('the noise is the largest step between one nothing-off row and the next', () => {
  const p = first([nothing(5, 8, 10), nothing(5.1, 8, 10.5), nothing(5.4, 8, 10.4)]);
  assert.deepStrictEqual(times(p.noise), [0.3, 0, 0.5]);
  assert.deepStrictEqual(times(p.base), [5.1, 8, 10.4]);
  assert.deepStrictEqual(times(first([nothing()]).noise), [null, null, null]);
});

test('a missing thing stays missing: not a row, not a zero', () => {
  const gone = { id: 'area-cave', what: 'area: cave', why: 'nothing by that name in the scene' }, p = first([nothing(), nothing()], { missing: [gone] });
  assert.deepStrictEqual(p.missing, [gone]);
  assert.deepStrictEqual(p.rows, []);
});

test('a split pair gives the whole, its glass and its shapes, and the two add up', () => {
  const p = first(PAIR);
  assert.deepStrictEqual(p.rows.map((r) => [r.id, r.what, r.part]), [['field', 'the mirror field', null], ['field-glass', 'its glass', 'field'], ['field-shapes', 'its shapes', 'field']]);
  assert.deepStrictEqual(p.rows.map(times), [[2, 3, 4], [0.5, 2, 2.5], [1.5, 1, 1.5]]);
  const s = get(p, 'field-shapes');
  assert.deepStrictEqual([s.draws, s.triangles, s.bytes], [10, 600000, 5300000]);
});

test('a split with only its whole keeps that row and says the split is missing', () => {
  const p = first([PAIR[0], PAIR[1], PAIR[3]]);
  assert.deepStrictEqual(p.rows.map((r) => [r.id, r.whole]), [['field', 4]]);
  assert.deepStrictEqual(p.missing, [{ id: 'field-glass', what: 'the mirror field, split into glass and shapes', why: 'its glass could not be made plain' }]);
});

test('a split with only its plain glass gives no row and one missing entry', () => {
  const p = first([PAIR[0], PAIR[2], PAIR[3]]);
  assert.deepStrictEqual(p.rows, []);
  assert.deepStrictEqual(p.missing.map((m) => m.id), ['field-glass']);
});

test("without the card's clock every card number is null and prints as not read", () => {
  const blind = PAIR.map((r) => ({ ...r, card: [] })), again = { id: 'again', what: 'again', places: [place([nothing(5, null, 10)])] }, shadows = { id: 'shadows', what: 'the shadows', places: [place([nothing(5, null, 8)])] };
  const t = table(raw(blind, { clock: false, later: [again, shadows] })), p = t.places[0];
  assert.strictEqual(t.clock, false);
  assert.strictEqual(p.rows.length, 4);
  for (const x of [p.base, p.noise, p.noiseOpenings, ...p.rows, ...p.heaviest]) assert.strictEqual(x.card, null);
  assert.match(text(t), /nothing off: script 5\.00 ms, card not read, whole frame 10\.00 ms/);
  assert.match(text(t), /\| the mirror field \| 2\.00 \| not read \| 4\.00 \|/);
  assert.doesNotMatch(text(t), /NaN|null|undefined/);
});

test('a row is quiet inside the noise and not outside it', () => {
  const p = first([nothing(5, 8, 10), row('small', 5, 8, 9.9), nothing(5, 8, 10.4), row('big', 5, 8, 9), nothing(5, 8, 10.4)]);
  assert.strictEqual(get(p, 'small').quiet, true);
  assert.strictEqual(get(p, 'big').quiet, false);
});

test("another opening's cost comes from the two openings' own nothing-off frames", () => {
  const smoothing = { id: 'smoothing', what: 'the edge smoothing', places: [place([nothing(5, 6, 7, { draws: 98 }), nothing(5, 6, 7.2), nothing(5, 6, 7.4)])] };
  const r = get(first([nothing(), nothing()], { later: [smoothing] }), 'smoothing');
  assert.deepStrictEqual(times(r), [0, 2, 2.8]);
  assert.deepStrictEqual([r.draws, r.opening, r.quiet], [2, true, false]);
});

test('the second opening with nothing left out is the control: no row, and it decides what is quiet', () => {
  const open = (id, whole) => ({ id, what: id, places: [place([nothing(5, 8, whole)])] });
  const p = first([nothing(), nothing()], { later: [open('smoothing', 9.7), open('shadows', 8), open('again', 10.5)] });
  assert.deepStrictEqual(times(p.noiseOpenings), [0, 0, 0.5]);
  assert.deepStrictEqual(p.rows.map((r) => [r.id, r.quiet]), [['smoothing', true], ['shadows', false]]);
});

test("an opening that could not be made lands in every place's missing", () => {
  const r = raw([nothing()], { later: [{ id: 'shadows', what: 'the shadows', missing: 'this hub has no such line' }] });
  r.openings[0].places.push({ ...place([nothing()]), id: 'far' });
  for (const p of table(r).places) assert.deepStrictEqual(p.missing, [{ id: 'shadows', what: 'the shadows', why: 'this hub has no such line' }]);
});

test('an opening with no frames at a place is missing there, not left out in silence', () => {
  const p = first([nothing()], { later: [{ id: 'shadows', what: 'the shadows', places: [] }] });
  assert.deepStrictEqual(p.missing.map((m) => m.id), ['shadows']);
});

test('planted costs hold when each comes out in its own column and stays out of the other', () => {
  const t = plants({ script: [8.9, 8.1, 14] });
  assert.deepStrictEqual(t.planted.rows, [{ place: 'hub', id: 'planted-script', column: 'script', found: 3.9, other: 0.1, ok: true }, { place: 'hub', id: 'planted-card', column: 'card', found: 4, other: 0, ok: true }]);
  assert.deepStrictEqual(t.planted.control, [{ place: 'hub', script: 0, card: 0, ok: true }]);
  assert.strictEqual(t.planted.ok, true);
  assert.deepStrictEqual(t.places[0].rows, []);
});

test('planted costs do not hold when the one in script comes out 30 % short', () => {
  const { planted } = plants({ script: [7.8, 8, 12.8] });
  assert.deepStrictEqual([planted.ok, ...planted.rows.map((r) => r.ok)], [false, false, true]);
});

test('planted costs do not hold when one leaks into the other column', () => {
  const { planted } = plants({ card: [6, 12, 14] });
  assert.deepStrictEqual([planted.ok, ...planted.rows.map((r) => r.ok)], [false, true, false]);
});

test('planted costs do not hold when switching off nothing moves the frames by more than a fifth of the size', () => {
  const { planted } = plants({ end: [6, 8, 10] });
  assert.deepStrictEqual(planted.rows.map((r) => r.ok), [true, true]);
  assert.deepStrictEqual([planted.ok, planted.control[0].ok], [false, false]);
});

test('a planted row with nothing to measure it against does not hold', () => {
  const { planted } = table(raw([row('planted-script', 9, 8, 14, { kind: 'planted' })], { plant: 4 }));
  assert.deepStrictEqual([planted.ok, planted.rows[0].found], [false, null]);
});

test('there is no planted part when nothing was asked to be planted', () => {
  assert.strictEqual(plants({ plant: 0 }).planted, null);
});

test('a cost that was asked for and never planted is not held, in either column', () => {
  const t = table(raw([nothing(), row('planted-script', 9, 8, 14, { kind: 'planted' }), nothing()], { plant: 4 })).planted;
  assert.deepStrictEqual(t.rows.map((r) => [r.id, r.found, r.ok]), [['planted-script', 4, true], ['planted-card', null, false]]);
  assert.strictEqual(t.ok, false);
  assert.strictEqual(table(raw([nothing(), nothing()], { plant: 4 })).planted.ok, false);
});

test('the heaviest are the three largest wholes, with parts and planted rows left out', () => {
  const p = first([...PAIR, row('a', 5, 8, 9), row('b', 5, 8, 7), row('c', 5, 8, 8), row('planted-card', 5, 1, 1, { kind: 'planted' }), nothing()], { plant: 4 });
  assert.deepStrictEqual(p.heaviest.map((h) => [h.id, h.whole]), [['field', 4], ['b', 3], ['c', 2]]);
});

test('a thing inside the noise is not among the heaviest', () => {
  const p = first([nothing(5, 8, 10), row('a', 5, 8, 9.5), nothing(5, 8, 11), row('b', 5, 8, 6), nothing(5, 8, 11)]);
  assert.deepStrictEqual([get(p, 'a').quiet, p.heaviest.map((h) => h.id)], [true, ['b']]);
});

test('a thing that saves nothing is never among the heaviest', () => {
  assert.deepStrictEqual(first([nothing(), row('a', 5, 8, 10), row('b', 5, 8, 11), nothing()]).heaviest, []);
});

test('the text sorts by whole frame, keeps parts under their whole and marks quiet rows and openings', () => {
  const shadows = { id: 'shadows', what: 'the shadows', places: [place([nothing(5, 8, 9.5)])] };
  const lines = text(table(raw([...PAIR, row('a', 5, 8, 10), row('b', 5, 8, 5), nothing()], { later: [shadows] }))).split('\n');
  const names = lines.filter((l) => l.startsWith('| ')).slice(1).map((l) => l.split(' | ')[0].slice(2));
  assert.deepStrictEqual(names, ['the b', 'the mirror field', '· its glass', '· its shapes', 'the shadows (a fresh opening)', 'the a (within the noise)']);
  assert.ok(lines.includes('heaviest: the b, the mirror field, the shadows'));
  assert.ok(lines.includes('nothing off: script 5.00 ms, card 8.00 ms, whole frame 10.00 ms; 100 draws, 1.00 M triangles'));
});

test('the text has a line for a missing thing', () => {
  const t = table(raw([nothing()], { missing: [{ id: 'area-cave', what: 'area: cave', why: 'nothing by that name in the scene' }] }));
  assert.ok(text(t).split('\n').includes('| area: cave | not there: nothing by that name in the scene | | | | | |'));
});

test('the last line of the text says whether the planted costs held', () => {
  const good = text(plants({ script: [8.9, 8.1, 14] })).split('\n');
  assert.ok(good.includes("planted 4 ms in script at the hub's own camera: 3.9 ms came out in script, 0.1 on the card: held"));
  assert.strictEqual(good.at(-1), 'THE PLANTED COSTS: held');
  assert.strictEqual(text(plants({ script: [7.8, 8, 12.8] })).split('\n').at(-1), 'THE PLANTED COSTS: NOT held');
});

// ---- frames taken in pairs ----
const pair = (id, base, own, more = {}) => ({ id, what: 'the ' + id, script: own, card: own, whole: own, draws: 90, triangles: 900000, base: { script: base, card: base, whole: base, draws: 100, triangles: 1000000 }, ...more });

test('a row that brings its own frames with nothing off is set against them pair by pair, so a slow spell in the middle of it is no cost', () => {
  const p = first([pair('nothing', [10, 10, 10], [10, 10, 10]), pair('mirror', [10, 10, 30, 30, 30], [9, 9, 9, 29, 29])]);
  assert.deepStrictEqual([get(p, 'mirror').whole, get(p, 'mirror').draws, get(p, 'mirror').triangles], [1, 10, 100000]);
});

test('with pairs, the noise is the worst that switching off nothing came out as', () => {
  const p = first([pair('nothing', [10, 10, 10], [9.7, 9.7, 9.7]), pair('a', [10, 10, 10], [9.6, 9.6, 9.6]), pair('nothing', [10, 10, 10], [10.5, 10.5, 10.5]), pair('b', [10, 10, 10], [8, 8, 8])]);
  assert.deepStrictEqual([p.noise.whole, get(p, 'a').quiet, get(p, 'b').quiet], [0.5, true, false]);
});

test('a second opening taken in pairs with the first is a row of its own, and the opening that changed nothing is its noise', () => {
  const p = first([pair('nothing', [10, 10, 10], [10, 10, 10]), pair('smoothing', [10, 10, 10], [8, 8, 8], { opening: true }), pair('shadows', [10, 10, 10], [9.8, 9.8, 9.8], { opening: true }), pair('again', [10, 10, 10], [10.4, 10.4, 10.4], { opening: true })]);
  assert.deepStrictEqual(p.noiseOpenings, { script: 0.4, card: 0.4, whole: 0.4 });
  assert.deepStrictEqual(p.rows.map((r) => [r.id, r.whole, r.opening, r.quiet]), [['smoothing', 2, true, false], ['shadows', 0.2, true, true]]);
});

test('a planted cost taken in pairs is read against its own partners', () => {
  const t = table(raw([pair('nothing', [10, 10, 10], [10.1, 10.1, 10.1]), { ...pair('planted-script', [10, 10, 10], [14, 14, 14], { kind: 'planted' }), card: [8, 8, 8], base: { script: [10, 10, 10], card: [8, 8, 8], whole: [10, 10, 10] } }, { ...pair('planted-card', [10, 10, 10], [10, 10, 10], { kind: 'planted' }), card: [12.2, 12.2, 12.2], base: { script: [10, 10, 10], card: [8, 8, 8], whole: [10, 10, 10] } }], { plant: 4 })).planted;
  assert.deepStrictEqual(t.rows.map((r) => [r.column, r.found, r.other, r.ok]), [['script', 4, 0, true], ['card', 4.2, 0, true]]);
  assert.strictEqual(t.ok, true);
});

test('the text prints how near the planted costs came, as the sheet\'s error', () => {
  const lines = text(plants({ card: [5.3, 10.9, 14] })).split('\n'), e = lines.find((l) => l.startsWith('THE SHEET\'S ERROR: '));
  assert.match(e, /of 4 ms planted, 100 % came out in script at the hub's own camera, 73 % came out on the card at the hub's own camera; switching off nothing came out as up to [\d.]+ ms in script and [\d.]+ ms on the card$/);
  assert.strictEqual(lines.at(-1), 'THE PLANTED COSTS: NOT held');
});
