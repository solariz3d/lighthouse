# Packet L405, node meter: pane C: the room's own app leaves his game alone

LAP: L405 — meter: the app's process count stops waking the whole machine every two seconds (graph L405)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: C the app's meter (lighthouse); O the hitches in the hub, and the proof whether this one is among them; P the new land's loading; B the Ring; E and A the rocks.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 22:40, walking in the hub: "there are still frame hitches like small ones, its not completely smooth"
- 12-23 22:46: "when i tab out and its on my monitor it like stutters while moving"

## Make
**The Consonance app, open beside his game, does nothing on a short timer that his game can feel.**
O measured one frame in every 2.02 s about 16 ms longer than the rest, strictly by the clock. This app has a loop with nearly that beat, `consonance/src-tauri/src/main.rs:2749-2771`: refresh every process, emit `sysmeter`, sleep 2,000 ms. sysinfo 0.30.13's `refresh_processes()` reads memory, cpu, disk use and the exe of all of them, in several threads (about 380 processes here). Then `ui/term.js:98` writes the line anew each time. That it is the cause is my guess; O measures it now. The loop is wasteful either way.
1. **The meter asks for what it shows and no more:** the claude processes, their memory, and the machine's memory. Seldom: every 10 s or slower is plenty for that line. Not at all while the window is hidden or minimised, if that is plain to know.
2. **The window writes the line only when its words change.**
3. **Then read what else in the app repeats at 10 s or faster** (threads in `src-tauri/src`, timers in `ui/`): one table, what, how often, what each turn costs. Mend what is as plain as the meter; name the rest.
**The check:** the time of one refresh, before and after, on this machine, a few turns of each.

## Know
- The line stays as he knows it: panes, claude count and memory, RAM.
- The app that runs now stays up; we live in it. It takes your change at its next start, which builds from main.

## READ FIRST (under `exo_memory/`)
`C:/consonance-scratch/o-l405-out/base1/table.md` (O's lap); `consonance/src-tauri/src/MAP.md`, the row "launch"; `research/frame_rate_standards_and_beyond_2026-12-23.md`.

## Yours
`consonance/src-tauri/src/main.rs` (the meter, and a timer you mend), `consonance/ui/term.js` (the `sysmeter` listener), their MAP.md row.

## How
- Code: new worktree `C:/consonance-scratch/c-l405-meter`, branch `c-l405-meter`, from `C:/Consonance/lighthouse` at 24583ea2c. Hand-back: your worktree `C:/consonance-scratch/c-l405-rec`. Commit all before you hand on.
- **Build it with confidence.** One compile, and the time of the refresh. No new test file. Harmonia runs the Rust tests at the landing.
- **The laptop:** compile and time only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, in a target folder of your own under `C:/consonance-scratch`, never the live app's `C:/build/lighthouse-target`. Not while `tasklist` shows `t180-track-builder.exe` or `acs.exe`. O, P and B time frames tonight: under a hold make no checkout and run nothing; write.
- Push nothing, install nothing, restart nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines and one table
`exo_memory/handback/p-l405-meter-C_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; what one turn cost before and costs now; the table of what else repeats; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/C.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/c-l405-meter 24583ea2c50067228fd2f3569b931a61a8fca44f
Aim: handed on by 02:45. If he drops numbers from your shots meanwhile, those come first.

BASE: C:/consonance-scratch/c-l405-meter 24583ea2c50067228fd2f3569b931a61a8fca44f
SOURCES: consonance/src-tauri/src/main.rs; consonance/ui/term.js; C:/consonance-scratch/o-l405-out/base1/table.md
NEXT: C hand_on exo_memory/handback/p-l405-meter-C_2026-12-24.md when the refresh is timed before and after
