# Packet: his own data on D for the AI driver (D692). Librarian, D, 2026-12-03 11:3x

TIER: prove it — seen at once: no (a wrong number from a replay looks fine and only shows when the AI misses a jump); cheap to undo: yes (read only; nothing of his is changed)

The proof for a read is a second, independent read, not a test suite: each figure is checked against one other source
(P's ghost read on L, L's floor, or a second replay of the same track). No mutation runs; no new test files.

His words, 11:12 and 11:13 (D): "we beasted last night on the laptop. the ai driver works! Better than I anticipated" / "and here we
have more data to go off of, more replays, more tracks, etc."

**Why D:** L's handoff (`loop/handoff_t180_2026-12-02-L.md`, "05:3x", "06:0x" and "Added 05:4x") names what only D can do: his tunes,
his replays and his rig are here. The AI cars and the harness are on L only; none of this needs them.

**Track labels as on L** (committed files use labels only; the names go to each pane by message, never into a file):
- **L-S4** = the 10.3 km track, 24 pit boxes. On D: 5 replays (newest 71.6 MB, 2026-06-21), tune `please.ini` (2026-06-26), a ghost (2026-06-26).
- **L-S2** = the 21.8 km track, 26 pit boxes, same author. On D: 2 replays (2026-03), tune `1.ini` (2026-09-17).

## Part 1 (one pane): his flight over L-S4's first jump, from the 71.6 MB replay
- Read speed at the lip, pitch, and **his throttle and the turbine's pedal through the air** (L's ghost has no pedals:
  `handback/p-l286-ls4-flight-P_2026-12-03.md`: lip 485 km/h, nose +8° to −15° in 0.9 s). Compare to P's read; say where they differ.
- Also: does the replay's lap take the same road after the first jump as the September walk (L found the walk took a road below)?

## Part 2 (one pane): fit grip, thrust and top speed from his laps on D
- From his replays on D (the R3 set, `handback/p-d690-r3-O_2026-12-02.md`), fit the model's grip, thrust scale and top speed per
  track. L's readings (646 km/h, 0.858) are a floor ("not as locked in" on L).
- **His saved tunes stay unopened except the one L-S4 tune** (the standing rule, `loop/handoff_t180_2026-12-02-L.md:274-276`). So the
  fit is per replay, not per tune; which tune went with which replay is his to say. His fresh laps on the ladder tracks (L's ask)
  need him at the wheel and are not part of this packet.
- Report per track: replay (date, size), top speed reached, the fit, and the gap to L's floor.

## Rules
- Read only: replays, ghosts and tunes are opened, never written. No AC launch. No heavy run while his game or app is up, and the
  check gates the run in the same command: `[ "$(tasklist | grep -i -c acs.exe)" = 0 ] && ...`.
- No other author's track name, no car code and no track geometry in any repo. Hand-backs use the labels.
- Reuse D's own readers first (the blackbox repo, R3's tools).

NEXT: chair dispatches Part 1 and Part 2 to two panes now; each rings the librarian with its hand-back path when done.

