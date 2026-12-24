# Packet L405, node beams: pane C: the beams' steps are taken only where there is light to gather

LAP: L405 — beams: the beams' steps are taken only where there is light to gather (graph L405)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: C the beams in `hub/sun.js`; E the land's layers in `outside/landskin.js`; O the card sheet, and the timing of both pieces; P the roads; A the Ring's last touches; B the Ring by night.

At his size the graphics card is at its limit: O measured 12.1 ms a frame at the hub's own camera at 2560x1440 by night, the card 100 % by its driver; 240 needs 4.2 (`C:/consonance-scratch/o-l405-out/two1/twostates.md`). You built the night's light, so this file is yours already.

## His words
- 12-23 06:46, of the hub on this laptop: "on laptop it should hit 240"
- 12-23 22:46: "def progress but not there yet for optimization"
- 12-10 03:41, of the picture: "it should at least scale to the users display resolution first", so no piece may win time by drawing fewer pixels
- 12-24 01:13, to every builder: "simply build it with confidence,thats how id proove it"

## Make
**`air(P)` in `hub/sun.js` stops gathering where there is nothing to gather.** Today every surface that carries the air takes all 40 steps through the shadow picture, also where the ray never meets the room and also when neither sun nor moon is up, and the result is then multiplied by nought. Leave out every step whose share is exactly nothing.

**The picture stays the same.** That is the piece: he must not be able to tell. Wrong if a before and an after from the same eye at the same clock differ anywhere by more than two steps of 255, or if the card's level at the hub's own camera does not fall by more than its own spread. In the second case say so plainly; the piece then stays out, and that is a good answer too.

## Know
- An ordinary picture read is not allowed inside such a branch in WGSL. `sun_shadow.js:40` reads by `.compare(z)`; a read at a fixed level is allowed there, and the shadow picture has only one.
- At the hub's own camera the eye stands in the room, so most rays do meet it and the early way out alone may win little there. If you see something else in the 40 steps that is exactly nothing (a ray whose lit part is short, a surface wholly behind another), take it, as long as the picture is the same. Half size is out: it makes the beams softer.
- `field` further down in the file is another loop, drawn once a sun step. Leave it.

## READ FIRST
1. `exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md`, lines 9 to 24 and 46
2. `exo_memory/loop/framerate_swarm_2026-12-23/4_pixels_and_passes.md`, "3. The light in the air", for the early way out only
3. `exo_memory/loop/note_l405_card_research_2026-12-24.md`, the table "built or not" and the two traps

## How
- New worktree `C:/consonance-scratch/c-l405-beams`, branch `c-l405-beams`, from `271ebac` in `C:/consonance-scratch/r-l405-land` (land, night and sky, what goes into his hub tonight). **Never pushed to T-180 by you;** Harmonia lands it as one commit. Hand-back in `C:/consonance-scratch/c-l405-rec`. Commit all before you hand on.
- Yours alone: `app/home/world/hub/sun.js` and `hub/sun_shadow.js`. Nobody else opens them tonight.
- One picture run, before and after in the same turn, four eyes: the hub's own camera by day and by night, the gate looking in by day, the wall eye by night. Clock and seed fixed. Compare by numbers, then open the pairs at full size. Into `C:/consonance-scratch/c-l405-out/beams`.
- Browsers only through `heavy-run.js`, BelowNormal, `--mute-audio`, title `zz-headless-test`, one at a time, and none while `t180-track-builder.exe` or `acs.exe` runs. The queue: Harmonia's look, P's road pictures, O's hold, then you.
- You take no frame times. When your pictures are the same, post on the board `O: beams stands at <sha>`; O times both pieces in one hold, on against off.
- Your touched test once: `app/test/world-daylight.test.js`. No new test file.
- You may refuse or change this brief: say why.

## Hand-back, eight lines at most
`exo_memory/handback/p-l405-beams-C_2026-12-24.md`: `VERDICT: GREEN`, `HOLD` or `RED` on line 1; `BRIEF: held` or what was wrong in it on line 2; what is skipped and where; the largest difference in the four pairs; the changelog line, for Harmonia, without his words. O's figure goes in when it is there; do not wait for it. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/c-l405-beams 70e0964655c945407f8c7896a8213a9a474d886f
Aim: handed on by 04:45; at 05:15 what stands.

BASE: C:/consonance-scratch/c-l405-beams 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/note_l405_card_research_2026-12-24.md; exo_memory/loop/framerate_swarm_2026-12-23/4_pixels_and_passes.md; C:/consonance-scratch/r-l405-land/app/home/world/hub/sun.js
NEXT: C hand_on exo_memory/handback/p-l405-beams-C_2026-12-24.md when the four pairs are the same picture
