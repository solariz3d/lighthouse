'use strict';
/* fine.js: WHAT POPS AND WHAT BLINKS IN AN IDLE SHOT, looked at every sixtieth of a second, with the camera moving or not. Ten pictures a second cannot tell a pop from the
 * camera's own way; so the page is stepped by 1/60 s and each picture is counted in the page itself, right after it is drawn. Only the worst moments are kept as pictures.
 *
 *   A POINT HAS CHANGED when its new value stood nowhere beside it in the picture before, or its old one stands nowhere beside it now: an edge that has moved on by a point has not
 *   A POP      a square of the picture that changes far more in one step than in the two before and the two after
 *   A LIGHT    a square whose whole brightness steps, however faintly: a shadow that jumps on far ground changes many points a little, and none of them enough to be a pop
 *   A BLINK    a point that goes over and comes straight back in the next step
 * Water and steam go by the film's time as well (WATER), with changes on. What moves fast across the picture still counts: look before a thing is called a pop. */
const fs = require('fs'), path = require('path');
const SHOWN = { id: 'fine-shown', file: '/world/world.js', from: 'tick(dt); const t1 = performance.now(); render(); ', to: 'tick(dt); const t1 = performance.now(); render(); if (window.__shown) window.__shown(); ' };

// the shaders' own time, by which water and steam run, goes by the film too: at the machine's pace they ran on several steps at once, and every jet was a pop
const WATER = { id: 'fine-water', file: '/vendor/three/build/three.webgpu.js', from: "if ( this.lastTime === undefined ) this.lastTime = performance.now();\n\n\t\tthis.deltaTime = ( performance.now() - this.lastTime ) / 1000;\n\n\t\tthis.lastTime = performance.now();", to: "const now = window.__film && window.__film.wall ? window.__film.wall() : performance.now(); if ( this.lastTime === undefined ) this.lastTime = now;\n\n\t\tthis.deltaTime = ( now - this.lastTime ) / 1000;\n\n\t\tthis.lastTime = now;" };

