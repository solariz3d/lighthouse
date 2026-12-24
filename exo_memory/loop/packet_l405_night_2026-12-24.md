# Packet L405, node night: pane C: the night he picked, look B

LAP: L405 — night: look B, drawn in his hub on the new land (graph L405)
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: C the night's light; P the new land's loading; B the Ring and A its three cars; E the rocks; O the hitches. The librarian keeps his page.

## His words
- **12-24 02:19, his pick, the last word:** "nah b is better". A minute before it: "A looks good, but i also like how B is a tad bit darker, maybe a mix between the two"
- 12-24 01:48: "the lighting at day looks rlly good, but nighttime is lack luster, not BAD, but not as good"
- 12-14 04:02: "i actually dont like the post processing effect it makes the dark not rlly dark, i dont like that"
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"

## Make
**A night with the day's quality: a cool moon as the one strong light, real dark beside it, and the hub, the dam and the lamps warm in it.** Its test is his eye, on the same five views beside the B he picked.
Start from `C:/consonance-scratch/lib-night-out/look_b.patch` (on 99f0265): exactly what he saw as B. Its numbers stay as they are, and nothing you add makes the picture brighter as a whole. `look_a.patch` and `look_mix.patch` are not used. Then, in this order:
1. **The hub's warm light on the sand is the hub's own.** The patch has it as one round spot by the clock. It comes on with the ring of light inside, and falls through the openings, so the sand shows them.
2. **The sand near the eye has shape under the moon.** In view 5, in A and in B alike, it is one flat grey. By day the ripples do it: find why the moon does not draw them before you add anything.
3. **The brown band behind the far ranges** in view 4 goes: `farBand` still mixes in a warm colour by night.
4. **A thin moon, and none:** B is dark already, so look at this first. Darker still, carried by the hub, the lamps and the stars; never brown, never plain black.
The day and the dusk stay as they are: he likes them.

## Know
- By day the haze is 0.64 and the sand 0.49, so far land fades lighter. By night the haze was brighter than the sand under a full moon (0.058 against 0.021): that was the flatness.
- No step that lifts the darks, and no new pass over the picture: see his 12-14 word.
- The hub inside takes the same moon through `hub/sun.js`: one look inside at night, with cars.
- He walks this at 240 frames: no new draw, no new light with a shadow. If the shader grows by more than a few terms, say so.

## READ FIRST (under `exo_memory/`)
`loop/map_night_b_2026-12-24.md` whole; the pictures `C:/consonance-scratch/lib-night-out/now` and `b` at full size; `research/frame_rate_standards_and_beyond_2026-12-23.md`, its head.

## Yours
`outside/sky.js`; in `outside/desert.js` only `clNight`, `lit`, `farBand` and what the ripples need; in `roadside/index.js` the one number `POWER`; `hub/sun.js` if the night inside needs it. P, O, E and B write elsewhere in `desert.js`: keep your lines few.

## How
- Code: new worktree `C:/consonance-scratch/c-l405-night`, branch `c-l405-night`, from P's `99f0265` in `C:/Users/zackn/Downloads/t180-track-builder`. **Never pushed to T-180.** Hand-back: your worktree `C:/consonance-scratch/c-l405-rec`. Commit all before you hand on.
- Pictures by `C:/consonance-scratch/lib-night-out/night.cjs` into `C:/consonance-scratch/c-l405-out/night`: its five views, then one each of a thin moon, no moon, inside at night, and dusk at 3 degrees. Open them at full size. Then on the board: `NIGHT READY: <folder>`, and one line on what looks weakest.
- Your touched tests once: `world-daylight`, `world-desert`. No new test file. A number in a test that only wrote down the old night may follow the new one: name it.
- **The laptop:** browsers only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, one at a time, muted, titled `zz-headless-test`; not at 80 degrees or over; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe`. P's timing holds come first: under one, write only.
- If he drops numbers from your shots meanwhile, those come first.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
`exo_memory/handback/p-l405-night-C_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; `BRIEF: held` or what was wrong in it on line 2; what makes the night now; what looks weakest; the MAP.md and changelog lines, for Harmonia, without his words; your line for `exo_memory/map/C.md`. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/c-l405-night 7656298362f25954c2725d46e083861ac0e9c148
Aim: pictures by 03:20, handed on by 04:00. At 04:15 hand on what stands: what is not better than plain B comes out, and you name it.

BASE: C:/consonance-scratch/c-l405-night 7656298362f25954c2725d46e083861ac0e9c148
SOURCES: exo_memory/loop/map_night_b_2026-12-24.md; C:/consonance-scratch/lib-night-out/look_b.patch
NEXT: C hand_on exo_memory/handback/p-l405-night-C_2026-12-24.md when the pictures are taken and looked at
