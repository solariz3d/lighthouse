// P L365 landing (scratch): THE timing session, one exclusive timing hold, two rows only.
//   1. E's GPU row on the merged train: shim.cjs MODE=time (at rest, slot 0, 4 x 2 s, canvas 2538x1333), APP_ROOT = the landing worktree.
//   2. One open-time row: O's openrow.cjs, his clock (no override), alternating base f20467359 (p-l364/wt) and the train, 3 opens each.
// node timing.cjs > timing.out
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const EV = 'C:/Consonance/lighthouse/exo_memory/handback';
const SHIM = `${EV}/p-l365-shimmer-E_2026-12-14_evidence/shim.cjs`, OPEN = `${EV}/p-l365-daynight-O_2026-12-14_evidence/openrow.cjs`;
const TRAIN = 'C:/consonance-scratch/p-l365/wt', BASE = 'C:/consonance-scratch/p-l364/wt', OUT = 'C:/consonance-scratch/p-l365/time';
const last = (s) => s.trim().split('\n').pop();
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const held = await require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'P L365 landing: the GPU row and the open row of the train (one session)', exclusive: true, timing: true });
  const res = { started: new Date().toISOString(), opens: [] };
  try {
    const g = execFileSync(process.execPath, [SHIM], { env: { ...process.env, APP_ROOT: TRAIN, OUT, MODE: 'time' }, encoding: 'utf8', maxBuffer: 1 << 26 });
    res.gpu = last(g); console.error('GPU', res.gpu);
    for (let k = 0; k < 3; k++) for (const [name, tree] of [['base', BASE], ['train', TRAIN]]) {
      const o = JSON.parse(last(execFileSync(process.execPath, [OPEN, '-'], { env: { ...process.env, E_TREE: tree }, encoding: 'utf8', maxBuffer: 1 << 24 })));
      const total = o.steps.reduce((a, s) => a + s[1], 0);
      res.opens.push({ k, tree: name, readyMs: o.readyMs, stepsMs: total, errs: o.errs }); console.error(JSON.stringify(res.opens[res.opens.length - 1]));
    }
  } finally { held && held.release && held.release(); res.ended = new Date().toISOString(); fs.writeFileSync(path.join(OUT, 'timing.json'), JSON.stringify(res, null, 1)); }
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  for (const t of ['base', 'train']) { const r = res.opens.filter((o) => o.tree === t); console.log(`${t}: ready ${r.map((o) => o.readyMs).join('/')} ms, median ${med(r.map((o) => o.readyMs))}; steps median ${med(r.map((o) => o.stepsMs))}; errs ${r.map((o) => o.errs).join('/')}`); }
  console.log(res.gpu);
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });
