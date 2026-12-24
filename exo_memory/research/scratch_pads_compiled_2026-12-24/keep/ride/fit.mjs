// node fit.mjs <plan> <out plan>: where two corners overlap, take both radii down a little until the line lays
import fs from 'node:fs'; const RL = await import('file:///C:/consonance-scratch/p-l405-valley/app/home/world/outside/roadline.js');
const p = JSON.parse(fs.readFileSync(process.argv[2])), was = p.corners.map((c) => c[2]);
for (let n = 0; n < 400; n++) { try { RL.layRoad({ corners: p.corners.map((c) => c.slice(0, 3)), heights: [[0, 0], ['end', 0]], step: 4 }); break; } catch (e) { const m = /corner (\d+)/.exec(e.message); if (!m) throw e; const i = +m[1]; for (const k of [i - 1, i]) if (p.corners[k]?.[2]) p.corners[k][2] = Math.round(p.corners[k][2] * 0.96 * 10) / 10; if (n === 399) throw e; } }
p.corners.forEach((c, i) => { if (c[2] !== was[i]) console.log('corner', i, was[i], '->', c[2]); }); fs.writeFileSync(process.argv[3], JSON.stringify(p));
