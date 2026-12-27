'use strict';
/* close.js: close at a car with every place in, what does a frame cost, and is it the cars? One opening of a hub, read only: a flight to a car from before and back,
 * twice (the first makes its shaders); then, at the chosen car, the hub's own view and a nearer one, still and turned by hand, with the cars and without them by
 * turns in the same opening. "Without" hides each car's own turning group: the full car, its light copy and its picture in the floor. The draws and triangles
 * beside each row say whether they really went.
 *   node close.js --hub <checkout> --out <folder> --name <row> [--cars-from <game folder>] [--window 2560x1440] [--seconds 5] [--most 200] [--settle 100]
 * Without --cars-from the cars are grey boxes, and there is no flight. Take the exclusive hold round it (heavy-run.js). Cars are never named. */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const HIS = ['acs.exe', 't180-track-builder.exe'], LATE = 25;
/** the figures of a row: ms of every frame -> middle, p95, longest, how many, those over LATE */
function figures(ms) { const a = [...ms].sort((x, y) => x - y), at = (q) => (a.length ? +a[Math.min(a.length - 1, Math.floor(q * a.length))].toFixed(2) : null); return { frames: a.length, middle: at(0.5), p95: at(0.95), longest: a.length ? +a[a.length - 1].toFixed(1) : null, late: a.filter((x) => x > LATE).length }; }

const PAGE = () => {
  const now = () => performance.now(), frame = () => new Promise((r) => requestAnimationFrame(r)), el = document.querySelector('t180-world'), W = window.__W, D = window.__desert, home = window.__home;
  const C = window.__close = { rows: [] }, hidden = [];
  const cars = () => { const s = new Set(); W.scene.traverse((o) => { if (o.isGroup && 'assembly' in o.userData && o.parent) s.add(o.parent); }); return [...s]; };
  C.cars = (on) => { if (on) { for (const [o, v] of hidden.splice(0)) { delete o.visible; o.visible = v; } return 0; } for (const o of cars()) { let v = o.visible; hidden.push([o, v]); Object.defineProperty(o, 'visible', { configurable: true, enumerable: true, get: () => false, set: (x) => { v = x; } }); } return hidden.length; };
  C.places = () => { const i = D && D.areas && D.areas.info ? D.areas.info() : null; return i ? { n: Object.keys(i.areas).length, failed: Object.keys(i.failed).length, making: W.making || '' } : null; };
  const fire = (type, x, buttons) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: type === 'pointermove' ? -1 : 0, buttons, clientX: x, clientY: 700 }));
  C.near = (yes) => { if (!yes) { window.__still = null; return; } const p = W.camera.position, d = p.clone(); W.camera.getWorldDirection(d); const to = cars().map((o) => o.getWorldPosition(p.clone())).sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0]; if (!to) return; to.y += 0.6;
    const v = to.clone().sub(p), far = v.length(); v.normalize(); const eye = to.clone().addScaledVector(v, -Math.min(far, 4.2)); window.__still = { pose: { pos: eye.toArray(), dir: v.toArray(), fov: W.camera.fov } }; C.nearFrom = [+far.toFixed(1), +Math.min(far, 4.2).toFixed(1)]; };
  C.row = async (name, ms, turn, rest = 1500) => { const t0 = now(), list = []; let last = null, x = 1200, info = null, said = 0; const p0 = C.places(); if (turn) fire('pointerdown', x, 1);
    for (;;) { const t = await frame(), s = now() - t0; if (last !== null && s > rest) list.push([+(t - last).toFixed(2), Math.round(s)]); last = t; if (s > ms + rest) break; if (turn) { x = 1200 + 420 * Math.sin(s / 1000 * 1.9); fire('pointermove', x, 1); } else if (s - said > 1000) { said = s; window.dispatchEvent(new PointerEvent('pointermove', { clientX: 1200, clientY: 700 })); } }
    if (turn) fire('pointerup', x, 0); info = W.renderer.info.render; const r = { name, from: Math.round(t0), draws: info.drawCalls, tris: info.triangles, idle: W.idle.state().state, before: p0, after: C.places(), ms: list }; C.rows.push(r); return r; };
  C.fly = async (name, out, cap) => { const t0 = now(), list = []; let off = null, last = null, p0 = C.places(); if (out) el.toProto(Math.floor((el.protosAt().n - 1) / 2)); else el.fromProtos();
    for (;;) { const t = await frame(), at = el.protosAt().at, s = now() - t0; if (off === null && at === (out ? 'out' : 'back')) off = s; if (last !== null) list.push([+(t - last).toFixed(2), Math.round(s), W.making || '']); last = t; if (at === (out ? 'there' : 'hub') || s > cap) break; }
    const r = { name, off: off === null ? null : Math.round(off), took: Math.round(now() - t0 - (off || 0)), at: el.protosAt().at, before: p0, after: C.places(), ms: list }; C.rows.push(r); return r; };
};

