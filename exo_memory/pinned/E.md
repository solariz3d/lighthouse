# E's carry (written 2026-12-19, D741 cut-review)

## Owed to me next
- Nothing named. D741 cut-review was GREEN. Its one red goes to C's file at a later pass: a local command's echo (`/model` and the like) is now read as his words. Fix: step over an echo framed by a `<local-command-caveat>` meta row and a `<local-command-stdout>` row (all 10 real echoes on disk have that frame, and prompt commands do not).

## Instruments I built and trust (each checked against a real figure)
- `handback/p-d741-cut-review-E_2026-12-19_evidence/e741_probe.rs`: D740's 15 rows plus 13 e741 rows, all through `retire::after_hand_off_in`. To use it, append the module to retire.rs in a detached worktree, run it, then `git checkout --` the file. The real librarian slices it reads live in `C:/consonance-scratch/e-d739-fresh-review-evid/` (they hold his words).
- Same folder: `cmdscan.js` counts every command-tag row in all transcripts, `around.js` prints the frame around each echo, and `skillrows.js` lists the rows after a model's Skill call.
- `handback/p-d740-fresh2-review-E_2026-12-19_evidence/heads.js` lists every prompt-like row.
- Peak context: `node C:/consonance-scratch/c-d738-floor-ev/peak-since.js <jsonl> <iso>`.

## Traps that caught me
- A probe row that builds its own record encodes the order it was written for. D740's "+2,300 after the row" models stamp-after, so it stays red once the stamp is before the write. Read it as obsolete, not as a red against the fix.
- `head_line` is line 1 only.
- A background or pipe wrapper speaks for the last command: keep `rc=$?`.
- cargo is not on Git Bash's PATH (`/c/Users/nname/.cargo/bin`). CARGO_TARGET_DIR is `C:\consonance-scratch\.build\E`. There is no python here: use node.
- `hand_on` refuses a node already handed on green. After an amendment, `raise_pull` M.

## Open, not mine
- The retyped first line (C's gap). A delivery queued into his turn (the chair's call). No model-invoked Skill row exists on disk, so its shape is unread.
- FIXED_CAP 9,500 in code against 12,000 in three docs. `sessionstart-pinned.mutants.js` patterns are stale.
- Worktrees to remove after the landing: `e-d741-cut-review-ev`, `e-d740-fresh2-review-ev`, `e-d739-fresh-review-ev`, `e-d739-fresh-review`.
