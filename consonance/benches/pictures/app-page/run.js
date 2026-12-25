'use strict';
/* app-page: pictures of a page of the app, at any window size and after any steps. The checkout is served on this machine only and never written. */
const fs = require('fs'), path = require('path'), http = require('http');
const { launch } = require('../../lib/hubworld.js');
const { refuse, list } = require('../../lib/tree.js');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const WAIT = 90000, NAME = /^[\w-]+$/, VERBS = ['click', 'type', 'key', 'wait', 'until', 'gone', 'read', 'shot', 'eval', 'press', 'move', 'drag', 'hold', 'down', 'up', 'record', 'cut'];
const spot = (s) => { const m = /^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/.exec(s); if (!m) throw refuse('steps: a point is <x>,<y> in the window, not ' + s); return [Number(m[1]), Number(m[2])]; };

const sizesOf = (s) => list(s).map((x) => { const m = /^(\d{2,4})x(\d{2,4})$/.exec(x); if (!m) throw refuse('sizes: <wide>x<high>, not ' + x); return [Number(m[1]), Number(m[2])]; });
/** "click #a; shot one" -> [{ verb, what, words? }] */
function stepsOf(s) {
  const steps = String(s).split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
    const [, verb, rest] = /^(\S+)\s*([\s\S]*)$/.exec(x);
    if (!VERBS.includes(verb)) throw refuse(`steps: there is no "${verb}"; there are ${VERBS.join(', ')}`);
    if (!rest && verb !== 'up' && verb !== 'cut') throw refuse(`steps: ${verb} what?`);
    if ((verb === 'shot' || verb === 'record') && !NAME.test(rest)) throw refuse('steps: a ' + (verb === 'shot' ? 'shot' : 'film') + ' is named with letters, digits, - and _, not ' + rest);
    if (verb === 'wait' && !(Number(rest) >= 0 && Number(rest) <= WAIT)) throw refuse('steps: wait takes milliseconds, at most ' + WAIT);
    if (verb === 'type') { const i = rest.lastIndexOf(' = '); if (i < 0) throw refuse('steps: type <selector> = <words>'); return { verb, what: rest.slice(0, i).trim(), words: rest.slice(i + 3) }; }
    if (verb === 'until') { const i = rest.indexOf(' has '); return i < 0 ? { verb, what: rest } : { verb, what: rest.slice(0, i).trim(), words: rest.slice(i + 5).trim() }; }
    if (verb === 'hold') { const m = /^(\S+)\s+(\d+)$/.exec(rest); if (!m || Number(m[2]) > WAIT) throw refuse(`steps: hold <key>, or <key>+<key>, and the milliseconds, at most ${WAIT}`); return { verb, what: rest, keys: m[1].split('+'), ms: Number(m[2]) }; }
    if (verb === 'press' || verb === 'move' || verb === 'down') return { verb, what: rest, at: [spot(rest)] };
    if (verb === 'drag') { const at = rest.split(' to ').map(spot); if (at.length < 2) throw refuse('steps: drag <x>,<y> to <x>,<y>'); return { verb, what: rest, at }; }
    return { verb, what: rest };
  });
  if (!steps.some((x) => ['shot', 'read', 'eval', 'record'].includes(x.verb))) throw refuse('steps: nothing would come out; add a shot, a read or an eval');
  return steps;
}

/** Runs in the page before its own scripts: the app's own side, as far as saved tracks go. Kept for the run in the tab's session, so it outlives a change of page. A page in a folder below the app's own (the hub's) keeps its own stand-in. */
function standIn() {
  if (!/\/app\/[^/]+$/.test(location.pathname)) return;
  const all = () => JSON.parse(sessionStorage.getItem('__saves') || '{}'), put = (k, v) => { const a = all(); if (v === null) delete a[k]; else a[k] = v; sessionStorage.setItem('__saves', JSON.stringify(a)); }, get = (k) => { const v = all()[k]; return v === undefined ? null : v; };
  const does = {
    save_track: (a) => put('track/' + a.name, a.text), open_track: (a) => { const t = get('track/' + a.name); if (t === null) throw new Error('no such track: ' + a.name); return t; },
    list_tracks: () => Object.keys(all()).filter((k) => k.startsWith('track/')).map((k) => k.slice(6)), save_undo: (a) => put('undo/' + a.name, a.text), open_undo: (a) => get('undo/' + a.name),
    save_autosave: (a) => put('autosave', a.text), open_autosave: () => get('autosave'), clear_autosave: () => put('autosave', null), list_pieces: () => [], list_track_backups: () => [], environments_here: () => new URLSearchParams(location.search).getAll('here'),
  };
  window.__TAURI__ = { core: { invoke: async (cmd, args) => (does[cmd] ? does[cmd](args || {}) : null) } };
}

