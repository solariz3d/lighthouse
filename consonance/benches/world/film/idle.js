'use strict';
/* idle.js: the hub's idle shots as they run, each through the hub's own director (its cut, its choice of near and far versions, its cars turning), filmed a picture at a time, and
 * two things counted in the pictures, because no eye finds them in thousands: FLICKER, a point that goes over and comes straight back; and what COMES IN, a point that goes over
 * from one picture to the next and stays, with nothing moving there before or after. For each shot the film, a row of moments, and the two worst places marked. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const T = require('../../lib/tree.js');
const Fi = require('./fine.js');
const Ch = require('./changes.js');

// the page's own clock for the world's step: every step but the one a picture asks for takes no time
const STEP = { id: 'film-step', file: '/world/world.js', from: '    const tick = (dt, gap = dt) => {\n', to: '    const tick = (dt, gap = dt) => {\n      if (window.__film) { dt = window.__film.dt(\'the world\'); gap = dt; }\n' };

const tableOf = (root) => { const f = path.join(root, 'app/home/world/idleshots.js'); try { return require(f).SHOTS; } catch (e) { throw T.refuse(`the checkout's table of idle shots could not be read: ${e.message}`); } };
/** which shots: families or names, with commas, or with ; between where a name has a comma in it; `!` before one leaves it out */
function shotsOf(words, S) { const list = /;/.test(words) ? words.split(';').map((w) => w.trim()).filter(Boolean) : T.list(words), hits = (w) => { const h = S.filter((s) => s.family === w || s.name === w || (w === 'far' && s.out && s.dip)); if (!h.length) throw T.refuse(`there is no idle shot called ${w}, and no family of that name (${[...new Set(S.map((s) => s.family))].join(', ')}, or far: all those out on the land)`); return h; };
  const out = new Set(list.filter((w) => w[0] === '!').flatMap((w) => hits(w.slice(1)))); return [...new Set(list.filter((w) => w[0] !== '!').flatMap(hits))].filter((s) => !out.has(s)); }
/** part k of n, for runs side by side: '2/4' */
const partOf = (list, part) => { const m = /^(\d+)\/(\d+)$/.exec(part || '1/1'); if (!m || !(+m[1] >= 1 && +m[1] <= +m[2])) throw T.refuse('part is like 2/4: the second of four'); return list.filter((_, i) => i % +m[2] === +m[1] - 1); };
const fileOf = (name) => name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();

