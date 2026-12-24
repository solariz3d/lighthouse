'use strict';
/* sheet3b.cjs: a one-off of seat O, L405, 2026-12-24. THE THIRD CARD SHEET, second hold: the six light pieces joined, one hub alone in its own browser.
 * Two hubs opened at once did not open inside 180 s (sheet3), and two opened one after the other take some 200 s of a 228 s hold, so this hold opens the
 * joined tree alone, the one never timed. "Before" is tonight's own figure for the way 271ebac draws, at the same two eyes and inputs (sky1, 04:00).
 * At each eye (the hub's own camera by night, the gate looking out at noon): on, mirror off, on, sky old, on, mirror off, on, sky old, on.
 * Each row is 3 s of frames; its figure is the middle gap after the first 2 s: the level the card holds.
 *
 *   node sheet3b.cjs <name>     out: C:/consonance-scratch/o-l405-out/<name>/ sheet.json, sheet.md, <eye>.jpg
 *   Exit 0 done, 1 failed, 2 his game or hub was opened, 3 out of time, 4 his game or hub runs, 5 the checkout is not at its sha. */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);' });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const ROOT = 'C:/consonance-scratch/o-l405-light', SHA = '7ef8532', END = 228000, SPELL = 3000, AWAY = 2000, LIMIT = 6000, ROW = SPELL + 700, GATE_NEEDS = 26000;
const INPUTS = { window: '2560x1560', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' }, NOON = '2026-12-24T12:30:00';
// before: C:/consonance-scratch/o-l405-out/sky1/pair.md lines 9 and 13, the rows named old: af04697 with its sky drawn as 271ebac draws it (the two trees differ in the sky's file alone)
const BEFORE = { hub_night: [12.30, 12.40], gate_day: [8.50, 8.80] };
const ORDER = ['on', 'mirrorOff', 'on', 'skyOld', 'on', 'mirrorOff', 'on', 'skyOld', 'on'];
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
    `${res.at}. After: ${ROOT} at ${String(res.head).slice(0, 9)}${res.dirty ? ' WITH FILES NOT COMMITTED' : ''}: 271ebac with the sky drawn last, the shadows' reading with the beams, the land's skin, the leaves, the floor and shell, and the far mirror. One page alone, opened in ${f2((res.open || 0) / 1000)} s.`,
    'Before: not opened in this hold. It is tonight\'s figure for the way 271ebac draws, at the same eyes and inputs: `C:/consonance-scratch/o-l405-out/sky1/pair.md` lines 9 and 13, the rows named old (04:00, af04697 with its sky drawn as 271ebac draws it; the two trees differ in the sky\'s file alone).',
    'Canvas 2560x1560, 14 grey cars of 30 draws, headless, uncapped, below-normal priority, an exclusive hold. Milliseconds. A row is 3 s of frames; its figure is the middle gap after the first 2 s: the level the card holds.',
    `What the page has to turn: ${JSON.stringify(res.has || {})}`, '', ...res.notes.map((n) => `**${n}**`), ''];
  out.push('| eye | before | after | saved | of the frame | before, each row | after, each row | card load | draws after |', '|---|---|---|---|---|---|---|---|---|');
  for (const b of res.blocks) { const on = b.rows.filter((r) => r.way === 'on'), bf = BEFORE[b.id] || [], B0 = mean(bf), A0 = mean(on.map((r) => r.level));
    out.push(`| ${b.what} | ${f2(B0)} | ${f2(A0)} | ${f2(B0 - A0)} | ${Number.isFinite(B0 - A0) ? Math.round(100 * (B0 - A0) / B0) + ' %' : '-'} | ${bf.map(f2).join(', ')} | ${on.map((r) => f2(r.level)).join(', ')} | ${on.map((r) => (r.card.length ? med(r.card) : '?')).join(', ')} | ${on.length ? on[0].draws : '-'} |`); }
  out.push('', '## Each piece by itself, on the joined tree', '', '| eye | piece | turned off | on, the rows beside each | the piece saves | draws off |', '|---|---|---|---|---|---|');
  for (const b of res.blocks) { const whole = mean(BEFORE[b.id] || []) - mean(b.rows.filter((r) => r.way === 'on').map((r) => r.level)); let told = 0;
    for (const [way, what] of [['mirrorOff', 'the far mirror'], ['skyOld', 'the sky drawn last']]) { const diffs = [], offs = [], ons = []; let draws = '-';
      b.rows.forEach((r, i) => { if (r.way !== way) return; const near = [b.rows[i - 1], b.rows[i + 1]].filter((x) => x && x.way === 'on'); if (!near.length) return; offs.push(r.level); ons.push(...near.map((x) => x.level)); diffs.push(r.level - mean(near.map((x) => x.level))); draws = r.draws; });
      if (!diffs.length) { out.push(`| ${b.what} | ${what} | not taken | | not told apart | |`); continue; }
      told += mean(diffs); out.push(`| ${b.what} | ${what} | ${offs.map(f2).join(', ')} | ${ons.map(f2).join(', ')} | ${f2(mean(diffs))} | ${draws} |`); }
    out.push(`| ${b.what} | the shadows' reading with the beams, the land's skin, the leaves, the floor and shell | no switch in the page | | not told apart: together ${f2(whole - told)} (the whole less the two above) | |`); }
  out.push('');
  for (const b of res.blocks) out.push(`- ${b.what}: settled ${b.settled}; rows in the order taken: ${b.rows.map((r) => `${r.way} ${f2(r.level)}`).join('; ')}.`);
  return out.join('\n');
}

