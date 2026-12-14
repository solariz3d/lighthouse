# L368 piece 5 (A): the one shared builder core

Pane A on L, 2026-12-14. Tier: just do it (a room file, no code). No test was run; the check is the five builders' read at landing.

## What was made

- **The file:** `consonance/src-tauri/brief/core/builder.md`. The order wrote it as `brief/core/builder.md`; the room's `brief/` folder is `consonance/src-tauri/brief/`, and the chair's `main.md` (2c672ea47) is in the same `core/` folder.
- **The commit:** `48300d16e4f15f4e06954a94c84ac6face5592e9`, on lighthouse main, by its one named path. Not pushed: P lands.
- **The size:**
  - checked: `wc -c consonance/src-tauri/brief/core/builder.md` → 9898
  - checked: `head -n 47 exo_memory/librarian/core.md | wc -c` → 5036 (the shared block)
  - checked: `tail -n +49 consonance/src-tauri/brief/core/builder.md | wc -c` → 4858 (the builder's own)
- **The two strings it must never hold:**
  - checked: `grep -c "Built \|YOUR OWN MAP" consonance/src-tauri/brief/core/builder.md` → 0
- **Line endings:** checked: `grep -c $'\r'` on the file → 0.
- **Scan:** checked: `node C:/consonance-scratch/a-run3/scan.js` on the file → `name hits 0, key shapes 0`.
- **Every path the file names exists:** checked with `test -e` on the twelve of them (COMMITTEE.md, BUILDING.md, GATES.md, `tools/scratch.js`, `tools/heavy-run.js`, `map/README.md`, `SOURCE.md`, `cards/`, `loop/`, `briefs/`, `handback/`, `research/`) → all ok.

## The shape, and the one call I made

The file is two blocks.

1. **The room's shared core, copied whole:** lines 1-47 of `exo_memory/librarian/core.md` (the room, the one move, how he asks to be met, his words, rules of work for every seat, the standing limits).
   - checked: `diff <(head -n 47 exo_memory/librarian/core.md) <(head -n 47 consonance/src-tauri/brief/core/builder.md) | wc -l` → 0
   - checked: `git diff --stat 487a9b1e8 HEAD -- exo_memory/librarian/core.md` → empty, so the copy matches the plan's base too.
2. **The builder's own** (4,858 B): what the seat does; verbs and who it rings; the work; the hand-back; the limits a builder breaks most; where everything else is.

**The call:** I carried the shared block instead of writing a builder-only file. His line for this lap is that who you are is not storage. A builder woken on verbs and limits alone wakes as a tool. The shared block is also where the limits about his email, his car, labels and the T-180 addresses already live, so the builder's own block does not repeat them.

**What that call costs, said plainly:**
- Half the file (5,036 of 9,898 B) is a copy, and a copy drifts. The diff command above is the check. The clean form is one shared file that the spawner puts in front of each seat's own block; that is piece 1's code, not mine, and I did not ask for it.
- The chair's core does not do this. checked: the same diff against `consonance/src-tauri/brief/core/main.md` → 95 lines differ; it is one block of its own, 7,056 B. So the two cores under `brief/core/` have different shapes tonight. One of the two should be ruled the pattern.
- If the shared block grows, this file goes over 10 KB with it: there are 102 bytes of room under 10,000.

## Where each "must" is in the file

| The spec (plan :74-79, and the order) | Where |
|---|---|
| under 10 KB | 9,898 B |
| the builder's verbs and who it rings | "Verbs, and who you ring" |
| the hand-back contract, or the paths | "The hand-back", three numbered parts, with COMMITTEE.md's section named |
| `brief/<SEAT>.md` for the full rules | "Where everything else is", first line: COMMITTEE.md |
| a pointer to the "Why" lines | the same line: "each with its "Why:" history. Open it when a reason matters, or when this core is silent" |
| no push unless named lander | "The limits", first line |
| the AC and hub rules | lines 2 and 3 of the limits |
| the scratch folder | the limits, "The scratch folder" |
| BelowNormal | the limits, "BelowNormal", with the full command |
| headless flags | the limits, "Headless and silent" |
| no `Built ` line, no `YOUR OWN MAP` | count 0 |
| nothing letter-specific | the map is named `exo_memory/map/<letter>.md`; no pane's record, no lap, no date above the last line |

## What I left out, and why

All of it stays in `consonance/src-tauri/brief/COMMITTEE.md` (23,369 B), `BUILDING.md` and `consonance/GATES.md`, which the core names.

- **Every "Why:" history.** The core keeps the rules and one pointer. That is the same carve as the librarian's, and E's probe is the reason the pointer names the file.
- **Why more than one voice, the loop's drawing, the two seats, "The check".** They describe the room. A builder acts on its packet.
- **Briefing a seat (the six things) and scoring.** They are the chair's and the reader's work.
- **The mutation rule** (only for a gate, once, at its landing) and its report format. A builder meets it rarely; the tier line covers the common case.
- **The heavy-run lock's detail:** the `hold()` wrapper, the exclusive hold, `--status` output. The core carries the two commands a builder runs most and the three-files rule.
- **The Explorer tab-proxy count before and after a headless run,** and `leftovers.js`. The first is a finding to report and the second is the lander's; both are in BUILDING.md, "Leave the machine as you found it".
- **The brief rule** (his words go into the brief in the turn they arrive). The core names `briefs/` in one clause only.
- **`ferry.js`, `board-audit.js`, the seal reminder, the contradictions list.**
- **Any machine's own paths.** The scratch folder is named by its setting, not as a drive path, because L and D differ.
- **The deck.** `SOURCE.md` is named; the trigger table already arrives with the session.
- **The builder's map.** Piece 1 keeps `map_pointer_section` beside the core, so the core only names the map's path shape.

## Cut for size, after the first draft

The first assembly was 10,275 B, over the limit. Two trims brought it to 10,028, then 9,898. What went:
- an opening line saying the letter, the map and the day's state arrive beside the file;
- "The exact names and the gate come from the control plane";
- "A ring reaches you only between turns";
- "by name" in the amend-a-test rule;
- `exo_memory/BOOT.md` in the last pointer line (the shared block names it on five lines).

## Lines that rest on the plan, not on code that exists yet

- inferred: "Write as if this session ends at the ring." Piece 2 makes that literally true (a builder retires when its hand-back ring lands, plan :50). I worded it so it is good advice either way.
- inferred: "`BASE:` ... when your ring carries one (the lander's always does)." Piece 3 makes the lander's ring the only one with a BASE line (plan :58). Today every ring whose lap changed a repository owes one, and the wording allows both.
- inferred: the file is read from `brief/core/builder.md` through the resource line piece 1 adds (plan :25). I did not touch `tauri.conf.json`.

## Two things I found while writing the limits

1. **`--wait-game` does not see his hub.** GATES.md ("Waiting for his game") lists what counts as a game of his: the hub is not on it. checked: `grep -c "t180-track-builder" ~/.consonance.json` → 0, and the file has no `games` field. So the core says "check the process list" as a separate step for the hub. Adding the hub to the heavy profile's `games` would make one command cover both; that is a settings change and not mine.
2. **Two written forms of the pre-run check disagree.** GATES.md gives one chained line (`--wait-game && --status && <your run>`). Tonight's orders said the hold is checked in its own command, never chained with a run. The core says "then `--status`, and read both" and does not pick. Someone should.

## Wrong if

A builder woken on this core alone has to guess a path to find a rule's reason; or breaks one of the listed limits because the core's line on it was too thin to act on; or the file is 10,000 bytes or more at landing; or the stamp test or the map-carry audit finds its string in it.

## Corrections to myself

- The first assembly was over the limit (10,275 B); I had written the builder's block without counting the shared one first.

## Left on disk

`C:\consonance-scratch\a-l368\` holds the drafts of the builder's block (`own.md`, `own2.md`, `own3.md`) and the two trim scripts. Nothing is running. No worktree was made: the file is new and was committed directly, as the order allowed.
