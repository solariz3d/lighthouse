'use strict';
/* app-page: pictures of a page of the app, at any window size and after any steps. The checkout is served on this machine only and never written. */
const fs = require('fs'), path = require('path'), http = require('http');
const { launch } = require('../../lib/hubworld.js');
const { refuse, list } = require('../../lib/tree.js');
const { film } = require('../../lib/pagefilm.js');
const { skinsOf } = require('./skins.js');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const WAIT = 90000, NAME = /^[\w-]+$/, VERBS = ['click', 'type', 'key', 'wait', 'until', 'gone', 'read', 'shot', 'eval', 'press', 'move', 'drag', 'hold', 'down', 'up', 'wheel', 'write', 'file', 'film', 'cut', 'run', 'keydown', 'keyup', 'listen'], WITH = { ctrl: 'Control', shift: 'Shift', alt: 'Alt' };
const spot = (s) => { const m = /^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/.exec(s); if (!m) throw refuse('steps: a point is <x>,<y> in the window, not ' + s); return [Number(m[1]), Number(m[2])]; };

const sizesOf = (s) => list(s).map((x) => { const m = /^(\d{2,4})x(\d{2,4})$/.exec(x); if (!m) throw refuse('sizes: <wide>x<high>, not ' + x); return [Number(m[1]), Number(m[2])]; });
/** "click #a; shot one" -> [{ verb, what, words? }] */
function stepsOf(s, film = false) {
  const steps = String(s).split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
    const [, verb, rest] = /^(\S+)\s*([\s\S]*)$/.exec(x);
    if (!VERBS.includes(verb)) throw refuse(`steps: there is no "${verb}"; there are ${VERBS.join(', ')}`);
    if (verb === 'wheel') { const m = /^(-?\d{1,2})( shift)?$/.exec(rest); if (!m) throw refuse('steps: wheel <clicks>, up is above 0, with shift after it if that key is held'); return { verb, what: rest, n: Number(m[1]), shift: !!m[2] }; }
    if (verb === 'file') { const i = rest.lastIndexOf(' = '); if (i < 0) throw refuse('steps: file <selector> = <a picture\'s path>'); return { verb, what: rest.slice(0, i).trim(), words: rest.slice(i + 3).trim() }; }
    if (verb === 'film' && !NAME.test(rest)) throw refuse('steps: a film is named with letters, digits, - and _');
    if (!rest && verb !== 'up' && verb !== 'cut') throw refuse(`steps: ${verb} what?`);
    if (verb === 'shot' && !NAME.test(rest)) throw refuse('steps: a shot is named with letters, digits, - and _, not ' + rest);
    if (verb === 'wait' && !(Number(rest) >= 0 && Number(rest) <= WAIT)) throw refuse('steps: wait takes milliseconds, at most ' + WAIT);
    if (verb === 'type') { const i = rest.lastIndexOf(' = '); if (i < 0) throw refuse('steps: type <selector> = <words>'); return { verb, what: rest.slice(0, i).trim(), words: rest.slice(i + 3) }; }
    if (verb === 'until') { const i = rest.indexOf(' has '); return i < 0 ? { verb, what: rest } : { verb, what: rest.slice(0, i).trim(), words: rest.slice(i + 5).trim() }; }
    if (verb === 'hold') { const m = /^(\S+)\s+(\d+)$/.exec(rest); if (!m || Number(m[2]) > WAIT) throw refuse(`steps: hold <key>, or <key>+<key>, and the milliseconds, at most ${WAIT}`); return { verb, what: rest, keys: m[1].split('+'), ms: Number(m[2]) }; }
    if (verb === 'press') { const [, p, more] = /^(\S+)\s*(.*)$/.exec(rest), w = more.split(/\s+/).filter(Boolean), bad = w.find((x) => x !== 'right' && x !== 'twice' && !WITH[x]); if (bad) throw refuse(`steps: press <x>,<y>, and after it right, twice, ctrl, shift or alt, not ${bad}`); return { verb, what: rest, at: [spot(p)], right: w.includes('right'), twice: w.includes('twice'), keys: w.map((x) => WITH[x]).filter(Boolean) }; }
    if (verb === 'move' || verb === 'down') return { verb, what: rest, at: [spot(rest)] };
    if (verb === 'drag') { const at = rest.split(' to ').map(spot); if (at.length < 2) throw refuse('steps: drag <x>,<y> to <x>,<y>'); return { verb, what: rest, at }; }
    return { verb, what: rest };
  });
  if (!film && !steps.some((x) => ['shot', 'read', 'eval', 'run', 'film', 'listen'].includes(x.verb))) throw refuse('steps: nothing would come out; add a shot, a read or an eval');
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

