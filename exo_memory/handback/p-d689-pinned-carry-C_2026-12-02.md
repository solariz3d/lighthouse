# D689: pinned carry across compaction, built, landed and live (pane C, 2026-12-02)

TIER: prove it (a hook) — seen at once: no; cheap to undo: yes

**The hook is live on D.** `sessionstart-pinned.js` was landed on room main at `f1a4b9072` and installed with `install.ps1 -Only sessionstart-pinned.js`.
settings.json was backed up first. The installed file's sha256 equals the committed one. The hook was then run against the real room.
After a compaction or at a resume, the librarian now gets `exo_memory/pinned/librarian.md` back word for word.

**No existing SessionStart hook's injection changes.** It is a new hook beside them. settings.json changed only by one appended entry;
the four SessionStart hooks before it are untouched (`settings_diff.txt`).

- BASE: `C:/Users/nname/Desktop/lighthouse` 08a87e11 (the packet, `exo_memory/loop/packet_room_pinned_carry_2026-12-02.md`)
- Branch `d689-pinned-carry-c` = main = `f1a4b9072ec7bcd03531292c2721a5ba70fc41f1` (`git ls-remote`, after the push)
- Evidence: `p-d689-pinned-carry-C_2026-12-02_evidence/`

## 1. What was built

- **`consonance/hooks/sessionstart-pinned.js`**, a SessionStart hook that serves sources `compact` and `resume`.
  - It injects:
    ```
    [pinned] exo_memory/pinned/<seat>.md, this seat's own carry, word for word (<n> bytes):
    <the file's bytes, unchanged>
    ```
  - **Over 2,000 bytes:** it injects the first 2,000 bytes, backing off so it never splits a UTF-8 character, then this line:
    `[pinned] cut: the file is <n> bytes and the cap is 2000; the first <m> are above. Open exo_memory/pinned/<seat>.md for the rest.`
  - **It fails open.** A missing file, an empty one or an unreadable one, a payload that is not JSON, or any error injects nothing. It exits 0
    and a 6 s watchdog ends it. The ledger `<data>/sessionstart-pinned.jsonl` records the outcome and sizes, never the content.
  - **The seat is found the way the two hooks beside it find it.**
    - It is the pane's own folder name when that folder sits directly under the instances folder (`~/.consonance.json` `instances_dir`, the
      D273 block, as sessionstart-body.js's `isFreshCwd`). So: librarian, main, third-place, sibling-<id>.
    - The room is `room_path` two levels up (sessionstart-body.js's `roomRepo`).
    - Any other cwd is no seat: the repo, `exo_memory/librarian`, a worktree.
    - Fresh panes and overseer runs are skipped (as the body line skips them). A dreaming instance gets nothing (the dream gate).
- **`exo_memory/pinned/librarian.md`**, seeded at 1,185 bytes with:
  - the letter's falsifier line, verbatim (`librarian/TO_THE_NEXT_ONE_go_to_the_source.md:66`);
  - the tier rule in one line (the packet's `:16-17` and "Ruled 11:0x");
  - the pointer to today's note, `exo_memory/librarian/2026-12-02.md`.

  It says it was seeded by pane C at D689 and is the librarian's from here on. Other seats have no file.
- **Wiring:**
  - `install.ps1`: a `$files` row and a `$register` row (SessionStart, no matcher);
  - `dream-gate.test.js`: an ENTRY row;
  - `dirs.test.js`: the hook added to its D273 list (the block is the same text);
  - `MAP.md`: a where-to-look row.
- **`gen-consumer.js`:** `exo_memory/pinned/` is withheld, per-seat as `map/` and `librarian/` are. The generator refused the build with the
  folder in neither column ("1 exo_memory/ entr(ies) are in neither column"). Withholding changes nothing that ships.
- **`consonance/tools/sessionstart-pinned.mutants.js`**: 21 mutants in tier-gate.mutants.js's frame.

## 2. Checks

- **Red first** (`red_stub.tap`): the 10 rows against an empty stub, **8 fail, 2 pass**. The 2 that pass expect nothing to be injected, which
  an empty stub also does: a payload that is not JSON, and the skipped seats.
- **Green** (`green.tap`): **10 of 10.**
  - One red was mine in the hook. On Windows a folder in the file's place opens and reports size 0, so it was recorded as an empty file, not
    an error. Nothing was injected either way. Fixed in the hook with an `isFile()` check; the test was not changed.
- **The rows the packet named**, each red first:
  - after a simulated compact start, the file's exact bytes (CRLF, a non-ASCII dash, no final newline) are in the injected context;
  - a file over the cap is cut with the line, which gives the size and names the file, and never splits a character;
  - a missing file injects nothing;
  - an unreadable file does not block.
- **Mutants:**
  - First run (`mutants689.txt`): applied 21 / caught 20. The survivor (13) recorded a file of exactly 2,000 bytes as cut in the ledger.
  - That row now also reads the ledger (`mutants689_final.txt`): **applied 21 / caught 21 / NOT APPLIED 0.**
- **On the merged tip `f1a4b9072`**, under heavy-run, **201 of 201 pass** (`landing_rows.tap`). The run covered:
  - sessionstart-pinned (10), sessionstart-body, sessionstart-state, wake-gate, dream-gate and dirs;
  - install-manifest, install-only and gen-consumer.

## 3. Landing

- origin/main brought three librarian commits (two overlay packets, and the tier-gate packet's under-tiering half). None touches `consonance/`
  or `dev/`. The merge was clean.
- Scans (`push_main_gates.txt`, `keyscan.txt`):
  - `privacyScan` → `{ ok: true, found: [] }`;
  - push-gate → allow (its row at 17:46:25.940Z, `push_gate_row.jsonl`);
  - the reference key's 9 terms over `08a87e117..HEAD`: 0 hits, control 3.
- Pushed as a fast-forward of main. Read back: main = `d689-pinned-carry-c` = `f1a4b9072ec7…`.
- The room checkout was fast-forwarded to it. 9 files came in, none overlapping its 33 dirty files, which belong to others and were left
  as they were. The live hook reads the pinned files from this checkout.

## 4. Install and read-back

- **Before** (`install_check_before.txt`, `-Check`, read-only): `ABSENT sessionstart-pinned.js never installed`, so the install replaces
  no hook file.
- **Backup first:** settings.json was copied to `C:\consonance-scratch\c-d689\backup\settings.json.before-d689`. Its sha256 is
  `08e26b0d…949953da55`, the same as the live file it copied (`settings_backup_sha256.txt`).
- **To roll back:** copy the backup over `~/.claude/settings.json` and delete `~/.claude/shell/sessionstart-pinned.js`.
- **The install** (`install_only.txt`): "-Only: 1 of 42 manifest entr(ies), 1 of 30 registration entr(ies). EVERYTHING ELSE IS
  UNTOUCHED" and "installed sessionstart-pinned.js", exit 0.
- **Read back:**
  - The installed file's sha256 is `2ec8a94d72c41a1c975b1f58d1f70e1c80100f4bb1eda4ac12ae732c6277bc11`, the same as
    `git show f1a4b9072:consonance/hooks/sessionstart-pinned.js`.
  - settings.json has **1 difference**: `hooks.SessionStart[0].hooks[4]` was added, the node command on
    `~\.claude\shell\sessionstart-pinned.js`, timeout 10. The settings.json after the install has sha256 `b7af3438…914d53ee`.
- **Live** (`live_check.txt`, by `livecheck.js`): the installed hook, the real `~/.consonance.json` and the room checkout, with the
  ledger sent to scratch so the real one holds no test rows.

  | seat | source | exit | ms | result |
  |---|---|---|---|---|
  | librarian | compact | 0 | 55 | the 1,185-byte file in the context byte for byte |
  | librarian | resume | 0 | 51 | the same |
  | librarian | startup | 0 | 49 | nothing |
  | this seat (no file) | compact | 0 | 49 | nothing (ledger `none`, `ENOENT`) |

  Two of my earlier live runs emitted nothing because my shell quoting broke the payload's backslashes. The hook failed open on them, as it
  should, and the script above replaced the shell lines.

## 5. Seen, for the chair or the librarian to rule; not changed

- **"Written by that seat only" is a rule, not a gate.** Nothing stops another seat writing a pinned file. A write gate is a small
  follow-up if it is wanted.
- **The Third Place is served if it ever writes `pinned/third-place.md`.** The body line skips its cwd because it is the build's state;
  a pinned file is the seat's own words, so I did not skip it. It has no file, so today it gets nothing.
- **A startup and a `/clear` are not served.** At a startup the intake carries it; the packet named compaction and resume only.
- **The file is read from the room checkout's working tree.** An edit takes effect at the next compaction, committed or not. The other
  machine sees a seat's file only once it is pushed and pulled.
- The audit still shows `dispatch-gate.js` and `carrier-drift-watch.js` HELD on D (K3) and `sessionstart-ambient.js` DRIFT, as at D688.

NEXT: librarian gives him the all-clear when it has read this hand-back, unless §5 needs a ruling first.
