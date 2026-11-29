// patch642.js: D679 profile of D642 (scratch only, never committed). Patches a COPY of the builder at 57c2a96:
//  - src/core/adapter.js: counters in bankPlan (asked, hit, miss kept, miss not frozen), hrtime of the frozenDown walk at bankPlan's call, objects it newly walks,
//    planOf's time and the plan freeze's time, all into global.__P642;
//  - app/test/prof642.test.js: a copy of core-extra-bank-drag-cost.test.js whose dragBack takes a snapshot of the counters around every move, labelled by drag
//    (1 warm early, 2 rolling, 3 and 4 early), and writes them to $P642_OUT at the end of row 1.
// usage: node patch642.js <copy root>
'use strict';
const fs = require('fs'), path = require('path');
const R = process.argv[2];
function rep(file, from, to) {
  const f = path.join(R, file), s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${file}: the string occurs ${n} times: ${from.slice(0, 60)}`);
  fs.writeFileSync(f, s.replace(from, () => to));
}
const AD = 'src/core/adapter.js';
rep(AD, "const frozenDown = (o) => { if (!o || typeof o !== 'object' || DOWN.has(o)) return true; if (!Object.isFrozen(o)) return false;",
  "const P642 = global.__P642 || (global.__P642 = { asked: 0, hit: 0, missKept: 0, missUnfrozen: 0, fdNs: 0n, fdNsKept: 0n, fdNsUnfrozen: 0n, fdNsHit: 0n, fdVisited: 0, planNs: 0n, freezeNs: 0n, bpNs: 0n });\n" +
  "const frozenDown = (o) => { if (!o || typeof o !== 'object' || DOWN.has(o)) return true; P642.fdVisited++; if (!Object.isFrozen(o)) return false;");
rep(AD, "function bankPlan(doc) {\n  const keep = frozenDown(doc), hit = keep ? PLAN_MEMO.get(doc) : undefined;\n  if (hit) { PLAN_MEMO.delete(doc); PLAN_MEMO.set(doc, hit); return hit; }   // the most recent last\n  const plan = Object.freeze(planOf(doc).map((e) => Object.freeze(e)));\n  if (keep) {",
  "function bankPlan(doc) {\n  const b0 = process.hrtime.bigint(); P642.asked++;\n  const keep = frozenDown(doc), fd = process.hrtime.bigint() - b0; P642.fdNs += fd; const hit = keep ? PLAN_MEMO.get(doc) : undefined;\n" +
  "  if (hit) { P642.hit++; P642.fdNsHit += fd; PLAN_MEMO.delete(doc); PLAN_MEMO.set(doc, hit); P642.bpNs += process.hrtime.bigint() - b0; return hit; }   // the most recent last\n" +
  "  if (keep) { P642.missKept++; P642.fdNsKept += fd; } else { P642.missUnfrozen++; P642.fdNsUnfrozen += fd; }\n" +
  "  const t1 = process.hrtime.bigint(), raw = planOf(doc), t2 = process.hrtime.bigint();\n  const plan = Object.freeze(raw.map((e) => Object.freeze(e))); const t3 = process.hrtime.bigint(); P642.planNs += t2 - t1; P642.freezeNs += t3 - t2;\n" +
  "  try { return planKeep(doc, keep, plan); } finally { P642.bpNs += process.hrtime.bigint() - b0; }\n}\nfunction planKeep(doc, keep, plan) {\n  if (keep) {");
const T = 'app/test/prof642.test.js';
fs.copyFileSync(path.join(R, 'app/test/core-extra-bank-drag-cost.test.js'), path.join(R, T));
rep(T, "for (let i = 1; i <= 60; i++) { const t0 = process.hrtime.bigint();",
  "const snap = () => Object.fromEntries(Object.entries(global.__P642 || {}).map(([k, v]) => [k, typeof v === 'bigint' ? Number(v) / 1e6 : v])); const DRAG = (global.__DRAGN = (global.__DRAGN || 0) + 1);\n" +
  "  for (let i = 1; i <= 60; i++) { const a = snap(); const t0 = process.hrtime.bigint();");
rep(T, "p.tick(); ts.push(Number(process.hrtime.bigint() - t0) / 1e6); }",
  "p.tick(); ts.push(Number(process.hrtime.bigint() - t0) / 1e6); const b = snap(), d = {}; for (const k of Object.keys(b)) d[k] = b[k] - (a[k] || 0); (global.__MOVES = global.__MOVES || []).push({ drag: DRAG, i, ms: ts[ts.length - 1], ...d }); }");
rep(T, "  assert.equal(rolling.ended, early[0].ended, 'both drags end at the same bank (like for like)');",
  "  require('fs').writeFileSync(process.env.P642_OUT, JSON.stringify({ ratio: rolling.p95 / e, rollingP95: rolling.p95, earlyP95: early.map((x) => x.p95), moves: global.__MOVES }));\n  assert.equal(rolling.ended, early[0].ended, 'both drags end at the same bank (like for like)');");
console.log('patched');
