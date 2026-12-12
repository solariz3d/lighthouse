# L361 wheels: rebuilt from the car's own nodes, and all 14 cars looked at (pane A, 2026-12-12)

LAP: L361 — the wheels, his 17:08 / 17:09 / 17:11 / 17:13; the chair's orders 23:08Z, 23:09Z, 23:12Z, 23:14Z (the last supersedes the pivot patch)
TIER: check it — seen at once: yes; cheap to undo: yes. Under the four cuts: the two test files that name what changed, no sweep, no mutation, scans once on the diff.

Branch `a-l361-mirror2` at **85a9ed4** (85a9ed4cb5c87022…), one commit on top of db43b5d, which sits on a-l361-mirror2a 306415448.
Pushed: `git ls-remote origin a-l361-mirror2` → 85a9ed4cb5c87022a6d213b30eba0aa5cd868697. 5 files, +66 −106: `kn5car.js`,
`themes/mirror.js`, `test/world-kn5.test.js`, `CHANGELOG.md`, `MAP.md`. BASE: C:\Users\nname\Downloads\t180-fresh db43b5d4a.
It lands as one install with 306415448 and db43b5d (train 9 as the chair named it, now with this commit on top).

## What his complaint was, on train 8 (306415448, the installed build)
- Train 8 still turns the wheels by the old guess from the tyres' shape (the drum rule). Rendered headless on 306415448:
  - **car#4 (his "GRX"; car#5 is its active version, the same model).** The gold arm round the front wheel is torn in two, and
    half of it rolls with the tyre: the guess cut one part along the tyre's drum. Scratch only (the car carries a brand mark):
    C:\consonance-scratch\a-l361m-run\shots\b4_sheet.png, sha256 ea987415…
  - **car#8 (~~my match for the second car he named~~ wrong, it is car#14 / car#15, see below; car#9 its active version).** The parts inside the domed cover turn about the
    wrong axis, a disc standing sideways in the opening. Scratch only (livery text): shots\b8_sheet.png, sha256 7c5c99ba…
- On db43b5d (the node tree, not installed yet) both were already whole. The rebuild keeps that and removes the guess.

## The rebuild (his 17:13, the chair's 23:14Z spec)
- `kn5car.js` `assemblyOf`: only WHEEL_xx and SUSP_xx move. A mesh under a WHEEL_ dummy is that wheel's (it steers and rolls);
  under a SUSP_ dummy, the corner's swivel (it steers, never rolls); anything else, including a HUB_ dummy, is the body. The
  steer axis (`pivot`) is the vertical line through the WHEEL_ dummy's origin, where the swivel hinge stands (the source's
  suspensions.ini [FRONT] HJ0=SWIVEL_HINGE at 0, 0.4, 0 to 0, 0.6, 0 of the corner, read in place in lib-t180src 49d700c).
  A corner with no WHEEL_ dummy has no pivot, and its SUSP_ parts are the body's: it stays still.
- `themes/mirror.js`: the drum rule is deleted (`findWheels` from tyre roughness 0.88, `classify`, its constants and the
  HUB/SUSP pivot fallbacks, about 70 lines). `cornersOf` takes the tree only and names its still corners in `cs.still`; a still
  corner neither steers nor rolls. `wheelFn` is unchanged in form: a wheel part rolls about the dummy's x through its centre, then
  wheel and swivel yaw about the pivot; positions and normals both.
- Spin: the corner's speed along its steered heading ÷ r, as ordered. The 14 rad/s cap is removed (see the risk below).
- Kept: `wheelsteer.js` and its 6 rows, untouched.

## Checks
- Tests (checked): `node --test test/world-kn5.test.js test/world-wheelsteer.test.js` → tests 19, pass 19, fail 0.
  Red first: the pivot row changed to "through the wheel's centre, though its suspension sits 0.05 m inboard", and a new row,
  "a corner with no WHEEL_ dummy stays still: what hangs under its SUSP_ is the body, and so is what hangs under a HUB_", both
  failed on the old rule (11 of 13 passed) and pass on the new. `mirror.js` imports clean in node.
- Scans on the diff: keyscan 0 (control 20), email 0, credentials 0, the term list 0 of 12, cars 0 of 26; foldscan 0 on the added
  and removed lines (its one hit is in unchanged context, present at db43b5d); file names: 4 matches, all the product's own
  `kn5car.js` / `world-kn5` / `writeKn5`.
- The tree, all 14 (checked, read only from G:, `wheelprobe.cjs`): every WHEEL_ origin is within 3 mm of its own meshes' axle,
  every axle is the dummy's x (1, 0, 0), no car has a blurred-rim mesh, and every SUSP_ origin already sat on its wheel's centre
  (horizontal offset 0.000 m at all 56 corners, `tree-report.json`). So the 23:12Z cause (a pivot off the wheel making it orbit)
  does not occur on these 14; the pivot rule is now right by construction for a car where it would.

