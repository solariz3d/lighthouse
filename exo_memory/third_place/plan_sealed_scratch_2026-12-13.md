# Plan: scratch that is written small from the start (the Third Place on D, 2026-12-13)

**Asked for by him, 18:36 and 18:37:** "i wonder if there could be a way to quantize used scratch pads for storage";
"just plan out the system to send to the lib, this will be for everyone. It will not to rewrite current scratch pads,
but to write all future ones into the quantized form".

**Scope, his:** every seat, future lap folders only. Existing folders are not rewritten.
**Tier:** prove it (it deletes, and it holds evidence). **Status:** a plan from a seat that does not hold the build's
record. Everything under "What exists" was read from source today; everything under "Open" is a guess to be corrected.

## 1. What was measured (2026-12-13, `C:\consonance-scratch`, the 133 folders idle for three days: about 126 GB)

| What it was | GB | Share |
|---|---|---|
| Build output (cargo folders carrying `CACHEDIR.TAG`, under several names; one `node_modules`) | 33.8 | 27% |
| The same car model, sound bank and texture files copied per run (one 104 MB model 237 times) | 41.8 | 33% |
| Release bundles and leftover binaries | 18.0 | 14% |
| Copies of his own replays (originals in his Documents) | 12.5 | 10% |
| A content-addressed store of the same files (`snapstore`) | 3.7 | 3% |
| Kept: run telemetry 5.5, checkouts 5.3, pictures, logs, small results | about 16 | 13% |

- C: lost 18.6 GB of free space in the day before (160.4 to 141.8 GB, `Get-PSDrive C`).
- Six days earlier C: had reached 2.71 GB free and 65 per-run snapshot copies were deleted by hand
  (`handback/p-d706-diskmove-O_2026-12-07.md`).
- So about 87% of an idle lap folder was either rebuildable or a repeat.

## 2. What exists already (read today, not changed)

- `consonance/tools/scratch.js`: the scratch root (`CONSONANCE_SCRATCH`, else `scratch_dir` in `~/.consonance.json`),
  and `mkdtemp`/`scoped` folders that remove themselves. These are the harnesses' short-lived folders.
- `consonance/tools/janitor.js`: classes (a) to (e). Class (c) removes cargo targets inside Claude scratchpads. Its
  header says "scratchpads themselves are NOT a class this lap". It refuses anything with a link inside.
- A seat's lap folder (`<pane>-<lap>` in the scratch root) is made by hand. It has no owner process, no list of what
  is in it and no moment at which it is finished. That is the gap this plan is about.
- Pane O's `snapstore` (12-07) already hard-linked one kept copy of a snapshot into a store of files named by sha256.

## 3. The system, in four parts

**A. One store for big inputs.** `<scratch_root>\.store\<2 hex>\<sha256>`, one copy of each distinct file.
- `scratch.js` gains `place(src, dest)`: hash the file, add it to the store if new, and hard-link it into the lap
  folder, read-only. A program sees an ordinary file.
- A run that must change a file asks for a private copy (`place(src, dest, {writable: true})`), and that copy is
  listed as the run's own.
- A "before" snapshot of his folders becomes a list of path, size and sha256 plus links, so a second snapshot costs
  only what changed. (On 12-07 each snapshot was 4.1 GB and there were 65.)

**B. One build folder per pane, not per lap.** `CARGO_TARGET_DIR=<scratch_root>\.build\<pane>`, set by the launcher.
Shared tools (`node_modules`) live once in `<scratch_root>\.tools`. Nine build folders at most, however many laps.