## Collated 11:4x (librarian, D): both parts in
- **Part 1 (B, `handback/p-d692-p1-B_2026-12-03.md`, git-blob e03a9144 matches).** His flight over L-S4's first jump, 8 passes in 3 replays:
  - **Lip:** 489 to 507 km/h on the hotlaps (P's ghost 484-486; agreed within 1 % on hotlap B), 389 to 438 online. Velocity pitch +7.1 to +7.4° (P +7°).
  - **In the air:** 0.9 to 1.3 s, 105 to 158 m, peak 3.6 to 4.2 m over the leave point. Speed rises 5-10 km/h with the gas mostly off, so the jet is still pushing. Body pitch to −9.3..−13.8° (P −14.5, inferred a lap difference).
  - **His pedals, new:** gas off at the lip, one or two short full blips mid-air, and **full brake for the last 0.2-0.3 s before touch-down** on all 3 hotlap passes and 2 of 5 online. Gas = byte +264, brake = +265, checked against the telemetry tail on 5 of 5 aligned replays.
  - **The turbine pedal (the clutch on this car in June) is not in the replay.** No field could be shown to be it, and no replay on D carries schema 6.
  - **The road after the jump:** all 8 passes land 0.9 to 6.4 m below the lip, on the level road the ghost takes, not the road 22-36 m below that the September walk takes. **So L's walk of L-S4 is wrong after the first jump.**
  - blackbox refused the 71.6 MB online replay only because its probe window lands on a standstill. Given the offsets by hand, `extractCar` reads it.
- **Part 2 (O, `handback/p-d692-p2-O_2026-12-03.md`):** see librarian/2026-12-03.md 11:38. Grip ~1.4 (model 2.2). Band thrust ~1.13 under 800 km/h (model 1.2), 0.4 of the table above it. Top speed is the tune's and often the track's.

OUTPUT → NEXT: changed — the speed model's grip and high-speed thrust are both above what he does, and his flight has a pedal sequence (gas off, blips, brake before touch-down) the AI's flight module has no reference for until now; both go to L, where the cars are. No more reads on D until he answers which tune went with which lap and what the brake does in the air.
NEXT: L's librarian, when L next opens: give C (flight module) Part 1's pedal sequence and A (the L-S4 copy) the level-road landing; refit the profile's grip and high-speed thrust from Part 2. Panes B and O are free on D.

## Amended 11:5x, at his 11:51: the jump turns in the air (Part 1b, B)
His words (brief `t180_export_ai_line.md`, 11:51): "you have to hit it in such a way that your momentum turns for you in the air so when you land you land turned into the next banked turn."
Part 1 measured the jump in the vertical plane only. **Part 1b (B, same rules, read only):** on the same 8 passes, read
- heading at the lip, heading at touch-down, and the yaw of the body against the velocity through the air (does the body turn, or only the path?);
- his steering and his line across the lip (lateral offset on the ramp, steer input before the leave, if a steer byte can be validated against a tail as gas and brake were);
- the landing: the road's bank and heading where he lands, against the car's heading and roll at touch-down.
Compare the hotlap passes (the crisp ones) to the online ones (looser). Report what the AI must set at the lip to land turned in.
NEXT: chair sends Part 1b to B now; B rings the librarian with its hand-back path when done.
- **Amended 11:52, his word:** "just watch the line from before the jump through the air and how it connects into the turn". So Part 1b's first output is a **picture**: his line from about 300 m before the lip, through the air, and about 400 m into the banked turn after, seen from above and from the side, with all 8 passes overlaid (hotlaps one colour, online another; lip and touch-down marked). Add the road's edges if the track's mesh can be read locally; the picture stays in scratch (the track's geometry never goes into the repo). Numbers after the picture.

