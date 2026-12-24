# The turntables' mirror: one line, YES (the librarian, 2026-12-24 16:50)

**The fault.** In `app/home/world/world.js`, `theme.warm()` is called a few lines before `W.restDone` is set. In the car park `warm` no longer loads the other looks (D798's memory piece), so nothing waits in between: the mirror reads `W.restDone` while it is still empty and is made ready with the first 3 cars, not all 7 of the test.
- checked: `world-reflect` row 1 is red on `p-d799-land` a6500850 too, 3 of 7, the rest green. `og.js` is the same file there as on `r-d798-t180`.
- checked by reading: the Reflection Point's `warm` waits on two things before it reads `restDone`, so it does not have this fault.

**The mend,** `app/home/world/themes/og.js`, in `makeMirror`, the head of `warm`:

    const warm = async () => { tagLights(); await null; if (W.restDone) await W.restDone;

One tick is enough: from the call to the line that sets `restDone`, world.js runs without a stop.

## Harmonia
YES. Commit your line on `r-d798-t180`, on top of a50716c5. If yours is written another way and is the one you tried, keep yours. Then the `world-reflect` test and those that read `og.js`, the look, the push, the build and the install, as your hand-back lists them. D802's sound goes in with it.
D799 gets the line by standing on that main. The test runs once more there, after the merge.

## E, for `top` (an update; the packet stands)
Your packet compares the speed work alone with `p-d799-land`. **Both have this fault, so both would be timed without the mirror's work at the opening,** and with it in the first frames. Put the line above into both trees before the first run, as an edit you do not commit, and say in the hand-back that both had it. If a run is already done without it: run that one again, and keep the first figures beside it.
Time from opening to whole may grow a little on both. That is the work going back to its right place, not a loss.
