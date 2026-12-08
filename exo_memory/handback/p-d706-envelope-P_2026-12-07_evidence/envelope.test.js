'use strict';
// envelope.test.js (pane P, D706): the envelope and ideal-lap module's rules, on synthetic frames only (no data of his).
// run: node --test envelope.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./envelope.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} vs ${b} (tol ${tol})`);
// a frame sequence at fixed dt from a function of time giving { x, z, y?, v (km/h) ... }
function seq(n, dt, f) { const out = []; for (let i = 0; i < n; i++) out.push({ i, tt: i * dt, y: 0, air: 0, ...f(i * dt, i) }); return out; }

test('pct: the empty set is NaN, one value is itself, and the 50th of 1..5 is 3', () => {
  assert.ok(Number.isNaN(E.pct([], 50)));
  assert.equal(E.pct([7], 99), 7);
  assert.equal(E.pct([5, 1, 4, 2, 3], 50), 3);
  assert.equal(E.pct([1, 2, 3, 4, 5], 100), 5);
  assert.equal(E.pct([1, 2, 3, 4, 5], 0), 1);
  near(E.pct([0, 10], 25), 2.5, 1e-9);
});

test('pct ignores NaN values', () => {
  assert.equal(E.pct([NaN, 4, NaN], 50), 4);
});

test('band: speeds fall in their band by the width, and a negative or NaN speed has none', () => {
  assert.equal(E.band(0, 50), 0);
  assert.equal(E.band(49.99, 50), 0);
  assert.equal(E.band(50, 50), 50);
  assert.equal(E.band(312, 50), 300);
  assert.equal(E.band(NaN, 50), null);
  assert.equal(E.band(-1, 50), null);
});

test('kinematics: a constant acceleration is recovered as the longitudinal acceleration', () => {
  const a = 12; // m/s2
  const fr = seq(200, 0.015, (t) => ({ x: 0, z: 50 * t + a * t * t / 2, v: (50 + a * t) * 3.6 }));
  E.kinematics(fr, 0.015);
  for (const q of fr.slice(20, 180)) near(q.acc, a, 0.05, 'acc');
});

test('kinematics: a circle at constant speed gives course rate v/R and lateral g v^2/(R g)', () => {
  const R = 200, v = 60, w = v / R; // rad/s
  const fr = seq(300, 0.015, (t) => ({ x: R * Math.sin(w * t), z: R * (1 - Math.cos(w * t)), v: v * 3.6 }));
  E.kinematics(fr, 0.015);
  for (const q of fr.slice(30, 270)) { near(Math.abs(q.course), w * 180 / Math.PI, 0.2, 'course'); near(Math.abs(q.latg), v * v / R / 9.81, 0.02, 'latg'); near(q.acc, 0, 0.05, 'acc'); }
});

test('kinematics: a frame near an airborne frame, or across a jump in position, has no reading', () => {
  const fr = seq(200, 0.015, (t) => ({ x: 0, z: 50 * t, v: 180 }));
  fr[100].air = 2;
  for (let i = 150; i < 200; i++) fr[i].z += 40; // a teleport between 149 and 150
  E.kinematics(fr, 0.015);
  assert.ok(Number.isNaN(fr[100].acc), 'the airborne frame');
  assert.ok(Number.isNaN(fr[95].acc) && Number.isNaN(fr[110].acc), 'frames inside the hold around it');
  assert.ok(Number.isFinite(fr[60].acc), 'a frame well away from both');
  assert.ok(Number.isNaN(fr[149].acc) && Number.isNaN(fr[150].acc), 'frames whose window spans the jump');
});

test('gearSignature: rpm per km/h per gear from grip frames only, and a gear with too few frames is left out', () => {
  const fr = [];
  for (let i = 0; i < 100; i++) fr.push({ gear: 3, v: 100 + i, rpm: 50 * (100 + i), air: 0, srMax: 0.01 });
  for (let i = 0; i < 100; i++) fr.push({ gear: 4, v: 150 + i, rpm: 40 * (150 + i), air: 0, srMax: 0.01 });
  for (let i = 0; i < 100; i++) fr.push({ gear: 4, v: 150 + i, rpm: 90 * (150 + i), air: 0, srMax: 0.5 }); // wheelspin: ignored
  for (let i = 0; i < 10; i++) fr.push({ gear: 5, v: 200, rpm: 6000, air: 0, srMax: 0 }); // too few
  const s = E.gearSignature(fr, { minN: 50 });
  near(s[3], 50, 1e-9); near(s[4], 40, 1e-9);
  assert.equal(s[5], undefined);
});

