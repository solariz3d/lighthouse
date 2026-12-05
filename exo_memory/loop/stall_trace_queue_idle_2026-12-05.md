# Stall trace: A held as busy while the board showed it idle (L299, pane P, machine L, 2026-12-05)

The chair's L299 order, 11:55Z. TIER check it. Read only: no setting, hook, exe or file of another seat was changed.
Base `C:\Consonance\lighthouse` b97411fcf.

## 0. The answer

- **A's main turn was open for the whole hold, and the app was right to hold it.**
  - At 11:44:32Z A called two tools at once: an Agent (web-fetch) with `run_in_background: "true"`, and a Bash.
  - The Bash returned at 11:44:33Z. The Agent returned at 11:54:44Z, 612.2 s later, carrying the subagent's full report.
  - A built-in **web-fetch** subagent runs in the foreground whatever the call asks. So the turn waited inside that tool call, with
    nothing written between.
- **It is not a stuck stamp, a background subagent, or a turn hung after a tool_result:**
  - The stamp said working because no Stop had fired, and none could fire while the turn was open.
  - There was no background agent: the run was foreground.
  - The 11:44:33Z tool_result was the other half of a two-tool batch; the batch was still waiting on its Agent half.
- **The STOP queued at 11:45:21Z could not cut the turn.** The running app is the 08:50:36Z process. The L295 interrupt (a STOP sends
  Esc into a working pane) was installed at 09:29:14Z and is live only after a restart. This is the same cause as B's queued STOP.
- **"idle 10 min" was a different signal.** It is the board digest's time since A's last text line on the board, not a turn state. A
  turn inside a tool call writes no text.
- At 11:54:45Z A auto-compacted (25 ms, precomputed) and went on with the re-check the STOP cancels.
  - checked at 11:58-11:59Z: A wrote and committed (34b3b36db, its own text row at 11:58:10Z).
  - checked at 11:59:05Z: A's stamp still reads prompt at 11:43:51Z, and the STOP is still queued.

## 1. What each source can see, and what it showed

| source | what it can see | what it showed (checked) |
|---|---|---|
| the ready stamp `C:\Consonance\data\ready\6fe15f0a-….json` | the hook pair: a prompt sets `ready:false`, only a Stop sets `ready:true` (`main.rs`:12778-12782, the `Stamp` doc) | `{"ready":false,"at":"2026-12-05T11:43:51.711Z","event":"prompt",…,"pid":42736}`, unchanged at 11:59:05Z |
| the app's gate (`pane_gate`, `main.rs`:12880-12897) | the stamp plus the pane's screen: Working needs the stamp AND a busy screen (spinner, or output within the quiet window); a working stamp over a quiet screen is Stale and bounded | the board row reads `QUEUED -> 6fe15f0a (1 waiting, stamp=working)` at 11:45:21.049Z, so the gate's reading was Working, not Stale |
| A's transcript `…\C--Consonance-instances-sibling-3d57124e\6fe15f0a-….jsonl` (418,954,641 bytes, 104,471 rows at read) | every turn row; a tool_use without its tool_result is a call still running | row 104322 is the Agent tool_use `…84y1bYij` at 11:44:32.184Z; 104323 the Bash at 11:44:33.184Z; 104325 the Bash result at 11:44:33.406Z; 104326-104339 are bookkeeping rows with no timestamp; **104340 is the Agent's tool_result at 11:54:44.405Z**; 104350 is `compact_boundary` at 11:54:45.636Z (`trigger auto, preTokens 568302, postTokens 60046, durationMs 25`) |
| the subagent `…\subagents\agent-a00c2209e65592d70.jsonl` and `.meta.json` | the subagent's own rows; the meta records how it was run | meta: `"agentType":"web-fetch","isBuiltIn":true,"toolUseId":"toolu_01NMqn3PLmZgYid284y1bYij","requestShape":"foreground","finished":true`; last row 11:54:44.359Z, 2,979,789 bytes |
| `chair_scrollback A` | the app's capture of the screen | stale (a 05:16 keep-warm, per the chair's read). I did not read A's screen; nothing in this trace rests on it |
| the board digest's `[panes]` line (`consonance/hooks/board-digest.js`:400-404, 502-503) | each pane's newest board text row (`p.last`) | "ALPHA … idle 11m" at 11:55Z. That is 11:44 back to A's last text row at 11:43:55Z; it cannot see a tool call in flight |

## 2. Why the web-fetch call held the turn (measured)

