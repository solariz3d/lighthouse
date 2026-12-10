# L320 C: Media ▸ Replays, live (night item 3, piece 14)

stopped at: nothing. L319 C was handed back and I was idle; no merge, commit, push or AC run was open. This order is new work.

Order: [chair:MAIN] L320, 07:18Z; his 03:05, "there should be a way to access and save replays just like the native function within content manager".
Tier: prove it for Keep, rename and delete; check it for the rest. Branch `c-l320-replays` from p-l315-land `b1025d698`, worktree
`C:\consonance-scratch\c-l320\wt`. Builder commit `6cfaa17a3`, pushed to its own branch; builder main untouched.

## §1 The read first: how CM starts a replay's playback

Read in gro-ove/actools `e5e5c94` (the local checkout at `C:\consonance-scratch\o-d707\actools`).

- **Not a link, and not a race.ini written by the hub. CM is given the file path as its argument.**
  - `AcManager/Tools/ArgumentsHandler.cs:205-216` `ProcessArgument`: a non-`acmanager:` argument goes to `ProcessInputFile`.
  - `:259-274` `ProcessInputFile`: a file ending `.acreplay`, or any file directly in the replays folder, goes to `GameWrapper.StartReplayAsync(new Game.StartProperties(new Game.ReplayProperties { Filename = filename }))`.
- **CM itself then writes race.ini and starts AC.**
  - `AcTools/Processes/Game.cs:362-378`: the name is made relative to the replays folder. Outside the folder, CM uses the full path when CSP supports it, else it copies the file to a `.tmp` in the folder and removes it after.
  - `AcTools/Processes/Game.Properties.cs:759-790` `ReplayProperties.Set` writes:
    - `[REPLAY] ACTIVE=1`, `FILENAME=<name>`;
    - `[RACE] MODEL`, `TRACK`, `CONFIG_TRACK`;
    - `[WEATHER] NAME` and `[LIGHTING] SUN_ANGLE`, when known.
  - `AcManager.Tools/SemiGui/GameWrapper.cs:291-310` `PrepareReplay` also makes any "fake cars" a replay names.
- **The `replay` route at `ArgumentsHandler.Commands.cs:245-246` is for a REMOTE file.**
  - `ProcessReplay(url, compressed)` at `:500` downloads it with `LoadRemoteFile` (a zip or an .acreplay) to a temp file.
  - It then takes the same `ProcessInputFile` path, and deletes the download after.
- **So the hub's Play hands CM the file, as Go hands CM its link.** CM keeps its replay handling: the relative name, the fake cars, its pre- and post-replay commands, and its race.ini restore.

The other CM behaviour the page copies:

| CM's behaviour | CM source | The hub |
|---|---|---|
| **Delete goes to the Recycle Bin. It is NOT a hard delete.** CM asks first: "Are you sure you want to move {0} to the Recycle Bin?" | Asks: `AcManager.Tools/AcObjectsNew/AcCommonObject.cs:227-230`. Deletes: `AcManagersNew/FileAcManager.cs:102-103` `RecycleVisible`, which is `FileUtils.cs:76-79`: SHFileOperation with `FOF_ALLOWUNDO \| FOF_NOCONFIRMATION \| FOF_WANTNUKEWARNING` | Same flags, and asks first |
| **Keep replay** clears the category and saves, so the file moves out of `temp`. It is offered only for a replay in `temp` while AC's replay autosave is on. | `AcManager/Pages/Selected/SelectedReplayPage.xaml.cs:263-268`; `ReplayObject.cs:77-83` | Same move |
| **Rename** refuses a name with `[` or `]`. | `ReplayObject.cs:70-75` | Refuses them too |
| Renaming onto a taken place is refused. | `FileAcManager.cs:158`, `PlaceIsTaken` | Refuses it too |
| The list is every file in the folder except CM's own `__cm_tmp_*.tmp`. | `Managers/ReplaysManager.cs:37-39` | See §2 |

## §2 What was built

### Native: `src-tauri/src/replays.rs` (new)

**Commands** (all six are registered in `lib.rs`):

| command | what it does |
|---|---|
| `replays_list` | Lists every `.acreplay`, and every file with no ending, in `Documents\Assetto Corsa\replay` and one sub-folder down. The sub-folder is the category; `temp` is AC's autosaves. Newest first. |
| `replay_play` | Starts "Content Manager.exe" with the file as its one argument, not waited on. |
| `replay_keep` | An autosave in `temp` moves up into the replay folder. |
| `replay_rename` | Renames in its own folder, as `<name>.acreplay`. |
| `replay_delete` | Sends the file to the Recycle Bin (below). |
| `replay_show` | Opens Explorer with the file selected (`explorer.exe /select,"<path>"`). |

