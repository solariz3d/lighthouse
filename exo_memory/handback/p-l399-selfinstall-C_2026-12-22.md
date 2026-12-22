VERDICT: GREEN
READ FIRST opened: his words in the packet; `exo_memory/research/authority_between_agents_2026-12-22.md` down to "What it means here". The leads and the lap's map only after my own read was committed (4d4fcd314).
BRIEF: wrong: "OWED or NEW when the file is only behind or missing" (under Checked, on `consonance/tools/landed-live.js`). OWED means the bytes are any object in the repository that is not HEAD's, so it also covers a file newer than this checkout, one from another branch, and a hand edit that was ever committed anywhere. Installing on OWED alone would overwrite those.

# A hook that landed installs itself at the next launch (C, L399)

Evidence is in `C:/consonance-scratch/c-l399-evidence/` (E below). Every run used made-up homes, with one slip, under "My corrections".

## What it does now
- **`launch.ps1` starts the hook check right after the pull** and reads its answer once the app has started. The app never waits for it. New hooks are normally in before the first seat reads its hooks; `install.ps1` itself says a hook registered later may not fire in that session.
- **`launch-selfinstall.js` (new) decides per file.** It installs when the live bytes are an earlier version in HEAD's own history, or the file is declared and has never been here. Everything else is left, with a reason in the dialog.
- **Only committed bytes:** it writes HEAD's files to a temporary folder and runs that copy of `install.ps1 -Only`. `install.ps1` is not changed by me.
- **Registrations follow the same rule.** One that changed or arrived on main since the last launch goes in. One a person changed stays, and is named.
- **If registering a hook changes anything else in settings.json,** settings.json is put back whole and that is reported.
- **Two new files on each machine,** in `<home>\AppData\Local\consonance\`: `hook-installs.jsonl` (one row per run that tried something: each file, what it was, what it is, its .bak) and `hook-state.json` (what the machine held at its last launch, which is how a later removal is known to be a person's).
- **Nothing is installed at all** when the checkout is not on main, when settings.json does not parse, or on a machine where no hook of ours runs yet. `launch.ps1` ships in the public copy, so without that last one a stranger's first launch would have registered every hook.

## The must-do list
Tests: `consonance/tools/launch-selfinstall.test.js`, 45 rows, real `install.ps1`, real git history, made-up homes. The launcher's half is in `launch-hookcheck.test.js`.

| # | Rule | Rows that hold it |
|---|---|---|
| 1 | Behind or missing goes in, no dialog | prints nothing; HEAD's bytes; registered with its matcher and timeout; the next launch does nothing |
| 2 | A hand edit is never overwritten, still reported | edited, emptied, overwritten, from another branch, put back, removed, each its own row |
| 3 | Held or excluded is left alone | both, with the library only they use |
| 4 | .bak for each file, one for settings.json | old bytes compared; settings.json untouched when files are only behind |
| 5 | A failure never blocks, and is said | failing installer, hanging installer, hanging git; launcher: a check that hangs is stopped at its bound and the dialog says so |
| 6 | A ledger row | machine, commit, was and now checked against git |
| 7 | Committed bytes only | uncommitted hook, and uncommitted installer |

- checked: red first. The first 25 rows on the base commit's tools → 22 red, 3 green (`E/red-on-base.txt`). The 3 (held, excluded, settings untouched) pass there because the base never writes; mutants hold them.
- checked: `node --test consonance/tools/launch-selfinstall.test.js` → 45 pass, 0 fail, about 12 s (`E/run6.txt`).
- checked: the same file with P's `install.ps1` from `p-l399-lock`, and the accents row made strict → 45 pass, 0 fail (`E/fin-on-P-installer.txt`). So accented text goes through whole once both branches are in.
- checked: mutants, `node E/mutants.js <worktree>` under the heavy-run lock → applied 44 / caught 44 / NOT APPLIED 0, control 45/0 (`E/mutants3.txt`). One of the 44 had only broken the syntax; written properly and run again alone, it is caught by its own row (`E/mutants3b.txt`). All 44 now parse.
- checked: every other test file that names a changed file → `launch-hookcheck` 10/0, `landed-live` 19/0, `install-manifest` 6/0, `portable-paths` 43/0, `launch.park` 16/0, `launch.fuse` 10/0, `install-holds` 9/0, `universe-print` 1/0, `gen-consumer` rows matching "launch" 2/0. Park, universe-print and the gen-consumer rows ran before my last two code commits, which changed neither `launch.ps1` nor `install.ps1`.
- checked: `landed-live.mutants.js` not run (check it: its anchors) → 12 of 12 still found once.

## At full size
`bash E/realhome.sh <machine> <old commit>`: a made-up home as the real installer of an older main left it, then a launch on the whole manifest and history. Run at 9a083b31f, the last code commit.
- **"L" from 12-20:** 6 files in, `reread-guard.js` registered, printed nothing. Second launch: nothing to do.
- **"D" from 12-10:** 19 files in, 4 hooks registered, `dispatch-gate.js` and `carrier-drift-watch.js` left on hold. One line stayed in the dialog: `userprompt-submit.js` is declared and not registered. That made-up home runs the Python pulse, and only one of the two may run, so it is a person's to settle. The real D already runs the Node one (`install.ps1`, "PER MACHINE SINCE L361").
- **Time from the start of the check:** one file behind, in by 1.4 s; one behind and one new hook, both in by 2.0 s. A launch with nothing owed takes 2.5 s in all, beside the app (`node E/phase.js` → `E/phase.txt`; under load earlier, 2.4 and 3.3 s).

## What the leads file changed in my plan
One thing: a hook and the library it requires go in together or not at all. The rest of it I already had, or went another way: it suggests taking landed-live's OWED and NEW, which is the trap in the BRIEF line.

## Helpers
- One critic on the other model (`swarm-worker`, fable), two rounds, `E/critic/REPORT.md`. No other helper.
- **Found by the critic only, and held up when I opened the evidence:** a hook somebody took out came back; settings.json garbled where it is not plain ASCII; a registration pointed at another copy was pointed back; a refused registration was never tried again; a changed matcher never arrived; a moved source stuck; an emptied hook was refilled (my own error, made while fixing round one); a damaged record read as empty; a person's timeout lost. All are fixed, each with a row. In round one 13 of 38 rows were red on the version it read (`E/red-round1.txt`), in round two 5 of 45 (`E/red-round2.txt`).
- **Not taken:** `room-reader.md` goes in without the default-effort setting a hand install adds. That is a usage setting, and those move at his word only.
- Round two's fixes were checked by my own tests and mutants. No critic has read them.

## My corrections
- **I read his live `~/.claude` once.** I ran the plan half of the tool with no made-up home, output thrown away. checked: it wrote nothing → no `hook-*` file in his `AppData\Local\consonance`, and no write call in that half.
- **Two mutant runs were started without the heavy-run lock.** The first ran to its end. I stopped the second when I read the rule, and ran the last one under the lock.
- I wrote one stray object into the shared repository's store with `git hash-object -w`, for a timing. Nothing refers to it.

## Open
- **What was taken out of a machine before its first launch with this cannot be known,** and comes back once. See "For the landing".
- **A main change that moves a hook to another event, or takes its matcher away, is named at every launch and not applied:** `install.ps1` never takes a registration off. A changed `Timeout` alone is not noticed by any check.
- **A commit on local main that is not pushed counts as landed.**
- **Not checked:** a real launch. No app was started; the two launcher functions were run lifted out of `launch.ps1`, and their order in the file is pinned. inferred: on a real launch the install is done before the first seat, because the fuse and the app's own start come after it. The first real launch's ledger time against the first seat's start would show it.
- inferred: if something else writes settings.json in the seconds an install runs and that install is then refused, its write is lost when the file is put back.

## For the landing
Land together with `p-l399-lock`. Then, on L, from `C:/Consonance/lighthouse` on main:
1. **See it first, writes nothing:** `node consonance/tools/launch-selfinstall.js`
2. **Run it, exactly what a launch runs:** `node consonance/tools/launch-hookcheck.js`. No output means all is level.
3. **What it will change on L:** whatever step 1 lists. inferred: this lap's own files, `leads-lock.js` with its registration among them, and one settings.json .bak. It also starts the two files in `AppData\Local\consonance\`.
4. **To put a file back:** the last row of `hook-installs.jsonl` names each .bak. Copy it over the file, and copy `settings_bak` over settings.json. It then stays back: the next launches leave it and name it, until `install.ps1 -Only <file>` is run by hand. A hook that was new: delete the file and its entry.
5. **To switch the whole thing off:** revert the merge. The launch warns only, as before.

**On D:** its first launch pulls this while the old `launch.ps1` is already running, so that once the install happens after the app has opened, and a newly registered hook may miss those seats. From the second launch on it comes first. If somebody took a hook out of D on purpose, it needs a `HoldOn = @('D')` row in `install.ps1` before that launch, or it comes back.

## Pins for Harmonia
- Neither `launch.fuse.test.js` nor `launch.park.test.js` is made red by this. `launch.fuse.test.js:139` ("the hung update was killed") failed once while my mutants loaded the machine. Alone it passes on my tree and on the base (`E/fin-fuse.txt`, `E/fuse-base.txt`). It depends on load.
- One row of `launch-hookcheck.test.js` changed: "NEVER BLOCKS" now names a made-up home, because the tool installs into the home it is given. What it asserts is the same.

## MAP.md lines for Harmonia
- Add: `consonance/tools/launch-selfinstall.js` and `launch-selfinstall.test.js`: what a launch may install by itself, and the install. Run alone it only says. A Node tool, not part of the app.
- Change, at the `launch-hookcheck.js` entry: it no longer writes nothing. `Start-HookCheck` starts it after the pull, `Invoke-HookCheck` shows what is left once the app has started; it installs through `launch-selfinstall.js` first.

## Noticed outside my piece
- `handoff-check.js` runs `install.ps1 -Check` at the same moment as the new install, so the librarian's line can name hooks as owed that went in seconds later.
- `landed-live.js` suggests an install command for every OWED file, also for one that is newer than the checkout.

Left on disk: the worktree, and `C:/consonance-scratch/c-l399-evidence/` with its made-up homes and a sparse clone. Nothing is left running.

BASE: C:/consonance-scratch/c-l399-selfinstall d030d925f630fc90012f32470b8b3355034fc89d
NEXT: Harmonia lands c-l399-selfinstall with p-l399-lock when both are green
