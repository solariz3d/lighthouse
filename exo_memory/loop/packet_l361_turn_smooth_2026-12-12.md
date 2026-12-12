# Packet: the right-drag turn is smooth to the pixel (librarian, D, 2026-12-12 14:5x)

LAP: L361 — the L→D handoff of 12-12; a mini lap on the hub, at his 14:52
TIER: check it — seen at once: yes; cheap to undo: yes (feel; one constant and one handler)

## His words, 14:52 (D)
"for some reason, the single pixel move of the right click turn is too jagged, its not smooth, like there needs to be more precision with the right click spin, you get what i mean?"

## The cause, read (builder main 4da9526)
- `app/home/world/world.js`:320: each `pointermove` adds `(e.clientX - drag) * TURN.RAD_PER_PX` straight to `sl.angle`; `:46` `RAD_PER_PX: 0.008` (0.46° per CSS pixel).
- Nothing smooths it: a one-pixel nudge is a 0.46° snap inside one frame, and mouse events (often 500-1000 Hz, coalesced) land on 144 Hz frames unevenly, so frames get 0, 1 or several pixels' worth.

## The change (one shot first; his hand on the mouse is the check)
1. The drag moves a **target** angle, not the drawn one. Read every coalesced sample (`e.getCoalescedEvents()` where present) so no movement is dropped.
2. Each frame in `tick`, while dragging, the drawn angle follows the target by exponential smoothing, `angle += (target - angle) * (1 - exp(-dt / TAU_DRAG))`, `TAU_DRAG` about 0.04 s, in `TURN` beside the others. Under reduced motion, no smoothing (angle = target).
3. The fling on release reads the drawn angle's history as now, and starts from where the car is drawn, so release does not jump.
4. The spin rate per pixel stays 0.008 unless his feel says otherwise; the constant is the dial.

## Checks
- The tests that read world.js. One new row, behaviour only: a drag of 1 px moves the drawn angle by less than the full step in the first frame and reaches it within 0.2 s; a release starts the fling from the drawn angle.
- No timing run.

## Falsifier
This failed if, on the installed hub, a one-pixel right-drag still steps visibly, or the turn feels laggy behind the mouse (TAU too long), or release jumps.
