'use strict';
/* twice.js: a change that must not be seen (something left out because it is hidden, a cheaper form worn far off), looked for in every picture of a flight. Each pose is drawn
 * by hand, once and at once, as the checkout ships it: the first frame there, so what is late by a frame is late in the picture. Then the same moment again with the change
 * off, and a third time as shipped: what the first two differ by is the change, what the first and third differ by is the picture's own unrest.
 *   the change, a .json:  { file, from, to, ready, say }     from is found once in the served file and becomes to, which asks window.__twice.pick(key, now, off):
 *                         now as shipped, off with the change off, and with late the answer the pose before had, to see that the count can go red
 *                         ready, say: page expressions of W, true when the flight may begin; a number or list told for each pose
 *   the way, a .json:     [{ name, late, poses: [{ pos, dir, fov }] }]   one part after another; a cut is only a long step from one pose to the next */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');

const read = (f, what) => { let v; try { v = JSON.parse(fs.readFileSync(path.resolve(f), 'utf8')); } catch (e) { throw T.refuse(`${what}: ${f} could not be read: ${e.message}`); } return v; };
const changeOf = (f) => { const c = read(f, 'twice'); for (const k of ['file', 'from', 'to']) if (typeof c[k] !== 'string' || !c[k]) throw T.refuse(`twice: ${f} has no ${k}`); if (!/__twice/.test(c.to)) throw T.refuse(`twice: the new line in ${f} never asks window.__twice, so both pictures would be the same`); return { id: 'twice', file: c.file, from: c.from, to: c.to, ready: c.ready || 'true', say: c.say || 'null' }; };
const wayOf = (f) => { const w = read(f, 'way'); if (!Array.isArray(w) || !w.length || !w.every((p) => p.name && Array.isArray(p.poses) && p.poses.length && p.poses.every((q) => [q.pos, q.dir].every((v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) && q.fov > 0))) throw T.refuse(`way: ${f} is a list of { name, poses: [{ pos, dir, fov }] }`); return w; };
/** how far two pictures of one size (RGBA) are apart: points that differ at all, points off by more than `over`, the worst, and the box round the latter */
function apart(a, b, w, over = 6) { let any = 0, seen = 0, worst = 0, x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (!d) continue; any++; if (d > worst) worst = d; if (d <= over) continue; seen++; const p = i / 4, x = p % w, y = (p - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { any, seen, worst, box: seen ? [x0, y0, x1, y1] : null }; }

// in the page, before anything loads: the switch
const SWITCH = `window.__twice = { side: 'as', pose: 0, cur: new Map(), prev: new Map(), at: 0, pick(key, now, off) { if (this.at !== this.pose) { this.at = this.pose; this.prev = this.cur; this.cur = new Map(); } this.cur.set(key, now); return this.side === 'off' ? off : this.side === 'late' ? (this.prev.has(key) ? this.prev.get(key) : off) : now; } };`;

function inPage(src, say) {
  const W = window.__W, R = W.renderer, nodes = R._nodes, canvas = R.domElement, apart = new Function('return ' + src)(), tell = new Function('W', 'return ' + say), flat = document.createElement('canvas'), g = flat.getContext('2d', { willReadFrequently: true }), S = { now: performance.now(), t: 0 }, F = 1000 / 60;
  if (nodes && nodes.nodeFrame) for (const [k, get] of [['time', () => S.t], ['deltaTime', () => 0]]) Object.defineProperty(nodes.nodeFrame, k, { get, set() {}, configurable: true });
  window.__hand = true; if (window.__stillBase === undefined) window.__stillBase = R.toneMappingExposure;
  const draw = (side, dt) => { window.__twice.side = side; const real = performance.now; let asked = 0; performance.now = () => (++asked > 5000 ? (S.now += 0.01) : S.now); try { W.tick(dt); if (nodes && nodes.nodeFrame) { nodes.nodeFrame.update(); R.info.frame = nodes.nodeFrame.frameId; } W.render(); } finally { performance.now = real; } };
  const grab = () => { flat.width = canvas.width; flat.height = canvas.height; g.drawImage(canvas, 0, 0); return g.getImageData(0, 0, flat.width, flat.height); };
  const jpg = (d) => { g.putImageData(d, 0, 0); return flat.toDataURL('image/jpeg', 0.92).slice(23); };
  const rest = async () => { await W.done(); await new Promise((r) => setTimeout(r, 0)); };
  // so many frames at a pose, for what comes in there to be in; the clock stands
  S.settle = async (pose, n) => { window.__twice.pose++; window.__still = { pose, ev: 0 }; for (let k = 0; k < n; k++) { draw('as', 0); await rest(); } };
  S.pose = async (pose, late, keepAll) => { window.__twice.pose++; window.__still = { pose, ev: 0 }; S.now += F; S.t += F / 1000; draw(late ? 'late' : 'as', F / 1000); const a = grab(), said = tell(W), draws = R.info.render.drawCalls; await rest(); draw('off', 0); const b = grab(), off = R.info.render.drawCalls; await rest(); draw(late ? 'late' : 'as', 0); const c = grab(); await rest();
    let any = 0; for (let i = 0; i < a.data.length && !any; i += 4) any = a.data[i] + a.data[i + 1] + a.data[i + 2]; const by = apart(a.data, b.data, a.width), own = apart(a.data, c.data, a.width); return { said, draws, off, black: !any, by, own, a: jpg(a), b: by.seen || keepAll ? jpg(b) : null }; };
  window.__flyTwice = S;
}

async function runTwice({ out, log, hub, change, way, fps, ff }) {
  const { page } = hub, faults = [], rows = []; if (!hub.applied().includes('twice')) throw T.refuse(`the line to change is not in ${change.file} once: ${change.from}`);
  await page.waitForFunction('(() => { const W = window.__W; return ' + change.ready + '; })()', { timeout: 120000, polling: 250 }).catch(() => { throw T.refuse('it was never ready: ' + change.ready); });
  await page.evaluate(inPage, apart.toString(), change.say);
  for (const part of way) { const dir = path.join(out, 'frames_' + part.name), t0 = Date.now(), mine = []; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (/^\d{5}(_off)?\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
    for (const q of part.poses.filter((_, i) => i % 12 === 0).concat(part.poses[0])) await page.evaluate((p) => window.__flyTwice.settle(p, 3), q); await page.evaluate((p) => window.__flyTwice.settle(p, 30), part.poses[0]);   // once through beforehand
    for (const [k, q] of part.poses.entries()) { const r = await page.evaluate((p, l) => window.__flyTwice.pose(p, l, false), q, !!part.late), n = String(k).padStart(5, '0'); fs.writeFileSync(path.join(dir, n + '.jpg'), Buffer.from(r.a, 'base64')); if (r.b) fs.writeFileSync(path.join(dir, n + '_off.jpg'), Buffer.from(r.b, 'base64')); if (r.black) faults.push(`${part.name} ${k}: a black picture, so nothing was compared`); delete r.a; delete r.b; delete r.black; mine.push({ part: part.name, k, ...r }); }
    ff(['-framerate', String(fps), '-i', path.join(dir, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(out, part.name + '.mp4')]);
    const seen = mine.filter((r) => r.by.seen), own = mine.filter((r) => r.own.seen), mean = (f) => (mine.reduce((s, r) => s + f(r), 0) / mine.length).toFixed(1), turns = mine.filter((r, i) => i && JSON.stringify(r.said) !== JSON.stringify(mine[i - 1].said)).length; rows.push(...mine);
    log(`${part.name}${part.late ? ' (LATE by a pose, planted)' : ''}: ${mine.length} poses in ${((Date.now() - t0) / 1000).toFixed(0)} s; what is told changed at ${turns}; draws ${mean((r) => r.draws)}, off ${mean((r) => r.off)}; the change shows in ${seen.length} (worst ${Math.max(0, ...seen.map((r) => r.by.seen))} points${seen.length ? ', at ' + seen.slice(0, 6).map((r) => r.k).join(' ') : ''}); unrest of its own in ${own.length} (worst ${Math.max(0, ...own.map((r) => r.own.seen))})`);
    fs.writeFileSync(path.join(out, 'twice.json'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
    if (part.late ? !seen.length : seen.length) faults.push(part.late ? `${part.name}: a late answer was planted and nothing showed` : `${part.name}: the change shows in ${seen.length} pictures`); }
  return faults;
}
module.exports = { changeOf, wayOf, apart, runTwice, SWITCH };