**Play's refusals.**
- With no CM found (`launch.rs` `cm_for`).
- While acs.exe runs (`launch.rs` `acs_running`, now `pub(crate)`).
- For a file with no ending in a sub-folder, because CM's `ProcessInputFile` takes one of those only from the folder itself.

**Rename's refusals** (`clean_name`):
- an empty name;
- over 120 characters;
- `< > : " / \ | ? *` and control characters;
- `[` and `]` (CM's rule);
- a name that starts or ends with a dot;
- CON, PRN, AUX, NUL, COM1-9 and LPT1-9;
- a name starting `__cm_tmp_`.

A typed ".acreplay" is not doubled. A change of case only is allowed, and renaming to its own name is a no-op.

**Delete.**
- It runs SHFileOperation FO_DELETE with CM's `RecycleVisible` flags. The call goes through Windows PowerShell 5.1 (`-EncodedCommand`; the path rides an environment variable, not the command line), so no crate is added.
- It is Ok only when the file is gone afterwards.
- If Windows' "cannot recycle, delete permanently?" warning is declined, the file stays and an error says so.

**Never replace** (`move_new`).
- Keep and rename make the new name as a hard link, which fails when the name is taken, then remove the old name.
- Where a hard link is refused (not NTFS), they fall back to a checked rename. Its window is stated in the code.
- A taken name gives "refused: a replay named X is already there; nothing was moved".

**The guard** (`spot`, world.rs's pattern).
- The replay folder and the path are canonicalised, which resolves links and `..`.
- The file must be a replay directly in the folder or in one sub-folder of it.
- Every refusal starts "refused:".
- The paths handed back and handed to Explorer, the shell and CM are the plain form, with no `\\?\` (`plain`).

**The process boundary** is the `Os` trait; the tests pass a mock.

### Native: `src-tauri/src/home.rs`

- `home_media`'s replay part is now `replays::list`, so the Media count and the page agree.
- That adds files with no ending: on D, 1 of 115 replay files has none, and its header int32 is 16, the replay version CM parses as v16.
- `base64` is now `pub(crate)`.

### The page: `app/home/media/replays.js` (new)

- `createReplaysController({ invoke })` is the controller, with no DOM. It runs one action at a time, and a refusal's words become its note.
- `T180HubReplays.mount(el, { invoke })` draws the page:
  - the autosaves first and apart, with Keep replay;
  - then "Your replays";
  - Rename as a field in the row (Enter saves, Escape cancels);
  - Delete asking "Move it to the Recycle Bin?" before it acts.

**Other app files**

| file | change |
|---|---|
| `index.html` | `#hub-replays`, plus a "Screenshots: next" line holding `#media-next` |
| `page.js` | mounts the page, re-reads it on each visit to Media, and the screenshots count |
| `home.css` | the page's layout, on tokens. It goes here because `home-windows.test.js` holds the hub's stylesheet list exactly. |
| `demo.js` | a placeholder replay folder in memory, plus `&replays=none` |
| `MAP.md`, `CHANGELOG.md` | updated |

**Outside the named files** (stated, as the order's ownership names only the page and the replay commands):

| file | change |
|---|---|
| `lib.rs` | the module, and six handler names |
| `launch.rs` | one word, `pub(crate)` on `acs_running` |
| `home.rs` | as above (the order allows "home_media's replay part") |
| `index.html` | the script line and the media section |

Not touched: world.rs, the world worker and A's FX files.

## §3 The checks

```
checked: cargo test --lib replays:: on the stubs → 2 passed, 17 FAILED (red first; the 2 were plain() and the opt-in bin row, which skips)
checked: cargo test --lib replays:: → 19 passed, 0 failed
checked: planted faults (scratch plant320.js) → applied 3 / caught 3 / NOT APPLIED 0, file restored byte-equal
           guard accepts any folder → caught by every_operation_refuses_a_path_outside_the_replay_folder_and_runs_nothing
           move_new a plain rename → caught by keep_refuses_when_a_kept_replay_has_that_name… and rename_refuses_a_name_that_is_taken…
           delete skips the "still there" check → caught by a_delete_that_leaves_the_file_or_fails_is_an_error…
checked: T180_RECYCLE_TEST=1 cargo test --lib the_real_delete → 1 passed in 1.34 s: a fixture file left its folder AND is in the Recycle
         Bin (Shell.Application Namespace(10) count of its unique name = 1). Run once by hand; it leaves that one fixture in the bin.
checked: cargo test --lib → 177 passed, 0 failed, 4 ignored (ignored at base too); no warnings
checked: node --test app/test/home-replays.test.js home-windows.test.js design-tokens.test.js → tests 37 / pass 37 / fail 0
checked: node --test app/test/home-drive-page.test.js home-controller.test.js home-settings-page.test.js → tests 41 / pass 41 / fail 0
checked: node C:/consonance-scratch/c-l320/shot/check.js (the real index.html, demo replays, headless, zz-headless-test) → 17/17 PASS
         (evidence check.txt): list and groups; Keep moves Autosave 1 up; "Lap [2]" refused; a taken name refused; Escape closes; a good
         rename made; Delete asks, Cancel keeps, Delete removes; Play says CM is starting; no CM said; empty folder; 900×600; no console error
checked: keyscan680 on the builder range b1025d698..HEAD → {"terms":9,"lines":949,"hits":{},"control":3}
checked: git ls-remote origin refs/heads/c-l320-replays → 6cfaa17a3
```

**Where the fixtures live.**
- The prove-it tests ran on fixture folders under the system temp folder (`t180tb-replays-<tag>-<pid>`), the builder's existing test pattern.
- His replay folder was only read: 3 counts and 2 four-byte headers, no names printed.
- Nothing in it was moved, renamed or deleted.
- No AC launch and no live Play.

**Corrections to myself**
- My first background build "completed (exit code 0)" but never ran: `cargo` is not on Git Bash's PATH there, and the exit code was `tail`'s. I found this from its output and reran with the full path.
- I wrote one nonsense assertion: a `clean_name` line expecting a name with ':' to pass. I replaced it before the first run with a real accepted name.

## §4 Evidence: `p-l320-replays-C_2026-12-10_evidence/`

Placeholder replays only (demo.js); track labels only.

| file | sha256 |
|---|---|
| `01_replays_1400x860.png` | b9645c5a23d88a7a… |
| `03_rename_open_1400x860.png` (after Keep, the rename field open) | 6e2cb513ff3a5798… |
| `04_delete_asks_1400x860.png` | 76189a17c31aa209… |
| `05_after_play_1400x860.png` | bb7796499898f921… |
| `06_empty_1400x860.png` | 59534b1936045009… |
| `07_replays_900x600.png` | e5bccea8675ceb3d… |
| `check.txt` | 787ea1fde3a35796… |
| `check.js` | e4f368f83ac1b0cf… |

`02_after_keep` was dropped because 03 shows the same state.

## §5 Open, and what I left out

**Him: the live Play is his** (the order: no AC tonight). Media ▸ Replays:
- Play on any replay: CM should open and AC play it.
- Keep replay on a `temp` one: it should move to Your replays.
- Delete one: it should be in the Recycle Bin.

**Decisions of mine**, each a one-line change if he wants otherwise:
- Rename always gives `.acreplay`. CM adds it only with its "add extension" setting, though that setting is on by default.
- Keep refuses a name already kept, as CM does. Rename the autosave first.
- Play is refused for a file with no ending inside a sub-folder; none is on D.

**Left out**

| item | why |
|---|---|
| Each replay's car, track and weather from its header | CM shows them (`ReplayDetails.cs`); narrowest reading of the order |
| Ratings | Not in the order |
| Category change | Not in the order |
| Drive (the same car and track) | Not in the order |
| Share | Not in the order |
| Screenshots | Still "next" |

**AC's `cr` replay.** With AC's own replay autosave OFF, CM counts the root file `cr` as the autosave (`ReplayObject.cs:67-68`). The hub does not read that AC setting, so a `cr` shows under Your replays, where Rename keeps it. On D the autosave is on: `temp` exists, and no `cr`.

**P: lands `c-l320-replays`.** Likely merge points, beside A's FX landing:
- `page.js`;
- the tail of `home.css`;
- `index.html`'s script lines;
- `demo.js`;
- `lib.rs`'s handler list.

**Falsifier**: wrong if, in the installed hub, Keep, Rename or Delete changes any file outside `Documents\Assetto Corsa\replay`, overwrites a replay, or deletes one so that it is not in the Recycle Bin; or Play on a listed replay does not bring up that replay in AC through Content Manager.

BASE: C:\Users\nname\Downloads\t180-fresh b1025d698
SOURCES: git ls-remote origin refs/heads/c-l320-replays → 6cfaa17a3; actools e5e5c94 ArgumentsHandler.cs:205-274, ArgumentsHandler.Commands.cs:245-246 and :500, Game.cs:362-378, Game.Properties.cs:759-790, FileAcManager.cs:102-103, FileUtils.cs:76-79, SelectedReplayPage.xaml.cs:263-268, ReplayObject.cs; C:/consonance-scratch/c-l320/shot/out/check.txt
NEXT: librarian read §1 and §5 when the L320 hand-backs are in; P lands c-l320-replays after A's FX; he tries Play, Keep and Delete in the installed hub
