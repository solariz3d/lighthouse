'use strict';
/* run.js: A THING OF THE HUB ALONE ON A BARE PLANE, IN THE KIT'S OWN LIGHT. A hidden browser is given the checkout's own files and one made-up page; the thing's maker is a file of yours. Read only.
 * Where a run stops short it says what the page said last. */
const fs = require('fs'), http = require('http'), path = require('path');
const { refuse } = require('../../lib/tree.js');
const heavy = require('../../../tools/heavy-run.js');
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };

// "seat: 0,1.2,9 to 0,2,0 fov 60 night" with ; between -> [{ name, at, to, fov, light }]
function eyesOf(text) {
  const seen = new Set(); return String(text || '').split(';').map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = /^([a-z0-9_-]+)\s*:\s*([-\d.,\s]+?)\s+to\s+([-\d.,\s]+?)(?:\s+fov\s+([\d.]+))?(\s+night)?$/i.exec(t), nums = (s) => s.split(',').map((v) => (v.trim() === '' ? NaN : Number(v))); if (!m) throw refuse(`"${t}" is no camera: name: x,y,z to x,y,z [fov <degrees>] [night]`);
    const at = nums(m[2]), to = nums(m[3]), fov = m[4] ? Number(m[4]) : 50; if (![at, to].every((q) => q.length === 3 && q.every(Number.isFinite)) || !(fov > 1 && fov < 170)) throw refuse(`"${t}": three numbers for each point, and a fov from 1 to 170`);
    if (seen.has(m[1])) throw refuse(`two cameras are called ${m[1]}`); seen.add(m[1]); return { name: m[1], at, to, fov, light: m[5] ? 'night' : 'day' }; }); }
const roadsOf = (text) => String(text || '').split(';').map((t) => t.trim()).filter(Boolean).map((t) => { const q = t.split(',').map(Number); if (q.length !== 2 || !q.every(Number.isFinite) || q[1] <= 0) throw refuse(`"${t}" is no road: z,wide`); return q; });

const page = (o) => `<!doctype html><title>zz-headless-test</title><body style="margin:0;background:#333"><script type="module">
import * as THREE from '/app/vendor/three/build/three.webgpu.js'; import * as TSL from '/app/vendor/three/build/three.tsl.js'; import { openKit } from '/app/home/world/kit/index.js';
const O = ${JSON.stringify(o)}, nap = (t) => new Promise((q) => setTimeout(q, t));
try {
  const r = new THREE.WebGPURenderer({ antialias: true, reversedDepthBuffer: true }); r.setSize(...O.px); r.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(r.domElement); await r.init();
  const suns = { day: new THREE.Vector3(0.45, 0.75, -0.5).normalize(), night: new THREE.Vector3(0.3, -0.4, -0.6).normalize() }, kit = await openKit({ renderer: r, toSun: suns.day }), scene = new THREE.Scene(), gaps = [], frame = () => new Promise((q) => requestAnimationFrame(q));
  const make = (await import('/__thing.mjs')).default, t0 = performance.now(); let going = true, last = t0; (function beat() { const n = performance.now(); gaps.push([n - last, n - t0]); last = n; if (going) requestAnimationFrame(beat); })(); const breathe = async () => { await frame(); }; breathe.spell = () => 1;
  const made = await make({ kit, THREE, TSL, breathe, world: (p) => import('/app/home/world/' + p) }), thing = made.object || made, floor = made.floor || (() => 0); if (!thing || !thing.isObject3D) throw new Error('the thing\\'s maker gave no Object3D back'); scene.add(thing); if (made.after) made.after(); scene.add(...(made.more || []));
  const took = performance.now() - t0; going = false; gaps.sort((a, b) => b[0] - a[0]);
  const flat = (geometry, colour, up) => { const m = new THREE.MeshBasicNodeMaterial(), P = TSL.positionWorld, g = geometry.rotateX(-Math.PI / 2), p = g.attributes.position; m.colorNode = kit.light.fog(kit.light.lit({ P, N: TSL.vec3(0, 1, 0), alb: TSL.vec3(...colour) }), P); return { m, g, p, up }; }, lay = ({ m, g, p, up }) => { for (let i = 0; i < p.count; i++) p.setY(i, floor(p.getX(i), p.getZ(i)) + up); scene.add(new THREE.Mesh(g, m)); };
  lay(flat(new THREE.PlaneGeometry(O.ground, O.ground, 90, 90), [0.5, 0.29, 0.17], -0.03)); for (const [z, wide] of O.roads) { const f = flat(new THREE.PlaneGeometry(O.ground, wide, 90, 1), [0.06, 0.058, 0.055], 0.02); f.g.translate(0, 0, z); lay(f); }
  await kit.ready(); const cam = new THREE.PerspectiveCamera(50, O.px[0] / O.px[1], 0.1, 3000); let lit = '';
  window.shoot = async ({ at, to, fov, light }) => { if (lit !== light) { kit.setSun(suns[light]); lit = light; await kit.ready(); scene.background = new THREE.Color(light === 'day' ? 0x6f9fd8 : 0x05070c); r.toneMappingExposure = light === 'day' ? 0.62 : 2.2; } cam.fov = fov; const on = ([x, y, z]) => [x, y + floor(x, z), z]; cam.position.set(...on(at)); cam.lookAt(...on(to)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); let most = { draws: 0, tris: 0 };
    for (let i = 0; i < 6; i++) { r.render(scene, cam); const q = r.info.render; if (q.drawCalls) most = { draws: q.drawCalls, tris: q.triangles }; await nap(40); } return most; };
  window.done = { took, gaps: gaps.slice(0, 5) };
} catch (e) { window.done = { failed: e.stack || String(e) }; }
</script>`;

