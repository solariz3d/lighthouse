# What is really still open (researcher 7, D, 2027-01-01, read between 12:55 and 13:30)

Read only. Row numbers are lines of `loop/OWED.md` as it stood at 13:20. T-180 shas are read at `8f322f8c`, which is `origin/main`; the checkout in Downloads stands at 12d8c2d9 and is behind it.

## 1. The answer
Of the 52 rows the check calls owed, 14 are done or overtaken, 19 are open (17 in truth, two stand twice), 4 are half done, 1 is in work, 5 only wait for their day, and 9 are the owner's. All 29 STALE lines are bookkeeping, and of the 25 branch lines only two hold anything not on main. The next T-180 release is not held up by this list but by things that are not on it: no green run on GitHub since 25 November, 17 standing test failures, no whole suite since D989, a changelog that announces what the release leaves out, and the owner's yes.

## 2. What we already had
- `loop/open_all_2026-12-28-D.md`: the last inventory. Its "faults" line is nearly all mended since.
- `loop/OWED.md`, `loop/LAP.md`, `loop/map_d731_record_branches_2026-12-16-D.md` (the older branches).
- `research/speed_up_2027-01-01/8_hub.md`, section 3: it found rows 108, 111 and 112 out of date before I did; I use its evidence there.
- The check: 89 OWED, 29 STALE at 18:55Z = 1 push line, 25 branches, 9 worktree lines (not looked at, as asked), 52 rows, 2 laps.

## 3. The OWED rows
State: DONE, OVERTAKEN, OPEN, HALF, IN WORK, WAITS (nobody can or should act now), OWNER. Group: see section 6.