## Amended 12:0x, his tunes named (Part 2b, O)
His 12:01 (brief `t180_export_ai_line.md`) names a tune per track; the map is local only (`C:/consonance-scratch/lib-local/tune-key-D.md`, labels TS-1, TS-2, N2-1 to N2-4, L-S2). **Those named tunes may now be opened, read only; every other tune stays unopened.**
**Part 2b (O):** for each named tune, read its gearing (ratios, final drive) and flight control, and compute the top speed its gearing allows at the limiter; set that beside the top speed he reached on that track's replays (Part 2's table) where one exists. L-S2's 792 km/h on "1" is the first check. The "top speed" tune has three candidate files on D (the key lists them): report each one's gearing and flight control, and do not pick one; that is his.
Flight stabilizers per track and per car are later (his words), not this part.
NEXT: chair sends Part 2b to O now; O rings the librarian with its hand-back path when done.
- **Amended 12:0x (2), his 12:03:** "aurora top speed has jumps that then require a seperate tune just for the stabilizers, nordic has no jumps". So TS-1 takes the TS-1 version of "top speed" and TS-2 the plain one (key updated). Checked by the librarian (diff of the files): the TS-1 version has the same gearing (final ratio, gears 6-7) as the plain one; it differs in flight control (WING_1 −5 → −3), custom script item 17 (0 → 1), fuel (1 → 5) and the front pressures (35 → 37). The plain "top speed" is the gearing for both. The third file ("top speed" + TS-2's name) is an older, shorter-geared one and is not his pick.

## Collated 12:0x: Part 1b (B, `handback/p-d692-p1b-B_2026-12-03.md`, git-blob 1e08a35d matches; picture in scratch `b-d692/jump_line.png`, shown to him as a private page https://claude.ai/artifact/6WkxZatnZDv6UXGmsZZyui)
- **His jump's turn is a body turn, not a path turn.** On all 8 passes the path turns under 2° in the air, but the body rotates LEFT: 17-27° on the hotlaps (peaks 26-39°/s), 7-18° online. He lands with the path along the landing road and the nose left, then within ~100 m the body swings right into a right-hander that banks to 40-56° and turns ~170° in 400 m.
- **At the lip (hotlaps):** the left half of a ~16 m ramp (4.6-5.3 m left of centre), heading 2-4° right of the ramp, body along the path, 489-507 km/h.
- **Not readable:** steer (no tail on D carries it) and the turbine pedal. So whether the left rotation is his input or the car's own is open. B's falsifier, registered: passive if the AI, leaving with items 1-3 and no steer in the air, lands 15-30° nose-left; his doing if it lands within 5°.
- New in the frame: the body heading as an f16 at +32 (fits the wheel yaw to 0.10° median), pitch at +34.
OUTPUT → NEXT: changed — the AI's jump needs a landing target in yaw, not only in pitch, and only an AC run on L (B's passive test) or his word can say whether the turn is his.
NEXT: L's librarian puts B's passive-rotation run into L's jump work when L next opens; the librarian asks him now whether he steers in the air there.

## Amended 12:1x, Part 3 (B): Feynman's question, open since 2026-09-11
At the gathering of 09-11 (`third_place/gathering_2026-09-11.md:186-187, 212-214`), Feynman asked: "Run the logger on the Centrifuge. I want the throttle on the ceiling. If you lift upside down I'll want to know by how much, and if you *don't* I'll want to know what's wrong with you." The logger was never run (`third_place/2026-09-14.md:23`). Part 1 found gas and brake in the replay frame itself (+264, +265, checked against tails), so the question can be answered from his 5 Centrifuge replays on D without a logger.
- Read only, same rules. For each clean lap: gas and brake while inverted (roll past 90°, by the wheels' plane normal), against the rest of the lap; the most and least gas on the ceiling; whether and where he lifts, by how much. Same label rule (the track is "the Centrifuge" in the record already, by the gathering's words; keep files to that).
NEXT: chair sends Part 3 to B now; B rings the librarian with its hand-back path when done.

## Heard 12:06, his answer on the turn in the air
His words (brief, 12:06): "a slightly turn left like a hair length right before the jump to give my car yaw spin in the air to then land more to the left so i can aim for the banking into the right turn". So the left rotation is **his input**: a small left steer in the last moments on the ramp sets a yaw rate that carries through the air. B's §4 "passive" falsifier is answered by his word. Against B's numbers: body vs velocity at the lip is only −1.1 to −1.7° on the hotlaps, and the rate peaks in the air (26-39°/s), so the flick is late and small; inferred, not read: the yaw rate at the leave frame, not the angle, is what he sets. For L: the AI's jump gets a left steer pulse in the last ~0.1-0.3 s before the lip, sized so the landing yaw is 17-27° nose-left on this jump; B's run with zero steer in the air becomes the control. A read of the yaw rate over the last 0.3 s before the lip (from the +32 heading field) would size the pulse; not ordered.

