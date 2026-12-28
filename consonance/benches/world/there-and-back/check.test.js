'use strict';
// One short example for each variation the card lists, on a small page made here: a home that races, a world that draws, and a kept or a new one after it.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
process.env.THERE_DRAWS = '8';   // s: the row whose builder draws nothing waits this long, not a minute
const { run, backOf, cardsOf } = require('./run.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'there-and-back-')); test.after(() => fs.rmSync(dir, { recursive: true, force: true })); let n = 0;
const tree = (name, keeps, draws = 5) => { const d = path.join(dir, name); fs.mkdirSync(path.join(d, 'app/home'), { recursive: true });
  fs.writeFileSync(path.join(d, 'app/home/index.html'), `<!doctype html><title>x</title><button id="drive">go</button><button data-tab="build">build</button><div id="drive-world" data-placeholder="false"></div><div class="ld" hidden>loading</div>
<script>window.T180HomeDemo = () => { let reads = 0; return { invoke: async (c) => (c === 'launch_race' ? { ok: true } : c === 'launch_result' ? { state: 'done' } : null) }; };</script>
<script>const I = T180HomeDemo('ok').invoke, slot = document.getElementById('drive-world'), ld = document.querySelector('.ld'), home = window.__home = { state: { launch: { status: 'idle' } } }; let shown = true;
const world = () => { const e = document.createElement('t180-world'); let frames = 0; e._loop = { state: () => ({ shown, frames }) }; e.W = { lend: () => ({ draw() {} }) }; const go = () => { if (!e.isConnected) return; if (shown) frames++; requestAnimationFrame(go); }; slot.append(e); go(); }; world();
document.getElementById('drive').onclick = async () => { await I('launch_race'); home.state.launch.status = 'waiting'; shown = false; ld.hidden = false; let free = null; try { free = (await I('card_memory')).free; } catch (e) {} const keep = ${keeps} && free > 8e9; if (!keep) slot.replaceChildren();
  while ((await I('launch_result')).state !== 'done') await new Promise((r) => setTimeout(r, 50)); home.state.launch.status = 'done'; if (!keep) { await new Promise((r) => setTimeout(r, 700)); world(); } shown = true; ld.hidden = true; };
document.querySelector('[data-tab="build"]').onclick = () => { shown = false; let spoilt = false; const w = slot.firstChild; window.T180BuilderFrame = { spoilt: () => { spoilt = true; }, leave: () => { delete window.T180BuilderFrame; if (spoilt && ${keeps}) { slot.replaceChildren(); world(); } shown = true; } }; const L = w.W.lend({}); for (let i = 0; i < ${draws}; i++) L.draw(); };</script>`); return d; };
const old = tree('old', false), now = tree('now', true), idle = tree('idle', true, 0);
async function go(set) { const out = path.join(dir, 'out' + ++n), said = [], exit = await run({ inputs: { checkouts: now, page: 'app/home/index.html', free: '11000', race: '0.2', after: '1.5', lose: 'no', film: 'no', places: 'none', window: '320x200', 'settle-seconds': '5', rest: '0', query: 'world=1', ...set }, out, log: (l) => said.push(l) }); return { exit, said: said.join('\n'), read: (d) => JSON.parse(fs.readFileSync(path.join(out, path.basename(d) + '.json'), 'utf8')) }; }

test('before-and-after: a world built anew comes back later than one that was kept', async () => { const r = await go({ checkouts: old + ',' + now }); assert.equal(r.exit, 0, r.said); const a = r.read(old).rows[0], b = r.read(now).rows[0]; assert.equal(a.same, false); assert.equal(b.same, true); assert.ok(a.clear >= 0.6 && b.clear < 0.4, r.said); });
test('short-of-room: each race gets its own answer about the card', async () => { const r = await go({ free: '11000,4000,none' }); assert.equal(r.exit, 0, r.said); assert.deepEqual(r.read(now).rows.map((x) => x.same), [true, false, false]); });
test('lost-device: the graphics process is crashed and the page is watched all the same', async () => { const r = await go({ lose: 'yes' }); assert.equal(r.exit, 0, r.said); assert.equal(r.read(now).rows.length, 1); });
test('race-then-builder: the hub under the builder is the same one after it, and a spoilt one is another', async () => { const r = await go({ builder: 'spoilt' }); assert.equal(r.exit, 0, r.said); assert.deepEqual(r.read(now).builder.map((x) => x.same), [true, false]);
  const bad = await go({ checkouts: old, builder: 'spoilt' }); assert.equal(bad.exit, 1); assert.match(bad.said, /of no more use was kept/); });
test('race-then-builder: a builder that opens and draws nothing of the hub is a fault', async () => { const r = await go({ checkouts: idle, builder: 'yes' }); assert.equal(r.exit, 1, r.said); assert.match(r.said, /the builder drew nothing of the hub's world/); assert.equal(r.read(idle).builder[0].drawn, 0); });
test('a hub that never comes back is a fault, and an answer about the card that makes no sense is refused', () => {
  const rows = [[0, 'waiting', true, false, 5, 1], [16, 'done', true, false, 5, 1], [32, 'done', true, false, 5, 1]]; assert.deepEqual(backOf(rows), { draws: null, clear: null, longest: 16, same: false }); assert.equal(backOf([]), null);
  assert.throws(() => cardsOf('plenty'), /free is MB/); });
