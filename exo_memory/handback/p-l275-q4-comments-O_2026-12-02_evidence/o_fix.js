// o_fix.js (scratch): O's own comment fixes after the ten groups: his quotes that outlived their attribution, and one pane
// letter. Each is an exact replacement that must occur exactly once in its file, or nothing is written for that file.
'use strict';
const fs = require('fs'), path = require('path');
const T = 'C:/Consonance/t180-wt-o-l275';
const F = [
  ['app/preview/preview.js', '(reported: "space bar to go up, lft control to go down?"): Space and LEFT Ctrl', 'Space and LEFT Ctrl'],
  ['app/preview/preview.js', 'a RIGHT-button look drag (reported: "cant even click drag', 'a RIGHT-button look drag (a look drag'],
  ['app/preview/preview.js', '//   look around and go down"); Ctrl+Space nets zero.', '//   while going down); Ctrl+Space nets zero.'],
  ['app/preview/preview.js', '(reported: "a 3D grid ... a 2D grid if the track has no height, but as soon as the track turns up or downward the grid becomes 3D", and symmetry)', '(a 2D grid while the track has no height, a 3D grid once it climbs or falls, and symmetry)'],
  ['app/preview/preview.js', "SHIFT'S SPRINT RAMPS (reported, 2026-09-29 06:22: \"should go faster the longer you hold it down\"): ×4", "SHIFT'S SPRINT RAMPS (faster the longer it is held): ×4"],
  ['app/preview/preview.js', '(reported: "make the changes render faster while you change it from one to the next"): while', '(a change renders faster while it is dragged): while'],
  ['app/preview/preview.js', 'the camera "coasts ... for like 3 seconds till it stops" after', 'the camera coasted for about 3 seconds after'],
  ['app/preview/preview.js', 'MOVEMENT IS PER AXIS (reported, 2026-09-29 13:05: "say I am W forward, then I press D, it should go diagonally"). `held`', 'MOVEMENT IS PER AXIS (W held, then D: the camera goes diagonally). `held`'],
  ['app/test/core-extra-handles.test.js', 'not where it rolls faster than the bar; the\n  // user, 2026-11-10, on the extra bank: "now the same thing happens when I want to bank the turn that u fixed"). Was:', 'not where it rolls faster than the bar; the\n  // extra bank had been held as the extra turn once was). Was:'],
  ['app/test/core-readout-display.test.js', 'Level fail on any track that had climbed: "when you press level with turns added it breaks"); it', 'Level fail on any track that had climbed, with turns added); it'],
  ['test/core_bank_swell.test.js', 'width 31 ("it should start where it does but not as sharp gradient").', 'width 31: the bank should start where it does, on a gentler gradient.'],
  ['src/doc/pitlane.js', 'ONE ordered list of words (there are no shortcuts).', 'ONE ordered list of words, with no way through it but its own.'],
  ['app/test/handles.test.js', 'stopped at about 400 to 600 m, "it just doesnt let you make it bigger in one go". The', 'stopped at about 400 to 600 m and could not be made longer in one go. The'],
  ['app/test/handles.test.js', '(2026-10-15, reported: "when scrubbing a turn from say a 1000m straight, it jumps to 0.08 instead of 0.01, and isnt a completely precise scrub or scroll. I need every one to be").', '(2026-10-15, a reported case: a turn scrubbed from a 1,000 m straight moved 0.08 at a time, not 0.01, by drag or by wheel).'],
  ['app/test/handles.test.js', '(2026-10-15, reported: "sometimes my mouse move gets interrupted by something and ruins the smooth flow making the track longer, i have to let go of click, and click the drag again").', '(2026-10-15, a reported case: a long drag lengthening the track sometimes stopped following the mouse until it was let go and grabbed again).'],
  ['app/test/look.test.js', '"Feels like a coaster builder" (the review of the', 'The look (the review of the'],
  ['src/geom/pitlane.js', '(on a test track it "flips up towards the beginning and end, it should be smooth even")', '(on a test track it flipped up toward its beginning and end, where it should have stayed even)'],
  ['src/core/jump.js', "the family's own width and rate (\"just like the first piece\").", "the family's own width and rate, as the first piece has."],
  ['app/test/core-close-preview.test.js', 'a later ruling ("one single press and the algo runs it") made it ONE press again', 'it was later made ONE press again'],
  ['scripts/prove_render.js', ' The request: "PROVE THE RENDERING in the real window".', ' It proves the rendering in the real window.'],
  ['app/core/jumpwords.js', ' (kept for the free jump: "its named refusals are shown in plain words")', ' (kept for the free jump)'],
  ['test/perf_soak.test.js', 'or the next word follows; A\'s call.', 'or the next word follows.'],
];
const byFile = new Map();
for (const [f, a, b] of F) { if (!byFile.has(f)) byFile.set(f, []); byFile.get(f).push([a, b]); }
for (const [f, reps] of byFile) {
  const p = path.join(T, f), raw = fs.readFileSync(p, 'utf8'), crlf = raw.includes('\r\n');
  let t = raw.split('\r\n').join('\n'); const bad = [];
  for (const [a, b] of reps) { const n = t.split(a).length - 1; if (n !== 1) { bad.push(`${n}x: ${a.slice(0, 70)}`); continue; } t = t.replace(a, () => b); }
  if (bad.length) { console.log('NOT WRITTEN', f, bad); continue; }
  fs.writeFileSync(p, crlf ? t.split('\n').join('\r\n') : t); console.log('ok', f, reps.length);
}