test('sameGearing: within the tolerance on every shared gear, with at least two shared gears', () => {
  assert.equal(E.sameGearing({ 3: 50, 4: 40 }, { 3: 50.5, 4: 40.3 }, 0.02), true);
  assert.equal(E.sameGearing({ 3: 50, 4: 40 }, { 3: 50, 4: 42 }, 0.02), false, 'one gear 5% off');
  assert.equal(E.sameGearing({ 3: 50 }, { 3: 50, 4: 40 }, 0.02), false, 'only one shared gear: not known to be the same');
  assert.equal(E.sameGearing({}, {}, 0.02), false);
});

test('classify: the same gearing shares a class, a different one starts a new class, and an unreadable one gets none', () => {
  const cls = E.classify([{ 3: 50, 4: 40 }, { 3: 60, 4: 48 }, { 3: 50.2, 4: 40.1 }, { 3: 50 }], 0.02);
  assert.deepEqual(cls, ['G1', 'G2', 'G1', null]);
});

function frame(o) { return { gearing: 'G1', v: 300, gear: 5, acc: 0, course: 0, latg: 0, beta: 0, gas: 1, brake: 0, ...o }; }

test('buildEnvelope: the limits of a cell are its high and low percentiles, and a thin cell is marked thin', () => {
  const fr = [];
  for (let i = 0; i <= 100; i++) fr.push(frame({ acc: i / 10, course: i, latg: -i / 20, beta: 0 }));       // acc 0..10, |course| 0..100
  for (let i = 0; i <= 100; i++) fr.push(frame({ acc: -i / 5, gas: 0, brake: 1 }));                                            // braking to -20
  for (let i = 0; i < 5; i++) fr.push(frame({ gear: 6, v: 420 }));
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  const c = env.cells.get('G1|300|5');
  assert.ok(c && !c.thin);
  near(c.accel, E.pct(fr.slice(0, 101).map((q) => q.acc), 99), 1e-9);
  near(c.brake, E.pct(fr.slice(101, 202).map((q) => q.acc), 1), 1e-9);
  near(c.course, E.pct(fr.slice(0, 202).map((q) => Math.abs(q.course)), 99), 1e-9);
  near(c.latg, E.pct(fr.slice(0, 202).map((q) => Math.abs(q.latg)), 99), 1e-9);
  assert.equal(env.cells.get('G1|400|6').thin, true);
});

test('buildEnvelope: the slide cell keeps the best acceleration at full gas for that angle band', () => {
  const fr = [];
  for (let i = 0; i < 100; i++) fr.push(frame({ beta: 25, acc: -10 + i / 10 }));            // 20-30 deg, full gas, acc -10..-0.1
  for (let i = 0; i < 100; i++) fr.push(frame({ beta: -27, acc: 30, gas: 0.5 }));           // part gas: not counted
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  const s = env.slide.get('G1|300|20');
  near(s.keep, E.pct(fr.slice(0, 100).map((q) => q.acc), 99), 1e-9);
  assert.equal(s.n, 100);
});

test('check: a frame inside every limit of its own gearing is in; each limit broken is named', () => {
  const fr = [];
  for (let i = 0; i <= 100; i++) fr.push(frame({ acc: i / 10, course: i / 2, latg: i / 50 }));
  for (let i = 0; i <= 100; i++) fr.push(frame({ acc: -i / 5, gas: 0, brake: 1 }));
  for (let i = 0; i < 100; i++) fr.push(frame({ beta: 25, acc: -5 }));
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  assert.deepEqual(E.check(frame({ acc: 1 }), env), []);
  assert.deepEqual(E.check(frame({ acc: 50 }), env), ['accel']);
  assert.deepEqual(E.check(frame({ acc: -60 }), env), ['brake']);
  assert.deepEqual(E.check(frame({ course: 99 }), env), ['course']);
  assert.deepEqual(E.check(frame({ latg: -5 }), env), ['latg']);
  assert.deepEqual(E.check(frame({ beta: 26, acc: -1 }), env), ['slide']);
  assert.deepEqual(E.check(frame({ beta: 26, acc: -6 }), env), []);
});

