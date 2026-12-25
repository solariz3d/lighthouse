// rows.mjs <tree> <mode: page|worker> <out.json> [plant]: the whole desert built in node from that tree, and what stands beside its roads, a line to a mesh with a hash of everything in it.
// page: the page's own sums (main has only these). worker: the tree's real worker, store and key, with a folder on this disk for the browser's storage (KEPT_DIR).
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url'; import { createHash } from 'crypto'; import { Worker as Thread } from 'worker_threads';
const [,, tree, mode, out, plant] = process.argv, req = createRequire(path.join(tree, 'app/test/x.js')), url = (p) => pathToFileURL(path.join(tree, 'app/home/world', p)).href;
const sha = (a) => createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex').slice(0, 20), arr = (a) => `${a.constructor.name}:${a.length}:${sha(a)}`;
const S = await req('./world-solids.test.js').openSolids(), THREE = S.THREE, TSL = await import(pathToFileURL(path.join(tree, 'app/vendor/three/build/three.tsl.js')).href);
const { landBytes } = req('./landfile.js'), buf = landBytes(); if (plant) { const v = new DataView(buf); const at = 16 + v.getUint32(4, true) * 16 + 2 * 1000001; v.setUint16(at, v.getUint16(at, true) ^ 1, true); }
const t0 = performance.now(); let made = null;
if (mode === 'worker') {
  globalThis.Worker = class { constructor(u) { this.t = new Thread(new URL('./thread.mjs', import.meta.url), { workerData: { url: String(u), dir: process.env.KEPT_DIR } }); this.t.on('message', (data) => this.onmessage({ data })); this.t.on('error', (e) => this.onerror(e)); } postMessage(m, l) { this.t.postMessage(m, l); } terminate() { this.t.terminate(); } };
  made = (await import(url('outside/made_ask.js'))).askMade();
}
const { buildDesert } = await import(url('outside/desert.js')), noon = new THREE.Vector3(0.3, 0.8, -0.5).normalize(), rows = [];
const d = await buildDesert({ scene: new THREE.Scene(), toSun: noon, areas: false, hubSun: () => TSL.float(1), ...(made ? { made } : { land: buf }) }), tFirst = performance.now() - t0;
const plain = (v) => JSON.stringify(v, (k, q) => (k === 'bed' ? undefined : ArrayBuffer.isView(q) ? arr(q) : q === Infinity ? 'inf' : q)), geo = (g) => `${Object.entries(g.attributes).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, a]) => `${k}/${a.itemSize}/${a.normalized}/${arr(a.array || a.data.array)}`).join(' ')} ix ${g.index ? arr(g.index.array) : '-'} range ${plain(g.drawRange)} box ${plain(g.boundingBox)} ball ${plain(g.boundingSphere)}`;
d.group.traverse((o) => { rows.push(`${o.name}|${o.renderOrder}|${o.visible}|${o.frustumCulled}|${o.matrix.elements.join()}|${o.position.toArray()}|${o.isMesh ? geo(o.geometry) : ''}|${o.isInstancedMesh ? `${o.count} ${arr(o.instanceMatrix.array)}` : ''}|${/^desert-road/.test(o.name) ? plain(o.userData) : ''}`); });
// the land itself: every height, what lies on it, the sky it sees, and the points a tile is given when the eye comes near
d.land.tiles.forEach((t, i) => rows.push(`tile ${i} ${t.x0} ${t.z0} ${t.step} ${t.size} ${t.lo} ${t.hi} ${arr(t.h)} ${t.cover ? arr(t.cover) : '-'} ${plain(d.land.meshOf(t))}`)); rows.push(`sky ${arr(d.land.sky)}`);
// beside the roads: each bag joined, as the page stands them up
const Index = await import(url('roadside/index.js')), { whole } = await import(url('roadside/lay.js')); let got;
if (plant === 'road') { const a = d.group.getObjectByName('desert-roads').children[0].children[3].geometry.attributes.position.array; console.log('one road point was', a[1]); }
if (made) got = await made.sides(); else { const { ROADS } = await import(url('outside/network.js')), { JOINS } = await import(url('hub/roads_joins.js')), { markOf } = await import(url('roadside/skins.js')); got = whole(Index.gather({ land: d.land, roads: [...ROADS, ...JOINS], mark: markOf })); }
let bytes = 0; for (const b of got.bags) { const m = b.joined ? b.list[0] : Index.join(b.list); bytes += Object.values(m).reduce((s, a) => s + a.byteLength, 0); rows.push(`bag ${b.mat} ${b.level} ${b.key} ${Object.keys(m).sort().map((k) => `${k} ${arr(m[k])}`).join(' ')}`); }
rows.push(`halos ${got.halos.length} ${createHash('sha256').update(plain(got.halos)).digest('hex')}`, `casts ${createHash('sha256').update(plain(got.casts)).digest('hex')}`); for (const [k, a] of got.dress) rows.push(`dress ${k} ${arr(a)}`);
fs.writeFileSync(out, JSON.stringify(rows)); console.log(mode, 'rows', rows.length, 'bags', got.bags.length, Math.round(bytes / 1e6), 'MB', made ? JSON.stringify(made.info()) : '', `first ${(tFirst / 1000).toFixed(1)} s, all ${((performance.now() - t0) / 1000).toFixed(1)} s`); process.exit(0);
