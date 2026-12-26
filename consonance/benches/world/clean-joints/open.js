'use strict';
/* open.js: a thing to be looked at, as triangles in metres, and the ground under it where it has one. In node: no browser and no graphics card.
 *
 *   openThing({ thing, checkout, ground, bays }) -> { title, pieces: [{ name, group, pos, ix, by }], apart, ground: (x, z) => height, or null }
 *     thing    a model file (.glb): its own objects, each a group of its own, by the names their maker gave them
 *              areas/<name>: a place as its own builder makes it, seen from near. The name is the place's, or its folder's where that holds several (then all of them)
 *              areas/stops: the stops along the road; hub: the hub itself, for `bays` cars; bays: two of its bays; road-bridges: every plain bridge of the roads; roadside: all that is laid beside the roads (only: of these roads, or 2/8, the second of eight shares)
 *              models: every model file the places are dressed with, each model by itself (only: of these files) */
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { pathToFileURL } = require('url');

const refuse = (m) => new Error('refused: ' + m);
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[4 * c + r] += a[4 * k + r] * b[4 * c + k]; return o; };
const put = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
const ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function ownMatrix(n) {
  if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], [p, q, r] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, p, q, r, 1];
}
const KIND = { 5120: ['getInt8', 1, 127], 5121: ['getUint8', 1, 255], 5122: ['getInt16', 2, 32767], 5123: ['getUint16', 2, 65535], 5125: ['getUint32', 4, 4294967295], 5126: ['getFloat32', 4, 1] };

function readGlb(file) {
  const b = fs.readFileSync(file); if (b.length < 20 || b.toString('latin1', 0, 4) !== 'glTF' || b.readUInt32LE(4) !== 2) throw refuse(file + ' is not a .glb of version 2');
  let at = 12, json = null, bin = null; while (at + 8 <= b.length) { const n = b.readUInt32LE(at), type = b.readUInt32LE(at + 4), d = b.subarray(at + 8, at + 8 + n); if (d.length < n) throw refuse(file + ' is cut short'); if (type === 0x4E4F534A) json = JSON.parse(d.toString('utf8')); else if (type === 0x004E4942) bin = d; at += 8 + n; }
  if (!json) throw refuse(file + ' has no description in it'); const squeezed = (json.extensionsRequired || []).filter((e) => /draco|meshopt/i.test(e)); if (squeezed.length) throw refuse(file + ' is packed with ' + squeezed.join(', ') + '; export it without that for this bench');
  const view = bin && new DataView(bin.buffer, bin.byteOffset, bin.length);
  const read = (i, wide) => { const a = json.accessors[i]; if (a.sparse || a.bufferView === undefined) throw refuse(file + ' keeps its points in a form this bench does not read (sparse)'); const v = json.bufferViews[a.bufferView], [get, size, full] = KIND[a.componentType], step = v.byteStride || size * wide, o = (v.byteOffset || 0) + (a.byteOffset || 0), out = new Float64Array(a.count * wide);
    for (let k = 0; k < a.count; k++) for (let j = 0; j < wide; j++) { const x = view[get](o + k * step + j * size, true); out[k * wide + j] = a.normalized ? Math.max(-1, x / full) : x; } return out; };
  const pieces = []; const walk = (i, up, top) => {
    const n = json.nodes[i], m = mul(up, ownMatrix(n)); if (n.mesh !== undefined) json.meshes[n.mesh].primitives.forEach((q) => {
      if (q.mode !== undefined && q.mode !== 4) return; const p = read(q.attributes.POSITION, 3), pos = new Float64Array(p.length); for (let k = 0; k < p.length; k += 3) pos.set(put(m, p[k], p[k + 1], p[k + 2]), k);
      pieces.push({ name: n.name || json.meshes[n.mesh].name || 'object ' + i, group: 'object ' + i, set: json.nodes[top].name || 'object ' + top, pos, ix: q.indices === undefined ? Array.from({ length: p.length / 3 }, (_, k) => k) : read(q.indices, 1) }); });
    for (const c of n.children || []) walk(c, m, top); };
  const scene = json.scenes && json.scenes[json.scene || 0]; for (const i of scene ? scene.nodes || [] : json.nodes.map((_, k) => k)) walk(i, ONE, i);
  return pieces;
}

