# C's own read, before the leads (L401 opening, base 6f6b5edc9)

## Opening: what is there
- `launch.ps1:801-836` compares the exe's time with the newest file under `src-tauri/src`, `ui`, `brief` and three single files. Any newer file sends the click to the build.
- `:868-885`: cargo exits 0 with nothing to compile (only `MAP.md` changed), the exe keeps its old time, and the "THE EXE DID NOT CHANGE" branch refuses and exits 1. Every later click does the same, until a real source file changes. A file with a time in the future does it too.
- `:833` and `:940` start the exe under `SilentlyContinue`. A start Windows refuses is thrown away: no app, no words. A program that starts and dies at once is not looked at either.
- `:843-857` (app open, sources newer): it says so. Fine, though "running the OLD build" is untrue when only a map file changed.
- `restore-main.ps1:138` guesses `src-tauri\target`. With `CARGO_TARGET_DIR` set that file is missing or old. `:149-153` prints "Launching" and "the kept fork restores" before it starts anything, also when `:69` kept nothing.
- `rebuild-on-close.ps1:74-93` never reads cargo's exit code, only lines starting `error`. No cargo at all gives "build ok" and "DONE", exit 0. An unchanged exe gives a WARNING and then "DONE", exit 0.

## Opening: what I would do
- Not a longer skip list: a list goes stale, and a file wrongly on it opens an old build in silence. Ask cargo: `--message-format=json-render-diagnostics` names the executable it holds as current. Same path as ours means it is current, so open it. Another path, or no answer, keeps the refusal and its sentence.
- One function starts the app: it catches the refusal and quotes Windows, and says so when the program ends at once with a failure code. Both start places use it.
- Tests run the whole script in a made-up folder, with a made-up cargo and app, another mutex name and another process name, and Notify written to a file.

## Buttons: what is there (`ui/term.js`)
- `:372`, `:838`: only Main is guarded. The chip on the librarian, the Third Place or Harmonia turns the seat into "human" or "committee", and the app keeps it.
- `:1096`: ✕ hands back Main's button only, and Main has no ✕. The other three stay "awake" and disabled. The dialog also says the seat's log is dropped; the app keeps a fixed seat's (`is_kept_or_fixed`).
- `:949-967`: Convene sends to every pane but the focus, fixed seats and human panes included. `:827` and `:932` count any pane as someone to convene.
- F5: `resume_pane` answers "pane already running", `:1570` swallows it, so no kept pane comes back. The fixed seats' buttons read idle, and a click gets "already awake" with no pane.

## Buttons: what I would do
- One list of fixed seats for the chip and for ✕; Convene by role `committee`.
- F5 needs no new command. The page writes down its panes as it goes away (`pagehide`, `sessionStorage`), and puts them back only when the page load is a reload. Then history from `pane_scrollback`, and a size nudge so the live screen is drawn again.

## What could break
- A record read on a real launch would show panes with no process behind them: gate on the navigation type as well as the record.
- Two resizes too close together are read as none: leave a gap.
- The exit check must not hold the launcher's mutex, or delay the app.
- `launch-hookcheck.test.js`'s last row looks for the words `Start-Process $exe` twice; moving them into one function changes what it must look for.
- A second copy of the app shows its own dialog and ends: its exit code decides whether my sentence would double it.
