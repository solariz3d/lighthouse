# Packet D730: lap 4, the words (chair, 2026-12-16 13:3x D)

LAP: D730 (the LAP.md row). LEDGER ID: D730. Graph: exo_memory/loop/graph_D730.json.
Shape: four nodes, side by side, no edges; each is a sink; Harmonia (R) lands when all four are green.

HIS WORDS: 08:50 D (map_all_lighthouse_2026-12-16-D.md:3): "do all of lighthouse work in planned out chunks per lap. No restart till all is done"

THE OBJECT: exo_memory/loop/map_d730_words_2026-12-16-D.md (librarian, fa74c3641), "Live pieces" 1-5. Read your piece there yourself; lines may have moved.

CHAIR RULINGS (19:2xZ):
- Piece 1: option (b). A graph's `base` lists every repo a node may change, so every BASE line a builder writes has a matching base. This fails closed: no repo a node changes goes unchecked. graph_gates.rs stays as it is.
- Piece 2: my 19:21Z ruling put cores with the binary. That was WRONG: cores are files read at each wake (main.rs:4456), and L copied them live on 12-16. New line: the app must be closed only to swap the app's own binary; hooks and cores install live, with a backup, the sha256 read back, and `-Check` rc 0 for hooks.

NODES (disjoint files):
- words, B: pieces 1 and 2. Files: consonance/src-tauri/brief/COMMITTEE.md (:205-207), consonance/src-tauri/brief/core/harmonia.md (:23). TIER just do it.
- maplines, E: piece 3. Bring e-l386-sweep b57e735fa's and e-l388-baseline e468f4865's exo_memory/map/E.md lines onto your branch (one writer: you). Then, LOCAL refs only, rename each branch to archive/<name>. Do not delete or push-delete any remote ref (that is lap 5's, and deletes are his). List in the hand-back whether each exists on origin. TIER just do it.
- digest, A: piece 4. dev/shell/hooks/session-end.js wording for a day with no turn-end rows, and digest-repair.test.js:67 with it (the rule changed; say so in the hand-back). TIER check it: run digest-repair.test.js and session-end.test.js.
- lastline, O: piece 5. consonance/hooks/sessionstart-body.js shows the seat's own last map line. Reuse seatOf/letterOf from sessionstart-pinned.js (read only; don't add a third rule). Stay under HOOK_CAP. Test in sessionstart-body.test.js. TIER check it.
- consonance/src-tauri/src/MAP.md is in each code node's allow, for a created file only.

EVERY NODE: worktree C:/consonance-scratch/<letter>-d730 off the base, branch d730-<node>-<letter>. Commit by path. `git status --short` empty before hand_on. Hand back with hand_on. Install happens at Harmonia's landing (hooks live, per the ruling above), not by you.
You may refuse, with the reason.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
