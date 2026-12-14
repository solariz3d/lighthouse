# L363: janitor (f) the store and (g) idle laps (pane O, machine D)

Orders:
- chair 03:18Z, item 3, and 03:43Z, item 2: "Janitor (f) and (g). (f) reads the seal lines before removing any store blob."
- chair 03:50Z: older unlapped folders are "janitor (g)'s list by owner".

Plan: `exo_memory/third_place/plan_sealed_scratch_2026-12-13.md` §4 and §5. TIER: prove it.

Branch **o-l363-janitorFG2**: c8ae064f9, then 00fde5dd1, on **2c444c00a**. Not pushed. Three files: `consonance/tools/janitor.js`,
`janitor.test.js`, `janitor.mutants.js`. The branch o-l363-janitorFG stops at c8ae064f9; land FG2.

## 1. (f) STORE: what is removed, and what keeps a blob

**A candidate** is a file in `<scratch root>\.store\<2 hex>\` named as a 64-hex sha256 that starts with its folder's two digits. It is
removed only when ALL of these hold:

| Keep rule | How it is read |
|---|---|
| nothing links to it | `nlink` is 1: no lap, open or not, and no unseal holds a hard link |
| no seal younger than N days names it | every `<archive>\laps\*\SEAL.json` is read BEFORE any blob is looked at; a `how: store` line with its sha256, in a seal whose `sealed` date is within N days, keeps it |
| it is over a day old | max(mtime, ctime, birthtime) more than 24 h ago. **checked:** `scratch.js` place, lines 341-350, unlinks its temp file before it links the lap's copy, so a fresh blob briefly has nlink 1; a lap removed by hand also gets a day |
| it is not held | `holdOf`, as every class asks |

**N** is `store_days`: CONSONANCE_STORE_DAYS, else `store_days` in `~/.consonance.json`, else 30 (the §8 default; his to set).

**(f) FAILS CLOSED.** It does not run, and the report says why, when:
- no archive is configured;
- the archive folder cannot be read (the disk unplugged);
- any SEAL.json does not read, or lacks a `sealed` date or a `files` list;
- `heavy-run.hold` exists (§5 guard 3);
- there is no data folder for the ledger;
- `store_days` is not a whole number of days, 1 or more.

**The act re-checks** nlink and age, and the hold, as every class does. It sets the blob writable, unlinks it, and writes **one ledger row
per blob** to `<data>/janitor.jsonl`: `{at, removed_blob, sha256, bytes}`.

**Its limit:** a seal written with `--seal-root` somewhere other than `<archive>\laps` is not read, so it protects nothing here.

## 2. (g) IDLE: listed, never removed

- **Open laps:** a top-level folder of the scratch root with a LAP.json that reads, state open, and no write for 3 days, listed by its pane
  with its size.
- **Folders with no LAP.json** (the 03:50Z ruling): named `<letter>[digits]-*` with no write for 3 days, listed under that letter with its
  size. Eight names per owner, then a count.
- **Not listed:** dot folders such as `.store`, `.build` and `.tools`, and names without a seat letter, such as `janitor-test-*`.
- **No act exists for (g).** The `--apply` row checks that the folders are all still there.

## 3. Tests, red first

(`C:\consonance-scratch\o-l363\jfg_red.log`, `jfg_green.log`, `jfg_all.log`, `jg_red.log`, `jg_green.log`)

**First commit (c8ae064f9), 7 new rows: red 0/7, then green 7/7.**
- **Removed and kept:** an orphan blob is removed with its ledger row while a linked blob is kept; a dry run removes nothing; the report
  names the blob.
- **Seal age:** a young seal keeps its blob and an old one does not. `store_days` 3, 30 and 60 each move the line.
- **A real `scratch.seal`** of a lap with a placed file: the seal keeps the blob for 30 days and frees it on day 31.
- **Eight not-run cases:** no archive, no archive folder, a seal that is not JSON, a seal with no date, the hold, no ledger folder,
  store_days 0, and store_days given as text. Each is said, and the blob survives `apply`.
- **Never candidates:** a young blob is kept. A `.tmp-` leftover, `place.jsonl`, a misnamed file, a blob in the wrong two-digit folder and one
  in a one-digit folder never are.
- **The act re-checks:** a blob linked again after the plan is skipped and stays, with no ledger row. A hold on the store keeps every blob.
- **(g) open laps:** listed by owner; a young lap and a bare folder are not; `apply` removes nothing.

**Two of my own errors in those rows:**
- The first green run had 3 fails. My test sandbox never created its archive folder, so (f) refused to run and said so: the fail-closed path
  working. I fixed the fixture (`blobOf` makes the archive folder).
- After the first green run, I strengthened one fixture so the two folder guards are each tested alone.

**Second commit (00fde5dd1), 2 rows:**
- folders without a LAP.json are listed by owner with size, with the exclusions above;
- more than eight per owner are counted.
- Red 1 pass / 2 fail, then green.

**The whole janitor.test.js: 41 of 41.**

## 4. Mutants (janitor's own rule: "a wrong keep-rule deletes evidence")

- **The run, on c8ae064f9:** `node consonance/tools/janitor.mutants.js` (`C:\consonance-scratch\o-l363\jmut.log`). The control was pass 39,
  fail 0. **applied 72 / caught 72 / NOT APPLIED 0.**
- **The 17 new rows:**
  - 15 cover (f): each keep rule, each not-run reason, the blob-name and folder guards, the re-check at the act, the ledger line, and the
    hold;
  - 2 cover (g).
- **checked for 00fde5dd1:** every one of the 72 anchors still occurs exactly once (a script that evaluates the MUTANTS table against the
  tree). The (g) list rows came after the run and have tests only. They remove nothing.
- **A correction:** while editing the harness I ran a stray `require()` of `janitor.mutants.js`, which calls `main()` at load. Its output went
  to a closed pipe.
  - **checked:** afterwards there was no heavy-run lock, no `jan-mut-*` tree and no janitor node process. It left nothing.
  - **inferred:** it took the lock and began a control run before it died.

## 5. Live, on D: a DRY run from this tree (`C:\consonance-scratch\o-l363\jlive.log`)

- **(f):** 0 blobs, 0.00 GB, and no "not run" note. The archive was read, and the store has no blobs yet.
- **(g) open laps:** 0. **(g) folders with no LAP.json, idle 3 days:** **81, 4.67 GB.**

| Seat | Folders | GB |
|---|---|---|
| A | 19 | 0.91 |
| B | 16 | 0.90 |
| C | 14 | 0.20 |
| E | 16 | 1.54 |
| O | 12 | 0.02 |
| P | 4 | 1.09 |

## 6. It acts unattended once landed

- **checked:** the scheduled task "Consonance Janitor" runs daily at 05:40 with Last Result 0. Its launcher names
  `C:\Users\nname\Desktop\lighthouse\consonance\tools\janitor.js --apply`.
- So (f) acts on its own once this lands in that checkout, with no install step and N = 30 unless he sets `store_days`.
- The task's registered description still lists the old classes. It changes only if `janitor-task.ps1` re-registers; I left it.

## 7. Uses of janitor.js, checked

- `heavy-run.js` `janitorTotal()` reads `plan().total`, which now includes (f)'s bytes.
- `gen-consumer.js` names janitor.test.js rows by their titles; none of those titles changed.
- `janitor-task.ps1` runs it with `--apply`.

## 8. Scans

- The whole diff against origin/main (422 lines): the five-name grep 0, the credential grep 0, keyscan `{}` plain and joined.

## 9. Next

- P lands o-l363-janitorFG2 (00fde5dd1).
- The tools work was handed back already (`p-l363-tools-O_2026-12-13.md`).
