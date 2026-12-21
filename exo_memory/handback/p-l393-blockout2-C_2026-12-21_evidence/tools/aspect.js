// the worst triangle of each drive mesh: its longest edge squared over twice its area (1 is an equilateral's 1.15; a sliver is hundreds)
const { buildDrive } = require('C:/consonance-scratch/c-l393-blockout/blender/hub/drive.js');
const fill = process.argv[2] ? JSON.parse(process.argv[2]) : undefined;
const d = buildDrive(fill ? { deckFill: fill } : {}); const out = [];
for (const m of d.scene.root.children) { const P = m.positions, I = m.indices; let worst = 0;
  for (let t = 0; t < I.length; t += 3) { const v = [0, 1, 2].map((k) => [P[3*I[t+k]], P[3*I[t+k]+1], P[3*I[t+k]+2]]); const e = [0, 1, 2].map((k) => Math.hypot(...[0, 1, 2].map((c) => v[k][c] - v[(k+1)%3][c]))); const L = Math.max(...e);
    const a = v[1].map((x, c) => x - v[0][c]), b = v[2].map((x, c) => x - v[0][c]); const area = Math.hypot(a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]) / 2; worst = Math.max(worst, L * L / (2 * area)); }
  out.push(`${m.name} ${worst.toFixed(1)} (${P.length / 3} v)`); }
console.log(JSON.stringify(fill || 'default'), '\n  ' + out.join('\n  '));
