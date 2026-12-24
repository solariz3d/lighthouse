# Brief: T-180, the shapes the builder cannot make yet, read from five reference tracks

Written 2026-11-26 (D) by the librarian, at his word. Nothing is built yet.

Five track names in his sentence are other authors' tracks. Their names stay out of this public repo, so each is
replaced by a stand-in, [T1] to [T5], and nothing else in the sentence is changed. The key is local only, in the
builder checkout's gitignored `reads/` (`reference_key_2026-11-26.local.md`). He knows which they are.

## His words (verbatim, 2026-11-26 12:48, on D, to the librarian)

"yes install, leave turbo off here for now. 3. yes do the fix, after that, I want you to do a comprehensive study of the
tracks, [T1], [T2], [T3], [T4], and [T5], for the purpose of finding sections of the tracks that the track builder cannot
currently make, and find a way to allow for it. We arent stealing any of the work or assets of the track maker, we are
simply using it as reference to understand how to let our system create the shapes in our own way. There are points in
each track that our system cannot currently make, that is what we must focus on, then, once research and planning and
been completed, we begin to incorporate our findings into the track builder system to support the shapes that we
currently cannot make, sound good? I am getting a full 8 hours sleep so feel free to go in, we have 50%  usage left for
the week and it expires tomorrow, so maybe we could do turbo mode"

## What it means, and what it does not

- **The target is the gaps.** Each track has sections the builder cannot lay today. Find them, name the shape class,
  then plan and build support for the classes, in the builder's own way.
- **Reference only.** No mesh, texture, layout data or equation of another author's track enters the builder repo or
  this repo. The reads stay local (`reads/` is gitignored). What enters the code is a general shape capability and our
  own test shapes that exercise it.
- **Order:** research, then plan, then build (his "once research and planning and been completed, we begin").

## Prior art on disk (open before re-deriving)

- The reads and fitted equations for all five already exist locally (key file above); four have `.equation.json`, [T5]
  has a read only.
- The track-equations skill (builder repo `.claude/skills/track-equations/`), plan `loop/plan_t180_equation_skill_2026-09-28.md`:
  read, fit, rebuild through the builder's core, compare.
