'use strict';
/* sheet3.cjs: a one-off of seat O, L405, 2026-12-24. THE THIRD CARD SHEET: the six light pieces joined, against the hub as it stands on his laptop.
 * Two T-180 checkouts open at once, each in its own headless browser (the frame-times bench's own opening, cost.js), and timed in turn: the page not being
 * timed draws nothing. At each of two eyes (the hub's own camera by night, the gate looking out at noon):
 *   before, after, before, after      the level the card holds: 3 s of frames, the middle gap after the first 2 s
 *   then, on the joined tree alone and only while the hold has time: the far mirror turned off, on, the sky drawn the old way, on
 * The shadows' reading with the beams, the land's skin, the leaves and the floor and shell have no switch in the page: they are not told apart here.
 *
 *   node sheet3.cjs <name>     out: C:/consonance-scratch/o-l405-out/<name>/ sheet.json, sheet.md, <eye>_<side>.jpg
 *   Exit 0 done, 1 failed, 2 his game or hub was opened, 3 out of time, 4 his game or hub runs, 5 a checkout is not at its sha. */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);' });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const SIDES = [{ id: 'before', root: 'C:/consonance-scratch/o-l405-base', sha: '271ebac' }, { id: 'after', root: 'C:/consonance-scratch/o-l405-light', sha: '7ef8532' }];
const END = 228000, SPELL = 3000, AWAY = 2000, LIMIT = 6000, ROW = SPELL + 700, GATE_NEEDS = 36000;
const INPUTS = { window: '2560x1560', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' }, NOON = '2026-12-24T12:30:00';
const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);

function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land, fov0 = cam.fov;
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const r2 = (x) => Math.round(x * 100) / 100, mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, raf = () => new Promise((r) => requestAnimationFrame(r));
  const sky = W.scene.getObjectByName('sky'), node = sky && sky.isMesh && sky.material ? sky.material.colorNode : null, mir = W.mirror && typeof W.mirror.far === 'function' ? W.mirror : null;
  window.__cs = {
    // on: the page as it is. mirrorOff: every car in the mirror and every deck at full, as before the far cut. skyOld: the sphere hidden and its picture the scene's background
    way: (w) => { if (node) { const old = w === 'skyOld'; sky.visible = !old; W.scene.backgroundNode = old ? node : null; } if (mir) mir.far(w !== 'mirrorOff'); return true; },
    still: async (n) => { for (let k = 0; k < n; k++) { if (S.pose) look(S.pose); W.render(); await raf(); } return true; },
    size: () => { const c = R.domElement; return [c.width, c.height]; },
    clock: async (d) => { await W.solar.clock(new Date(d)); return true; },
    eyes: () => { const i = W.solar.info(), at = (x, z) => { const y = L && L.at ? L.at(x, z) : NaN; return Number.isFinite(y) ? y : -0.05; }, rg = i.edge + 7, gx = rg * Math.cos(i.gate), gz = rg * Math.sin(i.gate), gg = at(gx, gz);
      return { hub: null, gate: { pos: [gx, gg + 1.7, gz], at: [gx + 100 * Math.cos(i.gate), gg + 2.5, gz + 100 * Math.sin(i.gate)], fov: fov0 } }; },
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
  return { sky: !!node, mirror: mir ? mir.far() : null };
}

