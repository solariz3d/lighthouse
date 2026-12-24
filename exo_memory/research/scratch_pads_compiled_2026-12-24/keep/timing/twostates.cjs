'use strict';
/* twostates.cjs: a one-off of seat O, L405, 2026-12-24. What puts the page's script time into its slow state. One checkout, one headless browser, the
 * camera held at night.cjs's wall eye, frames running as the hub draws them. Each frame: its start, its script (tick, render), and the time inside each
 * kind of call to the card, taken by wrapping the browser's own WebGPU methods before the page loads. The same view through several spells:
 *   base      2560x1440, the browser's sampling profiler on          base2    the same, profiler off
 *   small     the window at 1280x720: a quarter of the pixels for the card, the same work for script          smaller   640x360
 *   back      2560x1440 again
 *   card+     a cost planted on the card (the bench's own square), none in script
 *   script+   8 ms planted in script, none on the card
 *   own       the hub's own loop and its own camera, nothing of mine in the frame: gaps and the calls only
 * Beside them: the card's load as its driver reads it, twice a second, and the processor time of the page's process and of the drawing process.
 *
 * WHAT WOULD SAY WHAT, fixed before the run. The page waiting for the card: the slow level falls with the pixels and rises with the planted card cost,
 * the extra time sits inside calls to the card, and the page's own processor time for a frame does not rise with it. The hub's own code doing more
 * work: the extra sits in tick, or in render outside the calls, and the page's processor time rises with it, whatever the pixels. The machine: the
 * extra is spread over every part alike.
 *
 *   node twostates.cjs <name>     out: C:/consonance-scratch/o-l405-out/<name>/ twostates.json, twostates.md, base.cpuprofile. Exits as night.cjs. */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
function wrapSide() {
  const T = window.__gpuT = { acc: {}, n: {} };
  const wrap = (C, names, key) => { const P = window[C] && window[C].prototype; if (!P) return; if (!(key in T.acc)) { T.acc[key] = 0; T.n[key] = 0; }
    for (const name of names) { const f = P[name]; if (typeof f !== 'function') continue; P[name] = function () { const t = performance.now(), r = f.apply(this, arguments); T.acc[key] += performance.now() - t; T.n[key]++; return r; }; } };
  wrap('GPUCanvasContext', ['getCurrentTexture'], 'getCurrentTexture'); wrap('GPUQueue', ['submit'], 'submit'); wrap('GPUQueue', ['writeBuffer', 'writeTexture', 'copyExternalImageToTexture'], 'write');
  wrap('GPUCommandEncoder', ['finish'], 'finish'); wrap('GPUCommandEncoder', ['beginRenderPass', 'beginComputePass', 'copyTextureToTexture', 'copyBufferToBuffer', 'resolveQuerySet'], 'encoder');
  wrap('GPURenderPassEncoder', ['end'], 'passEnd'); wrap('GPURenderPassEncoder', ['draw', 'drawIndexed', 'drawIndirect', 'drawIndexedIndirect', 'setPipeline', 'setBindGroup', 'setVertexBuffer', 'setIndexBuffer', 'setViewport', 'setScissorRect'], 'passCalls');
  wrap('GPUDevice', ['createCommandEncoder', 'createBindGroup', 'createBuffer', 'createTexture', 'createRenderPipeline', 'createSampler', 'createShaderModule', 'createBindGroupLayout', 'createPipelineLayout'], 'create'); wrap('GPUTexture', ['createView'], 'createView');
}
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
const KEEP = '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);\n(' + wrapSide + ')();';
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + KEEP });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const ROOT = 'C:/consonance-scratch/c-l405-night', SHA = '8d05f7b', END = 228000, LIMIT = 8000;
const INPUTS = { window: '2560x1440', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' };
const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const sorted = (a) => [...a].sort((x, y) => x - y);
const med = (a) => { const s = sorted(a), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), sg = (x) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '-');
const smooth = (a) => a.map((_, i) => med(a.slice(Math.max(0, i - 2), i + 3)));
// two levels of a list, or one: the middles of the low and the high share, moved until they stand
function split(v) { const s = sorted(v); let a = s[Math.floor(0.1 * s.length)], b = s[Math.floor(0.9 * s.length)];
  for (let k = 0; k < 12; k++) { const A = [], Z = []; for (const x of v) (Math.abs(x - a) <= Math.abs(x - b) ? A : Z).push(x); if (!A.length || !Z.length) break; a = med(A); b = med(Z); }
  return b - a > Math.max(1, 0.25 * a) ? { two: true, fast: a, slow: b, cut: (a + b) / 2 } : { two: false, fast: med(v), slow: NaN, cut: Infinity }; }