test('check: a frame of another gearing, or in a cell he never drove or drove too little, is unseen', () => {
  const fr = []; for (let i = 0; i < 100; i++) fr.push(frame({}));
  for (let i = 0; i < 5; i++) fr.push(frame({ gear: 6 }));
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  assert.deepEqual(E.check(frame({ gearing: 'G2' }), env), ['unseen']);
  assert.deepEqual(E.check(frame({ v: 600 }), env), ['unseen']);
  assert.deepEqual(E.check(frame({ gear: 6 }), env), ['unseen']);
  assert.deepEqual(E.check(frame({ gearing: null }), env), ['unseen']);
});

test('check: a slide at an angle he never slid at that speed is unseen', () => {
  const fr = []; for (let i = 0; i < 100; i++) fr.push(frame({}));
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  assert.deepEqual(E.check(frame({ beta: 45 }), env), ['unseen']);
});

// gates: a straight road along +z, gate rows at z = 100, 200, 300 with direction +z
const gate = (z) => ({ x: 0, y: 0, z, dx: 0, dz: 1 });

test('crossings: a forward pass through a gate is timed by interpolation', () => {
  const fr = seq(100, 0.1, (t) => ({ x: 3, z: 40 * t, v: 144 })); // 40 m/s
  const c = E.crossings(fr, gate(102), { W: 25, H: 8 });
  assert.equal(c.length, 1); near(c[0], 102 / 40, 1e-9);
});

test('crossings: a backward pass, a pass wide of the gate, and one far above it are not crossings', () => {
  const back = seq(100, 0.1, (t) => ({ x: 0, z: 400 - 40 * t, v: 144 }));
  assert.equal(E.crossings(back, gate(200), { W: 25, H: 8 }).length, 0);
  const wide = seq(100, 0.1, (t) => ({ x: 60, z: 40 * t, v: 144 }));
  assert.equal(E.crossings(wide, gate(200), { W: 25, H: 8 }).length, 0);
  const above = seq(100, 0.1, (t) => ({ x: 0, y: 30, z: 40 * t, v: 144 }));
  assert.equal(E.crossings(above, gate(200), { W: 25, H: 8 }).length, 0);
});

test('crossings: no crossing is read across a jump in position', () => {
  const fr = seq(100, 0.1, (t, i) => ({ x: 0, z: i < 50 ? 150 : 250, v: 144 }));
  assert.equal(E.crossings(fr, gate(200), { W: 25, H: 8 }).length, 0);
});