| row | what | state | evidence | size | group |
|---|---|---|---|---|---|
| 34 | difficulty slider | WAITS | settled 12-28, built with the driver: `loop/plan_driver_difficulty_2026-12-28.md` | - | - |
| 35 | our own driver | IN WORK | laps D991 to D1008, `LAP.md:110-126`; the row still says "opens after inquiry 6" | - | - |
| 36 | drivers to dress | WAITS | needs its own talk, nothing begun | large | - |
| 37 | launcher, six questions | OWNER | `loop/plan_t180_launcher_2026-12-05.md:289-301` | - | - |
| 38 | STOP over a draft, tried once by hand | OWNER | never run, by the row; no later run found | small | - |
| 45 | the fused-sense record | OWNER | not started, by the row | - | - |
| 46 | scratch space, and the 12 TB disk | HALF | the disk is in: Z: 11 T, 9.4 T free. C: has 147 GB free, but `C:/consonance-scratch` has 1,177 entries (610 on 12-21) | medium | F |
| 74 | branch `design/films` | OWNER | 9 documents, none on main | small | A |
| 84, 100 | 88 or 89 evidence files on L only | OPEN, one thing twice | no ruling found since; L's handoff of today still names 91 changed files as old evidence | small, on L | - |
| 88, 99 | native door: say a refusal once; see a post never read | OPEN, one thing twice | `native_door.rs` last changed 12-06 (c36c38295) | medium | C |
| 92 | hub at the display's resolution | DONE | T-180 4c53f6aa (12-12), capped at 1.5; `app/home/world/pixels.js:26` | - | A |
| 97 | Rattle | WAITS | not on Windows, by the row; not looked up again | - | - |
| 98 | a now for the room | WAITS | at his word, another day | - | - |
| 103 | a test for an emptied queue | OPEN | no such test found in `delivery.rs` | small | C |
| 106 | the track check still uses the old car: 200 N per m/s | HALF in code, **OPEN on main** | `src/validate/limits.js:49` still 200; the change is unfinished on `a-l406-limits` bfc91eaa, not to be merged as it is (`handback/p-l406-third-land-R_2026-12-25.md:89`) | medium, prove it | D |
| 107 | scope gate red on files joined from a sibling | OPEN | `graph_gates.rs` last changed 12-23 (c4a10b181); nine such reds since D990 (`6_throughput.md`, 3.5) | small | C |
| 108 | does every place come in? | DONE | all 53 in after 92 s (`handback/p-d982-join-C_2026-12-27.md:11`); today the hub asks for 26 and 3 more, by design (`8_hub.md`) | - | A |
| 109 | aqueduct water two minutes late | IN WORK, new today, not in the 52 | `loop/map_cassettes_and_night_tape_2027-01-01.md`, piece 4 | small | - |
| 110 | drive-in: black band at the saloon's tyres, the sign, the rust | OPEN | the "dark under the cars" (8c85c52d) is older than the finding; only 59565c17 touched the place after, and nobody looked at the tyres | small | G |
| 111 | stops without a name, the grandstand first | DONE | 28491a6f, joined by 48cb49d4; what stutters now is other work (`8_hub.md`) | - | A |
| 112 | close versions in steps of 50 to 150 ms | OVERTAKEN | the eye is never near enough to the yard to load it (`8_hub.md`) | - | A |
| 113 | what the new cars cost | DONE | the same as the old set within 0.1 ms: `handback/p-d982-run-E_2026-12-27.md:5` | - | A |
| 114 | one proto bare grey | DONE | 34d1cc30, carried as cc198328; all 18 cars beside their preview: `handback/p-d988-faults-C_2026-12-28.md` | - | A |
| 115 | chrome lost after Paint | DONE | f8034cf4, joined by dffb6464; same page | - | A |
| 116 | late frame as the camera leaves for a picked car | OPEN | 349bddc6 is not on main and has no twin there (`git cherry`) | small | G |
| 117 | a car that cannot be read holds the camera | DONE | 8e2792c5; `app/home/world/world.js:640` | - | A |
| 118 | five files with no row in the look's table | DONE | all five named in `src/export/look/table.js` or `crossings_rows.js` (lines 54, 100, 135, 137, 139) | - | A |
| 120 | flat wall and spikes round the old village | OPEN | not named in today's canyon map or its packets | medium | E |
| 122 | hub and Assetto from one line of code | HALF | joined by 601b699f, effects have rows in `crossings_rows.js`; not done: a world with every hub build | small, a rule | F |
| 123 | Git's manual page opened by itself | WAITS | seen once; no guard was built | small | B |
| 124 | no whole suite on ae4959d3 | OVERTAKEN | whole suite on cd45fcb8 and 54585f56 (D988, D989). The same debt now stands for 8f322f8c | - | D |
| 125 | smaller hub effects missing in the game | HALF | made in D989: dirt and wear, beams, marble, lit rooms, fire, lamps (`src/export/look/`). Left: painted lines, the farms' close plants, and four small ones in `handback/p-d989-looks-C_2026-12-28.md`, 8 | medium | F |
| 126 | light that water throws | OWNER | `lib-bridge-light` 572210d6; 2 commits, 805 behind; clashes in `CHANGELOG.md`, `roadside/index.js` and its test | small after a yes | - |
| 127 | a `.blend` as an environment | OWNER | `o-d904-blend` 0b3c16c7; 2 commits; clashes in `CHANGELOG.md` only | small after a yes | - |
| 129 | busy run called idle | OPEN | `heavy-run.js` last changed 12-28 (4d11e2f31); no mend found | small | B |
| 130 | the sand's noise worked out once | OPEN | `o-d937-sand` 9883f384; clashes in `grounds_worker.js`, `MAP.md`; one timing decides, or drop it | small | G |
| 131 | darker, closed bushes | OWNER | `a-d953-bursage` 1702b4a3; clashes in `kit/green.js`, `MAP.md`, `CHANGELOG.md` | small after a yes | - |
| 132 | two voices for one car | OWNER | `C:/consonance-scratch/o-d932-out/fumee/fumee.html` is still there | small | - |
| 133 | may the songs be public | OWNER | eight by now, all on NEVER-PUSH branches | - | - |
| 139 | `portable-paths.test.js` red | OPEN | last changed before the row was written; not run by me | small | B |
| 140 | a refused pane is told to ring the chair | DONE | it is told to raise its hand now: `consonance/hooks/graph-write-gate.js:597-600`; the row was not closed | - | A |
| 142 | dragging the extra bank, twice too dear | OPEN | `core-extra-bank-drag-cost` red twice at D988, green alone at D989; a clock test at its own bar | medium | D |
| 143 | the map in the game, and each effect timed | HALF | that map was timed 12-28, and D990's stands in its place since 12-29; the sweep of single effects is still owed (`loop/handoff_lighthouse_2026-12-29-D.md:33`) | small, needs the screen | F |
| 144 | the hub over 4 GB | OPEN as a bar | 7.6 GB for the browser; the page alone cannot meet 4 (`handback/p-d989-memory-A_2026-12-28.md`). About 0.5 GB is there to take (`8_hub.md`) | medium | G |
| 145 | two platforms drawn and not hit; one wheel's width floats | OPEN | `handback/p-d989-write-B_2026-12-28.md:7`; nothing later names them | small | E |
| 146 | the word "water" in a note | OPEN | `app/home/settings/graphics_profiles.json:50` | tiny | D |
| 147 | the flight along a road, timed | OPEN | tried once, ended by its limit (`handback/p-d989-landing-R_2026-12-28.md`, 8); owed again in D990's landing, 6 | small | G |
| 148 | push gate on L | DONE | installed and tried on L: `librarian/2026-12-31.laptop.md:6` | - | A |
| 149 | a command after a single `&` | OPEN | the gate's last change is D991 (79a8fbc75), which found it | small | B |
| 150 | Harmonia's raised hand | DONE | 645d19405, inside the commit the running app was built from (a952cef1e) | - | A |
| 151 | D1005's two pieces | DONE | `handback/p-l421-practise-C_2027-01-01.md`, `p-l421-first-E_2027-01-01.md` | - | A |

