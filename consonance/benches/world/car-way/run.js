'use strict';
/* car-way: the camera's way from car to car in the hub, picked by the panel's own buttons and lists: is it one movement, where does it halt, which cars does it pass on the way, how long until it sets off, and which frames are late meanwhile. */
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const { launch } = require('../../lib/hubworld.js'), { refuse } = require('../../lib/tree.js'), { serve, gameCars, carsOf } = require('../../pictures/app-page/run.js'), { film } = require('../there-and-back/run.js'), { roundsOf } = require('../car-change/run.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), OPENS = 120, GOES = 1.2, REST = 0.7, HALT = 0.12, WELL = 5, r1 = (x) => Math.round(x * 10) / 10;   // m/s from which the camera is on its way (its turn round a plate is half of that); s under it before it has arrived; s under it in between that are a halt, once it has been as quick as WELL

/** 'until 30, novice, settle, proto, after 1.5, car:2' -> [{ does, n }] */
function stepsOf(text) {
  const out = text.split(',').map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^(until|after)\s+([\d.]+)$/.exec(x) || /^(novice|proto|car)(?::(\d+))?$/.exec(x) || /^(settle)$/.exec(x); if (!m) throw refuse(`picks: "${x}" is none of: until <s>, after <s>, settle, novice, proto[:n], car[:n]`); return { does: m[1], n: m[2] === undefined ? null : Number(m[2]), says: x }; });
  if (!out.some((s) => ['novice', 'proto', 'car'].includes(s.does))) throw refuse('picks: nothing is picked'); return out;
}
/** In the page: every frame's length, where the camera is and what it looks at, and what the browser says of its long frames. */
function watch() {
  const C = window.__cw = { rows: [], long: [] }; let last = performance.now();
  const go = () => { const n = performance.now(), e = document.querySelector('#drive-world t180-world'), W = e && e.W, c = W && W.camera; if (c) { const m = c.matrixWorld.elements, s = e.protosAt ? e.protosAt() : { at: 'hub' }; C.rows.push([n, n - last, m[12], m[13], m[14], -m[8], -m[9], -m[10], c.fov, s.at, W.making || '', W.idle ? W.idle.state().state : '']); } last = n; requestAnimationFrame(go); }; requestAnimationFrame(go);
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) C.long.push([e.startTime, e.duration, e.scripts.map((s) => `${(s.sourceURL || '').split('/').pop()} ${s.sourceFunctionName} ${Math.round(s.duration)}`).join('; ')]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) { /* a browser without it tells the rest */ }
}
/** rows of watch() from a pick on -> { off, end, way, halts, top, turn, passed }: ms to its first movement and to its last, m gone, [ms, how long] it stood in between, m/s and degrees/s at the most, the ring's cars whose own place it came through */
function moveOf(rows, from, stands = []) {
  // (over at least 12 ms: a camera's step between two frames a millisecond apart says little)
  const v = []; for (let q = 1, p = 0; q < rows.length; q++) { while (p < q - 1 && rows[q][0] - rows[p + 1][0] >= 12) p++; const a = rows[p], b = rows[q], dt = (b[0] - a[0]) / 1000 || 1e-3, dot = Math.min(1, a[5] * b[5] + a[6] * b[6] + a[7] * b[7]); v.push([b[0] - from, Math.hypot(b[2] - a[2], b[3] - a[3], b[4] - a[4]) / dt, Math.acos(dot) * 180 / Math.PI / dt, q]); }
  const first = v.findIndex((x) => x[0] > 0 && x[1] > GOES); if (first < 0) return null; let last = first; for (let q = first; q < v.length; q++) if (v[q][1] > GOES) last = q;
  const halts = []; let since = null, well = false; for (let q = first; q <= last; q++) { if (v[q][1] > WELL) well = true; if (v[q][1] <= GOES) { if (since === null) since = v[q][0]; } else if (since !== null) { if (well && v[q][0] - since > HALT * 1000) halts.push([Math.round(since), Math.round(v[q][0] - since)]); since = null; } }
  const on = v.slice(first, last + 1), way = on.reduce((s, x) => s + Math.hypot(...[2, 3, 4].map((k) => rows[x[3]][k] - rows[x[3] - 1][k])), 0), ms = on.map((x) => rows[x[3]][1]);
  const passed = stands.map((p, i) => [i, Math.min(...on.map((x) => Math.hypot(rows[x[3]][2] - p[0], rows[x[3]][4] - p[2])))]).filter((x) => x[1] < 0.5).map((x) => x[0]);
  return { off: Math.round(v[first][0]), end: Math.round(v[last][0]), way: r1(way), halts, top: r1(Math.max(...on.map((x) => x[1]))), turn: Math.round(Math.max(...on.map((x) => x[2]))), frames: ms.length, longest: r1(Math.max(...ms)), middle: r1([...ms].sort((a, b) => a - b)[ms.length >> 1]), passed, at: [rows[on[0][3]][0], rows[on.at(-1)[3]][0]] };
}
/** the ways seen from above, as an svg: the ring's cars, the plates, a dot every 0.1 s */
function drawn(moves, stands) {
  const all = [...moves.flatMap((m) => m.line), ...stands.map((p) => [p[0], p[2]])], x0 = Math.min(...all.map((p) => p[0])) - 4, z0 = Math.min(...all.map((p) => p[1])) - 4, w = Math.max(...all.map((p) => p[0])) + 4 - x0, h = Math.max(...all.map((p) => p[1])) + 4 - z0, S = 9, col = ['#0072b2', '#d55e00', '#009e73', '#cc79a7', '#e69f00', '#56b4e9'], P = (p) => `${r1((p[0] - x0) * S)},${r1((p[1] - z0) * S)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * S)}" height="${Math.ceil(h * S) + 20 * moves.length}" style="background:#fff" font-family="sans-serif" font-size="14">${stands.map((p, i) => { const [x, y] = P([p[0], p[2]]).split(','); return `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#888"/><text x="${+x + 9}" y="${+y + 5}" fill="#555">${i + 1}</text>`; }).join('')}${moves.map((m, i) => `<polyline points="${m.line.map(P).join(' ')}" fill="none" stroke="${col[i % 6]}" stroke-width="2"/>${m.dots.map((p) => { const [x, y] = P(p).split(','); return `<circle cx="${x}" cy="${y}" r="2.5" fill="${col[i % 6]}"/>`; }).join('')}<text x="8" y="${Math.ceil(h * S) + 14 + 20 * i}" fill="${col[i % 6]}">${i + 1}. ${m.says}: halts ${m.halts.length}, off after ${m.off} ms</text>`).join('')}</svg>`;
}

