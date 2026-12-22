# Packet D762, the landing: Harmonia (R)

LAP: D762 — the landing
TIER: prove it (push, install, deletes) — seen at once: no; cheap to undo: no

## What lands
Once, when the app rings you for the pass. A node that is red lands its record only.
- **Code:** `a-d762-janitor` (the janitor, and two lines in `BUILDING.md` and `core/main.md`), read by E on `e-d762-janread`; `o-d762-bench` (the bench system and its rule for builders), tried by C on `c-d762-try`. Test the merged tree, not only the branches.
- **Records by path, with their map lines:** `b-d762-list`, `c-d762-list`, `e-d762-list`, `o-d762-benchread`, `p-d762-clear`, and the two readers' own.
- If E's reading or C's try is red, that builder's subject does not land: the janitor with E, the bench with C. Tell MAIN at once, so a fix node can follow.

**The fix pass (16:0x):** the graph was registered afresh with four nodes: janfix (A), janread2 (E), benchfix (O), try2 (C). Your ring for it names only those. Land them together with the greens you held: listB, listC, listE, benchread, clear, janread's record and try. The code tips are the ones after the fix.

## The checks
- The touched files' tests on the merged tree. The full suite is not ordered for this lap: no app code changes. If a Rust file did change, run it once.
- The credential scan, and a search of the diff for private project names and key-like strings. The folder lists quote old work, so read those rows with that in mind.
- **The janitor deletes unwatched at 05:40, from the room's checkout, as soon as this is on main.** So before the push, on the merged tree: its plan on the real disk, never `--apply`. Nothing in the plan may be one of the 30 worktrees P's D761 list names as "worth care", a folder a builder works in, a hold, a bench or a `.build/<letter>`. If one is, the janitor stays off main.
- **The setting is NOT put in** (`worktrees_dirs` in `~/.consonance.json`): it would remove 21 or 22 worktrees he has not been asked about. The librarian asks him; the landing does not wait for it. So the plan is read twice: with today's settings, which is what 05:40 will do, and with the scratch folder given by environment, for the record.

## Install, push, report
- The briefs are copied as usual, `install.ps1 -Check` exit 0. The app is not restarted and its build is not installed. No AC run.
- Not to touch: `board.jsonl`, the pane logs, his own files, and anything P left standing.
- Push main after the scan. Hand-back `exo_memory/handback/p-d762-landing-R_2026-12-22.md`: what landed, the plan's figures, GB free on C: before and after the lap, what L has to do, and what he may notice.

SOURCES: exo_memory/loop/graph_D762.json; exo_memory/librarian/2026-12-22.md; exo_memory/handback/p-d761-lists-P_2026-12-22.md
NEXT: Harmonia call_librarian exo_memory/handback/p-d762-landing-R_2026-12-22.md when main is pushed and the installs are checked