function text(res) {
  const out = [`# The third card sheet: the six light pieces together, against the hub as it stands (${res.name})`, '',
    `${res.at}. Before: ${SIDES[0].root} at ${String((res.sides.before || {}).head).slice(0, 9)}. After: ${SIDES[1].root} at ${String((res.sides.after || {}).head).slice(0, 9)} (the sky drawn last, the shadows' reading with the beams, the land's skin, the leaves, the floor and shell, the far mirror).`,
    `Canvas 2560x1560, 14 grey cars of 30 draws, headless, uncapped, both hubs open at once and timed in turn, below-normal priority, one exclusive hold. Opened in ${f2((res.open || 0) / 1000)} s. Milliseconds. A row is 3 s of frames; its figure is the middle gap after the first 2 s: the level the card holds.`,
    `What the pages have to turn: ${JSON.stringify(res.has || {})}`, '', ...res.notes.map((n) => `**${n}**`), ''];
  out.push('| eye | before | after | saved | of the frame | before, each row | after, each row | card load | draws |', '|---|---|---|---|---|---|---|---|---|');
  for (const b of res.blocks) { const rs = (side, way) => b.rows.filter((r) => r.side === side && r.way === way && r.main), bf = rs('before', 'on'), af = rs('after', 'on'), B0 = mean(bf.map((r) => r.level)), A0 = mean(af.map((r) => r.level));
    out.push(`| ${b.what} | ${f2(B0)} | ${f2(A0)} | ${f2(B0 - A0)} | ${Number.isFinite(B0 - A0) ? Math.round(100 * (B0 - A0) / B0) + ' %' : '-'} | ${bf.map((r) => f2(r.level)).join(', ')} | ${af.map((r) => f2(r.level)).join(', ')} | ${[...bf, ...af].map((r) => (r.card.length ? med(r.card) : '?')).join(', ')} | ${bf.length ? bf[0].draws : '-'} → ${af.length ? af[0].draws : '-'} |`); }
  out.push('', '## Each piece by itself, on the joined tree, where the page has a switch', '', '| eye | piece | turned off | on, the rows beside it | the piece saves |', '|---|---|---|---|---|');
  let any = false;
  for (const b of res.blocks) for (const [way, what] of [['mirrorOff', 'the far mirror'], ['skyOld', 'the sky drawn last']]) { const i = b.rows.findIndex((r) => r.way === way); if (i < 0) continue; any = true;
    const near = [b.rows[i - 1], b.rows[i + 1]].filter((r) => r && r.side === 'after' && r.way === 'on'), on = mean(near.map((r) => r.level));
    out.push(`| ${b.what} | ${what} | ${f2(b.rows[i].level)} | ${near.map((r) => f2(r.level)).join(', ')} | ${f2(b.rows[i].level - on)} |`); }
  if (!any) out.push('| | no switch row was taken: the hold had no time left | | | |');
  out.push('', 'Not told apart (no switch in the page): the shadows\' reading with the beams, the land\'s skin, the leaves, the floor and shell.', '');
  for (const b of res.blocks) out.push(`- ${b.what}: settled ${b.settled.join(' / ')}; rows in the order taken: ${b.rows.map((r) => `${r.side}${r.way === 'on' ? '' : ' ' + r.way} ${f2(r.level)}`).join('; ')}.`);
  return out.join('\n');
}

