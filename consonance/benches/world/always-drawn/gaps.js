'use strict';
/* gaps.js: which things went missing in a rest. Whole in itself: it is run in the page and in the test.
 * watch() -> { frame(drawn, kept), end() }: drawn: the things handed to the card for the screen in this frame; kept: those painted into a held picture in it.
 * A thing is looked for from the first frame that draws it. It is missing in a frame that neither draws it nor has it in a held picture painted since the rest began. */
function watch() {
  const all = new Map(); let n = 0;
  return {
    frame(drawn, kept) { n++;
      for (const o of kept) { const r = all.get(o); if (r) r.kept = true; else all.set(o, { kept: true, seen: false, gone: 0, run: 0, most: 0 }); }
      for (const o of drawn) { const r = all.get(o); if (r) r.seen = true; else all.set(o, { kept: false, seen: true, gone: 0, run: 0, most: 0 }); }
      for (const [o, r] of all) { if (!r.seen || r.kept || drawn.has(o)) { r.run = 0; continue; } r.gone++; r.run++; if (r.run > r.most) r.most = r.run; } },
    end: () => ({ frames: n, things: all.size, missing: [...all].filter(([, r]) => r.gone).map(([o, r]) => ({ o, gone: r.gone, most: r.most })).sort((a, b) => b.gone - a.gone) }) };
}
module.exports = { watch };