// ---- in the page, after cost.js's own install ----
function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land, T = window.__gpuT, keys = Object.keys(T.acc);
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const busy = (ms) => { const t = performance.now(); while (performance.now() - t < ms); }, r2 = (x) => Math.round(x * 100) / 100;
  window.__two = {
    keys, fov: cam.fov, size: () => { const c = R.domElement; return [c.width, c.height]; },
    wall: () => { const i = W.solar.info(), r = i.edge + 27, th = i.gate + Math.PI / 4, px = r * Math.cos(th), pz = r * Math.sin(th), y = L && L.at ? L.at(px, pz) : NaN, g = Number.isFinite(y) ? y : -0.05;
      return { pos: [px, g + 1.7, pz], at: [px + 100 * Math.sin(th), g + 3, pz - 100 * Math.cos(th)], fov: cam.fov }; },
    // frames running for ms, drawn as the hub draws them, the camera held. A row: start, script, tick, render, then the time inside each kind of call
    spell: (ms) => new Promise((done, fail) => {
      const rows = []; let last = 0, t0 = 0, draws = 0, tris = 0;
      window.dispatchEvent(new Event('pointermove'));
      const step = () => { try {
        const a = performance.now(); if (!t0) t0 = a;
        if (a - t0 >= ms && rows.length >= 3) return done({ rows, draws, tris });
        const g0 = keys.map((k) => T.acc[k]);
        W.tick(Math.min(0.1, last ? (a - last) / 1000 : 1 / 120)); const b = performance.now(); if (S.pose) look(S.pose); if (S.script) busy(S.script); W.render(); if (S.card && S.burn) S.burn.draw();
        const c = performance.now(); rows.push([r2(a - t0), r2(c - a), r2(b - a), r2(c - b), ...keys.map((k, i) => r2(T.acc[k] - g0[i]))]); last = a;
        const i = R.info.render; draws = i.drawCalls; tris = i.triangles;
        requestAnimationFrame(step);
      } catch (e) { fail(e); } };
      requestAnimationFrame(step);
    }),
    // the hub's own loop drawing. A row: start, gap, then the calls between two of my looks
    own: (ms) => new Promise((done) => {
      const rows = []; let last = 0, t0 = 0, g0 = null;
      window.dispatchEvent(new Event('pointermove')); window.__hand = false;
      const step = () => { const a = performance.now(); if (!t0) t0 = a; const g = keys.map((k) => T.acc[k]); if (g0) rows.push([r2(last - t0), r2(a - last), ...g.map((x, i) => r2(x - g0[i]))]); g0 = g; last = a;
        if (a - t0 >= ms && rows.length >= 3) { window.__hand = true; return done({ rows, draws: 0, tris: 0 }); } requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }),
  };
  return keys;
}

