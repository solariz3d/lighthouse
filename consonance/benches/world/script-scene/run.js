'use strict';
/* script-scene: A TRACK'S SCRIPT THAT LOADS, MOVES OR MAKES THINGS IN THE SCENE, PLAYED WITHOUT THE GAME over the real files, and what stands at the end written as a kn5: kn5-view draws it. The game's part is scene.lua,
 * after the patch's own reference; a call it does not know stops the script and is named. Lua itself is wasmoon, found in the scratch folder as for track-script. Cars and tracks are only read. */
const fs = require('fs'), path = require('path');
const T = require('../../lib/tree.js'), S = require('../../../tools/scratch.js');

/** a kn5 with its tree: { nodes: [{ depth, name, kind, m, clear, paint, mesh }] }, a mesh's points as 32 bytes each (place, normal, uv) */
function readTree(b, file) {
  if (b.toString('latin1', 0, 6) !== 'sc6969') throw T.refuse(`${file}: not a kn5`); let o = 6; const i32 = () => { o += 4; return b.readInt32LE(o - 4); }, str = () => { const n = i32(); o += n; return b.toString('utf8', o - n, o); }; if (i32() > 5) i32();
  for (let k = i32(); k > 0; k--) { i32(); str(); const n = i32(); o += n; } const paints = []; for (let k = i32(); k > 0; k--) { paints.push(str()); str(); o += 6; for (let p = i32(); p > 0; p--) { str(); o += 40; } for (let s = i32(); s > 0; s--) { str(); i32(); str(); } }
  const nodes = [], node = (depth) => { const kind = i32(), name = str(), kids = i32(); o += 1; const at = { depth, name, kind, m: null, clear: false, paint: '', mesh: null };
    if (kind === 1) { at.m = Array.from({ length: 16 }, (_, k) => b.readFloatLE(o + 4 * k)); o += 64; }
    else if (kind === 2 || kind === 3) { at.clear = b[o + 2] === 1; o += 3; if (kind === 3) for (let k = i32(); k > 0; k--) { str(); o += 64; } const wide = kind === 3 ? 76 : 44, n = i32(), points = Buffer.alloc(32 * n); for (let i = 0; i < n; i++) b.copy(points, 32 * i, o + wide * i, o + wide * i + 32); o += wide * n; const ni = i32(), corners = Buffer.from(b.subarray(o, o + 2 * ni)); o += 2 * ni; at.paint = paints[i32()] || ''; o += 4; const lodIn = b.readFloatLE(o), lodOut = b.readFloatLE(o + 4); o += 8; let seen = true; if (kind === 2) { o += 16; seen = b[o++] === 1; } at.mesh = { points, corners, lodIn, lodOut, seen }; }
    else throw T.refuse(`${file}: a node of kind ${kind} is not known here`); nodes.push(at); for (let k = 0; k < kids; k++) node(depth + 1); };
  node(0); return nodes;
}
const ballOf = (p) => { const lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0], n = p.length / 32; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = p.readFloatLE(32 * i + 4 * k); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } const c = lo.map((v, k) => (v + hi[k]) / 2); let r = 0; for (let i = 0; i < n; i++) r = Math.max(r, Math.hypot(...c.map((v, k) => p.readFloatLE(32 * i + 4 * k) - v))); return { c, r, lo, hi }; };

/** the meshes as one kn5, each wearing one colour. things: [{ name, points, corners, m, colour }] */
function writeScene(things) {
  const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; }, f32 = (...l) => { const b = Buffer.alloc(4 * l.length); l.forEach((v, k) => b.writeFloatLE(v, 4 * k)); return b; }, str = (s) => { const b = Buffer.from(s); return Buffer.concat([i32(b.length), b]); }, colours = [...new Set(things.map((t) => t.colour.join()))], srgb = (v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2));
  const dds = (c) => { const b = Buffer.alloc(132); b.write('DDS '); b.writeUInt32LE(124, 4); b.writeUInt32LE(1, 12); b.writeUInt32LE(1, 16); b.writeUInt32LE(32, 76); b.writeUInt32LE(0x41, 80); b.writeUInt32LE(32, 88); [0xff, 0xff00, 0xff0000, 0xff000000].forEach((v, k) => b.writeUInt32LE(v, 92 + 4 * k)); b.set([...c.split(',').map((v) => srgb(+v)), 255], 128); return b; };
  const out = [Buffer.from('sc6969'), i32(5), i32(colours.length), ...colours.flatMap((c, i) => [i32(1), str(`c${i}.dds`), i32(132), dds(c)]), i32(colours.length), ...colours.flatMap((_, i) => [str(`c${i}`), str('ksPerPixel'), Buffer.alloc(6), i32(0), i32(1), str('txDiffuse'), i32(0), str(`c${i}.dds`)]), i32(1), str('scene'), i32(things.length), Buffer.from([1]), f32(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)];
  for (const t of things) { const { m } = t, n = t.points.length / 32, v = Buffer.alloc(44 * n), put = (x, y, z, w) => [0, 1, 2].map((k) => x * m[k] + y * m[4 + k] + z * m[8 + k] + w * m[12 + k]), world = Buffer.alloc(32 * n); for (let i = 0; i < n; i++) { const f = (k) => t.points.readFloatLE(32 * i + 4 * k), p = put(f(0), f(1), f(2), 1), q = put(f(3), f(4), f(5), 0), l = Math.hypot(...q) || 1; [...p, ...q.map((x) => x / l), f(6), f(7)].forEach((x, k) => { v.writeFloatLE(x, 44 * i + 4 * k); world.writeFloatLE(x, 32 * i + 4 * k); }); } const { c, r } = ballOf(world);
    out.push(i32(2), str(t.name), i32(0), Buffer.from([1, 1, 1, 0]), i32(n), v, i32(t.corners.length / 2), t.corners, i32(colours.indexOf(t.colour.join())), i32(0), f32(0, 0, ...c, r), Buffer.from([1])); }
  return Buffer.concat(out);
}