/** what is counted. pics: grey pictures (Uint8Array, w x h), one after another. A cell is 8 x 8 points. -> { flicker, comes: [{ at, share }], where } */
function count(pics, w, h, { over = 22 } = {}) {
  const n = pics.length, cw = Math.floor(w / 8), ch = Math.floor(h / 8), F = new Float32Array(cw * ch), comes = []; let flick = 0;
  for (let k = 1; k + 1 < n; k++) { const a = pics[k - 1], b = pics[k], c = pics[k + 1]; for (let y = 0; y < ch * 8; y++) for (let x = 0; x < cw * 8; x++) { const i = y * w + x, d = b[i] - a[i], e = c[i] - b[i]; if (d * e < 0 && Math.abs(d) > over && Math.abs(e) > over && Math.abs(c[i] - a[i]) < over / 2) { flick++; F[(y >> 3) * cw + (x >> 3)]++; } } }
  for (let k = 2; k + 2 < n; k++) { const [z, a, b, c] = [pics[k - 2], pics[k - 1], pics[k], pics[k + 1]], cell = new Uint8Array(cw * ch); let hit = 0;
    for (let y = 0; y < ch * 8; y++) for (let x = 0; x < cw * 8; x++) { const i = y * w + x; if (Math.abs(b[i] - a[i]) > over && Math.abs(a[i] - z[i]) < 6 && Math.abs(c[i] - b[i]) < 6) cell[(y >> 3) * cw + (x >> 3)]++; }
    let best = 0, at = 0; for (let i = 0; i < cell.length; i++) { hit += cell[i]; if (cell[i] > best) { best = cell[i]; at = i; } } comes.push({ at: k, points: hit, most: best, x: (at % cw) * 8, y: Math.floor(at / cw) * 8 }); }
  let top = 0, at = 0; for (let i = 0; i < F.length; i++) if (F[i] > top) { top = F[i]; at = i; }
  comes.sort((p, q) => q.points - p.points); return { flicker: +(flick / Math.max(1, n - 2) / (w * h) * 1e6).toFixed(1), flickerAt: { x: (at % cw) * 8, y: Math.floor(at / cw) * 8, most: top }, comes: comes.slice(0, 3) };
}
const W = 960, H = 540;
function greys(dir, n) { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, '%05d.jpg'), '-vf', `scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: W * H * (n + 2), windowsHide: true }); if (r.status) throw new Error('ffmpeg: ' + String(r.stderr).slice(0, 300)); return Array.from({ length: Math.floor(r.stdout.length / (W * H)) }, (_, i) => r.stdout.subarray(i * W * H, (i + 1) * W * H)); }

async function runIdle({ inputs, out, log, hub, light, hour, px, fps, ff, begin }) {
  const logs = inputs.changes === 'yes', has = (id) => hub.applied().includes(id), missing = logs ? Ch.PATCHES.filter((p) => !has(p.id) && !(/^say-sun/.test(p.id) && (has('say-sun') || has('say-sun-now')))) : [];
  const { page } = hub, S = tableOf(path.resolve(inputs.checkout)), shots = partOf(shotsOf(inputs.idle, S), inputs.part), said = [], faults = []; if (!shots.length) return faults;
  if (!hub.applied().includes(STEP.id)) throw T.refuse('this checkout\'s world could not be given the film\'s time');
  const cdp = await page.createCDPSession(), steps = (ms, k = 2) => page.evaluate(async (m, k) => { window.__film.now = (window.__film.now || 0) + m; window.__film.go(window.__film.now); const W = window.__W, from = W.frames; while (W.frames < from + k) await new Promise((r) => requestAnimationFrame(r)); const s = W.idle.state(); return { state: s.state, name: s.name, t: s.t }; }, ms, k);
  await page.evaluate(async () => { const d = window.__desert && window.__desert.areas; if (d) await d.come(); });
  if (inputs.fine && inputs.fine !== 'no' && !hub.applied().includes(Fi.WATER.id)) log('note: the shaders\' time could not be told the film\'s, so water and steam run at the machine\'s pace and count as pops');
  await begin(page); if (logs) { await Ch.watch(page); await Ch.clock(page, hour); for (const p of missing) log(`note: this checkout has no line for ${p.id}, so those steps are not in the list`); }
  try { if (/^tour/.test(inputs.fine || '')) { const many = Number(inputs.fine.split(' ')[1] || 20), table = new Map(S.map((s) => [s.name, s])), seen = new Map(); let was = null;   // the hub's own run, in its own order: each shot then comes on what the one before it left
      await page.evaluate(() => { window.dispatchEvent(new Event('wheel')); }); await steps(700); if (logs) await Ch.runUp(page, steps); await page.evaluate(() => window.__W.idle.start(1));
      for (let n = 0; n < many; n++) { let st = await steps(16, 1); for (let k = 0; k < 1500 && !(st.state === 'run' && st.name && st.name !== was && table.has(st.name)); k++) st = await steps(16, 1);
        if (!table.has(st.name) || st.name === was) { faults.push(`the run came to no new shot after ${was || 'its beginning'} (${st.state})`); break; } was = st.name; const again = seen.get(was) || 0; seen.set(was, again + 1);
        said.push({ n, ...await Fi.fineShot({ page, shot: table.get(was), size: px, name: `${String(n + 1).padStart(2, '0')}-${fileOf(was)}_${light}`, out, Ch, log }) }); } }
    else for (const shot of shots) { const name = `${fileOf(shot.name)}_${light}`, dir = path.join(out, 'frames_' + name); if (inputs.fine !== 'yes') fs.mkdirSync(dir, { recursive: true }); for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (/^\d{5}\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
    // the table is this shot and a short one inside before it, as the director always has one before: the shot is then made ready while that one plays, and cut to. There is no
    // glide from the hub's own camera (ENTRY_S): the director takes either of the two first, and a shot that begins in the glide has the whole room swinging by
    if (inputs['cars-from']) { const i = [...shot.cam, ...shot.look].some((p) => p[0] === 'gate') ? 0 : shots.indexOf(shot) % 14; await page.evaluate((i) => window.__W.go(i % window.__W.n), i); for (let k = 0; k < 30; k++) { await steps(100); await new Promise((r) => setTimeout(r, 60)); } }   // real cars: another in each film, and the one at the gate where the gate is in it
    let st = null; for (let go = 0; go < 60 && !(st && st.name === shot.name); go++) { await page.evaluate(() => window.dispatchEvent(new Event('wheel'))); await steps(700); if (logs && !await Ch.runUp(page, steps)) log(`${shot.name}: no step of the places' shadows was seen in the run-up`);
      await page.evaluate((name) => { const S = window.T180IdleShots.SHOTS, all = window.__allShots || (window.__allShots = [...S]), before = { ...all.find((s) => s.family === 'inside' && !s.out && s.name !== name), name: 'before', dur: 1.2 }, it = all.find((s) => s.name === name); before.kind = 'mid'; before.lens = it.lens < 60 ? 135 : 24;   /* no cut rule keeps the shot from following it: not two wides, and always two lenses apart */ window.T180IdleShots.ENTRY_S = 0; S.splice(0, S.length, before, all.find((s) => s.name === name)); window.__W.idle.start(1); }, shot.name);
      st = await steps(100); if (st.name === shot.name) break; for (let k = 0; k < 40 && st.state === 'run' && st.name !== shot.name; k++) st = await steps(100); if (st.name !== shot.name) await new Promise((r) => setTimeout(r, 1500)); }
    if (!st || st.name !== shot.name) { faults.push(`${shot.name}: never came up`); continue; }
    if (inputs.fine === 'yes') { said.push(await Fi.fineShot({ page, shot, size: px, name, out, Ch, log })); continue; }
    const from = Date.now(), rows = [], look = async (first) => { if (logs) rows.push({ t: st.t, ...await page.evaluate((f) => window.__changes(f), !!first) }); }; await look(true); let dark = 0; const cutAt = Date.now(); while (logs && st.t === 0 && dark < 200) { st = await steps(16, 1); dark++; } const darkMs = Date.now() - cutAt; while (st.t < 0.5) { st = await steps(100); await look(); }   // out of the dark
    let k = 0; for (; st.name === shot.name && st.t < shot.dur - 0.5; k++) { fs.writeFileSync(path.join(dir, String(k).padStart(5, '0') + '.jpg'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64')); st = await steps(1000 / fps); if (st.name === shot.name) await look(); }
    const all = path.join(dir, '%05d.jpg'), c = count(greys(dir, k), W, H), row = path.join(out, `row_${name}.jpg`), some = [0, 0.33, 0.66, 0.99].map((u) => Math.floor(u * (k - 1)));
    ff(['-framerate', String(fps), '-i', all, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(out, name + '.mp4')]);
    ff([...some.flatMap((i) => ['-i', path.join(dir, String(i).padStart(5, '0') + '.jpg')]), '-filter_complex', some.map((_, i) => `[${i}]scale=640:-2[s${i}]`).join(';') + ';' + some.map((_, i) => `[s${i}]`).join('') + `hstack=${some.length}`, '-frames:v', '1', row]);
    if (logs) { const all = Ch.split(Ch.lines(rows), rows.length), mid = rows[rows.length >> 1], file = path.join(out, `changes_${name}.txt`), body = [`${shot.name}, ${light}: ${mid.draws} draws, ${mid.tris} triangles half way; dark for ${dark} frames before it plays (${darkMs} ms here)`, ...all.pops.map(Ch.text), ...(all.moves.length ? [`always on the move: ${all.moves.join('; ')}`] : [])]; fs.writeFileSync(file, body.join('\n') + '\n'); log(file + '\n' + body.slice(0, 60).join('\n')); }
    said.push({ shot: shot.name, family: shot.family, light, pictures: k, ...c }); log(`${shot.name}: ${k} pictures in ${((Date.now() - from) / 1000).toFixed(0)} s; flicker ${c.flicker} in a million a picture, most at ${c.flickerAt.x},${c.flickerAt.y} (${c.flickerAt.most}); comes in: ${c.comes.map((q) => `${q.points} points at picture ${q.at}, most at ${q.x},${q.y} (${q.most})`).join('; ')}`); } }
  finally { await page.evaluate(() => { if (window.__film) window.__film.end(); }).catch(() => {}); await cdp.detach().catch(() => {}); }
  const f = path.join(out, `${inputs.fine === 'yes' ? 'fine' : /^tour/.test(inputs.fine || '') ? 'tour' : 'idle'}_${light}.json`), was = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; fs.writeFileSync(f, JSON.stringify([...was.filter((q) => !said.some((s) => s.shot === q.shot)), ...said].sort((a, b) => b.flicker - a.flicker), null, 1)); return faults;
}
module.exports = { STEP, shotsOf, partOf, count, runIdle };