// ---- one spell read: its levels, the runs of slow and fast in order, and where the slow one's extra sits ----
function read(p, keys) {
  const own = p.id === 'own', n = own ? p.rows.length : p.rows.length - 1, gap = own ? p.rows.map((r) => r[1]) : p.rows.slice(0, n).map((r, i) => p.rows[i + 1][0] - r[0]);
  const names = own ? keys : ['script', 'tick', 'render', ...keys], col = (k) => p.rows.slice(0, n).map((r) => r[(own ? 2 : 1) + k]);
  const sm = smooth(gap), L = split(sm), slow = sm.map((x) => x > L.cut), pick = (a, b) => a.filter((_, i) => slow[i] === b);
  const runs = []; for (const b of slow) { const l = runs[runs.length - 1]; if (l && l[0] === b) l[1]++; else runs.push([b, 1]); }
  const parts = names.map((name, k) => { const c = col(k); return { name, fast: med(pick(c, false)), slow: L.two ? med(pick(c, true)) : NaN }; });
  const total = gap.reduce((x, y) => x + y, 0);
  return { frames: n, two: L.two, fast: med(pick(gap, false)), slow: L.two ? med(pick(gap, true)) : NaN, slowShare: slow.filter(Boolean).length / Math.max(1, n), runs: runs.slice(0, 14).map(([b, k]) => (b ? 'S' : 'F') + k).join(' ') + (runs.length > 14 ? ` ... (${runs.length} runs)` : ''),
    parts, cpuPage: p.cpu ? p.cpu.renderer / Math.max(1, n) : NaN, cpuDraw: p.cpu ? p.cpu.gpu / Math.max(1, n) : NaN, busyPage: p.cpu ? p.cpu.renderer / total : NaN, card: p.cardLoad };
}
function line(p) {
  const r = p.read, big = r.parts.filter((x) => Number.isFinite(x.slow - x.fast) && Math.abs(x.slow - x.fast) >= 0.15).map((x) => `${x.name} ${sg(x.slow - x.fast)}`).join(', ');
  return [`${p.id} (${p.what}; canvas ${p.size ? p.size.join('x') : '?'}): ${r.frames} frames; ${r.two ? `fast ${f2(r.fast)} ms, slow ${f2(r.slow)} ms, slow for ${(100 * r.slowShare).toFixed(0)} % of the frames` : `one level, ${f2(r.fast)} ms`}`,
    `   in order: ${r.runs}`,
    `   a fast frame: ${r.parts.map((x) => `${x.name} ${f2(x.fast)}`).join(', ')}`,
    r.two ? `   the slow frame's extra: ${big || 'nowhere over 0.15 ms'}` : '',
    `   the page's process ${f2(r.cpuPage)} ms of processor a frame (busy ${f2(r.busyPage)} of the time), the drawing process ${f2(r.cpuDraw)}; the card's load by its driver: ${r.card && r.card.length ? `median ${med(r.card)} %, ${Math.min(...r.card)} to ${Math.max(...r.card)} (${r.card.length} readings)` : 'not read'}`].filter(Boolean).join('\n');
}
const text = (res) => [`# The two states: ${res.name}`, '', `${res.at}. ${res.root} at ${String(res.head).slice(0, 9)}. 14 grey cars of 30 draws, headless, uncapped, one browser, below-normal priority, an exclusive hold; the hub's clock still at a full-moon night. The view: night.cjs's wall eye. Milliseconds.`,
  `The calls timed: ${(res.keys || []).join(', ')}. The page's clock steps by 0.1 ms.`, '', ...res.notes.map((n) => `**${n}**`), '', ...res.phases.map(line)].join('\n');

