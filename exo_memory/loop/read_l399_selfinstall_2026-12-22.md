# C's own read, selfinstall (L399), written before the leads file and the map were opened

From the files at d030d925f only. No helper was used for it.

## What is there
- `launch.ps1:757` pulls, `:799-804` and `:904-922` start the app, and `Invoke-HookCheck` runs only after that, bounded at 120 s.
- `install.ps1` copies from the **working tree** (`$repo` is the script's own grandparent, :74, :637), so run from the checkout it installs uncommitted edits.
- `install.ps1`'s own closing text says a newly registered hook "may not fire until /hooks is opened once or the session restarts" (:1399).
- `landed-live.js` OWED means "the bytes are some object in this repository and not HEAD's" (:173, :203). That is wider than "behind".
- `-Check` prints DRIFT and ABSENT for a file that is excluded and runs nowhere, so a landed change to one puts up the dialog on every launch.
- Git cost, measured here: all 53 manifest files at HEAD in one `cat-file --batch`, 0.27 s; the full history of all of them, 0.78 s.

## What I would do
1. **A planner in a new file,** `consonance/tools/launch-selfinstall.js`. It reads the manifest from HEAD, not from the working tree, and gives each file one verdict: same, install, or leave with a reason.
2. **"Behind" means the live bytes are an earlier version of that path in HEAD's own history.** Any other difference is left alone and reported.
3. **Install from an export of HEAD** (a temp folder with only committed bytes) by running that export's own `install.ps1 -Only`. No change to install.ps1, and only committed bytes can reach the machine.
4. **A file that is only behind is synced with `-NoRegister`,** so settings.json is written only when a new hook arrives.
5. **Start the check right after the pull, wait for it after the app starts.** The app is never held, and the install is normally done before the first seat reads its hooks. Started after the app, as today, a new hook would miss the seats of that launch.
6. Read the live bytes back after the install, write one ledger row, then run today's two checks for what is left.

## What could break
- **An OWED file can be newer than this checkout** (the pull was refused, or it was installed from a branch). Installing HEAD would downgrade it. Rule 2 covers it.
- **A hand edit whose bytes happen to be in the object store** (committed on another branch) reads OWED, not LOCAL EDIT. Rule 2 covers it.
- **Someone puts the .bak back** because the new hook broke. Its bytes are an old version, so the next launch would install the broken one again. It needs a record of what was there: the newest .bak, and the ledger.
- **A file somebody removed** looks the same as one never installed. Same record.
- **A machine where nothing was ever installed.** launch.ps1 ships in the public copy, so a stranger's first launch would register every hook in their settings unasked. A first install must stay a person's act.
- **A checkout that is not on main:** committed is not landed. Check only.
- **Agent definitions** drift and raise the same dialog. Their registering step also sets an effort default, so bytes only.
- **stop.js is Excluded and ruled live on D and L.** Left alone as "excluded", each landing of it would put up the dialog on both machines.
- **Killed at the bound part way through a copy:** torn bytes would then read as a hand edit for good.
