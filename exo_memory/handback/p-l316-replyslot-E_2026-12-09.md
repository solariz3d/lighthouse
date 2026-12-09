# L316 (E): the reply-slot Stop hook's false blocks, 2026-12-09

Order: the chair's L316 (sent 2026-12-09T10:06:24Z). Tier: prove it (a gate). Base: `C:\Consonance\lighthouse` bb55c8998.
Seat: pane E, on L.

## 1. Branch and head

- Branch **`e-l316-replyslot`**, head **`a7f6e9f18`**, pushed under its own name.
  checked: `git ls-remote origin e-l316-replyslot` → `a7f6e9f18726a60999561d293350d7ba3ab6bce1`.
- Worktree: `C:\consonance-scratch\e-l316\wt`. Not installed; the landing pane installs after O's read.
- Files (`git show --stat a7f6e9f18`):
  - `consonance/hooks/reply-slot.js` +107: `splitTop`, `cdTarget`, `cdRelativeMatch`, `subcommandMatch`, `slotMatch`; one changed line in `verdict`.
  - `consonance/hooks/sources-gate.js` +7/−2: `parseSources` keeps a closing quote; `leadingWord` exported.
  - `consonance/hooks/reply-slot.test.js` +114: nine L316 tests.
  - `consonance/tools/reply-slot.mutants.js` +27: 26 L316 rows.
  - `consonance/tools/reply-slot-replay.js`: `--hooks <dir>`, so a fix replays from its worktree before install. It writes the user folder as `<home>`.
  - `consonance/GATES.md` §2: one paragraph, "What counts as opened or ran".
- Name scan, IP scan and key scan on the added lines all read 0.

## 2. The causes, confirmed before the fix

Each case was rebuilt from the librarian's transcript by replySha: its Sources slot, and the calls in its turn. Scratch scripts: `C:\consonance-scratch\e-l316\inspect.js` and `full.js`.

| ledger time | librarian's class | cause found |
|---|---|---|
| 08:53, 09:48 | 1 | Full C:\ path cited; the file was named relatively after `cd` in the same command. The gate's tails rule needs two path components, and the command had one. |
| 07:49 | (not in the note) | **The same as class 1.** `cd …/research && f=livery_pipeline_2026-12-09.md && cat > $f`, cited by full path. |
| 09:00 | 2 | **Not the chain.** The item `git ls-tree … app/themes/tex/ \| head -8` was cut by `openingOf` to `… tex/`. `norm` takes the trailing `/` off the run segment but not off that cut opening, so they never compare equal. checked: `G.itemMatches` on the same shape without the slash → `bash`. |
| 09:22 | 2 and 3 | The parser dropped the closing `'`. And the item is an `ls … \| grep` pipeline, while the gate's strict rule treats an `ls` segment as opening nothing. |
| 09:18 | 3 | The parser dropped the closing `"`. The second item is the whole two-curl command, which the strict grammar never matches as a whole. |
| 06:44, 07:06, 07:16, 07:33, 07:42 | 4 | Shortened, hand-expanded or loop-variable citations. |

**Class 3 is the parser.**
- `sources-gate.js` `parseSources` ran `replace(/^["'*_]+|["'*_]+$/g, '')` on every item, backticked ones too. So a command ending in a quote lost it.
  checked: `G.parseSources` on the 09:22 line → `"ls exo_memory/handback/ | grep -i 'l315"`.
- Now a backticked item loses only emphasis outside the backticks, plus a quote pair that wraps the whole item. Unquoted items are unchanged.
- This is the one change the ring SOURCES gate also sees. Its effect there is that an item keeps a quote it really ends with. `sources-gate.test.js` is still 72/72.

## 3. The fix

Classes 1 and 2 are **the reply slot's own**: `slotMatch`, tried only after `G.itemMatches` fails. The rings' strict grammar is unchanged.

