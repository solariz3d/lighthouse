// L337 A (scratch): the Reflection Point's runs, each under the heavy-run hold.
//   node run.cjs shot <name> <piece> [query] [angle] [time]     a settled still -> out/<name>.png          (a hold, not a timing session)
//   node run.cjs measure <name> <piece> [query]                 at rest: GPU ms (timestamps, 300 frames), then 9 s paced at 240 Hz with nvidia-smi
//                                                               (GPU %, W): E's L339 method -> out/m_<name>.json   (EXCLUSIVE, timing)
//   node run.cjs flight <name> <from> <to> [query]              frames of one flight -> out/<name>_NN.png   (a hold)
'use strict';
const fs = require('fs'), path = require('path');
const [cmd, name, a3, a4, a5, a6] = process.argv.slice(2);
const timing = cmd === 'measure';
if (!process.env.B_NOHOLD) require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: `B L357 MIRROR${cmd} ${name}: headless world on the one GPU`, exclusive: timing, timing });
const bench = require('./bench.cjs'), { open, state, sampled } = bench;
const idle = process.env.B_NOHOLD ? async () => { const s = state(); if (s.acs) throw new Error('acs.exe is running'); return s; } : bench.idle;   // L351 B: a design pass renders without the hold (the chair's 12:43Z order); his game still stops it
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const real = (errs) => errs.filter((e) => !/404|favicon/.test(e));
(async () => {
  if (cmd === 'shot') {
    const s0 = await idle(); const o = await open(1707, 1040, 1.5, 'rp.html', 1.5, `&piece=${a3 || 0}${a4 && a4 !== '-' ? '&' + a4 : ''}`);
    try { await o.page.evaluate(async (angle, t) => { await window.B.settle(); await window.B.still(angle, t); }, a5 === undefined ? 0.6 : +a5, a6 === undefined ? 20 : +a6);
      const f = path.join(OUT, `${name}.png`); await o.page.screenshot({ path: f });
      const info = await o.page.evaluate(() => ({ stats: window.B.stats(), info: window.B.theme.measures.info() }));
      console.log(JSON.stringify({ f, gate: s0.gpu, ...info, errs: real(o.errs).slice(0, 6) })); } finally { await o.close(); }
  } else if (cmd === 'measure') {
    const s0 = await idle(); const o = await open(1707, 1040, 1.5, 'rp.html', 1.5, `&piece=${a3 || 0}${a4 && a4 !== '-' ? '&' + a4 : ''}`);
    try { const r = await o.page.evaluate(async () => { await window.B.settle(); return window.B.time({ frames: 300 }); });
      const sus = await sampled(() => o.page.evaluate(() => window.B.sustain({ hz: 240, ms: 9000, moving: false })));
      const row = { name, piece: +a3 || 0, query: a4 || '', ...r, sustain240: sus, gate: s0, after: state(), errs: real(o.errs) };
      fs.writeFileSync(path.join(OUT, `m_${name}.json`), JSON.stringify(row, null, 1));
      console.log(`${name}: gpu p50/p95 ${r.restGpu && r.restGpu.p50}/${r.restGpu && r.restGpu.p95} ms | frame p50 ${r.rest.p50} | 240Hz ${sus.fps} fps ${sus.gpuPct}% (max ${sus.gpuPctMax}) ${sus.watts} W | draws ${r.stats.draws} tris ${r.stats.tris} canvas ${r.stats.canvas} | gate ${s0.gpu}% acs ${s0.acs} | errs ${real(o.errs).length}`); } finally { await o.close(); }
  } else if (cmd === 'flight') {
    const s0 = await idle(); const o = await open(1280, 780, 1, 'rp.html', 1, `&piece=${a3 || 0}${a5 && a5 !== '-' ? '&' + a5 : ''}`);   // small frames: the loop is for motion, the stills for detail
    try { await o.page.evaluate(async () => { await window.B.settle(); window.B.hold = false; for (let i = 0; i < 20; i++) await window.B.frame(1 / 60); });
      const FPS = 30, pre = 12; let n = 0; const snap = async () => { await o.page.screenshot({ path: path.join(OUT, `${name}_${String(n++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 82 }); };
      for (let i = 0; i < pre; i++) { await o.page.evaluate((dt) => window.B.frame(dt), 1 / FPS); await snap(); }
      await o.page.evaluate((to) => window.B.go(to), +a4);
      for (let i = 0; i < 400; i++) { const moving = await o.page.evaluate(async (dt) => { await window.B.frame(dt); return window.B.moving(); }, 1 / FPS); await snap(); if (!moving) break; }
      for (let i = 0; i < 36; i++) { await o.page.evaluate((dt) => window.B.frame(dt), 1 / FPS); await snap(); }
      console.log(JSON.stringify({ name, frames: n, fps: FPS, gate: s0.gpu, errs: real(o.errs).slice(0, 6) })); } finally { await o.close(); }
  } else if (cmd === 'mid' || cmd === 'turn') {   // L350 B: the car turning. mid: one full-size still after a few seconds of the turn; turn: a clip's frames
    const big = cmd === 'mid', s0 = await idle(); const o = big ? await open(1707, 1040, 1.5, 'rp.html', 1.5, `&piece=${a3 || 0}${a4 && a4 !== '-' ? '&' + a4 : ''}`) : await open(1280, 780, 1, 'rp.html', 1, `&piece=${a3 || 0}${a4 && a4 !== '-' ? '&' + a4 : ''}`);
    try { const FPS = 30, pre = +(a5 || 4), secs = +(a6 || 8);
      await o.page.evaluate(async (n) => { await window.B.settle(); window.B.hold = false; for (let i = 0; i < n; i++) await window.B.frame(1 / 30); }, pre * FPS);
      if (big) { await o.page.screenshot({ path: path.join(OUT, `${name}.png`) }); }
      else for (let i = 0; i < secs * FPS; i++) { await o.page.evaluate((dt) => window.B.frame(dt), 1 / FPS); await o.page.screenshot({ path: path.join(OUT, `${name}_${String(i).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 85 }); }
      const info = await o.page.evaluate(() => ({ stats: window.B.stats(), info: window.B.theme.measures.info() }));
      console.log(JSON.stringify({ name, gate: s0.gpu, ...info, errs: real(o.errs).slice(0, 6) })); } finally { await o.close(); }
  } else if (cmd === 'drive') {   // L351 B: the car travelling, driven by a script of segments: pre<s> (no frames kept), turn:<rad/s>:<s>, hold:<s>, face:<0|1> (the angle set facing the camera, or away)
    const big = a6 === 'big', s0 = await idle(); const q = `&piece=${a3 || 0}${a4 && a4 !== '-' ? '&' + a4 : ''}`;
    const o = big ? await open(1707, 1040, 1.5, 'rp.html', 1.5, q) : await open(1280, 780, 1, 'rp.html', 1, q);
    try { const FPS = 30; let n = 0;
      const face0 = await o.page.evaluate(async () => { await window.B.settle(); window.B.hold = true; const m = window.B.theme.measures, tr = m.info().mirror.travel, fwd = tr ? tr.fwd : 1;
        const f = Math.atan2(5.6 * 1.05, 5.6 * 1.45) + (fwd < 0 ? Math.PI : 0), sl = window.B.slots[window.B.chosen()]; sl.angle = f; m.mir.travel().psi = f; return f; });
      for (const seg of a5.split(',')) { const [kind, x, y] = seg.split(':');
        if (kind.startsWith('pre')) { await o.page.evaluate(async (k) => { for (let i = 0; i < k; i++) await window.B.frame(1 / 30); }, Math.round(+kind.slice(3) * FPS)); continue; }
        if (kind === 'face') { await o.page.evaluate((a) => { window.B.slots[window.B.chosen()].angle = a; }, face0 + (+x ? Math.PI : 0)); continue; }
        const rate = kind === 'turn' ? +x : 0, secs = kind === 'turn' ? +y : +x, k = Math.round(secs * FPS);
        for (let i = 0; i < k; i++) { await o.page.evaluate(async (r) => { window.B.slots[window.B.chosen()].angle += r / 30; await window.B.frame(1 / 30); }, rate);
          if (!big) await o.page.screenshot({ path: path.join(OUT, `${name}_${String(n++).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 85 }); } }
      if (big) await o.page.screenshot({ path: path.join(OUT, `${name}.png`) });
      const info = await o.page.evaluate(() => ({ stats: window.B.stats(), info: window.B.theme.measures.info(), angle: window.B.slots[window.B.chosen()].angle }));
      console.log(JSON.stringify({ name, frames: n, face0, gate: s0.gpu, ...info, errs: real(o.errs).slice(0, 6) })); } finally { await o.close(); }
  } else throw new Error('shot | measure | flight | mid | turn | drive');
})().catch((e) => { console.error(String(e && e.stack || e).slice(0, 3000)); process.exit(1); });
