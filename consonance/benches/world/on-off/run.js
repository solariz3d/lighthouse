'use strict';
/* on-off: ONE PART OF THE HUB SWITCHED ON AND OFF IN ONE OPENING. At moments of the idle shots, reached by frames drawn one after another with the part ON, the clock is stopped and the very same
 * moment is drawn on, off, off again and with a planted fault: is it the same picture? And in turns, on and off: how long is the page's own work for one frame (W.render, the browser's clock).
 * One opening and one machine for both sides, so nothing but the part differs. The page's time beside other work is a hint only: a figure to tell comes from a run with the exclusive hold.
 *   the part: a path from W to a thing with on(yes) and, for the report, state()      replay
 *   the planted fault: half of what the part plays is left out (fault: a statement run before, its undoing after)
 * node run.js --root <checkout> --out <folder> [--ac <game folder>] [--part replay] [--shots "a;b"] [--moments 2] [--run 40] [--pairs 30] [--px 2560x1440] [--end 170]
 *   --profile   so many frames of each moment with the part on, by the browser's own profiler: the page's work by function, the dearest first */
const fs = require('fs'), path = require('path');
const { openHub } = require('../../lib/hubworld.js'), { png } = require('../map-stills/same.js');
const r2 = (x) => Math.round(x * 100) / 100, mid = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
const VIEW = { id: 'view', file: '/world/world.js', from: 'const ip = view.on()', to: 'window.__view = view; const ip = view.on()' };
const CLOCK = `(() => { const real = performance.now.bind(performance), S = window.__oo = { on: false, now: 0, t: 0, step: 0, asked: 0, real }; performance.now = () => (S.on ? (++S.asked > 5000 ? (S.now += 0.01) : S.now) : real()); })();`;
// the fault: the second half of every list of bundles is left out, for as long as it is planted; a list of one is three's own, for the smaller sizes of a picture
const FAULT = { do: `(() => { const P = GPURenderPassEncoder.prototype, was = P.executeBundles; window.__undo = () => { P.executeBundles = was; }; P.executeBundles = function (l) { return was.call(this, l.length > 1 ? l.slice(0, Math.floor(l.length / 2)) : l); }; })()`, undo: 'window.__undo()' };

function inPage(part) {
  const S = window.__oo, W = window.__W, R = W.renderer, nf = R._nodes.nodeFrame, canvas = R.domElement, P = part.split('.').reduce((o, k) => o && o[k], W); if (!P || !P.on) throw new Error('no such part to switch: ' + part);
  window.__hand = true; if (!window.__view) W.tick(0); S.now = S.real(); S.on = true; if (W.held && P !== W.held) W.held.on(false);
  for (const [k, get] of [['time', () => S.t], ['deltaTime', () => S.step]]) Object.defineProperty(nf, k, { get, set() {}, configurable: true });
  const flat = document.createElement('canvas'), g = flat.getContext('2d', { willReadFrequently: true }), rest = async () => { await R.backend.device.queue.onSubmittedWorkDone(); await new Promise((r) => setTimeout(r, 0)); };
  S.draw = () => { S.asked = 0; nf.update(); R.info.frame = nf.frameId; W.render(); };
  S.frame = (dt) => { S.asked = 0; S.now += dt * 1000; S.t += dt; S.step = dt; W.tick(dt); S.draw(); S.step = 0; };
  S.play = async (n, dt) => { for (let k = 0; k < n; k++) { S.frame(dt); await rest(); } };
  S.keep = () => { flat.width = canvas.width; flat.height = canvas.height; g.drawImage(canvas, 0, 0); return g.getImageData(0, 0, flat.width, flat.height).data; };
  const apart = (a, b) => { let differ = 0, seen = 0, worst = 0, at = null; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (!d) continue; differ++; if (d > 2) seen++; if (d > worst) { worst = d; at = [i / 4 % flat.width, Math.floor(i / 4 / flat.width)]; } } return { differ, seen, worst, at }; };
  const kept = {}; S.compare = async (fault) => { const shot = async () => { S.draw(); const d = S.keep(); await rest(); return d; };
    const on = await shot(); P.on(false); const off = await shot(), off2 = await shot(); P.on(true); await S.draws(3); const on2 = await shot(); eval(fault.do); let bad; try { bad = await shot(); } finally { eval(fault.undo); } await shot(); kept.on = on; kept.off = off;
    return { on: apart(on, off), noise: apart(off, off2), again: apart(on2, off), fault: apart(bad, off), lit: on.some((x, i) => i % 4 < 3 && x > 0) }; };
  S.draws = async (n) => { for (let k = 0; k < n; k++) { S.draw(); await rest(); } };
  S.times = async (pairs) => { const l = { on: [], off: [] }; for (let k = 0; k < pairs; k++) for (const yes of k % 2 ? [true, false] : [false, true]) { P.on(yes); await S.draws(1); for (let j = 0; j < 2; j++) { S.asked = 0; nf.update(); const t = S.real(); W.render(); l[yes ? 'on' : 'off'].push(S.real() - t); await rest(); } } P.on(true); return l; };
  S.give = (n) => { const a = kept[n], rgb = new Uint8Array(a.length / 4 * 3); for (let i = 0, p = 0; i < a.length; i += 4) { rgb[p++] = a[i]; rgb[p++] = a[i + 1]; rgb[p++] = a[i + 2]; } let s = ''; for (let p = 0; p < rgb.length; p += 32768) s += String.fromCharCode(...rgb.subarray(p, p + 32768)); return { w: flat.width, h: flat.height, s: btoa(s) }; };
  S.state = () => (P.state ? P.state() : null);
}