/** Runs in the hub's page before its own scripts: its made-up cars (?demo=ok) give way to the game's, through this bench's own server. */
function gameCars() {
  let demo; const get = async (what, q) => { const r = await fetch('/__game/' + what + '?' + new URLSearchParams(q)); if (!r.ok) throw new Error('refused: ' + JSON.stringify(q)); return r; };
  Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => demo, set: (make) => { demo = (kind) => { const d = make(kind), was = d.invoke.bind(d); d.invoke = async (cmd, a, o) => {
    if (window.__skins && (/^(skin|designs?)_/.test(cmd) || cmd === 'stage_files')) { const r = await fetch('/__skin/' + cmd, { method: 'POST', body: a instanceof Uint8Array ? a : JSON.stringify(a || {}), headers: (o && o.headers) || {} }); if (!r.ok) throw new Error(await r.text()); return cmd === 'skin_layers' || cmd === 'design_read' ? r.arrayBuffer() : r.json(); }
    if (cmd === 'home_scan') return { ...(await was(cmd, a)), ...(await (await get('scan', {})).json()) }; if (cmd === 'world_car') return (await get('car', { path: a.path })).json();
    if (cmd === 'world_read') return (await get('read', { path: a.path, ...(a.len ? { from: a.from || 0, len: a.len } : {}) })).arrayBuffer(); return was(cmd, a); }; return d; }; } });
}
/** The cars of a game folder, read only: their pictures, model, sound bank and two plain files, and nothing else of them. One whose folder ends in _d1 is never looked into. */
function carsOf0(game, want) {
  const dir = path.join(path.resolve(game), 'content', 'cars'), PICT = /\.(dds|png|jpe?g)$/i; if (!fs.existsSync(dir)) throw refuse('no content/cars in ' + game);
  const nameOf = (d, id) => { try { return JSON.parse(fs.readFileSync(path.join(d, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, '').replace(/[\u0000-\u001f]+/g, ' ')).name || id; } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return id; throw e; } };
  const bodies = (d) => fs.readdirSync(d).filter((f) => /\.kn5$/i.test(f) && !/^collider/i.test(f)), sub = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
  // (a proto and the beginners' car are marked as the app marks them: a part of the folder's name and a tag, both)
  const tagged = (d) => { try { return (JSON.parse(fs.readFileSync(path.join(d, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, '').replace(/[\u0000-\u001f]+/g, ' ')).tags || []).some((x) => String(x).trim().toUpperCase() === 'WRL'); } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return false; throw e; } };
  const kindOf = (d, id) => { const parts = id.toLowerCase().split('_'), k = parts.includes('proto') ? 'proto' : parts.includes('s125') ? 'novice' : null; return k && !/t180/i.test(id) && tagged(d) ? { [k]: true } : {}; };
  const cars = sub(dir).filter((id) => !/_d1$/i.test(id) && want.test(id) && bodies(path.join(dir, id)).length === 1).map((id) => { const d = path.join(dir, id); return { id, path: d, name: nameOf(d, id), brand: 'T-180', matched: ['id'], ...kindOf(d, id), skins: sub(path.join(d, 'skins')).map((s) => ({ id: s, name: s, preview: null, livery: null })) }; });
  if (!cars.length) throw refuse(`no car in ${game} matches ${want}`); const may = new Set(), files = new Map();
  for (const c of cars) { const r = { kn5: path.join(c.path, bodies(c.path)[0]), skins: {} }; for (const s of c.skins) { const d = path.join(c.path, 'skins', s.id); r.skins[s.id] = fs.readdirSync(d).filter((f) => PICT.test(f) || /^(ext_config\.ini|t180_stickers\.kn5)$/i.test(f)).sort().map((f) => path.join(d, f)); } files.set(c.path, r);
    for (const f of [r.kn5, ...Object.values(r.skins).flat(), path.join(c.path, 'extension', 'car_coordinates.lua'), path.join(c.path, 'ui', 'ui_car.json'), path.join(c.path, 'sfx', c.id + '.bank')]) may.add(f); }
  return { cars, may, files };
}
function carsOf(game, want) {
  const { cars, may, files } = carsOf0(game, want);
  const again = fs.existsSync(path.join(path.resolve(game), 'STANDIN'));   // a stand-in may get a new skin while the page is open: it is looked at afresh each time
  return (what, q) => { if (again && (what === 'scan' || what === 'car')) { const now = carsOf0(game, want); if (what === 'scan') return JSON.stringify({ ac_root: path.resolve(game), cars: now.cars }); for (const [k, v] of now.files) files.set(k, v); for (const f of now.may) may.add(f); }
    if (what === 'scan') return JSON.stringify({ ac_root: path.resolve(game), cars }); const p = path.resolve(q.get('path') || ''); if (what === 'car') return files.has(p) ? JSON.stringify(files.get(p)) : null; if (!may.has(p) || !fs.existsSync(p)) return null; if (!q.get('len')) return fs.readFileSync(p);
    // a piece, as the app sends it: eight bytes that say so, the whole length, the piece
    const fd = fs.openSync(p, 'r'); try { const all = fs.fstatSync(fd).size, from = Number(q.get('from')), b = Buffer.alloc(16 + Math.max(0, Math.min(Number(q.get('len')), all - from))); Buffer.from('\0T180pc\0', 'latin1').copy(b); b.writeBigUInt64LE(BigInt(all), 8); fs.readSync(fd, b, 16, b.length - 16, from); return b; } finally { fs.closeSync(fd); } };
}