async function main(name) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true }); for (const f of ['sheet.json', 'sheet.md']) fs.rmSync(path.join(dir, f), { force: true });
  const t0 = Date.now(), left = () => END - (Date.now() - t0), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, at: new Date().toISOString(), root: ROOT, head: '', before: BEFORE, blocks: [], notes: [] };
  const save = () => { fs.writeFileSync(path.join(dir, 'sheet.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'sheet.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  res.head = git(ROOT, 'rev-parse', 'HEAD'); res.dirty = git(ROOT, 'status', '--short', '--', 'app', 'src-tauri').length > 0;
  if (!res.head.startsWith(SHA)) { console.log(`REFUSED: ${ROOT} stands at ${res.head.slice(0, 9)}, not at ${SHA}`); return 5; }
  const loads = [], smi = spawn('nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let buf = ''; smi.stdout.on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\n')) >= 0) { const u = Number(buf.slice(0, i).trim()); buf = buf.slice(i + 1); if (Number.isFinite(u)) loads.push([Date.now(), u]); } }); smi.on('error', () => {});
  let hub = null, done = false;
  const shut = async () => { try { smi.kill(); } catch (e) { /* gone */ } if (hub) await Promise.race([hub.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  try {
    log('opening'); const a = Date.now(), o = await cost.open(ROOT, INPUTS, []); if (o.missing) throw new Error(o.missing);
    hub = o.hub; const page = o.page; res.has = await page.evaluate(pageSide); res.open = Date.now() - a; log(`open in ${f2(res.open / 1000)} s; ${JSON.stringify(res.has)}; the page has complained ${hub.errors.filter((e) => !/^warn/.test(e)).length} times`);
    if (!res.has.sky) res.notes.push('the page has no sphere named sky: the sky cannot be turned');
    if (res.has.mirror === null) res.notes.push('the page has no far cut to turn in its mirror');
    const eyes = await page.evaluate(() => window.__cs.eyes());
    const block = async (id, what, pose, last, before = async () => {}) => {
      if (left() < 2 * ROW + 9000) { res.notes.push(`left out for time: ${what}`); return; }
      await before(); const st = await page.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT), b = { id, what, settled: !!(st && st.settled), rows: [] }; res.blocks.push(b);
      await page.evaluate(() => window.__cs.still(4)); await page.screenshot({ path: path.join(dir, `${id}.jpg`), type: 'jpeg', quality: 85 });
      for (const [i, way] of ORDER.entries()) {
        if ((way === 'mirrorOff' && res.has.mirror === null) || (way === 'skyOld' && !res.has.sky)) continue;
        // the first three rows are owed at both eyes; the rest only while the hold has time for what is still owed after them
        if (left() < (i < 3 || last ? 0 : GATE_NEEDS) + ROW + 1500) { res.notes.push(`${what}: cut for time after ${b.rows.length} rows`); break; }
        await page.evaluate((x) => window.__cs.way(x), way); const w0 = Date.now(), r = await page.evaluate((ms, aw) => window.__cs.spell(ms, aw), SPELL, AWAY);
        b.rows.push({ way, card: loads.filter((l) => l[0] >= w0 + AWAY + 300 && l[0] <= Date.now()).map((l) => l[1]), ...r }); save(); log(`${what} | ${way}: ${f2(r.level)} ms (script ${f2(r.script)}, draws ${r.draws})`); }
      await page.evaluate(() => window.__cs.way('on'));
    };
    await block('hub_night', 'the hub\'s own camera, night', eyes.hub, false);
    await block('gate_day', 'standing in the gate, looking out, noon', eyes.gate, true, () => page.evaluate((d) => window.__cs.clock(d), NOON));
    res.errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 12); if (res.errors.length) res.notes.push(`the page complained ${res.errors.length} times: ${res.errors.join(' | ').slice(0, 600)}`);
    done = true; save(); console.log('\n' + text(res)); log(`written: ${dir}`); return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); if (hub) { res.errors = [...new Set(hub.errors)].slice(0, 12); console.error('complaints:\n' + res.errors.join('\n')); } try { save(); } catch (x) { console.error(String(x)); } return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
