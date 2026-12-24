// the long frames of a lap run: when they come, how far apart, and what the frame's own fields say
const j = require(process.argv[2]), F = j.frameFields, fr = j.raw.frames;
console.log('fields:', F.join(','), '| frames:', Array.isArray(fr) ? fr.length : Object.keys(fr));
const rows = Array.isArray(fr[0]) ? fr : null; if (!rows) { console.log(JSON.stringify(fr).slice(0, 400)); process.exit(0); }
const ix = Object.fromEntries(F.map((k, i) => [k, i])); console.log('first row:', rows[0].join(','));
const bar = Number(process.argv[3] || 18), t = (r) => r[ix.t ?? ix.at ?? 0];
const long = rows.filter((r) => r[ix.gap] > bar); let prev = null; const gaps = [];
for (const r of long) { const dt = prev === null ? 0 : t(r) - prev; gaps.push(dt); prev = t(r); }
console.log('long frames over', bar, 'ms:', long.length);
console.log(long.map((r, i) => `${(t(r) / 1000).toFixed(2)}s gap ${r[ix.gap].toFixed(1)} tick ${(r[ix.tick] ?? 0).toFixed(1)} render ${(r[ix.render] ?? 0).toFixed(1)} +${(gaps[i] / 1000).toFixed(2)}`).join('\n'));