- **Class 1** (`cdRelativeMatch`):
  - The item must be a full path.
  - The `cd`/`Set-Location`/`pushd` sub-commands in the same command set the base. A relative `cd` resolves against the base; `cd -`, `~`, a variable or `popd` make the base unknown.
  - The relative name must stand as its own word (`old/x.log` and `x.log.bak` are other files) in a segment that opens something (the gate's `NON_OPENING`).
- **Class 2** (`subcommandMatch`):
  - The item must equal one whole sub-command, or a run of whole consecutive ones, after `norm`.
  - At least one of them must do something. An item that only prints (`echo`, `printf`, `true`, `:`) or only changes directory is no source.
  - A listing (`ls`) cited as a command counts: the item says the listing ran, and it did. A bare path backed only by an `ls` still blocks; the existing D288 F1 row still holds.
- **`splitTop`** cuts at `;` `&&` `||` and line ends. It never cuts inside quotes, at an escaped `\;`, or in a comment. It drops a heredoc body up to its terminator, joins a `\`-continued line, and treats a `<<<` here-string as having no body.

## 4. Red, then green

- **Red**, at bb55c8998 plus the new tests: 47 tests, pass 40, **fail 7**. Run: `node --test consonance/hooks/reply-slot.test.js` → `C:\consonance-scratch\e-l316\red.out`.
  - The failing rows: class 1, class 1 edges, class 2, both class 2 edges rows, class 3, and class 3 end to end. Class 4 was green, as it should be.
- **Green**, after the fix: 47/47 (`green1.out`). At the head: `reply-slot.test.js` plus `sources-gate.test.js` together → **121 tests, pass 121, fail 0** (`final.out`).
- Corrections, mine:
  - One class 2 edge row was red at base for a reason that is not L316: strict already accepts `cd /c/repo` cited alone. I moved that assertion to the new-matcher-only test (§6).
  - The `L316 SHAPES` and `L316 SPLIT` tests were added after the fix. They were written to catch the mutants and were not seen red at base.
  - Three `find … \;` rows were written with a single `\` in JS, which is just `;`. So they tested no backslash at all, and mutant 74 survived. They now read `\\;` and the mutant is caught.

## 5. Mutants

`node consonance/tools/reply-slot.mutants.js` (it takes its own heavy-run lock). Output: `C:\consonance-scratch\e-l316\mutants.out`.

- control: pass 49, fail 0.
- **applied 85 / caught 82 / NOT APPLIED 0**, with 3 survivors:
  - 68, a redirection read as the directory: the tests only had `2>/dev/null` after the directory;
  - 74, an escaped `\;` cuts: the JS backslash slip above;
  - 78, `||` does not cut: strict already matched that row, so it needed the new matcher alone.
- I added one row for each survivor and re-ran just those three with `--only 68`, `--only 74` and `--only 78` → **caught 3 / 3** (`mutants-rerun.out`).
- So **85 applied / 85 caught / 0 NOT APPLIED**, counting the three re-runs. Not one full run.

## 6. Replay over today's log

```
node consonance/tools/reply-slot-replay.js --hooks <dir> --from 2026-12-09T00:00:00Z --to 2026-12-09T12:00:00Z --out <scratch>
```

- It ran under `heavy-run.hold` twice: `--hooks` the base copies (byte-equal to the installed hooks; sha256 `b3fcd48a…` and `9d63d2df…`), then the worktree.
- The worktree's hooks match the head: `reply-slot.js` sha256 `f0c19408…` and `sources-gate.js` sha256 `3d5b5aa4…`.
- Output is in `C:\consonance-scratch\e-l316\replay-{before,after}.{md,json}`. It stays in scratch because it quotes reply text.

| | stop points | evaluated | pass | would-block |
|---|---|---|---|---|
| before (installed logic) | 62 | 57 | 40 | 17 |
| after (a7f6e9f18) | 62 | 57 | 47 | 10 |

**The 11 ledger rows: 6 now pass, 5 still block.**

| class | rows | now |
|---|---|---|
| 1 | 08:53, 09:48 (and 07:49, same cause) | 3 pass |
| 2 | 09:00, 09:22 | 2 pass |
| 3 | 09:18, 09:22 | 2 pass (09:22 counted once overall) |
| 4 | 06:44, 07:06, 07:16, 07:33, 07:42 | **5 of 5 still block** |

- The librarian expected 1–3. The number is 6 because 07:49, which is not in the note's classes, is class 1 by its cause.
- The other 6 replay would-blocks are not in the 11. Each is the re-sent reply after a block; the live hook logged those as `skip-active`, its loop guard.
  - 5 of the 6 still block.
  - One (09:00:41) now passes. It cites a run of whole sub-commands (`git ls-tree …; cd … && git log -1 …`) that ran exactly in that turn.
- **No reply blocks after that passed before**: 0 replies.

## 7. Pre-existing, not changed (for O's read and the room)

- The sources gate's **strict** matcher already accepts five pieces that are not whole sub-commands. It cuts at every `;` and line end, quoted or not, and treats `cd` as opening:
  - a cut inside quotes (`b()'` from `node -e 'a(); b()'`);
  - a heredoc body line;
  - a `;` inside a comment;
  - `grep -l y {}` from `find … -exec … \;`;
  - `cd /c/repo` cited alone.
  checked: `G.itemMatches` on each → `bash`. This affects rings and the reply slot alike. L316 adds none of its own: the test "the new matcher alone" pins that.
- The 09:00 cause is the `openingOf`/`norm` trailing-slash mismatch, and it still stands for rings. The reply slot now passes that shape through `subcommandMatch`.

## 8. NITs (hand-back only, by the convergence rule)

- `(cd x && …); cat f`: a `cd` inside a subshell still sets the base after the `)`.
- A PowerShell `"C:\x\"` reads `\"` as an escape and stays open, so it fails closed.
- `grep "don't" f` style quotes inside quotes are fine. An unbalanced apostrophe in a heredoc terminator line fails closed.
- The wrapped-pair rule strips `'a' b 'c'` to `a' b 'c`, as before the fix.
- `reply-slot-replay.js` still defaults `--to` to 2026-10-03.

BASE: C:\Consonance\lighthouse bb55c8998