/** Runs in the hub's page before its own scripts: what its Content page asks for comes out of a written answer (contentOf), the rest from what was there. */
function realContent() {
  let demo = window.T180HomeDemo; const get = async (what, q = {}) => { const r = await fetch('/__content/' + what + '?' + new URLSearchParams(q)); if (!r.ok) throw new Error('refused: ' + JSON.stringify(q)); return r; };
  const under = Object.getOwnPropertyDescriptor(window, 'T180HomeDemo');   // the game's cars, where they are asked for too
  Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => demo, set: (make) => { if (under && under.set) { under.set(make); make = under.get(); } demo = (kind) => { const d = make(kind), was = d.invoke.bind(d); d.invoke = async (cmd, a) => {
    if (cmd === 'home_scan') return { ...(await was(cmd, a)), tracks: await (await get('tracks')).json() }; if (cmd === 'content_list') return (await get('list')).json();
    if (cmd === 'content_car' || cmd === 'content_track') return (await get(cmd.slice(8), { id: a.id })).json();
    if (cmd === 'content_picture') return /[\\/]content[\\/](cars|tracks)[\\/]/.test(a.path) ? (await get('picture', { path: a.path })).arrayBuffer() : was(cmd, a); return was(cmd, a); }; return d; }; } });
}
/** The answers of the app's own reader (T-180 src-tauri/src/content.rs, its ignored test `probe` writes them): only the pictures named in them are served, read only, and nothing of a car whose folder ends in _d1. */
function contentOf(file) {
  let j; try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw refuse(`content: ${file} is not the app's answers (${e.message})`); }
  if (!j.list || !Array.isArray(j.cars) || !Array.isArray(j.tracks)) throw refuse(`content: ${file} has no list, cars and tracks`);
  const mine = (c) => !/_d1$/i.test(c.id), cars = j.cars.filter(mine), may = new Set([...cars.flatMap((c) => c.skins), ...j.tracks.flatMap((t) => t.layouts)].flatMap((x) => [x.preview, x.livery, x.outline]).filter(Boolean));
  const say = { list: { ...j.list, cars: j.list.cars.filter(mine) }, tracks: j.tracks.filter((t) => t.kind === 't180') };
  return (what, q) => (say[what] ? JSON.stringify(say[what]) : what === 'picture' ? (may.has(q.get('path')) && fs.existsSync(q.get('path')) ? fs.readFileSync(q.get('path')) : null)
    : what === 'car' || what === 'track' ? ((x) => (x ? JSON.stringify(x) : null))((what === 'car' ? cars : j.tracks).find((x) => x.id === q.get('id'))) : null);
}

