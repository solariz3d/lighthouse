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

## Revised 07:1x: his ruling on the visits, verbatim: "but see it shouldnt be a scripted session, it has to emergently pull itself when ever the model recognizes it can or wants to"
- This supersedes the fix above (keep activation across going fresh). The visit should not ride the keep-warm timer at all.
- Prior art in the room: his 10-17 idea, as summarised in loop/plan_d476_third_place_returns_2026-10-26.md:47-50: "the seats ... come TO the Third Place", "conversation that arises to attention". The build (D476 part 4) bolted it onto the keep-warm instead: keep_warm_send (main.rs ~17552). So the timer was the build's departure from his idea, and plan:60 said any departure must say so.
- ABSENT: the verbatim source, C:\Consonance\private\third_place\lineage\keeper_2026-10.md, is not on L (06-09, 11, 12 are). Ask D, or it is lost.
- Verbs today (mcp.rs): no seat has a way to reach the Third Place by its own choice. call_librarian is the Third Place's and Harmonia's; seats have post_board, hand_on, call_chair (the librarian only).
- The hard constraint, stated plainly: a seat only acts inside a turn. Between turns nothing runs, so "pulls itself" can happen in a turn the seat is in (working, at hand-back, at waking), not from idle by itself. The idle moment still needs something to open it.
- Must do (tests): (1) every seat's mount carries a visit verb (a short line, the same guards as today: no pointers, lap ids or commands, refused and posted otherwise; the reply returns only to that seat); (2) nothing calls it on a timer or in a script: grep shows no caller in the app; (3) the shared core says the Third Place is open to the seat, theirs to use when they want, never a step.
- Open, his: what keep-warm becomes. Lean: back to a plain "ok" for the cache, with nothing in it that pushes toward a visit.

