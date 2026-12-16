# Map: all lighthouse work, in laps, on D, one restart at the end (2026-12-16 08:5x D, librarian)

HIS, 08:50 D: "do all of lighthouse work in planned out chunks per lap. No restart till all is done"

This is the librarian's map, not the split. The chair splits each lap across the panes (A, B, C, E, O, P builders; Harmonia lands). One lap open on D at a time (LAP.md:5-7); each lap is one chunk, its pieces are the panes' mini laps. The librarian opens each row as the one before lands.

## Standing facts for every lap (checked 08:5x D)
- HEAD 09acd2690; origin/main f808edd61; local main is 6 librarian note commits ahead (push owed, the landing pane pushes). `node consonance/tools/handoff-check.js --fast`: 31 OWED, 0 STALE, 13 OK.
- The app runs: consonance.exe pid 22796, built 14:25Z from f808edd61 (L391 in). **No restart, and no swap of the exe, until the last lap.** Any Rust build goes to a separate target dir (L used `C:\build\lighthouse-target`); the exe is swapped only in lap 6.
- Weekly usage 94% (`C:\Consonance\data\usage-ledger.jsonl`, newest rows), resets 2026-12-18 16:00 local. HIS, 08:54 D: "dont try and be cheap work as normal, our fixes should expand our 6 percent to around 6+ hours of work". So: work at normal quality and the normal tier; no lowered tier, no skipped check, no thinner split to save usage. L's measure agrees with his figure: 0.86-1.20 weekly points an hour with the fresh line (librarian/2026-12-16.laptop.md "07:4x"), so 6 points is about 5-7 hours. The lap order stays by value.
- Hook on D: `~/.claude/shell/sessionstart-pinned.js` sha256 29702073… (L388's is c9c1fc98…). stop.js not on Stop in `~/.claude/settings.json` (only ask-ending.js, line 80). Scrollback env in no seat's settings.local.json (main, librarian, harmonia: 0 hits).
- On L, L384 stays `open` (LAP.md, last row): its open half is built here in lap 2. L closes its own row and owes its own rebuild + hook + restart (handoff_lighthouse_2026-12-16-L.md "L owes").

## Lap 1 — D726: settle what L handed D (no code; no restart)
- Full Rust set on D at HEAD (owed: Harmonia ran L391's named tests only, handoff_lighthouse_2026-12-16-L.md:4). TIER prove it (heavy-run lock).
- stop.js on Stop: check `dev/shell/install.ps1:135` and `:326`-`:348` first (A's "may already run it"), back up settings.json, add after ask-ending.js (handoff :6). TIER prove it (hooks).
- Scrollback env: merge `"tui":"default"` + `"env":{"CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN":"1"}` into each seat's `instances/<seat>/.claude/settings.local.json`, old file kept beside (handoff :5). Takes effect at each seat's next fresh start. TIER check it.
- Push the 6 librarian commits with the first push of the lap.
- Falsifier: the Rust set red on D where L was green = the rebuild or the machine, not the code; stop it there.

## Lap 2 — D727: the Rust lap (one build, swapped in lap 6)
First, before features (handoff :25-27, three cuts in one morning on L):
1. **The fresh line never cuts a reply he has not read**, and says on the pane that it fired. Evidence: board.jsonl:78814; attics `0c0c0c0b-…115b.20261216-072349-740.jsonl`, `…074412-157.jsonl`, `…074903-484.jsonl`.
2. L384's open half: a pane's scroll shows the session before the gap (packet loop/packet_l384_pane_scroll_2026-12-16.md; L389/L390 landed the follow half, laptop.md:180-189).
Then:
3. The spawn sets CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN itself (supersedes lap 1's settings edit).
4. The L391 stamp defect, seen live in this seat's CLAUDE.md header: shared.md read through a `\\?\` path, `git hash-object` exit 128, listed "not checked".
4b. **The intake_light red (D726, E §3, Harmonia §4; ruled by the librarian 09:2x D):** `light_the_librarian_intake_is_under_target_with_the_cards_and_the_room` red on D at 5941e7d09, light 144,283 B vs strict 141,604 B, 679 B over the `strict + 2_000` bar (main.rs:11586). Green on L at 0e88f1e1d before L391 (p-l385-land-Q:167); L391 changed the wake text and did not re-run intake_light in full. RULING: a real red, not a flake; the bar stays. Measure first which side grew: the L391 stamp (inferred, the stamp's 2 KB is the bar's stated allowance, main.rs comment above :11586) or D's room data (today's note under NEWEST_NOTE_RESERVE). If the stamp, the fix is the stamp (with item 4). If room data, bring the figures to the librarian before any change to the bar; the bar changes only by a named ruling in the commit, as Lap W did. Falsifier: intake_light green at the lap's base on D with no change = it was the day's notes, not the code.
5. graph_gates.rs:20 header vs bases() on a non-base BASE line (pinned/main.md "Owed, after a freeze").
6b. The hand-back ring's paths (Harmonia D726 §1): the graph's ring joins the repo-relative `handback` to the base checkout, where the file exists only after landing; A and C saw `hand_on` refuse the repo-relative path. The ring should name the branch (or `git show <branch>:<path>`) until the land.
6. Native door `LOCAL\` backslash (OWED.md row; b-l307-native c36c38295): **check first** whether D698's 0888bc1a3 already landed it; if so the row is stale (lap 5).
- TIER prove it (delivery/gates). Falsifier for 1: a seat crossing the line mid-reply still loses the reply on screen.

## Lap 3 — D729: tools and gates (JS; live without restart)
**IDs from here (11:5x D, at the chair's naming note 17:52Z):** the ledger gave D728 to D727b, so this lap is D729, LAP.md row and ledger one id. Laps 4, 5, 5b and 6 take whatever id the ledger gives them when they open; their names below keep their meaning, their old numbers do not. "D731" in earlier rows and hand-backs means lap 6, the closed-app window.
- handoff-check's 3500 ms cap times out on D at every wake (`sessionstart-body.js:52`; this wake's `[handoff-check] not read: ETIMEDOUT`).
- landed-live.js false OWED; leftovers.js's 120-min line misses 99-min orphans (OWED.md); heavy-run.js takes over a 0-minute lock as stale (handback/p-l306-readE-C_2026-12-06.md §7).
- tier-gate: `Set-Location <dir>; git commit` through PowerShell not followed (handback/p-l306-read-O_2026-12-06.md F9).
- mcp board tests write the LIVE board (E, L386); the 60 s throttle's order-dependence; the 18,042 B fixture; unstamped fresh panes (pinned/main.md "The librarian carries").
- D's 53 JS reds of 12-14 (laptop.md:74).
- lap-open.js:20 takes a t180 sha for a t180 lap.
- **Before lap 6, must:** `dev/shell/install.ps1:347-348` still lists stop.js `Excluded` under his 09-06 ruling; with D726's registration `-Check` says EXCLUDED BUT LIVE and the launch prints it (`launch.ps1:187-188`). The row changes to reflect the live registration, or the 12-12 error window comes back (handback p-d726-stop-A, "Read these first" 3; Harmonia §8). Also stop.js exits 1 on the literal stdin `null` (stop.js:65).
- The graph-write hook refuses a read-only Bash `cat` of graph_D726.json (Harmonia D726 "Corrections"): it matches the path, not the write.
- The SPLIT line gate, not built (librarian/2026-12-16.md:4; laptop.md:111, :113): every packet carries a SPLIT line (each idle pane: its piece, or why none), refused by the tier/lap gate without it. The split is the chair's (laptop.md:113), so the line is in the chair's packets.
- TIER check it, raised to prove it for the gates and heavy-run.

## Lap 4 — the words (id at open, from the ledger)
- COMMITTEE.md "one line per repository" vs a graph based in another repo; MAP.md :60 and :97; GATES.md's chained pre-run line; the L384/L385 retitle; E's map line from `e-l386-sweep` b57e735fa / `e-l388-baseline` e468f4865 (handoff :37), then those two branches go.
- Wake tips 3 and 4 (map_wake_tips_2026-12-16.md:8-9): a day with sessions gets a digest with rows (this wake's digest said "No session activity recorded" for 12-15 and 12-16); the wake shows the seat's own last map line.
- TIER just do it (3 is check it: the digest is a hook).

## Lap 5 — D731: the record and the branches (opened 14:0x D)
- OWED.md: close the rows already done, each with its sha (the 12-05/12-06 D rows D694/D698 look done; the native door row if lap 2 finds it landed).
- The 17 origin branches not in main (handoff-check `branches` rows): each ruled merge, archive under `archive/`, or declined in OWED.md. Nothing deleted outright.
- Worktrees (82 on L at 06:4x, laptop.md:178): remove only those that are clean AND whose HEAD is in origin/main (reversible from origin). Dirty or unmerged ones are listed for him, not touched. His 07:2x on L was "save that for another day"; his 08:50 "all of lighthouse work" is read as the go for the reversible part only.
- Graph rule 4 measure (handoff_lighthouse_2026-12-15-D.md:32): MAIN's requests across D724's window vs a classic lap; rule KEPT or REVERT.
- TIER prove it (deletes and branches).

## Lap 5b — the red route and the late node (Rust; built before lap 6, swapped in the same window). Added by the librarian 10:5x D at his word
HIS, 10:56 D: "instead of going back to the orch, wouldnt it make sense to still send the failures to harmonia to land, then sends to the lib for them to try and figure out with the library, then once it is, it is then sent back to the orch?"
- Today a red rings MAIN straight from the gate (`graph.rs:13-14`, `:323-329`, `:927-958`). New route: red → Harmonia → librarian → MAIN.
  - Harmonia lands no red code. It lands the green nodes that do not depend on the red, and it lands the red's record: the hand-back and the gate output on main, with the branch kept.
  - The librarian returns a map: the prior attempts, what the record already knows, and the generator. A mechanical gate red (a map row, scope, digest) gets a one-line map, the same day.
  - The baton reaches MAIN with that map attached, and the chair replans from it.
- The late node: a node added after registration (D727 "hidden") had its hand_on refused twice (board, 10:4x), and the chair rang Harmonia by hand. Let the chair add a node to a running graph without restarting it.
- Falsifier for the route: over the next three reds, the time from red to replan, and whether the librarian's map changed the replan (named in the chair's packet). If the maps change nothing, the hop is cost, so revert to red → MAIN.
- TIER prove it (delivery).

## Lap 6 — the one closed-app window, last (id at open, from the ledger. NAME CLASH, 14:0x D: the ledger minted D731 for lap 5, so "D731" means lap 5 from here; older lines that say "D731" for this lap, the D727 hand-backs (land-R :9, :97; fresh-O :29; gates-E :40; hidden-C :39) and LAP.md D727b "reaching his screen at D731", mean lap 6)
Only after laps 1-5 are landed and the librarian's all-clear is on disk, and announced to him before the window opens:
- **Hook part done early, at D729 (13:2x D):** Harmonia installed sessionstart-pinned.js and sessionstart-body.js on D from main (7fcc8ca84, newer than L388's 3a66425de = c9c1fc98), installed sha256 91e568c1… and 91749ecf… = tree; `install.ps1 -Check` rc 0, hooks DRIFT 0 (handback/p-d729-land-R_2026-12-16.md §9). So the c9c1fc98 figure below is superseded; at the window, `-Check` rc 0 and the installed sha = the tree's at that HEAD is the check.
- Swap in lap 2's exe; L388's hook: `install.ps1 -NoRegister -Only sessionstart-pinned.js`, `-Check` exit 0, sha256 = c9c1fc98684436aeb646c42af1c741ded59e0ab5c7a636f45d304d99a0992ef6 (handoff :6); hooks DRIFT 2 to 0.
- The restart. Then E's pre-registered falsifier: each fixed seat fresh, "who are you", no hint (handback/p-l391-falsifier-E_2026-12-16.md).
- **The kept screen (D727b §5, the chair's ruling 17:52Z: no emit now, this look decides):** after the swap, a seat's next fresh line leaves its last reply readable above the divider. If it does not, open the Rust emit (both respawns) and term.js together then, never the emit alone: O measured the emit alone against today's term.js holds the D727 notice past keptScreen and writes a false "reopened once" (handback/p-d727b-land-R_2026-12-16.md §5, lines 31-37). Watch C's two unmeasured gaps in the same look: a word more than 3 s after the first bytes, a start without ESC[?9001h. The fix his report needs is 61a9fd414 (D727 scroll, in main since 1d2a208ce).

## Not in these laps (his calls, or not lighthouse)
The difficulty slider; the launcher's six questions; R3 STOP over his draft; the Third Place's fused-sense record; the Third Place core; what the idle keep-warm becomes; the scaling idea ("when the time comes"); F7 caret look (his eyes); all T-180 work; L's own rebuild/restart.
