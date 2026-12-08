'use strict';
// score21b.test.js: the scorer's pure helpers, on made-up passes, lines and cells only.  node --test score21b.test.js
const test = require('node:test'), assert = require('node:assert');
const S = require('./score21b.js'), E = require('../envelope/envelope.js');

const passes = [{ pass: 1, arm: 'all', t0: 0, t1: 100 }, { pass: 2, arm: 'ped', t0: 100, t1: 190 }, { pass: 3, arm: 'drv', t0: 190, t1: 300 }];

test('lapArm: a lap inside one pass takes that pass\'s arm', () => {
  assert.deepEqual(S.lapArm({ t0: 100, t1: 190 }, passes), { arm: 'ped', pass: 2, n: 1 });
});
test('lapArm: a lap cut by a pass end inside it has no arm, and says how many passes cover it', () => {
  assert.deepEqual(S.lapArm({ t0: 150, t1: 250 }, passes), { arm: null, pass: null, n: 2 });
});
test('lapArm: an overlap within the tolerance at a cut does not count as a second pass', () => {
  assert.equal(S.lapArm({ t0: 99.97, t1: 190 }, passes).arm, 'ped');
});
test('falsifierHolds: one pass-end line at the lap end naming the lap\'s arm holds', () => {
  assert.equal(S.falsifierHolds({ t1: 190 }, 'ped', [{ t: 190.2, arm: 'ped' }, { t: 100.1, arm: 'all' }]), true);
});
test('falsifierHolds: a line naming another arm, or two lines, or none, breaks it', () => {
  assert.equal(S.falsifierHolds({ t1: 190 }, 'ped', [{ t: 190.1, arm: 'drv' }]), false);
  assert.equal(S.falsifierHolds({ t1: 190 }, 'ped', [{ t: 190.1, arm: 'ped' }, { t: 190.3, arm: 'ped' }]), false);
  assert.equal(S.falsifierHolds({ t1: 190 }, 'ped', [{ t: 192, arm: 'ped' }]), false);
});

function env() {
  const cells = new Map([
    ['G1|300|3', { n: 100, thin: false, accel: 10, brake: -40, course: 50, latg: 12 }],
    ['G1|300|4', { n: 100, thin: false, accel: 8, brake: NaN, course: 60, latg: 14 }],
    ['G1|300|5', { n: 10, thin: true, accel: 99, brake: -99, course: 999, latg: 99 }],
  ]);
  const slide = new Map([['G1|300|20', { n: 100, thin: false, keep: 5 }]]);
  return { opts: { width: 50, betaW: 10, slideMin: 10 }, cells, slide };
}
test('anyGearBound: the loosest known limit of every gear not thin in that gearing and band', () => {
  assert.deepEqual(S.anyGearBound(env(), 'G1', 300), { accel: 10, brake: -40, course: 60, latg: 14 });
  assert.equal(S.anyGearBound(env(), 'G1', 350), null);
  assert.equal(S.anyGearBound(env(), 'G2', 300), null);
});
test('checkAnyGear: in any gear, a frame inside the loosest limits passes, and each limit it breaks is named', () => {
  const f = (o) => ({ gearing: 'G1', v: 320, gear: 6, acc: 0, course: 0, latg: 0, beta: 0, ...o });
  assert.deepEqual(S.checkAnyGear(f({ acc: 9, course: 55, latg: 13 }), env(), E), []);
  assert.deepEqual(S.checkAnyGear(f({ acc: 11 }), env(), E), ['accel']);
  assert.deepEqual(S.checkAnyGear(f({ acc: -41 }), env(), E), ['brake']);
  assert.deepEqual(S.checkAnyGear(f({ course: 61, latg: 15 }), env(), E), ['course', 'latg']);
  assert.deepEqual(S.checkAnyGear(f({ acc: 6, beta: 25 }), env(), E), ['slide']);
  assert.deepEqual(S.checkAnyGear(f({ acc: 6, beta: 45 }), env(), E), ['unseen']);
  assert.deepEqual(S.checkAnyGear(f({ v: 360 }), env(), E), ['unseen']);
  assert.deepEqual(S.checkAnyGear(f({ acc: NaN }), env(), E), ['unread']);
});
test('resample: the first frame at or after each tick', () => {
  const F = [0, 0.002, 0.004, 0.0151, 0.016, 0.031, 0.044, 0.0451].map((tt) => ({ tt }));
  assert.deepEqual(S.resample(F, 0.015).map((q) => q.tt), [0, 0.0151, 0.031, 0.0451]);
});
test('anyGearBound: of two known braking limits, the harder one is the bound', () => {
  const e = env(); e.cells.set('G1|300|6', { n: 100, thin: false, accel: 5, brake: -60, course: 40, latg: 10 });
  assert.equal(S.anyGearBound(e, 'G1', 300).brake, -60);
});
