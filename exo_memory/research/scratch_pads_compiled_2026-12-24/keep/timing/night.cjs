'use strict';
/* night.cjs: a one-off of seat O, L405, 2026-12-24. Night against night: two T-180 checkouts open at once, each in its own headless browser, by the
 * frame-times bench's own opening (cost.js) and its own frames by hand. The camera is held at two eyes, the same pose on both sides:
 *   wall     on foot (1.7 m), 20 m before the hub's wall, 45 degrees round from the gate, looking along the wall toward the gate's side
 *   valley   on foot, 320 m from the middle, on the bearing whose land ahead rises least over the eye, looking out over it
 * At each eye: frames by hand in pairs (script, the card's own clock, the whole frame), then frames running in one-second spells taken in turn, so
 * what the machine does meanwhile falls on both sides. The hub's clock stands still at a night with a full moon. An input goes to each page every
 * 3 s from its first moment, so the idle cameras never start. Nothing is written into a checkout.
 *
 * THE WORD, fixed before the run: the night costs frames (YES) when, at either eye, the running frame is longer after than before in 5 of the 6 rounds
 * or more AND by 5 % of the before median or more; or when the frames over 20 ms after are more than twice the before count plus 3. Else NO.
 *
 *   node night.cjs <name>      out: C:/consonance-scratch/o-l405-out/<name>/ night.json, night.md, <eye>_<side>.jpg. Exit 0 done, 2 his game or hub
 *                              was opened, 3 out of time, 4 his game or hub runs, 5 a checkout is not at its sha, 1 failed. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const B = 'C:/Consonance/lighthouse/consonance/benches', OUT = 'C:/consonance-scratch/o-l405-out';
const HW = require(B + '/lib/hubworld.js'), open0 = HW.openHub;
const KEEP = '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);';
HW.openHub = (o) => open0({ ...o, inject: (o.inject || '') + KEEP });   // set before cost.js takes openHub from the module
const cost = require(B + '/world/frame-times/cost.js');
const { watch, HIS } = require(B + '/world/frame-times/run.js');

const SIDES = [{ id: 'before', root: 'C:/consonance-scratch/p-l405-land', sha: '99f0265' }, { id: 'after', root: 'C:/consonance-scratch/c-l405-night', sha: '8d05f7b' }];
const INPUTS = { window: '2560x1440', scale: '1', cars: '14', 'car-draws': '30', rate: 'uncapped', 'cars-from': '', clock: '2026-12-24T01:00:00' };
const NO_MOON = '2026-12-09T01:00:00', PAIRS = 40, WARM = 4, ROUNDS = 6, SPELL = 1000, LIMIT = 20000, END = 228000, THIRD_BY = 150000, OVER = 20;

const git = (root, ...a) => { const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${root}: ${String(r.stderr).trim()}`); return r.stdout.trim(); };
const sorted = (a) => [...a].sort((x, y) => x - y);
const med = (a) => { const s = sorted(a), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const p95 = (a) => { const s = sorted(a); return s.length ? s[Math.min(s.length - 1, Math.floor(0.95 * s.length))] : NaN; };
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), sg = (x) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(2) : '-');

// ---- in the page, after cost.js's own install ----
function pageSide() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, L = window.__desert && window.__desert.land;
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  window.__night = {
    fov: cam.fov,
    at: (x, z) => { const y = L && L.at ? L.at(x, z) : NaN; return Number.isFinite(y) ? y : NaN; },
    sky: () => { try { return JSON.parse(JSON.stringify(W.solar.sky())); } catch (e) { return { failed: String((e && e.message) || e) }; } },
    clock: async (d) => { await W.solar.clock(new Date(d)); return true; },
    // frames running for ms: one to an animation frame and none waited for, drawn as the hub draws them, the camera held where the sheet put it
    spell: (ms) => new Promise((done, fail) => {
      const gaps = [], script = []; let last = 0, t0 = 0, draws = 0, tris = 0;
      window.dispatchEvent(new Event('pointermove'));
      const step = () => { try {
        const a = performance.now(); if (last) gaps.push(a - last); else t0 = a;
        if (a - t0 >= ms && gaps.length >= 3) return done({ gaps: gaps.map((g) => Math.round(g * 100) / 100), script: script.map((g) => Math.round(g * 100) / 100), draws, tris });
        last = a; W.tick(Math.min(0.1, gaps.length ? gaps[gaps.length - 1] / 1000 : 1 / 120)); if (S.pose) look(S.pose); W.render();
        script.push(performance.now() - a); const i = R.info.render; draws = i.drawCalls; tris = i.triangles;
        requestAnimationFrame(step);
      } catch (e) { fail(e); } };
      requestAnimationFrame(step);
    }),
  };
  return true;
}
// the two eyes, worked out on one side's land and used on both
function eyesIn() {
  const W = window.__W, i = W.solar.info(), N = window.__night, wallR = i.edge + 7, r = wallR + 20, th = i.gate + Math.PI / 4;
  const px = r * Math.cos(th), pz = r * Math.sin(th), dx = Math.sin(th), dz = -Math.cos(th), y = N.at(px, pz), g = Number.isFinite(y) ? y : -0.05;
  let best = null;
  for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = 320 * Math.cos(a), z = 320 * Math.sin(a), y0 = N.at(x, z); if (!Number.isFinite(y0)) continue;
    let rise = -1e9; for (let d = 50; d <= 800; d += 50) { const h = N.at(x + d * Math.cos(a), z + d * Math.sin(a)); if (Number.isFinite(h)) rise = Math.max(rise, h - (y0 + 1.7)); }
    if (!best || rise < best.rise) best = { a, x, z, y0, rise }; }
  const out = (a, x, z, y0) => ({ pos: [x, y0 + 1.7, z], at: [x + 300 * Math.cos(a), y0 + 1.7 - 10, z + 300 * Math.sin(a)], fov: N.fov });
  const far = best ? out(best.a, best.x, best.z, best.y0) : out(i.gate + Math.PI, 125 * Math.cos(i.gate + Math.PI), 125 * Math.sin(i.gate + Math.PI), -0.05);
  return { edge: i.edge, gate: i.gate, wallR, fov: N.fov, wallGround: g, valleyBearing: best ? Math.round(best.a * 180 / Math.PI) : null, valleyRise: best ? best.rise : null, valleyGround: best ? best.y0 : null,
    wall: { pos: [px, g + 1.7, pz], at: [px + 100 * dx, g + 3, pz + 100 * dz], fov: N.fov }, valley: far };
}

function sums(eye) {
  const side = (s) => { const gaps = eye.running[s].flatMap((r) => r.gaps), H = eye.hand[s];
    return { frames: gaps.length, median: med(gaps), p95: p95(gaps), over: gaps.filter((g) => g > OVER).length, longest: gaps.length ? Math.max(...gaps) : NaN, spells: eye.running[s].map((r) => mean(r.gaps)),
      script: med(eye.running[s].flatMap((r) => r.script)), card: med(H.card), whole: med(H.whole), draws: H.draws, triangles: H.triangles }; };
  const b = side(0), a = side(1), diff = a.spells.map((x, k) => x - b.spells[k]), pair = (c) => med(eye.hand[1][c].map((x, k) => x - eye.hand[0][c][k]).filter(Number.isFinite));
  const slower = diff.filter((d) => d > 0).length, adds = med(diff), yes = (slower >= 5 && adds >= 0.05 * b.median) || a.over > 2 * b.over + 3;
  return { before: b, after: a, adds, slower, rounds: diff.length, cardAdds: pair('card'), wholeAdds: pair('whole'), yes };
}
function text(res) {
  const out = [`# The night timed against the land: ${res.name}`, '', `${res.at}. Before ${res.sides.before.head.slice(0, 9)} (${res.sides.before.root}), after ${res.sides.after.head.slice(0, 9)} (${res.sides.after.root}); their merge base ${String(res.base).slice(0, 9)}; ${res.diff}.`,
    `Window ${INPUTS.window}, 14 grey cars of 30 draws, headless, uncapped, both hubs open at once, below-normal priority, an exclusive hold. Milliseconds.`, ''];
  if (res.notes.length) out.push(...res.notes.map((n) => `**${n}**`), '');
  out.push('| eye | sky | side | frames | median | p95 | over 20 ms | longest | script | card, by hand | whole, by hand | draws |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const e of res.eyes) { const s = e.sums, sky = e.sky[1] || {}, said = `${sky.light || '?'}, moon ${f2(sky.moonIllum)} lit at ${f2(sky.moonElev)} deg, sun ${f2(sky.elev)} deg`;
    for (const [k, v] of [['before', s.before], ['after', s.after]]) out.push(`| ${e.what} | ${said} | ${k} | ${v.frames} | ${f2(v.median)} | ${f2(v.p95)} | ${v.over} | ${f2(v.longest)} | ${f2(v.script)} | ${f2(v.card)} | ${f2(v.whole)} | ${v.draws} |`); }
  out.push('');
  for (const e of res.eyes) { const s = e.sums; out.push(`- ${e.what}: the night adds ${sg(s.adds)} ms to a running frame (after slower in ${s.slower} of ${s.rounds} rounds; ${sg(100 * s.adds / s.before.median)} %); on the card ${sg(s.cardAdds)} ms, the whole frame by hand ${sg(s.wholeAdds)} ms; settled ${e.settled.map((x) => (x && x.settled ? 'yes' : 'NO')).join(' / ')}. By the rule: ${s.yes ? 'YES' : 'NO'}.`); }
  const moonlit = res.eyes.filter((e) => e.moon);
  out.push('', `THE WORD, by the rule fixed before the run, over the ${moonlit.length} moonlit eyes: ${moonlit.length < 2 ? 'NOT WHOLE' : moonlit.some((e) => e.sums.yes) ? 'YES, the night costs frames' : 'NO, the night costs no frames'}.`);
  return out.join('\n');
}

async function main(name) {
  if (!/^[\w][\w.-]*$/.test(name || '')) throw new Error('a name is needed: letters, digits, - and _');
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['night.json', 'night.md']) fs.rmSync(path.join(dir, f), { force: true });   // an earlier run's never passes for this one's
  const t0 = Date.now(), log = (s) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const res = { name, at: new Date().toISOString(), inputs: INPUTS, sides: {}, eyes: [], notes: [], base: '', diff: '' };
  const save = () => { fs.writeFileSync(path.join(dir, 'night.json'), JSON.stringify(res)); fs.writeFileSync(path.join(dir, 'night.md'), text(res) + '\n'); };
  const tl = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (tl.status !== 0) throw new Error('the list of running programs could not be read');
  const his = HIS.filter((n) => tl.stdout.toLowerCase().includes('"' + n + '"')); if (his.length) { console.log(`REFUSED: ${his.join(' and ')} is running: no timing while his game or hub is open`); return 4; }
  for (const s of SIDES) { const head = git(s.root, 'rev-parse', 'HEAD'), dirty = git(s.root, 'status', '--short', '--', 'app', 'src-tauri').split('\n').filter(Boolean); res.sides[s.id] = { root: s.root, head, dirty };
    if (!head.startsWith(s.sha)) { console.log(`REFUSED: ${s.root} stands at ${head.slice(0, 9)}, not at ${s.sha}`); return 5; }
    if (dirty.length) res.notes.push(`${s.id}: ${dirty.length} files changed and not committed in ${s.root} (${dirty.slice(0, 4).join('; ')}), and they were served`); }
  res.base = git(SIDES[0].root, 'merge-base', SIDES[0].sha, SIDES[1].sha); res.diff = git(SIDES[0].root, 'diff', '--shortstat', SIDES[0].sha, SIDES[1].sha) || 'no difference';
  const smi = spawnSync('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used,memory.total,name', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }); res.card = smi.status === 0 ? smi.stdout.trim() : null;
  log(`card before the opening: ${res.card}`);
  let open = [], done = false;
  const shut = async () => { for (const o of open) if (o && o.hub) await Promise.race([o.hub.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); };
  const stopWatch = watch(HIS, (n) => { if (done) return; console.log((n ? n + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); res.notes.push('STOPPED: his game or hub was opened; no figure from this run'); save(); shut().then(() => process.exit(2)); });
  const end = setTimeout(() => { console.log(`OUT OF TIME: not done in ${END / 1000} s`); res.notes.push(`OUT OF TIME at ${END / 1000} s: what is below was taken before it`); save(); stopWatch(); shut().then(() => process.exit(3)); }, END);
  try {
    log('opening both');
    const tried = await Promise.allSettled(SIDES.map((s) => cost.open(s.root, INPUTS, [])));
    open = tried.map((t) => (t.status === 'fulfilled' ? t.value : null)); for (const t of tried) if (t.status === 'rejected') throw t.reason;
    const pages = open.map((o) => o.page);
    for (const [k, o] of open.entries()) { await o.page.evaluate(pageSide); Object.assign(res.sides[SIDES[k].id], { how: o.how, backend: o.hub.world.backend, cars: o.hub.world.n }); }
    log(`both open; the card's clock: ${open.map((o) => (o.how.clock ? 'read' : 'NOT READ')).join(' / ')}`);
    const eyes = await pages[0].evaluate(eyesIn); res.geometry = eyes;
    log(`the wall at ${eyes.wallR.toFixed(1)} m, the eye 20 m before it; the valley eye on bearing ${eyes.valleyBearing}, the land ahead at most ${f2(eyes.valleyRise)} m over the eye; fov ${eyes.fov}`);
    const frame = (pg) => pg.evaluate(() => window.__sheet.frame()), go = (pg, pose) => pg.evaluate((p, t) => window.__sheet.go(p, t), pose, LIMIT), spell = (pg, ms) => pg.evaluate((t) => window.__night.spell(t), ms);
    const take = async (id, what, pose, moon) => {
      const settled = [await go(pages[0], pose), await go(pages[1], pose)], sky = [await pages[0].evaluate(() => window.__night.sky()), await pages[1].evaluate(() => window.__night.sky())];
      for (const [k, pg] of pages.entries()) { await frame(pg); await pg.screenshot({ path: path.join(dir, `${id}_${SIDES[k].id}.jpg`), type: 'jpeg', quality: 85 }); }
      const of = () => ({ script: [], card: [], whole: [], draws: 0, triangles: 0 }), H = [of(), of()], RUN = [[], []];
      for (let k = 0; k < WARM + PAIRS; k++) for (const s of Math.random() < 0.5 ? [0, 1] : [1, 0]) { const f = await frame(pages[s]); if (k < WARM) continue; const T = H[s];
        T.script.push(f.script); T.card.push(f.card === null ? NaN : f.card); T.whole.push(f.whole); T.draws = f.draws; T.triangles = f.tris; }
      await spell(pages[0], 200); await spell(pages[1], 200);
      for (let k = 0; k < ROUNDS; k++) for (const s of Math.random() < 0.5 ? [0, 1] : [1, 0]) RUN[s].push(await spell(pages[s], SPELL));
      const eye = { id, what, pose, moon, settled, sky, hand: H, running: RUN }; eye.sums = sums(eye); res.eyes.push(eye); save();
      log(`${what}: before ${f2(eye.sums.before.median)} / after ${f2(eye.sums.after.median)} ms median, the night adds ${sg(eye.sums.adds)} ms`);
    };
    await take('wall', 'on foot, 20 m before the hub\'s wall, looking along it', eyes.wall, true);
    await take('valley', 'on foot, the open valley', eyes.valley, true);
    if (Date.now() - t0 < THIRD_BY) { for (const pg of pages) await pg.evaluate((d) => window.__night.clock(d), NO_MOON); await take('wall-nomoon', 'the wall again, no moon', eyes.wall, false); }
    else res.notes.push(`the third set (no moon) was left out: ${((Date.now() - t0) / 1000).toFixed(0)} s had gone, over ${THIRD_BY / 1000}`);
    res.errors = SIDES.map((s, k) => [...new Set(open[k].hub.errors.filter((e) => !/^warn/.test(e)))].slice(0, 8)); if (res.errors.some((e) => e.length)) res.notes.push(`the pages complained: before ${res.errors[0].length}, after ${res.errors[1].length} (night.json, errors)`);
    done = true; save(); console.log(text(res)); log(`written: ${dir}`);
    return 0;
  } catch (e) { const s = (e && e.stack) || String(e); console.error(s); res.notes.push('FAILED: ' + s.split('\n')[0]); try { save(); } catch (x) { console.error(String(x)); } return 1; } finally { done = true; clearTimeout(end); stopWatch(); await shut(); }
}
main(process.argv[2]).then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
