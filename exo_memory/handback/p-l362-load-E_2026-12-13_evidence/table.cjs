// the before/after table from the trace JSONs (kept in scratch: they carry car folder names). Usage: node table.cjs <dir of before-*.json and after-*.json>
const fs = require('fs'), path = require('path'), dir = process.argv[2]; if (!dir) { console.error('usage: node table.cjs <dir>'); process.exit(2); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const rows = {};
for (const f of fs.readdirSync(dir).filter((f) => /^(before|after)-(pick|open)(60-\d|U)\.json$/.test(f)).sort()) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), s = j.summary, [, side, kind, run] = f.match(/^(before|after)-(pick|open)(60-\d|U)/);
  const ph = kind === 'pick' ? s.reflect : s.open2 || s.open; const ai = (s.reflect && kind === 'pick' ? s.reflect : ph || {}).afterIntro || {};
  const it = s.items || {}; console.log([side, kind, run, 'lift', it.introLiftS, 'cars last', it.cars && it.cars.at(-1)[0], 'envs last', it.envs && it.envs.at(-1)[0], 'compiled last', it.compiled && it.compiled.at(-1)[0], 'after-lift frames', ai.frames, '>25ms', ai.over25, '>50ms', ai.over50, 'errors', s.errors].join(' '));
  if (run.startsWith('60')) (rows[side + ' ' + kind] ||= []).push(it.introLiftS);
}
for (const [k, v] of Object.entries(rows)) console.log('MEDIAN', k, med(v), 'of', v.length, JSON.stringify(v));
