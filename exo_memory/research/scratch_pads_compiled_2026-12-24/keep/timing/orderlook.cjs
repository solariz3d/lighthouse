'use strict';
/* orderlook.cjs: a one-off of seat O, L405 node order, 2026-12-24. THE ONE LOOK for the walls drawn after what stands before them.
 * One opening of the hub from the branch as built (themes/solar_carpark.js ORDER: floor 0.05, walls 0.08, wild 0.09). The old order is turned in the page:
 *   new     the branch as it is
 *   old     the floor, the walls and the roof, and the desert's plants back at 0, sorted by their middles among everything else, as the base draws them
 *   nowild  the desert's plants back at 0; the floor and the walls late
 *   walls   only the walls and the roof late; the floor and the desert's plants back at 0
 * At each eye, before any frame runs: pictures (new, old, new again, nowild) and how far they differ; then the level the card holds, new and old in turn.
 *
 *   node orderlook.cjs <name>     out: C:/consonance-scratch/o-l405-out/<name>/ pair.json, pair.md, <eye>_new.png, <eye>_old.png
 *   Exit 0 done, 1 failed, 2 his game or hub was opened, 3 out of time, 4 his game or hub runs. */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);' });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const ROOT = 'C:/consonance-scratch/o-l405-card', END = 228000, SPELL = 3000, AWAY = 2000, LIMIT = 6000;
const INPUTS = { window: '2560x1560', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' }, NOON = '2026-12-24T12:30:00';
const WAYS = ['new', 'old', 'nowild', 'walls'];
const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land, fov0 = cam.fov;
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const r2 = (x) => Math.round(x * 100) / 100, mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, raf = () => new Promise((r) => requestAnimationFrame(r));
  const BUILT = { floor: 0.05, walls: 0.08, wild: 0.09 }, sets = { floor: [], walls: [], wild: [] };
  W.scene.traverse((o) => { if (!(o.isMesh || o.isLine || o.isPoints)) return; for (const k in BUILT) if (o.renderOrder === BUILT[k]) sets[k].push(o); });
  const put = (k, v) => { for (const m of sets[k]) m.renderOrder = v; };
  window.__cs = {
    way: (w) => { for (const k in BUILT) put(k, BUILT[k]);
      if (w === 'old') for (const k in BUILT) put(k, 0);
      if (w === 'nowild') put('wild', 0);
      if (w === 'walls') { put('floor', 0); put('wild', 0); }
      return true; },
    still: async (n) => { for (let k = 0; k < n; k++) { if (S.pose) look(S.pose); W.render(); await raf(); } return true; },   // the same frame again, the hub's clock not moved
    size: () => { const c = R.domElement; return [c.width, c.height]; },
    clock: async (d) => { await W.solar.clock(new Date(d)); return true; },
    eyes: () => { const i = W.solar.info(), at = (x, z) => { const y = L && L.at ? L.at(x, z) : NaN; return Number.isFinite(y) ? y : -0.05; }, rg = i.edge + 7, gx = rg * Math.cos(i.gate), gz = rg * Math.sin(i.gate), gg = at(gx, gz);
      return { hub: null, gate: { pos: [gx, gg + 1.7, gz], at: [gx + 100 * Math.cos(i.gate), gg + 2.5, gz + 100 * Math.sin(i.gate)], fov: fov0 } }; },
    far: async (u) => { const px = async (b) => { const i = await createImageBitmap(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
      const p = await px(u[0]), q = await px(u[1]); let max = 0, differ = 0, over = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d > max) max = d; if (d > 0) differ++; if (d > 2) over++; }
      return { max, differ, over, of: p.length / 4 }; },
    spell: (ms, away) => new Promise((done, fail) => {
      const at = [], script = []; let last = 0, t0 = 0, draws = 0;
      window.dispatchEvent(new Event('pointermove'));
      const step = () => { try {
        const a = performance.now(); if (!t0) t0 = a;
        if (a - t0 >= ms && at.length >= 3) { const gaps = [], sc = []; for (let k = 0; k + 1 < at.length; k++) if (at[k] >= away) { gaps.push(at[k + 1] - at[k]); sc.push(script[k]); }
          return done({ frames: gaps.length, level: r2(mid(gaps)), script: r2(mid(sc)), draws }); }
        W.tick(Math.min(0.1, last ? (a - last) / 1000 : 1 / 120)); if (S.pose) look(S.pose); W.render();
        at.push(a - t0); script.push(performance.now() - a); last = a; draws = R.info.render.drawCalls;
        requestAnimationFrame(step);
      } catch (e) { fail(e); } };
      requestAnimationFrame(step);
    }),
  };
  return { built: Object.fromEntries(Object.keys(sets).map((k) => [k, sets[k].length])) };
}

