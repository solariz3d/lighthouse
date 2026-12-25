# Packet D830, node depth: pane B: far things stand still

LAP: D830 — depth (graph D830)
TIER: check it — seen at once: yes; cheap to undo: yes
Your two engines and the bangs (D827, 1eeb68b3) stand and wait for their page; this is a piece beside them.

## His words
10:24, in the hub on today's build: "the top of the grand stands in the back in out of the gate, to the ring are glitching out, and you can see parts of the canyon that look like frequency sharp spikes rather than natural formation" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_far_flicker_and_needles_2026-12-25-D.md:3). Yours is the first half; the spikes are Alpha's (D831).

## What must come out
**Looking out of the gate, the grandstand's roof stands still, and so does every other far thing.**
What was checked: the hub's camera sees from 0.1 m to 12,000 m (`themes/og.js:192`, `themes/solar_carpark.js:38`) with ordinary depth, so at the grandstand, 3,600 m off, two sheets less than about 7 m apart cannot be told from one another; its solar cells stand 0.2 to 1.3 m over the roof. That this is what he saw is inferred.
The mend to try: `reversedDepthBuffer`, set where the renderer is made (`world.js:210`), with 32 bits. Our three.js (r187, `app/vendor`) has it in the WebGPU renderer's own code; the pages on the web do not say so plainly, so look in both.
1. First the switch alone, then go through every file that reads, compares, clears or offsets depth: some 55 under `app/home` name it. `hub/depth_first.js`, `hub/sun_shadow.js`, `kit/shadow.js`, the disc's mirror and the reflection (`themes/og.js`), the post's own passes come first.
2. Mends made for this one trouble (`grandstand/far.js` `LIFT`, `base/far.js:19`, `cliffs/far.js:14`, `solarfarm/far.js:52`, `farms/night.js:37`): leave them in. Name those that could go.
3. The builder's preview has a renderer of its own and draws this land (`preview/renderer.js` `drawLandDepth`): see that it still works, and do not switch it.
4. If it breaks too much, say so early, with what broke. A nearest distance of 1 m where nothing stands closer is the weaker way, and not enough by itself for that roof.
**Wrong if** the roof still flickers from the gate; or a shadow, the mirror or the reflection is lost.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_far_flicker_and_needles_2026-12-25-D.md, part 1; C:/consonance-scratch/lib-from-L-1225/spikes/gate_view.png; three.js's own documentation of the switch and its WebGPU code in `app/vendor`; on T-180 8c666d18 the files and lines above. (The other two on its list, C:/Users/nname/Desktop/lighthouse/exo_memory/research/canyon_skylines_2026-12-23.md and C:/Users/nname/Desktop/lighthouse/exo_memory/loop/leads_d780_teeth_2026-12-23.md, are for the spikes.)

## Yours
In `app/home/world/`: whatever reads depth. Others are at work there: in `world.js` change only the renderer's line and what depth needs, for Alpha and Charlie have lines in it; `themes/og.js` and `themes/turbine.js` are Charlie's this hour and `hub/shell*.js` Alpha's, so a change there is small and named in the hand-back. Never `outside/land*`.

## How to work
- Code: `C:/consonance-scratch/b-d812-begin`, clean and landed: `git switch -c b-d830-depth 8c666d186c18ab016452684a19b35ffa30ae995f`. Hand-back: `C:/consonance-scratch/b-d808-learn-rec`: `git switch -c b-d830-depth-rec 27f51e7a700ca77c3399354ba904d937eacad435`.
- **He is in the hub now: reading and code only,** a syntax check is fine. When it stands, commit, post one row and end your turn. Do not hand on yet.
- **When the chair rings:** D827's page first. Then this: from the gate toward the grandstand, before and after, near and far, day and night, the eye moving slowly, since a flicker does not show in a still; the car select with its mirror, a shadow, the reflection. One sheet and one short film in `C:/consonance-scratch/b-d830-out/`. Then the tests that read what you touched, and the frame time before and after. Heavy work through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, ending by itself within 6 minutes. Browsers muted, titled `zz-headless-test`, `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`; stop if his `t180-track-builder.exe` or `acs.exe` is there. Never close those.
- No helpers, and spare the reading. No new worktree: C: has 62 GB free and the limit is 60. Delete nothing but your own scratch. Push nothing, install nothing.
- T-180 is public: no lap ids, room paths or his words in code or commits. `MAP.md` lines for new files go in the commit on the code branch.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.

## Hand-back, after that
`exo_memory/handback/p-d830-depth-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN` (it can be merged), `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the sheet and the film; the list of what broke and how it was mended; the frame time; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/b-d812-begin 8c666d186c18ab016452684a19b35ffa30ae995f

BASE: C:/consonance-scratch/b-d812-begin 8c666d186c18ab016452684a19b35ffa30ae995f
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_far_flicker_and_needles_2026-12-25-D.md
NEXT: B post_board "D830 CODE STANDS" with the sha when it is committed; B hand_on exo_memory/handback/p-d830-depth-B_2026-12-25.md when the chair has rung and the film is made
