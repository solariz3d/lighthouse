# L277, pane E: the journal-gap instrument

Packet `exo_memory/loop/packet_lighthouse_first_L277_2026-12-02.md`, "E, build" (room aa5c2c3e). Falsifier:
`exo_memory/journal/2026-12-02.md:69-71`. Seat: pane E.

## The answer

`consonance/tools/journal-gap.js` is built, on branch **`l277-journal-gap`**: e45a4df6 adds the tool and its rows, and
e4fb8640 adds its line in `consonance/tools/README.md`, the tools folder's code map. Both sit on aa5c2c3e. Not merged, not
pushed.
- Its rows pass 9 / 9 and were seen red, 9 / 9, before the tool existed.
- Three hand-made mutants each turn a row red.

For a date it prints one line:

    2026-12-02  his lines 74 (L 74, D 0) in 4 briefs  journal yes  malformed 5

**How it makes the falsifier countable.** Run it over the month the trigger has had:

    node consonance/tools/journal-gap.js 2026-12-02 --to 2027-01-02

The last line counts the days with his lines and names each one that has no journal. The falsifier ("if a month passes with
room-side lines in the briefs and no journal entry for those nights, the trigger did not take") is then a two-step read:
1. The tool gives the candidate nights: the `NO` days.
2. A reader opens each NO day with `--lines` and judges whether any of its lines are room side.

The falsifier fires if a room-side line sits on a NO day. The tool does not make that judgement, as the packet asked.

**The month before the trigger, as a baseline.** checked: `node consonance/tools/journal-gap.js 2026-11-02 --to 2026-12-02`
on aa5c2c3e → `month.out`: **19 days with his lines; 18 with no journal**. Only 2026-12-02 has one. The newest journal
before it is 2026-10-24 (`ls exo_memory/journal`).
- That is the state the trigger was written against. inferred: the next month's count is the trigger's measurement, read
  against that.

## What the tool reads

**His line.** A line of `exo_memory/briefs/*.md` that begins `- <stamp> (L|D)`. The stamp is one of:
- `YYYY-MM-DD`;
- `YYYY-MM-DD HH:MM`;
- a bare `HH:MM`.

A time may carry `~` before it, `x` for an unknown minute (`06:4x`) and `Z` after it. The tag may carry a note:
`(L, the Third Place)`.

**Its date.** A time-only line takes the date of the nearest stamped line or dated heading above it in the same brief.
- A line written after midnight under the evening's heading is counted on the heading's date. That is how the briefs are
  kept, and it is named in the tool's header as a limit.

**Journal.** Whether `exo_memory/journal/<date>.md` exists, printed as:
- `yes`;
- `NO`: he has lines that day and there is no journal; this is the case to look at;
- `no`: no lines, no journal.

**Malformed.** A line that begins with a stamp but cannot be read as his: no `(L)` or `(D)` tag, an impossible date or
time, or a time with no date above it.
- These lines are never counted as his. `--lines` names each with `file:line` and the reason.
- `--undated` lists the ones no date could be given to.

**Refusals.** A bad date argument, or a root with no briefs folder, is refused by name with exit 2. A missing folder is never
read as a quiet day.

## Checks

checked: `node --test consonance/tools/journal-gap.test.js` → `tests.tap`: **9 / 9 pass**.
- Before the tool existed: **9 / 9 fail** (red first, as the packet asked).
- The packet's four cases are rows 1 to 4:
  1. a day with lines and a journal;
  2. a day with lines and no journal;
  3. a day with neither;
  4. malformed lines: no tag, a bad time, a bad date, a time before any date.
- Rows 5 to 9 cover:
  5. sums across briefs;
  6. the stamp shapes in use;
  7. the range and its count;
  8. a bad argument;
  9. a missing briefs folder.

checked: `bite.js` → `bite.out`. Each mutant was applied once to a copy of the tool, and the rows were run against it:

| mutant | applied | rows failing |
|---|---|---|
| M1, an untagged line counted as his | yes | 1 of 9 |
| M2, the journal always found | yes | 6 of 9 |
| M3, headings not dating the lines under them | yes | 4 of 9 |

checked: on the real briefs at aa5c2c3e → `totals.out`: 20 briefs, **403** of his lines, **116** malformed, 0 undated.

## What a reader should know

- **The malformed lines are mostly his words in an older brief style.** All 116 have the reason "no (L) or (D) tag". Two
  examples: `- 2026-11-07 10:19Z: "but what if they designed it..."`, and `- 2026-11-11 01:4x, after L160 went out: "i like
  the sounds..."`.
  - So on dates before the tagged style settled, "his lines" is a **floor**, and the malformed count is where the rest is.
  - The registered format is the tagged one, so the tool counts by it and points at the rest.
  - It still happens. checked: `journal-gap.js 2026-12-02 --lines` → 5 malformed, all in `kids_channel_idea.md` (lines 5,
    8, 49, 54, 57).
    - Line 5 is his words with no tag (`- 02:51: "You know how..."`).
    - The others are the librarian's or the Third Place's notes with a stamp, which are rightly not his.
  - So `--lines` on every NO day is part of the count, not optional. A brief writer who drops the tag hides a line from "his
    lines", though never from the reader.
- **A correction made during the build.** My first tag rule took only `(L)` and `(D)`, and it read `(L, the Third Place)` as
  malformed.
  - I added that shape to row 6, saw the row red (8 / 9), widened the rule to `(L|D)` followed by `)` or `,`, and saw 9 / 9.
  - Malformed went from 119 to 116.
- The journal check is the exact file `<date>.md`. A journal kept under another name (e.g. a `.desktop.md` variant) would read
  as NO. None exists today (`ls exo_memory/journal`).

## Machine

- Worktree `C:\Consonance\lh-wt-e-l277`, removed with `git worktree remove` after this hand-back. The branch keeps both
  commits.
- No setting changed. Only my own test file was run. No heavy-run (nothing heavy was run).
- No push, no merge.

## Corrections

- The README line was meant to go in e45a4df6. The edit missed (the line wrap differed), so it came as a second commit,
  e4fb8640.
- My bite harness first read every count as `undefined`: the shell collapsed `\d` in its regex. I rewrote that line before
  any result was used.