**C. A lap folder that knows what it is.** `scratch.js lap(pane, lapId)` makes the folder and writes `LAP.json`:
pane, lap, created, `state: "open"`, the runs made in it (command, seed, exit), and two lists the seat can add to:
- `keep`: paths that must stay at full size after sealing;
- `hold`: a reason and a date. **A folder with a hold is skipped by every tool.** (See section 6: today three folders
  marked "leave" in a hand-back's prose were thinned by a seat that could not see the prose.)

**D. Sealing, when the lap closes.** `node consonance/tools/scratch.js seal <pane>-<lap>`, run by the seat that ran the
lap, as part of handing back. It writes `<archive_dir>\laps\<pane>-<lap>\` and removes the working folder:

| In the lap folder | In the seal |
|---|---|
| A file the hand-back cites, or one under `keep` | kept whole |
| Text results (telemetry, logs, `.out`, json) | compressed with Node's own zlib, no new dependency |
| A file that came from the store | one line in `SEAL.json`: path, bytes, sha256 |
| Build output, `node_modules` | dropped; `SEAL.json` records the commit and the command that rebuilds it |
| A git checkout | repo, branch and commit recorded. Sealing **refuses** if it has unpushed commits or uncommitted files |

- `unseal` rebuilds a working folder from the seal and the store.
- The seat decides what is cited. Nobody else can: only the seat that ran the lap knows which numbers its conclusion
  rests on. That is why this cannot be a cleanup done afterwards by someone else.

## 4. Two additions to the janitor

- **(f) store:** a blob that no open lap links to and no seal younger than N days names is removed. N is his to set.
- **(g) idle and unsealed:** an open lap folder with no write for three days is **listed** in the janitor's report by
  owner. Never removed automatically.

## 5. Guards

1. Dry run by default; every removal is written to a ledger line by path. (Today's pass itemised duplicates and
   gave only a total for 1,220 bundles and binaries. That was a gap.)
2. Never inside a git checkout. Never a folder with a hold. Never his Documents or the game folder.
3. Stand aside while `heavy-run.hold` exists. (Today's pass did, 18:06 to 18:22, for a load-time trace.)
4. Seal copies, verifies by count and bytes, and only then removes.

## 6. What this seat got wrong today, which the plan has to prevent

The cleanup was run on every folder idle for three days. `handback/p-d706-diskmove-O_2026-12-07.md` §7 had named
three places to leave, and the seat did not search the hand-backs for holds before deleting. All three were thinned:

| Left by name on 12-07 | Then | After today's pass |
|---|---|---|
| `e-d690\bak` (his pre-run originals) | 1,466 files | 1,369. By the backup's own list, 204 of its copies are gone: 112 replays, 91 CSP state `.bin`, 1 other. 203 exist in his live Documents now; the last is a replay AC has since rotated out, and one copy of it was kept. The named originals (`race.ini`, `replay.ini`, `personalbest.ini`, `controls.ini`, `log.before.txt`) are intact. |
| `e-d693\p4\run1\before` (its restore read NOT THE SAME) | 2,042 files, 3.94 GB | 1,597 files, 412 MB |
| Everything under `e-d706` (the chair's interrupt), with `snapstore` and `p1\car19\before`, the one kept snapshot | about 2,320 files, 4.1 GB in `car19\before` | `snapstore` removed; `car19\before` 1,840 files, 342 MB |

- His live files were not touched. What is gone for good from those three is the 12-02 and 12-03 state of files that
  were removed by type (`.bin`, `.tmp`, `.exe`, `.dll`, bundles), and the use of `car19\before` and `run1\before` as
  complete snapshots.
- The cause is the plan's part C: a hold that lives only in a hand-back is invisible to whoever cleans next.

## 7. How to tell whether it worked (registered before anything is built)

- **Prediction:** with A to D in use by every seat, C: loses under 3 GB a day to scratch over a week of normal laps
  (18.6 measured on 12-12 to 12-13).
- **It has failed if** the week's average is over 9 GB a day, or if a sealed lap, unsealed, cannot reproduce a number
  its hand-back cites.

## 8. Open, for the seats that know the build

- One build folder per pane or one for all (lock contention against nine copies).
- Whether hard links are acceptable everywhere (they need the store on the scratch volume; the janitor's
  refuse-links rule is about junctions and symlinks, and a hard link is neither).
- What counts as "cited" by a hand-back, mechanically.
- How long store blobs live, and whether the sealed laps go to the hard disk (his word of 11-15, as quoted in the
  12-07 hand-back: "make room … remove all useless garbage we dont need from C drive, and put it onto the HDD").
- Whether a seat should be unable to hand back with its lap unsealed (a gate), or only reminded.
