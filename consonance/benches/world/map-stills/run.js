'use strict';
/* map-stills: photographs the hub's world from cameras that never change, so one pass can be laid beside the last. The cameras of the areas and of the
 * whole map are places.json (world metres, frozen: a change of the plan does not move them); the hub's own are its idle shots and five poses here. */
const fs = require('fs');
const path = require('path');
const { openHub, isHub, launch } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');

const LIGHTS = { noon: '2026-12-21T12:00:00', low: '2026-12-21T15:00:00', dusk: '2026-12-21T16:28:00', night: '2026-12-21T22:00:00' };   // the sun 22 deg up, 10 deg up, 1.6 deg under the horizon, and a near-full moon 66 deg up
const PX = [1600, 900], GATE = 105, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PLACES = JSON.parse(fs.readFileSync(path.join(__dirname, 'places.json'), 'utf8'));
const IDLE = Array.from({ length: 12 }, (_, i) => ({ name: 'shot' + String(i + 1).padStart(2, '0'), group: 'hub', idle: i }));
// hub frame, written for a gateway at bearing 105 deg and turned with it; above: metres over the ground under the camera
const c = Math.cos(GATE * Math.PI / 180), s = Math.sin(GATE * Math.PI / 180);
const HUB = [
  { name: 'out', cam: [-62, 30, 150], look: [4, 9, 0], lens: 32 }, { name: 'top', cam: [-40, 120, 105], look: [0, 0, -4], lens: 35 },
  { name: 'in', cam: [41.5 * Math.cos(1.95), 2.1, 41.5 * Math.sin(1.95)], look: [30 * Math.cos(0.35), 3.0, 30 * Math.sin(0.35)], lens: 21, inside: true },
  { name: 'sand', cam: [-88, 0, 86], above: 2, look: [0, 7, 0], lens: 26 }, { name: 'path', cam: [115 * c, 0, 115 * s], above: 1.6, look: [0, 5, 0], lens: 30 },
].map((p) => ({ ...p, group: 'hub', turns: true }));
const ALL = [...IDLE, ...HUB, ...PLACES], GROUPS = [...new Set(ALL.map((p) => p.group))];

function pick(words) {
  const want = T.list(words); if (!want.length) return ALL;
  const got = new Set();
  for (const w of want) {
    const hit = w === 'areas' ? PLACES.filter((p) => p.group !== 'map') : w === 'idle' ? IDLE : ALL.filter((p) => p.group === w || p.name === w || p.name === 'shot' + w.padStart(2, '0') || (/^-[a-z]+$/.test(w) && p.name.endsWith(w)));
    if (!hit.length) throw T.refuse(`there is no place called ${w}. Groups: ${GROUPS.join(', ')}, areas, idle. One place: ${PLACES.slice(0, 5).map((p) => p.name).join(', ')}, map-down, shot04, out. One kind everywhere: -air`);
    hit.forEach((p) => got.add(p));
  }
  return ALL.filter((p) => got.has(p));
}
function lightsOf(words) { const l = words === 'all' ? Object.keys(LIGHTS) : T.list(words); for (const x of l) if (!LIGHTS[x]) throw T.refuse(`there is no light called ${x}: ${Object.keys(LIGHTS).join(', ')}, all`); if (!l.length) throw T.refuse('which lights?'); return l; }

const record = (dir) => { const f = path.join(dir, 'stills.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { shots: {} }; };
const fileOf = (light, name) => `${light}_${name}.jpg`;

// wait for the land's shadow and the areas (the near version of one is only asked for once the camera is close)
const settle = (page, ms = 90000) => page.evaluate(async (limit) => {
  const D = window.__desert, end = performance.now() + limit, frame = () => new Promise((r) => requestAnimationFrame(() => r()));
  for (let k = 0; k < 4; k++) await frame();
  if (!D) return null;
  if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, limit))]);
  while (D.shade && D.shade.busy && D.shade.busy() && performance.now() < end) await frame();
  return performance.now() < end ? null : 'the areas or the land\'s shadow were not ready in ' + limit / 1000 + ' s';
}, ms);