function text(res) {
  const out = [`# The walls drawn after what stands before them: the one look, and what it saves (${res.name})`, '', `${res.at}. ${res.root} at ${String(res.head).slice(0, 9)}${res.dirty ? ' WITH FILES NOT COMMITTED' : ''}. One page, 14 grey cars of 30 draws, headless, uncapped, below-normal priority, an exclusive hold. Opened in ${f2((res.open || 0) / 1000)} s.`,
    'new: the branch as it is (the floor 0.05, the walls and the roof 0.08, the desert\'s plants 0.09). old: those back at 0, as the base draws them. nowild: only the desert\'s plants back at 0. walls: only the walls and the roof late.',
    `Solid meshes the branch gave an order: ${JSON.stringify(res.found || {})}`, '', ...res.notes.map((n) => `**${n}**`), ''];
  for (const b of res.blocks) { const lv = (id) => b.rows.filter((r) => r.id === id).map((r) => r.level), old = lv('old');
    out.push(`## ${b.what}: canvas ${b.size ? b.size.join('x') : '?'}; settled ${b.settled}`, '');
    if (b.pics) { out.push('| pictures, one frozen frame | dots that differ, of ' + (b.pics.newOld ? b.pics.newOld.of : '?') + ' | the largest, of 255 | by more than 2 |', '|---|---|---|---|');
      for (const [k, t] of [['newOld', 'new against old'], ['nowildOld', 'nowild against old'], ['newNew', 'new against new again, nothing changed']]) if (b.pics[k]) out.push(`| ${t} | ${b.pics[k].differ} | ${b.pics[k].max} | ${b.pics[k].over} |`); out.push(''); }
    if (b.rows.length) { out.push('| way | level, ms | saved against old | script | draws | card load | frames |', '|---|---|---|---|---|---|---|');
      for (const id of ['old', 'new', 'nowild', 'walls']) { const rs = b.rows.filter((r) => r.id === id); if (!rs.length) continue;
        out.push(`| ${id} | ${rs.map((r) => f2(r.level)).join(', ')} | ${id === 'old' ? '' : f2(mean(old) - mean(lv(id)))} | ${rs.map((r) => f2(r.script)).join(', ')} | ${rs.map((r) => r.draws).join(', ')} | ${rs.map((r) => (r.card.length ? med(r.card) : '?')).join(', ')} | ${rs.map((r) => r.frames).join(', ')} |`); }
      out.push(''); } else out.push('No level taken.', ''); }
  return out.join('\n');
}