`node bgscan.js <transcripts>` (scratch `C:\consonance-scratch\p-l299stall\`, sha256 a023da38a97668df) lists every Agent call that
carries `run_in_background`, in the panes' transcripts touched since 12-01, with its subagent type and what came back. Output: `bgscan.out`.

| subagent type, background asked | came back as | n |
|---|---|---|
| general-purpose | launch notice ("Async agent launched successfully"), 0.0 s | 52 |
| researcher | launch notice, 0.0 s | 8 |
| (none named) | launch notice, 0.0 s | 7 |
| Explore | launch notice, 0.0 s | 1 |
| claude-code-guide | launch notice, 0.0 s | 1 |
| **web-fetch** | **the full report, after 19.2, 22.4, 65.6 and 612.2 s** (all A's: 11-27 once, 12-05 three times) | **4** |

- checked: every subagent meta under the instance projects that records `requestShape`:
  - web-fetch: foreground 28 of 28;
  - general-purpose: background 94 of 94;
  - room-reader: background 23 of 23;
  - Explore: background 4 of 4;
  - claude-code-guide: background 3 of 3.
- checked: the string `"true"` is not the cause. 69 of 69 other-type calls sent the same string and launched in the background.
- inferred: on this build (`"version":"2.1.337"`, row 104323), the built-in web-fetch agent ignores the background flag.
  - Its own tool text says to send `run_in_background: true` "(where available)". For this agent it is not available.

## 3. The fix

1. **The cause, on the pane side: a background fetch must not take web-fetch.** Two ways:
   - The room's pane instructions say so: "web-fetch runs in the foreground on this build. For a fetch you don't wait on, use a
     general-purpose agent with run_in_background."
   - Or, deterministic: a PreToolUse hook on `Agent` refuses `subagent_type: "web-fetch"` with `run_in_background` true or "true". It
     returns that sentence, so the model re-issues the call one way or the other.
   - The hook is the one that can be checked. Not built here: the order is read only, and a hook is a setting.
2. **Why the STOP could not reach it: restart the app onto the installed exe.**
   - Once the 09:29:14Z build runs, a `[chair:MAIN] L299: STOP …` into a Working pane with an empty composer is
     `Interrupt::EscThenDeliver` (`main.rs`:13805-13814; `interrupt_marker` :13765-13788 reads the lap id, then STOP).
   - inferred: that would have cut A's 10-minute wait at 11:45Z.
   - The restart is his call: it restarts every pane.
3. **Optional, the misleading word:**
   - The board digest could print "working since <stamp time>, no text 11m" when the pane's stamp says working, in place of "idle".
   - The app did not use the digest to decide anything, so this changes no delivery; it changes what the chair reads.

## 4. The proving check

`node stallcheck.js <transcript> [--since <ISO>] [--exe <path> --proc <name>]` (`C:\consonance-scratch\p-l299stall\`, sha256
49fdb49d20438a00). It exits 1 on RED.
- Its first check is the cause: any Agent call that asked for the background but got the full report back.
- Its second check is the running build: the process started before the exe on disk was written.

checked, tonight's case: `node stallcheck.js …\6fe15f0a-….jsonl --since 2026-12-05T11:40:00Z --exe C:/build/lighthouse-target/release/consonance.exe --proc consonance`
```
RED  background asked, foreground ran: web-fetch at 2026-12-05T11:44:32.184Z, turn held 612.2 s
RED  background requests: 0 launched, 1 ran in the foreground
RED  running consonance started 2026-12-05T08:50:36.065Z, exe on disk written 2026-12-05T09:29:14.392Z: the installed build is not the one running
exit 1
```
checked, each branch green on a case that has the fixed shape:
- `node stallcheck.js …\8bcb0f46-….jsonl --since 2026-12-02T00:00:00Z` → `GREEN background requests: 10 launched, 0 ran in the
  foreground`, exit 0 (general-purpose background calls).
- `… --exe C:/build/lighthouse-target/release/podmap.exe --proc consonance` → `GREEN running consonance started …08:50:36Z, exe on disk
  written 2026-08-30T08:01:05Z`, exit 0. This exe predates the running process, which stands in for "after a restart".

**The fixed case:** after fix 1, the check run on A's transcript from the fix's time on prints GREEN, because a web-fetch background
call is refused before it runs. After fix 2, the exe line prints GREEN. Neither is shown green on A itself yet, because neither fix is in.

## 5. B (the known case, confirmed only)

- checked: the running `consonance.exe` (pid 17196, `C:\build\lighthouse-target\release\consonance.exe`) started 2026-12-05T08:50:36Z.
- checked: the exe on disk was written at 09:29:14Z.
- checked: the interrupt merge 252d8f68e is at 09:28:02Z ("merge a-l295-interrupt (a STOP or HOLD reaches a busy pane…)"). A's landing
  hand-back cad83d085 says "exe 03:29:14 installed".
- So the L295 interrupt is installed but not running. B's STOP queues like any ring until a restart. The rest of B's case is left alone.

## 6. Measured and inferred

- **Measured** (each command or path is above): the stamp file; the board's QUEUED and inject rows; A's rows 104322-104354 with their
  timestamps; the subagent meta's `requestShape`; the 4-of-4 and 69-of-69 table; the meta tally; the process start and the exe mtime;
  the commit times.
- **Inferred:**
  - the app's gate saw A's screen busy; the label `stamp=working` is printed only for `PaneGate::Working`, and I did not read the screen;
  - web-fetch ignores the background flag by design on 2.1.337, not by accident (measured: it ignored it 4 of 4 times);
  - the new exe's interrupt would have cut A's wait;
  - the "idle" word comes from board text alone (read from board-digest.js, not traced live).
- **Not found:** the script that writes the stamp. I cite the app's own account of it (`main.rs`:12778-12782) and the stamp's `event`
  field.

## 7. Corrections

- I first took the string `"true"` for the cause, since A's call sent a string where the schema has a boolean. The scan disproved it
  before anything was written: 69 string calls to other agent types launched in the background.

NEXT: librarian reads this trace when the ring lands; the chair or he picks fix 1 (instruction or hook) and when to restart for fix 2
