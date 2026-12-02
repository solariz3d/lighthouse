// split-tail: what the rolling drag's ratio is made of. In one process: the warm early drag; the rolling drag (cold probes, the row's); a second rolling drag (every probe
// already kept: what is left is the rolling road's own cost); two early drags. Prints the p95s and medians and the two ratios, one JSON line.
(async () => {
  const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const moves = (p, step = 8) => {
    const ids = p.panel.extraHandles().filter((e) => e.field === 'bank').map((e) => e.id), h = p.panel.handles.handles().find((x) => x.screen && ids.includes(x.kind));
    const s = h.screen, n = Math.hypot(s.dx, s.dy) || 1, ux = s.dx / n, uy = s.dy / n, ts = [];
    p.stage.fire('pointerdown', { clientX: s.x, clientY: s.y, pointerId: 1, button: 0 });
    for (let i = 1; i <= 60; i++) { const t0 = process.hrtime.bigint(); p.stage.fire('pointermove', { clientX: s.x - ux * step * i, clientY: s.y - uy * step * i, pointerId: 1, timeStamp: i * 16 }); p.tick(); ts.push(Number(process.hrtime.bigint() - t0) / 1e6); }
    p.stage.fire('pointerup', { clientX: s.x - ux * step * 60, clientY: s.y - uy * step * 60, pointerId: 1 }); p.tick();
    return ts;
  };
  const run = async (early) => { const p = await his(early), ts = moves(p); p.panel.unmount(); return { p95: q95(ts), med: med(ts) }; };
  await run(true);
  const cold = await run(false), warm = await run(false), e1 = await run(true), e2 = await run(true);
  const e = Math.min(e1.p95, e2.p95), em = Math.min(e1.med, e2.med);
  console.log(JSON.stringify({ cold95: +cold.p95.toFixed(2), warm95: +warm.p95.toFixed(2), early95: +e.toFixed(2), ratioCold: +(cold.p95 / e).toFixed(3), ratioWarm: +(warm.p95 / e).toFixed(3), coldMed: +cold.med.toFixed(2), warmMed: +warm.med.toFixed(2), earlyMed: +em.toFixed(2) }));
})();
