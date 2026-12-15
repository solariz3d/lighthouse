MAP LINE: A (L), L380 restart sweep, read only: 17 rows, FOLD 4 / WAITS 12 / PARKED 1, measured at BASE 9ba71d634 (code identical at 8fead2570: `git diff --name-only 9ba71d634 HEAD -- . ':!exo_memory' | wc -l` → 0). handoff-check's 34 OWED lines each ruled L or not L (§3). One thing parked: Harmonia's first fresh request has not happened yet.

# L380, the restart sweep (A)

Order: `[chair:MAIN]` L380 THE RESTART SWEEP, sent 2026-12-15T10:13:36Z. Packet `exo_memory/loop/packet_l380_restart_sweep_A_2026-12-15.md` (01b927de1). Tier: check it. No code edit, no build, no restart, no install. This file is the only thing written; by the packet's ownership line the map line is at this file's head and `map/A.md` is not touched.

His words, from the packet (:6-7), verbatim: "why didnt we do all this before restarting the first time? Once we do this i bet there will be something else that comes up making me need to restart even again" and "so all lighthouse work must be done before the next restart, no more restarting again".

## 1. The one line that matters

**After L380 lands with the four FOLD rows in, nothing I could find still owes a restart.** Two conditions sit on that sentence, and one gate cannot be met as written:

1. **Harmonia's floor is unmeasured (row 3, PARKED).** If its first fresh request comes back near 51k and the room wants it under 40k, that fix is Rust and belongs in L380 now, not after the restart. One turn of Harmonia settles it. It should be taken before the build packets close.
2. **Every word change must be merged before the restart (row 9).** The briefs and cores are copied into the exe's folder at build, so a words fix that lands after the restart waits a whole restart.
3. **The gate "handoff-check showing no L app row owed" cannot read clear before the word.** The app row compares the running exe's file time to origin/main's newest commit under `consonance/src-tauri` (`handoff-check.js:146-153`), and the exe cannot be rebuilt while it runs (`launch.ps1:264`, "The rebuild below cannot happen while the exe is locked"). Once L380's Rust is on origin the row reads OWED until the relaunch builds. A reading that can be met: at the word, the app row names only commits inside L380's landing (and 612e124af); after the relaunch it reads OK.
   - OWED.md:48 is stricter still: "no L row owed except his and D's". Under it the 19 branch rows block the word until each is ruled in OWED.md (§3). None of the 19 is restart-gated. That is the librarian's to rule or reword.

## 2. The rows

Each row: the item, its source, what a restart or rebuild does for it, the ruling.

### FOLD (4)

**Row 1. handoff-check's app row, 612e124af.** FOLD: it clears at L380's rebuild and carries nothing of its own.
- checked: `git show --stat 612e124af` → 3 files: `consonance/hooks/sessionstart-body.js`, its test, `consonance/src-tauri/src/MAP.md`. Only MAP.md is under src-tauri.
- checked: `git diff --stat 538767f19 HEAD -- . ':!exo_memory'` → 7 files (two hooks and their tests, `tools/lap-open.js` and its test, `src-tauri/src/MAP.md`). No `.rs`, nothing under `consonance/ui`, nothing under `brief/`.
- checked: `grep include_str!|include_bytes!|include_dir!` over `src-tauri/src` and `build.rs` → 31 hits, none naming MAP.md; `tauri.conf.json:31-39` bundles only `brief/` files.
- inferred: the exe was built from 538767f19 (the librarian's `laptop.md:73`; by time the next commit after it is 241abf67b at 03:32:04 local, after the exe's 03:29:44).
- So the row is true by the clock and empty by content: a rebuild today would compile the same Rust. Nothing has to land first.
- checked: the hook half of that merge is already live. Installed copy against HEAD, CR-stripped sha256: `sessionstart-body.js` 4015d6871dba both, `hooks/wake-gate.js` eea69abe0baf both.

