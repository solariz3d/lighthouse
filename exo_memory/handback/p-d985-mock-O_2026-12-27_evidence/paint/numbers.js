'use strict';
// numbers.js: every movement and size of the Paint mode, in one place. Milliseconds, CSS pixels, metres on the car, degrees where it says so.
window.NUM = {
  enter: { panelsUp: 420, stagger: 45, toolsIn: 320, toolsWait: 260, camera: 700, ease: 'cubic-bezier(.2,.8,.2,1)', easeOut: 'cubic-bezier(.5,0,.8,.3)' },
  leave: { toolsOut: 220, panelsDown: 420 },
  strip: { swap: 140, rise: 10 },
  camera: { fov: 30, hub: { dist: 10.03, height: 1.54, target: 0.59 }, paint: { dist: 8.9, height: 1.8, target: 0.42 }, side: -15, up: 78, down: 2, near: 3.2, far: 13, follow: 90 },
  car: { hubTurn: 0.36, radPerPx: 0.008, follow: 40, settle: 500, start: 38 },   // the hub's own turn: 0.36 rad/s, 0.008 rad a pixel, eased over 40 ms
  design: { size: 0.9, min: 0.06, max: 6, wheel: 1.09, turnStep: 5, drop: 160, dropFrom: 1.06 },
  limit: { depth: 0.3, depthOfSize: 0.35, angle: 72, soft: 8 },                       // it reaches so far in, and lies on no surface that leans further away than this
  handles: { dot: 13, reach: 26, line: 1.5, out: 14 },
  brush: { size: 0.09, min: 0.01, max: 0.5, soft: 0.25, step: 0.2 },
  click: { slip: 5 }, layers: { most: 16, thumb: 52 }, picture: 1024,
};
