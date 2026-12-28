'use strict';
/* car-paint-layout: HOW A CAR'S PAINT LIES ON IT, and DOES A DESIGN LAND WHERE IT WAS SEEN? Cars are read only; no game, no browser.
 *
 * table: a line a picture that could be the car's paint: its share with no layout, on both sides, how fine, and whether it takes a design.
 * readback: a design of four colours is held before the car from several spots, laid by the checkout's src/paint, and looked for by two others:
 *   the picture: the painted car drawn by kn5-view (its own reader, its own drawing) from the same eye. Every dot inside the design's frame has the
 *     colour held there, every dot outside it none. A dot that stays bare must be turned away, out of reach or no paint.
 *   the surface: every painted dot of the car's picture is taken back to each place on the car that wears it, and a ray from the eye must meet that
 *     place inside the design. One that does not is a fault, unless the maker laid that dot on the car twice: those are counted by themselves. */
const fs = require('fs'), path = require('path');
const { refuse } = require('../../lib/tree.js');
const V = require('../kn5-view/run.js');
const W = 1100, H = 700, FOV = 40, GREY = [170, 170, 170], KINDS = { red: [230, 20, 20], green: [20, 200, 20], blue: [30, 40, 230], yellow: [230, 210, 20] };
const sub = (a, b) => a.map((v, k) => v - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function carsIn(folder, only) {
  const root = path.resolve(folder); if (!fs.existsSync(root)) throw refuse('no such folder: ' + root); const like = new RegExp(only || '.');
  const biggest = (d) => fs.readdirSync(d).filter((f) => /\.kn5$/i.test(f) && !/collider/i.test(f)).map((f) => path.join(d, f)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
  const list = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && like.test(d.name)).map((d) => ({ name: d.name, file: biggest(path.join(root, d.name)) })).filter((c) => c.file);
  if (!list.length) throw refuse(`no car in ${root} is called like ${only || 'anything'}`); return list;
}
const sideOf = (b) => { if (!b || b.length < 24) return 0; const v = new DataView(b.buffer, b.byteOffset, b.byteLength); if (b[0] === 0x44 && b[1] === 0x44 && b[2] === 0x53) return v.getUint32(16, true); if (b[0] === 0x89 && b[1] === 0x50) return v.getUint32(16, false); return 0; };

// four colours, so a design that is turned, mirrored or shifted is another picture
function fourColours() { const w = 512, h = 256, rgba = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rgba.set([...(y < h / 2 ? (x < w / 2 ? KINDS.red : KINDS.green) : (x < w / 2 ? KINDS.blue : KINDS.yellow)), 255], 4 * (y * w + x)); return { width: w, height: h, rgba }; }
const colourAt = (u, v) => (v < 0.5 ? (u < 0.5 ? 'red' : 'green') : (u < 0.5 ? 'blue' : 'yellow'));
function kindOf(r, g, b) { const m = Math.max(r, g, b); if (m < 6) return 'dark'; if (m - Math.min(r, g, b) < 0.3 * m) return 'bare'; if (r > 0.6 * m && g > 0.6 * m) return 'yellow'; return m === r ? 'red' : m === g ? 'green' : 'blue'; }

function drawnFrom(model, only, stop) { const v = V.view(stop, W, H, FOV); for (const m of model.meshes) if (m.drawn && !only.clear.has(m.material) && V.seen(m, v, {})) V.draw(only.bytes, model, m, v, {}); return v; }
const plainPicture = (rgb) => ({ w: 1, h: 1, data: Uint8Array.from([...rgb, 255]), at: [0, 1, 2] });

const SPOTS = [['left', [-1, 0.18, 0.1]], ['right', [1, 0.18, 0.1]], ['front', [0.25, 0.55, 1]], ['rear', [-0.45, 0.6, -1]], ['above', [0.06, 1, 0.1]]];
function readBack({ P, K, name, bytes, size, w: dw, out, spots, say, mirror }) {
  const car = K.readCar(bytes), L = P.layoutOf(car, K); if (!L.takes) return { name, takes: false, why: [...new Set(L.pictures.filter((q) => q.area > 3 && q.paint).map((q) => q.why))].join(', ') || 'no picture with the paint\'s shader' };
  const own = new Map(car.textures.map((t) => [t.name, sideOf(t.bytes)])), t0 = Date.now(), maps = L.pictures.map((q, k) => (q.takes ? P.mapOf(L, k, size || P.sizeFor(own.get(q.name) || 0)) : null)), mapMs = Date.now() - t0;
  const model = V.readModel(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.length), name), only = { bytes: Buffer.from(bytes.buffer, bytes.byteOffset, bytes.length), clear: new Set(car.materials.map((m, i) => (m.alphaBlend ? i : -1))) };
  // the drawing wears the picture that takes the design, the detail one where that is the paint
  car.materials.forEach((m, i) => { const worn = K.shownPictures(m), one = worn.find((s) => s.slot === 'txDetail') || worn.find((s) => s.slot === 'txDiffuse'); model.materials[i].texture = one ? one.texture : null; });
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let t = 0; t < L.pic.length; t++) if (L.pic[t] >= 0 && L.pictures[L.pic[t]].takes) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) { const v = L.pos[3 * L.idx[3 * t + c] + k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }
  const mid = lo.map((v, k) => (v + hi[k]) / 2), long = Math.max(...hi.map((v, k) => v - lo[k])), design = P.designOf(fourColours()), dh = dw / 2, results = [];
  for (const [spot, way] of SPOTS) {
    if (spots.length ? !spots.includes(spot) : mirror && !['left', 'right'].includes(spot)) continue;   // on both sides: held before a side, looked for on the other
    const l = Math.hypot(...way), eye = mid.map((v, k) => v + way[k] / l * long * 1.25), v0 = V.view({ eye, look: mid }, W, H, FOV), view = { eye, right: v0.R, up: v0.U, forward: v0.F };
    const ray = (x, y) => v0.F.map((f, k) => f + (x - W / 2) / v0.s * v0.R[k] - (y - H / 2) / v0.s * v0.U[k]);
    // where one would point: the spot with the most paint round it
    let best = null; for (let y = 60; y < H - 60; y += 20) for (let x = 60; x < W - 60; x += 20) { const h = P.hitOf(L, eye, ray(x, y)); if (!h || !h.paint) continue; const px = dw * v0.s / h.far / 2; let n = 0; for (const [a, b] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5], [0, 0.5], [0, -0.5], [1, 0], [-1, 0], [0.5, 0], [-0.5, 0]]) { const q = P.hitOf(L, eye, ray(x + a * px, y + b * px)); if (q && q.paint && Math.abs(q.far - h.far) < 0.4) n -= dot(q.normal, view.forward); } if (!best || n > best.n) best = { n, x, y, h }; }
    if (!best) { results.push({ spot, none: true }); continue; }
    const at = P.place(L, view, best.h, { w: dw, h: dh }); let ms = Infinity, laid; for (let k = 0; k < 3; k++) { const t = process.hrtime.bigint(); laid = P.lay(L, maps, design, at, { mirror: !!mirror, reads: mirror === 'reads' }); ms = Math.min(ms, Number(process.hrtime.bigint() - t) / 1e6); }
    const worn = maps.map((m, k) => { if (!m) return null; const rgba = new Uint8ClampedArray(m.w * m.h * 4).fill(255); for (let i = 0; i < rgba.length; i += 4) { rgba[i] = GREY[0]; rgba[i + 1] = GREY[1]; rgba[i + 2] = GREY[2]; } P.over(rgba, m.w, m.h, laid.patches.filter((q) => q.picture === k)); return rgba; });
    if (mirror && laid.sides !== 2) throw new Error(`${name} ${spot}: it was laid on one side only`);
    const from = eye, there = P.mirrored({ ...at, side: Math.sign(at.at[0]) }, mirror === 'reads');
    for (const other of mirror ? [false, true] : [false]) {
    const turn = (v) => [-v[0], v[1], v[2]], eye = other ? turn(from) : from, look = other ? turn(mid) : mid, v0 = V.view({ eye, look }, W, H, FOV), px = other ? W - best.x : best.x, spotAt = other ? turn(best.h.at) : best.h.at, flip = other && there.flip;
    const ray = (x, y) => v0.F.map((f, k) => f + (x - W / 2) / v0.s * v0.R[k] - (y - H / 2) / v0.s * v0.U[k]);
    // 1, the picture: once painted, once with only the paint's own pictures in one colour, so it is known which dots are paint
    const dress = (use) => { for (const m of model.materials) if (m.texture) model.textures.set(m.texture, use(L.pictures.findIndex((q) => q.name.toLowerCase() === m.texture.toLowerCase()))); };
    dress((k) => (worn[k] ? { w: maps[k].w, h: maps[k].h, data: worn[k], at: [0, 1, 2] } : plainPicture([90, 90, 90]))); const seen = drawnFrom(model, only, { name: spot, eye, look });
    dress((k) => (worn[k] ? plainPicture([255, 0, 255]) : plainPicture([90, 90, 90]))); const paint = drawnFrom(model, only, { name: spot, eye, look });
    const D = dot(sub(spotAt, eye), v0.F), hw = dw * v0.s / D / 2, hh = dh * v0.s / D / 2, r = { spot: other ? spot + ', from the other side' : spot, right: 0, wrong: 0, outside: 0, bare: 0, excused: 0, twin: 0, rim: 0, off: [] };
    const twin = (x, y) => { const q = P.hitOf(L, eye, ray(x + 0.5, y + 0.5)), m = q && maps[q.picture]; if (!m) return false; const X = Math.floor((q.uv[0] - Math.floor(q.uv[0])) * m.w), Y = Math.floor((q.uv[1] - Math.floor(q.uv[1])) * m.h); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (m.dot[(Y + j) * m.w + X + i] === P.TWICE) return true; return false; };
    // a dot at the rim of what stands before something else, over 3 cm nearer or farther than the next one: the two drawings may each see the other thing
    const rim = (x, y) => { const far = 1 / paint.depth[y * W + x]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const d = paint.depth[(y + j) * W + x + i]; if (!d || Math.abs(1 / d - far) > 0.03) return true; } return false; };
    const fades = (x, y) => { const q = P.hitOf(L, eye, ray(x + 0.5, y + 0.5)); return !!q && -dot(q.normal, sub(q.at, eye)) / q.far < 0.25; };   // laid thin there, so its colour is mixed with the car's
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = y * W + x; if (!paint.depth[o]) continue; const isPaint = paint.rgb[3 * o] > 2 * paint.rgb[3 * o + 1] + 4, dx = x + 0.5 - px, dy = y + 0.5 - best.y, kind = kindOf(seen.rgb[3 * o], seen.rgb[3 * o + 1], seen.rgb[3 * o + 2]), painted = kind !== 'bare' && kind !== 'dark' && isPaint;
      if (Math.abs(dx) > hw + 1.5 || Math.abs(dy) > hh + 1.5) { if (painted) { if (twin(x, y)) r.twin++; else if (rim(x, y)) r.rim++; else { r.outside++; r.off.push([x, y]); } } continue; }
      if (Math.abs(dx) > hw - 1.5 || Math.abs(dy) > hh - 1.5 || Math.abs(dx) < 1.5 || Math.abs(dy) < 1.5 || !isPaint) continue;   // the frame's own line, and what is no paint
      if (painted) { if (kind === colourAt(0.5 + (flip ? -dx : dx) / hw / 2, 0.5 + dy / hh / 2)) r.right++; else if (twin(x, y)) r.twin++; else if (fades(x, y)) r.excused++; else if (rim(x, y)) r.rim++; else { r.wrong++; r.off.push([x, y]); } continue; }
      const q = P.hitOf(L, eye, ray(x + 0.5, y + 0.5)), c = q ? -dot(q.normal, sub(q.at, eye)) / q.far : 0; if (!q || !q.paint || c < 0.25 || Math.abs(dot(sub(q.at, spotAt), v0.F)) > at.reach - 0.01) r.excused++; else if (rim(x, y)) r.rim++; else { r.bare++; r.off.push([x, y]); }
    }
    // 2, the surface: each painted dot, taken back to every place that wears it
    const cover = maps.map((m, k) => { if (!m) return null; const a = new Uint8Array(m.w * m.h); for (const q of laid.patches) if (q.picture === k) for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (q.data[4 * (y * q.w + x) + 3] > 8) a[(q.y + y) * m.w + q.x + x] = 1; return a; });
    Object.assign(r, { dots: 0, twice: 0, far: 0, sideDots: 0 });
    for (let t = 0; t < L.pic.length; t++) { const k = L.pic[t], m = maps[k]; if (!m) continue; P.dotsOf(L, t, m.w, m.h, (o, s, q) => {
      if (!cover[k][o]) return; r.dots++; const p = [0, 1, 2].map((i) => { const a = L.pos[3 * L.idx[3 * t] + i]; return a + s * (L.pos[3 * L.idx[3 * t + 1] + i] - a) + q * (L.pos[3 * L.idx[3 * t + 2] + i] - a); });
      const second = mirror && p[0] * at.at[0] < 0, to = sub(p, second ? turn(from) : from), far = Math.hypot(...to), h = P.hitOf(L, second ? turn(from) : from, to), good = P.spotIn(second ? there : at, p) && h && Math.hypot(...sub(h.at, p)) < 0.03 + 0.02 * far * Math.sqrt(1 - Math.min(1, (dot(h.normal, to) / far) ** 2)) / Math.max(0.05, -dot(h.normal, to) / far) * 0.2;
      if (good) return; if (m.dot[o] === P.TWICE) r.twice++; else { r.far++; if (r.far < 4) r.off.push(p.map((c) => +c.toFixed(3))); } }); }
    r.ms = +ms.toFixed(1); r.area = +laid.area.toFixed(3); r.also = +laid.twice.toFixed(2); r.ok = r.right > 500 && r.wrong + r.outside <= 0.002 * r.right && r.bare <= 0.01 * r.right && r.rim <= 0.03 * r.right && r.far <= 0.002 * r.dots; r.off = r.off.slice(0, 8); results.push(r);
    if (out) { const V2 = V.view({ name: spot, eye, look }, W, H, FOV); V2.rgb.set(seen.rgb); for (let i = 0; i < seen.depth.length; i++) if (!seen.depth[i]) V2.rgb.set([150, 180, 205], 3 * i); fs.writeFileSync(path.join(out, `${say}_${spot}${other ? '_other' : ''}.png`), png(V2)); }
    }
  }
  return { name, takes: true, pictures: L.pictures.filter((q) => q.takes).map((q) => q.name), mapMs, triangles: L.pic.length, results };
}
const zlib = require('zlib');
function png({ w, h, rgb }) {
  const raw = Buffer.alloc(h * (3 * w + 1)); for (let y = 0; y < h; y++) raw.set(rgb.subarray(3 * w * y, 3 * w * (y + 1)), y * (3 * w + 1) + 1);
  const part = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', zlib.deflateSync(raw, { level: 4 })), part('IEND', Buffer.alloc(0))]);
}

