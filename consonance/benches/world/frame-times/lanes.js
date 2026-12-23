'use strict';
/* lanes.js: frames RUNNING, where cost.js takes them one at a time. Two things come out of it.
 *
 * THE LANES, at each place: the hub's frames drawn one to an animation frame and none waited for, as the hub itself draws. Read apart for those frames:
 * script (the page's own thread, from a frame's start to its last command), the browser's drawing process (its processor time, asked of the browser),
 * the card (its own clock over every pass). Do the three work at once, or one after the other? Two answers that can each come out either way:
 *   - a cost of known size is planted on the card. One after the other, every running frame grows by it; at once, and the card not the longest, none does.
 *     The same size planted in script is the control: the running frames must grow by it, or the reading says nothing.
 *   - the processor time of the page's process and the drawing process, added, against the time that went by: over 1 means two worked at once.
 *
 * A CHANGE BESIDE THE PAGE AS IT SHIPS: two browsers open at once, one with a change made as its files are served (the distance up to which all green
 * is drawn, or grey boxes with as many draws as a car has). At each view, frames one at a time in pairs (one of each, the order drawn by chance) and
 * running frames in short spells taken in turn, so what the machine does meanwhile falls on both. A picture of each side at each view, when asked.
 * No file of the checkout is changed. The arithmetic is at the head, with no browser in it. */
const fs = require('fs');
const path = require('path');
const cost = require('./cost.js');

