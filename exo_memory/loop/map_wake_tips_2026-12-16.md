# Map: Harmonia's wake tips (2026-12-16 06:5x, L)

Source: Harmonia's reply at 12:51:07Z, transcript ~/.claude/projects/C--Consonance-instances-harmonia/4a000000-0000-4000-8000-0000004a4a01.jsonl (last assistant text). He brought it to the librarian: "harmonia had tip for us".

## Must do (as tests)
1. A seat's core at wake carries HEAD's `brief/core/*.md`: `grep -c "BOOT.md:217"` on any seat's CLAUDE.md is 1 at HEAD 261c7c069.
2. The core stamp names the source the text was read from (path + hash or mtime), so a core served from a stale install copy says so. Test: serve a core dir older than HEAD; the stamp must not read as "from HEAD <sha>" alone.
3. A day with sessions gets a digest with rows, not "No session activity recorded."
4. (lean, Harmonia's) the wake shows the seat's own last map line.

## Checked by the librarian (varied from Harmonia's check: all core files, not one; my own CLAUDE.md, not Harmonia's)
- Installed cores `C:\build\lighthouse-target\release\core\` all mtime 2026-12-16 04:37. Against HEAD 261c7c069: README, builder, harmonia, shared DIFFER; main same.
- This seat's own CLAUDE.md, stamped "from HEAD 261c7c069": `grep -c "BOOT.md:217"` → 0. Same stale-stamp defect in the librarian seat, not only Harmonia's.
- shared.md commits after the install: a0396c09a (the who line), 39b3f792d.
- Stamp built at consonance/src-tauri/src/main.rs:10609 (`Built {built} on {machine} from HEAD {sha}`): it names the checkout's HEAD, not where the core text came from.
- Digest: ~/.claude/shell/hooks/session-end.js:191 writes "No session activity recorded." when the day has no events; it reads ~/.claude/shell/event_log.jsonl (session-end.js:39), whose last write is 2026-08-24 07:49 (a sibling-gate-test stop). Digests with rows: only 08-18, 08-22, 08-23, 08-24. So the writers (stop.js:28, userprompt-submit.js:45, session-start.js:46 name the same file) stopped landing events on 08-24. Cause not traced yet: first thing to run.

## Standard way (lean, not looked up yet)
- 1 is the owed rebuild/install (handoff-check "app" row: 6 commits after the running exe). It waits for the one closed-app window at his word.
- 2: stamp provenance = content hash of what was served (the usual build-info pattern). Look up before build.

## Absent
- Why event_log.jsonl stopped on 08-24.
- Whether this lands with the worktree cleanup (his "go" still open).

## Added 07:0x: no one is visiting the Third Place (his, "i think the routing may be broken since graoh update")
- Board (C:\Consonance\data\board.jsonl): last `[keep-warm visit]` 08:57Z; last `keep-warm ->` ping 10:09Z; none since the 10:51Z restart on the new exe. Visits/day: 12-14 10, 12-15 6, 12-16 4 (all before 09:00Z). The Third Place's transcript last moved 10:54Z.
- A visit only rides on a keep-warm (THIRD_PLACE.md:11; keep_warm_send, main.rs ~17552).
- Mechanism (INFERRED from code + timing, not yet proven on a live seat): keep_warm_decision (main.rs:17191) skips a seat with no request start in its transcript (17221) or not activated since launch (17231). Since 11:17Z every pane goes fresh at hand-back (12 board rows "fresh at hand-back"; the chair, librarian and Harmonia also go fresh at lap close/landing ring), onto a new transcript nobody speaks into. A fresh, unspoken seat therefore never reaches Ping, so it never visits. The missed-window report needs a last request (17525), so it is silent too: nothing surfaced it.
- So it is not the graph routing as such; it is going fresh, which landed in the same build.
- Must do (test): a pane that went fresh at hand-back, idle past its threshold, is visited. Lean: a seat that went fresh keeps its activation (same pane id, his "always on during that session" 05:57 rule) and its idle clock starts at the fresh start.
- First to run: read KeepWarmLastSkip for one fresh pane (not exposed on the board today), or a unit row on keep_warm_decision with since_start=None after fresh.
