'use strict';
/* hubworld.js: opens a T-180 checkout's own hub page, headless and muted, under the app's own content policy, for the benches that look at it or time it.
 *
 *   const hub = await openHub({ root, cars, px: [w, h], scale, date, hold, log })
 *     hub.page       the puppeteer page, the hub open and whole (hub.world: its cars, sky and sizes)
 *     hub.errors     what the page complained of; hub.missing: files asked for and not there; hub.refused(): what the content policy turned away
 *     hub.served()   what the page was given: { files: { <path in the checkout>: sha1 as it lay on disk }, missing, twice: [given in two versions] }; the page's server tells it too, /__served
 *     hub.close()    ends the browser and the server
 *   ac: an Assetto Corsa folder (or a copy kept of one, its cars in cars/), for its real T-180 cars in place of grey boxes (read only); protos: with the cars from before, marked as the app's own scan marks them
 *   hold: the cameras can be held still by window.__still (the stills); without it the page is served as it ships (the timings).
 *   before: a function handed the page while it is still blank, before the address opens, so a trace or a listener sees the opening from its first moment.
 *   patches: more changes to files as they are served, [{ id, file, from, to }]; hub.applied() names those whose line was found once and changed.
 *   window.__hand, set true on the page, stops the hub drawing its own frames: whoever set it calls W.tick and W.render.
 *   anew: a changed place can be put in without a new opening (anew.js): the page's server gives a file that was read again under a new address, /__anew.
 *   rush: the places come in flat out, as they do in the track builder: no step of theirs waits for a frame. For a page nobody watches; never for a timing.
 *   carDraws: how many draws each grey box is (else 1). The hub draws a car once for each of its materials, so a box of n materials, each with a shell
 *   of its own, costs what a car of n materials costs to hand over; it does not look like one.
 * The cars are plain grey boxes unless ac is given. Nothing is written into the checkout. */
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const path = require('path');
const zlib = require('zlib');
const scratch = require('../../tools/scratch.js');
const { refuse } = require('./tree.js');
const A = require('./anew.js');
const { shrinkDds } = require('./smallpic.js');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

// ---- what it needs on this machine ----
function findChrome(env = process.env) {
  const c = [env.CONSONANCE_CHROME, ...[env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean).map((d) => path.join(d, 'Google/Chrome/Application/chrome.exe'))].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p)); if (!hit) throw refuse('Chrome was not found; set CONSONANCE_CHROME to it');
  return hit;
}
function findPuppeteer(env = process.env) {   // no copy ships with the room: any scratch folder that has one will do
  const root = scratch.scratchRoot(), at = env.CONSONANCE_PUPPETEER ? [env.CONSONANCE_PUPPETEER] : fs.readdirSync(root).map((d) => path.join(root, d, 'node_modules', 'puppeteer-core'));
  const hit = at.find((p) => fs.existsSync(path.join(p, 'package.json'))); if (!hit) throw refuse('puppeteer-core was not found under ' + root + '; set CONSONANCE_PUPPETEER to its folder');
  return require(hit);
}
const launch = (px, more = []) => findPuppeteer().launch({ protocolTimeout: 600000, executablePath: findChrome(), headless: 'new', args: ['--mute-audio', '--enable-unsafe-webgpu', '--hide-scrollbars', '--no-first-run', `--window-size=${px[0]},${px[1]}`, ...more] });