The two lap lines: D1009 has landed (`LAP.md`, 12:43) and goes with the next push. D1007 is open and in work.

### The 25 branch lines
Counted for each branch: how many of its added lines stand on main.

| branches | state | evidence |
|---|---|---|
| `e-d762-janread`, `e-d762-janread2`, `c-d762-try`, `p-d762-clear`, `b-`, `c-`, `e-d762-list`, `o-d762-benchread`, `p-d761`, `e-d761`, `o-l395-meter` (11) | DONE | every added line is on main |
| `a-`, `b-`, `c-`, `o-d761`, `c-l395-reader`, `e-l397-merge` (6) | OVERTAKEN | nearly all there, or moved and reworked; every test named on A's and B's branches is on main but one, and that one looks renamed (inferred) |
| `a-d773-graph` | DONE, by another road | held red for file size; its functions are on main since 70cc01cc9, in a file of their own |
| `e-d757-read-order`, `e-l397-read`, `b-l397-paneverb` (3) | DONE but a map line each | only `map/E.md`, `map/B.md` and 8 lines of one hand-back differ |
| `e-d985-builder-flight` | OVERTAKEN | the same bench came to main finished, 5d8ece30c |
| `b-d765-farmsfar-rec` | one plan is only there | `loop/plan_d765_farmsfar_2026-12-23-B.md`, 22 lines: take it in, then archive |
| `design/films` | OWNER | row 74 |
| `rooms-substrate` | not on GitHub | a left-over local name; `git ls-remote` does not have it. `remote.origin.fetch` takes only main, so the other names are never cleaned |

## 4. The STALE lines
None hides lost work. `handoff-check.js:278-281` wants a sha that is on lighthouse main, and these rows give another sort of sha or none. Put the commit that recorded the thing in the last column:

| rows | what is there now | put this |
|---|---|---|
| 16 `branch` rows | the tip of a branch that was moved to `archive/`; all 16 are there on GitHub, no old name left | 590672031 |
| private files carried to D | part of a zip's sum | d028a350e |
| gates that cannot start; the gate for Oscar and Papa; `tier-gate.js:402`; the workshop's tests; `heavy-run` and memory; push gate and several branches (6) | a dash | 4d11e2f31 |
| low sun; the desert floor (2) | a dash (the work is in T-180) | 18a102d6f |
| own cars on the tables | a hand-back's path | fa0d83062 |
| hub without its world | a dash | a7a602ed7 |
| four list rows in one line | none | f9da1e6a4 (car files); fb7869021 (the other three) |
| two laps at once | - | gone when D1009's row is pushed |

D's half of these is done too: push and delete gates refuse when they cannot start (the installed settings say so), `reserve_panes` and `heavy.free_gb` are set.

