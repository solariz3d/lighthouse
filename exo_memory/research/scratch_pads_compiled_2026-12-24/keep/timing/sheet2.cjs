'use strict';
/* sheet2.cjs: a one-off of seat O, L405, 2026-12-24. THE CARD SHEET, second hold: the parts of a frame the first sheet gave no name. As sheet.cjs: the
 * level the card holds the page to (frames running, the first two seconds of every row thrown away), his window's size, headless, uncapped.
 * The tree is C's beams (the base he gets tonight and one commit), so "nothing off" here against the first sheet's is the beams new against old, across runs.
 *
 * Two pages, one after the other, because the edge smoothing can only be left out as a page is built:
 *   first  the page built with no samples: one row at the hub's own camera by night;
 *   then   the page as it ships: the hub's own camera by night with the building, the cars, the plants and the sky each hidden once; then standing in
 *          the gate looking out at noon, with the land hidden and with the land's rock layer off (one number the land's shader reads, put in as served).
 * The second page is opened only if the first one's opening says there is time for it. A row that does not fit is dropped.
 *
 *   node sheet2.cjs <name>     out: C:/consonance-scratch/o-l405-out/<name>/ sheet.json, sheet.md, gate_day.jpg
 *   Exit 0 done, 1 failed, 2 his game or hub was opened, 3 out of time, 4 his game or hub runs, 5 the checkout is not at its sha. */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
const KEEP = '\nwindow.__gate = {};\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);';
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + KEEP });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const ROOT = 'C:/consonance-scratch/o-l405-sheet', SHA = '6a26cec', END = 228000, SPELL = 3000, AWAY = 2000, LIMIT = 6000;
const INPUTS = { window: '2560x1560', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' }, NOON = '2026-12-24T12:30:00';
const STACK = '(TSL.getCurrentStack && TSL.getCurrentStack())', GATE = '(window.__gate.rock = window.__gate.rock || TSL.uniform(1))';
const ROCK = [
  { id: 'rock-a', file: '/world/outside/landskin.js', from: '    if (level) return { alb: sand, N: Ns, ao: float(1), dCam };\n', to: `    if (level) return { alb: sand, N: Ns, ao: float(1), dCam };\n    const st__ = !!${STACK}, body__ = () => {\n` },
  { id: 'rock-b', file: '/world/outside/landskin.js', from: '    return { alb, N, ao: dark, dCam };\n',
    to: `    return { alb, N, ao: dark, dCam }; };\n    if (!st__) return body__();\n    const A__ = vec3(sand).toVar(), N__ = vec3(Ns).toVar(), O__ = float(1).toVar(); TSL.If(${GATE}.greaterThan(0.5), () => { const o__ = body__(); A__.assign(o__.alb); N__.assign(o__.N); O__.assign(o__.ao); });\n    return { alb: A__, N: N__, ao: O__, dCam };\n` },
];
const SMOOTH = [{ id: 'smoothing', file: '/world/hub/garden_leaf.js', from: 'export const SAMPLES = 4;', to: 'export const SAMPLES = 0;' }];
const NIGHT = [['building', 'the hub\'s building hidden (shell, floor, roof)'], ['cars', 'the 14 cars hidden (their mirror with them)'], ['plants', 'the plants hidden (the hub\'s garden and the desert\'s)'], ['sky', 'the sky not drawn']];
const DAY = [['land', 'the land hidden'], ['rock', 'the land\'s rock layer off (sand left everywhere)']];

const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), sg = (x) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '-');