test('traverses: each pass from one gate to the next is a sector time, valid only when every frame keeps to the layout', () => {
  const fr = seq(200, 0.05, (t) => ({ x: 0, z: 20 * t, v: 72 }));
  const gates = [gate(100), gate(150), gate(180)];
  const off = (q) => (q.z > 160 && q.z < 170 ? 30 : 1); // the car is 30 m off the layout between z 160 and 170
  const T = E.traverses(fr, gates, off, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.equal(T.length, 2);
  assert.equal(T[0].k, 0); near(T[0].time, 2.5, 1e-9); assert.equal(T[0].valid, true);
  assert.equal(T[1].k, 1); near(T[1].time, 1.5, 1e-9); assert.equal(T[1].valid, false);
});

test('traverses: the last gate leads back to the first (the lap closes), on a circle', () => {
  const R = 50, w = 0.4; // 20 m/s
  const fr = seq(500, 0.05, (t) => ({ x: R * Math.sin(w * t), z: -R * Math.cos(w * t), v: 72 }));
  const g = (th) => ({ x: R * Math.sin(th), y: 0, z: -R * Math.cos(th), dx: Math.cos(th), dz: Math.sin(th) });
  const T = E.traverses(fr, [g(0.5), g(2.5)], () => 1, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  const first = T.filter((x) => x.k === 0), closing = T.filter((x) => x.k === 1);
  near(first[0].time, 2 / w, 1e-3, 'gate 1 to gate 2');
  near(closing[0].time, (2 * Math.PI - 2) / w, 1e-3, 'gate 2 back to gate 1');
  assert.ok(T.every((x) => x.valid));
  assert.equal(closing[0].carried, true, 'the closing sector is carried by the first sector of the next lap');
});

test('idealLap: the best valid time per sector, summed, with the lap it came from', () => {
  const T = [{ k: 0, time: 5, valid: true, carried: true, lap: 'A' }, { k: 0, time: 4, valid: false, carried: true, lap: 'C' }, { k: 0, time: 4.5, valid: true, carried: true, lap: 'B' },
    { k: 1, time: 7, valid: true, carried: true, lap: 'A' }, { k: 1, time: 8, valid: true, carried: true, lap: 'B' }];
  const I = E.idealLap(T, 2);
  near(I.time, 11.5, 1e-9); assert.deepEqual(I.sectors.map((s) => s.lap), ['B', 'A']);
});

test('idealLap: a sector with no valid time is a loud failure, not a gap', () => {
  assert.throws(() => E.idealLap([{ k: 0, time: 5, valid: true, carried: true, lap: 'A' }, { k: 1, time: 5, valid: false, carried: true, lap: 'A' }], 2), /sector 2/);
});

test('pct: NaN values do not count toward the length', () => {
  assert.equal(E.pct([NaN, 2, 4], 50), 3);
  assert.equal(E.pct([NaN, NaN, 3, NaN], 0), 3);
});

test('check: a slide cell with too few frames is unseen, even when the frame is inside it', () => {
  const fr = []; for (let i = 0; i < 100; i++) fr.push(frame({}));
  for (let i = 0; i < 10; i++) fr.push(frame({ beta: 25, acc: -5 }));
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  assert.equal(env.slide.get('G1|300|20').thin, true);
  assert.deepEqual(E.check(frame({ beta: 25, acc: -1 }), env), ['unseen']);
});

test('traverses: one frame far off the layout makes the sector invalid, though its 95th percentile is near', () => {
  const fr = seq(200, 0.05, (t) => ({ x: 0, z: 20 * t, v: 72 }));
  const off = (q) => (q.z > 120 && q.z < 121.5 ? 20 : 1);
  const T = E.traverses(fr, [gate(100), gate(150)], off, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.ok(T[0].p95Off <= 8, 'its p95 is within'); assert.equal(T[0].valid, false);
});

test('traverses: a sector held 10 m off the layout is invalid by its 95th percentile, though no frame passes the 12 m limit', () => {
  const fr = seq(200, 0.05, (t) => ({ x: 0, z: 20 * t, v: 72 }));
  const T = E.traverses(fr, [gate(100), gate(150)], () => 10, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.equal(T[0].valid, false);
  const ok = E.traverses(fr, [gate(100), gate(150)], () => 7, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.equal(ok[0].valid, true);
});

test('traverses: a jump in position inside a sector makes it invalid', () => {
  const fr = seq(300, 0.05, (t, i) => ({ x: 0, z: 20 * t + (i >= 130 ? 30 : 0), v: 72 })); // 30 m forward between frames 129 and 130
  const T = E.traverses(fr, [gate(100), gate(200)], () => 1, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.equal(T.length, 1); assert.equal(T[0].valid, false);
});

test('traverses: a sector is carried only when the same run goes on through the next sector validly', () => {
  const fr = seq(200, 0.05, (t) => ({ x: 0, z: 20 * t, v: 72 }));
  const gates = [gate(100), gate(150), gate(180)];
  const off = (q) => (q.z > 160 && q.z < 170 ? 30 : 1);
  const T = E.traverses(fr, gates, off, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.equal(T[0].carried, false, 'sector 1 is followed by an invalid sector 2');
  const T2 = E.traverses(fr, gates, () => 1, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  assert.equal(T2[0].carried, true, 'sector 1 followed by a valid sector 2');
  assert.equal(T2[1].carried, false, 'sector 2: the run never reaches gate 1 again');
});

test('idealLap: a valid sector that the run did not carry through the next one is not used', () => {
  const T = [{ k: 0, time: 3, valid: true, carried: false, lap: 'X' }, { k: 0, time: 5, valid: true, carried: true, lap: 'A' }, { k: 1, time: 7, valid: true, carried: true, lap: 'A' }];
  const I = E.idealLap(T, 2);
  assert.equal(I.time, 12); assert.equal(I.sectors[0].lap, 'A');
});

test('traverses: a sector is not carried by the next sector of another run', () => {
  // run 1 goes off in sector 2; a jump back to the start; run 2 is clean through both sectors
  const fr = seq(400, 0.05, (t, i) => ({ x: 0, z: i < 200 ? 20 * t : 20 * (t - 10), v: 72 }));
  const off = (q) => (q.tt < 10 && q.z > 160 && q.z < 170 ? 30 : 1);
  const T = E.traverses(fr, [gate(100), gate(150), gate(180)], off, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  const s1 = T.filter((x) => x.k === 0);
  assert.equal(s1.length, 2);
  assert.equal(s1[0].carried, false, 'run 1'); assert.equal(s1[1].carried, true, 'run 2');
});

test('buildEnvelope: the acceleration limit is read on full gas without brake, the braking limit on the brake', () => {
  const fr = [];
  for (let i = 0; i < 100; i++) fr.push(frame({ acc: 10 }));                          // full gas: his acceleration
  for (let i = 0; i < 100; i++) fr.push(frame({ acc: 40, gas: 0.5 }));                // part gas: not his acceleration limit
  for (let i = 0; i < 100; i++) fr.push(frame({ acc: -30, gas: 0, brake: 1 }));       // braking
  for (let i = 0; i < 20; i++) fr.push(frame({ acc: -90 }));                          // an impact at full gas: not his braking
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  const c = env.cells.get('G1|300|5');
  assert.equal(c.accel, 10); assert.equal(c.brake, -30);
});

test('check: a limit read on too few frames is unseen for a frame that would need it', () => {
  const fr = []; for (let i = 0; i < 100; i++) fr.push(frame({ acc: 5 }));            // no braking frames at all
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  assert.ok(Number.isNaN(env.cells.get('G1|300|5').brake));
  assert.deepEqual(E.check(frame({ acc: -3 }), env), ['unseen']);
  assert.deepEqual(E.check(frame({ acc: 2 }), env), []);
});

test('kinematics: frames that carry a body-frame course rate are read by it, not by the heading of their positions', () => {
  // a straight path in plan, but a course rate of 30 deg/s about the car's own up (a banked or vertical section)
  const fr = seq(200, 0.015, (t) => ({ x: 0, z: 50 * t, v: 180, cr: 30 }));
  E.kinematics(fr, 0.015);
  for (const q of fr.slice(20, 180)) { near(q.course, 30, 1e-9, 'course'); near(q.latg, 50 * (30 * Math.PI / 180) / 9.81, 1e-9, 'latg'); }
  fr[100].cr = NaN; E.kinematics(fr, 0.015);
  assert.ok(Number.isNaN(fr[100].course) && Number.isNaN(fr[95].course), 'a window holding an unread course rate has none');
  assert.ok(Number.isFinite(fr[95].acc), 'its acceleration is still read');
});

test('check: a limit read on fewer than minN of its own frames is unknown, though the cell has enough frames', () => {
  const fr = [];
  for (let i = 0; i < 100; i++) fr.push(frame({ acc: 0, gas: 0.5 }));                 // the cell is not thin
  for (let i = 0; i < 10; i++) fr.push(frame({ acc: -30, gas: 0, brake: 1 }));         // 10 braking frames
  for (let i = 0; i < 10; i++) fr.push(frame({ acc: 8 }));                             // 10 full-gas frames
  const env = E.buildEnvelope(fr, { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1 });
  const c = env.cells.get('G1|300|5');
  assert.equal(c.thin, false); assert.ok(Number.isNaN(c.brake) && Number.isNaN(c.accel));
  assert.deepEqual(E.check(frame({ acc: -40 }), env), ['unseen']);
  assert.deepEqual(E.check(frame({ acc: 20 }), env), ['unseen']);
});
