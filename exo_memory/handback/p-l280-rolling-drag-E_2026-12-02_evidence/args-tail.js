// args-tail: the warm early drag, then the rolling drag with the shell's spanHolds calls recorded (args and answer); written as JSON to argv[2]
const fs = require('fs');
(async () => {
  { const p = await his(true); dragBack(p); p.panel.unmount(); }
  const f = EXT.spanHolds, calls = [];
  EXT.spanHolds = function (ch, a, b, base, span) { const r = f.apply(this, arguments); calls.push({ ch, a, b, base, span, r }); return r; };
  const p = await his(false), r = dragBack(p); p.panel.unmount();
  EXT.spanHolds = f;
  fs.writeFileSync(process.argv[2], JSON.stringify(calls));
  console.log(`rolling p95 ${r.p95.toFixed(1)} ended ${r.ended}; ${calls.length} spanHolds calls through the shell; distinct (ch,a,b,base,span): ${new Set(calls.map((c) => JSON.stringify([c.ch, c.a, c.b, c.base, c.span]))).size}; answers ${JSON.stringify([...new Set(calls.map((c) => c.r))])}; bases ${JSON.stringify([...new Set(calls.map((c) => JSON.stringify(c.base)))])}; spans ${JSON.stringify([...new Set(calls.map((c) => c.span))])}`);
})();
