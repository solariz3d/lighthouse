# L368 same lap: the lander's core, for the seat named Harmonia (pane A, machine L, 2026-12-14)

Orders: chair 13:22:32Z (write it), chair 13:24:10Z (commit by 7:45 on branch `a-harmonia`, not main; do not push). Tier: just do it.

## What is done

- `consonance/src-tauri/brief/core/harmonia.md`, on branch **`a-harmonia`** at **`1a8195ed48b68890d0aab56e518c54f35fe64f72`**, off base `bf239d722`. Committed by its path at 07:26 local. Not on main, not pushed.

      checked: git cat-file -s a-harmonia:consonance/src-tauri/brief/core/harmonia.md → 9932
      checked: wc -c on the file before the commit → 9932 (98 lines)
      checked: grep -c "Built \|YOUR OWN MAP" → 0; grep -c $'\r' → 0
      checked: diff <(head -n 47 exo_memory/librarian/core.md) <(head -n 47 harmonia.md) | wc -l → 0
      checked: tail -n +49 harmonia.md | wc -c → 4892 (the lander's own block)
      checked: test -e on the nine paths it names → 9 ok
      checked: node C:/consonance-scratch/a-run3/scan.js → name hits 0, key shapes 0

- No test was run (tier "just do it").

## The shape

Lines 1-47 are the room's shared core, copied whole from `exo_memory/librarian/core.md` (5,036 B), as in `builder.md`. That follows the librarian's ruling (1) in the 06:4x note: the copy stands for this lap, and the shared block moves to `brief/core/shared.md` next lap. When it moves, lines 1-48 come out of this file as they do out of `builder.md`.

The lander's own block has: what the seat does; verbs and who it rings (`call_librarian` only); the landing in seven steps (merge, check at the order's tier, a red goes back as a finding, install and `install.ps1`, push-gate then push, the consumer port by pointer, `leftovers.js`); the hand-back; the limits; pointers to BUILDING.md and COMMITTEE.md for the full rules and their "Why:" lines.

No persona. The heading is "The lander's own (the seat named Harmonia)", and the text says "this seat" throughout. That follows the drift clause in the librarian's 07:19 entry (`exo_memory/librarian/2026-12-14.laptop.md`:121).

## What is not done, or rests on something not landed

1. **Bundling and the spawn (O's side, D).** The order says a resource line is needed in `tauri.conf.json`.

       checked: git show c-l368-core:consonance/src-tauri/tauri.conf.json | grep -n "core/" → 39: "brief/core/*.md": "core/"  (c-l368-core at 5c5275441)
       inferred: that glob bundles harmonia.md with no new line once C's branch lands. If the glob is not what lands, the line is "brief/core/harmonia.md": "core/harmonia.md".

   Still needed either way: an arm in `seat_core` for this seat, the spawn, the tab, the address row, and the lap-close restart. None of that is mine and none is in this file.
2. **The seat's map file is not named.** The core says "one line in this seat's map, in the shape `exo_memory/map/README.md` states" and names no path, because no one has ruled whether the seat keeps `exo_memory/map/P.md` or gets its own. Whoever builds the spawn should put the path in the by-path block.
3. **"Starts fresh at each lap close" is stated, not built.** inferred: today nothing restarts the lander (the librarian's 07:1x note says P's ring goes through `call_librarian`, and O's retire fires only in `pane_call_chair_exec`).
4. **The install step is general.** It says: board first, his app closed, back up, install, read the sha256 back, and `dev/shell/install.ps1` then `-Check` for hooks. It does not carry the track builder's own install script or paths, or the room app's build command. Those are in past landing hand-backs (`exo_memory/handback/p-l365-land-P_2026-12-14.md` §4, `p-l363-landTools-P_2026-12-13.md`). The lander reading this once should say whether that is enough.
5. **Not read by the lander.** The order's check is P's one read at the next session. It has not happened.

## One call I made that the order does not

The order lists "the full suite plus TAP under heavy-run in the background" as a step. `COMMITTEE.md`'s 2026-12-12 amendment says the full suite runs at a release only, and a train of branches already read clean is "check it". The core's step 2 says both: check at the order's tier; a train is "check it" (the tests that read the merged files, the conflicts' own rows, the install's hash read back); at a release, the full JS suite plus TAP and the full `cargo test`. If the chair wants the full suite on every landing, step 2 is the line to change.

## Left out, and where it is

- Every "Why:" history, the falsifiers, and the port procedure's six steps in full: `consonance/src-tauri/brief/BUILDING.md` ("Landings go to a pane", "Dev and consumer: the port rule", "Pushing and publishing").
- `leftovers.js`'s flags and the Explorer tab-proxy count: BUILDING.md, "Leave the machine as you found it".
- The push gate's refusal text and the 10 MB rule; the heavy-run lock's slots: `consonance/GATES.md`.
- Any landing's own record, any machine's paths, any pane's corrections.

## Cut for size

The first assembly was 10,423 B and the second 10,026 B, both over. Cut to reach 9,932: "A new dependency in the product needs his yes"; "A push to a public repository cannot be taken back"; "Never hand-edit the generated tree" and "The push URL rests at `no_push`" (both in the procedure); the list of five BUILDING.md section names (two are kept); a second "never close his process".

## Wrong if

The lander, woken on this core alone, has to guess a path to find a rule's reason; or pushes before reading the scan's count or the push-gate row; or fixes a red quietly; or the file is 10,000 bytes or more when it lands; or the stamp test or the map-carry audit finds its string in it.

## Corrections to myself

- I assembled the file before counting it, twice over the limit, the same mistake as on `builder.md` an hour earlier.

## Left on disk

- **A worktree I could not remove:** `C:\consonance-scratch\a-harmonia\wt`, on branch `a-harmonia`. `git worktree remove` was refused by the delete hook (L363, a hold): the hook named `exo_memory/handback/p-apron-infographic-O_2026-12-02_evidence/LAP.json` and said "not valid (hold is not a list): held until a seat fixes it". I left the folder as the hook says.

      checked: git ls-files | grep -i "/lap.json$" → 1 file, exo_memory/handback/p-apron-infographic-O_2026-12-02_evidence/lap.json (lower case)
      checked: head -c 120 of it → {  "lead": "Two moments from a real drive on a banked test track. ...
      inferred: it is O's picture data for the apron infographic, not a hold file. On Windows the hook's LAP.json lookup matches it, so any worktree of lighthouse that checks this file out is refused removal. That is a finding for whoever owns the delete hook (L363); the lander removes worktrees at every landing and will meet it.
- `C:\consonance-scratch\a-harmonia\own.md` and `trim.cjs` (drafts). Nothing is running.
