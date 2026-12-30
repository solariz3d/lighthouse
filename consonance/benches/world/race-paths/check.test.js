'use strict';
// Made-up runs on a made-up ring: every path is known, so what the bench says of it can be wrong.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { run, runsOf } = require('./run.js');
const N = 2000, RAD = N / (2 * Math.PI), COLS = 't,car,x,y,z,kmh,ground,p209';
// up is +y and the ring is driven from +x toward +z, so left is outward
const place = (s, off) => { const a = s / RAD; return [(RAD + off) * Math.cos(a), 0, (RAD + off) * Math.sin(a)]; };

function bed(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'race-paths-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'line.csv'), 's_m,x,y,z,speed_kmh,floor_kmh,ceiling_kmh,air,holds\n' + Array.from({ length: N }, (_, k) => `${k},${place(k, 0).join(',')},300,0,500,0,1`).join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'up.csv'), `rows ${N}\n` + Array.from({ length: N }, (_, k) => `${k + 1},0,1,0`).join('\n') + '\n');
  /** cars: [{ at: metres of road at the start, v: m/s, off(lap, m) }]; two and a half laps */
  const drive = (name, cars) => { const rec = path.join(dir, name, 'rec'); fs.mkdirSync(rec, { recursive: true }); const l = [`H\tcols_S\t${COLS}`]; for (let k = 0; k < 900; k++) cars.forEach((c, i) => { const s = c.at + c.v * k / 10; if (s > 2.5 * N) return; const p = place(s, c.off(Math.floor(s / N) + 1, s % N)); l.push(['S', (k / 10).toFixed(3), i + 1, ...p.map((x) => x.toFixed(4)), c.v * 3.6, 1, 1].join('\t')); }); fs.writeFileSync(path.join(rec, 'rec_0000.tsv'), l.join('\n') + '\n'); return path.join(dir, name); };
  const go = async (runs, more = {}) => { const said = [], out = path.join(dir, 'out'); fs.mkdirSync(out, { recursive: true }); const code = await run({ inputs: { line: path.join(dir, 'line.csv'), up: path.join(dir, 'up.csv'), road: '', runs, show: '', lap: '', near: '40', track: '', title: '', what: '', ...more }, out, log: (x) => said.push(x) }); return { code, text: said.join('\n'), out }; };
  return { dir, drive, go };
}
const flat = () => 0, bump = (a, b, h) => (lap, m) => (m > a && m < b ? h * Math.sin(Math.PI * (m - a) / (b - a)) ** 2 : 0);
/** the whole evening: how each path is moved in race 2, in race 3, and in race 3 from the other start; every second run lies 2 cm beside the first */
function evening(b, two, three, start2, again = three) {
  const lone = (k) => [{ at: 10, v: 60, off: () => 0.02 * k }], race = (f, k) => [{ at: 10, v: 60, off: (l, m) => f[0](l, m) + 0.02 * k }, { at: 40, v: 59, off: (l, m) => f[1](l, m) + 0.02 * k }], names = [];
  for (const d of ['a', 'b']) for (const k of [0, 1]) names.push(`alone ${d}=${b.drive(`${d}${k}`, lone(k))}#1`);
  [['race 2', [two, two]], ['race 3', [three, again]], ['race 3 start 2', [start2, start2]]].forEach(([n, f], q) => { for (const k of [0, 1]) names.push(`${n}=${b.drive(`r${q}${k}`, race(f[k], k))}#1,2`); }); return names.join('; ');
}