## 5. Only the owner can answer
1. May the next public release go out, and with the desert map for Assetto or without it?
2. May the songs be in the public repository? (A release does not need them: the hub plays a player's own folder.)
3. The light that water throws under the bridges: in or out?
4. A `.blend` file picked as it is for one's own environment: in or out?
5. The darker, closed desert bushes: in or out?
6. Which of the two new voices for that one car, or neither?
7. The launcher's six questions: are any still alive, now that the hub is built?
8. May the films' design papers go on main?
9. The fused-sense record: plan it, or let it go?
10. May the four redrawn car cards be shown to others, when their makers allow the art unchanged only? (Asked before a release, not before his own build.)

Row 38 (STOP over a draft) needs his hand once. My view: drop it, or let a seat try it in a spare pane.

## 6. What to do, in order
**A. The record, one pass (small; the librarian).** `loop/OWED.md`: close the 14 rows, put in the shas of section 4, join 84 with 100 and 88 with 99. Take in the farms' plan, then move the 23 branches to `archive/` as on 12-22 (under the same word, or a new one). *Gains:* 14 rows, 28 stale lines and 23 branch lines leave every wake, more than half of what the check prints. *Wrong if* the next check still shows more than about 60 lines.

**B. The release's base, one builder (medium; T-180).** Rows 106, 142, 146, then the standing reds and GitHub's run: `src/validate/limits.js`, `raygap.js`, `app/home/settings/graphics_profiles.json`, `app/home/world/lost.js:75`, `.github/workflows/ci.yml`, `scripts/test-fast.cjs`. Split the GitHub run into parts side by side; it is ended at 75 minutes each time. *Cures:* nobody can tell a new red from an old one. *Wrong if* a push to main still ends "cancelled".

**C. The land, together with D1007 (medium).** Rows 120 and 145, in `tools/hub-land.cjs`, `tools/land/*` and the cliffs' place, while the land is being made anew; every change of land costs a new bake and a new map. *Wrong if* the village's wall is not in the land's files but in its own place only.

**D. One visit to the game (small; needs the screen).** Row 143, with the streaming try of `1_frames.md`. *Gains:* the dearest effect has a name. *Wrong if* the add-on does not take a setting up while it runs.

**E. The room's tools, one builder (small to medium).** JavaScript: rows 129, 139, 149 and 123 (`consonance/hooks/`, `consonance/tools/`), and let the check fold rows marked `held` (`handoff-check.js:283`), which it prints as owed. Rust, with the next app build: rows 88, 103, 107 (`native_door.rs`, `delivery.rs`, `graph_gates.rs`). Row 107 first: it is the one that stops green work. *Wrong if* a file changed by nobody in the graph passes the gate.

**F. The hub's small ones, one builder (small each).** Rows 110, 116, 130, 147, 144: `app/home/world/world.js`, `areas/cinema/`, `outside/grounds_worker.js`, `scenepass.js`. Order and figures: `8_hub.md`. After the cards are in, since both are in the hub. *Wrong if* the flight along a road shows a long frame; then that goes first.

The letters in the table: A is A; B and C are E; D is B; E is C; F is D; G is F.

## 7. Between today and the next public T-180 release
The last one is 0.5.0, 2026-12-10 (`gh release list`; `src-tauri/tauri.conf.json:4` still says 0.5.0). Main is 8f322f8c. Checked, in the order I would clear them:
1. **The owner's yes.** Every landing order since says "no public release" before he has looked.
2. **What is on no main yet.** Canyon walls (D1007) and the cards with the new theme are both in work. Cut the release before them or after them, not through them.
3. **The tests.** Whole suite last on 54585f56 (D989): 6,882 tests, 22 failed, 17 of them standing: `world-lie` 6, `design-tokens` 3, `hub-ground` 3, `hub-network` 2, `hub-roadside`, `roadside-ring` and `hub-assets` 1 each (`handback/p-d988-landing-R_2026-12-28.md`, 6). D990 ran 72 files: 3 red, and a raw colour behind them.
4. **GitHub.** Of the last 60 runs none is green: 53 cancelled, 7 failed. The last green one is of 2026-11-25, before 0.5.0. The newest was ended by its 75-minute limit (run 52685746855).
5. **The track check judges by the old car** (row 106). For people who build tracks this is the most important one: the program calls safe what the newer car may not hold, for it has less downforce than the 200 N per m/s we use (`loop/update_l406_limits_2026-12-25.md`).
6. **The changelog.** Nearly 1,200 lines under Unreleased, with Added three times, Changed and Fixed twice each. Building in the desert is off for everybody else (`src-tauri/src/lib.rs:378-380`), yet lines 41, 255 and 256 announce it: take out or reword (the rule: `loop/change_l406_desert_is_ours_2026-12-25.md`).
7. **The map for Assetto.** The hub can fetch and lay it, but the address is empty as shipped, and the two graphics profiles are not timed (both said in the changelog, under Added). Either give it a home and an address, or say that it is not out yet.
8. **Size.** The installer of 0.5.0 is 20 MB. The tree grew from 36 to 483 MB; the owner's own build today is a program of 329 MB, songs in it. Nobody has built or weighed a release since.
9. **The words round it.** README's "current installer", version number, release notes; then `node src-tauri/release.cjs`, which also looks for private paths; then one install on a clean user with nothing set, where the desert must not show in the builder.

Not in the way: the songs, the driver, the ten questions but the first, and the hub's memory. The cards' pictures stay private (`loop/map_cassettes_and_night_tape_2027-01-01.md`).

## 8. Guesses, set apart
- The 17 standing reds are mostly tests that describe an older land or an older rule, not faults. Nobody has sorted them; I read only their names and counts.
- Three or four parts would bring GitHub's run under 30 minutes. Not tried.
- B is about one afternoon for one builder if the limits change is taken up from bfc91eaa and not begun anew.

## 9. What I could not find out
- Whether rows 110, 139, 142 and 145 still fail today: each needs a look or a run.
- Why `hub-assets` is red on `signs/sheet.png`; it has a row in its manifest, so perhaps its size. Look before a release, since that test also guards licences.
- What L has on its disk (rows 84 and 100).
- Whether the 9 worktree lines hold anything; left out as asked.
- This page has no line in `research/INDEX.md` yet: I was to write one file only.