function table({ P, K, name, bytes }) {
  const car = K.readCar(bytes), L = P.layoutOf(car, K), own = new Map(car.textures.map((t) => [t.name, sideOf(t.bytes)]));
  return { name, takes: L.takes, pictures: L.pictures.filter((q) => q.area > 3 && (q.paint || q.takes)).sort((a, b) => b.area - a.area).map((q) => { const size = own.get(q.name) || 0, full = P.sizeFor(size); return { name: q.name, slot: q.slot, own: size, painted: full, area: +q.area.toFixed(1), flat: +q.flat.toFixed(2), tiles: +q.tiles.toFixed(2), both: +q.both.toFixed(2), perMetre: q.flat < 1 ? Math.round(full * Math.sqrt(q.tiles / q.area)) : 0, takes: q.takes, why: q.why }; }) };
}

const workers = require('worker_threads'), os = require('os');
const load = (checkout) => { const from = (f) => { const p = path.join(checkout, f); if (!fs.existsSync(p)) throw refuse(`${checkout} has no ${f}`); return require(p); }; return { K: from('app/home/world/kn5car.js'), P: from('src/paint/index.js') }; };
function aCar(o) { const { K, P } = load(o.checkout), bytes = fs.readFileSync(o.file), all = { P, K, name: o.name, bytes }; return o.table ? table(all) : readBack({ ...all, size: o.size, w: o.wide, out: o.out, spots: o.spots, say: o.say, mirror: o.mirror }); }
if (!workers.isMainThread && workers.workerData && workers.workerData.paintLayout) { const { parentPort } = workers; parentPort.on('message', (o) => { try { parentPort.postMessage({ i: o.i, r: aCar(o) }); } catch (e) { parentPort.postMessage({ i: o.i, error: `${o.name}: ${e.message}` }); } }); }
/** each car a job, a few at a time, so eighteen take the time of the slowest few */
function together(jobs) {
  const got = [], next = jobs.slice(), n = Math.min(jobs.length, 6, Math.max(1, Math.floor(os.cpus().length / 3)));
  return Promise.all(Array.from({ length: n }, () => new Promise((done, fail) => { const w = new workers.Worker(__filename, { workerData: { paintLayout: true } }), give = () => { const j = next.shift(); if (j) w.postMessage(j); else w.terminate().then(() => done()); };
    w.on('message', (m) => { if (m.error) { w.terminate(); fail(new Error(m.error)); return; } got[m.i] = m.r; give(); }); w.on('error', fail); give(); }))).then(() => got);
}