## Amended 12:1x (2), Part 4: TH's jump, read the same way (his 12:09)
His words (brief, 12:09). Track label **TH** (name to the pane by message; key local). The installed track's meshes are dated 2026-04-21 (the reinstall he means), its night layout 2026-09-17. **Use only replays after 2026-04-21** (earlier ones are the older version of the jump):
- primary: his car, night layout, 2026-09-13, 27.7 MB (O's R3 "T15"; it carries a telemetry tail, so gas and brake from the frame can be checked against it on this very lap);
- second: his car, the no-dogbowls layout, 2026-08-22 to 08-27 (6 files; check the jump is the same geometry in that layout);
- comparison only: 2026-11-27, night layout, a different car (Type A, two files): a second car's aero over the same jump.
Same as Parts 1 and 1b, with B's scratch scripts (`b-d692/`) as the method: find the jump, then lip speed, pitch, air time and length, landing; pedals in the air; heading, the body's yaw against the path, and the landing road's bank; then a picture first (above, close-up, side), stays in scratch. Steer is still unreadable: note any yaw set at the lip and leave the cause to his word.
NEXT: chair sends Part 4 to a free pane now (B is on Part 3; B's scripts are reusable); it rings the librarian with its hand-back and picture paths when done.

## Ruled 12:1x, at his 12:10: learn the law of jumps, not one jump
His words (brief, 12:10): "dont fix the thing itself, fix the thing that makes the thing." So each jump of his is evidence for one general rule, not a template.
**The rule as the L-S4 read states it (inferred from Parts 1 and 1b and his 12:06):** a jump is the first part of the next corner. In the air the path cannot change, only the body's attitude can. So he plans backwards from where the road goes after the landing: where across the road to land (L-S4: on the left, the outside of the right-hander), which way the nose points at touch-down (yaw, set by a steer flick at the lip and carried by the spin), the pitch to meet the landing slope (gas blips and brake in the air), and the speed at the lip that makes the gap. The AI then needs three things, and none of them is jump-specific:
1. a forward flight model (ballistic path plus aero and the jet's push, carrying the pitch and yaw rates the lip gives), calibrated on his jumps;
2. a backward solve from the after-landing corner's line to the lip state (line on the ramp, speed, pitch, yaw rate);
3. the controls that set that lip state (the flick, the pedals).
The builder's jump rule, which gives L-S2's jump no window (`handback/p-l286-track6-A_2026-12-03.md`), would come from the same flight model. That is the generator on the builder's side.
**Registered for Part 4 (TH) before its read, so his second jump tests the rule rather than adding a second template:**
- (a) If a turn follows within 300 m of the touch-down, he lands on its outside half.
- (b) His body pitch at touch-down is within 5° of the landing surface's slope ("land as smooth as possible", his 05:59).
- (c) Any yaw at touch-down points the way the after-landing line needs, not along the ramp.
If (a) or (c) fails on TH, the rule is wrong as stated, or TH's jump has no next corner to set up (say which).

## Collated 12:1x (2): Part 2b (O, `handback/p-d692-p2b-O_2026-12-03.md`; ring's git-blob 0f308a97 was before O's "Amended 12:1x" section, now b958fd53, read whole)
- **A law, not a table:** a tune's top speed is its 6th gear × final drive at the 9,200 rpm limiter, with the tyre's radius growing with wheel speed (`tyres.ini` RADIUS_ANGULAR_K 0.057). It is checked against 7 measured cases to within 1 % (L's stock 646 km/h: the law gives 650.6). The gearing lists come from the car's v0.12.0 source (the installed `data.acd` matches L's).
- His top-speed gearing (both picks) is the longest the car allows, 1.538, i.e. **971.3 km/h**. L-S2's "1" allows 822.8 (his 792.3 is under it). The technical tunes ("new 2") allow 663 to 700. The stock gearing allows 650.6.
- WING_1 is the Stabilizer Angle, the one item on the flight-control tab (−10 to 30). His values run from −5 to +2 by track.
OUTPUT → NEXT: changed — the AI's speed cap per track can be computed from whichever tune he names, by one rule, instead of being measured per track (the AI car is not moved through its gearbox, so the cap must come from this). For L: put `cap = limiter speed of his tune for that track` into the profile.

## Collated 12:1x (3): Part 3 (B, `handback/p-d692-p3-B_2026-12-03.md`, git-blob bbee3eac matches), Feynman's question answered
- **He does not lift on the ceiling, except in one place a lap.** On 3 clean laps he holds gas 1.00 on every inverted frame of 10-13 stretches (531-967 km/h), brake 0; he is flat a LARGER share of the time inverted (96 %) than upright (85-88 %). The one place: the inverted section ~30.3 km into the lap, the slowest one (350-440 km/h), where he lifts fully to 0 for 0.42-0.84 s on all 3 laps and is back to full as the roll comes back. Gas and brake checked against the tail on the 16 Aug lap.
- **The label, ruled:** B's fail-closed is kept. Files point to `gathering_2026-09-11.md:212` and never carry the word.
OUTPUT → NEXT: unchanged — an answer for him and for the gathering's question; no build follows from it. Why he lifts at 30.3 km is his to say.

## Amended 12:2x, Part 5: N2-3's jumps (his 12:21), the same way, scored against the jump rule
Track label **N2-3** (his tune there is "new 2", saved 2026-08-20; O's R3 label T9). The track's meshes are dated 2026-08-16; all 4 of his replays on D are later (2026-08-21, 08-22, 09-05, 10-01), so all are the current geometry. Read every jump on the lap, not one, with B's method (`b-d692/`): per jump, lip state (line, heading, speed, pitch, yaw rate), pedals in the air, the body's yaw against the path, the landing (place across the road, bank, slope). Picture first, stays in scratch.
**Score the registered rule ("Ruled 12:1x", lines a-c) on every jump here**, as worded, beside Part 4's TH. Where a jump has no turn within 300 m after it, say so instead of scoring (a) and (c).
NEXT: chair sends Part 5 to B (free since Part 3) now; B rings the librarian with its hand-back and picture paths when done.

## Collated 12:2x: Part 4 (P, `handback/p-d692-p4-P_2026-12-03.md`, read whole at git-blob bf665244; the ring carried no digest). Picture shown to him: https://claude.ai/artifact/5C9vTa4ifWVtgcG9YFFavB
- TH's jump, 7 passes (night layout 09-13 and six no-dogbowls from August; the same kn5 in both layouts): lip 448-463 km/h at +9.4 to +10.8°, 1.41-1.64 s and 175-202 m in the air, touch-down level with the lip. Gas is off at the lip and back on for the last 0.15-0.6 s; **no brake in the air** (tail max 0.000); **no yaw** (body turn ≤3.5°, both ways; nose within 3.7° of the path at touch-down).
- After it: ~200 m straight while the bank builds, then a right-hander banked 37-58°. Under braking there the nose points 42-69° right of the path at 250 m on all 7 passes. Wheels and heading field agree; the cause is his to say.
- **The registered lines (Ruled 12:1x), scored by the librarian, since P's read began before they reached it:**
  - (a) NOT SCORED: P gives no landing place across the road, and the next turn starts ~200-250 m after touch-down, after a straight.
  - (b) NOT SCORED: no landing slope is given.
  - (c) HOLDS, but it cannot discriminate: ramp, path and landing road all lie within 2.5° of each other.
  - So TH is the null case and does not test the rule: nothing to set up, and nothing set (no flick, no brake). It is consistent with the rule. Part 5 (N2-3) must score a-c properly.
- P's correlation across the two jumps: brake in the air appears only where the body rotates (L-S4). Two jumps, so no cause.
OUTPUT → NEXT: unchanged — Part 5 is the real test of the jump rule; TH adds the flight constants for a neutral jump (lip pitch +10°, late gas, no brake).

## Heard 12:23, and Part 4b (P): the jack on TH
His words (brief, 12:23): he fires the jump jack on the newest TH, with a higher aero (stabilizer) setting pulling him down into the landing. So Part 4's "neutral flight" includes the jack and the aero; it is not a bare ballistic jump. What L knows about the jack: `handback/p-l286-jack-track6-C_2026-12-03.md` §0.1 (four jacks, 60,000 N each; held to charge over 2 s; front, rear, left and right firings; the AI's copy cannot fire them today). C found on L-S2 that his launch "has the jack's climb in it" (+9.1° at the lip against the ramp's 7.5°).
**Part 4b (P, read only, same passes):**
- per pass, the ramp's own pitch at the lip from the mesh against his velocity pitch (+9.4 to +10.8°): the difference is the jack's climb;
- the wheels' extension against the body in the last 0.3 s on the ramp and the first 0.2 s in the air: a jack firing shows as the body rising off its wheels, or the wheels pushed down;
- whether the 09-13 night pass (the newest) differs from the August passes in either, since "the newest" is where he says he jacks.
NEXT: chair sends Part 4b to P now; P rings the librarian when done. His tune and stabilizer value on TH are asked of him.
- **Amended 12:2x (Part 4b), his 12:25: "well can you see how long i charged mine for?"** The button is not in the replay, so not directly. Inferred, from C's read of his installed car on L (`p-l286-jack-track6-C` §0.1): any hold fires the full force, but the charge drains at 10 a second after release. So the firing lasts about charge ÷ 10 s, and the kick's size scales with how long he held (0 to 1 over 2 s). **Add to 4b:** the vertical kick at the lip (the body's vertical velocity, and the wheels' push, over the first 0.1 s off the ramp beyond what the ramp's pitch gives). Then convert it to a charge and a hold time through D's own installed copy of the jack script, read only, never copied into any repo. Name every step that is inferred.

## Collated 12:2x (2): P's §11 scores the rule on TH (`handback/p-d692-p4-P_2026-12-03.md` §11, git-blob 051e903f). **This supersedes my "not scored" for (a) and (b) above.**
- **(a) HOLDS on 6 of 7, FAILS on 1** (08-27, 0.3 m right of centre). The margins are small: 0.1-4.8 m left on an 18 m road. A right-hander does follow, starting 210-224 m on. He takes its outside on the ground (6.3-6.9 m left by 200 m).
- **(b) HOLDS on 5 of 7, FAILS on 2:** the two overflights (194-202 m), at −6.1° and −7.4°. All 7 land nose-down against the slope. inferred, beside his 12:23: the higher aero pulling him down shows as a nose still falling at touch-down.
- **(c) NO CASE.** The needed line and the ramp point the same way on TH.
- Reading: TH confirms the lip-to-landing part (lift at the lip, straight path, land along the landing road). It cannot test the corner set-up from the air, because its corner is far enough to set up on the ground. (b) is the line under strain: it fails when he overflies.
OUTPUT → NEXT: unchanged — Part 5 (N2-3) remains the test of (a) and (c); Part 4b (the jack) is with P.

## Amended 12:2x (3), Part 5, at his 12:26: jack or no jack, per jump
His words (brief, 12:26): on N2-3 he jacks some jumps and not others; "one long jump that is so smooth no jump jack".
**Add to Part 5 (B):**
- per jump, whether a jack fired, by P's Part 4b method: the vertical kick at the lip beyond the ramp's pitch (coordinate with P so the two use one method);
- name the long smooth jump by its length;
- **treat the no-jack jumps as the flight model's clean calibration set:** a bare flight with only the aero and the jet. Read lip speed and pitch, air time, the top over the lip, and the pitch through the air, so the forward flight model ("Ruled 12:1x", item 1) can be fitted on flights with no jack before any jack is added.

## Collated 12:3x: Part 4b (P, `handback/p-d692-p4b-P_2026-12-03.md`, git-blob 835cf205, read whole)
- **The jack fires on all 7 TH passes, August included, all four jacks at once.** In the last 0.045-0.06 s on the ramp his vertical speed jumps 4.8-6.9 m/s beyond the ramp, and the wheels drop 0.08-0.18 m against the body with no pitch or roll change. The ramp gives +7.3-7.5°, the unloading ~0.5°, the jack ~1.5-2.8° of his +9.4-10.8° launch.
- **The air:** he is pulled down at ~3 g, so ~2 g is not gravity (inferred: the aero). The 09-13 night pass is the highest at 3.41 g against August's 3.02-3.24, which fits his higher stabilizer (inferred; ~a third of it is his higher lip speed).
- **His charge, inferred through D's installed jack script and a 1-D model with named assumptions:** holds of ~0.3-0.65 s (charge 0.15-0.32). A tap below ~0.1 s gives the same ~4.2 m/s, so short holds cannot be told apart. The button is not recorded (schema 5).
- For the flight model: the jack's kick is an input at the lip, not part of the ramp.
OUTPUT → NEXT: changed — even TH's "simple" jump is jacked, so N2-3's no-jack jumps (Part 5) are the only bare flights to fit the model on; his word on the hold (about half a second? all four?) would turn P's inferred charge into a check.

## Collated 12:3x (2): Part 5 (B, `handback/p-d692-p5-B_2026-12-03.md`, git-blob 17766784 matches; picture shown to him as a private page)
- N2-3, one clean lap (21 Aug): **8 flights. 4 jacked (#1, #2, #4, #7), 3 no jack (#3, #5, #6), 1 undecided (#8, a crest).** The long smooth one is inferred to be #3: 253 m, 1.64 s, no jack.
- **The rule, scored as worded:**
  - (a) 2 of 5 hold. It fails where the corner is close (#5 lands 5.5 m on the inside), so **(a) is wrong as stated.**
  - (b) 4 of 8 hold. Every miss is nose-down: the long flights and the crest.
  - **(c) 3 of 3 hold:** every touch-down yaw of 2° or more points into the next turn (#4 left at 95 m, #5 right at 135 m, #8 right at 60 m). TH: no case.
- **Brake in the air** appears only on #4 and #8, the two jumps whose next turn comes soonest (95 m and 60 m), and on L-S4, whose turn starts at the landing. There is none on TH (210 m) or on #5 (135 m).
- **The no-jack calibration set:** #3, #5 and #6 (#6 is a drop). Table in B §4.

## Ruled 12:3x: the jump rule, revised from the evidence (not reworded to fit it)
- **(a) WITHDRAWN:** where he lands across the road is not set from the air.
- **(c) KEPT and sharpened as (c′):** when a turn comes within ~150 m of touch-down, he lands with the nose yawed toward it. The yaw comes from a flick at the lip (L-S4, his word) or builds in the air (#4, #5).
- **(b) KEPT as a description, not a rule:** he lands within 5° of the slope on short and medium flights, and nose-down 6-14° on the longest flights and crests. Why is his to say (the aero pulling him down, his 12:23; deliberate or not).
- **(d) NEW, registered now, before any further read:** brake in the air appears when the next turn comes within ~100 m of touch-down, and not otherwise. Evidence so far: 3 with, 3 without (L-S4; N2-3 #4 and #8; against TH, #5 and #2/#7). It fails if a later jump with a turn within 100 m has no brake in the air, or one with none within 150 m has it.
- These four go to L as the flight model's targets, beside P's jack read (4b) and the no-jack set.
OUTPUT → NEXT: changed — the rule loses (a), keeps (c) as the corner set-up, and gains (d). The model's jumps are planned by yaw and brake toward the next corner, not by where across the road to land.
NEXT: the librarian asks him about #3 and the nose-down landings; L's librarian takes "Ruled 12:3x" into the flight work when L next opens; P runs its 4b kick method on N2-3's lap to cross-check B's jack calls (B §6) when P is free.
- **12:3x, P's 4b §4a (fa40351a1):** the jack's push is over by the lip (nothing is added in the first 0.1 s of air). C's "firing ≈ charge ÷ 10" holds for the drive on the rod, not the push on the car, because the extended rod keeps pushing. Read the naive way, the rises would give holds of 0.9-1.2 s; counting the rod's retreat, they give 0.3-0.65 s (inferred). For L's flight model: the kick is one input on the ramp, finished at the lip.
- **12:3x, B's Part 5 addendum (git-blob 6735cf5e):** P's kick definition, reimplemented on N2-3, makes the same calls as B's on #1-#7 (kicks 6.8-9.4 m/s on the jacks, 0.02-0.11 on the no-jacks). #8 stays undecided: P's definition reads the crest's falling grade as part of the kick. **P's own N2-3 run is withdrawn:** it would only re-check B's reimplementation. The no-jack set (#3, #5, #6) stands.
- **12:3x, P's 4b §6 (570b13abf):** one script for the kick, `p-d692/kickdetect.js` (sha256 e5db1fe5…), which starts the rise at the local minimum. On TH it gives the same calls, and the kicks move by ≤0.29 m/s. **Ruled: B does not rerun N2-3 through it.** B's reimplementation already agrees on #1-#7. On #8 the open question is the crest's falling grade, which neither form settles, so a rerun adds nothing. The script is the method for any later track (L's included, carried by name in the handoff).
