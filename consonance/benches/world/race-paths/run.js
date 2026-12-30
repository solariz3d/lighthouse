'use strict';
/* race-paths: TWO DRIVERS ON ONE ROAD: did each change the other's way? Reads run folders of the driver's harness, draws one picture (sheet.js) and says in numbers how far apart lone laps, races and
 * their repeats are (compare.js). No game, no browser. */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');
const R = require('./read.js');
const Q = require('./compare.js');
const { draw, HUE } = require('./sheet.js');
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '-');

/** "alone a=folder#1; race 2=folder#1,2; race 3 start 2=folder#1,2": the same name again is a repeat; # which cars of the record, the drivers a, b, c in order */
function runsOf(textIn) {
  const out = []; for (const part of String(textIn).split(';').map((s) => s.trim()).filter(Boolean)) { const m = /^(?:alone\s+([a-z])|race\s+(\S+?)(?:\s+start\s+(\S+))?)\s*=\s*(.+?)(?:#([\d,\s]+))?$/i.exec(part); if (!m) throw T.refuse(`runs: "${part}" does not read: alone a=<folder>#1, or race 3 start 2=<folder>#1,2`);
    out.push({ alone: m[1] && m[1].toLowerCase(), race: m[2], start: m[3] || '1', folder: path.resolve(m[4].trim()), cars: (m[5] || (m[1] ? '1' : '1,2')).split(',').map(Number) }); }
  if (!out.length) throw T.refuse('runs names no run'); return out;
}

async function run({ inputs, out, log }) {
  const L = R.line(inputs.line, inputs.up, inputs.road), runs = runsOf(inputs.runs), lines = [], say = (l = '') => { lines.push(l); log(l); }, many = Math.max(1, ...runs.map((r) => (r.alone ? r.alone.charCodeAt(0) - 96 : r.cars.length)));
  const cars = Array.from({ length: many }, (_, i) => ({ name: String.fromCharCode(97 + i), hue: many <= HUE.length ? HUE[i].name : `car ${String.fromCharCode(97 + i)}`, alone: [], two: new Map(), three: new Map() })), races = [];
  for (const r of runs) { const got = r.cars.map((c) => R.record(r.folder, c, L)); if (r.alone) { cars[r.alone.charCodeAt(0) - 97].alone.push(got[0]); continue; }
    r.got = got; races.push(r); const slot = r.race === '2' ? 'two' : r.race === '3' ? 'three' : null; if (slot) got.forEach((g, i) => { const m = cars[i][slot]; if (!m.has(r.start)) m.set(r.start, []); m.get(r.start).push(g); }); }
  const nameOf = (r) => `race ${r.race}, start ${r.start}`, km = (row) => (((row % L.n) + L.n) % L.n / 1000).toFixed(1);
  const lapsOf = (g) => [...g.laps].filter(([l, x]) => l >= 1 && x.whole).map(([l, x]) => `${l}: ${(x.to - x.from).toFixed(1)} s${x.clean ? '' : ' (left the road)'}`).join(', ') || 'no whole lap';
  say(`race-paths: ${path.basename(inputs.line)}, ${L.n} m; a car's place is measured from this line, + to the left`); say();
  for (const c of cars) c.alone.forEach((g, i) => { say(`${c.name} (${c.hue}) alone, run ${i + 1}: ${lapsOf(g)}${g.left.length ? `; ${g.left.map((x) => `${x.why} at ${km(x.row)} km, lap ${x.lap}`).slice(0, 4).join(', ')}` : ''}`); });
  // 1. what happened in each race
  for (const r of races) { say(); say(`${nameOf(r)} (${path.basename(r.folder)})`); r.got.forEach((g, i) => say(`  ${cars[i].name} (${cars[i].hue}): ${lapsOf(g)}${g.left.length ? `; LEFT: ${g.left.map((x) => `${x.why} at ${km(x.row)} km, lap ${x.lap}`).slice(0, 5).join(', ')}` : ''}`));
    r.meets = []; for (let i = 0; i < r.got.length; i++) for (let j = i + 1; j < r.got.length; j++) for (const m of Q.meetings(r.got[i], r.got[j], L, Number(inputs.near))) r.meets.push({ ...m, i, j }); r.meets.sort((a, b) => a.t - b.t); r.log = r.cars.map((c, i) => R.changes(r.folder, c, r.got[i].track));
    let met = 0; for (const m of r.meets) { if (m.least > 25 && !m.passes.length) continue; met++; say(`  ${r.got.length > 2 ? cars[m.i].name + " and " + cars[m.j].name + " " : ""}met at ${km(m.a.row)} km, lap ${m.a.lap}: ${f(m.least, 1)} m apart at the nearest, ${Math.round(m.beside)} m beside each other${m.passes.map((p) => `; ${cars[[m.i, m.j][p.who]].name} came by on the ${p.side} at ${km(p.row)} km`).join('')}${m.touches ? `; TOUCHED ${m.touches} times` : ''}`); }
    if (!met && r.got.length > 1) say('  they never met (nearer than 25 m)'); r.got.forEach((g, i) => { if (g.walls) say(`  ${cars[i].name} touched something (a wall, a kerb or a car) ${g.walls} times`); }); }
  // 2. how far apart, and the one line at the end
  const v = Q.verdict(cars); say(); say('How far apart the paths lie, metres across the road; "over 1 m" is metres of road a lap'); say(`  ${'driver'.padEnd(12)}${'what is compared'.padEnd(34)}${'mean'.padStart(7)}${'95 of 100 under'.padStart(17)}${'over 1 m'.padStart(10)}`);
  for (const r of v.rows) say(`  ${`${r.car} (${cars.find((c) => c.name === r.car).hue})`.padEnd(12)}${r.what.padEnd(34)}${r.q ? f(r.q.mean).padStart(7) + f(r.q.p95).padStart(17) + String(Math.round(r.q.wide)).padStart(10) : '   no two clean laps to compare'}`);
  const told = races.some((r) => r.race === '2' || r.race === '3'), word = { HOLDS: 'THE THIRD LINE HOLDS', FAILS: 'THE THIRD LINE FAILS: race 3 comes out as race 2', 'CANNOT TELL': 'CANNOT TELL YET' }[v.word]; if (told || !races.length) { say(); say(`${word}: ${v.why.join('. ')}.`); }
  // 3. the picture: one lap of one race
  const pick = inputs.show ? races.find((r) => `${r.race}/${r.start}` === inputs.show || r.race === inputs.show) : races.find((r) => r.race === '3') || races[0]; if (inputs.show && !pick) throw T.refuse(`show: no race "${inputs.show}" among the runs`);
  if (pick) { if (pick.got.length > 2) say(`the picture's enlarged places show the pair that met most of ${pick.got.length}`); const two = [0, 1], pair = pick.got.length > 2 ? Object.entries(pick.meets.reduce((m, x) => { const k = `${x.i},${x.j}`; m[k] = (m[k] || 0) + (x.least < 25 && x.a.lap > 0 ? 1 : 0); return m; }, {})).sort((a, b) => b[1] - a[1])[0] : null, [ia, ib] = pair ? pair[0].split(',').map(Number) : two;
    const mine = pick.meets.filter((m) => m.i === ia && m.j === ib && m.least < 25), byLap = new Map(); for (const m of mine) byLap.set(m.a.lap, (byLap.get(m.a.lap) || 0) + 1 + m.passes.length + (m.least < 8 ? 1 : 0)); const whole = [...pick.got[ia].laps].filter(([l, g]) => l >= 1 && g.bins.size > 200).map(([l]) => l);
    const lap = inputs.lap ? Number(inputs.lap) : [...byLap].filter(([l]) => l >= 1).sort((a, b) => b[1] - a[1])[0]?.[0] ?? whole[0] ?? 1, show = mine.filter((m) => m.a.lap === lap).sort((a, b) => b.passes.length - a.passes.length || a.least - b.least).slice(0, 6).sort((a, b) => a.t - b.t);
    const both = [ia, ib].filter((i) => i < pick.got.length), asked = races.some((r) => r.race === '2' || r.race === '3'), people = both.map((i) => ({ ...pick.got[i], slot: many <= HUE.length ? i : i === ia ? 0 : 1 })).map((c) => ({ ...c, hue: HUE[c.slot].name })), meets = show.map((m) => { const p = m.passes[0], why = [ia, ib].map((i, q) => { const l = pick.log[i].filter((x) => x.t >= m.from - 1 && x.t <= m.to + 1 && x.why); return l.length ? `${people[q].hue}: ${l[l.length - 1].why}` : ''; }).filter(Boolean).join(', ');
      return { ...m, head: `${km(m.a.row)} km: ${p ? `${people[p.who].hue} comes by on the ${p.side}` : m.beside > 20 ? 'beside each other' : `${people[m.a.u + m.a.base * L.n > m.b.u + m.b.base * L.n ? 0 : 1].hue} stays ahead`}`, tell: `${f(m.least, 1)} m apart at the nearest${m.touches ? ', they touch' : ''}${why ? `. ${why}` : ''}` }; });
    const own = both.map((i) => Q.ownWay(cars[i].alone)); if (own.some((o) => !o.size)) say('no clean lone laps for one driver: its dashed way and its strip are missing');
    const noise = v.rows.filter((r) => r.what === 'alone and alone again' && r.q).map((r) => r.q.mean), swing = noise.length ? `Two lone runs of the same driver differ by ${Math.max(1, Math.round(100 * Math.max(...noise)))} cm on average${people.length > 1 ? ': only what is clearly more was done by the other car' : ''}.` : 'One lone run each: how much a driver differs from itself is not known here.';
    const third = v.rows.filter((r) => r.what === 'RACE 3 AND RACE 2' && r.q).map((r) => { const l = v.rows.filter((x) => x.car === r.car && x.kind === 'noise' && x.q).map((x) => x.q.mean); return `${cars.find((c) => c.name === r.car).hue} ${f(r.q.mean, 1)} m${l.length ? ` (the same race run again: at most ${f(Math.max(...l), 1)} m)` : ''}`; }), short = third.length ? `Between seeing the other car alone and both seeing each other, the path moved: ${third.join(', ')}.` : 'It takes race 2 and race 3, each run twice, to say whether the two made a new line together.';
    const png = path.join(out, 'race-paths.png'); draw({ L, cars: people, lap, meets, own, title: inputs.title || `Two cars race on ${inputs.track || 'one road'}: where each drove, and where it drives alone`, sub: `${inputs.what || nameOf(pick)}, lap ${lap}. The road from above, true to scale${show.length ? '; numbered: where they met' : ''}${mine.filter((m) => m.a.lap === lap).length > show.length ? ` (the ${show.length} nearest)` : ''}`, swing, end: asked ? [`${word}.`, short] : null }, png); say(`picture: ${png}`); }
  fs.writeFileSync(path.join(out, 'race-paths.txt'), lines.join('\n') + '\n'); return 0;
}
module.exports = { run, runsOf, leftIn: () => [] };