test('both paths move only when both see, and another start moves them elsewhere: it holds', async (t) => { const b = bed(t), r = await b.go(evening(b, [bump(500, 900, 3), flat], [bump(500, 1200, 5), bump(500, 1200, -4)], [bump(1300, 1800, 5), bump(1300, 1800, -4)])); assert.match(r.text, /THE THIRD LINE HOLDS/); assert.ok(fs.statSync(path.join(r.out, 'race-paths.png')).size > 20000); });
test('race 3 drives what race 2 drove: it fails', async (t) => { const b = bed(t), two = [bump(500, 900, 3), bump(500, 900, -2)], r = await b.go(evening(b, two, two, [bump(1300, 1800, 5), flat])); assert.match(r.text, /THE THIRD LINE FAILS/); });
test('a race 3 that differs from its own repeat as much as from race 2 cannot tell', async (t) => { const b = bed(t), three = [bump(500, 1200, 5), bump(500, 1200, -4)], wild = [bump(1300, 1900, 6), bump(1300, 1900, -6)], r = await b.go(evening(b, [flat, flat], three, wild, wild)); assert.match(r.text, /CANNOT TELL YET/); });
test('without a repeat it says what is missing instead of guessing', async (t) => { const b = bed(t), r = await b.go(`alone a=${b.drive('x', [{ at: 10, v: 60, off: flat }])}#1; race 3=${b.drive('y', [{ at: 10, v: 60, off: flat }, { at: 40, v: 59, off: flat }])}#1,2`); assert.match(r.text, /CANNOT TELL YET: a: nothing to read for race 2 and its repeat/); });
test('two-of-ten: who came by, on which side and where', async (t) => { const b = bed(t), r = await b.go(`race one=${b.drive('p', [{ at: 10, v: 60, off: () => 3 }, { at: 60, v: 58, off: flat }])}#1,2`); assert.match(r.text, /a came by on the left at 1\.\d km/); assert.doesNotMatch(r.text, /b came by/); });
test('each-side: a lap in which a car left the road is told and not compared', async (t) => { const b = bed(t), gone = (l, m) => (l === 2 && m > 900 && m < 1000 ? 22 : 0), r = await b.go(`alone a=${b.drive('q1', [{ at: 10, v: 60, off: gone }])}#1; alone a=${b.drive('q2', [{ at: 10, v: 60, off: flat }])}#1`); assert.match(r.text, /left the road at (0\.9|1\.0) km, lap 2/); assert.match(r.text, /alone and alone again +0\.00/); });
test('a run that does not read is refused by name', async (t) => { const b = bed(t); assert.throws(() => runsOf('two=x'), /does not read/); assert.throws(() => runsOf(' ; '), /names no run/); await assert.rejects(b.go(`alone a=${path.join(b.dir, 'none')}`), /holds no record/); const x = b.drive('z', [{ at: 10, v: 60, off: flat }]); await assert.rejects(b.go(`alone a=${x}#4`), /has no car 4/); });

// Passes: cars whose speed goes by the place on the road. One bend a lap, at 1000 m.
const dip = (m, deep = 40) => 80 - deep * Math.exp(-(((m - 1000) / 180) ** 2));
function drift(b, name, cars) {
  const rec = path.join(b.dir, name, 'rec'); fs.mkdirSync(rec, { recursive: true }); const l = [`H\tcols_S\t${COLS}`], s = cars.map((c) => c.at);
  for (let k = 0; k < 2400; k++) cars.forEach((c, i) => { const u = s[i], lap = Math.floor(u / N) + 1, m = u % N; if (u > 3.6 * N) return; const v = c.v(lap, m), p = place(u, c.off(lap, m)); l.push(['S', (k / 20).toFixed(3), i + 1, ...p.map((x) => x.toFixed(4)), (v * 3.6).toFixed(3), 1, 1].join('\t')); s[i] += v / 20; });
  fs.writeFileSync(path.join(rec, 'rec_0000.tsv'), l.join('\n') + '\n'); return path.join(b.dir, name);
}
const lane = (h) => (lap, m) => (lap === 2 && m > 600 && m < 1700 ? h * Math.min(1, (m - 600) / 80, (1700 - m) / 80) : 0);
const passesOf = (b, lone, race) => b.go(`alone a=${drift(b, 'la', [{ at: 10, off: flat, v: lone[0] }])}#1; alone b=${drift(b, 'lb', [{ at: 10, off: flat, v: lone[1] }])}#1; race one=${drift(b, 'r', race)}#1,2`, { passes: 'yes' });

test('passes: equal drivers, one is quicker through the bend on another line: by line', async (t) => { const b = bed(t), same = (l, m) => dip(m), r = await passesOf(b, [same, same], [{ at: 10, off: lane(6), v: (l, m) => dip(m, l === 2 && m > 700 && m < 1500 ? 28 : 40) }, { at: 40, off: flat, v: same }]); assert.match(r.text, /1\. BY LINE: blue by orange/); assert.match(r.text, /are level but for what each brought/); assert.ok(fs.statSync(path.join(r.out, 'passes.png')).size > 20000); });
test('passes: a driver that is quicker everywhere and only moves over: by a step aside', async (t) => { const b = bed(t), fast = (l, m) => dip(m) * 1.02, slow = (l, m) => dip(m), r = await passesOf(b, [fast, slow], [{ at: 10, off: lane(6), v: fast }, { at: 70, off: flat, v: slow }]); assert.match(r.text, /1\. A STEP ASIDE: blue by orange/); assert.doesNotMatch(r.text, /BY LINE/); });
test('passes: the other slows down where it does not when alone: given', async (t) => { const b = bed(t), same = (l, m) => dip(m), r = await passesOf(b, [same, same], [{ at: 10, off: lane(4), v: same }, { at: 40, off: flat, v: (l, m) => dip(m) * (l === 2 && m > 1100 && m < 1500 ? 0.8 : 1) }]); assert.match(r.text, /1\. GIVEN: blue by orange/); });