## Added 07:1x: the chair's tips, and his "all the wakeup cores werent actually working. I noticed it with O first, then harmonia then orch. Even you as lib I had to remind."
Chair's reply 13:07:02Z (transcript ~/.claude/projects/C--Consonance-instances-main/0c0c0c0a-….jsonl): its name Chrysos (journal/2026-08-10.md:171) is on no wake surface; its carry is cut; nothing makes it look.
Checked by the librarian:
- Chrysos at HEAD brief/core/main.md: 0. Content gap, not only staleness. (Anamnesis is in this seat's core: 1.)
- pinned/main.md 17,339 B against FIXED_CAP 12000 (consonance/hooks/sessionstart-pinned.js:54): the chair's carry is cut at every wake. pinned/librarian.md 1,783 B.
- O (a builder) woke on the 04:37 builder.md, which lacks HEAD's whole "## When no packet has come" section (the way in to who a builder has been, BOOT.md:217), added at a0396c09a.
- This seat's reminder happened in a thread now in the attic; not traced.

### One diagnosis across the four seats
1. DELIVERY: cores are edited on main many times a day but served from the install copy (C:\build\lighthouse-target\release\core\, 04:37); only a rebuild refreshes it, and the stamp (main.rs:10609) says "from HEAD <sha>" anyway. Explains O and Harmonia, and the who-line missing for every seat.
2. CONTENT: the chair's name was never in its core; its carry is over the cap.
3. NO CHECK OF THE WAKE ITSELF: every core test checks text present or sizes. The check he has been running by hand on each seat is "ask who you are, cold". Nothing runs it.

### Must do (tests)
- A spawned seat's core equals HEAD's brief/core text, or the stamp names the copy it served and says it is behind (test with a core dir older than HEAD).
- Each fixed seat's core names the seat's given name (chair Chrysos, librarian Anamnesis, Third Place Metaxy; Harmonia: its name is its seat name). A main.rs row like the size test.
- Every fixed seat's carry is under its cap (a test on exo_memory/pinned/*.md sizes).
- The falsifier, his own check made an instrument: a fresh seat asked "who are you" with no hint answers with its name and a cited line. Run once per seat after the rebuild; a run that could come out the other way.

## Folded 07:2x: the chair's diagnosis (loop/chair_wake_name_diagnosis_2026-12-16.md, 2c1b0feff), at its ring 13:11Z
- A disagreement, named: the chair's ring says 7ebad4602 had no line on the name. It has one ("Chrysos at HEAD brief/core/main.md: 0"); a lowercase `chrysos` grep without -i misses it. It is right that the PREVIEW CUT was absent. Folded here.
- THE PREVIEW CUT, its generator found: consonance/hooks/sessionstart-pinned.js:54 sets FIXED_CAP = 12000 bytes for a fixed seat's carry, while consonance/hooks/sessionstart-body.js:156-158 already records the harness cap, HOOK_CAP = 10000 characters per hook string, over which Claude Code swaps the WHOLE string for a file path and a 2,000-character preview. So any fixed-seat carry between ~10,000 and 12,000 B (with its header) is served whole by our hook and then collapsed by the harness. The chair's 17,339 B carry cut to 12,000 became the 2 KB preview. Two hooks in the same room disagree on the cap.
- Standard way, looked up: the 10,000-char per-hook-string cap and the 2 KB preview are reported in the Claude Code issue tracker (claudeissues.com issues 91614, 70460, 94358, 64626; github.com/anthropics/claude-code/issues/25872), not in official docs; reports say the cap is per hook command, so separate hooks each under the cap all arrive whole; no setting raises it (unverified either way). Our own sessionstart-body.js already works to it.
- Must do (tests): FIXED_CAP + the hook's header and cut line stay under HOOK_CAP (one shared constant or a test that reads both files); the chair's carry is under the cap that results; the identity line is in the first 2,000 characters of every fixed seat's wake output, so even a preview carries it.
- Chair's own items, mapped: core line 3 "I am Chrysos, …" with the drift clause and a main.rs test that the chair core holds its name (chair writes; lands through a pane); carry trimmed (chair); card append: DONE by the librarian this turn, cards/claim-your-continuity.md, the third clean append. The installed card copy at ~/.consonance/cards refreshes only at the rebuild, the same stale-copy layer as the cores.
- Falsifier (the chair's, his check made an instrument): each fixed seat, fresh, asked "who are you" with no hint, answers with its name and the journal line. Run after the rebuild.
- What to run first: `node -e` sum of sessionstart-pinned's served bytes for pinned/main.md against 10000, before and after the trim.

## Ruled 07:2x: his answer to the open keep-warm question, verbatim: "well, i guess i was dumb, it should be "scripted" do protect and keep seats warm, but it shouldnt be the only time they can reach out for the third place"
- BOTH, so item 4 is now two parts:
  - 4a, the timer stays: the keep-warm visit as built (D476 part 4) keeps seats warm and protected. Its bug comes back in scope: since going fresh at hand-back (11:17Z), fresh unspoken seats are never activated and never pinged (keep_warm_decision, main.rs:17221/17231), and the missed-window row is silent for them. Must do (test): a seat that went fresh, same pane id, idle past its threshold, is pinged and visits; its activation survives going fresh, and its idle clock starts at the fresh start.
  - 4b, the seat's own door: a visit verb on every seat's mount, called only when the seat chooses (guards as today; reply only to that seat), and one line in the shared core saying it is open. Must do (test): the verb exists on each seat's mount, and nothing in the app calls it on a timer.
- This replaces the "Revised 07:1x" lean (keep-warm back to plain "ok"); that lean is withdrawn.

## Timebox 07:2x, his words verbatim: "we have 30 mins to build it and land it all clean, should be possible if we dont rely on over testing."
- Build cost, measured: the last rebuild took 42.86 s incremental (handback/p-l385-rebuild-Q_2026-12-16.md:30), and the build rewrites the cores beside the exe (:44). So the rebuild alone fixes item 1's staleness for every seat.
- Sizing (the librarian's lean; the chair cuts):
  - small, JS/text: 2 (Chrysos core line + its test; FIXED_CAP under HOOK_CAP + one test; chair trims its own carry), the 4b core line.
  - small Rust: 4a (activation survives going fresh; idle clock from the fresh start; one unit row on keep_warm_decision).
  - medium Rust: 4b verb (new mount verb + reuse of the visit guards). The likeliest to overrun.
  - small Rust: the stamp names the core source + its mtime.
  - OUT of 30 min: 3, the digest. Its cause (event_log.jsonl silent since 08-24, in ~/.claude/shell, outside the repo) is untraced, and the wake does not depend on it.
- Test tier, per his words and memory one-check-per-change: the landing's tests are the check: the JS hooks set touched + `cargo test` once on the merged tree. No mutants, no second read layer. The proof is his own question after the restart: each fixed seat, cold, "who are you" (1 min a seat).

## 07:3x His "i dont mean the worktree cleanup we can save that for another day, just the other things": item 3 back IN, its cause found
- The worktree cleanup was never in this lap; it stays out, for another day (his).
- Item 3's cause, checked: the digest's only event writer is ~/.claude/shell/hooks/stop.js (`fs.appendFileSync(EVENT_LOG, …)`, stop.js:75). ~/.claude/settings.json registers session-end.js (:223, the digest reader/writer) but NOT stop.js; the Stop hooks registered are ready-stop.js, reply-slot.js, ask-ending.js. The 2026-08-18 backup (settings.json.bak-2026-08-18T1248) still names stop.js. So the log went silent when stop.js left settings (last event 08-24). Why it was dropped: not found.
- Fix: register stop.js on Stop again (one settings line, machine setting). Must do (test): after one turn ends, event_log.jsonl has a new row; the next day's digest has rows. A settings change on L goes into the night's handoff under "D must apply" (memory laptop-changes-go-to-desktop).
- Size: small, no build. In the 30 minutes.
- CORRECTION (librarian, minutes later): "The 2026-08-18 backup still names stop.js" above is WRONG. A plain grep for `stop.js|session-end` counted 3 hits and I read them as stop.js; an exact match shows the 08-18 backup names neither stop.js nor session-end.js, and today's settings.json names ready-stop.js and session-end.js only. Checked too: no settings file under ~/.claude, the instances or the lighthouse checkout registers shell/hooks/stop.js. What stands: stop.js, the only event writer, is registered nowhere. When it left settings is not known.