const his = () => { const r = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('the running programs could not be read'); const l = r.stdout.toLowerCase(); return HIS.filter((n) => l.includes('"' + n + '"')); };
const card = () => { const r = spawnSync('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used,memory.total', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.trim() : 'not read'; };
const cpu = async (ms) => { const sum = () => os.cpus().reduce((s, c) => { const t = Object.values(c.times).reduce((a, b) => a + b, 0); return [s[0] + t, s[1] + c.times.idle]; }, [0, 0]), a = sum(); await new Promise((r) => setTimeout(r, ms)); const b = sum(); return Math.round(100 * (1 - (b[1] - a[1]) / (b[0] - a[0]))); };

async function close({ hub: root, out, name, ac = '', window: win = '2560x1440', seconds = 5, most = 200, settle = 100 }) {
  const { openHub } = require('../../lib/hubworld.js'), T = Date.now(), log = path.join(out, name + '.txt'), left = () => most - (Date.now() - T) / 1000; fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(log, '');
  const say = (s) => { const l = ((Date.now() - T) / 1000).toFixed(1).padStart(6) + ' ' + s; console.log(l); fs.appendFileSync(log, l + '\n'); }, open = his(); if (open.length) throw new Error(open.join(' and ') + ' is open: not now');
  let hub = null; const stop = (why, n) => { say(why); const d = hub ? hub.close().catch(() => {}) : Promise.resolve(); d.finally(() => process.exit(n)); setTimeout(() => process.exit(n), 4000); }, kill = setTimeout(() => stop('TIME UP: the rows after this were not taken', 3), most * 1000), watch = setInterval(() => { const o = his(); if (o.length) stop(o.join(' and ') + ' was opened: stopped', 4); }, 5000), rows = [];
  try {
    say(`before it opens: processor ${await cpu(3000)} % busy, the card (use, MB, of) ${card()}`);
    hub = await openHub({ root, ac, protos: !!ac, cars: 14, px: win.split('x').map(Number), still: false, hold: true, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--user-data-dir=' + path.join(out, 'browser')] });
    const P = hub.page; await P.evaluate(PAGE); say(`the hub stands, ${hub.world.n} cars in the ring`);
    const settled = await P.evaluate((cap) => Promise.race([(async () => { const W = window.__W, D = window.__desert; await Promise.all([W.restDone, W.sharpDone, W.looksWarm]); await D.areas.settled(); let quiet = performance.now(), n = -1; for (;;) { const p = window.__close.places(); if (p.n !== n || p.making) { n = p.n; quiet = performance.now(); } if (performance.now() - quiet > 4000) return true; await new Promise((r) => setTimeout(r, 200)); } })(), new Promise((r) => setTimeout(() => r(false), cap))]), settle * 1000);
    say(`places ${settled ? 'in and quiet for 4 s' : 'STILL COMING after ' + settle + ' s'}: ${JSON.stringify(await P.evaluate(() => window.__close.places()))}; the card ${card()}`);
    const tell = (r) => { const f = figures(r.ms.map((x) => x[0])); rows.push({ ...r, figures: f, card: card() }); fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(rows));
      say(`${r.name.padEnd(38)} middle ${f.middle}  p95 ${f.p95}  longest ${f.longest}  over ${LATE}: ${f.late} of ${f.frames}${r.draws !== undefined ? `; ${r.draws} draws, ${(r.tris / 1e6).toFixed(2)} M tris` : `; set off after ${r.off} ms, took ${r.took}, now ${r.at}`}; places ${r.before && r.before.n}>${r.after && r.after.n} ${r.after && r.after.making}; card ${card()}${r.idle && r.idle !== 'wait' ? '; IDLE ' + r.idle : ''}`);
      if (f.late) say('    late: ' + r.ms.filter((x) => x[0] > LATE).slice(0, 12).map((x) => `${x[0]} ms at ${(x[1] / 1000).toFixed(1)} s${x[2] ? ' (' + x[2] + ')' : ''}`).join(', ')); };
    const row = async (n, turn) => tell(await P.evaluate((a, b, c) => window.__close.row(a, b, c), n, seconds * 1000, turn));
    if (ac) for (const k of [1, 2]) { tell(await P.evaluate((a) => window.__close.fly(a, true, 25000), `flight ${k} to a car from before`)); if (k === 2) { await row('at the car from before, still', false); } tell(await P.evaluate((a) => window.__close.fly(a, false, 20000), `flight ${k} back`)); await new Promise((r) => setTimeout(r, 1500)); }
    const shot = async (n) => P.screenshot({ path: path.join(out, `${name}_${n}.jpg`), type: 'jpeg', quality: 80 });
    for (const view of ['near', 'hub view']) { await P.evaluate((y) => window.__close.near(y), view === 'near'); 
      for (const on of ac ? [true, false, true] : [true]) { const n = await P.evaluate((y) => window.__close.cars(y), on); if (left() < seconds * 2 + 8) { say('no time left for the rest'); break; }
        await row(`${view}, ${on ? 'cars' : `NO cars (${n} hidden)`}, still`, false); await row(`${view}, ${on ? 'cars' : 'NO cars'}, turning`, true); if (!on || view === 'near') await shot(view.replace(' ', '_') + (on ? '_cars' : '_none')); }
      await P.evaluate(() => window.__close.cars(true)); }
    say('near view: from ' + JSON.stringify(await P.evaluate(() => window.__close.nearFrom)) + ' m'); const bad = hub.errors.filter((e) => !/^warn/.test(e)); say(`page faults ${bad.length}${bad.slice(0, 3).map((e) => ' | ' + e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 160)).join('')}`);
  } finally { clearTimeout(kill); clearInterval(watch); if (hub) await hub.close(); }
}
module.exports = { figures, close };
if (require.main === module) { const a = process.argv.slice(2), arg = (n) => { const i = a.indexOf('--' + n); return i < 0 ? undefined : a[i + 1]; };
  if (!arg('hub') || !arg('out') || !arg('name')) { console.error('needs --hub, --out and --name'); process.exit(2); }
  close({ hub: path.resolve(arg('hub')), out: path.resolve(arg('out')), name: arg('name'), ac: arg('cars-from'), window: arg('window'), seconds: Number(arg('seconds') || 5), most: Number(arg('most') || 200), settle: Number(arg('settle') || 100) }).then(() => process.exit(0), (e) => { console.error(String((e && e.stack) || e)); process.exit(1); }); }
