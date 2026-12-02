# Lighthouse (the room), handoff from L to D, 2026-12-02 (started 01:2x; finished when tonight's work ends)

At his word of 01:27 (verbatim in `briefs/lighthouse_the_room.md`): every change made on L's machine is made on D too.

## D must apply (L-only machine changes; each was done on L and is NOT in git)

1. **`~/.claude/settings.json`: add `"autoCompactWindow": 900000` and `"idleCompaction": false`.**
   - Back up first (`settings.json.before-compaction-2026-12-02`), then read both keys back.
   - Why: Claude Code 2.1.334 auto-compacts near 400K on 1M models, so a builder would be cut mid-task. The keep-warm visits
     stay (his word, 01:25), so native idle compaction is off.
   - Source: `research/room_vs_native_match_2026-12-02.md` (Watch out 1–3); the keys come from the official settings reference.
   - Check D's Claude Code version first (`claude --version`). The keys need 2.1.288 or later (autoCompactWindow) and
     2.1.290 or later (idleCompaction).
   - Not checked on L: whether seats already running pick the setting up before a relaunch. Relaunch after setting it.
2. (Not room work.) On L, McAfee WebAdvisor was uninstalled at his word because it reset Chrome's search to Yahoo. If D has it
   and he wants it gone, ask him first.

## After 0.4.42 (the Lighthouse lap, planned, not started)

- Native cross-session messaging in place of typing into seat screens.
- `crossSessionInbound: "accept"` for the seats.
- Native worktrees with `worktree.baseRef: "head"`.
- Each of these lands in git (room code and the installer), and the D-side settings go in the list above as they are made.
