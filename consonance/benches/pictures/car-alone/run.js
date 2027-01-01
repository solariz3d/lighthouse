'use strict';
/* car-alone: ONE CAR ON CLEAR GROUND. A car of the game drawn by itself in a plain studio, from any side, in any of its skins, on nothing: a png whose ground is see-through, for a cover, a poster or a sheet.
 * With lines it also writes the same view as directions of the surface, from which outlines can be drawn. The cars are only read; the server answers this machine alone and only for the cars asked for. */
const fs = require('fs'), path = require('path'), http = require('http');
const { launch } = require('../../lib/hubworld.js'), { refuse } = require('../../lib/tree.js');
const num = (k, v, lo, hi) => { const n = Number(v); if (v === '' || !(n >= lo && n <= hi)) throw refuse(`${k} is a number from ${lo} to ${hi}, not ${v}`); return n; };
/** 'name:round,up,fov,lean;...' -> the views */
function viewsOf(s) { return String(s).split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^([a-z0-9_-]+):(.+)$/i.exec(x), q = m ? m[2].split(',').map(Number) : []; if (!m || q.length < 2 || q.length > 4 || !q.every(Number.isFinite)) throw refuse(`a view is name:round,up[,fov[,lean]], not ${x}`); return { name: m[1], round: q[0], up: q[1], fov: q[2] || 24, lean: q[3] || 0 }; }); }
/** 'folder/skin,folder' -> the cars, each with its model and its skin's files */
function carsOf(ac, s) { return String(s).split(',').map((x) => x.trim()).filter(Boolean).map((x) => { const [car, want] = x.split('/'), dir = path.join(ac, 'content', 'cars', car); if (!/^[\w.-]+$/.test(car) || !fs.existsSync(dir)) throw refuse(`no car ${car}`);
  const all = fs.readdirSync(dir).filter((f) => /\.kn5$/i.test(f) && !/^collider/i.test(f)), file = all.find((f) => f.toLowerCase() === `${car}.kn5`.toLowerCase()) || all.sort((a, b) => fs.statSync(path.join(dir, b)).size - fs.statSync(path.join(dir, a)).size)[0]; if (!file) throw refuse(`${car} has no model`);
  const skins = fs.existsSync(path.join(dir, 'skins')) ? fs.readdirSync(path.join(dir, 'skins')) : [], skin = want || skins[0]; if (want && !skins.includes(want)) throw refuse(`${car} has no skin ${want}: ${skins.join(', ')}`);
  return { car, skin, file: path.join(dir, file), files: skin ? fs.readdirSync(path.join(dir, 'skins', skin)).filter((f) => /\.(dds|png|jpe?g)$/i.test(f)).map((f) => path.join(dir, 'skins', skin, f)) : [] }; }); }
async function run({ inputs: s, out, log }) {
  const root = path.resolve(s.checkout), ac = path.resolve(s.game), app = path.join(root, 'app'), views = viewsOf(s.views), cars = carsOf(ac, s.cars), size = num('size', s.size, 200, 4096), exposure = num('bright', s.bright, 0.05, 10), key = num('key', s.key, 0, 20), lines = s.lines === 'yes';
  let light = {}; if (s.light) { try { light = JSON.parse(s.light); } catch { throw refuse('light is JSON, as {"roof":5,"left":7}'); } } if (!views.length || !cars.length) throw refuse('no car, or no view');
  fs.mkdirSync(out, { recursive: true }); const may = new Set(cars.flatMap((c) => [c.file, ...c.files]).map((f) => path.resolve(f).toLowerCase())), three = path.join(app, 'vendor', 'three', 'build');
  const server = http.createServer((q, r) => { const u = new URL(q.url, 'http://x'), send = (b, t) => { r.writeHead(200, { 'content-type': t }); r.end(b); }, no = () => { r.writeHead(404); r.end(); }; try {
    if (u.pathname === '/') return send(fs.readFileSync(path.join(__dirname, 'studio.txt')), 'text/html'); if (u.pathname === '/favicon.ico') { r.writeHead(204); return r.end(); } if (u.pathname === '/file') { const f = path.resolve(u.searchParams.get('p') || ''); return may.has(f.toLowerCase()) ? send(fs.readFileSync(f), 'application/octet-stream') : no(); }
    const m = /^\/(three|app)\/([\w.]+\.js)$/.exec(u.pathname); if (!m) return no(); const f = m[1] === 'three' ? path.join(three, m[2]) : path.join(app, 'home', 'world', m[2]); if (!fs.existsSync(f)) return no(); const b = fs.readFileSync(f, 'utf8'); return send(m[1] === 'three' ? b : `const module = { exports: {} };\n${b}\nexport default module.exports;`, 'text/javascript'); } catch { no(); } });
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const browser = await launch([1280, 960]); let bad = 0;
  try { for (const c of cars) { const page = await browser.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    try { await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction('window.__ok === true', { timeout: 30000 }); const g = await page.evaluate((o) => window.load(o), { file: c.file, skin: c.files, light }); for (const l of g.said) log(`${c.car}: ${l}`);
      for (const v of views) for (const way of lines ? ['paint', 'normal'] : ['paint']) { const d = await page.evaluate((o) => window.take(o), { ...v, size, way, exposure, key }); await page.setViewport({ width: d.w, height: d.h }); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); fs.writeFileSync(path.join(out, `${c.car}__${c.skin || 'own'}__${v.name}${way === 'paint' ? '' : '_lines'}.png`), await (await page.$('#c')).screenshot({ omitBackground: true })); }
      log(`${c.car} in ${c.skin}: ${views.length} view(s)`); } catch (e) { bad++; log(`FAULT ${c.car}: ${e.message}`); } for (const e of new Set(errors)) log(`FAULT ${c.car}: ${e}`); await page.close(); } } finally { await browser.close(); server.close(); }
  log(out); return bad ? 1 : 0;
}
module.exports = { run, viewsOf, carsOf };
