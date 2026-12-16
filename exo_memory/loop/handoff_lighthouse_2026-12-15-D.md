# Handoff, lighthouse, D to L, 2026-12-15 (librarian, final 23:2x D)

His words, which closed D for the night:
- 23:11: "after that work has landed, no more tonight on Desktop, handoff and push everything for the Laptop"
- 23:21: "make sure u dont forget anything"; "including the lighthouse work handoffs"

The full day is in `librarian/2026-12-15.md`. This file holds only what L needs.

## Where D stands at close
- lighthouse origin/main: the commit that carries this file, on top of the close commits 4106dcea5 (the 69 paths), 9aba8d7f1 and 30b9c020c (D725 closed). Check on L with `git ls-remote origin refs/heads/main` against the sha in the librarian's all-clear (`librarian/2026-12-15.md`, last line). t180 origin/main `b7b840924b` (D725 noclip, on top of D724's `4c023bd`).
- Laps on D today: D723 setup (`handback/p-d723-dsetup-R_2026-12-15.md`), D724 the high desert built whole on the graph (landed `4c023bd`, installed, sha256 0dade048…74d4), D725 F7 noclip (landed `b7b8409`; installed, sha256 2c5e84e9…6b99, `handback/p-d725-install-R_2026-12-15.md`). No lap is open after D725, at his word.
- D's consonance exe: built 12:57 D from `fff5ddb22` (L380, L381, L383 and the scrollback branch live). Hooks: DRIFT 0 (handoff-check).

## The 12-15-L handoff's "D must apply": all done on D
1. Pull: done. 2. `lib-keep-scrollback` cc3f6e1e7 merged. 3. Rebuilt and relaunched 12:57 D. 4. Hooks installed, DRIFT 0. 5. `intake` absent (= core). 6. Both `settings.local.json` copied and parse (D723, `librarian/2026-12-15.md:5`).

## L must apply, in order
1. **Pull lighthouse main.** It carries D723-D725's hand-backs, packets, graphs, and the uncommitted ring copies since 12-05 committed at this close (list below).
2. **Rebuild and relaunch L's consonance once.** L's exe was 53fa5134 (L380) at L's close (`handoff_lighthouse_2026-12-15-L.md:14`); L381, L383 and cc3f6e1e7 go live on L only with this build. No new Rust landed on D today.
3. **Install the track builder at t180 main `b7b840924b`** (D724 desert + D725 noclip) and read its sha256 back. D's installed hash: 2c5e84e9…6b99 (install-local stamps 3 bytes, so it differs from the built exe 903396ab…656b; R §3). A fresh worktree needs `src-tauri/dist` made before `release.cjs` (R's trap, `librarian/2026-12-15.md:16`).
4. `dev/shell/install.ps1 -Check` (hooks); exit 0 expected.
5. **The F7 check, owed, his look.** He had not tried F7 on D at close. At his first F7 in the hub on L, ask him one thing: did a "Turn on caret browsing?" prompt or a blinking text caret appear? Yes means CHANGELOG:104 is false, so the native fix goes into the Rust lap below. No means it stands; record it in the ledger either way. A pane cannot settle this headlessly: A's tests ran in headless Chromium, not WebView2 (`handback/p-d725-land-R_2026-12-15.md:35`). Do not wait on it for anything else; his look at the desert from the air is the point of D725.

## The graph verdict (the five rules, fixed 07:04 L, `handoff_lighthouse_2026-12-15-L.md:33-38`)
D ran the test as ONE inquiry built whole (D724, the high desert), not L382's three fixes: ruled 12:1x D at his "the lap to build the whole design of the inquiry in one lap" (`librarian/2026-12-15.md:4`). Evidence: `C:/Consonance/data/board.jsonl`, the D724 rows.
1. **Roots delivered by the app, no chat packet: HELD, with one ordering fault.** `root delivery [graph:D724 →desert-done] -> pane C delivered`. But the root went out before its packet was on disk: the lap gate held the packet until LAP.md had the row (C raised it, rightly; `librarian/2026-12-15.md:11`). Fix in procedure: write the LAP row and packet before `register_graph`.
2. **hand_on delivers the next node: HELD.** Four edges, each `hand_on … green … delivered` (desert-done→hook A, hook→load-check E, load-check→cull C, cull→re-measure E). The replan re-registered mid-lap (5 nodes) and worked.
3. **Sinks land at Harmonia: HELD.** `hand_on E: [graph:D724 →Harmonia] delivered`; R landed `4c023bd`. One `call_librarian` from Harmonia was refused (digest) and went through on retry. D725 (one node) did the same, clean.
4. **The chair's turns go down: NOT MEASURED against a baseline.** What exists: `usage-median.js --since 2026-12-15T18:57:17Z` → MAIN 174 requests, median context 83,587; all seats 1181, median 92,866 (bar 93,792, L368). No count of a classic lap's chair turns was taken to compare, so this rule is neither held nor failed.
5. **No Rust fix mid-run: HELD.** The raise-needs-a-click finding (rule below) was deferred to the after-run Rust lap, not fixed mid-run.