## The strips: all 14 on 85a9ed4, looked at (headless, `mwheels.cjs`, TAG r0…r13, 240 frames, below normal, no window)
Each sheet: the auto-spin at its first and last frame, a fast right-drag at five frames, and the front-left wheel close up at
three frames. Every run: no failure, no still corner, the hub's usual 6–10 pipeline errors (the pre-existing kind).

| car | looks | sheet |
|---|---|---|
| #0, #1 | rotor rolls inside a still pod; pod and wheel turn as one in the drag | evidence/r0_sheet.png (git-blob e8f65431…, sha256 987151d3…); #1 shots\r1_sheet.png sha256 cf7c34ed… |
| #2, #3 | purple tyre rolls; the white hub ring and the frame hang under SUSP_ and hold, as AC moves them | evidence/r2_sheet.png (git-blob 96ea8877…, sha256 eb851f90…); #3 sha256 0db0bf03… |
| #4, #5 | the gold arm holds whole, the tyre and rim roll inside it; at −118° in the drag the arm and wheel stay one pod | scratch: r4 sha256 c6172c87…, r5 4765eb38… |
| #6, #7 | the green swivel holds, the tyre's sidewall lettering moves frame to frame | scratch (livery text): r6 f3feb2b9…, r7 3db28866… |
| #8, #9 | the domed cover holds and turns with its wheel | scratch (livery text): r8 56082279…, r9 a093b82a… |
| #10, #11 | the blue swivel box holds, the tyre lettering moves | scratch (livery text): r10 8a8bb897…, r11 66f92b8d… |
| #12, #13 | the striped fender turns with the steer and never rolls, the tyre rolls under it | scratch (livery text): r12 6c23b8f9…, r13 051fbbd8… |

Scratch sheets are at C:\consonance-scratch\a-l361m-run\shots\<tag>_sheet.png. No car looks wrong on 85a9ed4.