// ---- in the page, after cost.js's own install ----
function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land, G = window.__gate, fov0 = cam.fov;
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const hider = (objs) => { const shown = objs.map((o) => o.visible), parts = []; for (const o of objs) o.traverse((m) => parts.push([m, m.layers.mask]));
    return { n: objs.length, set: (off) => { objs.forEach((o, k) => { o.visible = off ? false : shown[k]; }); for (const [m, mask] of parts) m.layers.mask = off ? 0 : mask; } }; };
  const named = (re) => { const hit = []; W.scene.traverse((o) => { if (o.name && re.test(o.name)) hit.push(o); }); return hit; };
  const carTops = W.scene.children.filter((c) => { if (c.isCamera || c.isLight) return false; let car = false; c.traverse((o) => { if (o.isMesh && o.layers.isEnabled(9)) car = true; }); return car; });   // the mirror's layer holds the cars alone
  const building = hider(named(/^hub-(shell|floor|roof)$/)), cars = hider(carTops), plants = hider(named(/^hub-garden$|^hub-green-|^wild-(?!stone|pebble|shade)/)), land = hider(named(/^desert-land$/));
  const bgN = W.scene.backgroundNode, bg = W.scene.background;
  const SW = {
    building: building.n ? building.set : null, cars: cars.n ? cars.set : null, plants: plants.n ? plants.set : null, land: land.n ? land.set : null,
    sky: bgN || bg ? (off) => { W.scene.backgroundNode = off ? null : bgN; W.scene.background = off ? null : bg; } : null,
    rock: G.rock ? (off) => { G.rock.value = off ? 0 : 1; } : null,
  };
  const r2 = (x) => Math.round(x * 100) / 100, mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
  window.__cs = {
    has: Object.fromEntries(Object.keys(SW).map((k) => [k, !!SW[k]])), info: { building: building.n, cars: cars.n, plants: plants.n, land: land.n, samples: W.ssr && W.ssr.scene && W.ssr.scene.renderTarget ? W.ssr.scene.renderTarget.samples : null },
    set: (k, off) => { SW[k](off); return true; }, size: () => { const c = R.domElement; return [c.width, c.height]; },
    sky: () => { try { const s = W.solar.sky(); return { light: s.light, elev: s.elev, moonIllum: s.moonIllum, moonElev: s.moonElev }; } catch (e) { return { failed: String((e && e.message) || e) }; } },
    clock: async (d) => { await W.solar.clock(new Date(d)); return true; },
    eyes: () => { const i = W.solar.info(), at = (x, z) => { const y = L && L.at ? L.at(x, z) : NaN; return Number.isFinite(y) ? y : -0.05; }, rg = i.edge + 7, gx = rg * Math.cos(i.gate), gz = rg * Math.sin(i.gate), gg = at(gx, gz);
      return { hub: null, gate: { pos: [gx, gg + 1.7, gz], at: [gx + 100 * Math.cos(i.gate), gg + 2.5, gz + 100 * Math.sin(i.gate)], fov: fov0 } }; },
    // frames running for ms, drawn as the hub draws them; what comes back is read from the frames after `away` ms only
    spell: (ms, away) => new Promise((done, fail) => {
      const at = [], script = []; let last = 0, t0 = 0, draws = 0;
      window.dispatchEvent(new Event('pointermove'));
      const step = () => { try {
        const a = performance.now(); if (!t0) t0 = a;
        if (a - t0 >= ms && at.length >= 3) { const gaps = [], sc = []; for (let k = 0; k + 1 < at.length; k++) if (at[k] >= away) { gaps.push(at[k + 1] - at[k]); sc.push(script[k]); }
          const s = [...gaps].sort((x, y) => x - y); return done({ frames: gaps.length, level: r2(mid(gaps)), p95: s.length ? r2(s[Math.min(s.length - 1, Math.floor(0.95 * s.length))]) : null, script: r2(mid(sc)), draws }); }
        W.tick(Math.min(0.1, last ? (a - last) / 1000 : 1 / 120)); if (S.pose) look(S.pose); W.render();
        at.push(a - t0); script.push(performance.now() - a); last = a; draws = R.info.render.drawCalls;
        requestAnimationFrame(step);
      } catch (e) { fail(e); } };
      requestAnimationFrame(step);
    }),
  };
  return { has: window.__cs.has, info: window.__cs.info };
}