**Row 8. The installed exe's hash, owed since L377.** FOLD: a record taken at the restart, by the lander or the librarian.
- Source: `handback/p-l377-land-R_2026-12-15.md:67-68` and `p-l378-land-R_2026-12-15.md:79` ("The installed hash is the sha256 of the release exe after his restart's build").
- checked: `laptop.md:73` records the 03:29 build's time and commit, and no hash.
- checked, so the old one exists before the rebuild overwrites it: `sha256sum C:/build/lighthouse-target/release/consonance.exe` → `712133635b7bc5255c59778f1250a203f912131c1a17e6cb00d726382ee859fb` (file time 2026-12-15 03:29:44.47 local, 17,013,248 bytes, process 3484 started 03:29:46).
- After L380's relaunch: the same command, into the landing's record.

**Row 9. Words are built in, not read live.** FOLD: B's words piece, the chair's room-reader line and E's two Harmonia word gaps all have to be merged before the restart.
- checked: `tauri.conf.json:31-39` copies `brief/BOOT.md`, `SEED.md`, `BASE_JOURNAL.md`, `COMMITTEE.md`, `BUILDING.md`, `LIBRARIAN.md`, `THIRD_PLACE.md`, `brief/core/*.md`, `brief/room-settings.json` beside the exe at build.
- checked: `main.rs:4403-4415` `room_brief_at` reads a copy in the data folder first, else the built copy. `ls C:/Consonance/data/core` → no such folder; no `data/BOOT.md`, `COMMITTEE.md`, `BUILDING.md`, `LIBRARIAN.md` or `room-settings.json`. So every seat's core comes from the built copy.
- checked: the built copies are current now. CR-stripped sha256 of 12 files (7 beside the exe, 5 under `core/`; `BASE_JOURNAL.md` not compared) in `C:/build/lighthouse-target/release` against HEAD's `brief/` → 12 compared, 0 differ.
- Sources of the words owed: `laptop.md:134` (the room-reader line, into B's packet; the chair's carry `pinned/main.md:45` holds it), E's (b) and (e) as its ring summarised them on the board (two word gaps in Harmonia's core; I did not open those sections of `handback/p-l380-retire-map-E_2026-12-15.md`), and row 6 below if the lander's rule is reworded.