**Librarian's read:** four held and one is unmeasured, so by its own terms the graph is not yet KEPT. Do not revert on that: the revert condition is a FAIL. First job on L: measure rule 4. Count MAIN's requests across D724's window (root 19:42:57Z to landing ring 21:20:06Z, board.jsonl) against a classic lap of similar size from the ledger, then rule KEPT or REVERT.

## The one after-run Rust lap (now due; prove it)
- Everything at `handoff_lighthouse_2026-12-15-L.md:58-65`, unchanged.
- **HIS ruling, 13:5x D:** a committee pane's `raise_pull` aimed at MAIN delivers without the Approve click; pane→pane still waits. His words: "It should be automatic"; "yes goes straight through". Code: `ui/term.js:143-151`, `gate_decide` main.rs:16609, `pull_delivers_without_a_click` main.rs:16593; amend test main.rs:26377 (`librarian/2026-12-15.md:12-13`).
- The graph delivered a root to a packet not yet on disk (rule 1 above). Consider refusing `register_graph` while a root's packet is missing.
- **Only if his first F7 shows a caret-browsing prompt:** WebView2 F7 native fix (`AreBrowserAcceleratorKeysEnabled` or `AcceleratorKeyPressed`), and correct t180 CHANGELOG:104 "F7 is always prevented" (`handback/p-d725-land-R_2026-12-15.md:35`).

## Small T-180 jobs held (ordinary, his to call up)
- From D724 (`librarian/2026-12-15.md:15`): the soundrender guard leaks the re-parented Chrome tree (8 chromes); the stale "no water" row (`c-l372-leftovers` 3867fc6 "the no-water row skips the hub's world" may already be it: check first); the tower pipeline in-frame (one flag, `handback/p-d724-cull-C_2026-12-15.md`); the trace's 120 s timers.
- L382's other nodes, not run on D: `a-l372-axle` 5f141e8 (red test only); the reflection read E→O (`handback/p-l382-reflectread-E_2026-12-15.md`, on L); `c-l365-spots` 7b3b3f0. None are in t180 main (`git cherry` +).

## Open, his
- Scrollback: the strip is dropped at his word (13:5x). cc3f6e1e7 is inert under `"tui": "fullscreen"`; removing it, or seats leaving fullscreen, is his call.
- 47 `.before-*` builder backups (~1.2 GB) in D's install dir: pruning is his call.
- Unchanged: the Third Place core, the difficulty slider, the launcher's six questions, the 13 old branches (handoff-check).
- **Five old t180 branches carry local commits ahead of their upstream** (chair's worktree sweep, 23:2x D): d566-a +4 (Downloads/t180-wt-a566, sector gates on flat road, 10-30), landing-1126-batch +14 (Downloads/t180-wt-p-1126, the 11-26 batch), p-flow-ai +2 (Downloads/t180-wt-p-flow, L217 AI line), d693-flight-model-c +1 (consonance-scratch/c-d693/wt, flight model fitted on his jumps), d567-o +1 (Downloads/t180-wt-o567, kn5-move-gate tool). UNRULED: not yet checked whether t180 main holds each by patch. First on L: `git cherry origin/main <branch>` per branch; a `+` that matters is his to call up, the rest is stale. They live on D's disk only, so check them on D next session. Branches with no upstream were not counted.

## Owed in tooling (small, L)
- `consonance/tools/lap-open.js:20` reads a landed row's sha against LIGHTHOUSE origin/main, so a t180 lap's t180 sha can never be an ancestor and the row reads open. The chair worked round it in LAP.md (D724 → 92a323016, D725 → c5ab1350f, lighthouse commits; status text keeps the t180 sha). Fix: lap-open accepts a t180 sha for a t180 lap (check it against t180 origin/main).

## Left on D, not in git (on purpose)
- 31 untracked `_evidence` folders under `exo_memory/handback/` (213 files, up to 5.1 GB, pictures and renders): they stay on D.
- `grep.exe.stackdump` in both checkouts: junk, left.
- Committed at the close: the 69 paths in `loop/close_commit_list_2026-12-15-D.txt`, as 4106dcea5 (all read back from HEAD, 0 missing). Nothing else is left uncommitted on D.
