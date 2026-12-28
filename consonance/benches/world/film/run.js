'use strict';
/* film: a short silent film of something that moves in the hub's world, from a camera of one's own, and a row of moments out of it. The world is stepped a picture at a
 * time: the page's Date.now and what each area's tick is told go on by one picture's worth, stand until it is taken, and go on again. Cameras, lights and the choice of
 * areas are map-stills' own. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const S = require('../map-stills/run.js');
const W = require('../../lib/standing.js');
const { eyesOf } = require('../map-stills/eyes.js');
const I = require('./idle.js');
const W2 = require('./twice.js');
const Ch = require('./changes.js');
const Fi = require('./fine.js');
const standin = require('../map-stills/standin.js');

const TICK = { id: 'film-tick', file: '/world/areas/index.js', from: 'r.tick(dt, {', to: 'r.tick(window.__film ? window.__film.dt(name) : dt, {' };
// the land's shade is walked through a little a frame, and begun anew for every new sun: with the clock running fast it would never come to its end, and the sand would keep the light of the first hour
const SHADE = { id: 'film-shade', file: '/world/outside/landdraw.js', from: 'if (jump || now) {', to: 'if (jump || now || window.__film) {' };
// the dust over the land goes by the page's own clock, which runs on while a picture is taken: in a film it goes by the film's
const DUST = { id: 'film-dust', file: '/world/outside/desert.js', from: 'dust.tick(performance.now() / 1000)', to: 'dust.tick(window.__film ? (Date.now() - window.__film.t0) / 1000 : 0)' };
// water, steam and what the wind moves go by the shaders' clock (loop.js holdClock): in a film that is the film's as well
const CLOCK = { id: 'film-clock', file: '/world/loop.js', from: 'tick(dt) { nodeFrame.time += dt; nodeFrame.deltaTime = dt; }', to: 'tick(dt) { const f = window.__film; if (f) { if (f.from === undefined) f.from = nodeFrame.time; const t = f.from + (Date.now() - f.t0) / 1000; dt = t - nodeFrame.time; } nodeFrame.time += dt; nodeFrame.deltaTime = dt; }' };
// the wind that is asked for: '12', '8-16' or '8-16 from 250', km/h and the bearing it comes from
function airOf(s) { const m = /^(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?(?: from (\d+))?$/.exec(String(s).trim()); if (!m) throw T.refuse('air is km/h and a bearing, like 8-16 from 250'); return { min: Number(m[1]), max: Number(m[2] || m[1]), from: Number(m[3] || 0) }; }
// the same lines for a world that stands open for stills and films both: until a film runs, the dust goes by the page's clock as it is
const LINES = [TICK, SHADE, CLOCK, { ...DUST, to: DUST.to.replace(' : 0)', ' : performance.now() / 1000)') }], FEW = 60;   // pictures of a film on a standing world that take no slot: about what a look costs
const above = (x, what) => { const n = Number(x); if (!(n > 0)) throw T.refuse(what + ' is a number above 0'); return n; };
const ff = (args) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); if (r.error) throw T.refuse('ffmpeg did not start: ' + r.error.message); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 400)); };

// what the page is told: from `on`, Date.now is ours
const begin = (page) => page.evaluate(() => { const real = Date.now, t0 = real.call(Date); let t = t0, step = 0; const told = new Map(); Date.now = () => t;
  window.__film = { t0, go: (ms) => { step++; told.clear(); window.__film.ms = ms - (t - t0); t = t0 + ms; }, dt: (name) => { if (told.get(name) === step) return 0; told.set(name, step); return (window.__film.ms || 0) / 1000; }, end: () => { Date.now = real; delete window.__film; } }; });

// a walk through the eyes in their order: where one is at a share u of the way, and which way one looks. poses: [{ pos, dir, fov }]. Even in pace over the metres, soft through the turns, slower
// at both ends; but no leg has less than half its even share of the time, or a stair at the end of a long road would be over in a blink
function along(poses, u) { const n = poses.length - 1, s = [0], long = poses.slice(1).map((q, i) => Math.hypot(...q.pos.map((v, k) => v - poses[i].pos[k]))), least = Math.max(0.5, long.reduce((a, b) => a + b, 0) / n / 2); for (const l of long) s.push(s[s.length - 1] + Math.max(least, l)); const e = Math.min(1, Math.max(0, u)), ease = e * e * (3 - 2 * e) * 0.35 + e * 0.65, d = ease * s[n]; let i = 0; while (i < n - 1 && s[i + 1] < d) i++;
  const t = (d - s[i]) / (s[i + 1] - s[i]), P = (k) => poses[Math.min(n, Math.max(0, k))], bow = (get, k) => { const [a, b, c, z] = [P(i - 1), P(i), P(i + 1), P(i + 2)].map((q) => get(q)[k]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - z) * t * t + (3 * b - a - 3 * c + z) * t * t * t); };
  const w = t * t * (3 - 2 * t), dir = [0, 1, 2].map((k) => P(i).dir[k] * (1 - w) + P(i + 1).dir[k] * w), l = Math.hypot(...dir) || 1; return { pos: [0, 1, 2].map((k) => bow((q) => q.pos, k)), dir: dir.map((v) => v / l), fov: P(i).fov * (1 - w) + P(i + 1).fov * w }; }

async function run({ inputs, out, log }) {
  const root = path.resolve(inputs.checkout || ''); if (!inputs.checkout || !isHub(root)) throw T.refuse('checkout is a T-180 checkout, one with app/home/world in it');
  const seconds = above(inputs.seconds, 'seconds'), fps = above(inputs.fps, 'fps'), speed = above(inputs.speed, 'speed'), scale = above(inputs.scale, 'scale'), rowOf = Number(inputs.row), m = /^(\d+)x(\d+)$/.exec(inputs.size), n = Math.round(seconds * fps);
  if (!m || m[1] % 2 || m[2] % 2) throw T.refuse('size is two even numbers, like 1280x720'); if (!(Number.isInteger(rowOf) && rowOf >= 0)) throw T.refuse('row is a whole number, 0 for none'); if (n > 3000) throw T.refuse(`${n} pictures is more than 3000: fewer seconds, or a lower fps`);
  const px = [Number(m[1]), Number(m[2])], when = { ...S.LIGHTS }, lights = S.lightsOf(inputs.light, when), air = inputs.air ? airOf(inputs.air) : null; if (lights.length !== 1) throw T.refuse('one light for a film: run it again for another'); const light = lights[0];
  const stands = inputs.stand && inputs.stand !== 'no' ? inputs.stand : ''; if (stands && (inputs.twice || inputs.idle)) throw T.refuse('stand is for films from eyes of your own: leave out twice and idle');
  if (stands && air) throw T.refuse('air would stay in the standing world for the next look: leave out stand, or air');
  if (stands && Math.abs(px[0] / px[1] - 16 / 9) > 0.01) throw T.refuse('a standing world is seen 16 to 9: give such a size, 1280x720, or leave out stand');
  if (stands === 'end') return S.run({ inputs, out, log });
  if (inputs.twice) { const change = W2.changeOf(inputs.twice), way = W2.wayOf(inputs.way || ''); if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'film ' + path.basename(root), root);
    const t0 = Date.now(), few = await S.someOf(root, inputs.areas, [], true), real = inputs['cars-from'], hub = await openHub({ root, cars: 14, px, scale, date: when[light], hold: true, log, ac: real || undefined, inject: W2.SWITCH + (real ? '' : '\n' + standin.inject(root)), patches: [S.NEAR, change, ...(few ? [few.patch] : [])] }), faults = [];
    try { log(`open in ${((Date.now() - t0) / 1000).toFixed(0)} s`); faults.push(...await W2.runTwice({ out, log, hub, change, way, fps, ff })); for (const e of new Set(hub.errors)) if (!/^warn/.test(e)) faults.push(e); } finally { await hub.close(); }
    for (const f of faults.slice(0, 20)) log('FAULT ' + f); return faults.length ? 1 : 0; }
  if (inputs.acts) { require('./acts.js').actsOf(inputs.acts); if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'film ' + path.basename(root), root); return require('./acts.js').runActs({ root, out, log, acts: inputs.acts, seconds, fps, px, light, installed: inputs.installed ? path.resolve(inputs.installed) : '', areas: inputs.areas, before: inputs.before || '', row: Math.max(3, rowOf) }); }
  if (inputs.idle) { I.shotsOf(inputs.idle, require(path.join(root, 'app/home/world/idleshots.js')).SHOTS); if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'film ' + path.basename(root), root);
    const real = inputs['cars-from'] || undefined;
    if (inputs.frame === 'yes') { const Fr = require('./frame.js'), hub = await openHub({ root, ac: real, cars: 14, px, scale, date: when[light], hold: true, log, inject: real ? '' : standin.inject(root), patches: [S.NEAR, Fr.MOMENT] });
      try { await Fr.runFrame({ out, log, hub, root, shotsOf: I.shotsOf, settle: S.settle, sheet: S.sheet, lights: when, minutes: S.minutesOf(inputs.minutes) }); return 0; } finally { await hub.close(); } }
    const t0 = Date.now(), hub = await openHub({ root, ac: real, cars: 14, px, scale, date: when[light], still: false, hold: false, log, inject: real ? '' : standin.inject(root), patches: [S.NEAR, TICK, DUST, I.STEP, ...(inputs.changes === 'yes' ? Ch.PATCHES : []), ...((inputs.fine && inputs.fine !== 'no') ? [Fi.SHOWN, Fi.WATER] : [])] }), faults = [];
    if ((inputs.fine && inputs.fine !== 'no') && !hub.applied().includes(Fi.SHOWN.id)) { await hub.close(); throw T.refuse('this checkout\'s world has no line where the finished picture can be counted'); }
    try { log(`open in ${((Date.now() - t0) / 1000).toFixed(0)} s`); faults.push(...await I.runIdle({ inputs, out, log, hub, light, hour: when[light], px, fps, ff, begin })); for (const e of new Set(hub.errors)) if (!/^warn/.test(e)) faults.push(e); } finally { await hub.close(); }
    for (const f of faults.slice(0, 20)) log('FAULT ' + f); return faults.length ? 1 : 0; }
  const eyes = await eyesOf(inputs.eyes, root); if (!eyes.length) throw T.refuse('eyes: where does the camera stand, and what does it look at?');
  const walks = inputs.walk === 'yes'; if (walks && eyes.length < 2) throw T.refuse('a walk goes from one eye to the next: give two or more');
  const few = await S.someOf(root, inputs.areas, eyes, true), faults = []; if ((!stands || n * (walks ? 1 : eyes.length) > FEW) && !process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'film ' + path.basename(root), root);
  const t0 = Date.now(), hub = stands ? await S.standing({ root, few, date: when[light], minutes: S.minutesOf(inputs.minutes), old: stands === 'old', log }) : await openHub({ root, cars: 14, px, scale, date: when[light], hold: true, log, inject: '', patches: [S.NEAR, TICK, DUST, CLOCK, ...(inputs.clock === 'runs' ? [SHADE] : []), ...(few ? [few.patch] : [])] });
  try { const { page } = hub; if (stands) await page.evaluate((d) => { const W = window.__W; if (window.__stillBase !== undefined) { W.renderer.toneMappingExposure = window.__stillBase; window.__stillBase = undefined; } W.solar.clock(d); window.__lightIs = ''; }, when[light]);
    const wish = (value) => page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value }]); if (inputs.motion === 'yes') await wish('no-preference');   // a standing world is given back as it was, below
    const mark = hub.old && hub.old.length ? 'OLD-' : ''; if (!hub.applied().includes(TICK.id)) log('note: this checkout\'s loader could not be told the film\'s time, so what goes by its tick runs at the machine\'s pace');
    if (inputs.clock === 'runs' && !hub.applied().includes(SHADE.id)) faults.push('the land\'s shade could not be told to keep up with the clock: the light on the ground may be of an earlier hour');
    if (!hub.applied().includes(CLOCK.id)) log('note: the shaders\' clock could not be stepped: water, steam and leaves run at the machine\'s pace');
    if (air && !(await page.evaluate(async (a) => { if (!window.__home.setAir) return false; window.__home.setAir(a); (await import('/app/home/world/kit/wind.js')).settle(); return true; }, air))) faults.push('this checkout knows no wind that moves things: air was not set');
    log(`open in ${((Date.now() - t0) / 1000).toFixed(0)} s; ${n} pictures from each of ${eyes.length} eyes`);
    for (const p of walks ? eyes.slice(0, 1) : eyes) { const name = `${mark}${p.name}_${light}`, dir = path.join(out, 'frames_' + name); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (/^\d{5}\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
      const F = await S.poseFor(page, light === 'night' ? 'night' : 'noon', p, S.GATE), poses = []; if (walks) for (const q of eyes) poses.push((await S.poseFor(page, light === 'night' ? 'night' : 'noon', q, S.GATE)).pose); await page.evaluate((f) => { window.__still = f; }, F); const late = await S.settle(page); if (late) faults.push(`${p.name}: ${late}`);
      const cdp = await page.createCDPSession(); await begin(page); const a = Date.now();
      try { for (let k = 0; k < n; k++) { const ms = k / fps * 1000 * speed;
        await page.evaluate(async (ms, hour, pose) => { window.__film.go(ms); if (pose) window.__still.pose = pose; if (hour) window.__W.solar.clock(new Date(Date.parse(hour) + ms)); const from = window.__still.drawn || 0; while ((window.__still.drawn || 0) < from + 2) await new Promise((r) => requestAnimationFrame(r)); }, ms, inputs.clock === 'runs' ? when[light] : null, walks ? along(poses, k / Math.max(1, n - 1)) : null);
        fs.writeFileSync(path.join(dir, String(k).padStart(5, '0') + '.jpg'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64')); } }
      finally { await page.evaluate(() => window.__film && window.__film.end()).catch(() => {}); await cdp.detach().catch(() => {}); }
      const film = path.join(out, name + '.mp4'), all = path.join(dir, '%05d.jpg'); ff(['-framerate', String(fps), '-i', all, ...(stands ? ['-vf', `scale=${px[0]}:${px[1]}`] : []), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', film]); log(`${film}, ${seconds} s, ${(fs.statSync(film).size / 1e6).toFixed(1)} MB, taken in ${((Date.now() - a) / 1000).toFixed(0)} s`);
      if (rowOf) { const c = Math.min(4, rowOf), w = Math.floor(1920 / c / 2) * 2, some = Array.from({ length: Math.min(rowOf, n) }, (_, i) => Math.floor(i * n / rowOf)), row = path.join(out, `row_${name}.jpg`); ff([...some.flatMap((k) => ['-i', path.join(dir, String(k).padStart(5, '0') + '.jpg')]), '-filter_complex', some.map((_, i) => `[${i}]scale=${w}:-2[s${i}]`).join(';') + ';' + some.map((_, i) => `[s${i}]`).join('') + `concat=n=${some.length}:v=1,tile=${c}x${Math.ceil(some.length / c)}:padding=6`, '-frames:v', '1', '-q:v', '2', row]); log('row: ' + row); } }
    for (const e of new Set(hub.errors)) if (!/^warn/.test(e)) faults.push(e); for (const x of new Set(hub.missing)) faults.push('not found: ' + x);
    const from = await hub.served(), made = W.stampOf(root, from), old = mark ? hub.old : W.changedSince(root, from); fs.writeFileSync(path.join(out, `made_from_${made.sha}.json`), JSON.stringify({ ...made, root, light, eyes: eyes.map((e) => e.name), old, files: from.files }, null, 1)); log(`made from T-180 ${made.commit}, ${made.files} files, together ${made.sha}`);
    if (old.length) log(`*** ${mark ? 'THIS FILM SHOWS AN OLD VERSION: it is named OLD-' : 'FILES CHANGED WHILE THIS WAS OPEN: the film may show them as they were'} (${old.slice(0, 12).map((c) => c.file + ' ' + c.why).join(', ')}) ***`);
  } catch (e) { throw hub.lost ? hub.lost(e) : e; } finally { if (stands && inputs.motion === 'yes') await hub.page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]).catch((e) => log(`FAULT the standing world still thinks motion is wanted: ${e.message}`)); await hub.close(); }
  for (const f of faults.slice(0, 20)) log('FAULT ' + f); return faults.length ? 1 : 0;
}
module.exports = { run, along, airOf, SHADE, TICK, CLOCK, LINES, leftIn: () => [] };
