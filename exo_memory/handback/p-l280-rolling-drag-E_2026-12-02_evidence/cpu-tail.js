// cpu-tail: the warm early drag unprofiled, then the ROLLING drag (or, argv[2] 'early', an early drag) under the V8 profiler (1 ms sampling 100 us);
// prints self time by function and the inclusive time of named functions (probePeak, bankPlan, spanHolds, changeLists, ...)
const inspector = require('inspector'), path = require('path');
const sess = new inspector.Session(); sess.connect();
const post = (m, p) => new Promise((res, rej) => sess.post(m, p || {}, (e, r) => (e ? rej(e) : res(r))));
(async () => {
  const which = process.argv[2] || 'rolling';
  { const p = await his(true); dragBack(p); p.panel.unmount(); }
  const p = await his(which === 'early');
  await post('Profiler.enable'); await post('Profiler.setSamplingInterval', { interval: 100 }); await post('Profiler.start');
  const r = dragBack(p);
  const { profile } = await post('Profiler.stop'); p.panel.unmount();
  const byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map();
  for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const dt = new Map(); for (let i = 0; i < profile.samples.length; i++) dt.set(profile.samples[i], (dt.get(profile.samples[i]) || 0) + (profile.timeDeltas[i] || 0) / 1000);
  const name = (n) => `${n.callFrame.functionName || '(anon)'} ${path.basename(n.callFrame.url || '')}:${n.callFrame.lineNumber + 1}`;
  const self = new Map(), incl = new Map();
  let total = 0;
  for (const [id, ms] of dt) {
    total += ms; const n = byId.get(id); self.set(name(n), (self.get(name(n)) || 0) + ms);
    const focus = process.argv[3]; if (focus) { let under = false; for (let x = id; x !== undefined; x = parent.get(x)) if ((byId.get(x).callFrame.functionName) === focus) { under = true; break; } if (!under) continue; } const seen = new Set(); for (let x = id; x !== undefined; x = parent.get(x)) { const k = name(byId.get(x)); if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + ms); } }
  }
  console.log(`${which}: p95 ${r.p95.toFixed(1)} ms, ended ${r.ended}; profiled ${total.toFixed(0)} ms`);
  console.log('--- self, top 25'); for (const [k, v] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(v.toFixed(1).padStart(7), k);
  console.log('--- inclusive, top 45'); for (const [k, v] of [...incl].sort((a, b) => b[1] - a[1]).slice(0, 45)) console.log(v.toFixed(1).padStart(7), k);
})();
