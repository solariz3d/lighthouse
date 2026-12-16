# Packet D726: settle what L handed D (chair, 2026-12-16 08:5x D)

TIER: prove it — seen at once: no; cheap to undo: no (the full Rust set, a hook in settings.json, a push). Node scroll is check it.

LAP: D726 (the LAP.md row, :47). LEDGER ID: D726. Graph: exo_memory/loop/graph_D726.json. Three nodes, all roots and sinks: rust (E), stop (A), scroll (C). Harmonia (R) lands when all three are green.

HIS WORDS, 08:50 D, via the librarian's ring (14:53Z), map exo_memory/loop/map_all_lighthouse_2026-12-16-D.md:3: "do all of lighthouse work in planned out chunks per lap. No restart till all is done"

THE MAP'S LAP 1 (map_all_lighthouse_2026-12-16-D.md:17-22) and the handoff it cites (handoff_lighthouse_2026-12-16-L.md:4-6) are the object. Read those lines yourself; this packet only splits them.

STANDING FOR EVERY NODE
- No restart, and no swap of the running exe (consonance.exe pid 22796, built 14:25Z from f808edd61). Never write under consonance/src-tauri/target/.
- BASE: each of you works in your own worktree, made from 5941e7d09d49900b3d5536d0fff4c4d86adf5dd9, under C:\consonance-scratch\. Your hand-back's BASE line is `BASE: <your worktree> 5941e7d09d49900b3d5536d0fff4c4d86adf5dd9` (graph_gates.rs:20: no other BASE counts).
- Your branch commits only your hand-back, its _evidence folder if any, and your map line in exo_memory/map/<you>.md. The graph's allow lists are empty: anything else turns scope red. Commit by named paths (`git commit -- <paths>`).
- Hand back with hand_on, pointing to your hand-back. No call_librarian, no call_chair.
- You may refuse any part; write which part and why in the hand-back.
- SPLIT: B, O and P get no piece. The lap has three disjoint parts and no fourth (no busywork).

## Node rust (E): the full Rust set on D at the base
- What: the full `cargo test` for consonance/src-tauri at 5941e7d09. Harmonia ran only L391's named tests on L (74 passed, handback/p-l391-land-Q_2026-12-16.md); the full set is owed (handoff :4).
- How: in your worktree, `cargo test --manifest-path consonance/src-tauri/Cargo.toml` with CARGO_TARGET_DIR set to a folder under C:\consonance-scratch\e-d726\, run through `node consonance/tools/heavy-run.js --run --priority belownormal`, in the background, waiting on its notification.
- MEASURE AGAINST: every `test result:` line of that run, summed into passed / failed / ignored, with the command that sums them. For each failure: its name, its panic line, and whether it is also red at f808edd61 (the build that is running), or name the known red at base (light_the_librarian_worst_case_intake_is_under_145_000).
- FALSIFIER (the map's :22): a Rust test red on D that L had green means the rebuild or the machine, not the code. If you see one, stop there and say so in the hand-back. Don't fix anything.
- TIER: prove it (the heavy-run lock; the base for every later lap).
- HAND-BACK: exo_memory/handback/p-d726-rust-E_2026-12-16.md. Map line: E, D726 rust, the full Rust set at 5941e7d09.

## Node stop (A): stop.js on Stop in ~/.claude/settings.json
- What: handoff :6, item 3 in full. Register `shell/hooks/stop.js` on Stop in `C:\Users\nname\.claude\settings.json`, after ask-ending.js in the second Stop group, shaped like its neighbours (`"type": "command"`, node command, `"timeout": 10`).
- CHECK FIRST: dev/shell/install.ps1:135 and :326-348 (your own L391 read said D may already run it). The librarian read settings.json at 08:5x: only ask-ending.js is on Stop (line 80). If it is already registered, add nothing, and say so.
- Back up settings.json first (settings.json.bak-d726-<UTC stamp>), check the backup's sha256 against the original before you write, and check that the result parses as JSON.
- Leave install.ps1:347-348 (stop.js listed Excluded under his 09-06 ruling) as it is in this lap. Write in the hand-back what `-Check` now says about it. Lap 1 changes no code.
- MEASURE AGAINST: the Stop groups printed from the parsed file before and after (one node -e command); the two sha256 values of backup and original; one real row written by stop.js after the change (where it writes on L: event_log.jsonl, :7 of the handoff and your L391 hand-back).
- TIER: prove it (hooks).
- HAND-BACK: exo_memory/handback/p-d726-stop-A_2026-12-16.md. Map line: A, D726 stop, stop.js on Stop on D.

## Node scroll (C): pane scrollback env in each seat's settings.local.json
- What: handoff :5, item 1. In each seat's instance folder, merge `"tui":"default"` and `"env":{"CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN":"1"}` into `.claude/settings.local.json`, keeping the existing keys and keeping the old file beside it (settings.local.json.bak-d726). It takes effect at each seat's next fresh start, not before.
- WHICH FOLDERS: C:\Consonance\instances\ holds 25 folders: main, librarian, harmonia, third-place, 7 fresh-*, 13 sibling-*, and one sibling-07b8a48f.created-by-test. Not all of them are live seats. Find which folder each live seat spawns in from the app's own source (where the spawn sets the cwd), checked against chair_status's pane ids: A 6fe15f0a, B 12fb81f6, C 0845a868, E a2122153, O c88002b1, P fbf98f8e, R 4a000000, N 3d000000, LIB 0c0c0c0b, M 0c0c0c0a. Edit only the live seats' folders. List the rest in the hand-back, untouched. Where a seat has no settings.local.json, create one with only these two keys.
- MEASURE AGAINST: per folder, one node -e that parses the file and prints tui and env.CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN, plus the backup's sha256 against the pre-edit file.
- TIER: check it.
- HAND-BACK: exo_memory/handback/p-d726-scroll-C_2026-12-16.md. Map line: C, D726 scroll, scrollback env per seat.

## Harmonia (R), on the graph's ring
- Merge the three branches into main. They hold hand-backs and map lines only. Then push lighthouse main, which also carries the librarian's unpushed commits (map :8), through push-gate.js and the credential scan. Nothing to install, no rebuild, no restart.
- TIER: prove it (a push). Hand-back exo_memory/handback/p-d726-land-R_2026-12-16.md, by call_librarian with a pointer and the ls-remote sha.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

BASE: C:\Users\nname\Desktop\lighthouse 5941e7d09d49900b3d5536d0fff4c4d86adf5dd9

SOURCES: C:\Users\nname\Desktop\lighthouse\exo_memory\loop\map_all_lighthouse_2026-12-16-D.md (sed 1-80); C:\Users\nname\Desktop\lighthouse\exo_memory\loop\handoff_lighthouse_2026-12-16-L.md (sed 1-12); C:\Users\nname\Desktop\lighthouse\exo_memory\loop\LAP.md (grep D726, :47); C:\Users\nname\Desktop\lighthouse\consonance\src-tauri\src\graph_gates.rs (sed 1-45); node C:\Users\nname\Desktop\lighthouse\consonance\tools\heavy-run.js --status (no hold, both slots free); chair_status (pane ids above); a loop over C:\Consonance\instances\*\.claude\settings.local.json (25 folders, 17 with the file)

NEXT: each node's pane hand_on its hand-back when its part is done; the app rings Harmonia when all three are green