/** whole in itself, for it is run in the page and in the test. add(grey picture w x h) -> { pop, blink } points of this step; end() -> { pops, blink, places } */
function counter(w, h) {
  const SQ = 32, OVER = 16, FAR = 22, LEAST = 60, cw = Math.floor(w / SQ), ch = Math.floor(h / SQ), C = cw * ch, D = [], L = [], B = new Float64Array(C), top = new Float64Array(C), when = new Uint32Array(C); let a = null, b = null, n = 0, all = 0;
  const lone = (v, p, i) => { let lo = 255, hi = 0; for (let y = -w; y <= w; y += w) for (let x = -1; x < 2; x++) { const q = p[i + y + x]; if (q < lo) lo = q; if (q > hi) hi = q; } return v > hi ? v - hi : v < lo ? lo - v : 0; };   // how far v is from all that stands round i in p
  const add = (c) => { n++; let blink = 0, pop = 0; { const l = new Float32Array(C); for (let y = 0; y < ch * SQ; y++) for (let x = 0, i = y * w, r = (y >> 5) * cw; x < cw * SQ; x++, i++) l[r + (x >> 5)] += c[i]; for (let k = 0; k < C; k++) l[k] /= SQ * SQ; L.push(l); } if (b) { const d = new Uint16Array(C); for (let y = 1; y < ch * SQ - 1; y++) for (let x = 1, i = y * w + 1, r = (y >> 5) * cw; x < cw * SQ - 1; x++, i++) { const e = c[i] - b[i]; if (e <= OVER && e >= -OVER) continue; if (lone(c[i], b, i) > OVER || lone(b[i], c, i) > OVER) d[r + (x >> 5)]++; }
      D.push(d); const p = D[D.length - 2], q = D[D.length - 3]; if (p && q) for (let k = 0; k < C; k++) { const m = d[k] - 1.3 * Math.max(p[k], q[k]); if (m >= LEAST) pop += m; } }
    if (a) { const s = new Uint16Array(C); for (let y = 1; y < ch * SQ - 1; y++) for (let x = 1, i = y * w + 1, r = (y >> 5) * cw; x < cw * SQ - 1; x++, i++) { const d = b[i] - a[i], e = c[i] - b[i]; if (d * e >= 0 || (d < 0 ? -d : d) <= FAR || (e < 0 ? -e : e) <= FAR) continue; if (lone(b[i], a, i) > FAR && lone(b[i], c, i) > FAR) s[r + (x >> 5)]++; }
      for (let k = 0; k < C; k++) if (s[k]) { blink += s[k]; B[k] += s[k]; if (s[k] > top[k]) { top[k] = s[k]; when[k] = n - 2; } } all += blink; }
    a = b; b = c; return { pop: Math.round(pop), blink }; };
  const end = () => { const pops = []; for (let k = 1; k < D.length - 2; k++) { let points = 0, x0 = cw, y0 = ch, x1 = -1, y1 = -1; const by = [k - 2, k - 1, k + 1, k + 2].filter((j) => j >= 0 && j < D.length);
      for (let q = 0; q < C; q++) { let m = 0; for (const j of by) if (D[j][q] > m) m = D[j][q]; const more = D[k][q] - 1.3 * m; if (more < LEAST) continue; points += more; const x = q % cw, y = Math.floor(q / cw); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (points) pops.push({ at: k + 1, points: Math.round(points), x: x0 * SQ, y: y0 * SQ, w: (x1 - x0 + 1) * SQ, h: (y1 - y0 + 1) * SQ }); }   // at: the picture, from 0, that is new. The first step and the last two have no neighbours enough to be judged by
    const lights = []; for (let k = 3; k < n - 2; k++) { let squares = 0, most = 0, x0 = cw, y0 = ch, x1 = -1, y1 = -1; for (let q = 0; q < C; q++) { const go = (j) => Math.abs(L[j][q] - L[j - 1][q]), more = go(k) - 1.5 * Math.max(go(k - 2), go(k - 1), go(k + 1), go(k + 2)); if (more < 1.5) continue; squares++; if (more > most) most = more; const x = q % cw, y = Math.floor(q / cw); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (squares) lights.push({ at: k, squares, most: +most.toFixed(1), x: x0 * SQ, y: y0 * SQ, w: (x1 - x0 + 1) * SQ, h: (y1 - y0 + 1) * SQ }); }
    const places = [...B.keys()].sort((p, q) => B[q] - B[p]).slice(0, 4).filter((q) => B[q]).map((q) => ({ x: (q % cw) * SQ, y: Math.floor(q / cw) * SQ, points: B[q], at: when[q] }));
    return { pictures: n, lights: lights.sort((p, q) => q.squares - p.squares).slice(0, 8), pops: pops.sort((p, q) => q.points - p.points).slice(0, 12), popped: pops.reduce((s, p) => s + p.points, 0), blink: +(all / Math.max(1, n - 2)).toFixed(1), places }; };
  return { add, end };
}

/** in the page: steps the shot that is on through to its end. -> the count, the times of its pictures, what changed by name, and the worst moments as pictures */
function play({ name, dur, w, h, from }) { return new Promise((done, bad) => { const K = window.__counter(w, h), W = window.__W, F = window.__film, cv = document.createElement('canvas'), src = W.renderer.domElement, kept = [], ring = [], times = [], rows = []; cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
  let worst = 0; const step = () => { F.now += 1000 / 60; F.go(F.now); }, keep = (kind, size, some) => { const same = kept.filter((q) => q.kind === kind); if (same.length >= 10) { const least = same.reduce((p, q) => (q.size < p.size ? q : p)); if (least.size >= size) return; kept.splice(kept.indexOf(least), 1); } kept.push({ kind, size, some }); };
  const finish = async () => { window.__shown = null; const r = K.end(), pictures = []; for (const q of kept) for (const p of q.some) if (!pictures.some((o) => o.k === p.k)) { g.putImageData(p.img, 0, 0); pictures.push({ k: p.k, jpg: cv.toDataURL('image/jpeg', 0.92).split(',')[1] }); } done({ ...r, times, rows, pictures }); };
  window.__shown = () => { try { const s = W.idle.state(); if (s.name !== name || s.state !== 'run' || s.t >= dur - 0.4) { finish().catch(bad); return; } if (s.t < from) { if (window.__changes) window.__changes(true); step(); return; }
    g.drawImage(src, 0, 0, w, h); const img = g.getImageData(0, 0, w, h), p = img.data, grey = new Uint8Array(w * h); for (let i = 0, j = 0; i < grey.length; i++, j += 4) grey[i] = (p[j] * 54 + p[j + 1] * 183 + p[j + 2] * 19) >> 8;
    const k = times.length; times.push(+s.t.toFixed(3)); ring.push({ k, img }); if (ring.length > 3) ring.shift(); const c = K.add(grey); if (c.pop) keep('pop', c.pop, ring.slice(-2)); if (ring.length === 3 && c.blink > worst * 0.8) { worst = Math.max(worst, c.blink); keep('blink', c.blink, [...ring]); }
    if (window.__changes) { const l = window.__changes(k === 0); if (l.out.length || l.steps.length) rows.push({ t: +s.t.toFixed(3), out: l.out.filter((o) => o.size > 2), steps: l.steps }); } step(); } catch (e) { window.__shown = null; bad(e); } }; step(); }); }

const near = (names, t) => names.filter((l) => Math.abs(l.t - t) < 0.03).slice(0, 4);
async function fineShot({ page, shot, size, name, out, Ch, log }) { const from = Date.now(), [w, h] = size;
  await page.evaluate(`window.__counter = ${counter}; 0`); const r = await page.evaluate(play, { name: shot.name, dur: shot.dur, w, h, from: 0.01 }), dir = path.join(out, 'fine_' + name); if (r.pictures.length && !(r.times.length > 100)) throw new Error(`${shot.name}: only ${r.times.length} steps were seen`);
  fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (/^\d{5}\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f)); for (const p of r.pictures) fs.writeFileSync(path.join(dir, String(p.k).padStart(5, '0') + '.jpg'), Buffer.from(p.jpg, 'base64'));
  const { moves, pops: named } = Ch.split(Ch.lines(r.rows), r.times.length), row = { shot: shot.name, family: shot.family, pictures: r.pictures.map((p) => p.k).sort((a, b) => a - b), steps: r.times.length, popped: r.popped, blink: r.blink, places: r.places.map((p) => ({ ...p, t: r.times[p.at] })), pops: r.pops.map((p) => ({ ...p, t: r.times[p.at], names: near(named, r.times[p.at]).map(Ch.text) })), lights: r.lights.map((p) => ({ ...p, t: r.times[p.at], names: near(named, r.times[p.at]).map(Ch.text) })), named: named.map(Ch.text), moves };
  fs.writeFileSync(path.join(dir, 'said.json'), JSON.stringify(row, null, 1));
  log(`${shot.name}: ${r.times.length} steps in ${((Date.now() - from) / 1000).toFixed(0)} s; pops ${row.pops.length ? row.pops.slice(0, 3).map((p) => `${p.points} points at ${p.t} s (${p.x},${p.y} ${p.w}x${p.h}) ${p.names[0] || ''}`).join('; ') : 'none'} | light steps ${row.lights.length ? row.lights.slice(0, 2).map((p) => `${p.squares} squares by ${p.most} at ${p.t} s (${p.x},${p.y} ${p.w}x${p.h})`).join('; ') : 'none'} | blinks ${r.blink} points a step, most at ${r.places.slice(0, 2).map((p) => `${p.x},${p.y} (${p.points})`).join(' ')}`); return row; }
module.exports = { SHOWN, WATER, counter, fineShot };