// ---- the stand-in car: one grey box, 5.60 x 2.36 x 1.27 m, through the checkout's own writer; with draws over 1, that many shells one inside the
// other, each of its own material ----
function boxCar(root, draws = 1) {
  if (!Number.isInteger(draws) || draws < 1 || draws > 200) throw refuse('a grey box has 1 to 200 draws');
  const { writeKn5 } = require(path.join(root, 'src/export/kn5write.js')), [w, h, l] = [2.36 / 2, 1.27, 5.60 / 2], P = [], N = [], UV = [], I = [];
  const face = (n, corners) => { const v = P.length / 3; for (const c of corners) { P.push(...c); N.push(...n); } UV.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(v, v + 1, v + 2, v, v + 2, v + 3); };
  face([0, 1, 0], [[-w, h, l], [w, h, l], [w, h, -l], [-w, h, -l]]); face([0, -1, 0], [[-w, 0, -l], [w, 0, -l], [w, 0, l], [-w, 0, l]]);
  face([0, 0, 1], [[-w, 0, l], [w, 0, l], [w, h, l], [-w, h, l]]); face([0, 0, -1], [[w, 0, -l], [-w, 0, -l], [-w, h, -l], [w, h, -l]]);
  face([1, 0, 0], [[w, 0, l], [w, 0, -l], [w, h, -l], [w, h, l]]); face([-1, 0, 0], [[-w, 0, -l], [-w, 0, l], [-w, h, l], [-w, h, -l]]);
  const S = 4, raw = Buffer.alloc(S * (S * 3 + 1), 128); for (let y = 0; y < S; y++) raw[y * (S * 3 + 1)] = 0;
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t, d) => { const n = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([n, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(S, 0); ih.writeUInt32BE(S, 4); ih[8] = 8; ih[9] = 2;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  const shell = (k) => { const s = 1 - 0.3 * k / draws; return new Float32Array(P.map((x) => x * s)); };   // each a little smaller than the one before
  return writeKn5({ textures: [{ name: 'grey.png', data: png }], materials: Array.from({ length: draws }, (_, k) => ({ name: k ? 'body' + k : 'body', shader: 'ksPerPixel', alphaBlend: 0, alphaTested: false, depthMode: 0, props: [], samplers: [{ name: 'txDiffuse', slot: 0, texture: 'grey.png' }] })),
    root: { type: 'dummy', name: 'car', matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], children: Array.from({ length: draws }, (_, k) => ({ type: 'mesh', name: k ? 'standin' + k : 'standin', material: k, positions: shell(k), normals: new Float32Array(N), uvs: new Float32Array(UV), indices: new Uint16Array(I),
      castShadows: true, visible: true, transparent: false, renderable: true })) } });
}

// ---- small changes to the files as they are served, never on disk ----
// the camera held: the idle cameras' own frame() answers with the pose in window.__still. Needed: a checkout without that line cannot be photographed.
const FRAME = '  const frame = (dt, hub, exposure) => {\n';
const HELD = FRAME + `    const F = typeof window !== 'undefined' ? window.__still : null;
    if (F) { if (window.__stillBase === undefined) window.__stillBase = exposure;
      let pose, ev = F.ev || 0;
      if (F.pose) pose = F.pose; else { const mm = measuresOf(room()), cx = ctxNow(), s = shots[F.k]; pose = poseOf(s, 0, cx, mm); ev = evOf(s); F.name = s.name; }
      F.drawn = (F.drawn || 0) + 1; return { ...pose, exposure: window.__stillBase * Math.pow(2, ev) }; }
`;
// the land and its areas, handed to the bench so it can wait for them. Not needed: an older hub has neither.
const PATCHES = [
  { file: '/world/idlecam.js', from: FRAME, to: HELD, needed: true },
  { file: '/world/outside/desert.js', from: '  return { group, areas, land,', to: '  if (typeof window !== \'undefined\') window.__desert = { areas, land, shade, unseen: typeof unseen === \'undefined\' ? null : unseen };\n  return { group, areas, land,' },
  { file: '/world/outside/landdraw.js', from: '  return { tex, of, setSun, step,', to: '  return { busy: () => !!job, tex, of, setSun, step,' },
];

const PAGE = `<!doctype html><html lang="en" data-theme="hub"><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>zz-headless-test</title>
<style>html, body { margin: 0; height: 100%; background: #000; } #slot { position: fixed; inset: 0; } t180-world { display: block; width: 100%; height: 100%; }</style></head>
<body data-tab="drive"><div id="slot"></div><script src="/app/home/controller.js"></script><script src="/app/home/demo.js"></script><script src="/__page.js"></script></body></html>`;
const pageJs = (cars, real, rush) => `
document.addEventListener('securitypolicyviolation', (e) => { (window.__refused = window.__refused || []).push(e.violatedDirective + ' ' + e.blockedURI); });
const base = window.T180HomeDemo('ok'), NC = ${cars};
const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error('refused: ' + u); return r; });
const invoke = async (cmd, args) => {
  if (${real} && cmd === 'home_scan') return { ...(await base.invoke(cmd, args)), ...(await (await get('/__real/cars')).json()) };
  if (${real} && cmd === 'world_car') return (await get('/__real/car?path=' + encodeURIComponent(args.path))).json();
  if (${real} && cmd === 'world_read') return (await get('/__real/read?path=' + encodeURIComponent(args.path) + (args.maxSide ? '&side=' + args.maxSide : ''))).arrayBuffer();
  if (cmd === 'home_scan') { const d = await base.invoke(cmd, args), a = d.cars[0], own = () => d.cars.filter((c) => !/_active$/.test(c.id)).length; for (let k = 0; own() < NC; k++) d.cars.push({ ...a, id: 't180_car_x' + k, name: 'T-180, car X' + k }); return d; }
  if (cmd === 'world_car') return { kn5: args.path + '\\\\box.kn5', skins: {} };
  if (cmd === 'world_read') return (await fetch('/__car.kn5')).arrayBuffer();
  return base.invoke(cmd, args);
};
const store = { m: new Map([['t180.home.v1', '{}']]), getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }, setItem(k, v) { this.m.set(k, String(v)); } };
const home = window.__home = window.T180Home.createHomeController({ invoke, store });
home.scan().then(() => import('/app/home/world/world.js')).then(async () => {
  const el = document.createElement('t180-world'); document.getElementById('slot').append(el);${rush ? ' if (el.W) el.W.rush = () => true;' : ''}
  await el.connect({ home, invoke, active: () => !window.__hand, world: 'og' }); window.__W = el.W; await el.W.restDone; await el.W.drawnWhole;
  window.__openMs = performance.now(); window.__ready = true;
}).catch((e) => { window.__failed = (e && e.stack) || String(e); });
`;

const isHub = (root) => fs.existsSync(path.join(root, 'app/home/world/world.js'));
// ---- real cars, read only: every T-180 car of an Assetto Corsa folder, as the app reads them. Their names go nowhere. ----
function realCars(ac, protos = false) {
  const inGame = path.join(ac, 'content', 'cars'), dir = fs.existsSync(inGame) ? inGame : path.join(ac, 'cars'), PICT = ['.dds', '.png', '.jpg', '.jpeg'], ext = (f) => path.extname(f).toLowerCase(), low = (a, b) => a.toLowerCase().localeCompare(b.toLowerCase());
  const subs = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort(low); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
  const isT180 = (id) => { if (/t180/i.test(id)) return true; const f = path.join(dir, id, 'ui', 'ui_car.json'); if (!fs.existsSync(f)) return false;
    try { const j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); return /t-?180/i.test(String(j.name || '')) || (Array.isArray(j.tags) && j.tags.some((t) => /^t-?180$/i.test(String(t).trim()))); } catch (e) { if (e instanceof SyntaxError) return false; throw e; } };
  // a car from before: "proto" a whole part of its folder's name, and the tag WRL (home.rs is_proto)
  const isProto = (id) => { if (!protos || /t180/i.test(id) || !id.split('_').some((p) => p.toLowerCase() === 'proto')) return false; try { const j = JSON.parse(fs.readFileSync(path.join(dir, id, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, '')); return Array.isArray(j.tags) && j.tags.some((t) => /^wrl$/i.test(String(t).trim())); } catch (e) { if (e instanceof SyntaxError || e.code === 'ENOENT') return false; throw e; } };
  // the car for beginners: "s125" in the same way (home.rs is_novice)
  const isNovice = (id) => { if (!protos || /t180/i.test(id) || isProto(id) || !id.split('_').some((p) => p.toLowerCase() === 's125')) return false; try { const j = JSON.parse(fs.readFileSync(path.join(dir, id, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, '')); return Array.isArray(j.tags) && j.tags.some((t) => /^wrl$/i.test(String(t).trim())); } catch (e) { if (e instanceof SyntaxError || e.code === 'ENOENT') return false; throw e; } };
  const nameOf = (id) => { try { return String(JSON.parse(fs.readFileSync(path.join(dir, id, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, '')).name || id); } catch (e) { if (e instanceof SyntaxError) return id; throw e; } };
  const body = (id) => fs.readdirSync(path.join(dir, id)).filter((f) => ext(f) === '.kn5' && f.toLowerCase() !== 'collider.kn5').sort();
  // (a folder whose name ends in _d1 is never opened, nor looked into to see what it is)
  const ids = subs(dir).filter((id) => !/_d1$/i.test(id)).filter((id) => isProto(id) || isNovice(id) || isT180(id)).filter((id) => body(id).length === 1), read = new Set();
  const cars = ids.map((id) => ({ id, path: path.join(dir, id), name: isProto(id) || isNovice(id) ? nameOf(id) : id, brand: 'T-180', matched: ['id'], proto: isProto(id), novice: isNovice(id), skins: subs(path.join(dir, id, 'skins')).map((s) => ({ id: s, name: s, preview: null, livery: null })) }));
  const lies = (p) => { const x = path.resolve(p), k = path.relative(inGame, x); return dir === inGame || k.startsWith('..') || path.isAbsolute(k) ? x : path.join(dir, k); };   // the hub asks by the game's own folders; in a copy kept the cars lie elsewhere
  const files = (p) => { const car = cars.find((c) => c.path === lies(p)); if (!car) throw refuse('not one of the cars'); const r = { kn5: path.join(car.path, body(car.id)[0]), skins: {} };
    for (const s of car.skins) { const d = path.join(car.path, 'skins', s.id); r.skins[s.id] = fs.readdirSync(d).filter((f) => PICT.includes(ext(f)) || f.toLowerCase() === 'ext_config.ini').sort().map((f) => path.join(d, f)); }
    [path.join(car.path, 'extension', 'car_coordinates.lua'), path.join(car.path, 'ui', 'ui_car.json')].filter((x) => fs.existsSync(x)).forEach((x) => read.add(x));   // the two texts the app lets the hub read
    [r.kn5, ...Object.values(r.skins).flat()].forEach((f) => read.add(f)); return r; };
  return { cars, files, bytes: (p) => { const f = lies(p); if (!read.has(f)) throw refuse('not a file of the cars'); return fs.readFileSync(f); } };
}

async function openHub({ root, ac = '', protos = false, cars = 14, carDraws = 1, px = [1600, 900], scale = 1, date, hold = false, still = true, inject = '', flags = [], before = null, patches = [], port = 0, anew = false, rush = false, log = () => {} }) {   // port: 0 any free one. What a browser keeps (files, shaders) it keeps for one address, so a second opening that is to find it needs the first one's (hub.port)
  if (!isHub(root)) throw refuse(root + ' is not a T-180 checkout: no app/home/world there');
  const errors = [], missing = [], faults = [], applied = new Set(), car = boxCar(root, carDraws), real = ac ? realCars(ac, protos) : null;
  if (anew) patches = [...patches, ...A.PATCHES]; const versions = new Map(); let version = 0;
  const files = {}, twice = new Set(), gave = (rel, b) => { const f = rel.replace(/\\/g, '/'), sha = crypto.createHash('sha1').update(b).digest('hex'); if (files[f] && files[f] !== sha) twice.add(f); files[f] = sha; }, served = () => ({ files, missing: missing.map((u) => u.replace(/^\//, '')), twice: [...twice] });
  for (const f of ['src/export/kn5write.js', 'src-tauri/tauri.conf.json']) { const p = path.join(root, f); if (fs.existsSync(p)) gave(f, fs.readFileSync(p)); }   // read here and not asked for by the page
  let csp = '';
  try { csp = Object.entries(JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8')).app.security.csp).map(([k, v]) => `${k} ${v}`).join('; '); } catch (e) { if (e.code !== 'ENOENT') throw e; log('note: no app settings in the checkout, so the page runs without its content policy'); }
  const srv = http.createServer((q, s) => {
    const url = decodeURIComponent(q.url.split('?')[0]), send = (c, t, b) => { s.writeHead(c, { 'content-type': t, 'cache-control': 'no-store' }); s.end(b); };
    if (url === '/__page.html') { if (csp) s.setHeader('content-security-policy', csp); return send(200, 'text/html', PAGE); }
    if (url === '/__page.js') return send(200, 'text/javascript', pageJs(cars, !!real, rush));
    if (url.startsWith('/__real/') && real) { const ask = new URL(q.url, 'http://x').searchParams, f = ask.get('path'), side = Number(ask.get('side') || 0);   // side: a car not chosen wears small pictures, by the app's own rule
      try { return url === '/__real/cars' ? send(200, 'application/json', JSON.stringify({ ac_root: ac, cars: real.cars })) : url === '/__real/car' ? send(200, 'application/json', JSON.stringify(real.files(f))) : send(200, 'application/octet-stream', ((b) => (side ? shrinkDds(b, side) : b))(real.bytes(f))); } catch (e) { errors.push('a car could not be read: ' + e.message); return send(403, 'text/plain', ''); } }
    if (url === '/__served') return send(200, 'application/json', JSON.stringify(served()));
    // files that are to be read again: each gets a new address, and what was given of them before is forgotten
    if (url === '/__anew' && anew && q.method === 'POST') { let t = ''; q.on('data', (d) => { t += d; }).on('end', () => { try { const { again = [], forget = [] } = JSON.parse(t); version++; for (const f of again) versions.set(f, version); for (const f of [...again, ...forget]) { delete files[f]; twice.delete(f); } send(200, 'application/json', JSON.stringify(Object.fromEntries(versions))); } catch (e) { send(400, 'text/plain', String(e.message)); } }); return; }
    if (url === '/__car.kn5') return send(200, 'application/octet-stream', car);
    const p = path.resolve(root, '.' + url), rel = path.relative(root, p); if (rel.startsWith('..') || path.isAbsolute(rel)) return send(403, 'text/plain', '');
    fs.readFile(p, (e, b) => {
      if (e) { missing.push(url); return send(404, 'text/plain', ''); }
      gave(rel, b);
      for (const c of [...PATCHES, ...patches]) if (url.endsWith(c.file) && (c.id || hold || !c.needed)) { const t = b.toString().replace(/\r\n/g, '\n'), n = t.split(c.from).length - 1; if (n === 1) { b = Buffer.from(t.replace(c.from, () => c.to)); if (c.id) applied.add(c.id); } else if (c.needed) faults.push(`${c.file} has the line "${c.from.trim()}" ${n} times and not once, so the cameras cannot be held`); }
      if (versions.size) { const t = b.toString(), v = A.versioned(t, rel.replace(/\\/g, '/'), versions); if (v !== t) b = Buffer.from(v); }
      send(200, TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', b);
    });
  });
  await new Promise((r, no) => { srv.once('error', no); srv.listen(port, '127.0.0.1', r); });
  let browser = null;
  const close = async () => { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } };
  try {
    browser = await launch(px, flags); const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(String((e && e.message) || e).slice(0, 400)));
    page.on('console', (m) => { if (['error', 'warn', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text().slice(0, 400)}`); });
    if (still) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // no glide, no slow turn
    await page.setViewport({ width: px[0], height: px[1], deviceScaleFactor: scale });
    if (anew) await page.evaluateOnNewDocument(A.IN_PAGE);
    if (inject) await page.evaluateOnNewDocument(inject);
    if (before) await before(page);   // still blank: nothing of the hub has been asked for yet
    await page.goto(`http://127.0.0.1:${srv.address().port}/__page.html${date ? '?solarClock=' + encodeURIComponent(date) : ''}`, { waitUntil: 'load' });
    const why = () => [...faults, ...errors].slice(0, 8).join('\n');
    await page.waitForFunction(() => window.__ready || window.__failed, { timeout: 240000, polling: 200 }).catch(() => { throw new Error('the hub did not open in 240 s\n' + why()); });
    const failed = await page.evaluate(() => window.__failed); if (failed || faults.length) throw new Error(`the hub did not open: ${failed || ''}\n${why()}`);
    const world = await page.evaluate(() => { window.__home.selectCar(window.__home.state.cars[0].id); const W = window.__W, i = W.solar && W.solar.info(); return { n: W.n, backend: W.backend, info: i && JSON.parse(JSON.stringify(i)) }; });
    return { page, browser, world, port: srv.address().port, errors, missing, close, served: async () => served(), applied: () => [...applied], refused: () => page.evaluate(() => window.__refused || []) };
  } catch (e) { await close(); throw e; }
}
module.exports = { realCars, openHub, isHub, launch, puppeteer: findPuppeteer, boxCar, FRAME };
