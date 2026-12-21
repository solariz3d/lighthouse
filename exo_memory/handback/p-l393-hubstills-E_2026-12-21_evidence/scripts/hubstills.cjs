// L393 E scratch: the hub's own stills at every idle shot's start (u 0) and at the ground pose, so the Cycles stills of the blockout have their pair.
// The hub's own world (og, the Showroom) served from APP_ROOT (an export of the builder at its base sha, read-only), in HEADLESS Chrome (--mute-audio,
// title zz-headless-test), N cars by demo.js's scan, every car one plain grey box at the car ruler (5.60 x 2.36 x 1.27 m): no author's mesh.
// One serving-time patch, to app/home/world/idlecam.js only: frame() returns the forced pose (window.__idleForce) through the hub's own poseOf, with the
// hub's own bay and sun context and room measures, at the shot's own ev and WITHOUT the dip (a dip shot is black at u 0). world.js then places the camera
// and the exposure as it does for any idle frame. The camera is read back from W.camera after it has drawn, not from the shot table.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const ROOT = process.env.APP_ROOT, OUT = process.env.OUT, FRAME = process.env.FRAME, NCARS = +(process.env.NCARS || 14), DATE = process.env.DATE || '2026-12-21T12:00:00';
if (!ROOT || !OUT || !FRAME) { console.log('NOT RUN: set APP_ROOT, OUT and FRAME (world_frame.json)'); process.exit(2); }
const { writeKn5 } = require(path.join(ROOT, 'src/export/kn5write.js'));
const W_CSS = 1600, H_CSS = 900, DPR = 1.5;   // 16:9, the 36 x 20.25 mm frame the shot table's lenses are written for (idlecam.js vfov)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WF = JSON.parse(fs.readFileSync(FRAME, 'utf8'));