async function shoot(hub, light, p, gate, out) {
  const { page } = hub; let F = { k: p.idle };
  if (p.idle === undefined) {
    const d = p.turns ? (gate - GATE) * Math.PI / 180 : 0, rot = ([x, y, z]) => [x * Math.cos(d) - z * Math.sin(d), y, x * Math.sin(d) + z * Math.cos(d)], cam = rot(p.cam), look = rot(p.look);
    if (!p.inside) {   // never under the ground, should the ground be cut again
      const g = await page.evaluate(([x, z]) => { const L = window.__desert && window.__desert.land; return L && L.at ? L.at(x, z) : null; }, [cam[0], cam[2]]), y0 = Number.isFinite(g) ? g : -0.3;
      cam[1] = p.above ? y0 + p.above : Math.max(cam[1], y0 + 1.1);
    }
    const v = look.map((x, i) => x - cam[i]), n = Math.hypot(...v);
    F = { pose: { pos: cam, dir: v.map((x) => x / n), fov: 2 * Math.atan(20.25 / 2 / p.lens) * 180 / Math.PI }, ev: p.name === 'in' || light === 'night' ? 0 : -1 };
  }
  await page.evaluate((f) => { window.__still = f; }, F);
  const late = await settle(page), from = await page.evaluate(() => window.__still.drawn || 0);
  await page.waitForFunction((n) => window.__still && window.__still.drawn >= n, { timeout: 60000, polling: 50 }, from + 30);
  await sleep(700);   // the passes that use the frames before settle on a camera held still
  const cdp = await page.createCDPSession(), pic = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64'); await cdp.detach();
  fs.writeFileSync(path.join(out, fileOf(light, p.name)), pic);
  return { late, ...(await page.evaluate(() => { const k = window.__W.camera; return k ? { pos: k.position.toArray().map((x) => +x.toFixed(2)), fov: +k.fov.toFixed(2) } : {}; })) };
}

// ---- the sheets: drawn by the same browser, from the pictures on disk ----
const esc = (t) => String(t).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
async function sheet(browser, file, title, cols, rows) {   // rows: [[name, [picture path or null, ...]]]
  const page = await browser.newPage(), w = Math.min(620, Math.floor(2480 / cols.length));
  const cell = (p) => (p && fs.existsSync(p) ? `<img src="data:image/jpeg;base64,${fs.readFileSync(p).toString('base64')}">` : '<i>no picture</i>');
  try {
    await page.setViewport({ width: cols.length * (w + 6) + 6, height: 400 });
    await page.setContent(`<!doctype html><title>zz-headless-test</title><style>body{margin:0;background:#15171a;color:#dfe3e8;font:15px system-ui;padding:3px}h1{font-size:19px;margin:8px 3px}table{border-spacing:3px}td{width:${w}px;vertical-align:top;padding:0}img,i{display:block;width:${w}px;height:${Math.round(w * 9 / 16)}px}i{background:#24272c;text-align:center}</style><h1>${esc(title)}</h1><table><tr>${cols.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>${rows.map(([n, ps]) => `<tr><td colspan="${cols.length}">${esc(n)}</td></tr><tr>${ps.map((p) => `<td>${cell(p)}</td>`).join('')}</tr>`).join('')}</table>`, { waitUntil: 'load' });
    await page.screenshot({ path: file, type: 'jpeg', quality: 86, fullPage: true });
  } finally { await page.close(); }
}
const rowsWith = (dir, places, lights) => places.filter((p) => lights.some((l) => fs.existsSync(path.join(dir, fileOf(l, p.name)))));