// ---- what a checkout builds ----
/** place name -> its folder, as the hub's own list of places has it */
function foldersOf(root) {
  const f = path.join(root, 'app', 'home', 'world', 'areas', 'index.js'), s = fs.readFileSync(f, 'utf8'), out = new Map();
  for (const m of s.matchAll(/(\w+): \(\) => import\('\.\/(\w+)\/index\.js'\)/g)) out.set(m[1], m[2]);
  for (const m of s.matchAll(/\[((?:'\w+',? ?)+)\]\.map\(\(n\) => \[n, \(\) => import\('\.\/(\w+)\/index\.js'\)/g)) for (const n of m[1].match(/\w+/g)) out.set(n, m[2]);
  if (!out.size) throw refuse('no place could be read from the list of places in ' + root); return out;
}
/** the checkout's own opener of its places; it looks for a place in a folder of the same name, so it is told the folder */
function solidsOf(root, folders, more = null) {
  const file = path.join(root, 'app', 'test', 'world-solids.test.js'); if (!fs.existsSync(file)) throw refuse(root + ' has no opener of its places for node (world-solids)');
  const was = fs.readFileSync(file, 'utf8'), ask = '`../home/world/areas/${name}/index.js`'; if (!was.includes(ask)) throw refuse('the opener of places in ' + root + ' has changed its form: ' + ask + ' is not in it');
  const plan = 'PLAN.AREAS[name] || PLAN.BESIDE[name]', load = '(await import(' + ask + '))'; for (const t of [plan, load]) if (was.split(t).length !== 2) throw refuse('the opener of places in ' + root + ' has changed its form: ' + t + ' is not in it once');
  globalThis.__cleanJoints = more || { plan: {}, modules: {} };
  const m = new Module(file, null); m.filename = file; m.paths = Module._nodeModulePaths(path.dirname(file));
  m._compile(was.replace(plan, () => plan + ' || globalThis.__cleanJoints.plan[name]').replace(load, () => '(await (globalThis.__cleanJoints.modules[name] ? globalThis.__cleanJoints.modules[name]() : import(' + ask.replace('${name}', () => '${(' + JSON.stringify(Object.fromEntries(folders)) + ')[name] || name}') + ')))'), file); return m.exports.openSolids;
}
/** Who draws: the first two places in the code that are not the shared mesher, the kit or three itself, as 'file:line function' under the world folder. */
const kept = new Map();
function site() {
  const was = Error.stackTraceLimit; Error.stackTraceLimit = 12; const s = new Error().stack; Error.stackTraceLimit = was; if (kept.has(s)) return kept.get(s);
  const out = []; for (const l of s.split('\n').slice(1)) { const m = /home\/world\/(.+?\.js):(\d+)/.exec(l.replace(/\\/g, '/')); if (!m || /^(kit\/|areas\/aqueduct\/mesh\.js)/.test(m[1])) continue; const fn = /at (?:async )?(?:new )?([\w.$]+) \(/.exec(l), t = m[1] + ':' + m[2] + (fn && !/^(Object|Array|Map|Set)\./.test(fn[1]) ? ' ' + fn[1].replace(/^Module\./, '') : ''); if (!out.length || out[0].split(':')[0] !== m[1]) out.push(t); if (out.length === 2) break; }
  const r = out.join(' for '); kept.set(s, r); return r;
}
/** From here on every shape the checkout makes keeps who drew it: each face of the shared mesher, and every other shape as a whole. */
async function signed(url) {
  const { Mesher } = await import(url('home', 'world', 'areas', 'aqueduct', 'mesh.js')), THREE = await import(url('vendor', 'three', 'build', 'three.webgpu.js')), M = Mesher.prototype; let deep = 0;
  for (const k of ['quad', 'sheet', 'box', 'sweep']) { const was = M[k]; M[k] = function (name, ...a) { if (deep++) { try { return was.call(this, name, ...a); } finally { deep--; } } try { const r = was.call(this, name, ...a), s = this.sets.get(name); if (s) { const n = s.p.length / 3, by = s.by || (s.by = []); if (!by.length || by[by.length - 1][0] < n) by.push([n, site()]); } return r; } finally { deep--; } }; }
  const part = M.part; M.part = function (...a) { const r = part.apply(this, a); for (const q of r.prims) { const s = this.sets.get(q.surface); if (s && s.by) q.geometry.userData.by = s.by; } return r; };
  const G = THREE.BufferGeometry.prototype, set = G.setAttribute; G.setAttribute = function (name, v) { if (name === 'position' && !this.userData.by) { const s = site(); if (s) this.userData.by = s; } return set.call(this, name, v); };
}
/** model name -> [{ file, faces: { surface: triangles } }] under assets, for what the kit loads. Several files may hold a model of one name: the triangles of a surface tell which it is */
function modelsOf(root) {
  const dir = path.join(root, 'app', 'home', 'world', 'assets'), out = new Map(); if (!fs.existsSync(dir)) return out;
  const go = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) go(f); else if (/\.glb$/i.test(e.name)) { const b = fs.readFileSync(f), j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))); const file = 'assets/' + path.relative(dir, f).replace(/\\/g, '/'); for (const n of (j.scenes[j.scene || 0] || {}).nodes || []) { const faces = {}, go2 = (i) => { const q = j.nodes[i]; for (const p of q.mesh === undefined ? [] : j.meshes[q.mesh].primitives) { const s = String(((j.materials || [])[p.material] || {}).name || '').split('.')[0]; faces[s] = (faces[s] || 0) + j.accessors[p.indices === undefined ? p.attributes.POSITION : p.indices].count / 3; } (q.children || []).forEach(go2); }; go2(n); const name = j.nodes[n].name; if (!out.has(name)) out.set(name, []); out.get(name).push({ file, faces }); } } } };
  go(dir); return out;
}
const flat = (list, group, models = new Map()) => list.map((q) => {
  const name = String(q.what).replace(/^[^:]*: /, ''), g = q.g, p = g.attributes.position, m = q.m.elements, pos = new Float64Array(p.count * 3); for (let i = 0; i < p.count; i++) pos.set(put(m, p.getX(i), p.getY(i), p.getZ(i)), 3 * i);
  const model = name.replace(/-[^-]*$/, ''), surface = name.slice(model.length + 1), count = (g.index ? g.index.count : g.attributes.position.count) / 3, held = (models.get(model) || []).filter((c) => c.faces[surface] === count), file = held.length ? held[0].file : undefined; return { name, group, pos, m, like: g.uuid, where: group || 'hub', model: file ? file + ' ' + model : undefined, set: file ? model + '@' + Array.from(m, (v) => v.toFixed(3)).join() : '', by: file || g.userData.by || 'areas/' + group, ix: g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i) }; });

