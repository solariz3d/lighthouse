# The native door, reviewed by three primed agents (librarian, L, 2026-12-06 06:2x)

At his 06:25: "Spawn in some agents, teach them the room first, and the philosophies, then aim them at potential fixes". Each agent read a
primer (BOOT principles, the curated auditor, review_convergence_2026-12-06.md, his words), read only, and labelled findings.

## 1. Is there a documented way in? (docs agent)
- Mostly yes. https://code.claude.com/docs/en/cross-session-messaging, "The session's inbox socket": a script or hook may post into a
  session; the socket is `CLAUDE_CODE_MESSAGING_SOCKET`, the token `CLAUDE_CODE_MESSAGING_TOKEN` (https://code.claude.com/docs/en/env-vars),
  and the first line is `{"type":"auth","token":…}`. Mid-turn messages are read between tool calls.
- Not documented: the user line's shape and the `"priority":"now"` key (read from claude.exe, native_door.rs:209-213).
- The docs fix no pipe-name format. The `LOCAL\` break is our check rejecting a documented value. Claude Code did not change.
- `crossSessionInbound: refuse` would drop the app's posts too; keep it unset on seats.
- Native alternative to send-gate.js: `permissions.deny: ["SendMessage","ListAgents"]`; it also removes messaging to a seat's own
  subagents (his call).

## 2. The minimal fix (design agent)
- The door has never posted on L. B's 12-05 board row already showed `LOCAL\`; the tests used an invented fixture
  (`\\.\pipe\cc-msg-0000aaaa`, native_door.rs:279).
- Keep: the exact `\\.\pipe\` prefix (local only), no `/`, no control characters, no empty, `.` or `..` segment, at most 256 characters
  (Microsoft CreateNamedPipe). Drop: the character set, the 200 cap, the no-backslash rule, the token's 16..256 window.
- A break shows once, loudly: "NATIVE DOOR BROKEN -> <pane>: <reason>" as a raise_pull, once per token file. Add "posted but never seen
  in N s" to turn three silent failures (auth line, user line, priority) into one alarm.
- His call: the existing row that holds a 5-character token malformed would change.

## 3. Keep or drop, measured (adversary)
- `node C:/consonance-scratch/agent-native-adversary/nat.js` on board.jsonl: 17 NATIVE NOT SENT rows on L (13 the LOCAL\ refusal, 4 slash
  commands by design), 0 "[NATIVE — posted". After the 08:21Z restart, 75 chair deliveries, 13 to B, all by paste.
- Paste already delivers newest-order-wins live: 7 NEWER ORDER rows (Esc, prompt back in 2115-2269 ms), 9 DELIVERED rows.
- Native's real edge: it does not cut a running tool, and it gives a receipt (17 of 75 pastes read SUBMIT UNCONFIRMED).
- Cost: 7 commits, +1,273/-32 lines on its files; 146 lines of main.rs mention native.
- Contradiction on disk: native_door.rs:65 `priority_for` sends `now` after an Esc ("his ruling 1 … 11:08 on D"), while his answer
  carried in loop/handoff_lighthouse_2026-12-05-L.md:34 is "plain priority only, and no denial in his name". In stage 2, `now` denied a
  pending permission prompt in his name within 3 ms, twice.
- Adversary's call: off by default. Its falsifier: after the fix and the restart, B's next 10 orders all post natively, and a paste seat
  shows harm native would have prevented.

## The librarian's ruling (his to overrule), for L307's B piece
- Fix the parse to the documented, safety-only rule (2); add the once-per-break alarm and the posted-but-never-seen check.
- Remove `now`: plain priority only, as his answer says. ~~The Esc remains the stop.~~ Amended 06:31 at his word ("having it not
  interrupt a tool mid run saves us a lot of tokens over the long run, we need to find a way to make it work"): no Esc before a native
  post; the newer order is read at the next tool boundary. Docs agent, second pass: the docs say when it is read, not whether Claude
  switches; identical repeats in a short window are dropped (stamp a retry); "Waiting to be delivered" in Ctrl+O is the documented
  place a not-yet-read message shows (v2.1.309+).
- Native stays on for B only, as a measured trial: B's next 10 orders after the restart. All 10 posted natively and no harm → keep on B.
  Any refused or unseen → native off for every seat, paste only, and the code stays parked on main.
- crossSessionInbound stays unset on seats. send-gate.js stays (the native deny would also cut subagents; his call to swap).

## Second pass, code agent (06:3x, design only)
- Esc reaches a native seat at four sites: STOP/HOLD at the door (main.rs:14043-14058, Esc :14048), a waiting STOP in the drain
  (`take_interrupt` :14899), and chair orders when the door reads closed (`supersede_decision` :14112; drain :14924). Tonight B got Escs
  because its door read closed. Proposed: `esc_allowed(letter) = !is_native_door(letter)`, keyed on the seat, so a broken door gets the
  alarm and a plain paste, never a quiet return to cutting tools.
- Removing `now` deletes `priority_for` (native_door.rs:65), EscMarks/note_esc/take_esc (:79-110), Priority::Now, main.rs:14182,
  :15034-15035, :15318; the test at main.rs:29033-29038 and `a_now_payload_carries_now_on_the_user_line_only` are amended/retired by name.
- Newest-order-wins holds with no Esc: `with_order_note` (:14380, applied :17788) asks the seat to stop at its next safe step and write
  "stopped at:"; it never assumed the turn ended.
- The never-seen check: today's 1,800 ms confirm (:15655-15660) would read every post to a busy seat as unconfirmed. Use `board_receipt`
  (:15670-15681), N = the seat's next turn end, capped at 600 s. Inferred: the peer wrapper still contains the opening it looks for; the
  first post after the restart proves it before the check may block.
- The cost it names: with no Esc at all, a STOP cannot interrupt a running tool (a push, a build). His yes is needed for that trade.

## Second pass, adversary (06:3x; `node C:/consonance-scratch/agent-native-adversary/esc.js`)
- 7 Esc events since the 08:21Z restart (A 3, B 3, C 1). 2 cut a running tool (A 10:33:19 a node --test run; A 12:11:21 a sed edit);
  5 cut only text. Each cut tool is recorded as "The user doesn't want to proceed with this tool use": a refusal in his name.
- Inferred cost per cut: one or two redone calls, 0.15-0.75M cache-read tokens. Small at 2 per 4 h; the stronger case for no-Esc is
  the refusal in his name, and not cutting tools at all.
- BLOCKING for the build: a long tool never reaches a boundary (post natively; not seen in 30 s with a tool running → ask the chair
  whether to Esc; a STOP keeps the Esc). An idle interactive seat starting a turn on a native message was never checked: one live row.
- FYI: a seat rule line that a native message headed [chair:MAIN] is the room's order; count any order questioned as a peer's.
- NIT: stamp each order with an id; a seat skips an id it already acted on (also defeats the duplicate-drop window).