/** where a ray first meets a mesh, in the measure of the ray, -1 if it does not. m: the way to the world */
function meets(mesh, m, o, d) {
  const w = mesh.world && mesh.at === m ? mesh.world : (() => { const q = m.split(' ').map(Number), n = mesh.points.length / 32, P = new Float32Array(3 * n), all = Buffer.alloc(32 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { let s = q[12 + k]; for (let c = 0; c < 3; c++) s += mesh.points.readFloatLE(32 * i + 4 * c) * q[4 * c + k]; P[3 * i + k] = s; all.writeFloatLE(s, 32 * i + 4 * k); } mesh.at = m; const b = ballOf(all); return (mesh.world = { P, ...b }); })();
  const e = w.c.map((v, k) => v - o[k]), along = e[0] * d[0] + e[1] * d[1] + e[2] * d[2]; if (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 - along ** 2 > (w.r * 1.001 + 1e-4) ** 2) return -1;
  const { P } = w, I = mesh.corners; let best = -1; for (let t = 0; t < I.length; t += 6) { const a = 3 * I.readUInt16LE(t), b = 3 * I.readUInt16LE(t + 2), c = 3 * I.readUInt16LE(t + 4), ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, det = ux * hx + uy * hy + uz * hz; if (Math.abs(det) < 1e-12) continue;
    const sx = o[0] - P[a], sy = o[1] - P[a + 1], sz = o[2] - P[a + 2], u = (sx * hx + sy * hy + sz * hz) / det; if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, f = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (f < 0 || u + f > 1) continue; const l = (vx * qx + vy * qy + vz * qz) / det; if (l > 0 && (best < 0 || l < best)) best = l; }
  return best;
}
function lua() { const root = S.scratchRoot(), at = process.env.CONSONANCE_WASMOON ? [process.env.CONSONANCE_WASMOON] : fs.existsSync(root) ? fs.readdirSync(root).map((d) => path.join(root, d, 'node_modules', 'wasmoon')) : [], hit = at.find((p) => fs.existsSync(path.join(p, 'package.json'))); if (!hit) throw T.refuse('wasmoon (Lua, MIT) was not found under ' + root); return require(hit); }

/** play a script. scene: kn5 files that stand already; game: the folder with content/cars; eyes: [x, y, z]; -> { log, stopped, scene: [{ name, made, bare, colour, m, points, corners }] } */
async function play({ script, scene, game, eye, frames, fps = 60 }) {
  const L = await new (lua().LuaFactory)().createEngine(), meshes = [], trees = new Map(), log = [], G = L.global, from = path.dirname(path.resolve(script)); let stopped = null;
  const full = (p) => (path.isAbsolute(p) ? p : fs.existsSync(path.join(from, p)) ? path.join(from, p) : path.join(game, p)), glob = (f) => new RegExp('^' + f.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i'), bin = (s) => Buffer.from(s, 'latin1');
  // bytes go over as hex: a string of the engine's is text
  G.set('TOLD', (t) => { log.push(t); }); G.set('SCAN', (d, f) => (fs.existsSync(full(d)) ? fs.readdirSync(full(d)).filter((n) => glob(f).test(n)).join('\n') : '')); G.set('EXISTS', (d, dir) => fs.existsSync(full(d)) && fs.statSync(full(d)).isDirectory() === !!dir); G.set('SIZE', (f) => fs.statSync(full(f)).size); G.set('FOLDER', (k) => (k === 'script' ? from : k === 'ContentCars' ? path.join(game, 'content/cars') : game));
  G.set('OPEN', (f) => { const p = full(f); if (!trees.has(p)) trees.set(p, readTree(fs.readFileSync(p), path.basename(p))); return trees.get(p).filter((n) => n.kind === 1 || n.mesh.seen).map((n) => { if (n.kind === 1) return `${n.depth} node 0 0 \t${n.m.join(' ')}\t${n.name}`; const id = meshes.push({ ...n.mesh }) - 1; return `${n.depth} mesh ${id} ${n.clear ? 1 : 0} ${n.paint}\t\t${n.name}`; }).join('\n'); });
  G.set('HEXP', (id) => meshes[id].points.toString('hex')); G.set('HEXI', (id) => meshes[id].corners.toString('hex')); G.set('KEEPH', (name, p, i) => meshes.push({ points: Buffer.from(p, 'hex'), corners: Buffer.from(i, 'hex'), lodIn: 0, lodOut: 0 }) - 1); void bin;
  G.set('BALL', (id) => { const b = ballOf(meshes[id].points); return [...b.c, b.r].join(' '); }); G.set('BOX', (id, m) => { const q = m.split(' ').map(Number), p = meshes[id].points, w = Buffer.alloc(p.length); for (let i = 0; i < p.length; i += 32) for (let k = 0; k < 3; k++) { let s = q[12 + k]; for (let c = 0; c < 3; c++) s += p.readFloatLE(i + 4 * c) * q[4 * c + k]; w.writeFloatLE(s, i + 4 * k); } const b = ballOf(w); return [...b.lo, ...b.hi].join(' '); });
  G.set('RAY', (id, m, ox, oy, oz, dx, dy, dz) => meets(meshes[id], m, [ox, oy, oz], [dx, dy, dz]));
  try {
    await L.doString(`local function un(s) return (s:gsub('..', function(x) return string.char(tonumber(x, 16)) end)) end local function hex(s) return (s:gsub('.', function(c) return string.format('%02x', c:byte()) end)) end POINTS = function(id) return un(HEXP(id)) end CORNERS = function(id) return un(HEXI(id)) end KEEP = function(n, p, i) return KEEPH(n, hex(p), hex(i)) end`);
    await L.doString(fs.readFileSync(path.join(__dirname, 'scene.lua'), 'utf8')); G.get('READY')(scene.map((f) => path.resolve(f)).join('\n'));
    try { await L.doString(fs.readFileSync(script, 'utf8')); const step = G.get('STEP'); for (let i = 0; i < frames; i++) step(1 / fps, ...eye); } catch (e) { stopped = (e && e.message) || String(e); }
    const out = String(G.get('SCENE')()).split('\n').filter(Boolean).map((l) => { const [id, how, colour, m, name] = l.split('\t'), q = meshes[+id]; return { name, made: how === 'made', bare: colour === 'bare', colour: /^[-\d.e]+,/.test(colour) ? colour.split(',').map(Number) : null, m: m.split(' ').map(Number), points: q.points, corners: q.corners, lodIn: q.lodIn, lodOut: q.lodOut }; });
    return { log, stopped, scene: out };
  } finally { L.global.close(); }
}
const pointsOf = (t) => { const n = t.points.length / 32, P = new Float64Array(3 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { let s = t.m[12 + k]; for (let c = 0; c < 3; c++) s += t.points.readFloatLE(32 * i + 4 * c) * t.m[4 * c + k]; P[3 * i + k] = s; } return P; };

async function run({ inputs, out, log }) {
  const need = (p, what) => { const q = path.resolve(p); if (!fs.existsSync(q)) throw T.refuse(`${what}: ${q} is not there`); return q; }, script = need(inputs.script, 'script'), scene = String(inputs.scene).split(',').filter(Boolean).map((f) => need(f.trim(), 'scene')), eye = String(inputs.eye).split(',').map(Number), frames = Number(inputs.frames); if (eye.length !== 3 || !eye.every(Number.isFinite)) throw T.refuse('eye is x,y,z'); if (!(frames >= 1 && frames <= 100000)) throw T.refuse('frames is a number from 1 to 100000');
  const r = await play({ script, scene, game: inputs.game ? need(inputs.game, 'game') : '.', eye, frames }); fs.mkdirSync(out, { recursive: true });
  for (const l of r.log) log('the script says: ' + l); if (r.stopped) log('STOPPED: ' + r.stopped); const bare = r.scene.filter((t) => t.bare); if (bare.length) log(`${bare.length} made meshes wear no paint: in the game they are black`);
  const only = inputs.only ? new RegExp(inputs.only) : null, kept = r.scene.filter((t) => (!only || only.test(t.name)) && (t.made || !t.lodOut || t.lodIn === 0)); if (kept.length) fs.writeFileSync(path.join(out, 'scene.kn5'), writeScene(kept.map((t) => ({ ...t, colour: t.colour || [0.35, 0.34, 0.33] }))));
  log(`after ${frames} frames ${r.scene.length} meshes are shown, ${r.scene.filter((t) => t.made).length} of them made by the script; ${kept.length} are in ${path.join(out, 'scene.kn5')}`); return r.stopped || bare.length ? 1 : 0;
}
module.exports = { run, play, readTree, writeScene, pointsOf, meets, leftIn: () => [] };