/** where the hub's own camera stands before each car of the ring, by the checkout's own plan of it */
async function eyesOf(root, n) { const at = (p) => path.join(root, 'app/home/world', p); if (!n || !fs.existsSync(at('hub/sizes.js'))) return []; const [{ hubSizes }, { hubPose }] = await Promise.all([at('hub/sizes.js'), at('areas/protos/flight.js')].map((p) => import(pathToFileURL(p).href))), S = hubSizes(n); return S.bays.map((_, i) => hubPose(S, i).pos); }

async function one(root, tag, { inputs, steps, log, game, out }) {
  const [w, h] = inputs.window.split('x').map(Number), res = { tag, root, moves: [], faults: [] }, fault = (l) => { res.faults.push(l); log(`FAULT ${tag}: ${l}`); }; let browser = null; const srv = await serve(root, game);
  try {
    browser = await launch([w, h]); const page = await browser.newPage(); page.on('pageerror', (e) => fault('the page threw: ' + String((e && e.message) || e).slice(0, 300))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) log(`${tag} console: ${m.text().slice(0, 220)}`); });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await page.evaluateOnNewDocument(gameCars); await page.evaluateOnNewDocument(watch);
    await page.goto(`http://127.0.0.1:${srv.address().port}/${inputs.page}`, { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    await page.waitForFunction(() => { const e = document.querySelector('#drive-world t180-world'); if (!e || !e.W || !e.W.drawnWhole) return false; if (!window.__up) { window.__up = 1; e.W.drawnWhole.then(() => { window.__up = 2; }); } return window.__up === 2 && !document.body.dataset.opening; }, { timeout: OPENS * 1000, polling: 'raf' });
    const shown = await page.evaluate(() => performance.now()); log(`${tag}: the hub shows at ${Math.round(shown)} ms`);
    const go = async () => { const picks = [];
      for (const s of steps) {
        if (s.does === 'until') { const now = await page.evaluate(() => performance.now()); await sleep(Math.max(0, shown + s.n * 1000 - now)); continue; } if (s.does === 'after') { await sleep(s.n * 1000); continue; }
        if (s.does === 'settle') { await page.waitForFunction(([g, r]) => { const R = window.__cw.rows, n = R.length, t = R[n - 1][0]; if (t - window.__cwAt < 400) return false; let q = n - 1, off = false; for (let k = n - 1; k > 0 && R[k][0] > window.__cwAt; k--) if (Math.hypot(R[k][2] - R[k - 1][2], R[k][3] - R[k - 1][3], R[k][4] - R[k - 1][4]) / ((R[k][0] - R[k - 1][0]) / 1000) > g) { q = k; off = true; break; } return off && t - R[q][0] > r * 1000 && !/^(out|back)$/.test(R[n - 1][9]); }, { timeout: 60000, polling: 100 }, [GOES, REST]).catch(() => fault(`after "${picks.at(-1).says}" the camera did not come to rest in a minute`)); continue; }
        const r = await page.evaluate((s) => { const H = window.__home, st = H.state, t = window.__cwAt = performance.now(), press = (k) => { const b = document.querySelector(`[data-k="${k}"]`); if (!b || b.offsetParent === null) return false; b.click(); return true; };
          const ok = s.does === 'novice' ? press('kind-novice') : s.does === 'proto' ? (s.n === null ? press('kind-proto') : !!H.selectProto(st.protos[s.n - 1].id)) : s.n === null ? press('kind-t180') : !!H.selectCar(st.cars[s.n - 1].id); return { t, ok }; }, s); if (!r.ok) fault(`"${s.says}": its button is not there`); picks.push({ says: s.says, t: r.t }); }
      await sleep(1000); return picks; };
    let picks; if (inputs.film === 'yes') { const cdp = await page.createCDPSession(); res.film = await film(cdp, path.join(out, tag.replace(/\s+/g, '_')), async () => { picks = await go(); }); } else picks = await go();
    const { rows, long, n } = await page.evaluate(() => { const C = window.__cw, W = document.querySelector('#drive-world t180-world').W; return { rows: C.rows, long: C.long, n: W.n }; });
    const eyes = await eyesOf(root, n);   // where the hub's own camera stands before each
    for (const [k, p] of picks.entries()) { const till = picks[k + 1] ? picks[k + 1].t : Infinity, mine = rows.filter((x) => x[0] > p.t - 40 && x[0] <= till), m = moveOf(mine, p.t, eyes); if (!m) { fault(`"${p.says}": the camera did not move`); continue; }
      const span = rows.filter((x) => x[0] >= p.t && x[0] <= m.at[1]), late = span.filter((x) => x[1] > Number(inputs.slow)).map((x) => { const l = long.find((q) => q[0] < x[0] && q[0] + q[1] > x[0] - x[1] + 1); return { at: Math.round(x[0] - p.t), ms: r1(x[1]), making: x[10], ...(l ? { long: l[2] } : {}) }; }), go2 = rows.filter((x) => x[0] >= m.at[0] - 20 && x[0] <= m.at[1]); let t = -1e9;
      const row = { says: p.says, second: r1((p.t - shown) / 1000), ...m, late, late2: late.filter((x) => x.at >= m.off).length, line: go2.map((x) => [r1(x[2]), r1(x[4])]), dots: go2.filter((x) => { if (x[0] - t < 100) return false; t = x[0]; return true; }).map((x) => [r1(x[2]), r1(x[4])]), lengths: go2.map((x) => r1(x[1])) }; res.moves.push(row);
      log(`${tag}: ${p.says} at ${row.second} s: sets off after ${m.off} ms, ends at ${m.end}, ${m.way} m, top ${m.top} m/s, turns ${m.turn}/s; HALTS ${m.halts.length ? m.halts.map(([a, d]) => `${d} ms at ${a}`).join(', ') : 'none'}; by the place of cars ${m.passed.map((i) => i + 1).join(', ') || 'none'}; frames ${m.frames}, middle ${m.middle}, longest ${m.longest}, over ${inputs.slow}: ${row.late2} on the way, ${late.length - row.late2} before it`);
      for (const l of late) log(`      at ${l.at}: ${l.ms} ms; being made: ${l.making || 'nothing'}${l.long ? '; ' + l.long.slice(0, 260) : ''}`); }
    if (inputs.film !== 'yes') { const b = await page.screenshot({ type: 'jpeg', quality: 80 }); fs.writeFileSync(path.join(out, tag.replace(/\s+/g, '_') + '_end.jpg'), b); } fs.writeFileSync(path.join(out, tag.replace(/\s+/g, '_') + '.svg'), drawn(res.moves, eyes));
  } finally { if (browser) await browser.close(); srv.close(); srv.closeAllConnections(); }
  return res;
}
async function run({ inputs, out, log }) {
  const trees = inputs.checkouts.split(',').map((x) => path.resolve(x.trim())), names = trees.map((t) => path.basename(t)), steps = stepsOf(inputs.picks), file0 = inputs.page.replace(/[?#].*$/, ''); for (const t of trees) if (!fs.existsSync(path.join(t, file0))) throw refuse(`no ${file0} in ${t}`);
  if (new Set(names).size !== names.length) throw refuse('two checkouts of one name'); for (const k of ['turns', 'slow']) if (!(Number(inputs[k]) > 0)) throw refuse(`${k} is a number above 0, not ${inputs[k]}`); if (!/^\d+x\d+$/.test(inputs.window)) throw refuse('window is <w>x<h>');
  fs.mkdirSync(out, { recursive: true }); const game = carsOf(inputs['cars-from'], /t180|proto|s125/i), all = [], file = path.join(out, 'car-way.json');
  for (const [k, root] of roundsOf(trees, Number(inputs.turns)).entries()) { all.push(await one(root, `${path.basename(root)} ${k + 1}`, { inputs, steps, log, game, out })); fs.writeFileSync(file, JSON.stringify(all)); }
  log(file); return all.some((x) => x.faults.length || x.moves.some((m) => m.halts.length)) ? 1 : 0;
}
module.exports = { run, stepsOf, moveOf, drawn };
