'use strict';
// One short example for each variation the card lists, in a real headless browser, on a made-up game of two cars whose sound files are two tones. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project } = require('../../lib/fixture.js');
const { look, apart, clicks } = require('./run.js');
const P = project();
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in is no heavy run

// a stand-in for a checkout's sound: a car is one tone, its pitch the first byte of its bank, an octave up where its files say so; `late` moves its start
const files = (late) => ({
  'bank-worker.js': `self.onmessage = async ({ data: d }) => { if (d.ask) { const w = self.w; w({ total: d.total, bytes: d.bytes }); return; } const p = await new Promise((r) => { self.w = r; self.postMessage({ id: d.id, ask: 1, from: 0, len: 4 }); });
    if (p.bytes[0] === 0) { self.postMessage({ id: d.id, ok: false, message: 'an empty bank' }); return; } const up = d.says && d.says.words ? 2 : 1; self.postMessage({ id: d.id, ok: true, voice: { hz: p.bytes[0] * 10 * up, pcm: [], plan: { kind: 'piston' }, range: { idle: 1000, top: 8000 }, told: [] } }); };`,
  'engine.js': `export const buffersOf = async () => new Map();
export function makeEngine(ctx, v) { const out = ctx.createGain(), o = ctx.createOscillator(); o.frequency.value = v.hz; o.connect(out); out.gain.setValueAtTime(0, 0); out.gain.setValueAtTime(0.2, ${late}); o.start(); const t = [[0, 0, 0, 0, 'cranking', 0]];
  return { out, trace: () => t, start() {}, rev() {}, off() {}, pump: (s) => { for (let k = 0.1; k < s; k += 0.02) t.push([k, 1000, 0, 0.2, k > ${late} ? 'running' : 'cranking', 0]); } }; }` });
const put = (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
const game = path.join(P.root, 'game'), co = (name, late) => { const r = path.join(P.root, name); for (const [f, s] of Object.entries(files(late))) put(path.join(r, 'app/home/world/sound', f), s); return r; };
const car = (id, hz, name) => { put(path.join(game, 'content/cars', id, 'sfx', id + '.bank'), Buffer.from([hz, 1, 2, 3])); put(path.join(game, 'content/cars', id, 'ui/ui_car.json'), JSON.stringify({ name })); };
car('x_low', 20, 'Low <one>'); car('x_high', 90, 'High one'); car('x_high_d1', 0, 'Not to be opened');
const before = co('before', 2), after = co('after', 1), outDir = (n) => { const d = path.join(P.root, 'out-' + n); fs.mkdirSync(d, { recursive: true }); return d; };
const go = async (n, set) => { const out = outDir(n), said = [], card = JSON.parse(fs.readFileSync(path.join(__dirname, 'bench.json'), 'utf8')), inputs = { ...Object.fromEntries(Object.entries(card.inputs).filter(([, v]) => v.default !== undefined).map(([k, v]) => [k, v.default])), game, seconds: '8', ...set }; const code = await require('./run.js').run({ inputs, out, log: (l) => said.push(l) }); return { code, said: said.join('\n'), out, page: fs.readFileSync(path.join(out, 'index.html'), 'utf8'), rows: JSON.parse(fs.readFileSync(path.join(out, 'voices.json'), 'utf8')).cars }; };

test('old-and-new: every car is on one page twice, the newer start first, and one named to be left out is not opened', async () => {
  const r = await go('two', { checkouts: `${before},${after}`, labels: 'Old,New' }); assert.equal(r.code, 0, r.said); assert.equal(r.rows.length, 4); assert.ok(r.rows.filter((x) => x.checkout === after).every((x) => Math.abs(x.runs - 1) < 0.1)); assert.ok(!/Not to be opened|_d1/.test(r.page + r.said));
  assert.match(r.page, /Low &lt;one&gt;/); assert.ok(r.page.indexOf('New start') < r.page.indexOf('Old start')); for (const f of r.page.match(/data-f="[^"]+"/g)) assert.ok(fs.statSync(path.join(r.out, f.slice(8, -1))).size > 40000); });
test('no-files: the car\'s plain files are kept from it', async () => { const loud = (r) => r.rows.map((x) => x.id + Math.round(x.idle)).join(); const r = await go('none', { checkouts: after, files: 'no' }), s = await go('some', { checkouts: after }); assert.equal(r.code, 0, r.said); assert.equal(loud(r), loud(s)); const wav = (x) => fs.readFileSync(path.join(x.out, fs.readdirSync(x.out).find((f) => /x_low_idle/.test(f)))); assert.ok(!wav(r).equals(wav(s)), 'its files make no difference'); });
test('whole-ride: the page has all of it as well', async () => { const r = await go('ride', { checkouts: after, revs: '4:0.5:0.3', off: '6' }); assert.equal(r.code, 0, r.said); assert.match(r.page, /All of it/); });
test('in-the-hall: each car once for each hall and each place to stand, in two channels, and the hall as it was gets half a share', async () => {
  const S = 'app/home/world/sound', r0 = co('hall', 1); put(path.join(r0, 'app/home/world/hub/sizes.js'), 'export const hubSizes = () => ({ rr: 30, bays: [0] });'); put(path.join(r0, S, 'places.js'), 'export const placeAt = () => ({});');
  put(path.join(r0, S, 'echo.js'), "registerProcessor('hub-echo', class extends AudioWorkletProcessor { process() { return true; } });"); put(path.join(r0, S, 'thunder.js'), 'export const makeThunder = () => ({ car: () => ({ asks: {}, join() {} }), hear() {} });');
  put(path.join(r0, S, 'sources.js'), 'export const makeSoundscape = (ctx) => ({ add: ({ out, share }) => { const g = ctx.createGain(); g.gain.value = share === undefined ? 1 : share; out.connect(g); g.connect(ctx.destination); }, listen() {} });');
  const r = await go('hall', { checkouts: r0, hall: 'before,right,thunder', stand: 'beside,across', revs: '4:0.5:0.3', off: '6' }); assert.equal(r.code, 0, r.said); assert.equal(r.rows.length, 12); const of = (h) => r.rows.find((x) => x.hall === h && x.stand === 'across'); assert.ok(Math.abs(of('right').idle - of('before').idle - 6) < 0.5, 'half a share is 6 dB less');
  assert.match(r.page, /Thunder, across the hub/); const f = /data-f="([^"]*Thunder[^"]*)"/.exec(r.page)[1], b = fs.readFileSync(path.join(r.out, f)); assert.equal(b.readUInt16LE(22), 2); assert.equal((b.length - 44) / b.readUInt32LE(28), 8);
  await assert.rejects(async () => { const q = await go('none-such', { checkouts: r0, hall: 'cathedral' }); throw new Error(q.said); }, /hall: before, right, thunder/); });
test('a car that is silent is a fault, and is said', async () => { const r = await go('silent', { checkouts: after, cars: 'x_high', not: 'x_nothing' }); assert.equal(r.code, 1); assert.match(r.said, /SILENT: an empty bank/); });
test('two tones an octave apart are further apart than one against itself, and a step in a wave is a click', () => { const tone = (hz) => Float32Array.from({ length: 96000 }, (_, i) => 0.2 * Math.sin(2 * Math.PI * hz * i / 48000)), a = look(tone(200), 0, 2); assert.equal(apart(a, a), 0); assert.ok(apart(a, look(tone(400), 0, 2)) > 2); const x = tone(200); for (let i = 50000; i < 96000; i++) x[i] += 0.2; assert.equal(clicks(tone(200), 0, 2), 0); assert.ok(clicks(x, 0, 2) >= 1); });