- Gaps already found and worked: abrupt 90° turns (`loop/plan_t180_sharp_turns_2026-10-09.md`, [T1]'s post-jump turns);
  the banked S and the wall hairpin (`briefs/t180_banked_s_and_wall_hairpin.md`); the flowing bank
  (`loop/plan_t180_smooth_banked_turns_2026-11-24.md`, branch o-smooth-bank / p-flow-ai, not yet in main).
- The rule from this seat's 11-24 miss (`librarian/2026-11-24.md` 15:07): a "cannot" about the builder is written after
  the routes around it were tried; before that it is "this form did not".

## State

- 12:5x: research lap written (`loop/packet_t180_unmakeable_shapes_2026-11-26.md`), rung to the chair.

## His answers to the morning page (2026-11-26 23:00, on D, verbatim)

"1. yes. 2. Yes old tracks stay the same, it allows for new tracks to have the individual sides of width. 3. Well our track has
the underside thickness and side aprons, so it has to be different in that way than the study tracks, it cant get as close as
some of them, you know? 4. I guess when it goes all the around, it resets back to 0 but can still start to carry the extra
degrees into the new 360 you know? 5. Not sure, what is smoothness limit?"

- 1: install landing-1126-batch f3cd425.
- 2: build the stored right-side width (plan (b)); old tracks unchanged.
- 3: the overpass gap stays; our road has an underside and aprons, so it cannot pass as close as the study tracks.
- 4: the shown bank resets past a full turn, but the road keeps rolling into the next turn instead of unwinding (my reading,
  said back to him).
- 5: explained to him; no lap yet.

## 2026-11-27, on L

- 00:23 (L), his words: "back, there should be the relevant handoffs and points to start the work back up from where desktop left off", then "for track builder too". Read as: pick up both stopped builds on L. Packet `loop/packet_t180_resume_on_L_2026-11-27.md`. Checked on L after a fetch: `l-bankcarry-a` 2067c88, `d677-right-width-b` e41acb1, base `landing-1126-batch` f3cd425. Not on L: every scratch script under D's `G:\consonance-scratch\`, the [T5] read (so falsifier (b) stays owed to D), and the f3cd425 build (L still runs 0ab6cc8).
- Asked of him at 00:2x, unanswered: (a) typing on a head past a turn, the whole number or nearest-forward; (b) do Sculpt drags carry past a turn; (c) build and install f3cd425 on L.
- 00:27 (L), his words: "but i am confused, so you dont need the tracks right, because all of it has already been tested?" Answered: his saved tracks' open-and-save check is done (D: 27 of 27 and 406 of 406 on the right width; 26 of 26 on the bank), so D's copies are not needed for it. Not yet run anywhere: the old tracks' EXPORT comparison (L's own saved tracks serve) and falsifier (b), which needs the [T5] study data on D.
- 00:27 (L), his words, names bracketed by rule: "im talking about the ones of the study, they were [four reference track names]". Answered: the study is finished and its catalogue is on record, so tonight's two builds do not read the reference tracks. One check still wants one of them: falsifier (b) of the cross-section plan, on [T5], whose read and name key are on D. The reader itself is in the builder (tools/piecewise.cjs, in f3cd425), so the read could be made again on L if he wants it there.
- 00:31 (L), his words: "can you give me a comprehensive breakdown of the pieces that could not be made, and what our plan is moving forward to let the track builder system create it with the equations". Answered from `loop/catalogue_t180_unmakeable_shapes_2026-11-26.md` and its two amendments, with the state of each class as of D's handoff. Said as the librarian's lean, in no plan on disk: for class 1, put the study's steering into the app as a tool that follows the shadow track (figures behind it: steering reached 116 of 119 on [T3], 365 of 370 on [T4], 75 of 96 on [T1]); and first measure him aiming by eye against the overlay, which was never measured.
- 00:33 (L), his words: "okay lets do it". Read as yes to the plan forward as put to him: the install of f3cd425 on L, his by-eye measurement on class 1, and a plan (no build) for a tool that follows the shadow track. Packet `loop/packet_t180_class1_next_2026-11-27.md`. Still unanswered: (a) typed bank past a turn; (b) Sculpt drags past a turn.
- 01:06 (L), his words: "wait so gimme the questions in plain words". Seven put to him plainly, each with the librarian's lean marked as a lean: build the follow tool; is following a reference that closely still "reference"; how closely it follows; where its button sits; typed bank past a full turn; Sculpt drags past a full turn; mock pictures in the room repo.
- 01:11 (L), his words, whole: "1. We do not build it, merely generate the geometry of the track itself within the previewer. Any track in assetto corsa folder remember? It would be a way for people to just copy other tracks and i know other wouldnt like it, but you should be able to use it as reference or even to trace the real track the equation builds. 2. this is what I mean, it would be too op for the equations or function whatever to map their geometry perfectly, it must only act as a guide. 3. tight i guess. 4. Maybe it has its own window on the top that says track overlay, and you can choose from tracks you have already made and ones from the assetto corsa folder too. 5 literal. 6. keep rolling. we might have to do a refactor on the sculpting feature"
  - 1 and 2: the follow tool is NOT built (`loop/plan_t180_follow_tool_2026-11-27.md` stays on record, unbuilt). The shadow is a guide he traces by hand; nothing maps a reference into pieces. 3 is moot with it.
  - 4: a plan and a mock first for a "Track overlay" window at the top, listing his own made tracks and the Assetto Corsa folder's.
  - 5: typing stays literal, as built at l-bankcarry-a 2067c88. 6: Sculpt's bank drag carries past a turn (reverses his 10-06 rule for those drags). His remark on a Sculpt refactor is recorded, not ordered.
  - 7 (mock pictures in the room repo): unanswered; they stay out. Packet `loop/packet_t180_overlay_and_sculpt_carry_2026-11-27.md`.
