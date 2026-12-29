'use strict';
/* map-stills: photographs the hub's world from cameras that never change, so one pass can be laid beside the last. The cameras of the areas and of the
 * whole map are places.json (world metres, frozen: a change of the plan does not move them); the hub's own are its idle shots and five poses here.
 * The idle shots are the checkout's own table, however many it has, each with its family; a car shot is taken of any car, turned any way.
 * A place no camera knows is given as an eye (eyes.js); with before, an older checkout is photographed from the same spots and laid beside it. */
const fs = require('fs');
const path = require('path');
const { openHub, isHub, launch } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const standin = require('./standin.js');
const W = require('../../lib/standing.js');
const film = () => require('../film/run.js');   // its few lines go into a standing world too, so that one world answers both
const { eyesOf, placesOf } = require('./eyes.js');

const LIGHTS = { noon: '2026-12-21T12:00:00', low: '2026-12-21T15:00:00', dusk: '2026-12-21T16:28:00', night: '2026-12-21T22:00:00' };   // the sun 22 deg up, 10 deg up, 1.6 deg under the horizon, and a near-full moon 66 deg up
const PX = [1600, 900], GATE = 105, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PLACES = JSON.parse(fs.readFileSync(path.join(__dirname, 'places.json'), 'utf8'));
// the checkout's own table of idle shots; one with no table a bench can read is taken to have the first twelve
const shotName = (i) => 'shot' + String(i + 1).padStart(2, '0');
function idleOf(root) {
  const f = root && path.join(root, 'app/home/world/idleshots.js'); let S = null;
  if (f && fs.existsSync(f)) { delete require.cache[require.resolve(f)]; S = require(f).SHOTS; if (!Array.isArray(S) || !S.length) throw T.refuse(f + ' gives no list of SHOTS'); }
  return (S || Array.from({ length: 12 })).map((s, i) => ({ name: shotName(i), group: s && s.family ? 'shots-' + s.family : 'hub', idle: i, says: s ? s.name : '', family: (s && s.family) || '' }));
}
const IDLE = idleOf(null);
// hub frame, written for a gateway at bearing 105 deg and turned with it; above: metres over the ground under the camera
const c = Math.cos(GATE * Math.PI / 180), s = Math.sin(GATE * Math.PI / 180);
const HUB = [
  { name: 'out', cam: [-62, 30, 150], look: [4, 9, 0], lens: 32 }, { name: 'top', cam: [-40, 120, 105], look: [0, 0, -4], lens: 35 },
  { name: 'in', cam: [41.5 * Math.cos(1.95), 2.1, 41.5 * Math.sin(1.95)], look: [30 * Math.cos(0.35), 3.0, 30 * Math.sin(0.35)], lens: 21, inside: true },
  { name: 'sand', cam: [-88, 0, 86], above: 2, look: [0, 7, 0], lens: 26 }, { name: 'path', cam: [115 * c, 0, 115 * s], above: 1.6, look: [0, 5, 0], lens: 30 },
].map((p) => ({ ...p, group: 'hub', turns: true }));
const allOf = (idle) => [...idle, ...HUB, ...PLACES], ALL = allOf(IDLE);

function pick(words, ALL = allOf(IDLE)) {
  const want = T.list(words), GROUPS = [...new Set(ALL.map((p) => p.group))]; if (!want.length) return ALL;
  const got = new Set();
  for (const w of want) {
    const hit = w === 'areas' ? PLACES.filter((p) => p.group !== 'map') : w === 'idle' ? ALL.filter((p) => p.idle !== undefined) : ALL.filter((p) => p.group === w || p.name === w || p.name === 'shot' + w.padStart(2, '0') || (/^-[a-z]+$/.test(w) && p.name.endsWith(w)));
    if (!hit.length) throw T.refuse(`there is no place called ${w}. Groups: ${GROUPS.join(', ')}, areas, idle. One place: ${PLACES.slice(0, 5).map((p) => p.name).join(', ')}, map-down, shot04, out. One kind everywhere: -air`);
    hit.forEach((p) => got.add(p));
  }
  return ALL.filter((p) => got.has(p));
}
// the lights asked for, by name; a moment of one's own, [name=]2026-06-21T10:30, is put into `when` beside the four
function lightsOf(words, when = { ...LIGHTS }) {
  const l = words === 'all' ? Object.keys(LIGHTS) : T.list(words).map((x) => { const m = /^(?:([a-z][a-z0-9-]*)=)?(\d{4}-\d\d-(\d\d))[T ](\d\d):(\d\d)(:\d\d)?$/.exec(x); if (!m) return x;
    const at = `${m[2]}T${m[4]}:${m[5]}${m[6] || ':00'}`, d = new Date(at), name = m[1] || `${m[2]}-${m[4]}${m[5]}`; if (d.getDate() !== Number(m[3]) || d.getHours() !== Number(m[4])) throw T.refuse(`${x} is not a date and time`);
    if (when[name] && when[name] !== at) throw T.refuse(`the light ${name} already means ${when[name]}; give ${m[2]} another name`); when[name] = at; return name; });
  for (const x of l) if (!when[x]) throw T.refuse(`there is no light called ${x}: ${Object.keys(LIGHTS).join(', ')}, all, or a date and time, 2026-06-21T10:30 or day=2026-06-21T10:30`); if (!l.length) throw T.refuse('which lights?'); return [...new Set(l)]; }