**Row 11. The push and the one tracked edit, before the relaunch.** FOLD: a step before the word, the lander's and the librarian's.
- checked: handoff-check line 1, "local main has 11 commit(s) not on origin/main: push owed" (13 when this was written: E's map and one chair carry followed).
- checked: `git status --short` → 1 tracked file modified (`exo_memory/librarian/2026-12-15.laptop.md`), 89 untracked, all under `exo_memory`.
- checked: `launch.ps1:386-396`: at launch a tracked change is parked in a stash before the fast-forward, and stays parked if what arrived touched the same path.
- inferred: with origin 0 ahead (last fetch 09:48Z) the launch has nothing to pull, so nothing parks. It turns real only if D pushes between now and the relaunch. Committed and pushed first, there is nothing for it to park.

### WAITS, NOTHING BREAKS (12)

**Row 2. The fixed-seat Rust floor, the chair.** WAITS: the settings route took, measured.
- checked: `data/usage-ledger.jsonl`, seat 0c0c0c0a, first turn row after its retire (persist.log:5680, 1797328748 = 09:59:08Z): **10:07:48Z, context 37,924** (in 2, cache_create 19,217, cache_read 18,705); the row before it was 215,328. Bar 40k; the trace's forecast was ~37.9k (`stall_trace…:110`).
- checked: `instances/main/.claude/settings.local.json` holds 1 `Artifact` line and `skillListingBudgetFraction: 0.001`.
- checked: `main.rs:5492-5498`: the Rust floor is the same two things (`FLOOR_DISALLOWED = "Artifact"`, the 0.001 fraction) and reaches only a managed `sibling-` seat (`floor_launch_for`). Rust would add nothing the settings file does not already give this seat.
- What does not carry: the settings file is in the instance folder, outside git. D needs the same two keys by hand, and a rebuilt instance folder loses them. No restart on L either way.

**Row 4. The fixed-seat Rust floor, the librarian.** WAITS: a recorded fail by decision, not a build.
- checked: seat 0c0c0c0b, first turn row after its retire (persist.log:5685): 10:02:03Z, context 55,778. Over the 40k bar.
- Source of the decision: `laptop.md:92` (the librarian keeps Artifact and its skills; check 3 records it as a FAIL). The Rust floor's only content is the two things it keeps, so no Rust lap moves this figure.

**Row 5. install.ps1:651, the D-only holds on L.** WAITS: not restart-gated at all; it is a file copy in a PowerShell script.
- checked: `dev/shell/install.ps1:651` is still `} elseif ($f.Hold) {` (the line has not moved). Two manifest rows carry a `Hold` string with `HoldOn = @('D')`: `dispatch-gate.js` (:203-204) and `carrier-drift-watch.js` (:210-211). `Get-HoldHere` (:516-518) rightly returns nothing for them on L, so they fall through to :651, where the string is truthy and the copy is refused as a "two-way conflict".
- It bites only when one of those two files differs from the repo. checked: both equal now, CR-stripped sha256, installed against HEAD: `dispatch-gate.js` 289c108a48d1 both; `carrier-drift-watch.js` a43f795a607d both.
- inferred: L380 touches neither (E's split, `p-l380-retire-map-E:161`, names `sessionstart-pinned.js` as the only hook). If one changes later, `-Check` prints HOLD loudly and the lander copies by hand with a backup, as at L379.

**Row 6. `-Check` exits 1 with every line ok.** WAITS: no restart in the fix that needs none.
- checked: `install.ps1:1010-1012`: exit 0 needs `$regBad` 0, and `$regBad` counts `$notDeclared`. Harmonia's count, `p-l379-land-R:81`: 5 REGISTERED, NOT DECLARED (transcript-watch, sessionstart-ambient, dream-watch, ferry-watch, board-digest). inferred: still 5; I did not run `-Check`.
- checked: handoff-check's own hooks line is OK ("DRIFT 0 · ABSENT 0 · DECLARED NOT REGISTERED 0 · EXCLUDED BUT LIVE 0"): it reads the counts, not the exit code.
- Two ways out. Declare or rule the five in the installer's manifest: a script edit, no rebuild. Or reword the lander's step 4: that text is `brief/core/harmonia.md:23`, a built-in file, so it would ride row 9 and must be in B's piece before the restart.
- Until one is done, L380's hook install will hand back the same exit 1. Nothing breaks; the lander reads the lines.

**Row 7. The dispatch-gate hold.** WAITS: closed at L379's install, nothing owed.
- checked: installed `~/.claude/shell/dispatch-gate.js` equals HEAD (289c108a48d1 both). Control: the backup `dispatch-gate.js.bak-20261215-094518Z` hashes 1f82635ceb01, so the compare could have come out the other way.
- checked: `grep -c dispatch-gate ~/.claude/settings.json` → 1 (registered).
- checked: `data/lap.jsonl` 4204-4205 are the `chain: filed` rows for L378 and L379.
- inferred: the gate is live with no restart, since a hook is a fresh node process per call. I ran no dispatch through it.

**Row 10. The relaunch updates Claude Code.** WAITS: nothing owed, but the restart carries it and no list named it.
- checked: `launch.ps1:58-80`, the update fuse: `claude update` runs once at every launch, before any seat starts, and is skipped while Consonance runs.
- checked: `%LOCALAPPDATA%/consonance/claude-update.json`: at 2026-12-15T09:29:45Z, outcome "current", 2.1.347 before and after. `CONSONANCE_UPDATE_FUSE` is unset.
- If a version shipped since 09:29Z, every seat wakes on it at the restart. The native-door row (row 13) came from exactly such a change. Read the receipt first thing after the relaunch; if the version moved, it is the first suspect for anything new.
- Not ruled: whether a newer version exists. The only check is `claude update` itself, which is not a read.

**Row 12. Three standing red tests.** WAITS: bars and pins, no behaviour found broken.
- Source: `p-l378-land-R:51-54` and `:97`.
- `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000`: 151,465 B against a 145,000 bar. A size bar on words. A fix is a trim of built-in words (row 9's route).
- `every_chair_verb_authenticates`: "5 chair verbs but 6 auth_chair calls". inferred: a count pin behind the code (one more auth call than verbs, not one fewer). Not opened in mcp.rs.
- `consonance/ui/chain-indicator.test.js:456`: wants a Rust test line in main.rs that counts `call_chair` rows as 1. checked: the assertion reads main.rs for that text (:463-465). A test about a test.
- None is in OWED.md (`grep -c chain-indicator OWED.md` → 0). If L380 touches mcp.rs verbs, the second one is worth one look from whoever owns that file.

**Row 13. Native door, the pipe rule (OWED.md:45).** WAITS: done on L and already in the running exe; the row's words are stale.
- checked: `git merge-base --is-ancestor c36c38295 538767f19` → yes (the exe's build commit holds the fix). `native_door.rs:196-204` is the L307 rule that accepts `\\.\pipe\LOCAL\…`.
- checked: handoff-check's board line: "no NATIVE NOT SENT failure since the exe was built".
- The row still says "held: parked for D". What is left is D's half only. Crossing for the librarian: OWED.md:45 wants its L half marked done.

**Row 14. Native door, item 5: the never-seen watcher (OWED.md:54).** WAITS: Rust that does not exist yet.
- checked: OWED.md:54, "not built in L307 … Until it exists, native stays on B only". When it is built it needs a rebuild. Nothing is waiting on it tonight.

**Row 15. origin/p-l374-seatclose.** WAITS: superseded, nothing to merge.
- checked: `git cherry origin/main origin/p-l374-seatclose` → 3 `+`, 1 `-`. The two L374 commits are on main under rebased shas: 4e8693aec ("L374 red (rebased at L378)") and 3eae948a1 ("L374 fixes (rebased at L378)"). `p-l378-land-R:20`: p-l378-seatclose 9fb3d9a0a merged as 20bcf8ae7.
- checked: the third, the `command` attribute on `pty_reopen`, is at HEAD (`main.rs:13285-13286`).
- inferred: the rebased commits carry all of the old ones; I compared subjects and that one line, not the full diffs. The branch wants a declined or done ruling in OWED.md.

**Row 16. origin/o-harmonia 4ff5b9f1d.** WAITS: superseded. A crossing with E's map.
- checked: its subject, "Harmonia, the lander's fixed seat: spawn and lap-close retire (unfinished; D finishes)", 2026-12-14; 207 lines in `main.rs`, `retire.rs`, MAP.md.
- checked: the `filed_after` it adds is in HEAD's `retire.rs`, and main's Harmonia retired at L379's close (persist.log:5683).
- It must not be merged into L380 by name: it is an older draft of the very paths O and P are about to edit.

**Row 17. Five older branches that carry app code.** WAITS: unmerged, so nothing is owed a build.
- checked (`git diff --name-only origin/main...origin/<b> -- consonance/src-tauri consonance/ui`): l299-joint (3 src-tauri), compact-panel-states (1 + 2 ui), l282-app-floor-o (3), launcher-instant (1 + 2 ui), ambient-location (1 + 2 ui).
- They are OWED.md's "13 old origin branches … each ruled here before any merge or delete". If one is ever merged it rides a planned restart. None is tonight's.

### PARKED (1)

**Row 3. The fixed-seat Rust floor, Harmonia.** PARKED: the proof has not happened.
- checked: seat 4a000000 retired at 09:59:08Z (persist.log:5683). Its last ledger turn row is 09:49:03Z (context 192,084). Rows after 09:59:08Z: **0**. Harmonia has not taken a turn since it woke fresh.
- checked: `instances/harmonia/.claude/settings.local.json` holds the same two keys as the chair's.
- inferred: it will pass, near the trace's 38.4k, because the chair passed with the same two keys.
- The run that settles it, not mine to make: one turn of Harmonia (any small order from the chair), then the first turn row for seat 4a000000 after 09:59:08Z in `data/usage-ledger.jsonl` (E's `firstreq.cjs`, or the one-liner in §5).
- Why now and not at the landing: Harmonia's next turn is otherwise L380's landing ring. A figure near 51k found there arrives after the build pieces are done, which is the exact shape of his 04:12 words. Under 40k: this row becomes WAITS, the same as row 2.

## 3. handoff-check's 34 OWED lines, each ruled

`node consonance/tools/handoff-check.js`, run 2026-12-15T10:13Z on L at 6135cb62d, exit 0, last line "handoff-check: 34 OWED · 0 STALE · 12 OK". The lines as printed (the tool's own cuts kept):

```
 1 OWED  main     local main has 11 commit(s) not on origin/main: push owed
 2 OWED  branches origin/b-l374-landedlive 1 commit(s) not in main · last 2026-12-15T00:26Z · landed-live: a consonance/tools library at an older commit's bytes re…
 3 OWED  branches origin/p-l374-seatclose 6 commit(s) not in main · last 2026-12-15T00:25Z · L374: the command attribute back on pty_reopen, and the launch test r…
 4 OWED  branches origin/o-harmonia 1 commit(s) not in main · last 2026-12-14T13:26Z · Harmonia, the lander's fixed seat: spawn and lap-close retire (unfini…
 5 OWED  branches origin/a-l361-screen 1 commit(s) not in main · last 2026-12-12T21:30Z · A: L361 screen gate, the draft kept at the STOP (not pushed)
 6 OWED  branches origin/l299-joint 16 commit(s) not in main · last 2026-12-05T13:15Z · P (L): L299 joint landing: merge b-l299-native (ffb2e6bda): the nativ…
 7 OWED  branches origin/compact-panel-states 2 commit(s) not in main · last 2026-12-03T11:17Z · pane C (L): L290, the code map's compact-warm-seats line names the pa…
 8 OWED  branches origin/l282-app-floor-o 1 commit(s) not in main · last 2026-12-02T12:35Z · chain_state_from: the head-lap floor, as chain-status.js headLap (L28…
 9 OWED  branches origin/l247-A 1 commit(s) not in main · last 2026-11-26T09:04Z · L247, pane A (L): hand-back for the run preset (l247-turbo-preset 72d…
10 OWED  branches origin/l244-A 1 commit(s) not in main · last 2026-11-26T08:37Z · L244, pane A (L): 0ab6cc8 installed; each theme's own mark colours on…
11 OWED  branches origin/l242-A 1 commit(s) not in main · last 2026-11-26T07:21Z · pane A (L): L242 hand-back, the themed mark windows, with pictures fo…
12 OWED  branches origin/l241-A 2 commit(s) not in main · last 2026-11-26T07:02Z · pane A (L): L241 fix section, new tip 36d2d31
13 OWED  branches origin/l240-A 1 commit(s) not in main · last 2026-11-26T06:41Z · pane A (L): L240 hand-back, T-180 piece-ghost cfa7ad9 installed on L
14 OWED  branches origin/l238-A 8 commit(s) not in main · last 2026-11-25T13:26Z · pane A (L): map line, L238 addendum 2
15 OWED  branches origin/l237-A-read 1 commit(s) not in main · last 2026-11-25T11:56Z · L237, pane A (L): the second read of B's shelf ceiling and C's floor …
16 OWED  branches origin/l225-waits 5 commit(s) not in main · last 2026-11-25T08:38Z · L229 install, pane A (L): 4e19e33 installed, hashes
17 OWED  branches origin/m1-evidence 1 commit(s) not in main · last 2026-11-21T13:37Z · pane A (L): one read of B's L221 fixes and Q2, clean
18 OWED  branches origin/design/films 1 commit(s) not in main · last 2026-09-27T07:57Z · THIRD PLACE (on L): design/ - the films' design docs and what making …
19 OWED  branches origin/launcher-instant 2 commit(s) not in main · last 2026-07-26T05:31Z · Ambient location: the sky is the chair's, set in Settings and private
20 OWED  branches origin/ambient-location 1 commit(s) not in main · last 2026-07-14T15:02Z · Ambient location: the sky is the chair's, set in Settings and private
21 OWED  app      1 app commit(s) landed after the running exe (built 2026-12-15T09:29Z, built about e52981e5b (inferred by time)); newest 612e124af 2026-12-15T09:40Z Merge o-l379-restore be3d16f10: the librarian's start carries the end…: rebuild and restart
22 OWED  owed     D: pull, rebuild and restart (D694, L300 guard, L301 holds) (D) owed · (loop/handoff_lighthouse_2026-12-06-L.md "D must apply" 1)
23 OWED  owed     D: check the car15-17 line files from l302-lines-2026-12-06 (D) owed: sha256 against p-d697-handoff-L-A §2 item 4 · (loop/handoff_lighthouse_2026-12-06-L.md "D must apply", L302)
24 OWED  owed     his: the difficulty slider's two choices (his) owed: his decision; track builder paused until the room is … · (loop/handoff_lighthouse_2026-12-05-D.md "Open, his"; handback/p-d697-slider-P_2026-12-05…
25 OWED  owed     his: the launcher plan's six questions (his) owed: his decision · (loop/handoff_lighthouse_2026-12-05-D.md "Open, his"; loop/plan_t180_launcher_2026-12-05.…
26 OWED  owed     R3, STOP over his draft (D694 stage 0) (either) owed: needs a hand named · (loop/handoff_lighthouse_2026-12-05-D.md "Open, his")
27 OWED  owed     tool: leftovers.js's 120-min line missed 99-min orphans that held the second-vantage cell (both) owed · librarian/2026-12-06.laptop.md 02:4x (P's L302 close read)
28 OWED  owed     his: the Third Place's fused-sense record (his) owed: to be planned at his word, not started · third_place/2026-12-06.laptop.md "02:14" and "02:16"
29 OWED  owed     L: the 13 old origin branches (before 12-06), each ruled here before any merge or delete (L) owed: unreviewed · handoff_lighthouse_2026-12-06-L.md "Old branches"
30 OWED  owed     native door: Claude Code 2.1.337 writes its pipe as \.\pipe\LOCAL\cc-msg-<hex>, and native_door.rs:196-200 parse_token_file refuses the backslash in LOCAL\, so every native post on L falls back to paste (both) held: parked for D on b-l307-native c36c38295 (B: the docum… · librarian 04:3x, data/inbox-token/12fb81f6….json shape (token not printed); board "NATIVE…
31 OWED  owed     tier-gate/lap rule: `Set-Location <dir>; git commit` through PowerShell is not followed, so the packet is not judged (O's F9, pre-existing for the tier rule) (both) owed: not built in L307; still fails at 28a0d8252, tier-gat… · handback/p-l306-read-O_2026-12-06.md F9
32 OWED  owed     the one restart on L: after L306, L307 and L308 have all landed and been pushed; the word is given only with handoff-check showing no L row owed except his and D's, and the board-failure line read (L) owed: last · "so all lighthouse work must be done before the next restart, no more restarting again" (…
33 OWED  owed     heavy-run.js took over a 0-minute-old lock as stale because its recorded pid (a launcher that had handed off) was not running, so two harnesses may have shared a slot (both) owed: not built in L307 (heavy-run.js unchanged since L306)… · handback/p-l306-readE-C_2026-12-06.md §7 (c-l306/mut3.out line 4)
34 OWED  lap      L380 the long seats go fresh: Harmonia after each landing ring, the chair and the librarian at a 150k context line at a safe turn end; E maps the retire paths first, then C/O/P build, B the words, Harmonia lands with cargo on the changed tests plus the retire tests; one restart at his word; the T-180 night moves to L381 (librarian/2026-12-15.laptop.md "03:59, HIS ORDER" and "04:07"; packet loop/packet_l380_retire_map_E_2026-12-15.md; his 03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"; row written by the chair at the librarian's 04:07 ring) open since 2026-12-15 04:1x L
```

"L" here means the line is L's to clear. "Restart" says whether a restart or rebuild on L is what clears it.

| # | L or not L | Restart on L? | Ruling |
|---|---|---|---|
| 1 | L | no | row 11: push before the word |
| 2 | L | no | a test file only (`tools/landed-live.test.js`, 13 lines); `git cherry` shows 0 `+`, so its patch is already on main. A delete or done ruling |
| 3 | L | no | row 15: superseded by the L378 rebase |
| 4 | L | no | row 16: superseded; do not merge |
| 5 | L | no | 1 file outside app and room; a kept draft. Unreviewed tonight |
| 6-8 | L | no, unless merged | row 17 |
| 9-17 | L | no | hand-back branches of this letter; no app file in any (`src-tauri` 0, `ui` 0). Line 17 (m1-evidence) is patch-equal to main |
| 18 | L | no | design docs, 9 files outside app and room, no app file |
| 19-20 | L | no, unless merged | row 17 |
| 21 | L | **yes** | row 1: FOLD, clears at L380's rebuild |
| 22 | not L (D) | D's restart | D's own |
| 23 | not L (D) | no | D's own |
| 24, 25, 28 | not L (his) | no | his decisions |
| 26 | not L (either; needs a hand named) | no | unruled tonight |
| 27 | L (both) | no | a JS tool (`leftovers.js`) |
| 29 | L | no | lines 6-20 are these branches; the librarian's ruling in OWED.md |
| 30 | L half done, D half owed | no | row 13: the fix is in the running exe; the row's words are stale |
| 31 | L (both) | no | a JS hook (`tier-gate`); an install, not a restart |
| 32 | L | **yes** | the restart itself; §1 item 3 on its wording |
| 33 | L (both) | no | a JS tool (`heavy-run.js`) |
| 34 | L | **yes** | L380 itself; it closes at the landing and the restart |

Count: 3 of the 34 are cleared by the restart (21, 32, 34), and all three are L380's own restart. 6 are not L's (22-26, 28). The other 25 are L's and none is restart-gated.

## 4. Crossings with E's map (named, not duplicated)

- **E's finding 4, a queued hand-back retires nothing** (`main.rs:19273`, `:19420`, `:19519`): Rust. The chair's carry rules it FOLD (`pinned/main.md:50`). From the restart's side that is the right ruling: left out, it is the next restart's reason.
- **E's finding 1, the chair's carry at a fresh start** (`sessionstart-pinned.js`): a hook, live at install with no rebuild. It needs `install.ps1` at the landing. Row 5 does not touch it; row 6 means that install will still exit 1.
- **Row 16**: origin/o-harmonia is an older draft of the paths E mapped.
- **A restart resumes every seat at its old size** (`laptop.md:74`: after the 03:29 relaunch every seat resumed, first rows 83k-189k). So the first thing L380's restart shows is long seats over the new line. Whether they go fresh at their next safe turn end is E's and the builders' to say; I did not read that path.

## 5. Corrections, mine

- My first count of OWED lines was 37 (`grep -c OWED`). Three OK lines name `OWED.md`. By line prefix (`grep -c '^OWED'`) it is 34, the tool's own total.
- My first read of Harmonia's ledger looked for a drop in context and printed nothing, which could have been read as "no fresh start, so no change". It was neither: Harmonia has no row at all after its retire. The second query counted rows after 09:59:08Z and returned 0.
- The packet's item 5 reads as an open hold. It is closed; I ruled it from the installed file and the ledger rows, not from the packet's line.

The ledger query, as run (from `C:/Consonance`):
```
node -e 'const fs=require("fs");const a=fs.readFileSync("data/usage-ledger.jsonl","utf8").trim().split("\n").map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(r=>r&&r.kind==="turn"&&r.seat==="4a000000");const l=a[a.length-1];console.log(l.t,(l.in||0)+(l.cache_create||0)+(l.cache_read||0),a.filter(r=>r.t>="2026-12-15T09:59:08Z").length)'
```
→ `2026-12-15T09:49:03.098Z 192084 0`. The same shape with seat `0c0c0c0a` or `0c0c0c0b` and a drop test gave rows 2 and 4.

## 6. Left out, and why

- I did not run `install.ps1 -Check`, any test, any build or any hook. The packet forbids all but reads, and handoff-check already runs `-Check` and printed its counts.
- I did not open E's map beyond its lines 1, 15-17, 161 and 181, or the chair's rulings beyond `pinned/main.md:42-50`.
- I did not diff the L374 rebase in full (row 15), open `mcp.rs` for the auth count (row 12), or read lines 5-20's branches past their file lists.
- D's side is not swept. Rows 2 and 13 name what D still needs.
- The board was read once (`read_board`, 60 entries, 10:2xZ). It named nothing restart-gated beyond what the rows carry.

## 7. Left running or on disk

- Running: nothing. `heavy-run.js --wait-game` → "no game of his running"; `--status` → no hold, both slots free (read at 10:13Z).
- On disk: handoff-check's output in this session's scratchpad (`…/scratchpad/handoff.txt`, 48 lines), cleared with the session. No worktree was made: one room file, no code.
