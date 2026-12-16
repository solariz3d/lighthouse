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