async function run({ inputs, out, log }) {
  const checkout = path.resolve(inputs.checkout); load(checkout); try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* it runs at the usual one */ }
  const dw = Number(inputs.wide), size = Number(inputs.size); if (!(dw >= 0.05 && dw <= 4)) throw refuse('wide: 0.05 to 4 metres'); if (!(size >= 0 && size <= 8192)) throw refuse('size: 0 for the car\'s own, or dots up to 8192');
  const spots = String(inputs.spots || '').split(',').filter(Boolean); for (const s of spots) if (!SPOTS.some(([n]) => n === s)) throw refuse(`no spot ${s}: ${SPOTS.map(([n]) => n).join(', ')}`);
  const cars = carsIn(inputs.cars, inputs.only), isTable = inputs.do === 'table'; let bad = 0; fs.mkdirSync(out, { recursive: true });
  const all = await together(cars.map((c, i) => ({ ...c, i, checkout, table: isTable, size, wide: dw, out: inputs.pictures === 'yes' ? out : null, spots, say: `car${i + 1}`, mirror: inputs.mirror === 'no' ? '' : inputs.mirror })));
  for (const [i, c] of cars.entries()) {
    if (isTable) { const t = all[i]; log(`${c.name}: ${t.takes ? 'takes a design' : 'colour and finish only'}`); for (const q of t.pictures) log(`   ${q.name} (${q.slot.slice(2)}) ${q.own} dots, painted at ${q.painted}, ${q.area} m2, no layout ${q.flat}, both sides ${q.both}, laid over ${q.tiles}, ${q.perMetre} dots a metre${q.takes ? '' : ': ' + q.why}`); continue; }
    const r = all[i];
    if (!r.takes) { log(`${c.name}: takes no design (${r.why})`); continue; }
    for (const q of r.results) { if (q.none) { log(`${c.name} ${q.spot}: no paint is seen from there`); continue; } if (!q.ok) bad++; log(`${q.ok ? 'good' : 'BAD '} car${i + 1} ${c.name} ${q.spot}: right ${q.right}, wrong ${q.wrong}, outside ${q.outside}, bare ${q.bare} (${q.excused} turned away), on a twin ${q.twin}, at a rim ${q.rim}; of ${q.dots} dots elsewhere ${q.far}, on the maker's twin ${q.twice}; ${q.area} m2 in ${q.ms} ms${q.ok ? '' : ' at ' + JSON.stringify(q.off)}`); }
  }
  fs.writeFileSync(path.join(out, 'car-paint-layout.json'), JSON.stringify(all, null, 1)); return bad ? 1 : 0;
}
module.exports = { run, readBack, table, kindOf, colourAt, leftIn: () => [] };