/** Runs before the page's own scripts: whatever sounds is also kept for a film (record), though the browser itself is muted. */
function earOn() {
  const was = AudioNode.prototype.connect, ears = window.__ears = new Map(); AudioNode.prototype.connect = function (to, ...more) { if (to === this.context.destination && this.context.createMediaStreamDestination) { let ear = ears.get(this.context); if (!ear) ears.set(this.context, ear = this.context.createMediaStreamDestination()); was.call(this, ear); } return was.call(this, to, ...more); };
}
/** The largest canvas on the page and what sounds, filmed as they run, in real time. */
function filmOn() {
  const all = []; const look = (r) => { for (const e of r.querySelectorAll('*')) { if (e.tagName === 'CANVAS') all.push(e); if (e.shadowRoot) look(e.shadowRoot); } }; look(document); const c = all.sort((a, b) => b.width * b.height - a.width * a.height)[0]; if (!c) throw new Error('no canvas to film');
  const v = c.captureStream(60), ears = [...window.__ears.values()], tracks = [...v.getVideoTracks()]; if (ears.length) { const x = ears[0].context, mix = x.createMediaStreamDestination(); for (const e of ears) if (e.context === x) x.createMediaStreamSource(e.stream).connect(mix); tracks.push(...mix.stream.getAudioTracks()); }
  const type = ['video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus'].find((t) => MediaRecorder.isTypeSupported(t)), rec = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: 24e6 }), parts = []; let n = 0, on = true; const tick = () => { n++; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); const t0 = performance.now();
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); }; rec.start(500); window.__cut = () => new Promise((ok) => { rec.onstop = async () => { on = false; const s = (performance.now() - t0) / 1000, b = await new Blob(parts).arrayBuffer(); const u = new Uint8Array(b); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); ok({ data: btoa(t), s, n, type, sound: ears.length > 0, size: [c.width, c.height] }); }; rec.stop(); });
}

