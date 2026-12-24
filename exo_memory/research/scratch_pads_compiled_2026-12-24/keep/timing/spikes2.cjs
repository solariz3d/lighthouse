// lap 2 of a lap run: the render of each second (median, 90th, longest), and the frames whose render stands well over their neighbours'
const j = require(process.argv[2]), F = j.frameFields, ix = Object.fromEntries(F.map((k, i) => [k, i])), rows = j.raw.frames.filter((r) => r[ix.lap] === Number(process.argv[3] || 2) && r[ix.drawn]);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; }, q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const t0 = rows[0][ix.at]; const bySec = new Map(); for (const r of rows) { const s = Math.floor((r[ix.at] - t0) / 1000); if (!bySec.has(s)) bySec.set(s, []); bySec.get(s).push(r); }
console.log('s  n  render med/p90/max  gap med/max  angle');
for (const [s, l] of bySec) { const R = l.map((r) => r[ix.render]), G = l.map((r) => r[ix.gap]), a = Math.atan2(l[0][ix.z], l[0][ix.x]) * 180 / Math.PI; console.log(String(s).padStart(2), String(l.length).padStart(3), med(R).toFixed(1).padStart(5), q(R, 0.9).toFixed(1).padStart(5), Math.max(...R).toFixed(1).padStart(5), ' ', med(G).toFixed(1).padStart(5), Math.max(...G).toFixed(1).padStart(5), ' ', a.toFixed(0).padStart(4)); }
// spikes: render more than 10 ms over the median of the 20 frames round it
const sp = []; for (let i = 0; i < rows.length; i++) { const near = rows.slice(Math.max(0, i - 10), i + 11).map((r) => r[ix.render]); if (rows[i][ix.render] - med(near) > 10) sp.push(rows[i]); }
console.log('spikes (render 10 ms over its neighbours):', sp.length); let p = null;
console.log(sp.map((r) => { const d = p === null ? 0 : r[ix.at] - p; p = r[ix.at]; const c = r[8] && typeof r[8] === 'object' ? Object.entries(r[8]).filter(([, v]) => v > 0.3).map(([k, v]) => `${j.clockNames[k]} ${v.toFixed(1)}`).join(', ') : ''; return `${(r[ix.at] / 1000).toFixed(2)}s render ${r[ix.render].toFixed(1)} gap ${r[ix.gap].toFixed(1)} +${(d / 1000).toFixed(3)} ${c}`; }).join('\n'));