async function run({ inputs, out, log }) {
  const { hold } = heavy.status(); if (hold.state === 'stands') throw refuse('somebody has the machine to himself (' + ((hold.holder || {}).cmd || 'an exclusive hold') + '), so nothing was started; run it again when that is over');
  const root = path.resolve(inputs.checkout), thing = path.resolve(inputs.thing), eyes = eyesOf(inputs.eyes), roads = roadsOf(inputs.road), ground = Number(inputs.ground), px = String(inputs.size).split('x').map(Number);
  if (!fs.existsSync(path.join(root, 'app/home/world/kit/index.js'))) throw refuse(inputs.checkout + ' has no kit: app/home/world/kit/index.js is not in it'); if (!fs.existsSync(thing)) throw refuse('there is no ' + inputs.thing);
  if (!eyes.length) throw refuse('no camera was given'); if (!(ground > 0) || px.length !== 2 || !px.every((v) => v >= 64 && v <= 4096)) throw refuse('ground is a length in metres and size is <width>x<height>, 64 to 4096');
  const missing = [], said = new Set(), html = page({ px, ground, roads }), srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), give = (type, b) => { s.writeHead(200, { 'content-type': type }); s.end(b); }; if (u === '/') return give('text/html', html); if (u === '/__thing.mjs') return give('text/javascript', fs.readFileSync(thing));
    const f = path.resolve(root, '.' + u), rel = path.relative(root, f); if (rel.startsWith('..') || path.isAbsolute(rel) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { missing.push(u); s.writeHead(404); return s.end(); } give(TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', fs.readFileSync(f)); });
  await new Promise((r, no) => { srv.once('error', no); srv.listen(0, '127.0.0.1', r); }); let browser = null; const lines = [];
  try {
    browser = await require('../../lib/hubworld.js').launch(px); const p = await browser.newPage(); p.on('pageerror', (e) => said.add(String((e && e.message) || e).slice(0, 400))); p.on('console', (m) => { if (['error', 'warn', 'warning'].includes(m.type())) said.add(`${m.type()}: ${m.text().slice(0, 400)}`); });
    await p.setViewport({ width: px[0], height: px[1] }); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.done, { timeout: 90000, polling: 200 }).catch(() => { throw refuse('the thing was not made in 90 s; the page said: ' + ([...said].slice(-4).join(' | ') || 'nothing')); });
    const done = await p.evaluate(() => window.done); if (done.failed) throw refuse('the thing was not made: ' + done.failed.slice(0, 900));
    lines.push(`made in ${Math.round(done.took)} ms; the longest gaps between two frames meanwhile: ${done.gaps.map(([g, t]) => `${g.toFixed(0)} ms at ${t.toFixed(0)}`).join(', ')}`);
    for (const e of eyes) { const n = await p.evaluate((q) => window.shoot(q), e); await p.screenshot({ path: path.join(out, `${e.name}.jpg`), type: 'jpeg', quality: 88 }); lines.push(`${e.name}, ${e.light}: ${n.draws} draws, ${n.tris} triangles, the shadows' in them`); }
  } finally { if (browser) await browser.close(); srv.close(); srv.closeAllConnections(); }
  for (const u of new Set(missing)) if (!/favicon/.test(u)) lines.push(`not there: ${u}`); for (const t of [...said].filter((v) => !/404/.test(v)).slice(0, 12)) lines.push(`the page: ${t}`);
  fs.writeFileSync(path.join(out, 'plane.txt'), lines.join('\n') + '\n'); lines.forEach((l) => log(l)); return 0;
}
module.exports = { run, leftIn: () => [], eyesOf, roadsOf };
