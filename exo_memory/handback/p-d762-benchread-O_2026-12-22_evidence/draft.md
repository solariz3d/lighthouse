# The bench system: the draft (O, D762, 2026-12-22)

**In one line:** a bench is a tracked card plus a tracked script for one purpose, with settings for every variation the room has needed; `consonance/tools/bench.js` finds, makes, runs, resets and counts them.

## What a bench is
- `consonance/benches/<group>/<name>/bench.json`, the card, and `run.js` beside it. A card may name a tool already in `consonance/tools` as its script. Both are in git, so both machines have them after a pull.
- **The card:** `use_when` (one line, starting with the moment: "You want to know whether a test would notice a broken line"), `inputs` (name, required, allowed values, default), `out`, `reset`, `variations` (the setting, and the past job it came from), `was` (names it has absorbed).
- **Lap, branch, page, file and folder are inputs.** `bench.js` refuses a card or script that names one. The one exception is the past job in `variations`, which is a record and is never read by the script.
- **The working folder** is `<scratch root>/benches/<name>/<seat letter>/`, one station per seat, as `.build/<letter>` already does. Two seats never queue, and a lock still stops one station being used twice.

## The life of a bench
| step | command | what happens |
|---|---|---|
| find | `bench.js find "<what I want to do>"` | At most three cards, best first, each with its line and an example command. No fit is said plainly, with the `new` command. No words: the groups, then the lines. The list is built from the cards each time, so no index file can go stale or conflict. |
| use | `bench.js use <name> --<input> <value>` | Takes the station, checks that it is clean, runs, writes one row, lets go. |
| reset | `bench.js reset <name>` | Clears that seat's station only, through `scratch.js` `removeLooked`. Refuses if a link is inside or a hold is on it. |
| make | `bench.js new <group>/<name>` | Will not finish without purpose, inputs, out, reset and the variations with their past jobs. It first shows the nearest cards; if one is close, the maker writes why the purpose is different, or widens that one. |
| widen | edit the card and script | One more setting and one more `variations` row. `bench.js check <name>` runs the short example of every variation, so a new one cannot break an old one. |
| merge | `bench.js merge <from> <into>` | Moves the variation rows over; the old name goes into `was`, so `find` and `use` still accept it. |
| put away | `bench.js report` | Lists benches unused for four weeks (my number, a setting). Only the working folder would ever go; the card stays findable. Nothing is moved yet. |

A true one-off needs none of this: a plain scratch folder, no question asked.

## What makes a builder look
An index alone will not do it. The room has a direct case: `mutant-harness.js` was tracked on 2026-09-19 because every lap was copying its own, no brief names it, and builders have since written at least 75 more in 55 folders. Three things, cheapest first:
1. **The packet carries it.** The chair runs `find` on the job and puts `BENCH: <name>, <name>` or `BENCH: none fits` in the packet. The choice is then made as its own step, which is what the second paper found works.
2. **One line in `core/builder.md`, tied to the moment:** "About to write a script that is not part of the change (break code to test a test, read transcripts, time something)? `node consonance/tools/bench.js find "<what for>"` first."
3. **Only if the count below shows misses:** a note, never a block, when a script is written into scratch. It needs a hook, so it is not in this lap.

## How we know it works
- **New benches a week beside jobs a week:** cards by the date git first saw them, jobs by hand-backs dated that week.
- **That curve alone can fool us.** Near none is also what it looks like when nobody uses the system. So read two more numbers with it: uses per job (`<data>/benches.jsonl`), and home-made scripts whose purpose already has a bench (the 75 is the starting figure for one kind).
- **Speed:** `git worktree add` took 14 to 28 s in the three jobs measured. `find` and `use` together must add less than that before the bench's own work starts.

## What to build first
- **First: the mutation run.** Extend `mutant-harness.js`. Settings the old scripts suggest: cargo or node, all rows or named rows, a run on unbroken code first.
- **Second: from the three lists,** the largest group left.
- **Not first: "a checkout to edit in".** Making one is a single command of under half a minute.

## What I decided, and what would change it
- One station per seat, not one bench for all. Changed if stations turn out to be gigabytes each.
- Groups from the start, though a flat list works up to about 20. Changed if the lists give only two or three groups.
- Word matching for `find`, no model call. Changed if `find` misses a fitting card for one of the past jobs in the lists.