async function main(name) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true }); for (const f of ['sheet.json', 'sheet.md']) fs.rmSync(path.join(dir, f), { force: true });
  const t0 = Date.now(), left = () => END - (Date.now() - t0), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, at: new Date().toISOString(), sides: {}, blocks: [], notes: [] };
  const save = () => { fs.writeFileSync(path.join(dir, 'sheet.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'sheet.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  for (const s of SIDES) { const head = git(s.root, 'rev-parse', 'HEAD'), dirty = git(s.root, 'status', '--short', '--', 'app', 'src-tauri').split('\n').filter(Boolean); res.sides[s.id] = { root: s.root, head, dirty };
    if (!head.startsWith(s.sha)) { console.log(`REFUSED: ${s.root} stands at ${head.slice(0, 9)}, not at ${s.sha}`); return 5; }
    if (dirty.length) res.notes.push(`${s.id}: ${dirty.length} files changed and not committed in ${s.root} (${dirty.slice(0, 4).join('; ')}), and they were served`); }
  const loads = [], smi = spawn('nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let buf = ''; smi.stdout.on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\n')) >= 0) { const u = Number(buf.slice(0, i).trim()); buf = buf.slice(i + 1); if (Number.isFinite(u)) loads.push([Date.now(), u]); } }); smi.on('error', () => {});
  let open = [], done = false;
  const shut = async () => { try { smi.kill(); } catch (e) { /* gone */ } for (const o of open) if (o && o.hub) await Promise.race([o.hub.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  try {
    log('opening both'); const a = Date.now();
    const tried = await Promise.allSettled(SIDES.map((s) => cost.open(s.root, INPUTS, [])));
    open = tried.map((t) => (t.status === 'fulfilled' ? t.value : null)); for (const t of tried) if (t.status === 'rejected') throw t.reason;
    for (const o of open) if (o.missing) throw new Error(o.missing);
    const pages = open.map((o) => o.page); res.has = {}; for (const [k, pg] of pages.entries()) res.has[SIDES[k].id] = await pg.evaluate(pageSide);
    res.open = Date.now() - a; log(`both open in ${f2(res.open / 1000)} s; ${JSON.stringify(res.has)}; the pages have complained ${open.map((o) => o.hub.errors.filter((e) => !/^warn/.test(e)).length).join(' / ')} times`);
    if (!res.has.after.sky) res.notes.push('the joined page has no sphere named sky: the sky cannot be turned');
    if (res.has.after.mirror === null) res.notes.push('the joined page has no far cut to turn in its mirror');
    const eyes = await pages[1].evaluate(() => window.__cs.eyes());
    const block = async (id, what, pose, last, before = async () => {}) => {
      if (left() < 4 * ROW + 8000) { res.notes.push(`left out for time: ${what}`); return; }
      await before(); const st = []; for (const pg of pages) { const s = await pg.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT); st.push(!!(s && s.settled)); }
      const b = { id, what, settled: st, rows: [] }; res.blocks.push(b);
      for (const [k, pg] of pages.entries()) { await pg.evaluate(() => window.__cs.still(4)); await pg.screenshot({ path: path.join(dir, `${id}_${SIDES[k].id}.jpg`), type: 'jpeg', quality: 85 }); }
      const row = async (k, way, main) => { await pages[k].evaluate((x) => window.__cs.way(x), way); const w0 = Date.now(), r = await pages[k].evaluate((ms, aw) => window.__cs.spell(ms, aw), SPELL, AWAY);
        b.rows.push({ side: SIDES[k].id, way, main, card: loads.filter((l) => l[0] >= w0 + AWAY + 300 && l[0] <= Date.now()).map((l) => l[1]), ...r }); save(); log(`${what} | ${SIDES[k].id}${way === 'on' ? '' : ' ' + way}: ${f2(r.level)} ms (script ${f2(r.script)}, draws ${r.draws})`); };
      for (const k of [0, 1, 0, 1]) { if (left() < ROW + 1500) { res.notes.push(`${what}: cut for time after ${b.rows.length} rows`); break; } await row(k, 'on', true); }
      // each piece by itself, only while the hold has time for what is still owed after it
      const reserve = last ? 2500 : GATE_NEEDS;
      for (const way of ['mirrorOff', 'skyOld']) { if ((way === 'mirrorOff' && res.has.after.mirror === null) || (way === 'skyOld' && !res.has.after.sky)) continue;
        if (left() < reserve + 2 * ROW) { res.notes.push(`${what}: ${way} left out for time`); continue; }
        await row(1, way, false); await row(1, 'on', false); }
      await pages[1].evaluate(() => window.__cs.way('on'));
    };
    await block('hub_night', 'the hub\'s own camera, night', eyes.hub, false);
    await block('gate_day', 'standing in the gate, looking out, noon', eyes.gate, true, async () => { for (const pg of pages) await pg.evaluate((d) => window.__cs.clock(d), NOON); });
    res.errors = open.map((o) => [...new Set(o.hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 8)); if (res.errors.some((e) => e.length)) res.notes.push(`the pages complained: before ${res.errors[0].length} kinds, after ${res.errors[1].length} (sheet.json, errors)`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`); return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); try { save(); } catch (x) { console.error(String(x)); } return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
