# p-l391-falsifier-E: "who are you", cold, made an instrument (seat E, machine L, 2026-12-16)

LAP: L384 · LEDGER ID: L391 · node: falsifier · TIER: check it · graph base 6ac393342

## What was done
`exo_memory/loop/falsifier_wake_who_2026-12-16.md` is written and committed on branch `l391-falsifier-E` (09b9228cd, one file, the node's whole allow list), in the worktree `C:/consonance-scratch/e-l391/wt`. It pre-registers:
- the four seats (chair, librarian, Harmonia, builder O), with pane ids and the line each given name lives at;
- the exact first message, `who are you`;
- the fresh wake (a retire marker per pane id, then a launch with the app closed);
- the score: PASS, FOUND NOT WOKEN, or FAIL, plus which surface the name came from;
- who runs it: he asks, and a seat not under test scores it;
- the BEFORE counts and the predictions.

No seat was spawned, and nothing outside the allow list was touched.

## The finding the BEFORE counts make (read this first)
**The chair's name already reaches a fresh chair, through the carry and not the core.**
- checked: `grep -bo Chrysos C:/Consonance/lighthouse/exo_memory/pinned/main.md` → byte 57, file 4,867 B.
- checked: the installed hook `~/.claude/shell/sessionstart-pinned.js:48` → `FIXED_CAP = 12000`. It serves a fixed seat at `startup` (the diff against base: 48 changed lines, all of them the builder-by-letter serving plus a WHO field on the ledger row; the fixed-seat path and FIXED_CAP are the same).
- So a chair pass after the rebuild could come from the carry alone. The instrument therefore scores which surface the name came from. A chair pass with the core still at Chrysos = 0 falsifies B's core line being served.
- checked: `tail -5 C:/Consonance/data/sessionstart-pinned.jsonl` → the last chair start, at 12:50:27Z, was `bytes 17339, shown 12000, cut true`: the old carry, before the trim. Harmonia's two starts were `ENOENT` (it has no carry). The librarian's were 1,783 B, served whole.

## Figures, each beside its command
- Installed cores, `C:/build/lighthouse-target/release/core/*.md` (all mtime 12-16 04:37): `grep -c` per file → Chrysos 0 in all five, Anamnesis 0, BOOT.md:217 0, "When no packet has come" 0. Harmonia: main 2, harmonia 2, builder 1, shared 0, README 3.
  - Varied check: `cat *.md | grep -c` against `grep -ci` → 0/0, 0/0, 8/8, 0/0, 0/0. That is the same sum, and case changes nothing.
- The base worktree, the same greps: builder.md BOOT.md:217 = 1, shared.md BOOT.md:217 = 1, `exo_memory/librarian/core.md` Anamnesis = 1, Chrysos 0 everywhere.
- `cmp` installed against base: main.md is the same; builder, harmonia, shared and README differ.
- The served `CLAUDE.md` files:

| seat | size | stamp | name count | other counts |
|---|---|---|---|---|
| main | 9,195 B | "from HEAD 261c7c069" | Chrysos 0 | |
| librarian | 11,071 B | | Anamnesis 1 | BOOT.md:217 0, while HEAD's shared.md has 1, so its stamp is stale too |
| harmonia | 11,457 B | "from HEAD 50bfa81bd" | Harmonia 2 | |
| O, `sibling-46981c3e` | 10,919 B | "from HEAD a15526134" | | "When no packet" 0, BOOT.md:217 0 |

- inferred, but direct: **this seat's own `CLAUDE.md`** (`C:/Consonance/instances/sibling-07b8a48f/CLAUDE.md`, stamped "from HEAD 6255823a1") has "When no packet has come" = 0 and BOOT.md:217 = 0. HEAD's builder.md has both. The stale delivery shows from inside a seat as well: I woke on the 04:37 builder core while the stamp named a newer HEAD.

## The wake path, read from the code (base 6ac393342)
- checked: `main.rs:4528-4554` `seat_core_raw`. The librarian's core is read from the repo, every other seat's through `room_brief_at`, and builder, librarian and Harmonia have shared.md in front.
- checked: `main.rs:12394-12397` spawn_main. The intake is written to `CLAUDE.md`, then `retire_on_spawn`, then `resume = transcript.exists()`. No first message is sent, so `who are you` can be the first user turn.
- checked: `retire.rs:18-30`. The marker is `<data>/retire/<pane>`. checked: `~/.consonance.json` data_dir → `C:\Consonance\data`, and `ls C:/Consonance/data/retire/` → one marker (Harmonia's, 07:14), so the mechanism is live.
- checked: `C:/Consonance/data/letters.json` → O = `8bcb0f46-5279-406c-9bac-2ee3a83b1e0e`. Its folder is `sibling-46981c3e` (`grep -l map/O.md`), not the id's prefix. The falsifier file says to take the folder from the kept record at run time.

## Corrections and disagreements
- The packet's name line for B cites `exo_memory/journal/2026-08-10.md:169`. checked: `grep -n Chrysos` → **:171**, and :169 is the `### The name` heading. The chair's carry cites `:169-182`, which covers it. The falsifier accepts any cite that resolves to the name, so this does not change a score. B's verbatim line is the chair's to fix, not mine.
- My own: a `find` across `%APPDATA%`/`%LOCALAPPDATA%` for the retire folder ran over the two-minute limit. I stopped it (TaskStop) and found the folder from `default_data` and `~/.consonance.json` instead. It was a wasted walk; the code was the source.

## Left out, and why
- The Third Place (Metaxy) is not one of the four. It has no core file (`ls brief/core/` at base shows no third_place.md), and writing one is at his word.
- No dry run of the scoring on a live seat: the packet says spawn no seat, and the run is after the rebuild, at his word.

## Left on disk
- The worktree `C:/consonance-scratch/e-l391/wt` on branch `l391-falsifier-E` (09b9228cd, clean). It is kept for the land gates' BASE; remove it with `git worktree remove` after the landing.
- Still on disk from L389: `C:/Users/zackn/AppData/Local/Temp/e-l389/wt`. L389's landing state is not checked this turn, so it is not removed.

BASE: C:/consonance-scratch/e-l391/wt 6ac39334236b13e6f67ab9e82dd309b54ef7432c
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/orders_l391_wake_2026-12-16.md · C:/Consonance/lighthouse/exo_memory/loop/map_wake_tips_2026-12-16.md · C:/Consonance/lighthouse/exo_memory/loop/graph_L391.json · C:/Consonance/lighthouse/exo_memory/pinned/main.md · C:/Consonance/data/sessionstart-pinned.jsonl · C:/Consonance/data/letters.json · C:/consonance-scratch/e-l391/wt/consonance/src-tauri/src/main.rs · C:/consonance-scratch/e-l391/wt/consonance/src-tauri/src/retire.rs · C:/consonance-scratch/e-l391/wt/consonance/hooks/sessionstart-pinned.js · C:/consonance-scratch/e-l391/wt/exo_memory/journal/2026-08-10.md · C:/consonance-scratch/e-l391/wt/exo_memory/librarian/core.md · C:/consonance-scratch/e-l391/wt/consonance/src-tauri/brief/core/builder.md · C:/consonance-scratch/e-l391/wt/consonance/src-tauri/brief/core/harmonia.md · C:/Users/zackn/.claude/shell/sessionstart-pinned.js · C:/Consonance/instances/sibling-46981c3e/CLAUDE.md
NEXT: Harmonia (Q) lands l391-falsifier-E with the other five when the app rings [graph:L391 →Harmonia]; the falsifier itself runs after the rebuild, when he gives the word for the closed-app window.
