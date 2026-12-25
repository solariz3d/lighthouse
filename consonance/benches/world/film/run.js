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
const { eyesOf } = require('../map-stills/eyes.js');

const TICK = { id: 'film-tick', file: '/world/areas/index.js', from: 'r.tick(dt, {', to: 'r.tick(window.__film ? window.__film.dt(name) : dt, {' };
// the land's shade is walked through a little a frame, and begun anew for every new sun: with the clock running fast it would never come to its end, and the sand would keep the light of the first hour
const SHADE = { id: 'film-shade', file: '/world/outside/landdraw.js', from: 'if (jump || now) {', to: 'if (jump || now || window.__film) {' };
const above = (x, what) => { const n = Number(x); if (!(n > 0)) throw T.refuse(what + ' is a number above 0'); return n; };
const ff = (args) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); if (r.error) throw T.refuse('ffmpeg did not start: ' + r.error.message); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 400)); };

// what the page is told: from `on`, Date.now is ours
const begin = (page) => page.evaluate(() => { const real = Date.now, t0 = real.call(Date); let t = t0, step = 0; const told = new Map(); Date.now = () => t;
  window.__film = { t0, go: (ms) => { step++; told.clear(); window.__film.ms = ms - (t - t0); t = t0 + ms; }, dt: (name) => { if (told.get(name) === step) return 0; told.set(name, step); return (window.__film.ms || 0) / 1000; }, end: () => { Date.now = real; delete window.__film; } }; });

async function run({ inputs, out, log }) {
  const root = path.resolve(inputs.checkout || ''); if (!inputs.checkout || !isHub(root)) throw T.refuse('checkout is a T-180 checkout, one with app/home/world in it');
  const seconds = above(inputs.seconds, 'seconds'), fps = above(inputs.fps, 'fps'), speed = above(inputs.speed, 'speed'), scale = above(inputs.scale, 'scale'), rowOf = Number(inputs.row), m = /^(\d+)x(\d+)$/.exec(inputs.size), n = Math.round(seconds * fps);
  if (!m || m[1] % 2 || m[2] % 2) throw T.refuse('size is two even numbers, like 1280x720'); if (!(Number.isInteger(rowOf) && rowOf >= 0)) throw T.refuse('row is a whole number, 0 for none'); if (n > 3000) throw T.refuse(`${n} pictures is more than 3000: fewer seconds, or a lower fps`);
  const px = [Number(m[1]), Number(m[2])], when = { ...S.LIGHTS }, lights = S.lightsOf(inputs.light, when); if (lights.length !== 1) throw T.refuse('one light for a film: run it again for another'); const light = lights[0];
  const eyes = await eyesOf(inputs.eyes, root); if (!eyes.length) throw T.refuse('eyes: where does the camera stand, and what does it look at?');
  const few = await S.someOf(root, inputs.areas, eyes, true), faults = []; if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'film ' + path.basename(root));
  const t0 = Date.now(), hub = await openHub({ root, cars: 14, px, scale, date: when[light], hold: true, log, inject: '', patches: [S.NEAR, TICK, ...(inputs.clock === 'runs' ? [SHADE] : []), ...(few ? [few.patch] : [])] });
  try { const { page } = hub; if (!hub.applied().includes(TICK.id)) log('note: this checkout\'s loader could not be told the film\'s time, so what goes by its tick runs at the machine\'s pace');
    if (inputs.clock === 'runs' && !hub.applied().includes(SHADE.id)) faults.push('the land\'s shade could not be told to keep up with the clock: the light on the ground may be of an earlier hour');
    log(`open in ${((Date.now() - t0) / 1000).toFixed(0)} s; ${n} pictures from each of ${eyes.length} eyes`);
    for (const p of eyes) { const name = `${p.name}_${light}`, dir = path.join(out, 'frames_' + name); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (/^\d{5}\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
      const F = await S.poseFor(page, light === 'night' ? 'night' : 'noon', p, S.GATE); await page.evaluate((f) => { window.__still = f; }, F); const late = await S.settle(page); if (late) faults.push(`${p.name}: ${late}`);
      const cdp = await page.createCDPSession(); await begin(page); const a = Date.now();
      try { for (let k = 0; k < n; k++) { const ms = k / fps * 1000 * speed;
        await page.evaluate(async (ms, hour) => { window.__film.go(ms); if (hour) window.__W.solar.clock(new Date(Date.parse(hour) + ms)); const from = window.__still.drawn || 0; while ((window.__still.drawn || 0) < from + 2) await new Promise((r) => requestAnimationFrame(r)); }, ms, inputs.clock === 'runs' ? when[light] : null);
        fs.writeFileSync(path.join(dir, String(k).padStart(5, '0') + '.jpg'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64')); } }
      finally { await page.evaluate(() => window.__film && window.__film.end()).catch(() => {}); await cdp.detach().catch(() => {}); }
      const film = path.join(out, name + '.mp4'), all = path.join(dir, '%05d.jpg'); ff(['-framerate', String(fps), '-i', all, '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', film]); log(`${film}, ${seconds} s, ${(fs.statSync(film).size / 1e6).toFixed(1)} MB, taken in ${((Date.now() - a) / 1000).toFixed(0)} s`);
      if (rowOf) { const c = Math.min(4, rowOf), w = Math.floor(1920 / c / 2) * 2, some = Array.from({ length: Math.min(rowOf, n) }, (_, i) => Math.floor(i * n / rowOf)), row = path.join(out, `row_${name}.jpg`); ff([...some.flatMap((k) => ['-i', path.join(dir, String(k).padStart(5, '0') + '.jpg')]), '-filter_complex', some.map((_, i) => `[${i}]scale=${w}:-2[s${i}]`).join(';') + ';' + some.map((_, i) => `[s${i}]`).join('') + `concat=n=${some.length}:v=1,tile=${c}x${Math.ceil(some.length / c)}:padding=6`, '-frames:v', '1', '-q:v', '2', row]); log('row: ' + row); } }
    for (const e of new Set(hub.errors)) if (!/^warn/.test(e)) faults.push(e); for (const x of new Set(hub.missing)) faults.push('not found: ' + x);
  } finally { await hub.close(); }
  for (const f of faults.slice(0, 20)) log('FAULT ' + f); return faults.length ? 1 : 0;
}
module.exports = { run, SHADE, TICK, leftIn: () => [] };