// the stand-in: one box, 2.36 wide (x), 1.27 tall (y, from 0), 5.60 long (z), a flat mid-grey picture
const CAR_L = 5.60, CAR_W = 2.36, CAR_H = 1.27;
function boxCar() {
  const P = [], N = [], UV = [], I = [];
  const face = (n, corners) => { const v = P.length / 3; for (const c of corners) { P.push(...c); N.push(...n); } UV.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(v, v + 1, v + 2, v, v + 2, v + 3); };
  const x0 = -CAR_W / 2, x1 = CAR_W / 2, y0 = 0, y1 = CAR_H, z0 = -CAR_L / 2, z1 = CAR_L / 2;
  face([0, 1, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]);
  face([0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  face([0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
  face([0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
  face([1, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
  face([-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
  const S = 4, raw = Buffer.alloc(S * (S * 3 + 1));
  for (let y = 0; y < S; y++) { raw[y * (S * 3 + 1)] = 0; for (let x = 0; x < S * 3; x++) raw[y * (S * 3 + 1) + 1 + x] = 128; }
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (ty, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(ty), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(S, 0); ih.writeUInt32BE(S, 4); ih[8] = 8; ih[9] = 2;
  const PNG = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  return writeKn5({ textures: [{ name: 'grey.png', data: PNG }], materials: [{ name: 'body', shader: 'ksPerPixel', alphaBlend: 0, alphaTested: false, depthMode: 0, props: [], samplers: [{ name: 'txDiffuse', slot: 0, texture: 'grey.png' }] }],
    root: { type: 'dummy', name: 'car', matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], children: [
      { type: 'mesh', name: 'standin', material: 0, positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(UV), indices: new Uint16Array(I),
        castShadows: true, visible: true, transparent: false, renderable: true }] } });
}
const CAR = boxCar();

// the patch: the first statement of idle.frame
const FRAME_HEAD = '  const frame = (dt, hub, exposure) => {\n';
const FORCE = FRAME_HEAD + `    const F = typeof window !== 'undefined' ? window.__idleForce : null;   // L393 E scratch: a held pose for the stills
    if (F) { if (window.__idleBase === undefined) window.__idleBase = exposure;
      let pose, ev = F.ev || 0;
      if (F.pose) pose = F.pose;
      else { const mm = measuresOf(room()), cx = ctxNow(), s = shots[F.k]; pose = poseOf(s, F.u, cx, mm); ev = evOf(s); F.ctx = cx; F.m = mm; F.look = pointAt(s.look, F.u, cx, mm); F.cam = pointAt(s.cam, F.u, cx, mm); }
      F.drawn = (F.drawn || 0) + 1; F.ev = ev; return { ...pose, exposure: window.__idleBase * Math.pow(2, ev) }; }
`;

const PAGE = `<!doctype html><html lang="en" data-theme="hub"><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>zz-headless-test</title>
<style>html, body { margin: 0; height: 100%; background: #000; } #slot { position: fixed; inset: 0; } t180-world { display: block; width: 100%; height: 100%; }</style></head>
<body data-tab="drive"><div id="slot"></div>
<script src="/app/home/controller.js"></script><script src="/app/home/demo.js"></script>
<script>
const base = window.T180HomeDemo('ok');
const NC = +new URLSearchParams(location.search).get('n') || 14;
const invoke = async (cmd, args) => {
  if (cmd === 'home_scan') { const d = await base.invoke(cmd, args); const a = d.cars[0], own = () => d.cars.filter((c) => !/_active$/.test(c.id)).length; for (let k = 0; own() < NC; k++) d.cars.push({ ...a, id: 't180_car_x' + k, name: 'T-180, car X' + k }); return d; }
  if (cmd === 'world_car') return { kn5: args.path + '\\\\box.kn5', skins: {} };
  if (cmd === 'world_read') return (await fetch('/__car.kn5')).arrayBuffer();
  return base.invoke(cmd, args);
};
const store = { m: new Map([['t180.home.v1', '{}']]), getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }, setItem(k, v) { this.m.set(k, String(v)); } };
const home = window.__home = window.T180Home.createHomeController({ invoke, store });
window.__world = home.scan().then(() => import('/app/home/world/world.js')).then(async (m) => {
  const el = document.createElement('t180-world'); document.getElementById('slot').append(el);
  try { await el.connect({ home, invoke, active: () => true, world: 'og' }); } catch (e) { return { failed: (e && e.stack) || String(e) }; }
  window.__W = el.W; await el.W.restDone; return { ok: true };
});
</script></body></html>`;

function png(buf) {   // 8-bit RGB/RGBA, not interlaced -> luminance
  let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[12] !== 0) throw new Error('png: not 8-bit / interlaced'); ct = d[9]; }
    else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break; o += 12 + len; }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!bpp) throw new Error('png: colour type ' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) { const a = x >= bpp ? px[dst + x - bpp] : 0, b = y ? px[dst - stride + x] : 0, c = x >= bpp && y ? px[dst - stride + x - bpp] : 0, v = raw[src + x];
      let p; switch (f) { case 0: p = v; break; case 1: p = v + a; break; case 2: p = v + b; break; case 3: p = v + ((a + b) >> 1); break;
        case 4: { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); break; }
        default: throw new Error('png: filter ' + f); }
      px[dst + x] = p & 255; } }
  const L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = 0.299 * px[i * bpp] + 0.587 * px[i * bpp + 1] + 0.114 * px[i * bpp + 2];
  return { w, h, L };
}
const r6 = (v) => +(+v).toFixed(6), sub = (a, b) => a.map((x, i) => x - b[i]), len = (a) => Math.hypot(...a), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const angDeg = (a, b) => Math.atan2(len(cross(a, b)), dot(a, b)) * 180 / Math.PI;
const offRay = (p, o, d) => { const v = sub(p, o), dn = d.map((x) => x / len(d)); return len(cross(v, dn)); };   // a point's distance from a ray's line

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let patched = 0; const out404 = [];
  const srv = http.createServer((q, s) => {
    const url = q.url.split('?')[0];
    if (url === '/__page.html') { s.writeHead(200, { 'content-type': 'text/html' }); s.end(PAGE); return; }
    if (url === '/__car.kn5') { s.writeHead(200, { 'content-type': 'application/octet-stream' }); s.end(CAR); return; }
    const p = path.normalize(path.join(ROOT, decodeURIComponent(url)));
    if (!p.startsWith(path.normalize(ROOT))) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); out404.push(url); return; }
      if (url.endsWith('/app/home/world/idlecam.js')) { const t = b.toString().replace(/\r\n/g, '\n'); if (t.split(FRAME_HEAD).length !== 2) { s.writeHead(500); s.end(); console.log('PATCH: frame head not found once'); return; }
        b = Buffer.from(t.replace(FRAME_HEAD, FORCE)); patched++; }
      s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--mute-audio', '--enable-unsafe-webgpu', '--hide-scrollbars', '--no-first-run', `--window-size=${W_CSS},${H_CSS}`] });
  const errors = [], out = { root: ROOT, date: DATE, n_cars: NCARS, css: [W_CSS, H_CSS], dpr: DPR, px: [W_CSS * DPR, H_CSS * DPR], standin_m: [CAR_L, CAR_W, CAR_H], poses: [] };
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(String(e && e.message || e).slice(0, 300)));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 300)); });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // no glide and no slow turn: the box stands still
    await page.setViewport({ width: W_CSS, height: H_CSS, deviceScaleFactor: DPR });
    await page.goto(`http://127.0.0.1:${srv.address().port}/__page.html?n=${NCARS}`, { waitUntil: 'load' });
    await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const r = await page.evaluate(() => window.__world);
    if (!r || !r.ok) throw new Error('the world did not start: ' + JSON.stringify(r));
    await page.evaluate(() => { window.__home.selectCar(window.__home.state.cars[0].id); });
    await page.evaluate(async (d) => { const W = window.__W; if (W.drawnWhole) await W.drawnWhole; W.solar.clock(d); }, DATE);
    await sleep(3000);
    out.adapter = await page.evaluate(async () => { const a = await navigator.gpu.requestAdapter(); const i = a && a.info; return i ? { vendor: i.vendor, architecture: i.architecture, description: i.description } : null; });
    out.world = await page.evaluate(() => { const W = window.__W; return { n: W.n, chosen: W.chosen(), info: W.solar.info(), toneMapping: W.renderer.toneMapping, exposureBefore: W.renderer.toneMappingExposure }; });
    out.patched_serves = patched;
    if (out.world.n !== NCARS) throw new Error(`the world has ${out.world.n} slots, not ${NCARS}`);

    const shot = async (name) => { const cdp = await page.target().createCDPSession(); const b = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W_CSS, height: H_CSS, scale: DPR } })).data, 'base64');
      fs.writeFileSync(path.join(OUT, name), b); return b.length; };
    const readCam = () => page.evaluate(async () => { const W = window.__W, T3 = await import('/app/vendor/three/build/three.webgpu.js'), c = W.camera, d = new T3.Vector3(), p = new T3.Vector3();
      c.updateMatrixWorld(true); c.getWorldPosition(p); c.getWorldDirection(d); const F = window.__idleForce;
      return { pos: p.toArray(), dir: d.toArray(), fov: c.fov, aspect: c.aspect, near: c.near, far: c.far, exposure: W.renderer.toneMappingExposure, toneMapping: W.renderer.toneMapping,
        drawn: F ? F.drawn : 0, ctx: F && F.ctx ? F.ctx : null, look: F && F.look ? F.look : null, cam: F && F.cam ? F.cam : null, m: F && F.m ? F.m : null, ev: F ? F.ev : null }; });

    const B = WF.idle.base_b7b840924, G = WF.ground_pose, deckToday = WF.frame.showroom_deck_y.as_drawn_today, deck12 = WF.frame.showroom_deck_y.used_below;
    const jobs = B.map((s) => ({ name: 'shot' + String(s.shot).padStart(2, '0'), k: s.shot - 1, b: s }));
    // the ground pose: B's must12 pose 1.0 m over the ground. Today's hub has its deck 0.3 m over the sand, so 1.0 m over today's ground is must12 - 0.3
    // ('ground'); B's own hub-frame numbers (must12 - 15.70, the four-level deck) put it under today's sand ('ground_must12_literal')
    const unitv = (v) => v.map((x) => x / len(v));
    const gTodayPos = sub(G.pos.must12, [0, deckToday, 0]), gTodayAt = sub(G.target.must12, [0, deckToday, 0]);
    jobs.push({ name: 'ground', pose: { pos: gTodayPos, dir: unitv(sub(gTodayAt, gTodayPos)), fov: G.vfov_deg }, at: gTodayAt });
    jobs.push({ name: 'ground_must12_literal', pose: { pos: G.pos.hub, dir: unitv(sub(G.target.hub, G.pos.hub)), fov: G.vfov_deg }, at: G.target.hub });

    const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, U = +(process.env.U || 0);   // a planted run: some poses, at another u
    out.u = U; out.only = ONLY ? [...ONLY] : null;
    for (const j of jobs) {
      if (ONLY && !ONLY.has(j.name)) continue;
      await page.evaluate((f) => { window.__idleForce = f; }, j.pose ? { pose: j.pose, ev: 0 } : { k: j.k, u: U });
      await page.waitForFunction(() => window.__idleForce && window.__idleForce.drawn >= 30, { timeout: 60000, polling: 100 });
      await sleep(1200);   // the temporal passes settle on a camera held still
      const c0 = await readCam(); const bytes = await shot(j.name + '.png'); const c1 = await readCam();
      const still = len(sub(c0.pos, c1.pos)) < 1e-9 && angDeg(c0.dir, c1.dir) < 1e-9 && c0.fov === c1.fov;
      const row = { pose: j.name, png: j.name + '.png', png_bytes: bytes, held_through_shot: still, drawn_frames_before: c0.drawn, exposure: c0.exposure, ev: c0.ev, aspect: c0.aspect, near: c0.near, far: c0.far,
        hub: { pos: c0.pos.map(r6), dir: c0.dir.map(r6), vfov_deg: r6(c0.fov) } };
      if (j.b) {   // an idle shot: the look point the director aimed at, the context it read, and B's numbers beside
        const e0 = j.b.ends[0];
        row.shot = j.b.shot; row.name = j.b.name; row.lens_mm = j.b.lens_mm; row.refs = j.b.refs;
        row.director_cam_off_m = r6(len(sub(c0.pos, c0.cam)));   // the drawn camera against the point the director computed
        row.hub.target = c0.look.map(r6); row.hub.target_off_ray_m = r6(offRay(c0.look, c0.pos, c0.dir));
        row.ctx = { bay_deg: r6(c0.ctx.bay * 180 / Math.PI), sun_deg: r6(c0.ctx.sun * 180 / Math.PI) }; row.measures = c0.m;
        row.must12 = { pos: [c0.pos[0], c0.pos[1] + deck12, c0.pos[2]].map(r6), target: [c0.look[0], c0.look[1] + deck12, c0.look[2]].map(r6) };
        row.vs_B = { pos_m: r6(len(sub(c0.pos, e0.pos.hub))), dir_deg: r6(angDeg(c0.dir, e0.dir.hub)), vfov_deg: r6(c0.fov - e0.vfov_deg), B_target_off_ray_m: r6(offRay(e0.target.hub, c0.pos, c0.dir)),
          B_pos_hub: e0.pos.hub, B_target_hub: e0.target.hub, B_vfov_deg: e0.vfov_deg };
      } else {
        row.hub.target = j.at.map(r6); row.hub.target_off_ray_m = r6(offRay(j.at, c0.pos, c0.dir));
        const gy = j.name === 'ground' ? deckToday : deck12;
        row.must12 = { pos: [c0.pos[0], c0.pos[1] + gy, c0.pos[2]].map(r6), target: [j.at[0], j.at[1] + gy, j.at[2]].map(r6), deck_y_used: gy };
        row.vs_B = { pos_m: r6(len(sub(c0.pos, G.pos.hub))), dir_deg: r6(angDeg(c0.dir, G.dir.hub)), vfov_deg: r6(c0.fov - G.vfov_deg), B_pos_hub: G.pos.hub, B_target_hub: G.target.hub, B_pos_must12: G.pos.must12 };
      }
      row.blender = { pos: [row.must12.pos[0], -row.must12.pos[2], row.must12.pos[1]], target: [row.must12.target[0], -row.must12.target[2], row.must12.target[1]] };
      // L392-c and L392-a, from the PNGs: the same pose again with every car hidden; the difference inside the chosen car's screen box is the car,
      // the difference in the strip under it inside its mirror image's box is its reflection (p-l392-reflection-E's measure)
      const geo = await page.evaluate(async () => { const W = window.__W, T3 = await import('/app/vendor/three/build/three.webgpu.js'), cam = W.camera, info = W.solar.info();
        W.scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
        const F = window.__idleForce, cars = []; W.scene.traverse((o) => { if (o.isMesh && 'mat' in o.userData) cars.push(o); });
        const bay = F && F.ctx ? F.ctx.bay : Math.PI / 2, slot = new T3.Vector3(info.rr * Math.cos(bay), 0, info.rr * Math.sin(bay));
        let chosen = null, cm = null, cd = 1e9; const boxes = cars.map((m) => { const b = new T3.Box3().setFromObject(m), c = b.getCenter(new T3.Vector3()), d = Math.hypot(c.x - slot.x, c.z - slot.z); if (d < cd) { cd = d; chosen = b; cm = m; } return b; });
        let local = null; if (cm) { cm.geometry.computeBoundingBox(); const s = cm.geometry.boundingBox.getSize(new T3.Vector3()), ws = cm.getWorldScale(new T3.Vector3()); local = [s.x * ws.x, s.y * ws.y, s.z * ws.z]; }
        const proj = (b, mir, deckY) => { const o = []; let behind = 0; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
          const v = new T3.Vector3(x, mir ? 2 * deckY - y : y, z).applyMatrix4(cam.matrixWorldInverse); if (v.z > -cam.near) behind++; v.applyMatrix4(cam.projectionMatrix); o.push([(v.x + 1) / 2, (1 - v.y) / 2]); }
          return { rect: [Math.min(...o.map((q) => q[0])), Math.min(...o.map((q) => q[1])), Math.max(...o.map((q) => q[0])), Math.max(...o.map((q) => q[1]))], behind }; };
        const deckY = chosen ? chosen.min.y : 0;
        return { cars: cars.length, slot_off_m: +cd.toFixed(3), deckY, chosenSize: local, chosenWorldBox: chosen ? chosen.getSize(new T3.Vector3()).toArray() : null,
          car: chosen ? proj(chosen, false) : null, mirror: chosen ? proj(chosen, true, deckY) : null, all: boxes.map((b) => proj(b, false)) }; });
      await page.evaluate(async () => { window.__W.scene.traverse((o) => { if (o.isMesh && 'mat' in o.userData) o.visible = false; }); await new Promise((r) => setTimeout(r, 1200)); });
      fs.mkdirSync(path.join(OUT, 'nocar'), { recursive: true }); await shot(path.join('nocar', j.name + '.png'));
      await page.evaluate(async () => { window.__W.scene.traverse((o) => { if (o.isMesh && 'mat' in o.userData) o.visible = true; }); await new Promise((r) => setTimeout(r, 300)); });
      const A = png(fs.readFileSync(path.join(OUT, j.name + '.png'))), Z = png(fs.readFileSync(path.join(OUT, 'nocar', j.name + '.png')));
      const region = (rc) => { const x0 = Math.max(0, Math.round(rc[0] * A.w)), x1 = Math.min(A.w, Math.round(rc[2] * A.w)), y0 = Math.max(0, Math.round(rc[1] * A.h)), y1 = Math.min(A.h, Math.round(rc[3] * A.h));
        let n = 0, hit = 0, sum = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const d = Math.abs(A.L[y * A.w + x] - Z.L[y * A.w + x]); n++; sum += d; if (d > 4) hit++; }
        const full = Math.max(1, (rc[2] - rc[0]) * A.w * (rc[3] - rc[1]) * A.h); return { box_px: Math.round(full), in_frame_px: n, in_frame_share: +(n / full).toFixed(3), changed_px: hit, changed_share_of_in_frame: n ? +(hit / n).toFixed(3) : 0, meanAbs: n ? +(sum / n).toFixed(2) : 0 }; };
      let changedAll = 0; for (let i = 0; i < A.L.length; i++) if (Math.abs(A.L[i] - Z.L[i]) > 4) changedAll++;
      row.car = geo.car && !geo.car.behind ? region(geo.car.rect) : { behind_camera: true };
      row.car.slot_off_m = geo.slot_off_m; row.car.size_m_own_frame = geo.chosenSize; row.car.world_box_m = geo.chosenWorldBox; row.car.cars_drawn = geo.cars;
      row.car.other_cars_in_frame = geo.all.filter((g) => !g.behind && g.rect[2] > 0 && g.rect[0] < 1 && g.rect[3] > 0 && g.rect[1] < 1).length;
      row.car.changed_px_whole_frame = changedAll;
      if (geo.car && !geo.car.behind && geo.mirror && !geo.mirror.behind) {   // the strip: x inside the mirror box, y from the car box's bottom to the mirror box's bottom
        const m = geo.mirror.rect, s = [m[0], geo.car.rect[3] + 2 / A.h, m[2], m[3]]; row.reflection = s[3] > s[1] ? region(s) : { strip: 'empty' }; row.reflection.deckY = geo.deckY;
      } else row.reflection = { strip: 'not in view' };
      out.poses.push(row); console.log('POSE', JSON.stringify({ pose: row.pose, pos: row.hub.pos, vfov: row.hub.vfov_deg, exposure: row.exposure, vs_B: { pos_m: row.vs_B.pos_m, dir_deg: row.vs_B.dir_deg, vfov_deg: row.vs_B.vfov_deg }, held: still, ctx: row.ctx }));
    }
    out.errors = errors; out.not_found = out404; console.log('404', JSON.stringify(out404)); fs.writeFileSync(path.join(OUT, 'render.json'), JSON.stringify(out, null, 1));
    console.log('ERRORS', errors.length, JSON.stringify(errors.slice(0, 5))); console.log('DONE', out.poses.length, 'poses');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.log('FAILED', e && e.stack || e); process.exitCode = 1; });
