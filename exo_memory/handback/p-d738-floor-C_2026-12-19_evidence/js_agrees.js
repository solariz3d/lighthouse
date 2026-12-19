// The JS side, on the shapes the Rust row reads: chain-status.js headLap against each shape's "head".
// usage: node js_agrees.js <worktree>
const path = require('path');
const wt = process.argv[2];
if (!wt) { console.error('usage: node js_agrees.js <worktree>'); process.exit(2); }
const { headLap } = require(path.join(wt, 'consonance/tools/chain-status.js'));
const fx = require(path.join(wt, 'consonance/src-tauri/src/headlap_shapes.json'));
let agree = 0, wrong = 0;
for (const s of fx.shapes) {
  const h = headLap(s.rows, s.now);
  const got = h ? h.lap : null;
  const ok = got === (s.head ?? null);
  ok ? agree++ : wrong++;
  console.log(`${ok ? 'ok  ' : 'WRONG'} ${s.name}: want ${s.head ?? null}, got ${got}`);
}
console.log(`agree ${agree}/${fx.shapes.length}`);
process.exit(wrong ? 1 : 0);