function text(res) {
  const out = [`# The card sheet, second hold: ${res.name}`, '', `${res.at}. ${res.root} at ${String(res.head).slice(0, 9)} (C's beams on the base he gets tonight). 14 grey cars of 30 draws, headless, uncapped, below-normal priority, an exclusive hold.`,
    `A row is ${SPELL / 1000} s of frames running; its figure is the middle gap of the frames after the first ${AWAY / 1000} s: the level the card holds the page to where the card's load reads 100; where it reads less, the page is not waiting for the card and the figure is the script's. Milliseconds. "takes" is the level with nothing off less the level of the row.`,
    'A thing hidden also lets the card draw what stood behind it, so its row is the net of the two. The first page opened in ' + f2((res.openB || 0) / 1000) + ' s, the second in ' + f2((res.openA || 0) / 1000) + ' s.', '', ...res.notes.map((n) => `**${n}**`), ''];
  const meanOf = (id) => { const b = res.blocks.find((x) => x.id === id), l = b ? b.rows.filter((r) => r.id === 'nothing').map((r) => r.level) : []; return l.length ? l.reduce((x, y) => x + y, 0) / l.length : NaN; };
  for (const b of res.blocks) { const base = b.rows.filter((r) => r.id === 'nothing').map((r) => r.level), mean = b.id === 'hub-night-plain' ? meanOf('hub-night') : meanOf(b.id);
    out.push(`## ${b.what}: canvas ${b.size ? b.size.join('x') : '?'}, ${b.sky ? `${b.sky.light}, sun ${f2(b.sky.elev)} deg, moon ${f2(b.sky.moonIllum)} lit at ${f2(b.sky.moonElev)} deg` : ''}; settled ${b.settled}; ${JSON.stringify(b.info)}`, '', '| row | level | takes | of the frame | card load | script | draws | frames | p95 |', '|---|---|---|---|---|---|---|---|---|');
    for (const r of b.rows) { const cmp = b.id === 'hub-night-plain' || r.id !== 'nothing'; out.push(`| ${r.what} | ${f2(r.level)} | ${cmp ? sg(mean - r.level) : ''} | ${cmp && Number.isFinite(mean) ? (100 * (mean - r.level) / mean).toFixed(0) + ' %' : ''} | ${r.card && r.card.length ? med(r.card) : '?'} | ${f2(r.script)} | ${r.draws} | ${r.frames} | ${f2(r.p95)} |`); }
    if (base.length > 1) out.push('', `nothing off: ${base.map(f2).join(', ')} (they stand ${f2(Math.max(...base) - Math.min(...base))} apart)`);
    out.push(''); }
  return out.join('\n');
}