function serve(root, game, change = null, content = null, skins = null) {   // change(url, bytes) -> bytes: a file as it is served, never on disk; skins: skins.js's, over a stand-in game
  const srv = http.createServer((q, s) => {
    if (skins && q.method === 'POST' && q.url.startsWith('/__skin/')) { const got = []; q.on('data', (d) => got.push(d)).on('end', () => { try { const r = skins(q.url.slice(8), Buffer.concat(got), q.headers['t180-staged'], { id: q.headers['t180-id'], replace: q.headers['t180-replace'] }); s.writeHead(200); s.end(Buffer.isBuffer(r) ? r : JSON.stringify(r)); } catch (e) { s.writeHead(400); s.end(String(e.message)); } }); return; }
    let p; try { p = path.normalize(path.join(root, decodeURIComponent(q.url.split('?')[0]))); } catch (e) { s.writeHead(400); s.end(); return; }
    if (game && q.url.startsWith('/__game/')) { const u = new URL(q.url, 'http://x'), b = game(u.pathname.slice(8), u.searchParams); s.writeHead(b === null ? 403 : 200, { 'cache-control': 'no-store' }); s.end(b === null ? '' : b); return; }
    if (content && q.url.startsWith('/__content/')) { const u = new URL(q.url, 'http://x'), b = content(u.pathname.slice(11), u.searchParams); s.writeHead(b === null ? 403 : 200, { 'cache-control': 'no-store' }); s.end(b === null ? '' : b); return; }
    if (!p.startsWith(root + path.sep)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(change ? change(q.url.split('?')[0], b) : b); });
  });
  return new Promise((ok, no) => { srv.once('error', no); srv.listen(0, '127.0.0.1', () => ok(srv)); });
}

