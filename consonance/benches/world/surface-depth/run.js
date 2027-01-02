'use strict';
/* run.js: WHICH SURFACES GAIN FROM REAL DEPTH. Each of the kit's surfaces as a plain floor in the same light, flat as the kit draws it and deep (parallax occlusion mapping, with shade in
 * the cracks), from the same eyes; how deep its slopes say it is, how much of the picture changes, and what it costs the card. page.js draws. */
const fs = require('fs'), path = require('path'), http = require('http');
const { launch } = require('../../lib/hubworld.js'), T = require('../../lib/tree.js');
const EYES = { foot: { name: 'foot', high: 1.7, down: 28, fov: 55 }, driver: { name: 'driver', high: 0.9, down: 9, fov: 50 }, close: { name: 'close', high: 0.6, down: 34, fov: 45 } };

/** the eyes asked for: names of the three above */
function eyesOf(text) { const l = T.list(text); for (const n of l) if (!EYES[n]) throw T.refuse(`there is no eye called ${n}: ${Object.keys(EYES).join(', ')}`); if (!l.length) throw T.refuse('no eye was asked for'); return l.map((n) => EYES[n]); }
/** the surfaces asked for, from the kit's own table */
function surfacesOf(table, text) { const all = Object.keys(table), l = text ? T.list(text) : all; for (const n of l) if (!table[n]) throw T.refuse(`the kit has no surface ${n}: ${all.join(', ')}`); return l.map((name) => ({ name, size: table[name].size, c: `/kit/${name}_c.dds`, n: `/kit/${name}_n.dds`, bright: Math.max(0.35, (table[name].mean[0] * 0.2126 + table[name].mean[1] * 0.7152 + table[name].mean[2] * 0.0722) / 0.3) })); }
/** the folder of scans under assets: kit, or ground for what the land wears */
function folderOf(name) { const n = name || 'kit'; if (!/^\w+$/.test(n)) throw T.refuse(`folder is one name under app/home/world/assets, not ${n}`); return n; }
const number = (v, name, lo, hi) => { const n = Number(v); if (!(n >= lo && n <= hi)) throw T.refuse(`${name} is a number from ${lo} to ${hi}, not ${v}`); return n; };

async function run({ inputs, out, log }) {
  const kit = path.join(path.resolve(inputs.checkout), 'app/home/world/assets', folderOf(inputs.folder)), file = path.join(kit, 'surfaces.json'); if (!fs.existsSync(file)) throw T.refuse(`${inputs.checkout} has no ${path.relative(path.resolve(inputs.checkout), file)}`);
  const surfaces = surfacesOf(JSON.parse(fs.readFileSync(file, 'utf8')), inputs.surfaces), eyes = eyesOf(inputs.eyes || 'foot,driver,close'), size = String(inputs.size || '1280x720').split('x').map(Number); if (size.length !== 2 || !size.every((n) => Number.isInteger(n) && n >= 64 && n <= 4096)) throw T.refuse('size is width x height');
  const opts = { surfaces, eyes, size, light: { up: number(inputs.sun || 24, 'sun', 3, 90), from: 62 }, steps: number(inputs.steps || 32, 'steps', 4, 128), near: number(inputs.near || 20, 'near', 1, 500), scale: number(inputs.scale || 1, 'scale', 0.1, 10), layers: 24, rounds: 9 };
  const server = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><script src="/page.js"></script>'); } const m = /^\/kit\/(\w+_[cn]\.dds)$/.exec(u), f = u === '/page.js' ? path.join(__dirname, 'page.js') : m ? path.join(kit, m[1]) : null; if (!f || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } if (!m) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); });
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); }); let browser = null;
  try { browser = await launch([800, 600]); const page = await browser.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`); const got = await page.evaluate((o) => window.depthRun(o), opts);
    for (const r of got.rows) for (const e of r.eyes) { for (const k of ['flat', 'deep']) fs.writeFileSync(path.join(out, `${r.name}_${e.eye}_${k}.jpg`), Buffer.from(e.pics[k], 'base64')); delete e.pics; }
    fs.writeFileSync(path.join(out, 'depth.json'), JSON.stringify({ ...opts, card: got.card, rows: got.rows }, null, 1)); const f = (v, n = 2) => (v === null ? '-' : v.toFixed(n));
    log(`${got.card}, ${size.join('x')}`); log('surface     deep mm  ' + eyes.map((e) => `${e.name}: changed %, flat ms, deep ms`).join('   '));
    for (const r of got.rows) log(r.name.padEnd(11) + f(r.mm, 1).padStart(8) + '  ' + r.eyes.map((e) => `${f(e.changed, 1).padStart(5)} ${f(e.flatMs, 3)} ${f(e.deepMs, 3)}`).join('   '));
    return 0; } finally { if (browser) await browser.close(); server.close(); }
}
module.exports = { run, eyesOf, surfacesOf, folderOf, leftIn: () => [] };
