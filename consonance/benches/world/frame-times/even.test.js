'use strict';
// even.test.js: node --test consonance/benches/world/frame-times/even.test.js. The arithmetic of even.js, over a made-up hub: no browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const { figuresOf, stepOf, replay, CLOCKS } = require('./even.js');

// a hub on a screen of `hz`: frame i's work takes cost(i, t) ms, and the browser gives the next frame on the first step of the screen after it.
// The world moves by clock(gap); the eye goes 2 m a second and the car turns at the slow turn's rate. One row a frame, as even.js takes them.
function rows({ hz = 240, n = 6000, cost, clock }) {
  const s = 1000 / hz, flat = []; let t = 0, last = 0, frames = 0, x = 0, car = 0, dt = 0;
  for (let i = 0; i < n; i++) {
    flat.push(t, t, frames, dt, x, 0, 0, car, 3);
    const gap = t - last; last = t; dt = i ? clock(gap) / 1000 : 0; x += 2 * dt; car += 0.36 * dt; frames++;
    t += Math.max(1, Math.ceil(cost(i, t) / s - 1e-9)) * s;
  }
  return flat;
}
const byGap = () => (g) => g;                                                                           // the world moved by the gap since the frame before
const evenly = () => { let e = 0; return (g) => (e = e ? e + (Math.min(g, 2 * e) - e) / 20 : g); };   // by the mean of the gaps lately, a stop left out
const S = 1000 / 240;

test('frames two and three steps apart by turns: moved by the gap, every late frame is a swing back and forth; moved evenly, none is', () => {
  const cost = (i) => (i % 2 ? 2.5 : 1.5) * S, gap = figuresOf(rows({ cost, clock: byGap() })), even = figuresOf(rows({ cost, clock: evenly() }));
  assert.equal(gap.step, +S.toFixed(2)); assert.deepEqual(gap.steps.slice(0, 3).map((n) => n > 2900), [false, true, true]);
  assert.ok(gap.swings > 2000 && gap.turn.over10 > 95, `by the gap: ${gap.swings} swings a minute, ${gap.turn.over10} % of frames a tenth off the one before`);
  assert.equal(even.swings, 0); assert.ok(even.turn.over10 < 1, `evenly: ${even.turn.over10} %`);
  assert.ok(gap.off.p95 > 0.9 * S && even.off.p95 < 0.6 * S, `off what is shown: ${gap.off.p95} and ${even.off.p95} ms`);
  assert.ok(Math.abs(gap.truth - 100) < 1 && Math.abs(even.truth - 100) < 1, 'both hand on all of the time');
});

test('a hub that never makes one step of the screen still gives the screen\'s step, and both the eye and the car are read as going by the world\'s step', () => {
  assert.ok(Math.abs(stepOf([...Array(500).fill(2 * S), ...Array(500).fill(3 * S)]) - S) < 0.05);
  const G = figuresOf(rows({ cost: (i) => (i % 3 ? 1.5 : 2.5) * S, clock: byGap() }));
  assert.ok(G.eye && G.eye.p95 < 0.5 && G.car && G.car.p95 < 0.5, JSON.stringify([G.eye, G.car]));
});

test('roughness that comes for a second in every ten is found as a pulse of ten seconds', () => {
  const G = figuresOf(rows({ n: 9000, cost: (i, t) => (t % 10000 < 1000 && i % 2 ? 2.5 : 1.5) * S, clock: byGap() })), p = G.pulse.rough;
  assert.ok(p && p.like > 0.5 && [10, 20, 30].some((x) => Math.abs(p.every - x) < 0.6), JSON.stringify(p));
  assert.equal(figuresOf(rows({ cost: () => 1.5 * S, clock: byGap() })).pulse.rough, null, 'an even run has no pulse');
});

test('a stop: moved by the gap the frame after it jumps by the stop; moved evenly it moves one step', () => {
  const cost = (i) => (i % 600 === 300 ? 150 : 1.5 * S), gap = figuresOf(rows({ cost, clock: byGap() })), even = figuresOf(rows({ cost, clock: evenly() }));
  assert.ok(gap.stops.n >= 9 && gap.after.most > 10, `by the gap: ${gap.after.most} steps`);
  assert.ok(even.after.most < 1.2 && even.after.least > 0.95, `evenly: ${even.after.most} at most, ${even.after.least} at least`);
  assert.ok(even.truth > 99 && even.truth < 101, 'the stops are left out of the sum');
});

test('another clock over the same frames: by the gap the run comes back as it was; with stops cut short the frame after a stop no longer jumps by it, and nothing else moves', () => {
  const flat = rows({ cost: (i) => (i % 600 === 300 ? 90 : (i % 3 ? 1.5 : 2.5) * S), clock: byGap() }), was = figuresOf(flat), cut = figuresOf(replay(flat, CLOCKS.stops()));
  assert.deepEqual(figuresOf(replay(flat, CLOCKS.gap())), was);
  assert.ok(was.after.most > 10 && cut.after.most < 3, `the frame after a stop: ${was.after.most} usual frames, then ${cut.after.most}`);
  assert.deepEqual([cut.turn, cut.off, cut.swings], [was.turn, was.off, was.swings]);
  const mean = figuresOf(replay(flat, CLOCKS.mean(150))); assert.ok(mean.turn.over10 < 2 && was.turn.over10 > 50, 'by the mean the steps are even');
});