const record = (dir) => { const f = path.join(dir, 'stills.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { shots: {} }; };
const fileOf = (light, name) => `${light}_${name}.jpg`;
// where in its move a shot is taken: start, middle, end, or a share of it
const AT = { start: 0, middle: 0.5, end: 1 };
function momentsOf(words) { return T.list(words).map((w) => { const u = w in AT ? AT[w] : Number(w); if (!(u >= 0 && u <= 1)) throw T.refuse(`there is no moment called ${w}: start, middle, end, or a share from 0 to 1`); return { u, tag: u ? '-' + (w in AT ? w : 'at' + Math.round(u * 100)) : '' }; }); }
// a shot's own pose, worked out in the page by the checkout's own placing code, for the car that is chosen, as it stands. null: a checkout with none to ask
const poseIn = (page, k, u) => page.evaluate(([i, w]) => {
  const P = window.T180IdlePlace || window.T180IdleCam, S = window.T180IdleShots && window.T180IdleShots.SHOTS, W = window.__W; if (!P || !P.poseOf || !P.measuresOf || !S || !W.solar) return null;
  const info = W.solar.info(), s = S[i], bay = info.bays[W.chosen()]; let sun = null, car = null; W.scene.traverse((o) => { if (!sun && o.isDirectionalLight) sun = o; });
  W.scene.updateMatrixWorld(true);
  W.scene.traverse((o) => { if (!('assembly' in o.userData) || !o.isGroup) return; const e = o.parent.matrixWorld.elements; if (Math.hypot(e[12] - info.rr * Math.cos(bay), e[14] - info.rr * Math.sin(bay)) > 0.5) return;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of o.children) { const g = m.geometry; g.computeBoundingBox(); for (const [q, a] of ['x', 'y', 'z'].entries()) { lo[q] = Math.min(lo[q], g.boundingBox.min[a]); hi[q] = Math.max(hi[q], g.boundingBox.max[a]); } }
    car = { bay, nose: Math.atan2(e[10], e[8]), wid: hi[0] - lo[0], len: hi[2] - lo[2], hgt: hi[1] - lo[1] }; });   // the nose runs along the turn group's own +z
  const night = W.solar.sky ? W.solar.sky().day < 0.5 : false;
  return { pose: P.poseOf(s, w, { bay, sun: sun ? Math.atan2(sun.position.z, sun.position.x) : -Math.PI / 2, car: car || { bay, nose: bay, len: 5.6, wid: 2.3, hgt: 1.2 } }, P.measuresOf(info)), ev: (night ? s.evNight : s.ev) || 0 };
}, [k, u]);

// the loader's own list of areas is out of the page's reach and what it tells has no swap distance, so as it is served it also says of each area: its near version belongs on the screen and is not there
const NEAR = { id: 'near-due', file: '/world/areas/index.js', from: '[n, { side: a.side,', to: "[n, { due: typeof a.r.near === 'function' && a.dist < a.swap && a.side !== 'near' && !failed[n + ' (near)'], side: a.side," };
// only some of the areas: the loader's own list is cut as it is served. ask: all, near, or names. near leaves out what stands over NEARBY from every eye and from
// all they look at; what has no swap distance runs over the whole map (the power lines) and stays. wide: what is left out by one that stays open, which takes ROUND metres more, or the
// next eye a little further on would want a place it has not got, and open it anew
const NEARBY = 2500, ROUND = 1000, LISTS = [{ from: 'for (const name of order) {', to: (l) => `for (const name of ${l}) {` }, { from: 'const left = [...order];', to: (l) => `const left = ${l};` }];   // (the loader as it was, and as it is since what comes next is asked each time)
// the hub's sun stands as at one latitude, a line of daylight.js; another is put in as it is served, so a picture of a game whose sun stands elsewhere has its pair
const SUN = 'app/home/world/themes/daylight.js';
function sunAt(root, words) {
  const lat = Number(words), f = path.join(root, SUN); if (!String(words).trim() || !(Math.abs(lat) <= 90)) throw T.refuse('latitude is degrees north, -90 to 90');
  const m = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').match(/const LAT = -?[\d.]+;/g) : null; if (!m || m.length !== 1) throw T.refuse(`${root} does not say its sun's latitude on one line (const LAT in ${SUN})`);
  return { id: 'sun-latitude', file: '/world/themes/daylight.js', from: m[0], to: `const LAT = ${lat};` };
}
const listOf = (text) => LISTS.find((l) => text.split(l.from).length === 2), leaveOut = (out, l) => ({ id: 'some-areas', file: '/world/areas/index.js', from: l.from, to: l.to(`order.filter((n) => !${JSON.stringify(out)}.includes(n))`) });
// a standing world gets a place when an eye first wants it, so it is opened with those an eye can see and no more: what lies within its picture, sideways, or so near that its shadow may
const BESIDE = 250, WIDE = 5 * Math.PI / 180;   // m, and how much more than the picture's own width
function inView({ eye: [x, z, up], at: [ax, az, aup], lens }, { x: px, z: pz, footprint: f = {} }) {
  const r = Math.hypot(f.cx || 0, f.cz || 0) + (f.r || Math.hypot(f.w || 0, f.d || 0) / 2), d = Math.hypot(px - x, pz - z), on = Math.hypot(ax - x, az - z); if (d - r < BESIDE || on < 2 * Math.abs(aup - up)) return true;
  const turn = Math.atan2(pz - z, px - x) - Math.atan2(az - z, ax - x), off = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))); return off < Math.atan(18 / lens) + WIDE + Math.asin(Math.min(1, r / d)); }
async function someOf(root, ask, places, first, seen = false) {
  const want = T.list(ask); if (!want.length || ask === 'all') return null;
  const f = path.join(root, 'app/home/world/areas/index.js'); const how = fs.existsSync(f) ? listOf(fs.readFileSync(f, 'utf8')) : null; if (!how) { if (first) throw T.refuse(`the areas of ${root} cannot be chosen (${LISTS.map((l) => l.from).join(' or ')} is not in its loader once); leave out areas`); return null; }
  const { rows } = await placesOf(root), names = Object.keys(rows); let out, wide;
  if (ask === 'near') { if (places.some((p) => !p.eye)) throw T.refuse('areas near goes with eyes only; with fixed cameras name the areas, or leave it out'); const over = (far) => names.filter((n) => rows[n].swap && !places.some((p) => [p.eye, p.at].some(([x, z]) => Math.hypot(rows[n].x - x, rows[n].z - z) < far) && (!seen || inView(p, rows[n])))); out = over(NEARBY); wide = over(NEARBY + ROUND); }
  else { const no = want.filter((w) => !rows[w]); if (first && no.length) throw T.refuse(`there is no area called ${no.join(', ')}: ${names.join(', ')}, or all, or near`); out = names.filter((n) => !want.includes(n)); }
  return { out, wide: wide || out, patch: leaveOut(out, how) };
}
// wait for the land's shadow and the areas, whichever the checkout has. The near version of one is only asked for once the camera is close, so it is looked for after
// the rest is in: every area the eye is inside the swap distance of must show it, but one that failed (that is a fault of its own). What stands by the roads comes late too
// BY_HUB: only what the hub itself asks for by where the eye stands, as whoever has it open sees it; asked for all of them, a loader makes places it would never have made
let BY_HUB = false;
const settle = (page, ms = 150000, only = BY_HUB) => page.evaluate(async (limit, byHub) => {
  const D = window.__desert, end = performance.now() + limit, frame = () => new Promise((r) => requestAnimationFrame(() => r()));
  for (let k = 0; k < 4; k++) await frame();
  if (!D) return null;
  if (byHub && D.areas && D.areas.isIn) { while (!D.areas.isIn() && performance.now() < end) await frame(); for (const t = performance.now(); performance.now() - t < 1500;) await frame(); while (!D.areas.isIn() && performance.now() < end) await frame(); }
  else if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, limit))]);
  const far = () => Object.entries((D.areas && D.areas.info && D.areas.info() || {}).areas || {}).filter(([, a]) => a.due).map(([n]) => n + ' from near by');
  const bare = () => { const S = window.__W.scene, g = S && S.getObjectByName && S.getObjectByName('desert-roadside'); return g && !g.children.length ? ['what stands by the roads'] : []; };
  let left; do { for (let k = 0; k < 3; k++) await frame(); left = [...far(), ...bare(), ...(D.shade && D.shade.busy && D.shade.busy() ? ['the land\'s shadow'] : [])]; } while (left.length && performance.now() < end);
  return performance.now() < end ? null : (left.join(', ') || 'the areas') + ': not ready in ' + limit / 1000 + ' s';
}, ms, only);

const ground = (page, spots) => page.evaluate((ps) => { const L = window.__desert && window.__desert.land; return ps.map(([x, z]) => (L && L.at ? L.at(x, z) : null)); }, spots);
// an eye's two points in world metres, by the ground (or the bridge) of the checkout that is open
async function stand(page, p) {
  await page.waitForFunction(() => window.__desert && window.__desert.land && window.__desert.land.at, { timeout: 60000, polling: 200 }).catch(() => { throw T.refuse('this checkout has no land to stand an eye on'); });
  const g = await ground(page, [p.eye, p.at]); if (!g.every(Number.isFinite)) throw T.refuse(`${p.name}: there is no land there`);
  return [p.eye, p.at].map(([x, z, up, deck = 0, k = 0], i) => [x, g[i] + (deck - g[i]) * k + up, z]);
}
// the older checkout is seen from the very same spot, though its ground be another; only out of the ground is the eye lifted
async function sameSpot(page, p, F, say) {
  if (!F.pose || p.inside || p.idle !== undefined) return F;
  const [x, y, z] = F.pose.pos, [g] = await ground(page, [[x, z]]); if (!Number.isFinite(g) || y >= g + 0.29) return F;
  say(`${p.name}: the ground was higher here before, so there the eye stands ${(g + 1.1 - y).toFixed(1)} m higher`); return { ...F, pose: { ...F.pose, pos: [x, g + 1.1, z] } };
}

// what the cameras are told for one place: a pose, or the number of an idle shot in a checkout that cannot say where it stands
async function poseFor(page, light, p, gate) {
  let F = { k: p.idle };
  if (p.idle !== undefined) { const own = await poseIn(page, p.idle, p.u || 0); if (own) F = own; else if (p.u) throw T.refuse('this checkout has no placing code to ask, so its shots are taken at their start only'); }
  if (p.idle === undefined) {
    const d = p.turns ? (gate - GATE) * Math.PI / 180 : 0, rot = ([x, y, z]) => [x * Math.cos(d) - z * Math.sin(d), y, x * Math.sin(d) + z * Math.cos(d)], [cam, look] = p.eye ? await stand(page, p) : [rot(p.cam), rot(p.look)];
    if (!p.inside && !p.eye) {   // never under the ground, should the ground be cut again
      const [g] = await ground(page, [[cam[0], cam[2]]]), y0 = Number.isFinite(g) ? g : -0.3;
      cam[1] = p.above ? y0 + p.above : Math.max(cam[1], y0 + 1.1);
    }
    const v = look.map((x, i) => x - cam[i]), n = Math.hypot(...v);
    F = { pose: { pos: cam, dir: v.map((x) => x / n), fov: 2 * Math.atan(20.25 / 2 / p.lens) * 180 / Math.PI }, ev: 0 };   // the game's own exposure, by day and by night
  }
  return F;
}
// calm: the world has stood in this light for a picture or more. Then eight frames are enough: on the desert such a picture differs from one after 90 frames and 1.5 s as two of those differ from each
// other (0.3 to 0.7 % of the points by over 8 levels: water, plants), looked at from two eyes on 2026-12-26
async function shoot({ page, limit }, light, p, F, out, name = fileOf(light, p.name), calm = false) {
  await page.evaluate((f) => { window.__still = f; }, F);
  const t = [Date.now()], lap = () => t.push(Date.now()), late = await settle(page, limit); lap(); const from = await page.evaluate(() => window.__still.drawn || 0);
  await page.waitForFunction((n) => window.__still && window.__still.drawn >= n, { timeout: 60000, polling: 30 }, from + (calm ? 8 : 30)); lap();
  if (!calm) await sleep(700);   // the passes that use the frames before settle on a camera held still
  const cdp = await page.createCDPSession(), pic = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64'); await cdp.detach(); lap();
  fs.writeFileSync(path.join(out, name), pic);
  return { late, ms: t.slice(1).map((x, i) => x - t[i]),   // it stood still, its thirty frames were drawn, it was taken
    ...(await page.evaluate(() => { const k = window.__W.camera; return k ? { pos: k.position.toArray().map((x) => +x.toFixed(2)), fov: +k.fov.toFixed(2) } : {}; })) };
}

// ---- the sheets: drawn by the same browser, from the pictures on disk ----
const esc = (t) => String(t).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
async function sheet(browser, file, title, cols, rows, wide = 620) {   // rows: [[name, [picture path or null, ...]]]; wide: a picture's width at most
  const page = await browser.newPage(), w = Math.min(wide, Math.floor(2480 / cols.length));
  const cell = (p) => (p && fs.existsSync(p) ? `<img src="data:image/jpeg;base64,${fs.readFileSync(p).toString('base64')}">` : '<i>no picture</i>');
  try {
    await page.setViewport({ width: cols.length * (w + 6) + 6, height: 400 });
    await page.setContent(`<!doctype html><title>zz-headless-test</title><style>body{margin:0;background:#15171a;color:#dfe3e8;font:15px system-ui;padding:3px}h1{font-size:19px;margin:8px 3px}table{border-spacing:3px}td{width:${w}px;vertical-align:top;padding:0}img,i{display:block;width:${w}px;height:${Math.round(w * 9 / 16)}px}i{background:#24272c;text-align:center}</style><h1>${esc(title)}</h1><table><tr>${cols.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>${rows.map(([n, ps]) => `<tr><td colspan="${cols.length}">${esc(n)}</td></tr><tr>${ps.map((p) => `<td>${cell(p)}</td>`).join('')}</tr>`).join('')}</table>`, { waitUntil: 'load' });
    await page.screenshot({ path: file, type: 'jpeg', quality: 86, fullPage: true });
  } finally { await page.close(); }
}
const rowsWith = (dir, places, lights) => places.filter((p) => lights.some((l) => fs.existsSync(path.join(dir, fileOf(l, p.name)))));

// one picture for each place, and of an idle shot one for each car, turn and moment asked for; the plain name is the first car, unturned, at the start
function jobsOf(places, which, turns, moments) {
  const out = []; for (const [c, car] of which.entries()) for (const [d, turned] of turns.entries()) for (const m of moments) for (const p of places) {
    if (p.idle === undefined) { if (!c && !d && m === moments[0]) out.push({ ...p, car, turned }); continue; }
    out.push({ ...p, car, turned, u: m.u, name: p.name + (car === 1 ? '' : '-car' + car) + (turned ? '-turned' + turned : '') + m.tag }); }
  return out;
}
const wholes = (words, what, lo, hi) => { const l = T.list(words).map(Number); if (!l.length || l.some((x) => !Number.isInteger(x) || x < lo || x > hi)) throw T.refuse(`${what}: whole numbers from ${lo} to ${hi}`); return l; };
// the car asked for is chosen as he would choose it, and turned on its table
const choose = async (page, car, turned) => {
  const ok = await page.evaluate(async (i, a) => { const H = window.__home, W = window.__W; if (!W.chosen || !W.turn) return i === 0 && !a; const list = H.state.cars.filter((c, k, l) => l.findIndex((x) => x.id === c.id) === k), end = performance.now() + 60000;
    for (const c of list) { if (W.chosen() === i) break; H.selectCar(c.id); for (let k = 0; k < 4; k++) await new Promise((r) => requestAnimationFrame(r)); }
    if (W.chosen() !== i) return false; W.turn(-a * Math.PI / 180); while ((W.moving() || !W.mapSide(i).sharp) && performance.now() < end) await new Promise((r) => requestAnimationFrame(r)); return true; }, car - 1, turned);
  if (!ok) throw T.refuse(`car ${car} could not be chosen in this hub`); };

// two checkouts, the same views, pixel for pixel (same.js). Nothing asked for: every fixed camera, by day and night, and the flight. Eyes of one's own go with places, or alone
async function sameAs({ inputs, root, cars, body, out, log }) {
  if (!root) throw T.refuse('same compares two checkouts: give checkout, the new one, as well');
  if (!(cars > 0)) throw T.refuse('cars is a number above 0');
  const words = T.list(inputs.places), rest = words.filter((w) => w !== 'flight'), ALL = allOf(idleOf(root)), eyes = await eyesOf(inputs.eyes, inputs.roads ? path.resolve(inputs.roads) : root), places = [...(rest.length ? pick(rest.join(','), ALL) : words.length || eyes.length ? [] : [...HUB, ...PLACES]), ...eyes];
  for (const e of eyes) if (ALL.some((p) => p.name.toLowerCase() === e.name.toLowerCase())) throw T.refuse(`there is a fixed camera called ${e.name}; give the eye another name`);
  return require('./same.js').run({ root, was: path.resolve(inputs.same), places, flight: (!words.length && !eyes.length) || words.includes('flight'), lights: lightsOf(inputs.lights === 'noon' && !words.length && !eyes.length ? 'noon,night' : inputs.lights), plant: inputs.plant || '', cars, body, inject: body === 'car' ? standin.inject : () => '', LIGHTS, GATE, PX, poseFor, out, log });
}

// ---- one world for a checkout, standing between looks (lib/standing.js), for these pictures and for the films ----
const KIND = () => W.shaOf(['run.js', 'standin.js', '../film/run.js', '../../lib/hubworld.js', '../../lib/standing.js', '../../lib/anew.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n'));
const standing = ({ root, cars, scale, body, few, date, minutes, old, log }) => W.stand({ root, kind: KIND(), minutes, old, log, setup: { cars, scale, body, out: few ? few.out : [], wide: few ? few.wide : [] }, usual: { cars: 14, scale: 1.2, body: 'car' },
  open: (s) => ({ cars: s.cars, scale: s.scale, px: PX, date, inject: s.body === 'car' ? standin.inject(root) : '', patches: [NEAR, ...film().LINES, ...(s.out.length ? [leaveOut(s.out, listOf(fs.readFileSync(path.join(root, 'app/home/world/areas/index.js'), 'utf8')))] : [])] }) });
const minutesOf = (x) => { const n = Number(x || W.IDLE_MIN); if (!(n > 0 && n <= 60)) throw T.refuse('minutes is a number above 0, 60 at most'); return n; };

async function run({ inputs, out, log }) {
  if (inputs.latitude === '') inputs = { ...inputs, latitude: undefined };   // the workshop hands a setting left out over as an empty text
  const stands = inputs.stand && inputs.stand !== 'no' ? inputs.stand : ''; if (stands && (!inputs.checkout || inputs.before || inputs.same || inputs.tracks || inputs.installed || inputs.page === 'builder')) throw T.refuse('stand is for the hub\'s world of one checkout: give checkout, and leave out before, same, tracks, installed and page builder');
  if (stands === 'end') { log(await W.endWorld(path.resolve(inputs.checkout)) ? 'the standing world is ended' : 'no world of this checkout stands'); return 0; }
  if (inputs.page === 'builder') return require('./builder.js').pictures({ inputs, out, log });   // the world under the track builder's road
  const root = inputs.checkout ? path.resolve(inputs.checkout) : '', scale = Number(inputs.scale), cars = Number(inputs.cars), body = inputs.body || 'car';
  const when = { ...LIGHTS }, lights = lightsOf(inputs.lights, when), against = inputs.against ? path.resolve(inputs.against) : ''; let t0 = Date.now();
  if (root && !isHub(root)) throw T.refuse(root + ' is not a T-180 checkout: no app/home/world there');
  if (!['car', 'box'].includes(body)) throw T.refuse('body is car or box');
  BY_HUB = inputs['by-hub'] === 'yes'; if (BY_HUB && (inputs.same || inputs.page === 'builder' || (inputs.areas && inputs.areas !== 'all'))) throw T.refuse('by-hub is the hub\'s own choice of places: leave out same, areas and page builder');
  const some = inputs.areas || 'all'; if (inputs.same && (inputs.before || some !== 'all' || lights.some((l) => !LIGHTS[l]))) throw T.refuse('same goes by the four lights and all areas: leave out before, areas and dates, or take same away');
  if (inputs.latitude !== undefined && (inputs.same || inputs.tracks || inputs.page === 'builder' || stands || !root)) throw T.refuse('latitude goes with a checkout\'s hub alone: leave out same, tracks, page builder and stand');
  if (inputs.latitude !== undefined) sunAt(root, inputs.latitude);
  if (inputs.same) return sameAs({ inputs, root, cars, body, out, log });
  if (inputs.tracks) {   // the builder's page, with a road in the world (builderroads.js)
    if (!root) throw T.refuse('tracks needs a checkout to photograph'); if (inputs.before || against || T.list(inputs.places).length) throw T.refuse('tracks goes with eyes alone: leave out before, against and places');
    const eyes = await eyesOf(inputs.eyes, root), few = await someOf(root, some, eyes, true); if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'map stills, the builder ' + path.basename(root));
    return require('./builderroads.js').run({ root, eyes, tracks: inputs.tracks, hides: inputs.hides || 'yes', some: few && few.patch, px: PX, out, log, sheet }); }
  if (inputs.plant) throw T.refuse('plant goes with same: it is the change that same has to find');
  const old = inputs.before ? path.resolve(inputs.before) : '';
  if (!root && (inputs.eyes || old)) throw T.refuse((old ? 'before' : 'eyes') + ' needs a checkout to photograph: give checkout as well');
  if (old && !isHub(old)) throw T.refuse(old + ' is not a T-180 checkout: no app/home/world there. before is the older checkout; for a folder of finished pictures give against');
  if (old && old === root) throw T.refuse('before is the same checkout as checkout; give the older one');
  const eyes = await eyesOf(inputs.eyes, inputs.roads ? path.resolve(inputs.roads) : root);
  if (inputs.roads && !eyes.some((e) => e.read)) throw T.refuse('roads goes with an eye on a road or in a place\'s own frame: eyes "<road> @ <metres along it>"');
  const earlier = Object.entries(record(out).shots).filter(([, s]) => s.group).map(([, s]) => ({ name: s.place, group: s.group, says: s.says || '' })), ALL = allOf(idleOf(root || null));
  for (const e of eyes) if (ALL.some((p) => p.name.toLowerCase() === e.name.toLowerCase())) throw T.refuse(`there is a fixed camera called ${e.name}; give the eye another name`);
  const places = jobsOf([...(eyes.length && !T.list(inputs.places).length ? [] : pick(inputs.places, root ? ALL : [...ALL, ...earlier.filter((b) => !ALL.some((p) => p.name === b.name))])), ...eyes], wholes(inputs.car || '1', 'car', 1, cars), wholes(inputs.turned || '0', 'turned', 0, 359), momentsOf(inputs.at || 'start'));
  if (!root && !against) throw T.refuse('nothing to do: give a checkout to photograph, or against, a folder of an earlier pass to lay beside this one');
  if (against && !fs.existsSync(against)) throw T.refuse('there is no folder ' + against);
  if (against === out) throw T.refuse('against is the folder the pictures go to; give the new pass its own');
  if (!(scale > 0) || !(cars > 0)) throw T.refuse('scale and cars are numbers above 0');
  if (!root && some !== 'all') throw T.refuse('areas needs a checkout to photograph: give checkout as well');
  const cut = root ? new Map([[root, await someOf(root, some, places, true, !!stands)], ...(old ? [[old, await someOf(old, some, places, false)]] : [])]) : null;
  const faults = [], notes = new Set(), stood = new Map(), olds = path.join(out, 'before');   // a warning is a note: the engine gives two on every opening. stood: where each picture was taken from
  let browser = null, hub = null;
  if (root && !stands && !process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'map stills ' + path.basename(root), root); t0 = Date.now();   // the wait for a slot is not the hub's opening
  // one checkout, open once, every place in every light; the older one, second, from where the first was seen
  const take = async (root, out, who) => {
    const rec = record(out), mine = [], few = cut.get(root); t0 = Date.now(); if (few) log(`${who}not loaded, so not in the pictures: ${few.out.join(', ') || 'nothing'}`); else if (some !== 'all') notes.add(who + 'the areas of this checkout could not be chosen, so all are loaded');
    hub = stands ? await standing({ root, cars, scale, body, few, date: when[lights[0]], minutes: minutesOf(inputs.minutes), old: stands === 'old', log }) : await openHub({ root, cars, px: PX, scale, date: when[lights[0]], hold: true, log, ac: inputs.installed ? path.resolve(inputs.installed) : '', protos: !who, inject: body === 'car' && !inputs.installed ? standin.inject(root) : '', patches: [NEAR, ...(few ? [few.patch] : []), ...(inputs.latitude !== undefined ? [sunAt(root, inputs.latitude)] : [])] }); browser = hub.browser;
    if (fs.existsSync(path.join(root, 'app/home/world/areas/index.js')) && !hub.applied().includes(NEAR.id)) notes.add(`${who}this checkout's loader does not say which area is due from near by (${NEAR.from} is not in it once), so a place may be pictured in its far version: look twice`);
    if (inputs.latitude !== undefined && !hub.applied().includes('sun-latitude')) mine.push(`${who}the sun stands where it always does: the latitude was not put in`);
    const info = hub.world.info || {}, own = info.gate, gate = Number.isFinite(own) ? own * 180 / Math.PI : own && Number.isFinite(own.a) ? own.a * 180 / Math.PI : GATE;
    if (hub.standing && hub.standing.setup.out.length < (few ? few.out.length : 0)) notes.add(`more stands in this world than was asked for: ${few.out.filter((n) => !hub.standing.setup.out.includes(n)).slice(0, 8).join(', ')}`);
    const mark = hub.old && hub.old.length ? 'OLD-' : '', took = [];
    log(`${who}open in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${hub.world.n} cars, ${places.length} pictures in each of ${lights.join(', ')}`);
    // the cars from before come when nobody looks at their plates: the eye goes up into the sky till they stand
    if (inputs.installed) { const got = await hub.page.evaluate(async () => { const P = window.__W.protoCars; if (!P) return null; window.__still = { pose: { pos: [0, 300, 0], dir: [0, 1, 0.001], fov: 20 }, ev: 0 }; const end = performance.now() + 120000, on = () => { const s = P.state(); return s.shown >= s.of && (!s.far || s.far.made + s.far.failed >= s.of); }; while (!on() && performance.now() < end) await new Promise((r) => setTimeout(r, 200)); return { ...P.state(), ms: Math.round(performance.now()) }; });
      if (got) { log(`the cars from before: ${got.shown} of ${got.of} on their plates, ${got.far ? got.far.made : 0} with a copy for far off, ${got.ms} ms after the page began`); if (got.shown < got.of) mine.push(`${who}only ${got.shown} of ${got.of} cars from before stand`); } }
    let seen = 0, was = hub.standing ? '' : '1 0';
    for (const [i, light] of lights.entries()) {
      const same = !!hub.standing && await hub.page.evaluate((d) => window.__lightIs === d, when[light]);   // a clock that is set again turns every shadow again
      if ((i || hub.standing) && !same) await hub.page.evaluate((d) => { if (!window.__W.solar) throw new Error('this hub has no clock to set'); const R = window.__W.renderer; if (window.__stillBase !== undefined) { R.toneMappingExposure = window.__stillBase; window.__stillBase = undefined; } window.__W.solar.clock(d); window.__lightIs = d; }, when[light]);
      let calm = same && hub.stood;
      // a moment of one's own is exposed as the four are, by whether it is dark then: the hub's sky says so, or in a hub without one the hour
      const as = LIGHTS[light] ? light : (await hub.page.evaluate((d) => { const S = window.__W.solar, h = new Date(d).getHours(); return S && S.sky ? S.sky().day < 0.5 : h < 6 || h > 18; }, when[light])) ? 'night' : 'noon';
      for (const p of places) {
        if (was !== p.car + ' ' + p.turned) { await choose(hub.page, p.car, p.turned); was = p.car + ' ' + p.turned; }
        const key = fileOf(light, p.name), F = who && stood.has(key) ? await sameSpot(hub.page, p, stood.get(key), log) : await poseFor(hub.page, as, p, gate); if (!who) stood.set(key, F);
        const r = await shoot(hub, light, p, F, out, mark + key, calm); took.push(mark + key); calm = !!hub.standing; if (r.late) mine.push(`${who}${light} ${p.name}: ${r.late}`);
        rec.shots[mark + key] = { light, when: when[light], place: p.name, group: p.group, ...(p.says ? { says: p.says } : {}), checkout: root, at: new Date().toISOString(), ...r };
        for (const e of hub.errors.slice(seen)) { if (/^warn/.test(e)) notes.add(e); else mine.push(`${who}${light} ${p.name}: ${e}`); } seen = hub.errors.length;
      }
      log(`${who}${light}: ${places.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    const D = await hub.page.evaluate(() => (window.__desert && window.__desert.areas && window.__desert.areas.info ? JSON.parse(JSON.stringify(window.__desert.areas.info())) : null));
    if (D) { rec.areas = D; log(who + 'areas standing: ' + (Object.keys(D.areas || {}).join(', ') || 'none') + (Object.keys(D.failed || {}).length ? '; LEFT OUT: ' + Object.entries(D.failed).map(([n, w]) => n + ' (' + w + ')').join(', ') : '')); }
    const from = await hub.served(), made = W.stampOf(root, from), now2 = hub.old && hub.old.length ? hub.old : W.changedSince(root, from), told = `T-180 ${made.commit}, ${made.files} files, together ${made.sha}` + (now2.length ? `; OLD: ${now2.slice(0, 12).map((c) => c.file + ' ' + c.why).join(', ')}` : '');
    fs.writeFileSync(path.join(out, `made_from_${made.sha}.json`), JSON.stringify({ ...made, root, old: now2, files: from.files }, null, 1));   // each picture's own list, file by file
    for (const f of took) { const p = path.join(out, f); fs.writeFileSync(p, W.wordsIn(fs.readFileSync(p), told)); rec.shots[f].from = { ...made, ...(now2.length ? { old: now2 } : {}) }; } log(`${who}made from ${told.slice(0, 600)}`);
    if (now2.length) log(`${who}*** ${mark ? 'THESE PICTURES SHOW AN OLD VERSION: they are named OLD-' : 'FILES CHANGED WHILE THIS WAS OPEN: the pictures may show them as they were'} (${now2.map((c) => c.file).slice(0, 12).join(', ')}) ***`);
    for (const r of new Set(await hub.refused())) mine.push(who + 'the content policy refused ' + r);
    for (const m of new Set(hub.missing)) mine.push(who + 'not found: ' + m);
    faults.push(...mine); rec.faults = mine; rec.notes = [...notes]; const now = record(out);   // read again: another run may have added to this pass meanwhile
    fs.writeFileSync(path.join(out, 'stills.json'), JSON.stringify({ ...now, ...rec, shots: { ...now.shots, ...rec.shots } }, null, 1));
  };
  try {
    if (root) {
      await take(root, out, '');
      if (old) { await hub.close(); hub = null; fs.mkdirSync(olds, { recursive: true }); await take(old, olds, 'before, '); }
    } else browser = await launch(PX);
    const every = [...new Set([...Object.keys(when), ...Object.values(record(out).shots).map((s) => s.light)])], known = [...new Map([...ALL, ...earlier, ...places].map((p) => [p.name, p])).values()], groups = [...new Set(places.map((p) => p.group))];
    for (const g of hub && hub.old && hub.old.length ? [] : groups) {   // no sheet of an old world: it would stand beside new pictures
      const mine = known.filter((p) => p.group === g), ls = every.filter((l) => mine.some((p) => fs.existsSync(path.join(out, fileOf(l, p.name))))), have = rowsWith(out, mine, ls); if (!have.length) continue;
      if (root) { const f = path.join(out, `sheet_${g}.jpg`); await sheet(browser, f, `${g}: ${path.basename(out)}`, ls, have.map((p) => [p.name + (p.says ? ': ' + p.says : ''), ls.map((l) => path.join(out, fileOf(l, p.name)))]), g === 'eyes' && have.length < 9 ? 1240 : 620); log('sheet: ' + f); }
      if (against) {
        const both = have.flatMap((p) => ls.filter((l) => fs.existsSync(path.join(against, fileOf(l, p.name))) && fs.existsSync(path.join(out, fileOf(l, p.name)))).map((l) => [`${p.name}, ${l}`, [path.join(against, fileOf(l, p.name)), path.join(out, fileOf(l, p.name))]]));
        if (!both.length) { faults.push(`${g}: no picture is in both passes`); continue; }
        const f = path.join(out, `beside_${g}.jpg`); await sheet(browser, f, `${g}: ${path.basename(against)}, then ${path.basename(out)}`, [path.basename(against), path.basename(out)], both); log('side by side: ' + f);
      }
    }
    if (old) for (const p of places) { const f = path.join(out, `pair_${p.name}.jpg`); await sheet(browser, f, p.name + (p.says ? ': ' + p.says : ''), ['before: ' + path.basename(old), 'now: ' + path.basename(root)], lights.map((l) => [l, [path.join(olds, fileOf(l, p.name)), path.join(out, fileOf(l, p.name))]]), 1240); log('before beside now: ' + f); }
  } catch (e) { throw hub && hub.lost ? hub.lost(e) : e; } finally { if (hub) await hub.close(); else if (browser) await browser.close(); }
  for (const x of notes) log('note ' + x.slice(0, 160));
  for (const f of [...new Set(faults)].slice(0, 20)) log('FAULT ' + f);
  log(`${((Date.now() - t0) / 1000).toFixed(0)} s${faults.length ? ', ' + faults.length + ' faults' : ''}`);
  return faults.length ? 1 : 0;
}
module.exports = { sunAt, inView, run, standing, minutesOf, settle, sheet, NEAR, LIGHTS, GATE, pick, lightsOf, someOf, poseFor, idleOf, momentsOf, ALL, leftIn: () => [] };
