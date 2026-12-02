// plot.js <out.svg>: pane C, L279 replay read. The run's road bank (the section's chord roll, reader.js bank.json, every 5th frame) against the distance driven from
// the grid, with each apron moment (table.js's rows, the same merge) as a band: grey on an unbanked road, orange on the high side, blue on the low side, numbered.
// A plain SVG written as text (no browser, no renderer).
'use strict';
const fs = require('fs'), B = require('./bank.json'), F = require('./frames.json');
const rows = [[1, 'level', 271, 302], [2, 'high', 303, 368], [3, 'high', 381, 414], [4, 'high', 439, 462], [5, 'low', 538, 556], [6, 'low', 630, 657], [7, 'low', 870, 893], [8, 'low', 1398, 1405], [9, 'low', 1406, 1409]];
const Wd = 1400, Ht = 620, L0 = 80, R0 = 30, T0 = 70, B0 = 70, X1 = 5300, Y0 = -10, Y1 = 180;
const x = (d) => L0 + (d / X1) * (Wd - L0 - R0), y = (r) => T0 + ((Y1 - r) / (Y1 - Y0)) * (Ht - T0 - B0);
const col = { level: '#9aa3ad', high: '#f5a623', low: '#3fb6f0' }, out = [];
out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}" font-family="monospace" font-size="13"><rect width="${Wd}" height="${Ht}" fill="#0d1520"/>`);
out.push(`<text x="${L0}" y="28" fill="#e6edf3" font-size="16">His drive on the mirrored apron (replay 07:23, ${(F[1410].t).toFixed(1)} s, ${(F[1410].dist / 1000).toFixed(2)} km): road bank against distance driven, apron moments marked</text>`);
out.push(`<text x="${L0}" y="50" fill="#8b949e">bank = the road section's chord roll from the kn5 he drove (census.js section), every 5th frame. Bands: grey unbanked, orange HIGH side, blue LOW side.</text>`);
for (let r = 0; r <= 180; r += 30) out.push(`<line x1="${L0}" x2="${Wd - R0}" y1="${y(r)}" y2="${y(r)}" stroke="#25303c"/><text x="${L0 - 8}" y="${y(r) + 4}" fill="#8b949e" text-anchor="end">${r}°</text>`);
for (let d = 0; d <= 5000; d += 500) out.push(`<line x1="${x(d)}" x2="${x(d)}" y1="${T0}" y2="${Ht - B0}" stroke="#1b2430"/><text x="${x(d)}" y="${Ht - B0 + 18}" fill="#8b949e" text-anchor="middle">${d}</text>`);
out.push(`<text x="${(L0 + Wd - R0) / 2}" y="${Ht - 22}" fill="#8b949e" text-anchor="middle">distance driven from the grid (m), from the replay's positions</text>`);
out.push(`<line x1="${x(0)}" x2="${x(5250)}" y1="${y(30)}" y2="${y(30)}" stroke="#6e3a3a" stroke-dasharray="6 4"/><text x="${x(5250)}" y="${y(30) - 5}" fill="#c9726f" text-anchor="end">30°: past it the low side lies bank + 30° below level</text>`);
out.push(`<line x1="${x(0)}" x2="${x(5250)}" y1="${y(60)}" y2="${y(60)}" stroke="#6e3a3a" stroke-dasharray="2 4"/><text x="${x(5250)}" y="${y(60) - 5}" fill="#c9726f" text-anchor="end">60°: from here to 90° the low side hangs vertical</text>`);
rows.forEach(([n, side, i0, i1], k) => { const a = x(F[i0].dist), b = Math.max(x(F[i1].dist), a + 3); out.push(`<rect x="${a}" y="${T0}" width="${b - a}" height="${Ht - T0 - B0}" fill="${col[side]}" opacity="0.35"/><text x="${(a + b) / 2}" y="${T0 + 14 + (k % 2) * 16}" fill="${col[side]}" text-anchor="middle">${n}</text>`); });
out.push(`<polyline fill="none" stroke="#e6edf3" stroke-width="1.6" points="${B.map((p) => `${x(p.dist).toFixed(1)},${y(p.roll).toFixed(1)}`).join(' ')}"/>`);
out.push(`<text x="${Wd - R0}" y="${Ht - 40}" fill="#8b949e" text-anchor="end">1 level 46-66 m · 2-4 high side 67-399 m (bank 0-10°) · 5 low 702-785 m (19-22°) · 6 low 1,167-1,322 m (33-38°) · 7 low 2,746-2,907 m (82-85°) · 8-9 low, upside down (157°), the end</text>`);
out.push('</svg>');
fs.writeFileSync(process.argv[2], out.join('\n')); console.log('written', process.argv[2], B.length, 'bank samples');
