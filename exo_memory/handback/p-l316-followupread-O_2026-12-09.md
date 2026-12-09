# L316 follow-up (O): the non-author read of E's follow-up, 2026-12-09

Order: the chair's L316 follow-up read (sent 2026-12-09T12:28:08Z). Tier: prove it (a gate and the shared install script). Base: `C:\Consonance\lighthouse` 1e9cbbcb1.
Seat: pane O, on L. Read: branch `e-l316-followup` at **fde711e36**, E's hand-back `exo_memory/handback/p-l316-followup-E_2026-12-09.md`. I did not edit E's branch.
I did not re-run E's rows: every case below is my own. Everything ran against scratch homes (`USERPROFILE` and `HOME` pointed at `C:\consonance-scratch\o-l316\homes\*`), never against the live `~/.claude`.

## 0. Verdict

**0 BLOCKING. 2 NIT, 3 FYI.**
- The line-ending-blind compare does what it says, for -Check and for sync alike.
- A real byte change reads DRIFT and sync copies it, under CRLF and under LF.
- A difference in line endings alone reads ok, from the shared checkout and from a fresh worktree.
- Reply-slot items 1-2 let no real miss through in my probes.

## 1. What I ran (worktree `C:\consonance-scratch\o-l316\wt`, detached at fde711e36; outputs in `C:\consonance-scratch\o-l316\`)