async function main(name) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true }); for (const f of ['pair.json', 'pair.md']) fs.rmSync(path.join(dir, f), { force: true });
  const t0 = Date.now(), left = () => END - (Date.now() - t0), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, at: new Date().toISOString(), root: ROOT, head: '', blocks: [], notes: [] };
  const save = () => { fs.writeFileSync(path.join(dir, 'pair.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'pair.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  res.head = git(ROOT, 'rev-parse', 'HEAD'); res.dirty = git(ROOT, 'status', '--short').length > 0;
  const loads = [], smi = spawn('nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let buf = ''; smi.stdout.on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\n')) >= 0) { const u = Number(buf.slice(0, i).trim()); buf = buf.slice(i + 1); if (Number.isFinite(u)) loads.push([Date.now(), u]); } }); smi.on('error', () => {});
  let hub = null, done = false;
  const shut = async () => { try { smi.kill(); } catch (e) { /* gone */ } if (hub) await Promise.race([hub.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  try {
    log('opening'); const a = Date.now(), o = await cost.open(ROOT, INPUTS, []); if (o.missing) throw new Error(o.missing);
    hub = o.hub; const page = o.page, at = await page.evaluate(pageSide); res.found = at.built; res.open = Date.now() - a; log(`open in ${f2(res.open / 1000)} s; ${JSON.stringify(at)}; the page has complained ${hub.errors.filter((e) => !/^warn/.test(e)).length} times`);
    if (!at.built.walls || !at.built.floor) throw new Error('the page has no mesh at the walls\' or the floor\'s order: this is not the branch as built');
    const eyes = await page.evaluate(() => window.__cs.eyes());
    const block = async (id, what, pose, before = async () => {}) => {
      if (left() < 30000) { res.notes.push(`left out for time: ${what}`); return; }
      await before(); const settled = await page.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT), b = { id, what, settled: !!(settled && settled.settled), size: await page.evaluate(() => window.__cs.size()), rows: [], pics: {} }; res.blocks.push(b);
      const shot = async (w) => { await page.evaluate((x) => window.__cs.way(x), w); await page.evaluate(() => window.__cs.still(8)); return Buffer.from(await page.screenshot({ type: 'png' })).toString('base64'); };
      // every picture before any frame runs, so all are of the one frozen frame
      const n1 = await shot('new'), o1 = await shot('old'), n2 = await shot('new'), w1 = await shot('nowild');
      fs.writeFileSync(path.join(dir, `${id}_new.png`), Buffer.from(n1, 'base64')); fs.writeFileSync(path.join(dir, `${id}_old.png`), Buffer.from(o1, 'base64')); fs.writeFileSync(path.join(dir, `${id}_nowild.png`), Buffer.from(w1, 'base64'));
      b.pics.newOld = await page.evaluate((u) => window.__cs.far(u), [n1, o1]); b.pics.newNew = await page.evaluate((u) => window.__cs.far(u), [n1, n2]); b.pics.nowildOld = await page.evaluate((u) => window.__cs.far(u), [w1, o1]);
      save(); log(`${what}: pictures ${JSON.stringify(b.pics)}`);
      for (const rid of ['new', 'old', 'new', 'old', 'nowild', 'walls', 'new', 'old']) { if (left() < SPELL + 2500) { res.notes.push(`${what}: cut for time`); break; }
        await page.evaluate((x) => window.__cs.way(x), rid); const w0 = Date.now(), r = await page.evaluate((ms, aw) => window.__cs.spell(ms, aw), SPELL, AWAY);
        b.rows.push({ id: rid, card: loads.filter((l) => l[0] >= w0 + AWAY + 300 && l[0] <= Date.now()).map((l) => l[1]), ...r }); save(); log(`${what} | ${rid}: ${f2(r.level)} ms (script ${f2(r.script)}, draws ${r.draws})`); }
      await page.evaluate(() => window.__cs.way('new'));
    };
    await block('hub_night', 'the hub\'s own camera, night', eyes.hub);
    await block('gate_day', 'standing in the gate, looking out, noon', eyes.gate, () => page.evaluate((d) => window.__cs.clock(d), NOON));
    res.errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 12); if (res.errors.length) res.notes.push(`the page complained ${res.errors.length} times: ${res.errors.join(' | ').slice(0, 600)}`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`); return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); if (hub) { res.errors = [...new Set(hub.errors)].slice(0, 12); console.error('complaints:\n' + res.errors.join('\n')); } try { save(); } catch (x) { console.error(String(x)); } return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