async function onOff({ root, out, ac = '', part = 'replay', shots = [], moments = 2, run = 40, pairs = 30, px = '2560x1440', date = '2026-12-21T12:00:00', end = 170, profile = 0, fault = FAULT, log = console.log }) {
  fs.mkdirSync(out, { recursive: true }); let hub = null; const t0 = Date.now(), rows = [], stop = setTimeout(async () => { log('ended by its own clock'); if (hub) await hub.close().catch(() => {}); process.exit(3); }, end * 1000);
  try {
    hub = await openHub({ root, ac, cars: 14, px: px.split('x').map(Number), scale: 1, date, hold: true, still: false, inject: CLOCK, patches: [VIEW] }); const pg = hub.page;
    await pg.evaluate(() => { const D = window.__desert, W = window.__W; return Promise.all([W.restDone, W.sharpDone, W.looksWarm, W.drawnWhole]).then(() => (D && D.areas && D.areas.settled ? D.areas.settled() : null)).then(() => 1); }); log(`in after ${Math.round((Date.now() - t0) / 1000)} s`);
    await pg.evaluate(`(${inPage})(${JSON.stringify(part)})`); await pg.evaluate(() => window.__view.open(window.__W.renderer.toneMappingExposure));
    const table = await pg.evaluate(() => window.T180IdleShots.SHOTS.map((s) => ({ name: s.name, dur: s.dur }))), names = shots.length ? shots : table.map((s) => s.name);
    const line = () => pg.evaluate(() => window.__view.line()), play = (n, dt) => pg.evaluate((n, dt) => window.__oo.play(n, dt), n, dt);
    for (const name of names) { const s = table.find((x) => x.name === name); if (!s) throw new Error('no shot is named ' + name); let l = '', ok = false;
      for (let i = 0; i <= table.length && !ok; i++) { await play(2, 0.001); l = await line(); if (l.includes(`· ${name}`)) ok = true; else await pg.evaluate(() => window.__view.key('ArrowRight')); }
      for (let k = 0; k < 150 && !(/^\d+ of \d+ · /.test(l) && l.split(" · ")[1] === name); k++) { await play(1, 0.001); await new Promise((r) => setTimeout(r, 40)); l = await line(); } if (!ok || l.split(" · ")[1] !== name) { log(`NOT READY: ${name}: ${l}`); continue; }
      for (let m = 0; m < moments; m++) { await play(1, s.dur * 0.9 / moments - run / 240); await play(run, 1 / 240); const c = await pg.evaluate((f) => window.__oo.compare(f), fault), t = await pg.evaluate((p) => window.__oo.times(p), pairs), st = await pg.evaluate(() => window.__oo.state());
        const row = { shot: name, moment: m, ...c, page: { on: r2(mid(t.on)), off: r2(mid(t.off)) }, state: st }; rows.push(row); const say = (d) => `${d.differ} px (${d.seen} seen, worst ${d.worst})`;
        log(`${name} ${m}: on ${say(c.on)} | again ${say(c.again)} | off against itself ${say(c.noise)} | planted ${say(c.fault)}${c.fault.seen ? '' : ' NOT FOUND'}${c.lit ? '' : ' BLACK'} | page ${row.page.off} -> ${row.page.on} ms | ${st && st.last ? JSON.stringify(st.last) : ''}`);
        if (profile) { const cdp = await pg.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start'); await pg.evaluate((n) => window.__oo.draws(n), profile); const { profile: p } = await cdp.send('Profiler.stop'); await cdp.detach(); const by = new Map(), at = new Map(p.nodes.map((x) => [x.id, x])); let all = 0;
          p.samples.forEach((id, i) => { const x = at.get(id).callFrame, k = `${x.functionName || '(no name)'} ${x.url.split('/').pop()}${x.url ? ':' + (x.lineNumber + 1) : ''}`; if (/^\((idle|root)/.test(k)) return; by.set(k, (by.get(k) || 0) + p.timeDeltas[i]); all += p.timeDeltas[i]; });
          row.profile = [...by].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => [k, r2(v / profile / 1000)]); log(`  ${r2(all / profile / 1000)} ms a frame by the profiler: ` + row.profile.slice(0, 26).map(([k, v]) => `${k} ${v}`).join(' | ')); }
        if (c.on.seen > c.noise.seen + 20) for (const n of ['on', 'off']) { const p = await pg.evaluate((n) => window.__oo.give(n), n); fs.writeFileSync(path.join(out, `${name.replace(/\W+/g, '_')}_${m}_${n}.png`), png(Buffer.from(p.s, 'base64'), p.w, p.h)); } } }
    if (rows.length) log('the part: ' + JSON.stringify({ ...rows[rows.length - 1].state, last: undefined })); const err = hub.errors.filter((e) => !/^warn|not a file of the cars|status of 403/.test(e)); for (const e of [...new Set(err)].slice(0, 6)) log('FAULT ' + e.slice(0, 400));
    fs.writeFileSync(path.join(out, 'on-off.json'), JSON.stringify(rows)); return rows.length && rows.every((r) => r.fault.seen && r.lit && r.on.seen <= r.noise.seen + 20) && !err.length ? 0 : 1;
  } finally { clearTimeout(stop); if (hub) await hub.close(); }
}
async function run({ inputs: s, out, log }) { const go = () => onOff({ root: path.resolve(s.checkout), out, ac: s.cars || '', part: s.part, shots: s.shots ? s.shots.split(';') : [], moments: Number(s.moments), run: Number(s.run), pairs: Number(s.pairs), profile: Number(s.profile), px: s.px, end: Number(s.end), log });
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) throw require('../../lib/tree.js').refuse('it opens the hub: start it through heavy-run.js, --run --priority belownormal --cmd "<seat> on-off" -- node consonance/benches/bench.js use on-off ...'); return go(); }
module.exports = { onOff, run };
if (require.main === module) { const a = process.argv.slice(2), o = {}; for (let i = 0; i < a.length; i += 2) o[a[i].slice(2)] = a[i + 1]; for (const k of ['moments', 'run', 'pairs', 'end', 'profile']) if (o[k]) o[k] = Number(o[k]); if (o.shots) o.shots = o.shots.split(';');
  onOff({ ...o, root: path.resolve(o.root), out: path.resolve(o.out) }).then((c) => process.exit(c), (e) => { console.error(e.stack.slice(0, 900)); process.exit(1); }); }
