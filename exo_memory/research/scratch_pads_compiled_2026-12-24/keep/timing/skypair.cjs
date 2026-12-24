'use strict';
/* skypair.cjs: a one-off of seat O, L405, 2026-12-24. THE ONE LOOK for the sky drawn last, and what it saves.
 * One opening of the hub from the branch. The same frame is drawn the old way (the sky as the scene's background, which three draws first over every pixel) and
 * the new way (the hub's own sphere, drawn last), turned in the page: the old way is the sphere hidden and its picture handed back to the scene as its background.
 * At each eye: three pictures (new, old, new again), and how far they differ, so what moves by itself between two frames is told from the change; then the level
 * the card holds, new and old in turn (frames running, the first two seconds of every row thrown away).
 *
 *   node skypair.cjs <name>     out: C:/consonance-scratch/o-l405-out/<name>/ pair.json, pair.md, <eye>_new.png, <eye>_old.png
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
const INPUTS = { window: '2560x1560', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' }, NOON = '2026-12-24T12:30:00', DARK = '2026-12-09T01:00:00';
const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land, fov0 = cam.fov;
  const sky = W.scene.getObjectByName('sky'); if (!sky || !sky.isMesh) return { sky: false };
  const node = sky.material.colorNode;
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const r2 = (x) => Math.round(x * 100) / 100, mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, raf = () => new Promise((r) => requestAnimationFrame(r));
  window.__cs = {
    old: (on) => { sky.visible = !on; W.scene.backgroundNode = on ? node : null; return true; },
    stars: (on) => { const s = W.scene.getObjectByName('desert-stars'); if (!s) return false; s.visible = on; return true; },
    still: async (n) => { for (let k = 0; k < n; k++) { if (S.pose) look(S.pose); W.render(); await raf(); } return true; },   // the same frame again, the hub's clock not moved
    size: () => { const c = R.domElement; return [c.width, c.height]; },
    clock: async (d) => { await W.solar.clock(new Date(d)); return true; },
    eyes: () => { const i = W.solar.info(), at = (x, z) => { const y = L && L.at ? L.at(x, z) : NaN; return Number.isFinite(y) ? y : -0.05; }, rg = i.edge + 7, gx = rg * Math.cos(i.gate), gz = rg * Math.sin(i.gate), gg = at(gx, gz);
      return { hub: null, gate: { pos: [gx, gg + 1.7, gz], at: [gx + 100 * Math.cos(i.gate), gg + 2.5, gz + 100 * Math.sin(i.gate)], fov: fov0 }, up: { pos: [gx, gg + 1.7, gz], at: [gx + 100 * Math.cos(i.gate), gg + 48.7, gz + 100 * Math.sin(i.gate)], fov: fov0 } }; },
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
  return { sky: true, order: sky.renderOrder, background: !!W.scene.backgroundNode };
}

function text(res) {
  const out = [`# The sky drawn last: the one look, and what it saves (${res.name})`, '', `${res.at}. ${res.root} at ${String(res.head).slice(0, 9)}${res.dirty ? ' WITH FILES NOT COMMITTED' : ''}. One page, 14 grey cars of 30 draws, headless, uncapped, below-normal priority, an exclusive hold. Opened in ${f2((res.open || 0) / 1000)} s.`,
    'Old: the sphere hidden and its picture given to the scene as its background, which is how the base draws it. New: the branch as it is.', '', ...res.notes.map((n) => `**${n}**`), ''];
  for (const b of res.blocks) { const n = b.rows.filter((r) => r.id === 'new').map((r) => r.level), o = b.rows.filter((r) => r.id === 'old').map((r) => r.level);
    out.push(`## ${b.what}: canvas ${b.size ? b.size.join('x') : '?'}; settled ${b.settled}`,
      b.pics ? `Pictures, new against old: ${b.pics.newOld.differ} of ${b.pics.newOld.of} dots differ (the largest by ${b.pics.newOld.max} of 255; ${b.pics.newOld.over} by more than 2). New against new again, nothing changed: ${b.pics.newNew.differ} differ (the largest by ${b.pics.newNew.max}).` : 'No pictures.',
      b.pics && b.pics.newNoStars !== undefined ? (b.pics.newNoStars ? `New against new with the stars hidden: ${b.pics.newNoStars.differ} dots differ (the largest by ${b.pics.newNoStars.max}): that many dots of the picture are stars.` : 'The page has no stars to hide.') : '',
      b.rows.length ? `The level the card holds, ms: new ${n.map(f2).join(', ')}; old ${o.map(f2).join(', ')}. Saved: ${f2(mean(o) - mean(n))} (card load ${b.rows.map((r) => (r.card.length ? med(r.card) : '?')).join(', ')}; script ${b.rows.map((r) => f2(r.script)).join(', ')}; draws ${b.rows.map((r) => r.draws).join(', ')}).` : 'No level taken: not a timing session.', ''); }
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
    hub = o.hub; const page = o.page, at = await page.evaluate(pageSide); res.open = Date.now() - a; log(`open in ${f2(res.open / 1000)} s; ${JSON.stringify(at)}; the page has complained ${hub.errors.filter((e) => !/^warn/.test(e)).length} times`);
    if (!at.sky) throw new Error('the page has no sphere named sky: this is not the branch');
    const eyes = await page.evaluate(() => window.__cs.eyes());
    const block = async (id, what, pose, before = async () => {}, opts = {}) => {
      if (left() < 30000) { res.notes.push(`left out for time: ${what}`); return; }
      await before(); const settled = await page.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT), b = { id, what, settled: !!(settled && settled.settled), size: await page.evaluate(() => window.__cs.size()), rows: [] }; res.blocks.push(b);
      const shot = async (old) => { await page.evaluate((x) => window.__cs.old(x), old); await page.evaluate(() => window.__cs.still(8)); return Buffer.from(await page.screenshot({ type: 'png' })).toString('base64'); };
      const n1 = await shot(false), o1 = await shot(true), n2 = await shot(false);
      fs.writeFileSync(path.join(dir, `${id}_new.png`), Buffer.from(n1, 'base64')); fs.writeFileSync(path.join(dir, `${id}_old.png`), Buffer.from(o1, 'base64'));
      b.pics = { newOld: await page.evaluate((u) => window.__cs.far(u), [n1, o1]), newNew: await page.evaluate((u) => window.__cs.far(u), [n1, n2]) };
      if (opts.stars) { const had = await page.evaluate(() => window.__cs.stars(false)); await page.evaluate(() => window.__cs.still(8)); const ns = Buffer.from(await page.screenshot({ type: 'png' })).toString('base64'); await page.evaluate(() => window.__cs.stars(true));
        b.pics.newNoStars = had ? await page.evaluate((u) => window.__cs.far(u), [n1, ns]) : null; }   // how much of the new picture is the stars: none, and the pair says nothing of them
      save(); log(`${what}: pictures ${JSON.stringify(b.pics)}`);
      for (const [rid, old] of opts.rows === false ? [] : [['new', false], ['old', true], ['new', false], ['old', true]]) { if (left() < SPELL + 2500) { res.notes.push(`${what}: cut for time`); break; }
        await page.evaluate((x) => window.__cs.old(x), old); const w0 = Date.now(), r = await page.evaluate((ms, aw) => window.__cs.spell(ms, aw), SPELL, AWAY);
        b.rows.push({ id: rid, card: loads.filter((l) => l[0] >= w0 + AWAY + 300 && l[0] <= Date.now()).map((l) => l[1]), ...r }); save(); log(`${what} | ${rid}: ${f2(r.level)} ms (script ${f2(r.script)}, draws ${r.draws})`); }
      await page.evaluate(() => window.__cs.old(false));
    };
    if (process.argv.includes('--stars')) await block('stars_night', 'at the gate, looking up, a night with no moon (pictures only)', eyes.up, () => page.evaluate((d) => window.__cs.clock(d), DARK), { rows: false, stars: true });
    else {
      await block('hub_night', 'the hub\'s own camera, night', eyes.hub);
      await block('gate_day', 'standing in the gate, looking out, noon', eyes.gate, () => page.evaluate((d) => window.__cs.clock(d), NOON));
    }
    res.errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 12); if (res.errors.length) res.notes.push(`the page complained ${res.errors.length} times: ${res.errors.join(' | ').slice(0, 600)}`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`); return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); if (hub) { res.errors = [...new Set(hub.errors)].slice(0, 12); console.error('complaints:\n' + res.errors.join('\n')); } try { save(); } catch (x) { console.error(String(x)); } return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
