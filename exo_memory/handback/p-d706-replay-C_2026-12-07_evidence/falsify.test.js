'use strict';
// falsify.test.js (pane C, D706 replay): known answers for falsify.js's rules, on synthetic frames. node --test falsify.test.js
const test = require('node:test'), assert = require('node:assert');
const Fz = require(process.env.FALSIFY || './falsify.js');
const D = 180 / Math.PI;

// a pass at 250 Hz: heading follows r(t) (rad/s), course = heading + beta(t) (rad)
function pass({ T = 4, kmh = 200, r, beta, clutch = 1, brake = 0, gas = 1, rec = 'x', t0 = 0 }) {
  const F = []; let h = 10;
  for (let t = 0; t <= T; t += 0.004) {
    const rr = r(t);
    F.push({ t: t0 + t, kmh: typeof kmh === 'function' ? kmh(t) : kmh, hdg: Fz.wrap(h), vdir: Fz.wrap(h + beta(t, rr) * D), clutch, brake, gas, m: 1, ld: 4, rec });
    h += rr * 0.004 * D;
  }
  return F;
}
const slowR = (a) => (t) => a * Math.sin(0.5 * t);   // |rdot| <= 0.5 a
const prep = (F, keep) => Fz.passes(F, keep).flatMap(Fz.rates);

test('rates: a steady heading turn reads its rate, across the +-180 wrap', () => {
  const F = pass({ T: 30, r: () => 0.5, beta: () => 0 });
  const S = Fz.rates(F);
  assert.ok(S.length > 1000);
  assert.ok(S.every((q) => Math.abs(q.r - 0.5) < 1e-3 && Math.abs(q.rdot) < 1e-2));
});
test('rates: beta is vdir - hdg in rad', () => {
  const S = Fz.rates(pass({ r: () => 0.3, beta: () => -0.1 }));
  assert.ok(S.every((q) => Math.abs(q.beta + 0.1) < 1e-6));
});
test('rates: the yaw window is centred on the frame', () => {
  const S = Fz.rates(pass({ T: 6, r: (t) => Math.sin(4 * t), beta: () => 0 }));
  // the heading is integrated forward, so its centred difference reads r half a step late: within 0.02 of sin(4 t)
  assert.ok(S.every((q) => Math.abs(q.r - Math.sin(4 * q.t)) < 0.02));
});
test('F1 is unread when a band has under 200 frames, even with 50 turning', () => {
  const F = [...pass({ T: 40, kmh: 200, r: slowR(1), beta: (t, r) => -0.2 * r }), ...pass({ T: 0.9, kmh: 285, r: () => 0.5, beta: (t, r) => -0.2 * r, t0: 100 })];
  const out = Fz.f1(prep(F, Fz.f1Keep).filter(Fz.f1Use));
  assert.ok(out.bands[3].n > 50 && out.bands[3].n < 200);
  assert.strictEqual(out.verdict, 'UNREAD');
});
test('F3\' folds the turn: a deeper angle in turns of either sign reads as the same delta', () => {
  const F = [...pass({ T: 40, kmh: 200, r: (t) => -0.3 - 0.25 * Math.sin(0.5 * t), beta: (t, r) => -0.2 * r, clutch: 1 }),
    ...pass({ T: 40, kmh: 200, r: (t) => -0.3 - 0.25 * Math.sin(0.5 * t), beta: (t, r) => -0.2 * r + Math.sign(r) * -4 / D, clutch: 0, t0: 100 })];
  const out = Fz.f3(prep(F, Fz.f3Keep));
  assert.ok(Math.abs(out.delta + 4) < 0.3, String(out.delta));
});
test('rates: no frame whose windows leave the pass', () => {
  const F = pass({ T: 1, r: () => 0, beta: () => 0 });
  const S = Fz.rates(F);
  assert.ok(S[0].t >= 0.15 - 1e-9 && S[S.length - 1].t <= 0.85 + 1e-9);
});
test('passes: a gap of 0.1 s or more starts a new pass; a dropped frame ends one', () => {
  const F = [0, 0.004, 0.008, 0.2, 0.204].map((t) => ({ t, ok: true }));
  F.splice(2, 0, { t: 0.006, ok: false });
  assert.deepStrictEqual(Fz.passes(F, (q) => q.ok).map((W) => W.length), [2, 1, 2]);
});

const both = (beta, extra = {}) => [
  ...pass({ T: 40, kmh: 200, r: slowR(1.0), beta, ...extra }),
  ...pass({ T: 40, kmh: 285, r: slowR(1.0), beta, t0: 100, ...extra })];
