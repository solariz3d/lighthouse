// per camera and car in the picture: share of lines that get through the spiral and slab, and with the columns too
const fs = require('fs'), path = require('path'), root = 'C:/consonance-scratch/e-d801-dishes/app/test/'; const src = fs.readFileSync(root + 'hub-hidden.test.js', 'utf8').split("\ntest('")[0].replace(/import\(`\.\.\/home/, 'import(`file:///C:/consonance-scratch/e-d801-dishes/app/home').replace("require('node:test')", 'null');
const { load, build, roll, spot, CAR } = new Function('require', src + ';return { load, build, roll, spot, CAR }')(require);
(async () => { const L = await load(), N = 14, H = build(L, N), r = roll(3), tan = Math.tan(35 / 2 * Math.PI / 180);
  const cols = H.S.columns, col = (o, p) => cols.some((c) => { const dx = p[0] - o[0], dz = p[2] - o[2], q = ((c.x - o[0]) * dx + (c.z - o[2]) * dz) / (dx * dx + dz * dz); return q > 0 && q < 1 && Math.hypot(o[0] + dx * q - c.x, o[2] + dz * q - c.z) < 0.4; });
  H.eyes.forEach((e, k) => { const f = Math.atan2(H.cars[k].z - e[2], H.cars[k].x - e[0]); const out = [];
    H.cars.forEach((c, i) => { const a = Math.atan2(c.z - e[2], c.x - e[0]) - f, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI; let through = 0, both = 0, worst = null; const n = 500; for (let j = 0; j < n; j++) { const p = spot(r, c); if (!H.stops(e, p)) { through++; worst = p; if (!col(e, p)) both++; } }
      const D = Math.hypot(c.x - e[0], c.z - e[2]); if (off < 45) out.push(`${i}:${D.toFixed(0)}m/${off.toFixed(0)}° ${(100 * through / n).toFixed(0)}%${both !== through ? '(' + (100 * both / n).toFixed(0) + ')' : ''}${H.hidden(e, c, CAR) ? '*' + (through ? JSON.stringify(worst.map((x) => +x.toFixed(2))) : '') : ''}`); });
    console.log(k, out.join('  ')); }); })();