- 01:28 (L), his words: "also, i think it would be cool to have a dev version of the builder, that can make the equation track from the reference it would be dope, and to test if it in a way can fix tracks, the original owner would still be the maker, but the builder smooths out the geometry in a way it cannot be done by hand, while keeping their design intent"
  - Read as (the librarian's reading, told to him): a dev build only he runs, never released; the shipped builder keeps the overlay as a guide only, as he answered at 01:11. An idea ("it would be cool"), so a plan first, no build. Prior art: `loop/plan_t180_follow_tool_2026-11-27.md` (closed for the shipped builder, reusable here). Checked: the builder has no dev switch at f3cd425. Packet `loop/packet_t180_dev_follow_and_smooth_2026-11-27.md`.
- 01:29 (L), his words: "once people learn to embrace AI more and the new concept of what ownership is involving into, it isnt stealing the track and making it better, its helping it get closer to the point it was always meant to be."
  - Beside his 01:11 "i know other wouldnt like it" and his 01:28 "the original owner would still be the maker". The librarian's answer to him, not his words: "meant to be" has one reader who can check it, the track's author shown both roads; and some roughness is design, so the measure has to tell a fought mesh from a chosen bump.
- 02:15 (L), his words: "when i meant smooth it, i meant the geometry itself. not the track and the bumps"
  - His correction of the librarian's 01:33 answer, which cautioned him against smoothing out bumps he had never proposed to touch. Requirement, as he states it: the dev tool smooths the modelled geometry (the mesh's facets and steps); the track's own shape, its bumps included, is kept.
- 02:20 (L), his words: "sounds good", to the reading at 02:16 (same track, bumps kept; the modelled geometry smoothed; a dev version only he runs; a plan first).
- 02:29 (L), his words: "make it just the regular version, i just realized it should be for everyone, its no different than putting someone elses work in blender to see how they did it, its not like someone will take tracks, just learn how to make them from the references"
  - Reverses his 01:11 answers 1 and 2 for the tool that lays pieces from a reference: it goes in the regular builder. No dev version. `loop/plan_t180_follow_tool_2026-11-27.md` is reopened; packet `loop/packet_t180_dev_follow_and_smooth_2026-11-27.md`, the 02:31 section.
- 02:40 (L), his words: "builder is closed btw". 02:43: "wait so time to test". 02:45: "yes", to the librarian's "Installing replaces your app, so it needs your word. If you say yes now, I'll order the build and install as soon as both are read, and tell you when it's on the laptop."
  - His word for ONE test install on L of `l-bankcarry-a` and `d677-right-width-b` together, once both are read. Not a release, not a merge to `main`. Packet `loop/packet_t180_test_install_on_L_2026-11-27.md`.
- 02:52 (L), his word: "go", in answer to the librarian's "Still owed before I give the go: pane A's 720° fix and pane E's read of it, and pane B's hand-back on the right-side width and a read of that."
  - Read as, and told to him: install now what is ready; the reads follow. Packet `loop/packet_t180_test_install_on_L_2026-11-27.md`, the section "Changed 02:55".
- 04:04 (L), his words: "lemme know when it is ready for me to test"
  - Read as, and told to him: yes to a second test install on L (the ±720 fix, the SPLIT_HEAD words, the way back on a non-round width) once the last read is in; tell him when it is on the laptop. Packet `loop/packet_t180_test_install_2_on_L_2026-11-27.md`.
- 04:19 (L), his words: "what is the width brush taper"; 04:21: "1 i think right?"
  - In answer to the librarian's two options (1: Extend holds the width as the tooltip promises; 2: the narrowing carries on and the tooltip is reworded). Read as option 1, for the width. "Taper" was the librarian's word, explained to him. Packet `loop/packet_t180_extend_holds_width_after_brush_2026-11-27.md`. Asked of him, open: the same for the bank after a bank brush.