async function visit({ browser, base, size, look, inputs, steps, out, pre, log }) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), tag = `${pre}${size[0]}x${size[1]}`; let bad = 0, rec = null;
  page.on('pageerror', (e) => { bad++; log(`${tag}: the page threw: ${String((e && e.message) || e).slice(0, 300)}`); });
  page.on('console', (m) => { if (m.type() === 'error') log(`${tag}: ${m.text().slice(0, 300)}`); });
  try {
    await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
    if (inputs.saves === 'yes') await page.evaluateOnNewDocument(standIn);
    if (inputs.skins === 'yes') await page.evaluateOnNewDocument(() => { window.__skins = true; });
    if (inputs.game) await page.evaluateOnNewDocument(gameCars);
    if (inputs.content) await page.evaluateOnNewDocument(realContent);
    if (look) await page.evaluateOnNewDocument((v) => { try { localStorage.setItem('t180.settings.theme', JSON.stringify(v)); } catch (e) { /* a blank page has none */ } }, look);
    const walk = async () => {
    await page.goto(base + inputs.page.replace(/^\//, ''), { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const one = async (st) => {
      const { verb, what, words } = st;
      try {
        // clicks are the page's own, at the thing itself, so one that something else covers is still a click; what is seen is for the picture to show
        if (verb === 'click') await page.$eval(what, (e) => e.click());
        else if (verb === 'type') await page.$eval(what, (e, v) => { e.focus(); e.value = v; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }, words);
        else if (verb === 'key') await page.keyboard.press(what);
        else if (verb === 'press') { for (const k of st.keys) await page.keyboard.down(k); try { await page.mouse.click(...st.at[0], { button: st.right ? 'right' : 'left', count: st.twice ? 2 : 1 }); } finally { for (const k of st.keys) await page.keyboard.up(k); } }
        else if (verb === 'keydown') await page.keyboard.down(what); else if (verb === 'keyup') await page.keyboard.up(what);
        else if (verb === 'listen') await hear(path.resolve(what));
        else if (verb === 'down') { await page.mouse.move(...st.at[0]); await page.mouse.down(); }
        else if (verb === 'up') await page.mouse.up();
        else if (verb === 'wheel') { if (st.shift) await page.keyboard.down('Shift'); for (let k = 0; k < Math.abs(st.n); k++) { await page.mouse.wheel({ deltaY: st.n > 0 ? -120 : 120 }); await new Promise((r) => setTimeout(r, 40)); } if (st.shift) await page.keyboard.up('Shift'); }
        else if (verb === 'write') await page.keyboard.type(what, { delay: 60 });   // into whatever has the focus, a key at a time
        else if (verb === 'file') { const h = await page.$(what); if (!h) throw new Error('not on the page'); await h.uploadFile(path.resolve(words)); }
        else if (verb === 'film') { if (rec) await rec.stop(); const file = path.join(out, `${pre}${what}_${size[0]}x${size[1]}.webm`); rec = await page.screencast({ path: file }); log(file); }
        else if (verb === 'cut') { if (rec) await rec.stop(); rec = null; }
        else if (verb === 'move') await page.mouse.move(...st.at[0], { steps: 8 });
        else if (verb === 'drag') { await page.mouse.move(...st.at[0]); await page.mouse.down(); for (const p of st.at.slice(1)) await page.mouse.move(...p, { steps: 12 }); await page.mouse.up(); }
        // a held key comes again and again, as the keyboard sends it: a page may let go of one that has gone quiet
        else if (verb === 'hold') { const end = Date.now() + st.ms; try { do { for (const k of st.keys) await page.keyboard.down(k); await new Promise((r) => setTimeout(r, 30)); } while (Date.now() < end); } finally { for (const k of st.keys) await page.keyboard.up(k); } }
        else if (verb === 'wait') await new Promise((r) => setTimeout(r, Number(what)));
        else if (verb === 'until') await page.waitForFunction((s, w) => { const e = document.querySelector(s); return !!e && (!w || e.textContent.includes(w)); }, { timeout: WAIT, polling: 200 }, what, words || '');
        else if (verb === 'gone') await page.waitForFunction((s) => !document.querySelector(s), { timeout: WAIT, polling: 200 }, what);
        else if (verb === 'read') log(`${tag}: ${what}: ${await page.$eval(what, (e) => (e.value !== undefined && e.value !== '' ? String(e.value) : e.textContent).trim())}`);
        else if (verb === 'run') log(`${tag}: ${path.basename(what)}: ${JSON.stringify(await page.evaluate(`(async () => {${fs.readFileSync(path.resolve(what), 'utf8')}\n})()`))}`);
        else if (verb === 'eval') log(`${tag}: ${what.slice(0, 60)}: ${JSON.stringify(await page.evaluate(what))}`);
        else { const file = path.join(out, `${pre}${what}_${size[0]}x${size[1]}.png`), on = inputs.part ? await page.$(inputs.part) : page; if (!on) throw new Error('no ' + inputs.part + ' on the page'); await on.screenshot({ path: file }); log(file); }
      } catch (e) { log(`${tag}: ${verb} ${what}: ${String(e.message || e).slice(0, 300)}`); return false; }
      return true;
    };
    // steps from somebody who looks before each: <folder>/1.txt, 2.txt ... each done as it comes, then <n>.done with what the log got; a file with only the word end is the last, and so is a quarter of an hour of nothing
    const hear = async (dir) => { fs.mkdirSync(dir, { recursive: true }); const say = log;
      for (let n = 1; ; n++) { const f = path.join(dir, `${n}.txt`), since = Date.now(); while (!fs.existsSync(f)) { if (Date.now() - since > 900000) { log(`${tag}: listen: nothing came for a quarter of an hour`); return; } await new Promise((r) => setTimeout(r, 100)); }
        await new Promise((r) => setTimeout(r, 60)); const text = fs.readFileSync(f, 'utf8').replace(/^#.*$/gm, '').replace(/\r?\n/g, ' ').trim(), said = []; if (text === 'end') { fs.writeFileSync(path.join(dir, `${n}.done`), 'end'); return; }
        log = (l) => { said.push(l); say(l); }; try { let list = []; try { list = stepsOf(text, true); if (list.some((x) => x.verb === 'listen')) throw new Error('listen inside listen'); } catch (e) { log(`${tag}: listen: ${e.message}`); } for (const st of list) if (!await one(st)) break; } finally { log = say; } fs.writeFileSync(path.join(dir, `${n}.part`), said.join('\n') + '\n'); fs.renameSync(path.join(dir, `${n}.part`), path.join(dir, `${n}.done`)); } };
    for (const st of steps) if (!await one(st)) return false;
    return true;
    };
    let went = false; if (inputs.film !== 'yes') went = await walk();
    else { const f = await film(await page.createCDPSession(), path.join(out, `${pre}film_${size[0]}x${size[1]}`), async () => { went = await walk(); }, { wide: size[0], high: size[1] }); log(f || `${tag}: no film, the page made fewer than two pictures`); }
    return went && !bad;
  } finally { try { if (rec) await rec.stop(); } finally { await ctx.close(); } }
}

async function run({ inputs, out, log }) {
  const sizes = sizesOf(inputs.sizes), steps = stepsOf(inputs.steps, inputs.film === 'yes'), trees = [['', inputs.checkout], ...(inputs.before ? [['before_', inputs.before]] : [])].map(([pre, d]) => [pre, path.resolve(d)]);
  if (!sizes.length) throw refuse('sizes: at least one');
  for (const [, d] of trees) if (!fs.existsSync(path.join(d, inputs.page.replace(/[?#].*$/, '')))) throw refuse(`no ${inputs.page.replace(/[?#].*$/, '')} in ${d}`);
  fs.mkdirSync(out, { recursive: true });
  let good = true;
  const game = inputs.game ? carsOf(inputs.game, new RegExp(inputs.cars || 't180', 'i')) : null;
  const content = inputs.content ? contentOf(inputs.content) : null;
  for (const [pre, root] of trees) {
    const srv = await serve(root, game, null, content, inputs.skins === 'yes' ? skinsOf(inputs.game) : null); let browser = null;
    try {
      browser = await launch(sizes[0], inputs.rate === 'uncapped' ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []);
      for (const size of sizes) good = await visit({ browser, base: `http://127.0.0.1:${srv.address().port}/`, size, look: inputs.look, inputs, steps, out, pre, log }) && good;
    } finally { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } }
  }
  return good ? 0 : 1;
}
module.exports = { run, stepsOf, sizesOf, serve, gameCars, carsOf, contentOf, leftIn: () => [] };
