'use strict';
/* sheet.js: what a visit found, as lines to read. No game: what visit() returned and the logs in, text out. */
const { mostOf } = require('./memory.js'), { clock } = require('./page.js');
const n = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '?'), col = (v, w) => String(v).padStart(w);
const HOW = { whole: 'the tour was gone through', hang: 'IT HUNG: no picture stood within the time given, and it was closed', closed: 'THE GAME CLOSED before the tour was over', byhand: 'the game was closed by hand before the tour was over', late: 'the time of the whole visit was over, and it was closed', stopped: 'the tour took too long and was stopped', quick: 'the game ended by itself within seconds' };

/** the log's lines that say something went wrong or name the track, alike ones once, at most `most` */
function tellingLines(text, track, most = 25) {
  const seen = new Map(); for (const line of String(text).split(/\r?\n/)) { if (!/error|fail|crash|exception|cannot|can't|missing|not found|too many|out of memory|visit:/i.test(line) && !line.includes(track)) continue; const k = line.replace(/\d+/g, '#').slice(0, 90); const s = seen.get(k); if (s) s.times++; else seen.set(k, { line: line.trim().slice(0, 220), times: 1 }); }
  const all = [...seen.values()]; return [...all.slice(0, most).map((s) => s.line + (s.times > 1 ? `   (${s.times} alike)` : '')), ...(all.length > most ? [`... and ${all.length - most} more kinds, in the log`] : [])];
}
function linesOf(r, logs = {}) {
  const run = r.runs[r.runs.length - 1], out = [`${r.track}: ${(r.bytes / 1e9).toFixed(2)} GB`]; if (!run) return [...out, 'the game was not opened (open: no); everything else was gone through', ...backLines(r.back)];
  if (r.first) out.push(`opened twice; the first time: ${HOW[r.first.how]}, loading ${r.first.load === null ? 'never done' : n(r.first.load) + ' s'}`); else if (r.runs.length > 1) out.push(`${r.runs.length} openings: the first ${r.runs.length - 1} ended by themselves within seconds`); out.push(HOW[run.how] + (run.code !== undefined ? ` (it ended with ${run.code})` : ''), run.load === null ? 'loading: never done' : `loading: ${n(run.load)} s from the start to the first picture`);
  const m = mostOf(run.memory); if (m.game !== null) out.push(`the most memory: ${n(m.game)} GB for the game, ${n(m.card)} GB on the card with every other program's; the machine had ${n(m.free)} GB left`); else if (run.memory) out.push('the memory was not read: ' + run.memory.why);
  if (run.tour && run.tour.hour !== undefined) { const t = run.tour, [x, y, z] = t.light || [], off = Math.abs(((t.hour - r.hour + 36) % 24) - 12); out.push(`the hour in the game: ${clock(t.hour)}, day ${t.day} of the year${t.moved !== undefined ? ', moved there by the app' : ''}; its light comes from ${n(x, 2)}, ${n(y, 2)}, ${n(z, 2)}`); if (off > 0.25) out.push(`THE HOUR IS NOT THE ONE ASKED FOR (${clock(r.hour)}): its pictures show another light`); }
  const stops = run.tour?.stops || [], back = stops.some((s) => s.front === false);
  if (stops.length) { out.push('', `${'stop'.padEnd(24)}  frames/s   ms: mean     95     99  worst   processor  card   picture`); for (const s of stops) { const t = s.time || {}; out.push(`${s.name.padEnd(24)}  ${col(n(1000 / t.mean, 0), 8)}  ${col(n(t.mean), 9)} ${col(n(t.p95), 6)} ${col(n(t.p99), 6)} ${col(n(t.worst), 6)}  ${col(n(s.cpu), 9)} ${col(n(s.gpu), 6)}   ${s.picture || 'none'}`); } }
  if (back) out.push('AT SOME STOPS THE GAME WAS NOT IN FRONT: its times there say little');
  for (const s of stops) { if (s.hidden === 0) out.push(`${s.name}: nothing was found to hide`); if (s.painted === 0) out.push(`${s.name}: nothing was found to paint, so its picture says nothing`); if (s.leave === false) out.push(`${s.name}: the game gave no leave to move the car, so it stood at the start`); }
  const shook = stops.filter((s) => s.tremble); if (shook.length) { out.push('', 'how the standing car trembles (mm, even movement taken off):'); for (const s of shook) out.push(`  ${s.name.padEnd(22)} ${n(s.tremble.rms, 2)}, at most ${n(s.tremble.most, 2)}; ${n(Math.hypot(s.tremble.at[0], s.tremble.at[2]) / 1000)} km from the middle, at ${n(s.tremble.kmh)} km/h`); }
  if (run.tour?.notes?.length) out.push('', 'the app says:', ...run.tour.notes.map((t) => '  ' + t)); for (const [name, text] of Object.entries(logs)) { const l = tellingLines(text, r.track); if (l.length) out.push('', name + ':', ...l.map((t) => '  ' + t)); }
  return [...out, '', ...backLines(r.back)];
}
const backLines = (b) => [...(b.strays?.length ? ['WRITTEN ELSEWHERE in the game\'s folder during the visit, and left there: ' + b.strays.join(', ')] : []), b.ok ? `PUT BACK: ${b.files} files are as they were, ${b.read} by their sums (${b.restored.length} had been changed, ${b.moved.length} new ones were moved into the visit's folder)` : 'NOT ALL IS BACK: ' + b.why.join('; ')];
module.exports = { linesOf, tellingLines };