async function run({ inputs, out, log }) {
  const places = pick(inputs.places), lights = lightsOf(inputs.lights), against = inputs.against ? path.resolve(inputs.against) : ''; let t0 = Date.now();
  const root = inputs.checkout ? path.resolve(inputs.checkout) : '', scale = Number(inputs.scale), cars = Number(inputs.cars);
  if (!root && !against) throw T.refuse('nothing to do: give a checkout to photograph, or against, a folder of an earlier pass to lay beside this one');
  if (root && !isHub(root)) throw T.refuse(root + ' is not a T-180 checkout: no app/home/world there');
  if (against && !fs.existsSync(against)) throw T.refuse('there is no folder ' + against);
  if (against === out) throw T.refuse('against is the folder the pictures go to; give the new pass its own');
  if (!(scale > 0) || !(cars > 0)) throw T.refuse('scale and cars are numbers above 0');
  const rec = record(out), faults = [], notes = new Set();   // a warning is a note: the engine gives two on every opening
  let browser = null, hub = null;
  if (root && !process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'map stills ' + path.basename(root)); t0 = Date.now();   // the wait for a slot is not the hub's opening
 
  try {
    if (root) {
      hub = await openHub({ root, cars, px: PX, scale, date: LIGHTS[lights[0]], hold: true, log }); browser = hub.browser;
      const info = hub.world.info || {}, own = info.gate, gate = Number.isFinite(own) ? own * 180 / Math.PI : own && Number.isFinite(own.a) ? own.a * 180 / Math.PI : GATE;
      log(`open in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${hub.world.n} cars, ${places.length} places in ${lights.join(', ')}`);
      let seen = 0;
      for (const [i, light] of lights.entries()) {
        if (i) await hub.page.evaluate((d) => { if (!window.__W.solar) throw new Error('this hub has no clock to set'); const R = window.__W.renderer; if (window.__stillBase !== undefined) { R.toneMappingExposure = window.__stillBase; window.__stillBase = undefined; } window.__W.solar.clock(d); }, LIGHTS[light]);
        for (const p of places) {
          const r = await shoot(hub, light, p, gate, out); if (r.late) faults.push(`${light} ${p.name}: ${r.late}`);
          rec.shots[fileOf(light, p.name)] = { light, place: p.name, checkout: root, at: new Date().toISOString(), ...r };
          for (const e of hub.errors.slice(seen)) { if (/^warn/.test(e)) notes.add(e); else faults.push(`${light} ${p.name}: ${e}`); } seen = hub.errors.length;
        }
        log(`${light}: ${places.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      }
      const D = await hub.page.evaluate(() => (window.__desert && window.__desert.areas && window.__desert.areas.info ? JSON.parse(JSON.stringify(window.__desert.areas.info())) : null));
      if (D) { rec.areas = D; log('areas standing: ' + (Object.keys(D.areas || {}).join(', ') || 'none') + (Object.keys(D.failed || {}).length ? '; LEFT OUT: ' + Object.entries(D.failed).map(([n, w]) => n + ' (' + w + ')').join(', ') : '')); }
      for (const r of new Set(await hub.refused())) faults.push('the content policy refused ' + r);
      for (const m of new Set(hub.missing)) faults.push('not found: ' + m);
      rec.faults = faults; rec.notes = [...notes]; const now = record(out);   // read again: another run may have added to this pass meanwhile
      fs.writeFileSync(path.join(out, 'stills.json'), JSON.stringify({ ...now, ...rec, shots: { ...now.shots, ...rec.shots } }, null, 1));
    } else browser = await launch(PX);
    const every = Object.keys(LIGHTS), groups = GROUPS.filter((g) => places.some((p) => p.group === g));
    for (const g of groups) {
      const mine = ALL.filter((p) => p.group === g), ls = every.filter((l) => mine.some((p) => fs.existsSync(path.join(out, fileOf(l, p.name))))), have = rowsWith(out, mine, ls); if (!have.length) continue;
      if (root) { const f = path.join(out, `sheet_${g}.jpg`); await sheet(browser, f, `${g}: ${path.basename(out)}`, ls, have.map((p) => [p.name, ls.map((l) => path.join(out, fileOf(l, p.name)))])); log('sheet: ' + f); }
      if (against) {
        const both = have.flatMap((p) => ls.filter((l) => fs.existsSync(path.join(against, fileOf(l, p.name))) && fs.existsSync(path.join(out, fileOf(l, p.name)))).map((l) => [`${p.name}, ${l}`, [path.join(against, fileOf(l, p.name)), path.join(out, fileOf(l, p.name))]]));
        if (!both.length) { faults.push(`${g}: no picture is in both passes`); continue; }
        const f = path.join(out, `beside_${g}.jpg`); await sheet(browser, f, `${g}: ${path.basename(against)}, then ${path.basename(out)}`, [path.basename(against), path.basename(out)], both); log('side by side: ' + f);
      }
    }
  } finally { if (hub) await hub.close(); else if (browser) await browser.close(); }
  for (const x of notes) log('note ' + x.slice(0, 160));
  for (const f of [...new Set(faults)].slice(0, 20)) log('FAULT ' + f);
  log(`${((Date.now() - t0) / 1000).toFixed(0)} s${faults.length ? ', ' + faults.length + ' faults' : ''}`);
  return faults.length ? 1 : 0;
}
module.exports = { run, pick, lightsOf, ALL, leftIn: () => [] };