test('F1 holds when beta = -0.2 r in both corner bands', () => {
  const out = Fz.f1(prep(both((t, r) => -0.2 * r), Fz.f1Keep).filter(Fz.f1Use));
  assert.strictEqual(out.verdict, 'HOLDS');
  assert.ok(Math.abs(out.bands[2].tau - 0.2) < 0.01 && Math.abs(out.bands[3].tau - 0.2) < 0.01);
});
test('F1 breaks (b) when beta has the turn\'s own sign', () => {
  const out = Fz.f1(prep(both((t, r) => 0.2 * r), Fz.f1Keep).filter(Fz.f1Use));
  assert.strictEqual(out.verdict, 'BROKEN');
  assert.ok(out.bands[2].broken.includes('b'));
});
test('F1 breaks (a) when the residual p90 is over 3 deg', () => {
  const out = Fz.f1(prep(both((t, r) => -0.2 * r + (Math.sin(37 * t) > 0 ? 5 : -5) / D), Fz.f1Keep).filter(Fz.f1Use));
  assert.strictEqual(out.verdict, 'BROKEN');
  assert.ok(out.bands[2].broken.includes('a'));
});
test('F1 breaks (c) when beta does not follow r (held angle)', () => {
  const out = Fz.f1(prep(both((t) => -0.04 * Math.cos(0.5 * t)), Fz.f1Keep).filter(Fz.f1Use));
  assert.strictEqual(out.verdict, 'BROKEN');
  assert.ok(out.bands[2].broken.includes('c'));
});
test('F1 breaks (d) when two records need different taus in one band', () => {
  const F = [...pass({ T: 40, kmh: 200, r: slowR(1), beta: (t, r) => -0.1 * r, rec: 'a' }), ...pass({ T: 40, kmh: 200, r: slowR(1), beta: (t, r) => -0.3 * r, rec: 'b', t0: 100 }),
    ...pass({ T: 40, kmh: 285, r: slowR(1), beta: (t, r) => -0.2 * r, rec: 'a', t0: 200 })];
  const out = Fz.f1(prep(F, Fz.f1Keep).filter(Fz.f1Use));
  assert.strictEqual(out.verdict, 'BROKEN');
  assert.ok(out.bands[2].broken.includes('d') && !out.bands[3].broken.includes('d'));
});
test('F1 is unread when a corner band has too few turning frames', () => {
  const out = Fz.f1(prep(pass({ T: 40, kmh: 200, r: slowR(1), beta: (t, r) => -0.2 * r }), Fz.f1Keep).filter(Fz.f1Use));
  assert.strictEqual(out.verdict, 'UNREAD');
});
test('F1 keeps press-0 frames only, and drops |rdot| over 0.5', () => {
  assert.strictEqual(Fz.f1Keep({ m: 1, ld: 4, kmh: 100, clutch: 0.9 }), false);
  assert.strictEqual(Fz.f1Keep({ m: 1, ld: 4, kmh: 100, clutch: 0.95 }), true);
  assert.strictEqual(Fz.f1Keep({ m: 1, ld: 3, kmh: 100, clutch: 1 }), false);
  assert.strictEqual(Fz.f1Keep({ m: 1, ld: 4, kmh: 19, clutch: 1 }), false);
  assert.strictEqual(Fz.f1Use({ rdot: 0.6 }), false);
  assert.strictEqual(Fz.f1Use({ rdot: -0.5 }), true);
});

// F3': pressed and free frames at the same speeds and turn rates
const f3set = (shiftDeg) => [
  ...pass({ T: 40, kmh: 200, r: slowR(1), beta: (t, r) => -0.2 * r, clutch: 1 }),
  ...pass({ T: 40, kmh: 200, r: slowR(1), beta: (t, r) => -0.2 * r + Math.sign(r) * shiftDeg / D, clutch: 0, t0: 100 })];
test('F3\' moves beta when pressed frames sit 4 deg deeper at the same r', () => {
  const out = Fz.f3(prep(f3set(-4), Fz.f3Keep));
  assert.strictEqual(out.verdict, 'MOVES');
  assert.ok(Math.abs(out.delta + 4) < 0.3);
});
test('F3\' does not move beta when the groups agree', () => {
  assert.strictEqual(Fz.f3(prep(f3set(0), Fz.f3Keep)).verdict, 'DOES NOT MOVE');
});
test('F3\' is not decided at a 1.5 deg shift', () => {
  assert.strictEqual(Fz.f3(prep(f3set(-1.5), Fz.f3Keep)).verdict, 'NOT DECIDED');
});
test('F3\' is not decided with fewer than 3 readable cells', () => {
  const F = [...pass({ T: 2, kmh: 200, r: () => 0.35, beta: () => 0, clutch: 1 }), ...pass({ T: 2, kmh: 200, r: () => 0.35, beta: () => -0.1, clutch: 0, t0: 10 })];
  const out = Fz.f3(prep(F, Fz.f3Keep));
  assert.strictEqual(out.verdict, 'NOT DECIDED');
});
test('F3\' leaves out braking frames and half-pressed frames', () => {
  assert.strictEqual(Fz.f3Keep({ ld: 4, kmh: 100, brake: 0.1 }), false);
  assert.strictEqual(Fz.f3Group({ clutch: 0.7 }), null);
  assert.strictEqual(Fz.f3Group({ clutch: 0.5 }), 'pressed');
  assert.strictEqual(Fz.f3Group({ clutch: 0.95 }), 'free');
});
test('wmedian weights', () => {
  assert.strictEqual(Fz.wmedian([1, 2, 10], [1, 1, 5]), 10);
  assert.strictEqual(Fz.wmedian([1, 2, 10], [5, 1, 1]), 1);
});