async function main(name) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['sheet.json', 'sheet.md', 'gate_day.jpg']) fs.rmSync(path.join(dir, f), { force: true });
  const t0 = Date.now(), left = () => END - (Date.now() - t0), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, at: new Date().toISOString(), root: ROOT, head: '', inputs: INPUTS, blocks: [], notes: [] };
  const save = () => { fs.writeFileSync(path.join(dir, 'sheet.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'sheet.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  res.head = git(ROOT, 'rev-parse', 'HEAD'); if (!res.head.startsWith(SHA)) { console.log(`REFUSED: ${ROOT} stands at ${res.head.slice(0, 9)}, not at ${SHA}`); return 5; }
  if (git(ROOT, 'status', '--short').length) res.notes.push(`${ROOT} has files changed and not committed, and they were served`);
  const skin = fs.readFileSync(path.join(ROOT, 'app/home/world/outside/landskin.js'), 'utf8').replace(/\r\n/g, '\n'), rockOk = ROCK.every((p) => skin.split(p.from).length === 2);
  if (!rockOk) res.notes.push('the rock layer\'s switch was left out: its lines do not stand once in the land\'s skin');
  const loads = [], smi = spawn('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let buf = ''; smi.stdout.on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); const u = Number(l.split(',')[0]); if (Number.isFinite(u)) loads.push([Date.now(), u]); } }); smi.on('error', () => {});
  const hubs = []; let done = false;
  const shut = async () => { try { smi.kill(); } catch (e) { /* gone */ } await Promise.race([Promise.all(hubs.map((h) => h.close().catch(() => {}))), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  const opened = async (patches, what) => { const a = Date.now(), o = await cost.open(ROOT, INPUTS, patches); if (o.missing) throw new Error(`${what}: a change was not taken by the page as it was served: ${o.missing}`);
    hubs.push(o.hub); const at = await o.page.evaluate(pageSide); log(`${what} open in ${((Date.now() - a) / 1000).toFixed(1)} s; ${JSON.stringify(at)}`); return { hub: o.hub, page: o.page, has: at.has, info: at.info, took: Date.now() - a }; };
  const block = async (P, id, what, pose, list, { again = true, before = async () => {} } = {}) => {
    if (left() < LIMIT + 2 * SPELL) { res.notes.push(`left out for time: ${what}`); log(`left out for time: ${what}`); return; }
    await before(); const settled = await P.page.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT);
    const b = { id, what, info: P.info, settled: !!(settled && settled.settled), size: await P.page.evaluate(() => window.__cs.size()), sky: await P.page.evaluate(() => window.__cs.sky()), rows: [] }; res.blocks.push(b);
    const row = async (rid, rwhat, set) => { if (left() < SPELL + 2500) { if (!b.cut) { b.cut = true; res.notes.push(`${what}: cut for time before "${rwhat}"`); } return; }
      if (set && !P.has[set]) { res.notes.push(`${what}: no such thing in the page: ${rwhat}`); return; }
      if (set) await P.page.evaluate((k) => window.__cs.set(k, true), set); const w0 = Date.now(); let r; try { r = await P.page.evaluate((ms, aw) => window.__cs.spell(ms, aw), SPELL, AWAY); } finally { if (set) await P.page.evaluate((k) => window.__cs.set(k, false), set); }
      const card = loads.filter((l) => l[0] >= w0 + AWAY + 300 && l[0] <= Date.now()).map((l) => l[1]); b.rows.push({ id: rid, what: rwhat, card, ...r }); save(); log(`${what} | ${rwhat}: ${f2(r.level)} ms (script ${f2(r.script)}, draws ${r.draws}, card ${med(card)})`); };
    await row('nothing', 'nothing off'); for (const [pid, pwhat] of list) await row(pid, pwhat, pid); if (again) await row('nothing', 'nothing off, again');
    return b;
  };
  try {
    log('opening the page built with no samples');
    const PB = await opened(SMOOTH, 'the page with no samples'); res.openB = PB.took;
    await block(PB, 'hub-night-plain', 'the hub\'s own camera, night, the page built with no samples (against the page as it ships, below)', null, [], { again: false });
    if (left() < PB.took + 4 * SPELL + LIMIT) { res.notes.push(`the page as it ships was not opened: the first opening took ${f2(PB.took / 1000)} s and ${f2(left() / 1000)} s were left`); log('no time for the second page'); }
    else {
      log('opening the page as it ships');
      const PA = await opened(rockOk ? ROCK : [], 'the page as it ships'); res.openA = PA.took;
      await block(PA, 'hub-night', 'the hub\'s own camera, night', null, NIGHT);
      const eyes = await PA.page.evaluate(() => window.__cs.eyes());
      const day = await block(PA, 'gate-day', 'standing in the gate, looking out, noon', eyes.gate, DAY, { before: () => PA.page.evaluate((d) => window.__cs.clock(d), NOON) });
      if (day && left() > 4000) { try { fs.writeFileSync(path.join(dir, 'gate_day.jpg'), await PA.page.screenshot({ type: 'jpeg', quality: 80 })); } catch (e) { res.notes.push('no picture of the gate: ' + String((e && e.message) || e)); } }
    }
    res.errors = [...new Set(hubs.flatMap((h) => h.errors).filter((e) => !/^warn/.test(e)))].slice(0, 12); if (res.errors.length) res.notes.push(`the pages complained ${res.errors.length} times (sheet.json, errors)`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`);
    return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); res.errors = [...new Set(hubs.flatMap((h) => h.errors))].slice(0, 12); try { save(); } catch (x) { console.error(String(x)); } if (res.errors.length) console.error('complaints:\n' + res.errors.join('\n')); return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