/** the page's Worker, for a place that does its sums beside the page: the same calls, on a thread of node's */
function pageWorker() {
  const { Worker: Thread } = require('worker_threads'), START = "const { parentPort: p, workerData: d } = require('worker_threads'), fs = require('fs'), { fileURLToPath } = require('url'), real = globalThis.fetch; globalThis.self = globalThis; globalThis.postMessage = (m, t) => p.postMessage(m, t); globalThis.fetch = async (u, o) => { const s = String(u); if (!s.startsWith('file:')) return real(u, o); const f = fileURLToPath(s); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response(null, { status: 404 }); }; const early = []; let open = false; const give = (m) => { if (globalThis.onmessage) globalThis.onmessage({ data: m }); }; p.on('message', (m) => (open ? give(m) : early.push(m))); import(d).then(() => { open = true; early.forEach(give); }, (e) => { throw e; });";
  return class { constructor(url) { this.t = new Thread(START, { eval: true, workerData: String(url) }); this.t.on('message', (data) => this.onmessage && this.onmessage({ data })); this.t.on('error', (e) => { if (!this.onerror) throw e; this.onerror({ message: e.message, preventDefault() {} }); }); } postMessage(m, t) { this.t.postMessage(m, t); } terminate() { this.t.terminate(); } };
}

