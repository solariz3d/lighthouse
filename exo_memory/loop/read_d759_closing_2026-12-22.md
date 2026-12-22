# My own read: closing, the page and the launcher (C, D759)

Written before opening the leads. Lines are at 9036f9ebd.

## What is there
- **The X** (`main.rs` `close_on_x`): a thread reads every seat's gate, then either asks the page (`close-confirm`) or runs the Leave.
  - It takes the emulator locks with no time limit. One seat that holds its lock hangs the check, `CLOSE_CHECKING` stays true, and every later X is swallowed. A panic in that thread does the same.
  - `close_seat_gates` reads a poisoned Panes lock as "no seats", so the app closes without asking.
  - If the page does not draw the question, nothing else asks. He can press X for ever.
  - It never says that messages are waiting. `messages_waiting` has the list.
- **The Leave** (`leave_run`): its two waits are bounded, but the Panes lock, dropping a session (closing a console can block) and `app.exit` (needs the event loop) are not. Nothing ends the process if one of them sticks.
- **Restart** reads the seats by the same function, so it hangs the same way.
- **main.rs locks:** a mix of `.lock().unwrap()`, `unwrap_or_else(into_inner)`, `if let Ok` and `harvest_guard::recover`.
- **launch.ps1:**
  - A park is recorded only after the merge. A power cut between leaves the work in `git stash` alone, and no later launch looks.
  - The instant path exits before both dream steps.
  - The "OLD build" note goes by the newest file of any kind, so a map or a test sets it off.
- **Convene** (`term.js`): only an answer ends the wait. `pty-exit` and closing a pane do not touch it.

## What I would do
1. Each reading at close has its own short time limit. A seat that does not answer is named as not answering. No reading can stop the question.
2. The question lists waiting messages by seat, beside the working seats.
3. The page says it drew the question. If it does not, Windows' own box asks, from a thread that needs neither the page nor the event loop.
4. The Leave starts a deadline first; when it passes, the process ends whatever is stuck. Sessions are killed first, then dropped off the Leave's thread.
5. main.rs goes through `harvest_guard::recover` everywhere.
6. Launcher: one start path for both cases; each launch looks for parks with no record and says so; the old-build note asks cargo's own list of what the exe is made from (`consonance.d`).
7. Convene stops waiting for a builder that closed or ended and has not answered.

## What could break
- The dream retry on the instant path could start a second dream beside one still running.
- The ending deadline must be longer than the ordinary waits, or it would cut a good close.
- Two questions on screen when the page is only slow.
- An answer already in must still count when that builder closes (Convene).
- Tests that pin the wording of these functions.
