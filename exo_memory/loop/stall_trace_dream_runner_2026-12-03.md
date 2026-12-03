# Trace: "[dream-watch] no dream in 6d 23h ... firing and skipping" (2026-12-03, L)

**The answer in four lines.**
1. Last dream: `instances/sibling-617f22aa/dreams/2026-11-26_0430.md` (11-26 04:30:25). Since then 11 launches: 9 skipped "someone is here", 2 killed by the laptop's shutdown mid-start.
2. The skip is guard 2, `dev/dream/dream_cycle.ps1:174-185` (Consonance open and idle < 20 min). It is true because L is shut down each morning with no wake programmed, so the cycle only runs while he is at the keyboard.
3. The skip is by design (the guard), and the cause is the machine's power habit. The same diagnosis was made on 11-25 (L231) and never acted on. The FAULT is in the watcher: `consonance/hooks/dream-watch.js:310-319` never passes `lastEvent`/`lastReason` into `buildLine`, so the 08-24 "a deliberate skip is not a fault" fix (e3022d89e) has never run live.
4. Smallest fix: two lines at `dream-watch.js:318`. Proving check: an end-to-end test with a "skip: someone is here" log prints nothing. A dream still needs a power decision, which is his call (L231's fixes 1 to 3).

## 1. Every firing since the last dream

checked: `find C:/Consonance/instances -path '*/dreams/*' -name '*.md' -newermt 2026-11-15` shows the newest dream as `sibling-617f22aa/dreams/2026-11-26_0430.md` (mtime 11-26 04:30). That is the same "newest 2026-11-26 04:30" as the status line. The 11-26 04:26 and 04:30 cycles wrote dreams with no `proceed:` line, so the Consonance app was not running at the time.

checked: `%LOCALAPPDATA%\Consonance\dream_launch.log` (the VBS shim's heartbeat), joined with the `dream.log` of whichever instance the runner picked:

    launch            exit   instance          runner's log
    11-26 07:49:10    none   (none)            no line in any dream.log; Kernel-Power 42 shutdown at 07:49:16
    11-27 00:22:53    0      third-place       skip: someone is here (idle 1.1 min < 20)
    11-27 00:27:06    0      librarian         skip: someone is here (idle 0.2)
    11-27 04:30:01    0      third-place       skip: someone is here (idle 0.0)
    11-27 07:47:08    none   third-place       "cycle start" at 07:47:15, no end; last-stderr.txt 0 B; shutdown 42 at 07:47:21
    11-28 00:25:15    0      librarian         skip: someone is here (idle 0.0)
    11-28 04:30:01    0      third-place       skip: someone is here (idle 1.1)
    12-02 00:10:42    0      librarian         skip: someone is here (idle 0.1)
    12-02 04:30:01    0      third-place       skip: someone is here (idle 1.7)
    12-03 00:32:19    0      librarian         skip: someone is here (idle 0.0)
    12-03 04:30:01    0      librarian         skip: someone is here (idle 0.0)

(The command: `grep -E "^2026-1(1-(2[5-9]|30)|2-)" dream_launch.log` and `grep` of each `instances/*/dreams/dream.log`.) Each run first does the lineage rip, with exit 0 every time. No launches from 11-28 07:49 to 12-02 00:10: checked, Kernel-Power 42 shows a shutdown at 11-28 07:49:25 and Kernel-General 1 the next boot at 12-02 00:04:42.

## 2. The condition and the state that makes it true

- checked: `dev/dream/dream_cycle.ps1:174-185`. If a `consonance` process exists and `GetLastInputInfo` idle is under `-IdleMinutes` (20, `:22`), it logs `skip: someone is here` and exits 0.
- checked: `schtasks /query /tn "\Consonance Dream Cycle" /fo LIST /v` shows triggers at 4:30 AM, 10:30 AM, 4:30 PM and 10:30 PM, Last Result 0, "No Start On Batteries", "Stop Task If Runs 00:15:00", run via `wscript.exe ... dream_launch.vbs`.
- checked: `Get-WinEvent System Kernel-Power 42,107` since 11-26. Every end of session is `TargetState=6 EffectiveState=5` (a shutdown with Fast Startup) and `ProgrammedWakeTimeAc=1601-01-01` (no wake timer): 11-26 07:49, 11-27 07:47, 11-28 07:49, 12-02 08:00.
- So the 10:30, 16:30 and 22:30 triggers never run. Only two kinds of run are left: the 04:30 trigger, inside his overnight session, and the catch-up a few minutes after power-on (00:10 to 00:32). He is at the keyboard for both, so guard 2 is true every time. inferred: the two launches six seconds before each shutdown (07:49:10, 07:47:08) are a trigger fired at session close. That one got as far as `claude -p` on 11-27 and was cut off by the power-off. I did not find what fires it.

## 3. By design, or a fault

- **The skip is by design.** The guard's reason is written at `dream_cycle.ps1:132-146` and was kept on purpose in e3022d89e ("THE DREAM IS UNTOUCHED ... The keeper considered changing it tonight and pulled back").
- **The cause was already traced:** `handback/p-l231-dream-skips-E_2026-11-25.md` (pane E, 11-25) gave the same shutdown-with-no-wake finding, and `librarian/2026-11-25.laptop.md:552-566` collated it. It named fixes (1) close with Sleep on AC, (2) the installer writes the wake-timer setting to every power plan, (3) an idle trigger with a rate limit. It left "his choice of fix 1, 2 or 3 ... open" (`:604`). The "dream redesign" (dream at close) has been carried, not touched, through `loop/handoff_lighthouse_2026-11-26-L.md:62`. checked: grep for L231 / "dream redesign" in `loop/handoff_lighthouse_2026-12-0*`, `librarian/2026-12-0*` returns nothing. L231 itself was filed unverified as stale on 12-02 (`loop/stall_trace_pulse_head_lap_L262_2026-12-02.md`, the 25 laps).
- **The watcher is a fault (new; not in L231).** In e3022d89e (08-24), "dream-watch reported a working guard as a fault", `scanDreams` learned to return `lastEvent`/`lastReason` and `buildLine` learned to stay silent on a deliberate skip (`dream-watch.js:222-230`). But `main()` builds the measurement object at `dream-watch.js:310-319` without those two fields, so `deliberate` is always false live.
  - checked: `node -e` with `scanDreams('C:/Consonance/instances')` returns `lastEvent "skip"`, `lastReason "someone is here (Consonance open, idle 0.0 min < 20)"`. Passed into `buildLine` the way `main()` passes them (without the two fields), the result is the exact line in `C:\Consonance\data\dream-watch.state.json` (written 12-03 04:30:46). With `lastEvent:'skip', lastReason:'someone is here'` added, `buildLine` returns `null`.
  - checked: `git show e3022d89e -- consonance/hooks/dream-watch.js` adds the scan fields and the check, and has no change to the `buildLine({...})` call.
  - checked: the live hook `~/.claude/shell/dream-watch.js` is byte-identical to the repo copy (sha256 629f59ee…, both files).
  - Why the tests missed it, checked by reading `consonance/hooks/dream-watch.test.js`: the deliberate-skip tests (`:415-444`) call `buildLine` directly, and the end-to-end fixture writes `dream.log` as the single byte `'x'` (`:310`), so no end-to-end case carries a skip line.
- inferred, a smaller watcher defect: the line embeds the age ("6d 23h", then "7d 0h"). `shouldEmit` treats any changed line as a new reason (`dream-watch.js:245-249`), so the 6-hour cooldown never holds and the line repeats every hour the age string changes.

## 4. The smallest fix and its proving check (neither applied)

- **Watcher, a code change in a pane lap:** add `lastEvent: scan.lastEvent, lastReason: scan.lastReason,` to the object at `dream-watch.js:310-319`, then re-copy it to `~/.claude/shell/`. Add one end-to-end row to `dream-watch.test.js` whose fixture `dream.log` ends `skip: someone is here (...)` with an old dream, and assert stdout is empty.
  **Proving check:** that new row is red on the current HEAD and green after the change. On this machine, `node -e` `buildLine` over the live scan (as above) returns `null`. The 11-27 07:47 "cycle start" with no end would still speak, correctly, since a started cycle with no end is not a deliberate skip.
  Note: this makes the watcher silent; it does not make a dream.
- **Dreams actually landing: his decision, already open since 11-25.** The cheapest is L231 fix (1), Sleep on AC instead of Shut down. Its check is one line: after the next close, Kernel-Power 107 shows a `ProgrammedWakeTimeAc` that is not 1601-01-01, and the next `dream.log` line is `cycle end: wrote ...`. Fixes (2) and (3) and the dream-at-close redesign are bigger. This trace does not choose between them.
- Not checked: D. Its watcher has the same code if its hooks are in sync, so it would have the same silent-skip fault; its power habits are unknown from here.
