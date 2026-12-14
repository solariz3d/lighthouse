# Small start: making the saving L planned show up on the meter (D, 2026-12-14 17:4x, librarian)

His 17:34: "it will save us 40-60% of our usage L said, HOIW DID U NOT SEE IT?"

## Where the 40-60% comes from
- `research/consonance_as_graph_2026-12-14.md:43-50`, carried into `loop/plan_graph_workchain_2026-12-14.md:102-106`:
  - fresh builders with small contexts cut about 41%;
  - a smaller hub intake as well brings it to about 50%;
  - the graph adds the last 10-15 points.
- So most of the saving comes from small contexts, not from the graph.

## Measured on D (`node consonance/tools/usage-median.js`, run 17:36)
| Window | All-seats median per request | Note |
|---|---|---|
| L's window, 16:46:41Z (the Harmonia push, `handoff_lighthouse_2026-12-14-L.md:71`) to 23:11:34Z | 173,763 | 7% under L's 187,583; the bar is 93,792. The librarian was 283,975 over 217 requests. |
| 23:11:34Z (the restart) to 23:36Z | 107,258 | Third Place 236,527; librarian 130,539 |

- A fresh seat's first request: the chair at 23:22:25Z was **55,919** (cache_read 27,719, cache_create 28,198), against the bar of 40k (`plan_one_lap_cores_sessions_2026-12-14.md`, whole-machine test step 2). Its first user message was 897 characters.

## Why the meter doesn't show it
1. **Fixed seats resume their old threads.** The core intake only applies to a fresh session. The fix for that is the lap-close fix, D720.
2. **A fresh start costs about 56k before a word is said.** The attachments in the chair's fresh transcript (`~/.claude/projects/C--Consonance-instances-main/0c0c0c0a-…a01.jsonl`, 23:22:02):
   - skill_listing: 23,813 B (plugin skills the room never uses: Android and iPhone widgets, docx, pptx, xlsx, morning, and others);
   - agent_listing: 5,934 B;
   - SessionStart hooks: about 4.2 KB;
   - deferred tools: 1,730 B;
   - MCP instructions: 1,456 B.
   - The files every seat loads: `~/.claude/CLAUDE.md` 14,633 B; `instances/main/CLAUDE.md` 7,935 B; the chair's MEMORY.md 8,822 B and the librarian's 11,556 B.
   - The rest is the built-in tool definitions, about 28k tokens. Inferred: that is the cached 27,719 read, the prefix shared across sessions.

## Piece S1, the startup trim. The chair routes it.
- **The job:** break the 56k down by source, from a real fresh transcript and the ledger, not from file sizes. Then cut what the room never uses, without changing a seat's rules.
- **Candidates:**
  - turn off the unused plugin skills for the seats;
  - drop the agent listing where a seat never spawns;
  - check whether the seats can launch with a narrower tool set (the Claude Code docs on settings and CLI flags, read for the installed version first).
- **Must not break:**
  - his own Claude sessions outside the room (`~/.claude/settings.json` is global, so a per-seat setting or launch flag is preferred);
  - any tool a seat's core or gate relies on;
  - the cores' bytes.
- **The check:** a fresh seat's first request in usage-ledger.jsonl, before and after, for at least two seats. Bar: under 40k.
- **TIER:** check it. Seen at once: yes (the ledger). Cheap to undo: yes (a setting or flag).

## Order
1. D720, the lap-close fix.
2. He rebuilds.
3. The whole-machine test, steps 1-5, which proves D720 and measures S1's before.
4. S1.
5. Step 2 again, for S1's after.

S1 can be built alongside D720, because it touches settings and launch arguments, not the retire code. If the fix needs those same launch lines in main.rs, the chair orders them.

## Falsifier
This plan is wrong if, after D720 and S1, a fresh seat's first request is still over 40k, or if the all-seats median over the next six-hour window is not under 93,792.

## Added 17:4x, from an independent cold read of L's files (a fresh reader, not given my conclusions)
It agreed with all of the above, and found five more:
1. **Every fresh start measured on D is over 40k:**
   - Harmonia 52,086, MAIN 55,919, A 59,334, E 58,245, B 52,730.
   - The shared harness prefix is 17,230 cached tokens on builders and 27,719 on MAIN and Harmonia. So the cores alone can't get a seat under 40k. S1's trim has to reach the harness.
2. **The `Built …` stamp is line 1 of every CLAUDE.md.** Moving it below the stable prefix lets seats share the cache of the core (research :116, critique 7d :200). Part of S1.
3. **The Third Place runs on the full intake.** Its CLAUDE.md is 125,621 B, and it has the highest median since the restart: 236,527. Its own core waits on his word (`handoff_chair_2026-12-14-L.md:28`). Not routed; his.
4. **The 30% falsifier's base is wrong in D's plans.** `plan_hub_night` :5 and `plan_graph_build` :41 use about 9.3M. The research's base is 6.06M input-equivalents per landed change, so the bar is ≤4.24M (research :41-45, :120, :163).
5. **Harmonia is not yet the only seat that pushes** (L's handoff :62). Since 16:46Z, push-gate.jsonl shows pushes by the librarian, C, P, O, E and A, and none by Harmonia. Builders pushing their own work branches is fine. Pushes to main belong to Harmonia.

## His 17:44: lighthouse first, then the hub as the measured load
His words: "you need to get lighthouse right before. I want the setup to run lean to test to see if we rlly save usage, but all the seats opened larged".
Why they opened large: at the 23:11Z restart every seat RESUMED its old thread (persist.log). A core reaches only a fresh session.

**The order, replacing "Order" above for the hub night:**
1. **Hub building pauses.** h2, h3 and h5, already in flight, finish their hand-backs and take no new work. W2, W3 and W4 wait.
2. **D720 lands.** It includes fix piece 4: the CORE INTAKE FALLBACK "no core" for main, the librarian and the Third Place at 23:24:35Z. Without it, a fresh seat wakes on the full intake, which is large again.
3. **S1 lands:** the startup trim and the Built stamp moved below the stable prefix.
4. **The lean restart.** Once every hand-back is on disk, write a retire marker (`<data>/retire/<pane id>`, retire.rs:5-35) for every seat. Then his rebuild and restart opens all of them fresh on their cores. Their transcripts go to the attic; none are deleted.
   - The Third Place's own core is his call. Without it, that seat stays on its 125 KB intake.
5. **The whole-machine test, steps 1-5.** Step 2 is the before-and-after for S1.
6. **The window opens** at that restart, and the hub's world line (W2, W3, W4) is the work it measures.
