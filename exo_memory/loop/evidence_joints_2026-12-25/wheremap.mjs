import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const { ROADS } = await import(pathToFileURL('C:/consonance-scratch/r-l405-land/app/home/world/outside/network.js').href); const J = JSON.parse(fs.readFileSync('C:/consonance-scratch/lib-l406/where.json'));
const all = [...ROADS].filter((r) => r.p.length > 1), xs = all.flatMap((r) => r.p.map((p) => -p[0])), ys = all.flatMap((r) => r.p.map((p) => -p[1])), x0 = Math.min(...xs) - 500, x1 = Math.max(...xs) + 500, y0 = Math.min(...ys) - 400, y1 = Math.max(...ys) + 400;
const line = (r) => { let d = '', px = 1e9, py = 1e9; r.p.forEach((p, i) => { const x = Math.round(-p[0]), y = Math.round(-p[1]); if (i && i < r.p.length - 1 && Math.hypot(x - px, y - py) < 25) return; d += (d ? 'L' : 'M') + x + ' ' + y; px = x; py = y; }); return d + (r.closed ? 'Z' : ''); };
const hard = [['over the river', 'the mountain road'], ['lookout, the way back', 'the mountain road'], ['the spur road', 'up to the corner'], ['the rim loop, north', 'the west rim']];
let s = `<svg class="wm" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" role="img" aria-label="All the roads from above, north up, with a dot on each junction">`;
for (const r of all) s += `<path d="${line(r)}" class="${r.name === 'the rim loop, north' ? 'lr' : 'rd'}"/>`;
const dots = J.filter((o) => !/the round$/.test(o.on)); let n = 0; for (const o of dots) { const h = hard.some(([a, b]) => o.road === a && o.on === b); if (!h) s += `<circle cx="${-o.at[0]}" cy="${-o.at[1]}" r="62" class="ok"/>`; else n++; }
for (const o of dots) if (hard.some(([a, b]) => o.road === a && o.on === b)) s += `<circle cx="${-o.at[0]}" cy="${-o.at[1]}" r="150" class="no"/>`;
const T = (x, z, t, a = 'middle') => `<text x="${-x}" y="${-z}" text-anchor="${a}">${t}</text>`;
s += T(-300, 250, 'hub') + T(-2350, -1180, 'mountain road', 'start') + T(5150, -1000, 'west rim', 'start') + T(-3950, 2600, 'spur road', 'start') + '</svg>';
fs.writeFileSync('page/wheremap.svg.txt', s); console.log(s.length, n, dots.length);
