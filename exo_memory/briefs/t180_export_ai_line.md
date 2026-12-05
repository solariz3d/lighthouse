# t180 track builder: the exported AI line crashes AC on near-vertical track (opened 2026-11-18, L, by the chair)

## His words (verbatim)

- 2026-11-18 07:29 local: "can you read the recent crash for TEST TRACK 100, its track builder track and doesnt open in content manager"
- 2026-11-18 07:31 local: "fix it quick, just the track, then make a note of the export being broke for friday when we get our usage back"

## What was found (checked on L, 2026-11-18 ~13:30Z)

- Content Manager starts AC normally; `acs.exe` exits about 7 s later (`%LOCALAPPDATA%\AcTools Content Manager\Logs\Main Log_261118_072822.log`, 07:28:29 to 07:28:36).
- AC's own log (`OneDrive\Documents\Assetto Corsa\logs\log.txt`, with `crash_20261118_132832.report` beside it) ends:
  `Loading AI Spline: content/tracks/t180b_test_track_100/ai/fast_lane.ai`, then
  `CRASH in: ... aispline.cpp (701): AISpline::calculateNormals` <- `AISplineRecorder::load` <- `Track::initAISpline` <- `Sim::loadTrack`.
- The file (written by `src/export/fromwords.js`, per the track's `.t180b-builder.json`, 2026-11-18T13:23:09Z): version 7, 633 points at 6 m, 3,790 m.
  It climbs to y = 588.6 m. Pitch per step reaches 89.98 deg (points 256-263, up) and -89.99 deg (431-432, down);
  168 steps are steeper than 45 deg and 88 steeper than 80 deg (a node pass over the points; the script is in the chair's transcript of this date).
- Inferred, not read from AC's source: calculateNormals builds the side vector from the line direction and world up, so a vertical step gives a
  zero-length side vector and the crash.
- Not the cause, not explained: the file is 4 bytes longer than its own counts account for (16-byte header + 633 x 20 point bytes +
  4-byte count + 633 x 72 detail bytes = 58,256; the file is 58,260).
- `t180b_laniakea` (same builder, 2026-11-01) loads, and its `ai\` folder is empty: that export wrote no AI line.

## What was done (the quick fix, his track only)

- `ai\fast_lane.ai` was copied to `C:\Users\zackn\Documents\t180b-backups\t180b_test_track_100_ai_2026-11-18\fast_lane.ai`
  (sha256 982499a8... equal on both copies) and then removed from the track's `ai\` folder. The track now matches Laniakea: no AI line,
  so practice and hotlap with no AI cars. Not yet confirmed by a launch.
- To undo: copy the backup back into `content\tracks\t180b_test_track_100\ai\`.

## Owed (Friday, when usage is back): a pane in the t180 repo

1. Reproduce: export TEST TRACK 100 (geometry sha256 a2a92a31...) and confirm the near-vertical steps in the written `fast_lane.ai`.
2. Fix the exporter in `src/export/fromwords.js`: never write an AI line AC cannot load. Either skip the file when any step is near
   vertical (the Laniakea behaviour), or write one AC accepts. A red-first row: a vertical-wall track must not produce a file with a step
   over the bound; the bound is the pane's to find and state, not ours.
3. Account for the 4 extra bytes against the format the exporter writes.
4. Show him the result in AC before it is called fixed (show artifacts before and after).

## Added 2026-11-18 07:4x local: his next two questions, and what was checked

His words: "i dont know if my builder is the newest version, looking at the export, the track doesnt have the distintive underside, as well, why does it run so slow frames?"

- **His builder is the newest release.** The running app is `AppData\Local\T-180 Track Builder\t180-track-builder.exe`, version 0.4.40
  (its WebView's `--webview-exe-version`), dated 2026-11-11; v0.4.40 is the latest release (2026-11-09). Source main is 4 commits past it
  (3b33b38, 2026-11-10: bank, hover-card and refusal fixes), none about the underside or the AI line.
- **The track came from the app's equation export** (`app/core/coreshell.js` exportArgs -> `src/export/fromwords.js` buildFromSegments;
  the description "Built from equations" is written there).
- **Why the AI line was written anyway (the real exporter bug):** 0.4.40 already skips the AI line on a vertical track
  (`fromwords.js:372-375`, `NO_AI_LINE`, on `ailine.js` VERTICAL_TANGENT). The check fires only when two touching points sit within
  `CLEAR_UP = 1e-4` m horizontally (`ailine.js:51`, :119). This line's most vertical steps are 0.0009 m and 0.0019 m apart horizontally
  at 89.98-89.99 deg, ten to twenty times the bound, so the check passed and AC crashed. The bound should be an angle (or a much larger
  distance), chosen against what AC's calculateNormals survives; the pane finds and registers it.
- **The underside: NOT checked.** The underside skin is in 0.4.40 (`src/export/underskin.js`). Whether it was drawn into this kn5 was
  not read (needs a kn5 mesh list). Open: whether he means the skin is missing, or that it does not look like the hull he expects.
- **The frame rate: NOT measured.** The kn5 is 17,248,684 bytes for 3,793 m. No mesh, triangle or draw-call count was taken.
  Friday: count meshes and triangles in this kn5 (and Laniakea's for contrast), and check that `mergeForAc` ran (`acready.js:13`, :267).

## Added 2026-11-18 07:35 local: his read of it

His words: "OH i think i know what it is, there has been work that wasnt pushed in the newest release, there is an internal build on my repo or desktop that isnt the release im on"

- Checked on L (git fetch --prune of the builder's remote): the newest branch is `l158-eol-lf` bd9cd25 (2026-11-11, 1 commit past main,
  line endings only); main is 3b33b38 (2026-11-10). Nothing newer is on the remote, so the internal build he means is on the DESKTOP,
  unpushed. Friday, first step on D: find it (`git log --all --since=2026-11-10` in D's builder checkout, and the installed exe's
  version there), push it, then re-export TEST TRACK 100 with it before chasing the underside or the frames. The AI-line bound above
  stands either way unless that build changed `ailine.js:51`.
- His correction, 07:36: "i mean it should be on the repo. its just not built into a public release". Checked: the builder has one live
  repo, `solariz3d/t180-track-builder`, last pushed 2026-11-11T06:23Z (`gh repo list`). Its main 3b33b38 is 4 commits past v0.4.40
  (bank, hover-card and refusal fixes); the underside skin (`underskin.js`) and the vertical-track rule are already IN v0.4.40. So the
  repo holds no unreleased underside or AI-line work. Either that work sits unpushed on D, or the underside is drawn in 0.4.40 and
  looks different from what he expects. Friday: settle which before building anything.

## Added 2026-11-21 (L, the librarian): the fix is on a branch

- Pane A, packet `loop/packet_t180_ai_line_2026-11-21.md`, hand-back `handback/p-t180-ai-line-A_2026-11-21.md`; second read by pane B, clean (`handback/p-l217-read-land-B_2026-11-21.md`). Builder branch `l217-ai-line` 102496e, pushed; not merged, no release.
- **A correction to this brief (A, confirmed by B):** `CLEAR_UP` is a ratio (the sine of a tangent angle from vertical), not metres; the crashing line least was 1.424e-4, 1.4 times the old bar, not ten to twenty times. The bar is now 1.93e-4, the least of ELYSIUM line, which AC loads; the room to spare over his crashing line is 1.36 times.
- The 4 extra bytes are the trailing `hasGrid` int32. The underside skin IS in his kn5 (10 `UNDERSKIN_` meshes). The kn5 has 35 meshes and 249,628 triangles against Laniakea 158 and 1,439,728, so the low frame rate is not from mesh count; nothing was timed.
- **Not fixed until he sees it:** he re-exports TEST TRACK 100 with a build holding the branch and opens it in AC. The desktop unpushed build, if there is one, is still to be found on D.

## Added 2026-11-24 00:4x (D, the librarian): the desktop holds no unpushed build

- **His words, 00:39:** "lets do t-180 track builder for a bit"
- **Checked on D, one run each** (`C:\Users\nname\Downloads\t180-fresh`, after `git fetch`): no commit anywhere in the checkout is newer than 2026-11-10 18:00 and absent from origin (`git log --all --not --remotes=origin --since`: empty). The five newest local-only branches (extra-change-free, extra-change-free-mirror, extra-corner-free, hovertip-ancestors, level-end) hold 0 or 1 commit not in origin/main by patch, and each of those has the same subject as a commit on origin/main (33c54aa, 313b95a, f662253): landed in another form. The installed builder on D is 0.4.40, written 2026-11-10 17:34. **So the internal build he remembered is not on D either:** what is unreleased is origin/main's 4 commits past v0.4.40 and the branch `l217-ai-line` 102496e.
- D's local `main` is 60c7688 (2026-10-30), 224 behind origin/main and 0 ahead: stale, fast-forwardable.
- **Sent:** one lap to pane P: merge `l217-ai-line` onto origin/main, full suite, an internal build (no release), his installed exe backed up first, installed only if the builder is not running.

## Added 2026-11-24 03:0x (D, the librarian): the internal build is installed on D; the track to test it with is not here

Hand-back `handback/p-d677-t180-internal-P_2026-11-24.md` (git-blob 25c8a5f7, read whole). By pane P:
- The merge was a fast-forward: the tree is `l217-ai-line` 102496e. Full suite once: 4,651 tests, 4,627 pass, **1 fail** (`app/test/drag-frame.test.js`, a timing row; a different row red on each of two re-runs alone; both rows red before this branch, by the hand-backs P cites; the drag page loads none of the changed files). P's reading, inferred: machine timing, not the merge. Not bisected.
- Installed on D, builder not running, not launched: sha256 72bc13b8…, still called 0.4.40 (the number was not bumped, so it is told from the release by its hash). Backup of the release exe beside it: `t180-track-builder.exe.before-d678-3b33b38`, sha256 98493084…. To undo: copy the backup over the exe with the builder closed.
- **TEST TRACK 100 is not on D:** not among his 45 saved tracks, not in AC's tracks folder. It was made on L. So the fix cannot be shown on D with that track until the track file comes from L or is made again here.
- P stopped its first suite try when his game started (12 s in) and waited for it; the build waited 81 minutes behind the game.
- 07:19 (L): "ai spline still fkd" / "on export". Checked: AC's log.txt 07:18 shows the same crash as 11-18, AISpline::calculateNormals (aispline.cpp:701) on content/tracks/t180b_apron_test_banking_test/ai/fast_lane.ai, with crash_20261202_131854.report. This track does not go vertical in pitch (climb 3.94°); it banks past 90° (to 301°).
- 07:20 (L): "bro u do it lol". Done 07:21 by the librarian: fast_lane.ai (154,952 B, sha256 731a463b…) was copied to C:\Users\zackn\Documents\t180b-backups\t180b_apron_test_banking_test_ai_2026-12-02\ (cmp equal), then removed from the track's ai\ folder. To undo: copy it back.
- 07:21 (L): "yes if the gen system is broken, we cant export tracks any track, i think thats a problem" [Known: the 11-21 fix covers a road whose PITCH goes vertical, and ELYSIUM's line loads (D, 11-21). Not known: whether an ordinary track's line still loads on 0.4.42. L holds only 3 t180b tracks, and none carries an AI line now. The crashing case tonight banks past 90°. Ruled: L283 fixes it in the generator, adds a guard so the export never writes a line AC cannot load, and proves ordinary tracks unchanged.]
- 07:30 (L): "I think its just how assetto works, I think track makers manually remove it before uploadign the zip, i meant the ai line" [Ruled by the librarian: the guard comes first. The export leaves the AI line out wherever it cannot be sure AC will load it (to begin with, wherever the road normal passes horizontal, i.e. roll past 90°), and says so. The deeper cause is optional, for later. No export may crash AC.]
- 07:31 (L): "its just because assetto AI doesnt know how to drive t-180s. It is still an open problem in the community even the creator cant figure out. I know we can, its just another big project adjacent to track builder, however once we get the bones of track builder good, we can do the ai line and blow everyones minds" [Held as a future project, after the builder's bones: AI that can drive a T-180. Not started. The guard stays the fix for now.]
- 07:34 (L): "wait A is getting ahead of itself, it shouldnt start a new build, mark its findings for desktop, O should be the only one opening new work with the infographic"

- 2026-12-02 09:02 (D): "Ahhhhh, yes, lets first get the ai line crash fix done right. and then 3. we save carry the light for another time". Plan: `loop/packet_t180_ai_line_guard_L283_on_D_2026-12-02.md` (guard replaying AC's load check, first point into the road, red first on fixtures, base main 2406936).

- 2026-12-02 09:27 (D), after D685 dropped the refusal guard: "what if the real fix for this, is simply rewriting AI line logic to support t-180s like how we planned? A bigger undertaking, but we were going to do it anyway" / "it can also be coupled to the program". Read as: the AI-line project lives inside the builder (its generator is already `src/export/ailine.js`). Kept as the future project; the small fix (open ends 1.5 m in) lands now; A's D685 §2.2 table (7 loaded, 2 crashed) is its first evidence.
- 2026-12-02 09:28 (D): "youre good tho, get the small fix right first, then we will see how big this will be to do. It will be revolutionary for the community, so many people want AIs to be able to race with. We could even use my own telemetry to help train them from replays". On disk already: his replays are read frame by frame (L279, `handback/p-l279-replay-C_2026-12-02.md`, 5,260 wheel-frames) and the telemetry tool is `Desktop/blackbox`. Sizing comes after the small fix.
- 2026-12-02 13:29-13:31 (D): "do you think we could start research into how we could get AIs to drive T-180s not just well, but at a decent pace?" / "we also have the whole open source project of the t-180 from ohyeah to look through + my racing telemetry" / "github". On disk: research/t180_car_how_it_works_2026-11-27.md:42,135-159 (the car's unreleased script_opponent.lua: a scripted hovering AI following the line's positions only, baseSpeed 600 clamped 100-1000). Plan for tonight (his usage): one research pane, TIER check it: read the car's newest AI script, what the builder could write into the line for it (path, target speed), and one of his laps as the yardstick. Also D's AC loaded 4 of 4 predicted-crash lines (13:2x).
- 2026-12-02 13:33 (D): "lets just do it now while I sleep ... keep researching extensively with the room ... then plan for the build thoroughly for the handoff to the laptop. If you feel like youre on a roll, fuck it, and just build it as well and push all to the track builder repo." Answers: branch pushes so the laptop sees them; until 23:00 then hand off; AC may be launched on D; car scripts local copies only. Packet: `loop/packet_t180_ai_driver_research_2026-12-02.md` (D690).
- 2026-12-02 14:01 (D), the product target: "another target for the finished product, we could try make an AI that is as fast as me, but the general version of it would make cars that can hold a consistent and decent pace on any track, then be tuned to be faster, most people will use them as background cars to make themselves feel cool overtaking them, a lot of people in the community arent the fastest, but love the stunt driving aspect of it and doing spins and shit". Read as two targets, in order: (1) the general AI: finishes every lap on any track at a steady, decent pace, never stalls or stays lost, with a skill dial; (2) the stretch: tuned up to his pace (yardstick R3).

- 2026-12-03 00:37 (L): "i cant grab the folder from one drive, god damnit both of you guys can be so dumb transfering shit, our onedrive doesnt work right so dont use it. Now we are fucked working on this for the night"

- 2026-12-03 00:45 (L): "you seeem like you haave a good grasp of what we have to do. However, training each car on each track would take too long, since new tracks will be made every day with the builder. we instead need to target a system that sees the track geometry in real time and knows how to traverse it at decent pace, even if it is only up to 600kmh at first."

- 2026-12-03 04:13 (L), watching run 1 (the local AI driver on the flat bowl F1, AI level 63, skill 0.60): "i seen the ai drive haha looked slow but stayed on the track".
- 2026-12-03 04:13 (L), a moment later, same run: "also just crashed".
- 2026-12-03 04:13 to 04:15 (L), during and after run 1. Other authors' track names are replaced by labels; the key is local on L
  (`C:/consonance-scratch/lib-local/track-key-L.md`, never committed):
  - "you should test it on real track, such as [L-S2] or [L-S3]"
  - "jk [L-S1], that is the best track to test on laptop"
  - "ahhh ur doing the flat bowl first. i guess i ddint realize this, but you could use track builder itself to make any track YOU want or need to test the AI"
- 2026-12-03 04:17 (L): "you dont mind if i drive along side it when it boots up right haha. i have a controller can plug into my laptop at work". (Checked: L's `controls.ini` is INPUT_METHOD=X360 with two pads known. The harness closes the game when the AI car finishes or at CAP_S, so a run he joins needs more laps and a longer cap.)
- 2026-12-03 04:21 (L), to "Plug the controller in and say go whenever you want after that": "ready when u are". Taken as his go for run 1b; it starts when E rings that the app fix is in, with no further word from him.
- 2026-12-03 04:23 (L), run 1b (F1, AI level 80, his own fullscreen): "it crashed BUT THEY DID A LAP LETS GO".
- 2026-12-03 04:23 (L), same run, a moment later: "IT even completed it while i fell off XD the blank texture makes it hard for me to see depth".
- 2026-12-03 04:29 (L), during run 1c (his stock car as the AI on F1): "ai was redlining neutral or someshit, also can you add the simple asphalt texture to all tracks you make?" (The builder's name for it: road surface "Asphalt (made here)", kind `asphalt`, `app/core/textures.js`.)
- 2026-12-03 04:30 (L), to "Did you close it, or did it shut by itself?" about run 1c: "i closed it also not a crash". So run 1c ended by his hand at 35.0 s, before the 37 to 40 s where runs 1 and 1b crashed, and does not answer the split.
- 2026-12-03 04:39 (L), during run 1d (his stock car on the stock AI, the crash split): "the car is bricked but it went over 40 seconds, it isnt even driving, will go straight off. something changed from the run when it drove its lap"
- 2026-12-03 04:46 (L): "also for the next test put the asphalt on" (already in the run 1e ruling: F1 with the builder's asphalt).
- 2026-12-03 04:54 (L), after run 1e (the local car with the installed draw files, asphalt): "it went well. I let it do lots of laps. Lol one time i reset and it rammed the fuck outta me was funny"
- 2026-12-03 04:54 (L), on the driver in run 1e: "it is very slow though and could take more of an outside line with speed straightening up a little, but it is super consistent at current pace"
- 2026-12-03 04:56 (L): "is it possible for the AI to be reactive to other drivers AI and player based?"
- 2026-12-03 04:57 (L), after run 1e: "if you look at the two semi fast laps i did you can see closer to my pace, not as locked in on my laptop but u can still see my line"; then "or did i have to save the replay itself for you to see the telemetry? Dangit" (No replay is needed: the recorder samples both cars every 0.1 s.)
- 2026-12-03 04:58 (L), on the AI reacting to traffic: "but see in t-180s, sometimes it is better to stay on the track then fly off to avoid traffic"
- 2026-12-03 04:58 (L), on how the AI should act in traffic: "carfu is a term in the community, the AI could decide to act in such a way if its line is comprimised. Not like death match AI but just like, it looks out for itself like a real driver, not needlessly ramming, but can if it needs to"
- 2026-12-03 05:09 (L), on which laps of the pace run count: "make it so as long as i dont touch him its good"
- 2026-12-03 05:14 (L), after the pace-sweep run (run 3): "it was amazing, just about as fast as me if i was at home on my setup"
- 2026-12-03 05:19 (L), on the model saying 627 km/h where the AI reached 538: "the 627 is probably the perfect lap"
- 2026-12-03 05:23 (L), on run 4 (the long oval): "something isnt right, it did a lap, but its like will glitch out and fly into the air when resetting, i think it did crash by itself tho"
- 2026-12-03 05:29 (L), after seeing the AI car on the oval: "how do you make the car go faster did you tweak the gear ratios yourself?"
- 2026-12-03 05:30 (L), on car setups (answering whether we changed gear ratios, and my asking if his car passes 646 km/h any other way): "Becuase thats one thing i didnt even think to mention, you can tweak the cars setup in different ways in game and can save tunes. Which would be good to do for the car and track used for the AI. that will come after and I will give you my own tune for each track or the AI to use, but those are on the desktop"
- 2026-12-03 05:30 (L), after being told his car tops out at about 646 km/h on the laptop and the AI car went faster: "the gear ratios can push the mach 6 to the 970kmh, but standard ratio it caps out at 646. so how did you go faster>"
- 2026-12-03 05:33 (L), watching the AI car after it leaves the road: "i figured it out, it respawns IN THE SPOT MY CAR IS SITTING ON THE TRACK when it flies off"
- 2026-12-03 05:33 (L), right after: "there is no dedicated pitlane respawn"
- 2026-12-03 05:36 (L), after the answer that the AI car is not driven through its gearbox: "but explain to me, how did you break the top speed limiter without making the gear ratios or final drive different>"
- 2026-12-03 05:40 (L), on the AI car being moved by scripted pushes with no gearbox or grip limit: "but see, is that how we want the t-180s to be? I guess if it looks good and works, dont need to make it carbon copy of the players car, but something in me almost wants the AI driving the cars to still be constricted by the tune they use."
- 2026-12-03 05:46 (L), during or just after run 6 (the steering change on the two-turn track): "it went in. I am so excited for this to actually work, it is going to blow peoples minds. Ever since the mod was a thing people have wanted AIs more than anything to race against. The one thing that troubles me is jumps, and perhaps even loops or corkscrews, but i think the jumps will be the worst"
- 2026-12-03 05:47 (L), two lines right after, about run 6: "but see that run I also moved my car over from the spawn area to the side" and "to avoid collisions and mishaps"
- 2026-12-03 05:57 (L), after run 7 (the oval with the steering change): "it was fast, i think it works on ovals, i think we should try a real track with a jump, and see what it does, [L-S1] is a long track, but good, if it can manage that it can do anything" ([L-S1] stands in for the track name he typed; it is another author's track and its name is kept in the local key, `C:/consonance-scratch/lib-local/track-key-L.md`.)
- 2026-12-03 05:59 (L), on jumps, after the read of what moves the AI car in the air: "well see, this is a hard equation to get right, the aero is dictated by the flight control setting in tune, as well, the turbine when pressed pushes the car down in the air, with the right aero and modulating the turbine, that is how you get the right feel for each jump. Usually each track with jumps makes you lock in an aero setting, then if it needs, you use the turbine to modulate your pitch to land as smooth as possible"
- 2026-12-03 06:00 (L), on jumps, two lines: "the [L-S4] jumps are a pain, specifically the first on in the lap, im sure we have some replay to go off of, you can see my technqiue for the jumo" then "jump" ([L-S4] stands in for the track name he typed; another author's track, name in the local key.)
- 2026-12-03 06:03 (L), where the jump is: "the jump is like within the first 10-20 second of [L-S4] lap btw"

**His words, 2026-12-03 06:39** (in answer to the table of his L-S4 lap against the model's, and "If you remember what's at 52.7 seconds into a [L-S4] lap, that would tell us a lot"; the track's name replaced by its label):

> "to the [L-S4], the reason i am slower is because the track has very low grip friction values that slows you down, i think the model cheats that track"

And at 06:38: "back work duties called but i am back"

**His words, 2026-12-03 06:42** (as run 9, the jump re-run, was starting):

> "wait the game crashed, i swear i pressed like left on the d pad or something and it crashed"

> "could be a coincidence"

**His words, 2026-12-03 06:52** (after watching the jump run again, on the ladder's test jump):

> "it made the jump, but the jump it made was not like how real jumps on real tracks are"

**His words, 2026-12-03 06:53 to 06:55** (three messages, after driving the test jump himself beside the AI; the track's name is replaced by its label):

> "i had to use the jump jack to make it, but i did have stabilizer of -5 which gives me more downforce but can mess up some jumps. The stablizer is crucial to get right for the tracks jump, if a track has a prominent jump, its best to find the aero for THAT instead for simply driving the track with more downforce"

> "you need to just look at the jump on [L-S2] and try to replicate that"

> "make sure to do the no dogbowls when u do"

**His words, 2026-12-03 07:04** (as the first run on [L-S1] ended; the message was cut off there, with a pane's ring pasted after it):

> "there is this weird"

**His words, 2026-12-03 07:04 to 07:05** (two more messages, completing the one above; after watching the AI car on [L-S1] from behind):

> "there is this weird motion when the car is sometimes on a straight, like it wiggles back and forth when it should just be going straight, also, its like the suspension is going through bumps when it shouldnt. I got a good look watching it from behind"

> "But i had to end the session to say bc its a big problem, but besides that the car takes the track really good at a decent pace."

**His words, 2026-12-03 07:21** (three messages, after the librarian wrote "the AI makes small steering corrections about once a second to stay on its line"):

> "shouldnt it like, run as fast as the 333"

> "shouldnt it run as fast as the 333hz or whatever, like a heat seaking missile onto the line"

> "instead of updating every second, this will be like, smooth adjustments rather than jerking"

- **Read as:** the AI's steering should close on its line smoothly and without swinging past it, working at the physics rate.
- **What is so** (packet "Heard 07:21"): the driver already runs at the physics step, 333 times a second. "About once a second" was
  the rhythm of its weave, not how often it updates; the librarian's sentence read as an update rate and was badly put.
- **State:** B has fitted the steering loop and sized the change (a rate term); ruled 07:2x to be built now.

**2026-12-03 07:32, his words, verbatim:** "we are under the half hour mark before going home, do you think we can finish and
commit all to relevant repos with hand offs before 8am?" It followed the librarian's 07:3x summary of run 1 on 2b. Answered:
yes; one last run (2b on the rate car), every pane stops at 07:45 with a stop note, the handoffs are written, and the AI cars
stay on the laptop only. State: `loop/handoff_t180_2026-12-02-L.md`, "2026-12-03 07:4x (L), where L stopped".
- 2026-12-03 11:49 (D), on B's read of his first [L-S4] jump: "you like how crispy i am with it on the [L-S4] jump? When I get it right its like i am a robot" ([L-S4] stands in for the track name he typed)
- 2026-12-03 11:51 (D), the jump's real shape: "see with the [L-S4] jump there, its like you have to hit it in such a way that your momentum turns for you in the air so when you land you land turned into the next banked turn. very hard to perfect"
- 2026-12-03 12:01 (D), his tunes for the AI, by track (track names replaced by labels; the local key is `C:/consonance-scratch/lib-local/tune-key-D.md`, never committed): "for the tunes. General top speed tracks, such as [TS-1] and even [TS-2], use "top speed" . that is just the general setup for top speed tracks where you can push the car as fast as it can go with longer gears, it can still technically be used on medium technical tracks with discernment, only thing to keep in mind it comes with a -5 flight control which might mess with it on some jumps on some tracks which requires you to change it to certain values to make the jump, unless you use the jump jacks. For [N2-1] do New 2. [N2-2] new 2. [N2-3] new 2. i guess "1" for [L-S2].nEW 2 FOR [N2-4]. We will worry about setting the flight stablizers per track AND per car since each car has a different aerodynamic profile which means slightly different flight stabilizer value being needed as well"
- 2026-12-03 12:06 (D), answering whether he steers in the air over [L-S4]'s first jump: "what I do is a slightly turn left like a hair length right before the jump to give my car yaw spin in the air to then land more to the left so i can aim for the banking into the right turn"
- 2026-12-03 12:09 (D): "that is a good jump to learn from, now check the one jump on [TH] to learn from the same way. It is a simple jump, but if we can understand it it will be good. There are different versions of the jump even that prob exist but the track has been deleted and reinstalled as the newest version, so you might want to go off of the newest replay im sure its there. if its not I will get it"
- 2026-12-03 12:10 (D): "but see also, we dont just learn how to do the [L-S4] jump itself from it, but learn how to do more jumps better as well, just like how we say, dont fix the thing itself, fix the thing that makes the thing."
- 2026-12-03 12:18 (D), why he lifts to 0 at the slowest inverted section, ~30.3 km into the lap of the track at `third_place/gathering_2026-09-11.md:212` (D692 Part 3): "its the fear. So fucking stupid movie, but ricky bobby from talladega nights, its like that for a moment". So that lift is his, not the car's need: the AI does not copy it unless a run shows the car needs it (B's Part 3 falsifier: a lap flat through 30.3 km that stays on the road makes it habit).
- 2026-12-03 12:19 (D), right after: "but you do also see how close i get to the edge, its almost faster to lift in that sense". **This corrects the librarian's line above** ("the AI does not copy it"): the lift may be a racing choice and not only the fear. A short lift at the edge can tighten the line or settle the car so the section is faster. Open, to be measured, not assumed: in the AI runs, take that section both ways (lift as he does, and flat) and compare the section time and whether the car stays on the ceiling. His three laps cannot settle it: the longest lift (0.84 s) is on neither the fastest nor the slowest lap.
- 2026-12-03 12:21 (D): "then the next track that has decent jumps is [N2-3]." (label from the local tune key; his tune there is "new 2")
- 2026-12-03 12:23 (D), after the read of TH's jump: "OHHH i should have mentiuoned I jump jack on the newest [TH] with higher aero pulling me down into the landing"
- 2026-12-03 12:24 (D): "it would be hard to incorporate into the AI tbh jump jacking like i do since idk if its in the telemetry, plus its like a charge up not just a push"
- 2026-12-03 12:26 (D): "on the [N2-3], there are some jumps I jump jack, and some I dont, there is this one long jump that is so smooth no jump jack"
- 2026-12-03 12:45 (D), going to sleep: "both are pretty good flow and jumps, gonna go try sleep soon. So same as yesterday, keep working and building the AI driver. But I was thinking, to get it to other players, we need to think of quality of life on how to set it up. what if it was just an app in CSP? idk how it would work in content manager. Or is it a companion app you run along side of content manager that then launches from it through it? So in a way we make our own launcher that then replicates content manager and controls it through it. IDK"
- 2026-12-03 12:4x (D), his answers: the channel for the AI work is a **private GitHub repo** (our own code only); **AC runs on D are allowed while he sleeps**, with: "the one problem i ran into was that it spawns my car into the path of the ai and crashes into it if i am afk and dont manually move the car, so on every track you make to test the AI, have the script spawn my car, the player car, in the pit so that it doesnt fuck up the AI driving. So make sure it has a dedicated pitlane. understood?"
- 2026-12-03 13:10 (D): "rememebr to spawn the player car in the pit so it doesnt fk with the AI, since you have so much time here is another target, once you get the AI good, like even beyond my pace perhaps, make the difficulty or like, there will be a slider for each difficulty, easy, which will be a decent, but slower pace, then amatuer or whatever, then fast which would be as fast as me, then speed racer, which is like 99.5 perfect line. Then once that is good, we also must some how make the ai drivers aware of other drivers, human and AI alike. So idk if that should come first from what we have now, because we could perfect the AI line driving by itself, but then throw something else at it and it breaks you know?"
- 2026-12-03 13:12 (D), on cars reacting to each other: "but what can happen when you add multiple of the models that become aware of each other and react? Even human drivers. Interesting, its like interaction bewteen llms but in a more crude abstract way"
- 2026-12-03 13:13 (D), the target for traffic: "I think you have a good understanding for the target with how the AI should be, if its alone, or ahead, or far behind, it is how it is now. But as soon as it meets other drivers, it needs to some how be aware of its lines in real time, like each one affects the other in a dUN DUN DUN loop"
- 2026-12-03 13:18 (D): "but wait so whats your plan for like, how it is utilized in content manager, is it a csp addon? Or are we going to incorporate our own launcher from track builder itself, it could be cool, it isnt its own, just like a wrapper or front that then accesses content manager"
- 2026-12-03 13:23 (D), the front: "we need to copy basically the single screen functionality, choosing the car with the thumbnail images of them and names, the track you pic with the pictures that come with them, the time of day, weather, everything that content manager shows it should be seen there, results, media, content. We can leave the whole of settings to stay in content manager, but if players wanted, it can be a subtle replacement for content manager since you would be using it as a wrapper or whatever. Or do you think, we should replicate the whole functionality of content manager, and be like, see yeah and adopt CSP in our own launcher all together, could that even work? It would also have to incorporate online servers with others that they set up. But idk how that works, all I know is when I join a server that people have port forwarded, it goes through content manager, so say if someone doesnt have t-180 launcher/trackbuilder, they can still interface and play with someone who is on base content manager? I may be over complicating things by a serious degree"
- 2026-12-03 13:3x (D), his answers before sleep: [L-S4]'s first jump: **"No jack there"**. The AI and the jack: "We should some how plan for the AI to use it, say if it detects it doesnt have enough speed, say if someone spun em out before a jump and they wouldnt have enough speed, then use the jump jack, or specific jumps where it might think it needs to, but usually for most jumps, the flight stablizer just needs to be a certain way to make it, if the [L-S1] jump fails its because the stabilizer needs to be set higher, in the negatives means more downforce, 0 and positive give more lift." Nose-down landings on the long flights: "Don't know".
- 2026-12-03 13:40 (D): "but see then this makes me think, we have to make you understand what jumps require a jump jack and which ones dont. and that also depends on what flight stablizer you should run as well. And it is a tricky equation because some tracks dont require you to jump jack, or you can use more downforce then have to use it, but then some tracks let you get away with the more downforce. IDK it is tricky and we will most likely need to do more testing on desktop soon with a new tool that can measure my jump jack presses when i practice on each" / "each track to gain the measurements we need"

- **13:52 (D), his word on P7, the practice recorder:** "yes but no testing for me as i should be sleeeping". Install yes; no test session asked of him tonight. It is proven when he next practises.

- 2026-12-04 01:59 (L), his word on AC runs: "you can open assetto when ever if you need to test it". Read as: the AI-driver runs may launch AC on L without waiting for him at the screen; the run gates (tasklist, his car in a pit box, abort on contact, settings restore) stay.

- 2026-12-04 03:04 (L), run 3 on N2-3, his words: "ENDED the session manually, i dont think it can complete [N2-3], didnt follow ai to see where it messes up have been afk". He closed AC about 8 min in. The record up to there is scored; where it broke is read from the record, not his eyes.

- 2026-12-04 03:21 (L), his words on the AI and the turbine: "does the ai turbine? I feel like it should" / "but then has to be aware of the overheat temp mechanic". Checked: on the ground the AI holds clutch 1 (no turbine; script_opponent.lua:1268, :1382); in the air C's hold presses it. The car models jet heat (script.lua:255-297; damage 700-1000 on ch 18/19; heat on ch 21/22), which the AI does not read. Sent to L292: P reads his ground turbine use; B reads the heat model; E logs 21/22; any ground turbine gets a heat governor.
- 2026-12-04 03:25 (L), his words on how the turbine is used: "the way to use the turbine is rather simple, when ever the line is exactly straight, even for a second in between turns, the straighter the wheels are, the power power is put down. Older update, the turbine was forever and couldnt over heat, and people would use it more in turns or just perma turbine if they had the meddle. some people still think its the same to this day, boosting in corners, wasting their temperature when it should really be used on an exit when the wheels straighten up"
  - Read as the design: press the turbine where the wheels are straight, even briefly between turns, and above all on corner exits as the wheels straighten. Never in corners. Heat is the budget. Whether thrust itself scales with the steer angle in the car's code is checked (B), not assumed.

- 2026-12-04 03:27 (L), his word for the L-S2 run: "i will drive along side it when its ready to get eyes on it". The run waits for him; his car is driven, not parked.

- 2026-12-04 03:28 (L), his word: "nah im here now just go when u can dont wait i will be here". The L-S2 run launches as soon as it is green; no wait for his go.

- 2026-12-04 03:30 (L), his word on L-S2's jump: "it needs to go faster then, with a -3 or -4 it should be able to make the jump it needs more speed, it needs to turbine to go faster". It agrees with C's sim (L292 part A: a lip at 580-705 km/h clears at −2).
- 2026-12-04 03:30 (L), his next line: "-5 is when you need to jump jack". Read as: at stabilizer −5 a jump needs the jack, and at −3/−4 speed alone should do. This fits N2-3 run 2 (it flew at about −5 with no jack, and hit #1's far edge).

- 2026-12-04 04:02 (L), his word on the harness: "also for future, i think its better to do practice sessions instead of actual races". Queued for after run 6: E checks how a practice session holds AI cars (spawn, pit exit, lap end, AC closing), then switches the harness to practice.

- 2026-12-04 04:06 (L), his eyes on run 6: "i watched the jump, it doesnt land it because it jumps too high as well it puts too much yaw spin onto the jump, when it needs to hit it exactly as straight as it can, the AI drives consistent, but is way too slow, even slower than the slowest option should be by a bit"
- 2026-12-04 04:08 (L), his eyes on the ride: "ALSO, the bumpy \"twerking\" still happensn and the ride of the ai isnt smooth like the suspension is fucked. I swear, when we were testing on the oval track on the one where I said its perfect, the one that rivaled my time, tht was the closest it came to looking how it should be almost close to perfect"
  - Candidates for "the oval one": L's run 7 on 12-03 (carout-steer, laps of 50.0-50.1 s at 1.00; his 05:57 "it was fast, i think it works on ovals") and D's D693 oval sweep (carout-stand, 65.31 s at 0.70). Asked him which.
- 2026-12-04 04:10 (L), which oval run: "it was the one that had close to my 15 second time". That is L run 3 on 12-03 (F1, the AI car `carout-sweep` plus its gear hold; AI laps at 1.00 15.640-15.652 s against his 15.181; `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md` "Collated 05:2x"). The ride reference is that run.
- 2026-12-04 04:15 (L), on the gear law: "i think it might need to know how to bang through the gears, when to downshift, and when to upshift even though upshifting is more simple"
- 2026-12-04 04:17 (L), his downshift technique: "how my tech works, I brake to get the rpms down to open up room for the downshift, so i get two birds stoned at once, trail braking can also be important but works slightly different on a t-180 thna regular car"
  - Read as: the downshift is gated by rpm. Brake until the next-lower gear's rpm (speed × its ratio) fits under the shift ceiling, then drop; braking and downshifting are one motion. How trail braking differs on the T-180 is asked of him.
- 2026-12-04 04:19 (L), correcting the librarian's rpm-gated rule: "but it shouldnt auto downshift as soon as there is room, it would land on the rev limiter, it should use the braking to slow down if needed creating more room in that gear to accerlate in, if it doesnt, shouldnt have downshifted and utilized the gear you were in, sometimes in corners all you have to do is let off, not even brake or downshift"
  - Read as: **the gear is chosen for the corner's exit, not for the room.** At the corner's slowest speed ahead, the gear must leave room to accelerate, not sit on the limiter. Downshift only if the current gear would bog there; brake only if the corner needs the speed off. Some corners are a lift only: no brake, no downshift. His catch of the librarian's 04:17 reading.
- 2026-12-04 04:20 (L), on F1 run 3: "I know an oval is a simple track, but damn it was fast on it, i would say it was the same pace if not faster since it was so perfect riding the edges like an AI would lol. I think we had something magical there to understand, because it was fast. Not the AI is slow"
  - The record agrees, in part: on F1 the AI at 1.00 reached 538 km/h against his 507, quicker where the lap is fastest and slower where it is slowest, with a lap of 15.64 s against his 15.18 (rebuild packet :519). Its gear 6 fit F1's 218-538 km/h. On L-S2 the same gear runs at 3,000-4,000 rpm. **F1 run 3's car (carout-sweep) is the reference the driver is measured against from here on.**
- 2026-12-04 04:24 (L): "also, i think it was important right now, reminding you of our blackbox work, how most t-180 tracks best lines go, with the cupping and banking, it breaks conventional racing theory, some lines still tranfer, but the best line is often what did you call it a geodesic"
  - On disk: `research/t180_track_mathematics_2026-09-28.md` §6 (the natural line is almost exactly a geodesic; zero-steer condition κ_g·v² = in-surface gravity ⊥ T) and `handback/p-d182-m2m3-C_2026-09-27.md` M2 PASS: on his replays the geodesic share falls as load rises (bin medians 0.925 → 0.029, ρ −0.50 over 46,768 frames, L-S2 included). Under hard load his line is nearly a surface geodesic: the surface turns the car, not the tyres.
- 2026-12-04 04:25 (L): "but yes, into a heavily banked corner, the fastest line would be on the outside riding the banking, when a conventional racer will aim for the apex of the inside"
- 2026-12-04 04:27 (L), the goal: "but what happens if we spawn multiiple cars at once? Our ultimate goal, say 12 other AIs at once, they need to not just follow my line like racing androids or something, they may learn from my line, but improvise like a real driver as well"
  - On disk already: `research/t180_driver_reacts_to_other_cars_2026-12-03.md` covers what a car script sees of the others (`ac.getCar`), "only the car behind moves", claims shared by `ac.connect`, and a staged build in four steps (§F). It does not cover improvising. That is new.
  - Plan, the librarian's (unweighed beyond the sources named):
    - (1) **His line becomes a corridor, not a rail.** It runs from the spread of his own passes (six on L-S2) out to the family of near-geodesic lines across a bank (the high line and the low line both ride the surface; research §6 and M2). Each AI drives its own smooth line inside the corridor.
    - (2) **Each car has a seeded character,** inside his measured bands: braking point, shift point (0.92-0.96), line bias high or low, jack timing (0.045-0.06 s), turbine use, a passing temperament, and small rare errors. Seeded, so a race can be replayed.
    - (3) **Improvising means picking another line from the corridor** when a car holds its own. Passing on a bank becomes a choice between geodesics, which is the T-180 form of a pass.
    - (4) **Learning, later:** each AI keeps the variations in its corridor that were faster, offline between sessions.
    - (5) **The cost of 12 scripted cars is unmeasured.** A frame-time step at 1, 4 and 12 cars comes before the full field.
  - Order: the single car's pace first, since every car inherits it. Then research §F steps 1-4, with (1)-(3) folded into step 3.
- 2026-12-04 04:28 (L): "this is just for later, we need to get the single one perfect first, then hopefully adding more doesnt break the system we already have. I have no clue how to go about this in the best way"
  - Ruled (captain): the solo car is built field-ready now at no extra cost. No code may assume one AI or car index 1; every per-car choice is a parameter whose default is his value, so the solo car is the field's character zero. The solo test lap stays the gate every field change must pass unchanged.
- 2026-12-04 05:26 (L), his eyes on run 7: "i think it landed the jump but falls after on the next turn. The suspension looks better, but still has the same subtle jankiness with it looking bumpy"
- 2026-12-04 05:40 (L), signing off: "the car besides the twerk and jumps looks alright, but the car needs to be faster ive noticed on [L-S2] it makes everything up till the jump, which is a good thing for now, but its almost too heavy and scared on the brake"
- 2026-12-04 07:40 (L), on F1 (run 3's car): "also, it doesnt twerk, maybe its our own track geometry that is good? Other tracks have hand made geometry"
  - Evidence: B's heave read (p-l292-run6-jackride-B §0), the AI's height over the road sd 0.006 m on the oval against 0.026 m on L-S2. Two things differ between F1 run 3 and L-S2 (the driver and the track), so the test that splits them is car7's driver on F1.

- **2026-12-05 00:35 (L), his words:** "also, the ai driver drives the oval good, but the line could be better with more variation each lap ypu know? Not a carbon coppy each time of the exact same lap, but the same calbire of lines. Then what also will change the AI drive lines is when multuple AIs or even real drivers drive together. creating divergent emergent pathways and lines for the ais"
  - State (librarian): this is (1) and (3) of the 04:27 field plan (:261-263), the corridor and the line chosen inside it, brought forward to the solo car: **one car, a different line each lap, inside the corridor.** The corridor's width comes from the spread of his own passes, so the variation is the size of his own lap-to-lap spread, not an invented one. Each lap gets its own seed, and the line moves slowly across the corridor (a smooth offset along the track, never a twitch), so it stays replayable. The default stays 0 under the 04:28 ruling (:268), so the test lap remains the gate and scoring stays comparable. Other cars and real drivers move the line through (3): a car that holds a line pushes the AI onto another one. Order: after the jump and landing recovery (his 04:28: the single car first).

- **2026-12-05 00:36 (L), his words, watching the split test on F1:** "also the exit on the last turn, it turns too hard, it doesnt need to, it has so much room on the outside to be faster"
  - State (librarian): this matches the known inside bias of profileSteer's aim (`20_driver.lua`:377, the mean of the points 30 and 45 rows ahead: a pure-pursuit chord cuts inside by about L²κ/2). B confirmed it on L-S2 (right side on 8 of 8 banks), and P measured it (0.14-0.63 m inside his line on 7 of 8 heavy banks). On an exit, the chord turns it in where his line unwinds to the outside. Measure next: F1's last-turn exit, AI lateral offset against his line, from the split run's record (P, once E restores).

- **2026-12-05 00:38 (L), his words:** "the way tht I see it, the fastest difficulty for the ai, will ride the banking on every turn, turning the least amount they need to to not overly scrub speed"
  - State (librarian): this is the geodesic in a driver's words. On a bank the zero-steer line is where κ_g·v² equals the component of gravity in the surface, at right angles to the heading (`research/t180_track_mathematics_2026-09-28.md` §6). His own data agree: his steer falls as his line nears that geodesic (`handback/p-d182-m2m3-C_2026-09-27.md`, M2 PASS, ρ −0.50 over 46,768 frames). Tonight's numbers show the AI doing the opposite: it sits inside his line on 7 of 8 heavy banks (P, L292), slides 5-12° in corners against his 0.7° on straights, and loses 65% of its corner speed off the brake (`handback/p-l293-brake-kick-P_2026-12-05.md` §0-1). The rule for top difficulty: per row, at its speed, pick the line across the bank that needs the least steer, i.e. the one where the bank turns the car. Steer is then only the difference. The score: steer and slip in corners, against his.

- **00:5x, correction (librarian), from `handback/p-l293-f1exit-slipsteer-P_2026-12-05.md` §0:** the 0.7° above (00:38 state) is the **AI's own** straight-line slip, not his. I wrote "his", and I put the same wrong figure in the L293 collation ring as C's target. **He slides more than the AI in corners:** a median 13-31° into the turn on his 16 heavy-steer corners on L-S2, 2-64° over all 35. So slip as such is not the scrub; a T-180 is driven with the nose in. C's target is his per-corner slip and steer (`…_evidence/ls2_his_corners.csv`), not "least slip". **F1's last exit:** the AI's path holds the line. Its body over-rotates (nose 41-49° in, then a snap to 16° the other way at the lap line, the same every lap). F1's line is the builder's centred export, so the 13-15 m left unused on the outside is the line's design, not his. That is a case for the least-steer line.

- **00:5x, his 12-04 07:40 question answered (B, `handback/p-l293-jack-B_2026-12-05.md` §3):** it is both, split by axis. The **nose swing is the driver**: on the same car, track and skill, car7's driver swings 5.6° (2.5-7 Hz band) against the old driver's 0.94°, and it carries the same 5.1-5.2° to L-S2. The **pitch and bounce are the track**: 0.17-0.24° and 0.19-0.21 m/s on F1 against 3.2-3.6° and 2.9 m/s on L-S2, about 15×. The swing doubles (9.8°) on blocks where the driver's gain zone changes and the loop resets; that is confounded with corner entry and exit. B's car8 (jack 0.51 m, landing recovery) is built and green, and its run is paused for the usage work.

- **01:0x, C's answer to the 00:38 rule (`handback/p-l293-least-steer-C_2026-12-05.md` §0), and my 00:38 state corrected:**
  - **The bank cannot do the turning at T-180 speeds.** Gravity in the road's plane gives 0.70-0.85 g, and his turns need 5.0-16.8× that. So the zero-steer line has no solution on any of the 8 heavy banks. What the bank gives is the **normal** push, κ_n·v², pressing the car into the road. My 00:38 line "the line where the bank turns the car" was wrong at these speeds.
  - **Disagreement left standing:** `research/t180_track_mathematics_2026-09-28.md` §6 says the natural line is almost exactly a geodesic, and M2 says his steer falls as his line nears one (ρ −0.50). C says the exact geodesic is out of reach. The two can both hold: nearer the geodesic means less steer, never none. That is not settled.
  - **His instinct holds in its practical form:** each heavy bank is a one-sided bowl (17° inside to 55-63° at the outer top), and the least tyre load is about **3 m below the outer top edge**. He rides **2.9-5.7 m** below it. C's built line moves on only 3 of 21 bowl stretches, since blending in and out cost more than it saved.
  - **The slide flips:** the AI's corner slip is about 7° (run 7) against his **13-31°**, so the AI slides LESS than he does. C's file still quotes "his 0.7°", my wrong figure, which reached C before the correction did. The AI's slip is set by the drift loop (slip ≈ 66° per unit of steer, `script_opponent.lua`:943-957). The corner speed loss is still open: it is not the slide.

- **01:1x, C §9 (corrected before run 8):** on all 8 heavy banks he slides more than the AI, a median 18-66° into the turn against the AI's 3-15°, and he steers harder (0.41-0.88 of full lock on most banks; the AI's 203 is 0.06-0.15, on a scale C has not yet matched to his). **Librarian's hypothesis, inferred, not checked:** if the AI's push follows the car's heading (B, "Collated 05:1x": the script's fixed force through forceless tyres), then a nose held 20-30° into the turn points the push into the turn and helps turn the velocity, and a nose near the velocity cannot. That would explain how the AI loses corner speed with the gas on. B reads it: the direction of the script force against heading and velocity, and the speed lost per corner against slip.

- **2026-12-05 03:14 (L), his eyes on run 8 (car9: B's jack at 0.51 m with C's least-steer line, parked, on L-S2):** "the car is so close to landing the landing good, it hits a bad bounce and cant stablize"
  - State (librarian): the jump now nearly lands, which is progress on run 7's "lands the jump but falls after on the next turn". What fails is after touchdown: a bounce the car cannot settle. That is B's landing recovery (`LAND_*`, 0.5 s after touchdown, car9 `script_opponent.lua`:444-447, :1616-1647) meeting the ground spring. Asked of B from run 8's record: the vertical speed and the pitch and roll at first contact, which wheels touch first, the heave over the next 1 s, and what the recovery's steer and throttle did across it.
- **2026-12-05 03:15 (L), his call on run 8's landing:** "i think the stablizer needs to be -1 more"
  - State (librarian): run 9 is the same car9 with the flight stabilizer (WING_1, set in the AI's setup and logged once at its start, `script_opponent.lua`:1417-1424) one step more negative than run 8's. Only that one setting changes, so B's landing read compares the two runs directly. Run 8's WING_1 value is read from its own log line, not assumed.
- **2026-12-05 03:25 (L), his eyes on run 9 (WING_1 one step more negative):** "it made 1 out of 3 landings, the problem is the landing isnt smooth"
  - State (librarian): B's run 8 read gives "not smooth" in numbers (`handback/p-l296-landing-B_2026-12-05.md` §2-§4). The car comes down at about 32 m/s, nose down about 14°, front-right first, with its heading 13-16° off its path. It touches down 52-57 m past its planned row (1.81-1.85 s of flight against the plan's 1.46 s), on a flatter part of the ramp, so it hits the road at about 16-17 m/s across the surface. Then it bounces clear 3 times in 1 s. A smooth landing needs three things: no yaw at the lip (B's car10, being built), the nose matched to the ramp's slope (the stabilizer, run 9), and touching down where the ramp is steep (the spot; not yet worked on).
- **2026-12-05 03:26 (L), his eyes on run 9, the rest of the lap:** "also, the car is consistent around the rest of the track, but it still tweaks out too much like, someone unsure of their line and changes it lots, it says on a good line on average, but isnt smooth with it jerking back and forth on the line instead of smoothly turning"
  - State (librarian): this is the nose swing. B split it on 12-05 (`handback/p-l293-jack-B_2026-12-05.md` §3): it is **the driver**, not the track. car7's driver swings 5.6° in the 2.5-7 Hz band against the old driver's 0.94° on the same car and track (F1). Run 8 reads 5.26° (P, `handback/p-l296-score-P_2026-12-05.md`). It matches his 12-03 07:21 ask, "smooth adjustments rather than jerking", "like a heat seaking missile onto the line". The rate term B sized that night did not remove it. Next: find what in car7's steer path makes the 2.5-7 Hz weave that the old driver (run 3's carout-sweep) did not have.
- **2026-12-05 03:26 (L), relayed by him from the community:** "one thing someoen said in the community, is stop turning in the air"
  - State (librarian): it agrees with B's read. The landing's heading error comes from yaw the car carries off the lip, and nothing in the air takes it out. But the AI does put an input in the air: `airControl` (car9 `script_opponent.lua`:1469-1531) writes a roll couple of +0.22-0.33 just after takeoff (`script.lua`:485-491). B's run 10 registration already names its cross-coupling as the other suspect ("the yaw is made in the air"). So test the tip as its own variant: car10 as built, and car10 with no air steer or roll input, one setting apart.
- **2026-12-05 03:40 (L), his words, from driving the L-S2 jump himself:** "i realized doing the run, i actually make the jump with -5 stabilizer, but i jump jack up, then use the turbine to modulate the pitch downward to aim for the lip of the landing. i will get the telemetry for you in the run here, but make sure you have instruments to measure the jump jacks and the turbine override"
  - Checked (librarian): the AI's `setup.ini` [WING_1] takes the value as signed (B's L291 pin wrote MIN=MAX=DEFAULT=-2). Run 8 ran at **+5** and run 9 at **+4**; he runs **−5**. "One step more negative" was 5 → 4, so it went the right way but started on the wrong side of zero, 9-10 steps from his setting.
  - His technique, read as the design: stabilizer −5, jack for height, then the turbine trims the nose down in flight so the car aims at the landing's lip. The AI already holds pitch with the jet in flight (`airControl`, car9 `script_opponent.lua`:1469-1531). What changes is the target: the pitch should aim the car at the landing's lip, not hold a fixed attitude.
  - Owed before his telemetry is read: instruments that see his jack (charge and release) and his turbine, in his replay and his telemetry file.
- **2026-12-05 03:42 (L), his words:** "bc then you can recplicate the [L-S2] jump with my telemetry and timing". Read as the plan: the AI's L-S2 jump copies his recorded timing. That is when the jack hold starts and ends against the lip, his turbine presses in flight (when, how long, how deep), and stabilizer −5. Source: the "Jump practice" file from his run (installed on L 03:4x) plus his replay.
- **2026-12-05 04:09-04:11 (L), his words:** "I GOT ONE recording for the landing, work kept distracting me, usually need undivided attention" / "it wasnt perfect tho, like 95% perfect"
  - On disk (checked): AC's Documents folder on L is `%USERPROFILE%\OneDrive\Documents\Assetto Corsa`, not `Documents\`. It holds:
    - 29 Jump practice sessions, `jump_practice\2026-12-05_*.tsv` (03:49:48 to 04:08:38), 59,457 frame rows;
    - his replay `replay\*_051226-035242.acreplay` (864,364 B, saved 03:52:43).
  - The instruments see his inputs. The button column reads 16 on 339 frames (a jack bit; P maps which). The turbine (clutch) is below 1 on 8,937 frames. WING_1 is −5 on 6,754 S rows.
  - The big jump's J lines (lip 439-460 km/h) come in two kinds. One flies 185-191 m, 1.47-1.57 s, top 8.7-9.8 m (e.g. session 035024: 454 km/h, land pitch −16.4°, grade −10.2°). The other flies 33-46 m with a 15-20 m top, which is another lip.
- **2026-12-05 04:31 (L), his words:** "yes all good". This answers both questions asked at 04:2x: (1) AC is free, so his hold is lifted and E runs the queue 10, 10b, 11, 12, 12b, 13 with car 0 parked; (2) his installed v0.12.0 is the version players drive. So car13 takes his car's jack law (full force for charge/10 s, `script_jumpjack.lua`:110 in his `data.acd` sha256 310923234c261cf6…) with his timing from P §6.
- **2026-12-05 04:34 (L), his words:** "Ohyeah is about to release relatively soon new t-180 update. there will be the classic controller you see, and then a new one he calls modern controller. We will master the classic controller now, and when the new release comes out, we will do a revise of classic to see if anything changed, and then attack the modern controller to see how much transfers over. It will be all open source on ohyeahs github. But dont worry about that now" / "it isnt just the jump jack, you have to see the turbine override i did, and try find similar timings for it to pitch the nose down to land proper" / "this is just for the [L-S2] track, we might need to test and make each track good for certain jumps, but ideally find a universal solution for each jump that works for a majority"
  - Checked in his live `cfg/controls.ini` (INPUT_METHOD=X360): the jack "all" (`__EXT_LIGHT_A`) is pad **B**, which the app records as bit 16. **The turbine override is `__EXT_LIGHT_B`, pad LB (key `[`)**, the burner: in his car (`script.lua`:178-183) it forces the turbine to full and the afterburner on. **The Jump practice app does not record it** (`jump_practice.lua`:214-215 list only the five jack ids). The clutch axis is unbound, so the clutch dips P read on the run-up are not his input. inferred: AC's auto-clutch on gear changes. P's §0.4/§7 "override = 1 − clutch", and my 04:17 ring that agreed with it, misread his words. His override timing is **not on disk**: one more recording is needed after the app gains the bit.
  - Plan: master the classic controller now; revise when the update lands; then the modern controller. Per-jump: the aim is a rule from each jump's geometry that works on most tracks, not per-track timings.
- **2026-12-05 04:36 (L), his words:** "its because there is no clutch, and is replaced with the override, there also exists something called corner control, which is like, it modulates the angle like a turn boost not sure how to describe it"
  - Checked in his car (b-l286 extract): the clutch channel IS the override. `1 − clutch` drives the turbine (`script.lua`:173), the turboshaft throttle (`script_turboshaft.lua`:134), and **corner control** (`script_wheelsteerctrlr.lua`:202-206: gains front/rear from setup items 10/11, curve item 12, yaw-rate multiplier item 15). His `controls.ini` binds `[__EXT_KEYBOARD_CLUTCH]` to JOY=1 BUTTON=5, so a button feeds that channel. **So P's `1 − clutch` reading stands, and the run-up dips are his override, not auto-clutch.** The burner on LB (`__EXT_LIGHT_B`) is a second, separate full-turbine button, and it is unrecorded.
- **2026-12-05 04:36 (L), his word:** "RB". The override is pad RB. This agrees with `[__EXT_KEYBOARD_CLUTCH]` BUTTON=5 (RB is XInput button 5, inferred from the usual A0 B1 X2 Y3 LB4 RB5 order). So the recorded clutch column is his RB press, and the burner is LB.
- **2026-12-05 04:37 (L), his words:** "no i didnt press RB. I use LB for the TURBINE OVERRIDE, the turbine override is different than the corner control, look into the ohyeah t-180 repo"
  - Checked in ohyeah's repo (local clone `b-l286/car`, fetched to origin/main 931d883, 2026-12-04):
    - README:16 names the "Turbine Throttle Override" control: "used often both during turns (for extra cornering force under high drift angles) and on straights (for extra acceleration)".
    - It is `__EXT_LIGHT_B` (`script_controls.lua`:16, `burner`). His LB. It forces the turbine throttle to 1, and the afterburner once spooled past 0.9 (`script.lua`:232-237).
    - **Corner control is the clutch channel** (`script_wheelsteerctrlr.lua`:187, setup tab CORNER CONTROL). With `CORNER_TURBINE_ON_CLUTCH` (default on, `script.lua`:46, :240) it also feeds the turbine.
  - So his in-flight nose-down tool is the override on LB, which the app does not record (P's bit 32 is owed). The AI's jet runs on the clutch channel, which is corner control, not the override.
  - The clutch column's 8,937 frames below 1 stand against his "i didnt press RB". Named, not resolved. inferred: AC's own clutch on gear changes.
- **2026-12-05 04:42 (L), his words, watching run 10 (car10):** "the AI from the latest run still has the subtle chasing its steering, remember the ball chasing analogy. We need to make it so it doesnt need to chase the last mistake, i think it defintelly is better than it was, but still has the subtle twerk. Also, it lands the jump just barely wiping out, and the pace is slightly slow but very consistent and doesnt crash anywehre else but the jump maybe"
  - The analogy is on disk: `cards/watch-the-bearing.md`:28-35. Pursuit aims at where the target is now and arrives late. Interception aims at the meeting point and corrects only when the **bearing** drifts (proportional navigation). For the steering: aim the car's predicted course at the line ahead, and do not correct the present error at the nose.
  - car10 keeps the rate part (`LINE_RATE_T_S` 0.3) that C found hunting at 3.5-3.75 Hz. car11 is car10 with it off, and runs next.
- **2026-12-05 04:43 (L), his words:** "the pace is really slow even if it is consistent, my fastest time right now is 1:28.5 something". His 88.5 s on L-S2 against run 10's lap 2 of 111.8 s: the AI is 23.3 s (26%) slower. Checked: runs 8-10 run under a pace cap (`t180_pace_sweep.txt` base 0.70, max 0.70; the AI level alone gives 0.77), kept so the runs compare on one footing (`handback/p-l296-runs10-13-E_2026-12-05.md`:17-18). Plan: 10b, 11 and 12 stay at 0.70. Then a pace-sweep run on the best car, 0.70 to 1.00 in 0.05 steps per lap, to find where it starts to crash and what its lap time is there.