async function main(name) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['twostates.json', 'twostates.md', 'base.cpuprofile']) fs.rmSync(path.join(dir, f), { force: true });
  const t0 = Date.now(), left = () => END - (Date.now() - t0), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, at: new Date().toISOString(), root: ROOT, head: '', inputs: INPUTS, keys: [], phases: [], notes: [] };
  const save = () => { fs.writeFileSync(path.join(dir, 'twostates.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'twostates.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  res.head = git(ROOT, 'rev-parse', 'HEAD'); if (!res.head.startsWith(SHA)) { console.log(`REFUSED: ${ROOT} stands at ${res.head.slice(0, 9)}, not at ${SHA}`); return 5; }
  const dirty = git(ROOT, 'status', '--short', '--', 'app', 'src-tauri').split('\n').filter(Boolean); if (dirty.length) res.notes.push(`${dirty.length} files changed and not committed in ${ROOT} (${dirty.slice(0, 4).join('; ')}), and they were served`);
  const cpu = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', '(Get-CimInstance Win32_Processor | ForEach-Object { $_.Name + " | cores " + $_.NumberOfCores + " | logical " + $_.NumberOfLogicalProcessors }) -join "; "'], { encoding: 'utf8', windowsHide: true }); res.processor = cpu.status === 0 ? cpu.stdout.trim() : null;
  // the card's load by its driver, twice a second, each reading with its time
  const loads = [], smi = spawn('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used,name', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let buf = ''; smi.stdout.on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); const u = Number(l.split(',')[0]); if (Number.isFinite(u)) loads.push([Date.now(), u, l]); } }); smi.on('error', () => {});
  let hub = null, done = false;
  const shut = async () => { try { smi.kill(); } catch (e) { /* gone */ } if (hub) await Promise.race([hub.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  try {
    log(`processor: ${res.processor}; opening`);
    const o = await cost.open(ROOT, INPUTS, []); hub = o.hub; const page = o.page;
    res.keys = await page.evaluate(pageSide); res.how = o.how; res.cardName = loads.length ? loads[loads.length - 1][2] : null;
    const pose = await page.evaluate(() => window.__two.wall()), go = () => page.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT);
    const bcdp = await hub.browser.target().createCDPSession();
    const procs = async () => { try { const { processInfo } = await bcdp.send('SystemInfo.getProcessInfo'), of = (t) => processInfo.filter((p) => p.type === t).reduce((x, p) => x + p.cpuTime, 0) * 1000; return { gpu: of('GPU'), renderer: of('renderer') }; } catch (e) { return null; } };
    const phase = async (id, what, ms, set = {}) => {
      if (left() < ms + 9000) { res.notes.push(`left out for time: ${id} (${what})`); log(`left out for time: ${id}`); return; }
      const c0 = await procs(), w0 = Date.now();
      const r = await page.evaluate(async (t, s) => { const S = window.__sheet; S.script = s.script || 0; S.card = !!s.card; try { return s.own ? await window.__two.own(t) : await window.__two.spell(t); } finally { S.script = 0; S.card = false; } }, ms, set);
      const w1 = Date.now(), c1 = await procs(), size = await page.evaluate(() => window.__two.size());
      const p = { id, what, ms, size, cpu: c0 && c1 ? { renderer: c1.renderer - c0.renderer, gpu: c1.gpu - c0.gpu } : null, cardLoad: loads.filter((l) => l[0] >= w0 + 600 && l[0] <= w1).map((l) => l[1]), ...r };
      p.read = read(p, res.keys); res.phases.push(p); save(); log(line(p));
    };
    const settled = await go(); log(`open and at the wall eye (settled ${settled && settled.settled}); the card's clock ${o.how.clock ? 'read' : 'not read'}, the planted square ${o.how.burn ? 'there' : 'NOT there'}`);
    const cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
    await phase('base', '2560x1440, the profiler on', 12000);
    const { profile } = await cdp.send('Profiler.stop'); await cdp.send('Profiler.disable'); fs.writeFileSync(path.join(dir, 'base.cpuprofile'), JSON.stringify(profile));
    await phase('base2', '2560x1440, the profiler off', 6000);
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 }); await go(); await phase('small', 'the window at 1280x720', 7000);
    await page.setViewport({ width: 640, height: 360, deviceScaleFactor: 1 }); await go(); await phase('smaller', 'the window at 640x360', 5000);
    await page.setViewport({ width: 2560, height: 1440, deviceScaleFactor: 1 }); await go(); await phase('back', '2560x1440 again', 7000);
    if (o.how.burn && left() > 22000) { const cal = await page.evaluate((t, f) => window.__sheet.calibrate(t, f), 4, 12); res.planted = cal; log(`planted on the card: ${cal ? `${cal.rounds} rounds, ${f2(cal.wall)} ms by the wall clock` : 'could not be set'}`); if (cal) await phase('card+', `a cost of ${f2(cal.wall)} ms planted on the card`, 7000, { card: true }); }
    else res.notes.push('the cost planted on the card was left out');
    await phase('script+', '8 ms planted in script', 5000, { script: 8 });
    await phase('own', 'the hub\'s own loop and its own camera', 6000, { own: true });
    res.errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 8); if (res.errors.length) res.notes.push(`the page complained ${res.errors.length} times (twostates.json, errors)`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`);
    return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); try { save(); } catch (x) { console.error(String(x)); } return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