const RING = 4, SPELL = 350, ROUNDS = 6, LONG = 2500, HAND = 16, END = 330000;   // stops of the ring looked at; ms of a short spell; rounds of spells; ms of the long spell; pairs by hand; the run's own end, ms
const r2 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100 + 0);
const sorted = (a) => [...a].sort((x, y) => x - y);
const median = (a) => { if (!a || !a.length) return null; const s = sorted(a), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const p95 = (a) => (!a || !a.length ? null : sorted(a)[Math.min(a.length - 1, Math.floor(0.95 * a.length))]);
const mean = (a) => (!a || !a.length ? null : a.reduce((x, y) => x + y, 0) / a.length);
const each = (a, b, f) => (!a.length || a.length !== b.length ? null : median(a.map((x, k) => f(x, b[k]))));   // the middle of the differences, pair by pair
const spellOf = (s) => (s && s.frames ? s.wall / s.frames : null);   // a running frame's length over one spell

/** What a change adds to a frame: changed less shipped, by hand in pairs and running in spells taken in turn. Null where nothing was read. */
function besideOf(view) {
  const h = view.hand, col = (c) => (h ? { shipped: r2(median(h.a[c])), changed: r2(median(h.b[c])), adds: r2(each(h.b[c], h.a[c], (x, y) => x - y)) } : null);
  const A = view.running.a, B = view.running.b, all = (S) => S.flatMap((s) => s.gaps || []);
  const running = { shipped: r2(median(A.map(spellOf))), changed: r2(median(B.map(spellOf))), adds: r2(each(B.map(spellOf), A.map(spellOf), (x, y) => x - y)),
    slowShipped: r2(p95(all(A))), slowChanged: r2(p95(all(B))), spread: r2(A.length > 1 ? Math.max(...A.map(spellOf)) - Math.min(...A.map(spellOf)) : null) };
  return { id: view.id, what: view.what, same: view.same, script: col('script'), card: col('card'), whole: col('whole'), running,
    draws: h ? { shipped: h.a.draws, changed: h.b.draws } : null, triangles: h ? { shipped: h.a.triangles, changed: h.b.triangles } : null };
}

/** One place's lanes: what each took for a running frame, and whether a cost planted on the card made the running frames longer. */
function lanesOf(place) {
  const L = place.long, n = L.frames, per = (x) => (x == null || !n ? null : x / n), cpu = place.cpu;
  const frame = spellOf(L), script = mean(L.script), card = per(L.card), drawing = cpu ? per(cpu.gpu) : null, page = cpu ? per(cpu.renderer) : null;
  const sum = [script, drawing, card].includes(null) ? null : script + drawing + card, busy = cpu && L.wall ? (cpu.gpu + cpu.renderer) / L.wall : null;
  const by = (k) => place.plants.map((r) => spellOf(r[k])), rise = (k) => each(by(k), by('nothing'), (x, y) => x - y);
  const size = place.plant, onCard = place.cal ? place.cal.wall : null, inScript = size ? rise('script') : null, fromCard = size && onCard ? rise('card') : null;
  const control = inScript !== null && Math.abs(inScript - size) <= 0.25 * size;   // the running frames can show a cost
  // the card's planted cost is seen not at all (at once), whole (one after the other), or in part. Seen, with the card the longest lane, it says nothing:
  // a longest lane sets the frame's length either way
  const share = fromCard === null || !onCard ? null : fromCard / onCard, longest = card !== null && script !== null && card + (onCard || 0) > script;
  const answer = !control || share === null ? 'not read' : share <= 0.25 ? 'at once' : longest ? 'not told apart here: the card was the longest' : share >= 0.75 ? 'one after the other' : 'in part';
  const hand = place.hand ? { script: r2(median(place.hand.script)), card: r2(median(place.hand.card)), whole: r2(median(place.hand.whole)) } : null;
  return { id: place.id, what: place.what, draws: L.draws, triangles: L.tris, frames: n, frame: r2(frame), slow: r2(p95(L.gaps)), script: r2(script), page: r2(page), drawing: r2(drawing), card: r2(card), sum: r2(sum), busy: r2(busy),
    hand, between: hand && hand.card !== null ? r2(hand.whole - hand.script - hand.card) : null, own: place.own ? { hub: r2(spellOf(place.own.hub)), bench: r2(spellOf(place.own.bench)) } : null,
    plain: r2(median(by('nothing'))), still: place.idle && place.idle.ms ? { page: r2(place.idle.renderer / place.idle.ms), drawing: r2(place.idle.gpu / place.idle.ms) } : null, planted: size ? { size, onCard: r2(onCard), inScript: r2(inScript), fromCard: r2(fromCard), control } : null, answer };
}

const NOT = 'not read', ms = (x) => (x == null ? NOT : x.toFixed(2)), signed = (x) => (x == null ? NOT : (x >= 0 ? '+' : '') + x.toFixed(2));
/** Both tables as text, for a log. */
function text(t) {
  const out = [];
  for (const p of t.lanes || []) {
    out.push(`## ${p.what}: ${p.draws} draws, frames running`, `a frame every ${ms(p.frame)} ms (slow ones ${ms(p.slow)}; ${p.frames} frames)`);
    out.push(`  script ${ms(p.script)} ms a frame; the browser's drawing process ${ms(p.drawing)} ms of processor; the card ${ms(p.card)} ms by its own clock (a floor)`);
    out.push(`  the three added: ${ms(p.sum)} ms; processors busy at once, the page's and the drawing process's: ${ms(p.busy)}`);
    if (p.hand) out.push(`  one at a time, each waited for: script ${ms(p.hand.script)}, card ${ms(p.hand.card)}, whole ${ms(p.hand.whole)} ms (between the two: ${ms(p.between)})`);
    if (p.still) out.push(`  standing still, no frame drawn: the page's process kept ${ms(p.still.page)} of a processor busy, the drawing process ${ms(p.still.drawing)}`);
    if (p.own) out.push(`  the hub's own loop ${ms(p.own.hub)} ms a frame, the bench's loop ${ms(p.own.bench)}`);
    if (p.planted) out.push(`  without the card's clock read: a frame every ${ms(p.plain)} ms`, `  planted ${p.planted.size} ms in script: running frames ${signed(p.planted.inScript)} ms (${p.planted.control ? 'the control held' : 'THE CONTROL DID NOT HOLD'}); planted ${ms(p.planted.onCard)} ms on the card: running frames ${signed(p.planted.fromCard)} ms`);
    out.push(`  SCRIPT AND THE CARD WORK: ${p.answer}`, '');
  }
  if (t.beside) {
    out.push(`## ${t.beside.what}, beside the page as it ships`, '| view | running, shipped | running, changed | the change adds | slow, shipped | slow, changed | by hand: script | card | whole | draws | same view |', '|---|---|---|---|---|---|---|---|---|---|---|');
    for (const v of t.beside.views) out.push(`| ${v.what} | ${ms(v.running.shipped)} | ${ms(v.running.changed)} | ${signed(v.running.adds)} | ${ms(v.running.slowShipped)} | ${ms(v.running.slowChanged)} | ${signed(v.script && v.script.adds)} | ${signed(v.card && v.card.adds)} | ${signed(v.whole && v.whole.adds)} | ${v.draws ? v.draws.shipped + ' to ' + v.draws.changed : NOT} | ${v.same === null ? '-' : v.same ? 'yes' : 'NO'} |`);
    out.push(`running, shipped, moved between its own spells by up to ${ms(Math.max(...t.beside.views.map((v) => v.running.spread || 0)))} ms`);
  }
  return out.join('\n').trimEnd();
}

/* ---- in the page, after cost.js's own: window.__lanes.spell(ms, { card, own }) and .stop(i) ---- */
function install() {
  const W = window.__W, S = window.__sheet, R = W.renderer, cam = W.camera, r2 = (x) => Math.round(x * 100) / 100;
  const busy = (ms) => { const t = performance.now(); while (performance.now() - t < ms); };
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const pool = () => R.backend && R.backend.timestampQueryPool && R.backend.timestampQueryPool.render;
  const clock = !!(R.backend && R.backend.trackTimestamp && typeof R.resolveTimestampsAsync === 'function');
  const waiting = () => { const p = pool(); return !!p && p.currentQueryIndex !== 0; };   // a pool with nothing new would answer with its last reading again
  const read = async () => { if (!clock || !waiting()) return 0; await R.resolveTimestampsAsync('render'); let s = 0; for (const d of pool().timestamps.values()) s += d; return s; };
  const L = window.__lanes = {};
  // frames running for `ms`: with own, the hub's own loop draws them and only their lengths are seen; else this loop draws them as the hub's does,
  // the camera held where the sheet put it and the sheet's planted costs in them. card: its clock summed over every pass of the spell
  L.spell = async (ms, o = {}) => {
    const gaps = [], script = []; let last = 0, t0 = 0, frames = 0, card = clock && o.card ? 0 : null, asked = null, draws = 0, tris = 0;
    if (card !== null) await read();   // what frames taken before left behind
    window.dispatchEvent(new Event('pointermove'));   // the idle cameras stay away
    await new Promise((done, fail) => {
      const some = () => { if (card !== null && !asked) asked = read().then((x) => { card += x; asked = null; }); };
      const step = () => { try {
        const a = performance.now(); if (last) gaps.push(a - last); else t0 = a;
        if (a - t0 >= ms && gaps.length >= 3) return done();
        last = a;
        if (!o.own) { W.tick(Math.min(0.1, gaps.length ? gaps[gaps.length - 1] / 1000 : 1 / 120)); if (S.pose) look(S.pose); if (S.script) busy(S.script); W.render(); if (S.card && S.burn) S.burn.draw();
          script.push(performance.now() - a); const i = R.info.render; draws = i.drawCalls; tris = i.triangles; }
        if (++frames % 24 === 0) some();
        requestAnimationFrame(step);
      } catch (e) { fail(e); } };
      if (o.own) window.__hand = false;
      requestAnimationFrame(step);
    }).finally(() => { window.__hand = true; });
    if (card !== null) { if (asked) await asked; card += await read(); }
    return { frames, wall: r2(gaps.reduce((x, y) => x + y, 0)), gaps: gaps.map(r2), script: script.map(r2), card: card === null ? null : r2(card), draws, tris };
  };
  // the hub's own camera to a stop of the ring: the flight run through without drawing, then a few frames drawn. Answers with where the camera stands
  L.stop = async (i) => { S.pose = null; W.go(((i % W.n) + W.n) % W.n); for (let k = 0; k < 900; k++) W.tick(1 / 60); for (let k = 0; k < 6; k++) await S.frame(); return Array.from(cam.matrixWorld.elements, (x) => x.toFixed(2)).join(' '); };
  return true;
}

const BESIDE = {
  green: (n) => ({ what: `all green drawn up to ${n} m`, inputs: {}, patches: [{ id: 'green', file: '/world/kit/thin.js', from: /export const FULL = \d+,/, to: `export const FULL = ${n},` }] }),
  cars: (n) => ({ what: `grey boxes of ${n} draws each`, inputs: { 'car-draws': String(n) }, patches: [] }),
};
/** The change asked for, as { kind, what, inputs, patches }, or null for none. Throws on anything else. */
function changeOf(s) {
  if (!s || s === 'none') return null;
  if (s === 'checkout') return { kind: 'checkout', n: 0, what: 'the second checkout', inputs: {}, patches: [], second: true };   // no change as served: another checkout's own files
  const m = /^(green|cars):(\d+)$/.exec(s); if (!m || !(Number(m[2]) > 0)) throw Object.assign(new Error('beside is green:<metres>, cars:<draws> or checkout, like green:110'), { refused: true });
  return { kind: m[1], n: Number(m[2]), ...BESIDE[m[1]](Number(m[2])) };
}
const viewsOf = (ids, n) => ids.flatMap((id) => (id === 'ring' ? Array.from({ length: RING }, (_, k) => ({ id: 'ring-' + k, what: 'the ring, stop ' + Math.round(k * n / RING), stop: Math.round(k * n / RING) })) : [{ id, what: cost.PLACES[id].what, pose: cost.PLACES[id].pose }]));

// the processor time each kind of the browser's processes has used so far, ms; null where the browser will not say
async function processors(hub) {
  try { hub.cdp = hub.cdp || await hub.browser.target().createCDPSession(); const { processInfo } = await hub.cdp.send('SystemInfo.getProcessInfo'), of = (t) => processInfo.filter((p) => p.type === t).reduce((x, p) => x + p.cpuTime, 0) * 1000;
    return { gpu: of('GPU'), renderer: of('renderer') }; } catch (e) { return null; }
}

/** The run: the lanes at each place, then the change beside the page as it ships at each view. Raw frames and both tables back. */
async function lanes(root, { inputs, out, log, second = null }) {
  const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean), limit = Number(inputs['settle-seconds']) * 1000, plant = Number(inputs.plant);
  const change = changeOf(inputs.beside), wantLanes = inputs.lanes === 'yes', places = list(inputs.places), views = list(inputs['beside-places']);
  for (const p of places) if (!cost.PLACES[p]) throw Object.assign(new Error('places are ' + Object.keys(cost.PLACES).join(', ') + ', with commas'), { refused: true });
  for (const v of views) if (v !== 'ring' && !cost.PLACES[v]) throw Object.assign(new Error('beside-places are ring, ' + Object.keys(cost.PLACES).join(', ') + ', with commas'), { refused: true });
  const open = [cost.open(root, inputs, []), change ? cost.open(change.second ? second : root, { ...inputs, ...change.inputs }, change.patches) : null];
  const [main, other] = await Promise.all(open.map((p) => p && p.catch((e) => ({ failed: e })))), shut = async () => { for (const o of [main, other]) if (o && o.hub) await o.hub.close().catch(() => {}); };
  let over = false; const end = setTimeout(() => { over = true; log('STOPPED: the run reached its own end'); shut(); }, END);
  try {
    for (const o of [main, other]) if (o && o.failed) throw o.failed;
    const raw = { settings: inputs, clock: !!main.how.clock, cars: main.hub.world.n, lanes: [], beside: null }, go = (pg, pose) => pg.evaluate((p, t) => window.__sheet.go(p, t), pose, limit);
    await main.page.evaluate(install); if (other && other.page) await other.page.evaluate(install);
    const spell = (pg, t, o = {}, set = {}) => pg.evaluate(async (t, o, set) => { const S = window.__sheet; S.script = set.script || 0; S.card = !!set.card; try { return await window.__lanes.spell(t, o); } finally { S.script = 0; S.card = false; } }, t, o, set);
    if (wantLanes) for (const id of places) {
      const P = cost.PLACES[id], pg = main.page, at = await go(pg, P.pose);
      const hand = await pg.evaluate((o) => window.__sheet.row('nothing', o), { n: HAND, warm: 4, ms: 0 });
      const cal = plant && main.how.burn ? await pg.evaluate((t, f) => window.__sheet.calibrate(t, f), plant, 12) : null;
      // an open hub that draws nothing still wakes for every animation frame: what that takes, so a second browser standing by can be allowed for
      const t0 = Date.now(), i0 = await processors(main.hub); await new Promise((r) => setTimeout(r, 600)); const i1 = await processors(main.hub), idle = i0 && i1 ? { gpu: i1.gpu - i0.gpu, renderer: i1.renderer - i0.renderer, ms: Date.now() - t0 } : null;
      await spell(pg, 300);
      const c0 = await processors(main.hub), long = await spell(pg, LONG, { card: true }), c1 = await processors(main.hub);
      const own = P.pose ? null : { hub: await spell(pg, 1200, { own: true }), bench: await spell(pg, 1200) };   // only where the hub's camera is the hub's own
      const plants = [];
      if (plant) for (let k = 0; k < ROUNDS; k++) { const r = {}; for (const kind of ['nothing', 'script', ...(cal ? ['card'] : [])].sort(() => Math.random() - 0.5)) r[kind] = await spell(pg, SPELL, {}, { script: kind === 'script' ? plant : 0, card: kind === 'card' }); plants.push(r); }
      raw.lanes.push({ id, what: P.what, settled: at.settled, hand, cal, plant, idle, long, cpu: c0 && c1 ? { gpu: c1.gpu - c0.gpu, renderer: c1.renderer - c0.renderer } : null, own, plants });
      log(`  ${P.what}: the lanes read`);
    }
    if (change && other.missing) raw.beside = { what: change.what, missing: other.missing };
    else if (change) {
      const a = main.page, b = other.page, vs = [], frame = (pg) => pg.evaluate(() => window.__sheet.frame()), n = Number(inputs.frames);
      for (const v of viewsOf(views, main.hub.world.n)) {
        let same = null;
        if (v.stop !== undefined) { const [x, y] = [await a.evaluate((i) => window.__lanes.stop(i), v.stop), await b.evaluate((i) => window.__lanes.stop(i), v.stop)]; same = x === y; }
        await go(a, v.pose || null); await go(b, v.pose || null);
        if (inputs.pictures === 'yes') for (const [pg, side] of [[a, 'shipped'], [b, 'changed']]) { await frame(pg); await pg.screenshot({ path: path.join(out, `${v.id}_${side}.jpg`), type: 'jpeg', quality: 88 }); }
        const of = () => ({ script: [], card: [], whole: [], draws: 0, triangles: 0 }), A = of(), B = of(), RA = [], RB = [];
        for (let k = 0; k < 4 + n; k++) for (const second of Math.random() < 0.5 ? [true, false] : [false, true]) {
          const f = await frame(second ? b : a), T = second ? B : A; if (k < 4) continue;
          T.script.push(f.script); if (f.card !== null) T.card.push(f.card); T.whole.push(f.whole); T.draws = f.draws; T.triangles = f.tris; }
        await spell(a, 200); await spell(b, 200);
        for (let k = 0; k < ROUNDS; k++) for (const second of Math.random() < 0.5 ? [true, false] : [false, true]) (second ? RB : RA).push(await spell(second ? b : a, SPELL));
        vs.push({ id: v.id, what: v.what, same, hand: { a: A, b: B }, running: { a: RA, b: RB } });
        log(`  ${change.what}, beside the page as it ships: ${v.what}`);
      }
      raw.beside = { what: change.what, kind: change.kind, n: change.n, views: vs };
    }
    if (over) throw new Error('the run reached its own end before it was done');
    raw.errors = [...new Set([...main.hub.errors, ...(other && other.hub ? other.hub.errors : [])].filter((e) => !/^warn/.test(e)))];
    const table = { lanes: raw.lanes.map(lanesOf), beside: raw.beside && raw.beside.views ? { what: raw.beside.what, views: raw.beside.views.map(besideOf) } : null, missing: raw.beside && raw.beside.missing ? raw.beside.what + ': ' + raw.beside.missing : null };
    fs.writeFileSync(path.join(out, 'lanes.json'), JSON.stringify({ checkout: root, at: new Date().toISOString(), raw, table }, null, 1));
    const said = text(table) + (table.missing ? '\nnot there: ' + table.missing : ''); fs.writeFileSync(path.join(out, 'lanes.txt'), said + '\n');
    return { table, said, errors: raw.errors };
  } finally { clearTimeout(end); await shut(); }
}
module.exports = { lanes, lanesOf, besideOf, changeOf, text };
