// three named handles (VARS=a,b,c; X0, LO, HI as lists) so the open end lands at (0, 0, Zt): x by the top straight, z by the crest straights, y by the crest's climb
const { execSync } = require('child_process'), Zt = -120, L = (n, d) => (process.env[n] || d).split(',').map(Number), VARS = (process.env.VARS || 'LA,LB,GY').split(',');
const run = (v) => { const o = execSync('node design2.cjs --open', { env: { ...process.env, ...Object.fromEntries(VARS.map((n, i) => [n, v[i]])) }, encoding: 'utf8' }); const m = o.match(/open end (\S+),(\S+),(\S+)/); return [+m[1], +m[2], +m[3] - Zt]; };
const solve = (A, b) => { const M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[3] / r[i]); };
let x = L('X0', '200,150,0'), lo = L('LO', '20,20,-8'), hi = L('HI', '224,224,8');
for (let it = 0; it < 10; it++) {
  const f = run(x), hs = VARS.map((n) => (n[0] === 'G' ? 0.02 : 1)), J = [[], [], []];
  hs.forEach((h, j) => { const y = x.slice(); y[j] += h; const g = run(y); for (let i = 0; i < 3; i++) J[i][j] = (g[i] - f[i]) / h; });
  console.log(it, x.map((v) => v.toFixed(4)).join(' '), 'miss', f.join(' ')); if (Math.hypot(...f) < 0.01) break;
  const d = solve(J, f.map((v) => -v)); x = x.map((v, i) => Math.min(hi[i], Math.max(lo[i], v + d[i])));
}
