'use strict';
// clutchpeek.js (scratch): per record, car 1 frames, frames with the game's clutch < 0.95 (pressed), and of those on the line (p209 = 1)
// with four tyres loaded and >= 20 km/h. Numbers only.
const { readRec } = require('./recread');
for (const d of process.argv.slice(2)) {
  let F;
  try { F = readRec(d, process.env.CAR || '1', ['t', 'kmh', 'clutch', 'p209', 'st0', 'st1', 'st2', 'st3', 'p205']); } catch (e) { console.log(d.split(/[\\/]/).slice(-2, -1)[0], 'ERR', e.message.slice(0, 40)); continue; }
  const pr = F.filter((q) => q.clutch < 0.95);
  const pg = pr.filter((q) => q.p209 === 1 && q.kmh >= 20 && [0, 1, 2, 3].every((k) => q['st' + k] > 0.012));
  const rows = pg.map((q) => q.p205).sort((a, b) => a - b);
  console.log(d.split(/[\\/]/).slice(-2, -1)[0], F.length, pr.length, pg.length, rows.length ? `rows ${rows[0]}-${rows[rows.length - 1]}` : '');
}