- 04:29 (L), his words: "what should i test first in a list"; 04:31: "i am re exporting [one of his own tracks] rn to drive in game" (the track's name is bracketed here, as names are in this repo; the rest is verbatim)
  - State: the second test build (landing-1127-l263 c522ea6) is installed; he is driving an export from it. The quiet-machine timing lap waits until he is out of the game.
- 04:46 (L), his words: "wtf my assetto crashed before i could save the lap replay, but it drove the same"
  - State: the export from the second test build drove the same as before (his word). The crash is traced in `loop/stall_trace_game_crash_low_commit_2026-11-27.md`; not the track, by the game's log.
- 04:49 (L), his words: "the same bug sometimes rarely happens on my desktop too with more ram 64gb, so idk if its that, ever since i started to race t-180s on assetto it has always been a rare transient problem with the replays, could be big to some how patch for the community but good luck finding that"
  - State: the librarian's memory cause is refuted (trace file, its CORRECTION section). The fault is in Custom Shaders Patch 0.2.11 at the replay switch. Not builder work; a census of D's crash reports is the next step if he wants it.
- 04:51 (L), his words: "i have a feeling all of csp is a shitshow of human slop lmfao but it works"
- 04:54 (L), his words: "do you think there could be a fix we make for it? Its like for the version we use, or rather, the version the newest t-180s work on, soon there will be an update to t-180s from the creator, but we will deal with that when the time comes"
  - State: answered as a lean (trace file, "His question"); the census of D's crash reports goes into the L to D handoff. Not builder work, no lap ordered.
- 04:56 (L), his words: "its okay forget it for now" (the replay crash; nothing owed, the census does not go to D)

## His words, 2026-11-27 05:41 and 05:42 (L): online physics

- 05:39: "you would be wrong for the type a, it clips the worst from people have said."
- 05:41: "also one problem i havent even mentioned that is a mountain potentially, for some reason, the physics in online server is different than offline, and clipping can be worse on loops and corkscrews. We have no data to go off of for that though"
- 05:42: "But with how good the tracks are in offline, it is more than safe to assume it will still be better than handmade tracks in online servers"

**State, 05:42 (the librarian's, checked unless marked):**
- The record holds nothing on it: no brief, research note or T-180 hand-back names online play (grep of `briefs`, `research`, `loop/*t180*`, `handback`). The builder at c522ea6 has no word of it in `src`, `app`, `docs` or the README. Every limit in `src/validate/limits.js` was measured offline.
- The car's source has no online switch: no script line at the tag or the head tests for an online session. [inferred] So a difference online comes from the game, the shader patch or the server, not from the car's script choosing to act differently.
- One lead, not a finding: the installed shader patch's own defaults (`assettocorsa\extension\config\general.ini:100`) say of its raycasting engine option "Intel Embree is in experimental stage currently and not available online", and another physics option (`:175`) "Affects offline races only. For online races option can be enabled by a server configuration." So some physics options are settable offline and fixed or off online. Which he runs offline was not read (he has no `cfg\extension\general.ini` of his own at the path tried).
- Two outside searches (generic terms) found release notes saying finished physics experiments cannot be turned off online, and nothing on loops or corkscrews.
- **How data could be made, not ordered:** the game ships its own server program; one car, one track, driven offline and then on a server on his own machine, two replays, read with the builder's replay tools section by section.
- Not started. His 05:42 word parks it.

## His words, 2026-11-27 05:43 (L): why it hits these cars, and the next update

> "the reason it affects t-180s is because they move so fast compared to average speed the engine was made to sustain. Its like a time thing, car moves too fast for the game to keep up, so ohyeah said that next update, cars will be slower and smaller sscaling, which means the tracks will be bigger and as well need a rescaling to give the same proportions we are used to"

**State, 05:43 (the librarian's, checked unless marked):**
- **His "time thing", as figures.** The car's script runs "every physics tick (333 Hz)" (`Source/base/data/script.lua:183`). Distance per tick: 0.08 m at 100 km/h, 0.50 m at 600, **0.81 m at 970** (the builder's top speed, `limits.js` `vmaxKmh`). The floor box is 0.5 m tall and the downforce ray 1.0 m long at the tag. [inferred] At top speed the car moves further in one tick than its box is tall.
- **The smaller, slower cars are not in the public repository yet.** At its only branch (`main`, 4262dedf, 2026-11-26) the wheelbase 3.43, track 1.8, tyre radius 0.395, box 2.0 x 0.5 x 3.0 and mass 850 are the tag's, and the Mach 6's thrust multiplier is 3.15 against the tag's 1.5. No commit subject in the last 60 names a scale. So what he was told is ahead of what is published.
- **The builder has no rescale** (grep of `src`, `app`, README at c522ea6 for a scale tool: 0 hits). Every `MACH6` limit in `src/validate/limits.js` is in metres, km/h or g for today's car.
- [inferred] If lengths and speeds both scale by k, the load on a curve (speed squared over radius) scales by k too, so a rescaled track with a proportionally slower car asks less of the car.
- Not ordered. His 04:54 word on the update stands: "we will deal with that when the time comes".
- 2026-11-27 05:44 (L), to "the smaller, slower cars are not in the public repository yet": "yes bc the update itsnt out yet"
- 2026-11-27 05:45 (L): "we will refactor the builder when the update goes live, i wager we wont have to change much"
- **2026-12-24 13:21 (D):** "wait red alert, red alert, oh yeah just said, careful what u wish for to someone in the discord, about wishing for the new t-180 update for christmas... its coming, which means the cars might be different, which means the tracks the track builder makes might be different, which also means the ai driver which drives the cars might be different too, we will see what happens."
  - Read on the car's public repository at 13:2x: newest release still v0.12.0. 31 commits in December, the last today, "Bump OED version number". Titles name new Mach 4 and Type A models, a Type R, "Protocar power balance", "Physics code performance optimizations" and "New approach to opponent modeling" (12-10). No title names a size or a speed; the code itself was not read.
  - **13:23, his:** "ye he mentioned when i was showing our AI work, it inspired or motivated him to work on his own version of the ai". Our AI car began on his opponent script (`t180_export_ai_line.md:358`), so it has gone round once. Read his new one before ours is rebuilt for the new cars.
  - **When it is out, before anything of ours is changed:** (1) read size, mass, wheelbase, top speed and downforce from the release beside v0.12.0's; (2) `src/validate/limits.js` (`MACH6`, `vmaxKmh`) from those figures; (3) one track of his that he knows, driven by him, for the feel; (4) the AI driver after that: its learnt figures belong to the old car; (5) the hub's roads, circuits and show cars, if the size changed. Nobody but him installs it. v0.12.0 is kept to go back to.
- 2026-11-27 06:01 (L): "do what you think is best" (his answer to the Even plan’s calls; also read by the librarian as covering its lean on the width hold’s ripple, and told to him so)

## His answers on D, 2026-11-27 10:26 (verbatim), to four questions from the librarian

The questions: 1. install the laptop's test build (c522ea6) here; 2. install torch and ffmpeg here for the Third Place's film;
3. when drivers say the Type A clips, is the body seen under the road, or does the car physically glitch; 4. after a brush,
should bank, cup, the edges and the right width also hold, as the width now does.

"1. yes. 2. yes. 3. it doesnt matter if he body cosmetically clips under the track, we have seen mach 6 body clipping underneath
the track but it doesnt do shit, but it has to be some reason why. I am sure we have a type A replay with telemetry here to
see, we didnt on the laptop. 4. Im not sure"

- 1: install `landing-1127-l263` c522ea6 on D, the current exe backed up first.
- 2: torch and ffmpeg on D (the film's source is `third_place/in_concert_2026-11-27/`).
- 3: the drawn body under the road is not the question (the Mach 6's body does it and nothing happens). The question is why
  the Type A physically clips worse. **Checked on D at 10:3x:** 98 replays in his replay folder parse, and none holds a Type A
  or a Fumee in any car slot (81 Mach 6, 4 GRX, 2 Talon, 2 Krysha, 2 Demo, 1 each Gigerbon, Gladiator, Augury, Hangul, Mach 6
  Active, and 2 road cars); 3 more replays in blackbox samples and Downloads are Mach 6 or unnamed. So there is no Type A
  telemetry on D yet.
- 4: not decided. Only the width holds after a brush.

## State, 2026-11-27 13:4x (D): Extend holds the width after a brush (his pick of 04:21 on L)

- Builder branch `l264-extend-holds-width-b` 1074d5d, on origin, in no build yet. Read twice by a seat that wrote none of it
  (`handback/p-d678-ripple-read-E_2026-11-27.md`, `handback/p-d678-width-hold-delta-read-E_2026-11-27.md`): the code is clean;
  three CHANGELOG sentences are being corrected.
- After a width brush, Extend as shown settles at the head's width within about 14 m, and the path of the next Turn, Sharp,
  corner list, Jump or Level is the same as from a level head (within one rounding step).
- **Known edges, not changed:** Finish from a brushed head lays its closing piece's bank up to 0.97 degrees differently and its
  first two pieces end about 1.4 and 1.0 mm off (the lap closes); Sharp's short hold bends the edge hard after a steep grab; a
  bank, cup or edge typed "at start" in the same Extend leaves the width off the head's for about 10 m (47 mm after a wide
  brush, 0.52 m after a steep grab at the very end).
- **His call, open:** the ramp's length (the page https://claude.ai/artifact/RgCdudZXMSSfbpm82Y7zEf).

## The Type A lap and the Elysium copies, 2026-11-27 13:37 to 13:5x (D)

His words: 13:37 "i think i need to do the type A replay, which track u want"; 13:38 "there are a shit ton of elysiums maybe
we should clean it up with the right one to use, do you remember which one is the best real one?"; 13:40 "which one is plain
elysium"; 13:42 "is there a way u can put the sci fi texture on the plain elysium and re export it as the same track>".

- **Asked for the lap:** the Type A on plain ELYSIUM (`t180b_elysium`), hard into the helix; the other cars' October laps and
  the two broken Mach 6 passes are on it.
- **Done at 13:5x, at his 13:42 ask, with the game closed:** plain ELYSIUM now carries the sci-fi look. No re-export: the
  copy ELYSIUM 0435 SCIFI (written 2026-11-01T03:50Z) has the same geometry stamp as plain ELYSIUM
  (sha256 e68a5224…, both `.t180b-builder.json`), and checked mesh by mesh with `tools/kn5.cjs`: 154 of 157 road meshes the
  same to 1e-6 m; the 3 that differ are the pit lane's way in and out (moved 7.9 m sideways) and its fill (0.2 mm). Its model,
  AI line, map and preview were copied into `t180b_elysium` under the plain names; `surfaces.ini` was already the same file.
- **The way back:** the whole folder as it was is at
  `G:\consonance-scratch\elysium-backup\t180b_elysium.before-scifi-2026-11-27` (compared identical before the copy; its model
  sha256 a7c986de…). The model in the game now is sha256 fb91078b….
- **Not done:** no copy was moved out or deleted. A move-out of seven extras was proposed; his yes is needed.
- **Open:** plain ELYSIUM was written again on 2026-10-31T22:56Z, after the other cars' laps (05:21Z to 06:58Z that day).
  Whether its road then was this road is not checked.

## 2026-11-29 01:10 (D), the apron in the preview and tunable

- His words: "we need to do the new release soon since I know its good, but before we do, one thing that sticks in my head, is the miss match between the in game export having the apron, and then it doesnt show in the preview in track builder, as well, I almost want to be able to let the user tweak the apron, so it comes normal how it is, but then can be tweaked in different ways from there, from how much room is on the edge for it to catch a tire like how it does now, to even how thick the bottom underside is, you know? It would add a new feature to the track builder preview"
- Plan: `loop/packet_t180_apron_in_preview_and_tunable_2026-11-29.md`.
- 2026-11-29 10:06 (D), on the apron settings, narrow or widened: "keep the aprons how they were normally, and that is how they spawn before user tweak". Read as: today's apron is the default every track starts with (as built), and the settings ship with the ranges as built. Widening (the hull following the setting) is not asked for now.

## 2026-11-30 08:55 (D), his answers on the apron build

Asked (by the librarian, 08:54): 1 build it? 2 the slope grab, keep it? 3 slope range 25-30 or stop at 25.4 (past 25.4 the apron no longer catches a dropping wheel)? 4 should the checker panel count pit-lane problems too? 5 the bank-edit speed-up?
- His words: "1. yes 2. yes? 3. up to you. 4. yes?"
- 3, the librarian's call (his "up to you"): the range stays 25 to 30. The default stays 25 (the catch he praised on 10-31), and the page already says in plain words what a steeper slope gives up. A range of 25 to 25.4 would leave a knob with nothing to turn.
- 5 not answered: the bank-edit speed-up (57c2a96) stays out of this build (a named trade needs a named yes).
- Plan: `loop/packet_t180_apron_build_and_checker_lane_2026-11-30.md`.

## 2026-11-30 13:26 (D), install

- His words: "yes install new build" (landing-1130-apron 3e4c4e4, installer sha256 9a20bb53). Dispatched to P with a backup of 0ba1da9's exe first.

## 2026-11-30 23:51 (D), after his organic test of the apron build
- His words: "the apron changes work, but I want the slope angle change to be able to go down to 0 which would be flat right? People could make a flat apron on the top of the crest of the banking if they want, then make a little deeper underside depth M, it works tho just needs more room to tweak"
- Plan: `loop/packet_t180_apron_wider_ranges_2026-11-30.md` (D683). Held for him: does 0° mean level with the ground, or continuing the road's own cross-slope (today's meaning)?

- 2026-12-01 04:55 (D), his install word: "ye" (to "Install it now?", landing-1201-apron-ranges 0dfbee3, installer sha256 a983b6de). Dispatched to P with a backup of 3e4c4e4's exe first.

- 2026-12-01 12:13 (D), his release word: "do the release it will be good". Plan: `loop/packet_t180_release_0441_2026-12-01.md` (0.4.41 from 0dfbee3; v0.4.40 already exists).
- 2026-12-02 00:15 (L), to "0° on a bank, level or the road tilt": "question 1: it should be level, good catch, do what ever level would be relative to the banking."
- OPEN for him after 0.4.42 (librarian, 01:1x): on a steep bank, a level apron set steep on the OUTER edge falls more than the hull can follow (A, handback/p-l275-q1-apron-level-A_2026-12-02.md §4); 0.4.42 caps it and says so. A hull for steep planks would be its own design. Not asked yet.
- 2026-12-02 05:29 (L): his 0.4.42 test. On a banked turn the low-side apron does not mirror the high side ("if a tire clips off there is no apron to save it"). His words verbatim are in briefs/t180_sculpt_even.md (05:29). Measured in L279: loop/packet_t180_apron_low_side_L279_2026-12-02.md.
- 06:40 (L): "one thing i forgot to mention every day lol, we still havent tested if tracks properly export to blender for the people that want that extra final hand made touch" [Planned for D, where Blender 5.2.3 is installed: loop/handoff_t180_2026-11-28-L.md, "12-02 06:4x".]

## 2026-12-02 10:03 (D), Light thumbnails for every exported track
- His words: see `loop/packet_t180_light_thumbnail_and_smooth_2026-12-02.md` (verbatim at its top). Smooth Light maps at any size; the builder draws each track's layout in the Light look for Content Manager.
