// prof-tail: per-move times of the warm early drag, the rolling drag, and two early drags; per move the adapter's bankPlan calls and ms, and extendCorner calls and ms
const A_ = require('__WT__/src/core/adapter.js'), TB_ = require('__WT__/src/core/turnby.js');
const ctr = { bp: 0, bpMs: 0, ec: 0, ecMs: 0 };
const wrap = (o, k, n, m) => { const f = o[k]; o[k] = function (...a) { const t0 = process.hrtime.bigint(); try { return f.apply(this, a); } finally { ctr[n]++; ctr[m] += Number(process.hrtime.bigint() - t0) / 1e6; } }; };
wrap(A_, 'bankPlan', 'bp', 'bpMs'); wrap(TB_, 'extendCorner', 'ec', 'ecMs');
function dragMoves(p, step = 8) {
  const ids = p.panel.extraHandles().filter((e) => e.field === 'bank').map((e) => e.id), h = p.panel.handles.handles().find((x) => x.screen && ids.includes(x.kind));
  const s = h.screen, n = Math.hypot(s.dx, s.dy) || 1, ux = s.dx / n, uy = s.dy / n, rows = [];
  p.stage.fire('pointerdown', { clientX: s.x, clientY: s.y, pointerId: 1, button: 0 });
  for (let i = 1; i <= 60; i++) { const c0 = { ...ctr }, t0 = process.hrtime.bigint(); p.stage.fire('pointermove', { clientX: s.x - ux * step * i, clientY: s.y - uy * step * i, pointerId: 1, timeStamp: i * 16 }); p.tick();
    const ms = Number(process.hrtime.bigint() - t0) / 1e6, c = (p.panel.options().changes || {}).phi;
    rows.push({ i, ms: +ms.toFixed(2), bank: c ? +(c[0].target / DEG).toFixed(2) : null, bp: ctr.bp - c0.bp, bpMs: +(ctr.bpMs - c0.bpMs).toFixed(2), ec: ctr.ec - c0.ec, ecMs: +(ctr.ecMs - c0.ecMs).toFixed(2) }); }
  p.stage.fire('pointerup', { clientX: s.x - ux * step * 60, clientY: s.y - uy * step * 60, pointerId: 1 }); p.tick();
  return rows;
}
(async () => {
  const step = Number(process.argv[2] || 8), out = {};
  for (const [name, early] of [['warm', true], ['rolling', false], ['early1', true], ['early2', true]]) { const p = await his(early); out[name] = dragMoves(p, step); p.panel.unmount(); }
  for (const [k, rows] of Object.entries(out)) {
    const ms = rows.map((r) => r.ms); console.log(`${k}: p95 ${q95(ms).toFixed(1)} median ${q95.call(null, ms) && ms.slice().sort((a, b) => a - b)[30].toFixed(1)} sum ${ms.reduce((a, b) => a + b, 0).toFixed(0)} bankPlan ${rows.reduce((a, r) => a + r.bp, 0)} (${rows.reduce((a, r) => a + r.bpMs, 0).toFixed(0)} ms) extendCorner ${rows.reduce((a, r) => a + r.ec, 0)} (${rows.reduce((a, r) => a + r.ecMs, 0).toFixed(0)} ms) ended ${rows[59].bank}`);
  }
  console.log('rolling per move: i ms bank bp bpMs ec ecMs');
  for (const r of out.rolling) console.log(Object.values(r).join(' '));
  console.log('early1 per move:'); for (const r of out.early1) console.log(Object.values(r).join(' '));
})();