/** Runs in the hub's page before its own scripts: its made-up cars (?demo=ok) give way to the game's, through this bench's own server. */
function gameCars() {
  let demo; const get = async (what, q) => { const r = await fetch('/__game/' + what + '?' + new URLSearchParams(q)); if (!r.ok) throw new Error('refused: ' + JSON.stringify(q)); return r; };
  Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => demo, set: (make) => { demo = (kind) => { const d = make(kind), was = d.invoke.bind(d); d.invoke = async (cmd, a) => {
    if (cmd === 'home_scan') return { ...(await was(cmd, a)), ...(await (await get('scan', {})).json()) }; if (cmd === 'world_car') return (await get('car', { path: a.path })).json();
    if (cmd === 'world_read') return (await get('read', { path: a.path, ...(a.len ? { from: a.from || 0, len: a.len } : {}) })).arrayBuffer(); return was(cmd, a); }; return d; }; } });
}
/** The cars of a game folder, read only: their pictures, model, sound bank and two plain files, and nothing else of them. One whose folder ends in _d1 is never looked into. */
function carsOf(game, want) {
  const dir = path.join(path.resolve(game), 'content', 'cars'), PICT = /\.(dds|png|jpe?g)$/i; if (!fs.existsSync(dir)) throw refuse('no content/cars in ' + game);
  const nameOf = (d, id) => { try { return JSON.parse(fs.readFileSync(path.join(d, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, '').replace(/[\u0000-\u001f]+/g, ' ')).name || id; } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return id; throw e; } };
  const bodies = (d) => fs.readdirSync(d).filter((f) => /\.kn5$/i.test(f) && !/^collider/i.test(f)), sub = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
  const cars = sub(dir).filter((id) => !/_d1$/i.test(id) && want.test(id) && bodies(path.join(dir, id)).length === 1).map((id) => { const d = path.join(dir, id); return { id, path: d, name: nameOf(d, id), brand: 'T-180', matched: ['id'], skins: sub(path.join(d, 'skins')).map((s) => ({ id: s, name: s, preview: null, livery: null })) }; });
  if (!cars.length) throw refuse(`no car in ${game} matches ${want}`); const may = new Set(), files = new Map();
  for (const c of cars) { const r = { kn5: path.join(c.path, bodies(c.path)[0]), skins: {} }; for (const s of c.skins) { const d = path.join(c.path, 'skins', s.id); r.skins[s.id] = fs.readdirSync(d).filter((f) => PICT.test(f)).sort().map((f) => path.join(d, f)); } files.set(c.path, r);
    for (const f of [r.kn5, ...Object.values(r.skins).flat(), path.join(c.path, 'extension', 'car_coordinates.lua'), path.join(c.path, 'ui', 'ui_car.json'), path.join(c.path, 'sfx', c.id + '.bank')]) may.add(f); }
  return (what, q) => { if (what === 'scan') return JSON.stringify({ ac_root: path.resolve(game), cars }); const p = path.resolve(q.get('path') || ''); if (what === 'car') return files.has(p) ? JSON.stringify(files.get(p)) : null; if (!may.has(p) || !fs.existsSync(p)) return null; if (!q.get('len')) return fs.readFileSync(p);
    // a piece, as the app sends it: eight bytes that say so, the whole length, the piece
    const fd = fs.openSync(p, 'r'); try { const all = fs.fstatSync(fd).size, from = Number(q.get('from')), b = Buffer.alloc(16 + Math.max(0, Math.min(Number(q.get('len')), all - from))); Buffer.from('\0T180pc\0', 'latin1').copy(b); b.writeBigUInt64LE(BigInt(all), 8); fs.readSync(fd, b, 16, b.length - 16, from); return b; } finally { fs.closeSync(fd); } };
}

function serve(root, game) {
  const srv = http.createServer((q, s) => {
    let p; try { p = path.normalize(path.join(root, decodeURIComponent(q.url.split('?')[0]))); } catch (e) { s.writeHead(400); s.end(); return; }
    if (game && q.url.startsWith('/__game/')) { const u = new URL(q.url, 'http://x'), b = game(u.pathname.slice(8), u.searchParams); s.writeHead(b === null ? 403 : 200, { 'cache-control': 'no-store' }); s.end(b === null ? '' : b); return; }
    if (!p.startsWith(root + path.sep)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); });
  });
  return new Promise((ok, no) => { srv.once('error', no); srv.listen(0, '127.0.0.1', () => ok(srv)); });
}

