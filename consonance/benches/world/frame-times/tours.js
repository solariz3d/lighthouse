'use strict';
/* tours.js: every run of tour.js in one folder as one table, before beside after. Runs are named <group><number>-<A or B>, as day1-A: A is before, B after.
 * For each group and place: every reading of both sides, the gain (before less after: more is quicker), and the spread, how far one side moved between its own
 * readings. A gain inside the spread is no gain. A place only one side has is said with its readings alone.
 *   node tours.js <folder> [group,group] */
const fs = require('fs'), path = require('path');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), span = (a) => Math.max(...a) - Math.min(...a), COLS = ['median', 'mean', 'p95', 'low1', 'low01', 'longest', 'scriptOwn', 'card'];
/** runs: [{ group, side: 'A' or 'B', r: what tour.js wrote }] -> the lines */
function table(runs) {
  const out = [];
  for (const g of [...new Set(runs.map((x) => x.group))]) {
    const of = runs.filter((x) => x.group === g), side = (w, get) => of.filter((x) => x.side === w).map((x) => get(x.r)), two = (get) => `${side('A', get).join(' ') || 'none'} -> ${side('B', get).join(' ') || 'none'}`;
    out.push('', `== ${g}: ${of[0].r.window}, ${of[0].r.clock}, slowed ${of[0].r.slow}; ${of.map((x) => x.name).join(' ')}`);
    for (const id of [...new Set(of.flatMap((x) => x.r.spells.map((s) => s.id)))]) {
      const [a, b] = ['A', 'B'].map((w) => of.filter((x) => x.side === w).flatMap((x) => x.r.spells.filter((s) => s.id === id && s.frames))), both = a.length && b.length, any = [...a, ...b]; if (!any.length) { out.push(`${id}: no frames`); continue; }
      out.push(id + (both ? '' : a.length ? ' (before only)' : ' (after only)'));
      for (const k of COLS) { const p = a.map((q) => q[k]), n = b.map((q) => q[k]); out.push(both ? `   ${k} ${p.map(f2).join(' ')} -> ${n.map(f2).join(' ')} (gain ${f2(mean(p) - mean(n))}, spread ${f2(Math.max(span(p), span(n)))})` : `   ${k} ${[...p, ...n].map(f2).join(' ')}`); }
      const say = (q) => `${q.draws} / ${(q.tris / 1e6).toFixed(2)} M`; out.push(`   draws / triangles ${a.map(say).join(', ') || '-'} -> ${b.map(say).join(', ') || '-'}; card load ${any.map((q) => (q.gpu ? q.gpu.load : '-')).join(' ')}; limit ${a[0] ? a[0].limit : '-'} -> ${b[0] ? b[0].limit : '-'}${any.some((q) => q.settled === false) ? '; NOT SETTLED in one' : ''}`);
    }
    for (const w of ['open', 'end']) for (const [n, get] of [['page', (m) => m.page.privateMB], ['drawing process', (m) => m.drawing.privateMB], ['card held', (m) => m.drawing.cardMB]]) out.push(`memory ${w}, ${n}, MB: ${two((r) => get(r.memory[w]))}`);
    const op = (k) => two((r) => (r.opening ? r.opening[k] : '-')); if (of.some((x) => x.r.opening)) out.push(`the opening: shown, s ${op('shown')}; every place standing, s ${op('settled')}; longest frame ${op('longest')}; frames over 25 ms ${op('over25')}, over 50 ms ${op('over50')}`);
    out.push(`open, s: ${two((r) => (r.opened / 1000).toFixed(1))}; faults ${of.map((x) => x.r.errors.length).join(' ')}`);
  }
  return out;
}
function read(dir, groups = null) {
  const runs = fs.readdirSync(dir).map((f) => f.match(/^(([a-z]+)\d+-([AB]))\.json$/)).filter((m) => m && (!groups || groups.includes(m[2]))).map((m) => ({ name: m[1], group: m[2], side: m[3], r: JSON.parse(fs.readFileSync(path.join(dir, m[0]), 'utf8')) }));
  if (!runs.length) throw new Error('no run named like day1-A.json in ' + dir); return runs;
}
module.exports = { table, read };
if (require.main === module) { const [dir, g] = process.argv.slice(2); if (!dir) { console.error('node tours.js <folder> [group,group]'); process.exit(2); } console.log(table(read(dir, g ? g.split(',') : null)).join('\n')); }
