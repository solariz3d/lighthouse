// e-l361-gpucost: the ranked table from gc_tsA.json (GPU timestamps per pass, sets interleaved) and gc_thB.json (throughput, no timestamps). Usage: node table.cjs
const A = require('./gc_tsA.json').sets, B = require('./gc_thB.json').sets, f = (x) => (x >= 0 ? ' ' : '') + x.toFixed(3);
console.log('GPU per pass, all effects on (tsA "none", n=' + A.none.n + ' frames):');
for (const k of ['feedback', 'scene', 'output']) console.log('  ' + k.padEnd(9) + ' mean ' + A.none[k].mean.toFixed(3) + (A.none[k].p95 !== undefined ? '  p95 ' + A.none[k].p95.toFixed(3) : ''));
console.log('  total     mean ' + A.none.gpu.mean.toFixed(3) + '  p50 ' + A.none.gpu.p50.toFixed(3) + '  p95 ' + A.none.gpu.p95.toFixed(3));
console.log('  feedback mean across the 9 interleaved sets: ' + Math.min(...Object.values(A).map((v) => v.feedback.mean)).toFixed(3) + ' - ' + Math.max(...Object.values(A).map((v) => v.feedback.mean)).toFixed(3));
console.log('  scene pass with every effect hidden ("all"): mean ' + A.all.scene.mean.toFixed(3) + '  p95 ' + A.all.scene.p95.toFixed(3));
console.log('\nPer effect, ranked by the frame it saves when hidden (thB throughput mean, ms a frame; "none" = all on = ' + B.none.wall.mean.toFixed(3) + ' mean, p50 ' + B.none.wall.p50 + ', p95 ' + B.none.wall.p95 + '):');
const rows = Object.entries(B).filter(([k]) => k !== 'none').map(([k, v]) => [k, B.none.wall.mean - v.wall.mean, v, A[k]]).sort((a, b) => b[1] - a[1]);
for (const [k, d, v, a] of rows) console.log('  ' + k.padEnd(12) + ' saves' + f(d) + '  (frame mean ' + v.wall.mean.toFixed(3) + ', p95 ' + v.wall.p95 + ', n ' + v.n + ')' + (a ? '   scene pass ' + f(A.none.scene.mean - a.scene.mean) + ' GPU' : ''));