async function visit({ browser, base, size, look, inputs, steps, out, pre, log }) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), tag = `${pre}${size[0]}x${size[1]}`; let bad = 0, film = null;
  page.on('pageerror', (e) => { bad++; log(`${tag}: the page threw: ${String((e && e.message) || e).slice(0, 300)}`); });
  page.on('console', (m) => { if (m.type() === 'error') log(`${tag}: ${m.text().slice(0, 300)}`); });
  try {
    await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
    if (inputs.saves === 'yes') await page.evaluateOnNewDocument(standIn);
    if (inputs.game) await page.evaluateOnNewDocument(gameCars);
    if (steps.some((x) => x.verb === 'record')) await page.evaluateOnNewDocument(earOn);
    if (look) await page.evaluateOnNewDocument((v) => { try { localStorage.setItem('t180.settings.theme', JSON.stringify(v)); } catch (e) { /* a blank page has none */ } }, look);
    await page.goto(base + inputs.page.replace(/^\//, ''), { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    for (const st of steps) {
      const { verb, what, words } = st;
      try {
        // clicks are the page's own, at the thing itself, so one that something else covers is still a click; what is seen is for the picture to show
        if (verb === 'click') await page.$eval(what, (e) => e.click());
        else if (verb === 'type') await page.$eval(what, (e, v) => { e.focus(); e.value = v; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }, words);
        else if (verb === 'key') await page.keyboard.press(what);
        else if (verb === 'press') await page.mouse.click(...st.at[0]);
        else if (verb === 'down') { await page.mouse.move(...st.at[0]); await page.mouse.down(); }
        else if (verb === 'up') await page.mouse.up();
        else if (verb === 'move') await page.mouse.move(...st.at[0], { steps: 8 });
        else if (verb === 'drag') { await page.mouse.move(...st.at[0]); await page.mouse.down(); for (const p of st.at.slice(1)) await page.mouse.move(...p, { steps: 12 }); await page.mouse.up(); }
        // a held key comes again and again, as the keyboard sends it: a page may let go of one that has gone quiet
        else if (verb === 'hold') { const end = Date.now() + st.ms; try { do { for (const k of st.keys) await page.keyboard.down(k); await new Promise((r) => setTimeout(r, 30)); } while (Date.now() < end); } finally { for (const k of st.keys) await page.keyboard.up(k); } }
        else if (verb === 'record') { await page.evaluate(filmOn); film = what; }
        else if (verb === 'cut') { if (!film) throw new Error('nothing is being filmed'); const r = await page.evaluate(() => window.__cut()), file = path.join(out, `${pre}${film}_${size[0]}x${size[1]}.webm`); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); film = null; log(`${file}: ${r.s.toFixed(1)} s, ${(r.n / r.s).toFixed(0)} pictures a second drawn, ${r.size.join(' x ')}, ${r.sound ? 'with its sound' : 'NO SOUND: nothing had sounded when it began'}`); }
        else if (verb === 'wait') await new Promise((r) => setTimeout(r, Number(what)));
        else if (verb === 'until') await page.waitForFunction((s, w) => { const e = document.querySelector(s); return !!e && (!w || e.textContent.includes(w)); }, { timeout: WAIT, polling: 200 }, what, words || '');
        else if (verb === 'gone') await page.waitForFunction((s) => !document.querySelector(s), { timeout: WAIT, polling: 200 }, what);
        else if (verb === 'read') log(`${tag}: ${what}: ${await page.$eval(what, (e) => (e.value !== undefined && e.value !== '' ? String(e.value) : e.textContent).trim())}`);
        else if (verb === 'eval') log(`${tag}: ${what.slice(0, 60)}: ${JSON.stringify(await page.evaluate(what))}`);
        else { const file = path.join(out, `${pre}${what}_${size[0]}x${size[1]}.png`), on = inputs.part ? await page.$(inputs.part) : page; if (!on) throw new Error('no ' + inputs.part + ' on the page'); await on.screenshot({ path: file }); log(file); }
      } catch (e) { log(`${tag}: ${verb} ${what}: ${String(e.message || e).slice(0, 300)}`); return false; }
    }
    return !bad;
  } finally { await ctx.close(); }
}

async function run({ inputs, out, log }) {
  const sizes = sizesOf(inputs.sizes), steps = stepsOf(inputs.steps), trees = [['', inputs.checkout], ...(inputs.before ? [['before_', inputs.before]] : [])].map(([pre, d]) => [pre, path.resolve(d)]);
  if (!sizes.length) throw refuse('sizes: at least one');
  for (const [, d] of trees) if (!fs.existsSync(path.join(d, inputs.page.replace(/[?#].*$/, '')))) throw refuse(`no ${inputs.page.replace(/[?#].*$/, '')} in ${d}`);
  fs.mkdirSync(out, { recursive: true });
  let good = true;
  const game = inputs.game ? carsOf(inputs.game, new RegExp(inputs.cars || 't180', 'i')) : null;
  for (const [pre, root] of trees) {
    const srv = await serve(root, game); let browser = null;
    try {
      browser = await launch(sizes[0]);
      for (const size of sizes) good = await visit({ browser, base: `http://127.0.0.1:${srv.address().port}/`, size, look: inputs.look, inputs, steps, out, pre, log }) && good;
    } finally { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } }
  }
  return good ? 0 : 1;
}
module.exports = { run, stepsOf, sizesOf, leftIn: () => [] };