- checked: `git ls-remote origin e-l316-followup` → `fde711e36af418112d662ade10e4a1598ccc9c91`. `git diff --stat de843f851...fde711e36` → 6 files, as E's §0 says.
- checked: the only writes `install.ps1` makes are `Copy-Item` into `$dest`/`$agentsDest` (both under `$env:USERPROFILE`) and settings.json (`:1051`, `:1292`, also under it). So a redirected `USERPROFILE` is a safe scratch target. The `Get-FileHash` left in the script is the one inside `Get-EolBlindHash` (`:562`).
- **Tests:** `node --test consonance/hooks/reply-slot.test.js consonance/hooks/sources-gate.test.js dev/shell/install-fresh-home.test.js` → **132 tests, pass 132, fail 0** (`f-tests.out`), as E's §5 says.
- **The install rows** (`eol.js`, under heavy-run's hold → `eol.out`, plus the raw `eol-*.out`). For every ok/DRIFT line -Check printed, node compares the two files itself (CRLF read as LF for the same extension list, raw bytes otherwise). It counts any disagreement as a mismatch.
  - **The shared checkout, as a source.**
    - `shared-src` is a byte copy of `C:\Consonance\lighthouse`'s `dev\` and `consonance\hooks\`, with E's `install.ps1` put in its `dev\shell\`. The script finds its repo from its own path (`:73`), so it cannot run against the shared checkout without editing that checkout.
    - checked: `git ls-files --eol dev/shell consonance/hooks` in the shared checkout → 5 files `i/lf w/crlf`. Four are installed: `lib\ambient.js`, `lib\fresh-guard.js`, `hooks\l3-overseer-worker.js`, `transcript-watch.js`. The fresh worktree has 0.
  - **A.** Install from shared-src (`lib\ambient.js` arrives CRLF: true), then **-Check from the fresh worktree** → compared 45, **mismatches 0**.
    - DRIFT 1: `hooks\reply-slot.js`, a real content difference (main carries P's landed copy; the branch carries E's new one).
    - **ok by line endings alone: 4**, the four above.
  - **B.** The other way: install from the fresh worktree, then **-Check from shared-src** → compared 45, mismatches 0, DRIFT 1 (the same file), ok by line endings alone: 4.
  - **C.** Install from the worktree, edit seven installed files, then -Check, a sync, and -Check again:

    | installed file | edit | -Check | sync | after the sync |
    |---|---|---|---|---|
    | `hooks\reply-slot.js` | CRLF + one byte (`verdict`→`verdicT`) | DRIFT | synced | dst == src bytes, 1 `.bak` |
    | `hooks\sources-gate.js` | LF + one byte | DRIFT | synced | dst == src bytes, 1 `.bak` |
    | `lib\ambient.js` | a lone CR mid-line | DRIFT | synced | dst == src bytes, 1 `.bak` |
    | `lib\fresh-guard.js` | its last newline removed | DRIFT | synced | dst == src bytes, 1 `.bak` |
    | `agents\room-reader.md` | CRLF + one byte | DRIFT | synced | dst == src bytes, 1 `.bak` |
    | `lib\ready.js` | CRLF only | ok | ok | unchanged, 0 `.bak` |
    | `userprompt_pulse.py` | CRLF only | ok | ok | unchanged, 0 `.bak` |

    - -Check after the edits: mismatches 0. -Check after the sync: exit 0, DRIFT 0, mismatches 0.
- **The function alone** (`fn\`: `Get-EolBlindHash` cut from the head script and dot-sourced, run on files I wrote → `fn\pairs.out`):

  | pair | result |
  |---|---|
  | `.cmd` CRLF vs the same file LF | SAME (ok) |
  | `.cmd` CRLF vs one byte changed | DIFFER (DRIFT) |
  | `.sh` LF vs CRLF | SAME (ok) |
  | `.png` with CRLF bytes vs the same with them as LF | DIFFER (raw hash) |
  | unknown `.foo` CRLF vs LF | DIFFER (raw hash) |
  | no extension CRLF vs LF | DIFFER (raw hash) |
  | `.JS` (upper case) CRLF vs LF | SAME (`ToLower` works) |
  | `.js` with a BOM vs without | DIFFER |
  | `.js` with a byte above 0x7F, CRLF vs LF | SAME (the latin-1 round trip keeps the byte) |

- **Reply-slot items 1-2** (`items12.out`, 14 probes, all as expected):
  - **undoubled:** the same file passes, and `cd "C:\\x" && cat y.md` passes. Another file, an `echo`, an `ls`, and a deeper path all block.
  - **web search:** the exact query passes, and a URL the result returned passes (`www.` and a trailing slash ignored). Part of the query, a URL not returned, a URL prefix, a bare host, and a URL with no search in the turn all block.
  - **bulleted slot:** a list under a bare `Sources:` gives its items, with a markdown link read as its URL. A list with a prose line under it gives `items: []`, which is the existing would-block-empty.

## 2. BLOCKING

None.

## 3. NIT and FYI

- **N1 (NIT): `.cmd` and `.bat` are on the blind list.**
  - A `.cmd` or `.bat` installed with LF now reads ok and is never repaired by a sync.
  - inferred: cmd.exe can mis-find labels (`goto`, `call :x`) in an LF-only batch file. I did not show it: my `cmd //c a_lf.cmd` failed on the path, before any parsing.
  - The manifest installs no such file. checked: the `From`/`Src` lines in the head script → 46 `.js`, 1 `.py`, 1 agent `.md`.
  - Taking `.cmd` and `.bat` off the list costs nothing today, and keeps the old repair for the one class E's §4 names.
- **N2 (NIT): `.sh` is on the list too, and E's §4 says `.cmd`/`.bat` is "the one class where CR matters".** Bash on Linux refuses `\r`.
  - Git Bash here did not: `bash s_crlf.sh` printed `hello` and `x=1`.
  - The manifest has no `.sh` and the installer is Windows-only, so this is wording plus a list entry.
- **F1 (FYI):** the shared checkout's 5 CRLF working files go against its own `.gitattributes` (`eol=lf`). They are what made -Check read DRIFT before E's fix, and E's compare reads them as ok both ways (rows A and B).
- **F2 (FYI): sync no longer normalizes line endings.** An installed file keeps its endings until its content changes (row C, `lib\ready.js`). This is as E designed it; noted for whoever next compares an install by raw sha256 (as I did in the first L316 read): an install can now be "ok" and not byte-equal.
- **F3 (FYI):** the GATES.md :466 conflict with main is the lander's, as the order says. I did not touch it.

## 4. Corrections

- Mine: I expected a CRLF `.sh` to fail under bash, to show N2 live. Git Bash ran it, so N2 rests on bash on other systems, not on anything I ran here.
- Mine: my `.cmd` run never reached cmd.exe's parser, so N1's cmd.exe behaviour is labelled inferred.

BASE: C:\Consonance\lighthouse 1e9cbbcb1