/** a roadside model at one of its places: turned, stretched in height and put down */
function stood({ position: q, index }, c) {
  const cos = Math.cos(c.yaw), sin = Math.sin(c.yaw), P = new Float64Array(q.length); for (let i = 0; i < q.length; i += 3) P.set([c.x + q[i] * cos + q[i + 2] * sin, c.y + q[i + 1] * (c.tall === undefined ? 1 : c.tall), c.z - q[i] * sin + q[i + 2] * cos], i);
  return { position: P, index };
}
/** The hub's bays as hub/bays.js dresses them: two slots of the ring, with stand-ins for what the hub hands it (its materials, the ring's own lights). */
async function baysOf(THREE, url) {
  const TSL = await import(url('vendor', 'three', 'build', 'three.tsl.js')), L = await import(url('home', 'world', 'ringlayout.js')), { hubSizes } = await import(url('home', 'world', 'hub', 'sizes.js')), { dressBays } = await import(url('home', 'world', 'hub', 'bays.js')), { vec3, float } = TSL;
  const S = hubSizes(14), scene = new THREE.Scene(), room = new THREE.Group(), std = () => new THREE.MeshStandardNodeMaterial(), slots = [0, 1].map((i) => {
    const sg = new THREE.Group(), f = L.frameAt(L.slotPhi(i, 14), 14, S.rr), mats = Object.fromEntries(['bar', 'blade', 'ring', 'rim'].map((k) => [k, std()])), old = new THREE.Group(), deck = new THREE.Mesh(new THREE.CylinderGeometry(L.R, L.R, L.H, 96).translate(0, L.H / 2, 0), std()); deck.name = 'turntable'; old.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mats.bar)); sg.position.set(f.x, 0, f.z); sg.rotation.y = f.rotY; sg.add(old, deck); scene.add(sg); return { i, sg, mats, deck, reach: [] }; });
  const shell = new THREE.MeshPhysicalMaterial({ metalness: 0.6, roughness: 0.45 }), light = new THREE.RectAreaLight(); light.userData.kind = 'bar'; const shellMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), shell); scene.add(shellMesh, light);
  const some = () => vec3(1, 1, 1), mats = { concrete: some, steelMat: std, basic: () => new THREE.MeshBasicNodeMaterial(), sun: { haze: (c) => vec3(c), lightOf: (a) => vec3(a), ringLit: (a) => vec3(a), uAmb: float(1) } }; dressBays({ scene, slots, meshReach() {} }, S, mats, room, { lit: () => 0 }); scene.add(room); scene.updateMatrixWorld(true);
  const out = [], walk = (o) => { if (o.visible === false) return; if (o.isMesh) out.push({ g: o.geometry, m: o.matrixWorld.clone(), what: 'bay: ' + (o.name || (o.parent === room ? 'the frames and the night ring' : 'bay fitting')) }); o.children.forEach(walk); }; walk(scene); return out;
}
async function openThing({ thing, checkout, ground, bays = 14, only = [] }) {
  if (/\.glb$/i.test(thing)) {
    if (!fs.existsSync(thing)) throw refuse('there is no file ' + thing); let land = null;
    if (ground !== undefined && ground !== '' && Number.isFinite(Number(ground))) land = () => Number(ground); else if (ground) { const m = await import(pathToFileURL(path.resolve(ground)).href); if (typeof m.at !== 'function') throw refuse('the ground must export at(x, z), a height'); land = m.at; }
    return { title: path.basename(thing), pieces: readGlb(thing), ground: land };
  }
  if (!checkout || !fs.existsSync(path.join(checkout, 'app'))) throw refuse('a place built by code needs --checkout, a folder of the builder that is there'); if (ground) throw refuse('ground is for a model; a place stands on its checkout\'s own land');
  const root = path.resolve(checkout), url = (...p) => pathToFileURL(path.join(root, 'app', ...p)).href;
  if (thing === 'roadside') {
    const N = await import(url('home', 'world', 'outside', 'network.js')), L = await import(url('home', 'world', 'roadside', 'lay.js')), J = await import(url('home', 'world', 'hub', 'roads_joins.js')), P = await import(url('home', 'world', 'roadside', 'place.js')), land = require(path.join(root, 'app', 'test', 'landfile.js')).openedLand();
    const Lamps = await import(url('home', 'world', 'roadside', 'lamps.js')), M = {}; for (const f of ['rail', 'kerb', 'gutter', 'wall', 'net', 'bridge', 'signs', 'broken']) M[f] = await import(url('home', 'world', 'roadside', f + '.js')); const roads = [...N.ROADS, ...J.JOINS], pieces = [], end = (it) => { let s; do s = it.next(); while (!s.done); return s.value; }, near = (e) => (e.level ? e.level !== "far" : e.seen ? e.seen[0] === 0 : true);
    const share = only.length === 1 && /^(\d+)\/(\d+)$/.exec(only[0]), mine = share ? roads.filter((_, i) => i % share[2] === share[1] - 1) : only.length ? roads.filter((r) => only.some((w) => r.name.toLowerCase().includes(w.toLowerCase()))) : roads; if (!mine.length) throw refuse('no road is called that; there are: ' + roads.map((r) => r.name).join('; '));
    for (const road of mine) { const line = L.layLine(road, { land, roads, bridges: N.BRIDGES, river: N.RIVER }), spots = P.places(line), tools = { land, river: N.RIVER, plans: new Map(), rock: end(M.wall.rock(line, spots)) };
      for (const [f, m] of Object.entries(M)) { const made = end(m.making(line, spots, tools)), by = 'roadside/' + f + '.js', add = (e, s, k) => { if (s && s.position) pieces.push({ name: e.mat === 'land' ? 'land' : f + ' ' + (e.part || e.name || e.mat || ''), where: road.name, group: road.name + f + k, pos: s.position, ix: s.index, by }); };
        made.strips.forEach((e, k) => { if (near(e)) for (const s of e.parts || [e]) add(e, s, e.bridge === undefined ? '' : 'b' + e.bridge); });
        if (f === 'rail') { const S = Lamps.shapes().lamp.near; Lamps.make(line, spots).copies.forEach((c, i) => { for (const mat of Object.keys(S)) pieces.push({ name: 'lamp ' + mat, where: road.name, set: road.name + 'lamp' + i, group: road.name + 'lamp' + i, by: 'roadside/lamps.js', ...(({ position, index }) => ({ pos: position, ix: index }))(stood(S[mat], c)) }); }); }
        made.copies.forEach((c, k) => { if (near(c)) c.at.forEach((p, i) => { const model = c.model; if (!model || !model.position) return; add(c, stood(model, p), k + '.' + i); }); }); } }
    return { title: 'the roadside of ' + mine.length + ' roads', pieces, ground: (x, z) => land.at(x, z) };
  }
  if (thing === 'models') {
    const dir = path.join(root, 'app', 'home', 'world', 'assets'), files = new Set([...modelsOf(root).values()].flat().map((c) => c.file)), pieces = [], mine = [...files].filter((f) => !only.length || only.some((w) => f.includes(w))); if (!mine.length) throw refuse('no model file is called that; there are: ' + [...files].join(', '));
    for (const f of mine) for (const p of readGlb(path.join(dir, f.slice(7)))) if (!/_far$|_lite$/i.test(p.set)) pieces.push({ ...p, name: p.name, group: f + p.group, set: f + ' ' + p.set, by: f });
    return { title: mine.length + ' model files, each model by itself', pieces, ground: null, apart: true };
  }
  if (thing === 'road-bridges') {
    const N = await import(url('home', 'world', 'outside', 'network.js')), L = await import(url('home', 'world', 'roadside', 'lay.js')), B = await import(url('home', 'world', 'roadside', 'bridge.js')), J = await import(url('home', 'world', 'hub', 'roads_joins.js')), land = require(path.join(root, 'app', 'test', 'landfile.js')).openedLand();
    const roads = [...N.ROADS, ...J.JOINS], bridges = N.BRIDGES.filter((b) => !b.own), pieces = [];
    for (const road of roads.filter((r) => bridges.some((b) => b.road === r.name))) for (const s of B.make(L.layLine(road, { land, roads, bridges, river: N.RIVER }), null, { river: N.RIVER }).strips) if (s.level === 'near') pieces.push({ name: 'bridge ' + s.part, where: road.name, group: road.name + s.bridge, pos: s.position, ix: s.index });
    return { title: thing, pieces, ground: (x, z) => land.at(x, z) };
  }
  if (!globalThis.Worker) globalThis.Worker = pageWorker(); const stops = path.join(root, 'app', 'home', 'world', 'areas', 'stops', 'index.js'), more = fs.existsSync(stops) ? await import(pathToFileURL(stops).href) : null;
  const folders = foldersOf(root), open = solidsOf(root, folders, more && more.STOPS && more.MODULES ? { plan: more.STOPS, modules: more.MODULES } : null), models = modelsOf(root); await signed(url);
  if (thing === 'hub') { const W = await open(); return { title: 'the hub for ' + bays, pieces: flat(await W.hub(Number(bays)), ''), ground: (x, z) => W.land.floorAt(x, z) }; }
  if (thing === 'bays') { const W = await open(); return { title: 'two bays of the hub', pieces: flat(await baysOf(W.THREE, url), ''), ground: null }; }
  const m = /^areas\/(\w+)$/.exec(thing); if (!m) throw refuse('a thing is a .glb, areas/<name>, hub or road-bridges; got ' + thing);
  const names = m[1] === 'stops' && more ? Object.keys(more.STOPS) : folders.has(m[1]) ? [m[1]] : [...folders].filter(([, f]) => f === m[1]).map(([n]) => n); if (!names.length) throw refuse('there is no place ' + m[1] + '; there are: ' + [...folders.keys()].join(', '));
  const W = await open(), pieces = []; for (const n of names) pieces.push(...flat(await W.area(n), n, models));
  return { title: thing, pieces, ground: (x, z) => W.land.floorAt(x, z) };
}
module.exports = { openThing, readGlb, foldersOf };
