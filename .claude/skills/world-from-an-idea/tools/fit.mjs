// node fit.mjs <plan> <out plan>: where two corners overlap, take both radii down a little until the line lays
// From the librarian's map tools of 2026-12-24 (rough, made for one world). It reads only: nothing in the builder is changed; it writes only the output file named on its command line.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const ROOT = process.env.T180_BUILDER; if (!ROOT || !process.argv[3]) { console.error("usage: T180_BUILDER=<builder> node fit.mjs <plan.json> <out plan.json>"); process.exit(1); }
const RL = await import(pathToFileURL(ROOT + '/app/home/world/outside/roadline.js').href);
const p = JSON.parse(fs.readFileSync(process.argv[2])), was = p.corners.map((c) => c[2]);
for (let n = 0; n < 400; n++) { try { RL.layRoad({ corners: p.corners.map((c) => c.slice(0, 3)), heights: [[0, 0], ['end', 0]], step: 4 }); break; } catch (e) { const m = /corner (\d+)/.exec(e.message); if (!m) throw e; const i = +m[1]; for (const k of [i - 1, i]) if (p.corners[k]?.[2]) p.corners[k][2] = Math.round(p.corners[k][2] * 0.96 * 10) / 10; if (n === 399) throw e; } }
p.corners.forEach((c, i) => { if (c[2] !== was[i]) console.log('corner', i, was[i], '->', c[2]); }); fs.writeFileSync(process.argv[3], JSON.stringify(p));
