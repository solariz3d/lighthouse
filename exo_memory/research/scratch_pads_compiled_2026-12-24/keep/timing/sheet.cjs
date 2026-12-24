'use strict';
/* sheet.cjs: a one-off of seat O, L405, 2026-12-24. THE CARD SHEET: what each part of a frame costs the graphics card at his window's size, read as
 * the level the card holds the page to (frames running, the first two seconds of every row thrown away), the part on against the part off.
 * One checkout (the tree he gets tonight), one headless browser, uncapped. Three eyes: the hub's own camera at 2560x1560, then standing in the gate
 * looking out along the road, then night.cjs's wall eye, both at 2560x1440. Night with a full moon first, then noon at the hub's own camera.
 *
 * Every part is switched inside the one page. Three are the frame-times bench's own switches (screen reflections, the mirror, the land hidden). The
 * others are fixed when a page is built, so small changes go in as the files are served (never on disk): each sits behind a number the shader reads
 * (the beams' steps; the reading of the shadows; the lamps' light; the land's rock layer, which leaves sand everywhere), and the scene pass is handed
 * out so its samples can be set (the edge smoothing). A switch whose line is not found once, or that the page lacks, is left out and said.
 *
 *   node sheet.cjs <name> [--dry]    --dry: no figure. The page opens with the changes, and each switch is tried once: a picture with it off must
 *                                    differ from the picture with it on, and the page must not complain. For an ordinary slot, before the hold.
 *   out: C:/consonance-scratch/o-l405-out/<name>/ sheet.json, sheet.md. Exit 0 done, 1 failed, 2 his game or hub was opened, 3 out of time,
 *        4 his game or hub runs, 5 the checkout is not at its sha. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
const KEEP = '\nwindow.__gate = {};\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);';
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + KEEP });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const ROOT = 'C:/consonance-scratch/o-l405-sheet', SHA = '271ebac', END = 228000, SPELL = 3000, AWAY = 2000, LIMIT = 8000;
const INPUTS = { window: '2560x1560', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' }, NOON = '2026-12-24T12:30:00';
const G = (name, init) => `(window.__gate.${name} = window.__gate.${name} || TSL.uniform(${init}))`, STACK = '(TSL.getCurrentStack && TSL.getCurrentStack())';
const PATCHES = [
  { id: 'beams', file: '/world/hub/sun.js', from: 'Loop(STEPS, ({ i }) => { acc.addAssign(', to: `Loop(${G('beams', "STEPS, 'int'")}, ({ i }) => { acc.addAssign(` },
  { id: 'lamps-hub', file: '/world/hub/sun.js', from: 'If(r.lessThan(lower.r1 + 90).and(uRing.greaterThan(0)), () => {', to: `If(r.lessThan(lower.r1 + 90).and(uRing.greaterThan(0)).and(${G('lamps', '1')}.greaterThan(0.5)), () => {` },
  { id: 'lamps-kit', file: '/world/kit/shadow.js', from: 'const lampsOn = (P, N, U, onLand = false) => { let sum = vec3(0); if (!lamps.length) return sum;',
    to: `const lampsOn = (P, N, U, onLand = false) => { if (!lamps.length) return vec3(0); if (!${STACK}) return lampsOn0(P, N, U, onLand); const o__ = vec3(0).toVar(); TSL.If(${G('lamps', '1')}.greaterThan(0.5), () => { o__.assign(lampsOn0(P, N, U, onLand)); }); return o__; }; const lampsOn0 = (P, N, U, onLand = false) => { let sum = vec3(0); if (!lamps.length) return sum;` },
  { id: 'shadows-hub', file: '/world/hub/sun_shadow.js', from: '  const read = (uv, z) => texture(depth, uv).compare(z);\n',
    to: `  const read = (uv, z) => { if (!${STACK}) return texture(depth, uv).compare(z); const r__ = float(1).toVar(); TSL.If(${G('shadows', '1')}.greaterThan(0.5), () => { r__.assign(texture(depth, uv).compare(z)); }); return r__; };\n` },
  { id: 'shadows-kit', file: '/world/kit/shadow.js', from: '    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) sum = sum.add(texture(depth, p.add(vec2(i * R, j * R))).compare(z));',
    to: `    { const nine__ = () => { let q__ = float(0); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) q__ = q__.add(texture(depth, p.add(vec2(i * R, j * R))).compare(z)); return q__; }; if (!${STACK}) sum = nine__(); else { const s__ = float(9).toVar(); TSL.If(${G('shadows', '1')}.greaterThan(0.5), () => { s__.assign(nine__()); }); sum = s__; } }` },
  { id: 'rock-a', file: '/world/outside/landskin.js', from: '    if (level) return { alb: sand, N: Ns, ao: float(1), dCam };\n',
    to: `    if (level) return { alb: sand, N: Ns, ao: float(1), dCam };\n    const st__ = !!${STACK}, body__ = () => {\n` },
  { id: 'rock-b', file: '/world/outside/landskin.js', from: '    return { alb, N, ao: dark, dCam };\n',
    to: `    return { alb, N, ao: dark, dCam }; };\n    if (!st__) return body__();\n    const A__ = vec3(sand).toVar(), N__ = vec3(Ns).toVar(), O__ = float(1).toVar(); TSL.If(${G('rock', '1')}.greaterThan(0.5), () => { const o__ = body__(); A__.assign(o__.alb); N__.assign(o__.N); O__.assign(o__.ao); });\n    return { alb: A__, N: N__, ao: O__, dCam };\n` },
  { id: 'scene-pass', file: '/world/world.js', from: 'const scenePass = pass(scene, camera, {', to: 'const scenePass = window.__scenePass = pass(scene, camera, {' },
];
const PARTS = [['beams', 'the beams (40 steps through the shadow picture)'], ['rock', 'the land\'s rock layer (sand left everywhere)'], ['smoothing', 'the edge smoothing (4 samples to none)'], ['reflections', 'the screen reflections'],
  ['shadows', 'the reading of the shadows'], ['mirror', 'the mirror under the cars'], ['land', 'the land (hidden)'], ['lamps', 'the lamps\' light']];

const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const sorted = (a) => [...a].sort((x, y) => x - y), med = (a) => { const s = sorted(a), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), sg = (x) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '-');

// ---- in the page, after cost.js's own install ----
function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land, G = window.__gate, fov0 = cam.fov;
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const hider = (name) => { const objs = []; W.scene.traverse((o) => { if (o.name === name) objs.push(o); }); const shown = objs.map((o) => o.visible), parts = []; for (const o of objs) o.traverse((m) => parts.push([m, m.layers.mask]));
    return { n: objs.length, set: (off) => { objs.forEach((o, k) => { o.visible = off ? false : shown[k]; }); for (const [m, mask] of parts) m.layers.mask = off ? 0 : mask; } }; };
  const land = hider('desert-land'), pools = hider('kit-lamps-on-land'), ssr = W.ssr && W.ssr.pass && typeof W.ssr.pass.updateBefore === 'function' ? W.ssr.pass : null;
  const rt = window.__scenePass && window.__scenePass.renderTarget, samples0 = rt ? rt.samples : 0, beams0 = G.beams ? G.beams.value : 0;
  const SW = {
    beams: G.beams ? (off) => { G.beams.value = off ? 0 : beams0; } : null,
    rock: G.rock ? (off) => { G.rock.value = off ? 0 : 1; } : null,
    smoothing: rt && samples0 > 1 ? (off) => { rt.samples = off ? 0 : samples0; } : null,
    reflections: ssr ? (off) => { if (off) ssr.updateBefore = () => {}; else delete ssr.updateBefore; } : null,
    shadows: G.shadows ? (off) => { G.shadows.value = off ? 0 : 1; } : null,
    mirror: W.mirror && window.__off ? (off) => { window.__off.mirror = !!off; } : null,
    land: land.n ? land.set : null,
    lamps: G.lamps ? (off) => { G.lamps.value = off ? 0 : 1; pools.set(off); } : null,
  };
  const r2 = (x) => Math.round(x * 100) / 100, mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
  window.__cs = {
    has: Object.fromEntries(Object.keys(SW).map((k) => [k, !!SW[k]])), info: { samples0, beams0, landObjects: land.n, lampPools: pools.n, gates: Object.keys(G) },
    set: (k, off) => { SW[k](off); return true; }, size: () => { const c = R.domElement; return [c.width, c.height]; },
    sky: () => { try { const s = W.solar.sky(); return { light: s.light, elev: s.elev, moonIllum: s.moonIllum, moonElev: s.moonElev }; } catch (e) { return { failed: String((e && e.message) || e) }; } },
    clock: async (d) => { await W.solar.clock(new Date(d)); return true; },
    eyes: () => { const i = W.solar.info(), at = (x, z) => { const y = L && L.at ? L.at(x, z) : NaN; return Number.isFinite(y) ? y : -0.05; };
      const rw = i.edge + 27, tw = i.gate + Math.PI / 4, wx = rw * Math.cos(tw), wz = rw * Math.sin(tw), gw = at(wx, wz), rg = i.edge + 7, gx = rg * Math.cos(i.gate), gz = rg * Math.sin(i.gate), gg = at(gx, gz);
      return { hub: null, gate: { pos: [gx, gg + 1.7, gz], at: [gx + 100 * Math.cos(i.gate), gg + 2.5, gz + 100 * Math.sin(i.gate)], fov: fov0 }, wall: { pos: [wx, gw + 1.7, wz], at: [wx + 100 * Math.sin(tw), gw + 3, wz - 100 * Math.cos(tw)], fov: fov0 } }; },
    // frames running for ms, drawn as the hub draws them; what comes back is read from the frames after `away` ms only
    spell: (ms, away) => new Promise((done, fail) => {
      const at = [], script = []; let last = 0, t0 = 0, draws = 0, tris = 0;
      window.dispatchEvent(new Event('pointermove'));
      const step = () => { try {
        const a = performance.now(); if (!t0) t0 = a;
        if (a - t0 >= ms && at.length >= 3) { const gaps = [], sc = [], head = []; for (let k = 0; k + 1 < at.length; k++) { const g = at[k + 1] - at[k]; if (at[k] >= away) { gaps.push(g); sc.push(script[k]); } else if (at[k] < 400) head.push(g); }
          const s = [...gaps].sort((x, y) => x - y); return done({ frames: gaps.length, level: r2(mid(gaps)), p95: r2(s[Math.min(s.length - 1, Math.floor(0.95 * s.length))]), low: r2(s[Math.floor(0.1 * s.length)]), script: r2(mid(sc)), head: r2(mid(head)), draws, tris }); }
        W.tick(Math.min(0.1, last ? (a - last) / 1000 : 1 / 120)); if (S.pose) look(S.pose); W.render();
        at.push(a - t0); script.push(performance.now() - a); last = a; const i = R.info.render; draws = i.drawCalls; tris = i.triangles;
        requestAnimationFrame(step);
      } catch (e) { fail(e); } };
      requestAnimationFrame(step);
    }),
  };
  return { has: window.__cs.has, info: window.__cs.info };
}

function text(res) {
  const out = [`# The card sheet: ${res.name}${res.dry ? ' (a dry run: no figure)' : ''}`, '', `${res.at}. ${res.root} at ${String(res.head).slice(0, 9)}. 14 grey cars of 30 draws, headless, uncapped, one browser, below-normal priority${res.dry ? '' : ', an exclusive hold'}.`,
    `A row is ${SPELL / 1000} s of frames running; its figure is the middle gap of the frames after the first ${AWAY / 1000} s: the level the card holds the page to, where the card's load reads 100. Milliseconds. "takes" is the level with nothing off less the level with the part off.`,
    `Changes made as the files were served: ${(res.applied || []).join(', ') || 'none'}. ${res.dropped && res.dropped.length ? 'NOT made: ' + res.dropped.join('; ') + '.' : ''} Switches in the page: ${Object.entries(res.has || {}).map(([k, v]) => k + (v ? '' : ' (NOT THERE)')).join(', ')}.`, '', ...res.notes.map((n) => `**${n}**`), ''];
  for (const b of res.blocks) { const base = b.rows.filter((r) => r.id === 'nothing').map((r) => r.level), mean = base.reduce((x, y) => x + y, 0) / Math.max(1, base.length), spread = base.length > 1 ? Math.max(...base) - Math.min(...base) : NaN;
    out.push(`## ${b.what}: canvas ${b.size ? b.size.join('x') : '?'}, ${b.sky ? `${b.sky.light}, sun ${f2(b.sky.elev)} deg, moon ${f2(b.sky.moonIllum)} lit at ${f2(b.sky.moonElev)} deg` : ''}; settled ${b.settled}`, `nothing off: ${base.map(f2).join(', ')} (they stand ${f2(spread)} apart)`, '', '| part off | level | takes | of the frame | card load | script | draws | frames | p95 |', '|---|---|---|---|---|---|---|---|---|');
    for (const r of b.rows) out.push(`| ${r.what} | ${f2(r.level)} | ${r.id === 'nothing' ? '' : sg(mean - r.level)} | ${r.id === 'nothing' ? '' : (100 * (mean - r.level) / mean).toFixed(0) + ' %'} | ${r.card && r.card.length ? med(r.card) : '?'} | ${f2(r.script)} | ${r.draws} | ${r.frames} | ${f2(r.p95)} |`);
    out.push(''); }
  if (res.dry) out.push('## The dry run', ...res.tries.map((t) => `- ${t.id}: ${t.there ? `picture ${t.changed ? 'changes' : 'DOES NOT CHANGE'} with it off, and comes back ${t.back ? 'the same' : 'NOT the same'}; the page complained ${t.errors} times` : 'not there'}`));
  return out.join('\n');
}

async function main(name, dry) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['sheet.json', 'sheet.md']) fs.rmSync(path.join(dir, f), { force: true });
  const t0 = Date.now(), left = () => END - (Date.now() - t0), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, dry, at: new Date().toISOString(), root: ROOT, head: '', inputs: INPUTS, blocks: [], tries: [], notes: [], applied: [], dropped: [] };
  const save = () => { fs.writeFileSync(path.join(dir, 'sheet.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'sheet.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length && !dry) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  res.head = git(ROOT, 'rev-parse', 'HEAD'); if (!res.head.startsWith(SHA)) { console.log(`REFUSED: ${ROOT} stands at ${res.head.slice(0, 9)}, not at ${SHA}`); return 5; }
  if (git(ROOT, 'status', '--short').length) res.notes.push(`${ROOT} has files changed and not committed, and they were served`);
  // a change whose line does not stand in its file exactly once is left out, with its partner
  const texts = new Map(), read = (f) => { if (!texts.has(f)) texts.set(f, fs.readFileSync(path.join(ROOT, 'app/home', f), 'utf8').replace(/\r\n/g, '\n')); return texts.get(f); };
  const found = (p) => read(p.file).split(p.from).length - 1, bad = new Set(PATCHES.filter((p) => found(p) !== 1).map((p) => p.id)); for (const pair of [['rock-a', 'rock-b']]) if (pair.some((id) => bad.has(id))) pair.forEach((id) => bad.add(id));
  res.dropped = [...bad].map((id) => `${id} (its line stands ${found(PATCHES.find((p) => p.id === id))} times)`); const patches = PATCHES.filter((p) => !bad.has(p.id)); res.applied = patches.map((p) => p.id);
  log(`changes as served: ${res.applied.join(', ')}${res.dropped.length ? '; NOT: ' + res.dropped.join('; ') : ''}`);
  const loads = [], smi = spawn('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let buf = ''; smi.stdout.on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); const u = Number(l.split(',')[0]); if (Number.isFinite(u)) loads.push([Date.now(), u, l]); } }); smi.on('error', () => {});
  let hub = null, done = false;
  const shut = async () => { try { smi.kill(); } catch (e) { /* gone */ } if (hub) await Promise.race([hub.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = dry ? () => {} : watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  try {
    log('opening');
    const o = await cost.open(ROOT, INPUTS, patches); if (o.missing) throw new Error('a change was not taken by the page as it was served: ' + o.missing);
    hub = o.hub; const page = o.page, at = await page.evaluate(pageSide); res.has = at.has; res.info = at.info;
    const eyes = await page.evaluate(() => window.__cs.eyes()), go = (pose) => page.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT), errs = () => hub.errors.filter((e) => !/^warn/.test(e)).length;
    log(`open; switches: ${Object.entries(at.has).map(([k, v]) => k + (v ? '' : ' (NOT THERE)')).join(', ')}; ${JSON.stringify(at.info)}; the page has complained ${errs()} times`);
    const sw = (id, off) => page.evaluate((k, b) => window.__cs.set(k, b), id, off), parts = PARTS.filter(([id]) => at.has[id]);
    if (dry) {   // each switch once at the hub's own camera: the picture with it off, and back
      const shot = async () => { for (let k = 0; k < 6; k++) await page.evaluate(() => window.__sheet.frame()); return crypto.createHash('sha1').update(await page.screenshot({ type: 'png' })).digest('hex'); };
      await go(eyes.hub);
      for (const [where, pose] of [['the hub\'s own camera', eyes.hub], ['the gate', eyes.gate]]) { await go(pose); const was = await shot();
        for (const [id] of PARTS) { if (!at.has[id]) { res.tries.push({ id: `${id}, ${where}`, there: false }); continue; } const e0 = errs(); await sw(id, true); const off = await shot(); await sw(id, false); const on = await shot();
          res.tries.push({ id: `${id}, ${where}`, there: true, changed: off !== was, back: on === was, errors: errs() - e0 }); save(); log(`${id}, ${where}: off ${off !== was ? 'changes the picture' : 'DOES NOT CHANGE the picture'}, back ${on === was ? 'the same' : 'NOT the same'}, complaints ${errs() - e0}`); } }
      const r = await page.evaluate((ms, aw) => window.__cs.spell(ms, aw), 1500, 500); log(`a short spell runs: ${JSON.stringify(r)}`);
      res.errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 12); done = true; save(); console.log('\n' + text(res)); if (res.errors.length) console.log('complaints:\n' + res.errors.join('\n')); return 0;
    }
    const block = async (id, what, pose, list, more = async () => {}) => {
      if (left() < 4 * (SPELL + 400)) { res.notes.push(`left out for time: ${what}`); log(`left out for time: ${what}`); return; }
      await more(); const settled = await go(pose), b = { id, what, settled: !!(settled && settled.settled), size: await page.evaluate(() => window.__cs.size()), sky: await page.evaluate(() => window.__cs.sky()), rows: [] }; res.blocks.push(b);
      const row = async (rid, rwhat, set) => { if (left() < SPELL + 2500) { if (!b.cut) { b.cut = true; res.notes.push(`${what}: cut for time before "${rwhat}"`); } return; }
        if (set) await sw(set, true); const w0 = Date.now(); let r; try { r = await page.evaluate((ms, aw) => window.__cs.spell(ms, aw), SPELL, AWAY); } finally { if (set) await sw(set, false); }
        const w1 = Date.now(); b.rows.push({ id: rid, what: rwhat, card: loads.filter((l) => l[0] >= w0 + AWAY + 300 && l[0] <= w1).map((l) => l[1]), ...r }); save(); log(`${what} | ${rwhat}: ${f2(r.level)} ms (script ${f2(r.script)}, card ${med(b.rows[b.rows.length - 1].card)})`); };
      await row('nothing', 'nothing off'); for (const [pid, pwhat] of list) await row(pid, pwhat, pid); await row('nothing', 'nothing off, again');
    };
    await block('hub-night', 'the hub\'s own camera, night', eyes.hub, parts);   // one place, each part off once (the chair's 03:33)
    res.errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 12); if (res.errors.length) res.notes.push(`the page complained ${res.errors.length} times (sheet.json, errors)`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`);
    return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); if (hub) res.errors = [...new Set(hub.errors)].slice(0, 12); try { save(); } catch (x) { console.error(String(x)); } if (hub && hub.errors.length) console.error('complaints:\n' + [...new Set(hub.errors)].slice(0, 12).join('\n')); return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2], process.argv.includes('--dry')).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
