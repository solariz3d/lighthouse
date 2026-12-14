// O L365 (scratch): where the page's noon bake and the worker's differ, byte by byte, per channel (headless, a look, no timing)
'use strict';
const fs = require('fs'), path = require('path');
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'O L365 bake parity diff, headless, no timing' });
const { open } = require('C:/consonance-scratch/e-l327/bench/bench.cjs');
(async () => {
  const o = await open(1707, 1040, 1.5, 'page.html', 1.5, '');
  try {
    const r = await o.page.evaluate(async (at) => {
      const B = window.B; await B.settle(); const W = B.world.W; await W.sharpDone;
      const fr = () => new Promise((res) => requestAnimationFrame(async () => { W.tick(1 / 60); W.render(); await W.done(); res(); }));
      for (let i = 0; i < 30; i++) await fr();
      const cap = {}; const post = Worker.prototype.postMessage;
      Worker.prototype.postMessage = function (m, t) { if (m.kind === 'init') cap.F = m.F; if (m.kind === 'sun') { cap.travel = m.travel; this.addEventListener('message', (e) => { if (e.data.id === m.id) cap.reply = e.data; }); } return post.call(this, m, t); };
      const S = W.solar; S.clock(at); const p = S.rebake(); let n = 0; while (!cap.reply || S.digest().fading || S.digest().baking) { await fr(); if (++n > 3000) throw new Error('the worker never answered'); } await p;
      const BK = self.T180SolarBake, mine = BK.bakeSun(cap.F, BK.sunOf(cap.travel), BK.bakeAO(cap.F));
      const cmp = (a, b) => { const ch = [0, 0, 0, 0], mx = [0, 0, 0, 0]; let first = -1; for (let k = 0; k < a.length; k++) { const d = Math.abs(a[k] - b[k]); if (d) { ch[k & 3]++; mx[k & 3] = Math.max(mx[k & 3], d); if (first < 0) first = k; } } return { n: a.length, diffByChannel: ch, maxByChannel: mx, first }; };
      return { travel: cap.travel, vis: cmp(mine.visU8, cap.reply.visU8), pl: cmp(mine.plU8, cap.reply.plU8), bayPage: mine.bayV.map((v) => +v.toFixed(4)), bayWorker: cap.reply.bayV.map((v) => +v.toFixed(4)), VIS_N: cap.F.VIS_N, PL_W: cap.F.PL_W };
    }, '2026-12-14T12:00:00');
    console.log(JSON.stringify(r));
  } finally { await o.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