## Names
- "GRX" is car#4 and car#5 (the folder and the car's own name both say so; matched in scratch, printing slot numbers only).
- ~~The second car he named at 17:08 matches no car's folder, name or file. I took car#8 / car#9, the only car whose name
  starts with "ma". That is a guess; if he meant another, all 14 are above.~~ **Wrong (corrected 23:29Z, chair 23:23Z):** the car
  is in his AC, as two folders (labelled car#14, car#15 here). My scratch renderer's filter dropped every folder carrying the author
  tag D707 excluded, and both of these carry it, so they were never among the 14. See the next section.

## The car he named at 17:08 (car#14, car#15), added at the chair's 23:23Z
Rendered headless on 85a9ed4 (TAG m6v0, m6v1; 240 frames, below normal, no window, CORRECTNESS=1), and car#14 once on train 8
306415448 (TAG m6b0), the build he saw. Both exit 0, 23 shots each on 85a9ed4 (16 on train 8, which has no close-up). No still corner;
all four corners come from the tree. TabProxyWindow 0 before and after; 0 bench Chrome left. The two folders draw the same.
Picked in scratch by a folder match (`MATCH`, an env switch added to the scratch renderer and probe); no name printed.
D707 said not to use that author's cars; the chair's order named this one, so it was rendered in scratch only, and nothing of it
is committed.
- **The nodes** (`wheelprobe.cjs`, `m6probe.cjs`, numbers only): r 0.389 m at all four, origin on the axle (radial offset 0), axis x,
  0 blur meshes. Per corner, 4 meshes under WHEEL_ (tyre 0.78 m, rim 0.55 m, two small hub discs) and 4 under SUSP_: a flat cover
  plate, two wheel-sized shells, and **a half-shaft** (0.83 m long, 0.16 thick, reaching inboard from the wheel centre). All four
  corners have one. None of the other 14 cars has a part like that under SUSP_.
- **Train 8 (what he saw):** the cover plate and shells roll with the tyre, so the wheel reads as a different star or propeller in
  every frame of the spin (scratch `shots\m6b0_auto_strip.png`, sha256 67e54e09…; drag `m6b0_drag_strip.png`, sha256 b7451571…).
  That is his "hallucinating movement", the same fault as car#4 and car#8 above.
- **85a9ed4:** the cover and shells hold and steer, and only the tyre, rim and hub discs roll (the rim's holes move frame to frame,
  the cover does not). Sheets: `shots\m6v0_sheet.png` sha256 c4bbe2f4…, `m6v1_sheet.png` sha256 a46df377….
- **Where it differs from the other 13: the half-shafts.** They hang under SUSP_, so by the order they turn with the steer about
  the wheel's own centre line. The mirror steers every wheel to its travel, about 50° on the turntable and −67° to −133° on the
  front pair in the right-drag (`m6v0_drag_strip.png` sha256 dacd7f6c…). At those angles the shaft swings with the wheel. It shows
  as a dark rod across the hub in the close-up (`m6v0_mount_strip.png` sha256 75022233…), and past about 100° it pokes out of the
  bodywork beside the wheel (drag frames 5–6). In AC that shaft turns only through the front steering lock, and the rear ones do
  not turn, so he would not see it there. This is the rebuild doing what the order says, on a car whose model put a shaft under
  SUSP_. Not changed: it is his eye's call. The plainest fix, if he wants one, is to leave a SUSP_ mesh that reaches inboard past the tyre's inner face on the body
  (it stays still); that brings back a geometry rule, which the 23:14Z order removed, so it is the chair's to order.
- The shots carry the car's livery marks, so they stay in scratch, cited by path (C:\consonance-scratch\a-l361m-run\shots\).

## The half-shaft held on the body (chair 23:30Z, librarian 23:29Z): a-l361-shaft d9a616f
- **Branch** a-l361-shaft from builder main 904b44621, one commit **d9a616f** (d9a616f1ebef583ec49f6e783a7b0f2b9312b486), pushed.
  Four files: `app/home/world/kn5car.js` `assemblyOf`, `app/test/world-kn5.test.js`, CHANGELOG.md (Fixed), MAP.md (one clause).
- **The rule as worded caught too much, so I tightened it; the librarian's and his to veto.** Measured on all 16 folders by label
  (`shaftmeasure.cjs`, scratch): "a SUSP_ mesh reaching inboard past the tyre's inner face" holds 4 to 66 meshes on every car
  (car#0/1 12, car#2/3 66, car#4/5 4, car#6/7 4, car#8/9 8, car#10/11 4, car#12/13 12). Those are the covers and pods wider than the tyre,
  past both faces by about the same 0.07–0.23 m, and in AC they steer. The rule shipped: **past the inner face by more than the tyre's
  own width.** Inboard is toward the middle of the wheels' origins; with wheels on one side only, or a tyre with no width, nothing is held.
- **Count by label, what the shipped rule holds** (`heldcount.cjs`, scratch, per corner LF/RF/LR/RR): car#0–car#13 **0/0/0/0**
  each; car#14 and car#15 **1/1/1/1**, meshes #48, #52, #56, #60: the four half-shafts of the 17:08 section. Margin: the shaft
  reaches 0.788 m past a 0.512 m tyre (1.54 widths); the furthest anything reaches on the other 14 is 0.51 of its tyre's width (car#8/9).
  The other 14 cars' tags are therefore unchanged, mesh for mesh; their SUSP_ meshes still steer.
- **Tests (check it, under the four cuts):** world-kn5 gets two rows: a shaft each side (LF inboard −x, RF +x), a cover past both
  faces and a stub 0.19 m past a 0.2 m tyre; the shafts hold, the cover and stub steer, and with wheels on one side only nothing is held.
  Red before the change (the shaft read 5, `held` undefined); after, `node --test app/test/world-kn5.test.js app/test/world-wheelsteer.test.js`
  21/21, exit 0. No sweep, no mutation.
- **The strip, looked at** (headless, `mwheels.cjs` TAG m6s0, car#14, 240 frames, below normal, no window; TabProxyWindow 0 before
  and after; exit 0, 23 shots, the one 404 as before). Drag strip `shots\m6s0_drag_strip.png` sha256 1c5b3f0a…, side by side with
  85a9ed4's `m6v0_drag_strip.png` sha256 dacd7f6c…, same steer angles (F −66.7° to −133.4°): the dark rod beside the front wheel in
  frames 5–6 is gone, in every frame; the wheel, its red cover and the body read the same. Close-up `shots\m6s0_mount_strip.png`
  sha256 5eaf925a…: no rod across the hub; the cover and M shapes hold, the rim's holes roll.
- **What it does not do:** the held shaft now stays still even through the front lock, where AC turns it a little. At 50° to 133°
  that is the right trade; at a real lock it is a few degrees of a part mostly hidden behind the wheel.
- Scans on the diff's 55 added lines: keyscan 0, email 0, credentials 0, file names 0 (the hits are `world-kn5`/`writeKn5`, code
  names), terms 0/12, cars 0/26, fold 0/10.

## Risk, registered
- **The roll is now uncapped.** At 20 m/s a 0.38 m wheel turns about 54 rad/s: about 52° a frame at 60 fps, 21° at 144 Hz.
  A rim with 5 spokes repeats every 72°, so at 60 fps it can read as turning slowly backwards (the wagon wheel). The old cap
  (14 rad/s) was there for that. If he sees wheels running backwards at 60 fps, the fix is one line in `steerWheels`: cap the
  rate again (it was WMAX 14).
- **Falsifier:** he looks at train 9 with this commit and a wheel part of any of the 14 rolls that should not (or holds that should
  roll), or a pod comes apart in a drag. Then the cut between WHEEL_ and SUSP_ is not what the model shows, and the next step is
  that car's node list, read by label.

## Unwelcome outcome
- On these 14 cars the rebuild draws exactly what db43b5d drew, apart from the roll rate: the pivot already sat on the wheel and
  the drum was used by none. What he called bugged out is train 8's guess, and db43b5d already removed it; it is not yet installed.

NEXT: P land a-l361-shaft d9a616f when the librarian has read the half-shaft section of this hand-back
