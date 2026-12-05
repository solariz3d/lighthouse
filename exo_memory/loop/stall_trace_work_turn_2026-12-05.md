# Stall trace: the D628 work turn to B at 01:43 local (07:43:28Z), 2026-12-05

Pane B on machine L, for L295 piece 2 (`exo_memory/loop/packet_room_interrupt_busy_pane_2026-12-05.md`, "Pieces" item 2). Base `36c49db0c`.
This was read only. No code was changed.

## The answer

1. **The count was wrong. B was not owing at 07:43.** B handed back both L293 dispatches before then. Both rings waited in the
   librarian's queue, and a queued `call_librarian` writes no `call_librarian B -> LIB` row. The collation counts only that row,
   so it never saw either ring.
2. **The room's pause has no state to read.** The pause exists only as prose in one ledger row's `note`. At 07:43 the head lap's
   newest row did not carry it. A gate built on "paused" would have read "not paused" at 07:43 and sent the same work turn.
3. **So the build the packet names would not have stopped this work turn.** The false count is what sent it, and the count fails
   the same way when the room is not paused. Per the packet ("If the trace shows … that 'paused' has no state to read, say so,
   and build nothing"), nothing is built. Two fixes are proposed at the end.

## What set B as OWED

The work turn's own row and text:

    checked: C:\Consonance\data\board.jsonl:65961-65963
      07:43:28.222Z chair  "keep-warm -> 12fb81f6 (committee) · 49 min since its last request started · context 370322 tokens"
      07:43:28.223Z chair  "keep-warm -> 12fb81f6: OWED, so this visit went as a work turn naming the action (D628)"
      12fb81f6 user        "[work turn — …] Lap L293: the pulse has you owing a hand-back (3 of 5 in). …"

The code path that sent it is `consonance/src-tauri/src/main.rs:15178-15190` (`keep_warm_send`):
- `read_owed_state()` runs `node consonance/tools/chain-status.js --owed-json`;
- that calls `owedVisit()` (`chain-status.js:1290`);
- which runs `collation()` (`chain-status.js:1122`);
- and `owed_work_text` (`main.rs:15336`) turns "B in owing" into the work turn.

**The pulse's verdict, replayed at that instant.** The lap ledger was cut at the work turn's timestamp, and `owedVisit` was run on
the cut ledger and the live board. `collation()` skips board rows later than `now`.

    node <scratch>\b-l295\replay_owed.js <scratch>\b-l295\lap_at_0743.jsonl 1796456608222
      (sha256 db0b53daf3fabea4… and b0d45ac62e6449ee…; the cut keeps 3,303 of 3,312 ledger rows, those with at <= now)
    checked: → 2026-12-05T07:43:28.222Z {"lap":"L293","holder":"panes","state":"owing","examined":5,"round":["A","B","C","E","P"],
              "owing":["A","B"],"in":3, … "pointers":{… "B":"exo_memory/handback/p-l292-r7car-B_2026-12-04.md" …}}

That is the work turn's "3 of 5 in". B's newest counted hand-back is the **L292** ring from 12-04 (board :65380,
`call_librarian B -> LIB [Received]`). It is older than both L293 dispatches, so B reads as owing.

**B's L293 dispatches** (the collation reads `chair injected … -> <id> [delivered …]` rows, `DISPATCH_RE`, `chain-status.js:742`):

    checked: board.jsonl:65652  06:28:37.619Z  chair injected … -> 12fb81f6 [delivered and received]: L293: the jack read, then the split read …
    checked: board.jsonl:65756  06:42:57.890Z  chair injected … -> 12fb81f6 [delivered and received]: L293 same lap: three items …

**B's two hand-backs for them.** Both went into the librarian's queue and were delivered to it:

    checked: board.jsonl:65708  06:35:00.051Z  QUEUED -> 0c0c0c0b (1 waiting, stamp=ready): L293 the jack read, pane B: exo_memory/handback/p-l293-jack-B_2026-12-05.md …
    checked: board.jsonl:65721  06:36:03.358Z  DELIVERED -> 0c0c0c0b [stamp=ready] [SUBMIT UNCONFIRMED …]: L293 the jack read, pane B …
    checked: board.jsonl:65813  06:54:04.924Z  QUEUED -> 0c0c0c0b (1 waiting, stamp=working): L293 second order, pane B: … (room b1511c25) …
    checked: board.jsonl:65823  06:54:40.943Z  DELIVERED -> 0c0c0c0b [stamp=ready] [SUBMIT UNCONFIRMED …]: L293 second order, pane B …
    checked: board.jsonl:65824  06:54:47.781Z  0c0c0c0b (the librarian's pane) user "[pane:B] L293 second order, pane B: …"

The second hand-back was delivered 11 min 43 s after B's newest dispatch, and 48 min before the work turn. 0c0c0c0b is
the librarian (`letters.json`: `0c0c0c0b-…-00000000115b` is "M", `LIBRARIAN_SID`, `chain-status.js:761`).

### Why the collation could not see them

- `pane_call_librarian_exec` (`main.rs:16840`) writes the row the collation reads only on the direct path:
  `call_librarian {letter} -> LIB [{receipt:?}]` at `main.rs:16880`.
  - When the librarian is busy, `gate_or_queue` queues the ring.
  - The function then returns at `main.rs:16867-16868`, before that row is written.
- The drain delivers the ring later (`drain_inboxes`, `main.rs:13833`). It writes `DELIVERED -> {pane} …: {label}` at
  `main.rs:13893-13900`. That row has the librarian's id and the preview, but not the sender's letter.
- The collation counts a hand-back only from:
  - `CALL_LIB_RE` = `/^call_librarian ([A-Z][A-Z0-9]*) -> LIB \[/` (`chain-status.js:748`, read at :1221-1231);
  - or a `committee`-role post from the pane itself (:1232-1234).
- The librarian's transcript row `[pane:B] …` has role `user` and is skipped at :1192.
- So **a hand-back that waited in the librarian's queue is never counted.**

**The re-send cleared it, and that confirms the cause.** At 07:43:46.788Z B re-sent the same pointer. The librarian was idle, so
the ring went the direct path and wrote the row:

    checked: board.jsonl:65968  07:43:47.128Z  call_librarian B -> LIB [Received]: "L293, pane B. This re-sends a pointer, with no new work …"
    node <scratch>\b-l295\replay_owed.js <scratch>\b-l295\lap_at_0743.jsonl 1796456628000
    checked: → 07:43:48.000Z … "owing":["A"],"in":4

Nothing else changed between the two replays. The ledger cut is the same. Only the one board row at 07:43:47.128Z falls inside `now`.

**How often rings take the queued path.** These counts cover the whole board, any sender, and are not attributed per lap.

    checked: grep -c '"text":"QUEUED -> 0c0c0c0b' board.jsonl → 383
    checked: grep -c '"text":"call_librarian [A-Z][A-Z0-9]* -> LIB \[' board.jsonl → 713

- inferred: many of the 383 are panes' hand-backs that the collation never counted. Each one can produce a false "owing" and,
  through D628, a false work turn.
- Not checked: how many of the 16 D628 work-turn rows on the board (`grep -n D628 board.jsonl`) came from this. That needs one
  replay per row, like the one above.

**A's "owing" at 07:43 is a second, separate thing.** A was dispatched for **L294** (board, 07:03Z, "L294 same lap: you take
piece 2 as well"). The collation counts every dispatch after the anchor whatever its lap, because dispatch rows carry no lap, so
L294's work counted against L293's round. This is noted, not traced further.

## Whether "paused" has a state to read

**The app.** The only pause in the keep-warm path is the per-seat off switch: `keep_warm_off_path()` = `<data>\keep-warm-off.json`
(`main.rs:15005-15007`, read at :15061).

    checked: ls C:\Consonance\data\keep-warm-off.json → No such file or directory
    checked: grep -n -i "paused\|RoomPause\|room_pause\|fn .*pause" main.rs → one hit, :15069, the off switch's own refusal text
    checked: grep -rln -i paused consonance/tools/*.js consonance/hooks/*.js → heavy-run.js, heavy-run.test.js (the lock, not the room)

So the app has no room-pause state, and no seat was switched off.

**The ledger.** The pause is prose in one row's `note`, and later rows go on dispatching:

    checked: C:\Consonance\data\lap.jsonl:3294  06:54:31.834Z L293 chain dispatched holder panes
             note "PAUSED (his 00:53, usage first): C writes where it stands and stops; B already done; A,E,P idle; no new track work"
    checked: lap.jsonl:3299, 3301  06:59:51Z, 07:03:42Z  L294 dispatched holder panes (A: the dial; A: piece 2 and landing)
    checked: lap.jsonl:3303        07:03:48.970Z L293 chain dispatched holder panes  note "C finishes least-steer, hands back, stops (replaces the 00:54 stop)"

At 07:43 the head lap was L293 (the replay's `"lap":"L293"`). Its newest row was :3303, and that row has no PAUSED word. So:
- a gate reading the note would have said "not paused" at 07:43;
- the chair's own pause row also says "B already done". The room knew B was not owing; the instrument did not.

**Earlier pauses are prose too.** The ledger has 17 rows matching /paus/i: "pause A", "paused at his leave", "pause (last usage)",
"pause lifted (his 06:53)" and others (L155-L157, L178, L187-L189, and L293's one row). The wording varies, and there is no field.

    checked: grep -c -i paus C:\Consonance\data\lap.jsonl → 17

## Proposals (not built; for the chair to assign)

1. **The count (the cause here).** The queued ring's delivery should write the row the collation reads.
   - Where: in `drain_inboxes`, after `DELIVERED -> …` (`main.rs:13893`). When the delivered text is a pane's ring (it starts
     `[pane:X] ` after the delivery stamp), also write `call_librarian X -> LIB [Received]: "<preview>"`. That is the shape
     `CALL_LIB_RE` reads, and `HANDBACK_PTR_RE` then still finds the pointer.
   - Do not count at QUEUED time: a ring that is withdrawn or never delivered must not read as a hand-back.
   - This is A's region (`gate_or_queue` and its callers, L295 piece 1), so it waits for A's piece, or goes to A.
   - The row that proves it: a `call_librarian` to a busy librarian, later drained, makes `owedVisit` read the pane as in.
2. **A pause the room can read, if the chair wants the packet's build.** A structured state that the chair's verb writes and
   lifts. Two options:
   - a `chain` value `paused` on the lap row;
   - a data-dir file shaped like `keep-warm-off.json`.

   Once that exists, the D628 change is one guard in `keep_warm_send` (`main.rs:15179`): no `owed_work_text` while paused. The
   packet's two rows then test it. Which form is a design choice. It should not be guessed from a `note` string.

## Corrections

None to earlier claims. One to my 07:43 reply: I said my earlier two rings "showed queued … with no delivery I could see". Both
were delivered (:65721, :65823). What I could not see was a `call_librarian B -> LIB` row, and that row is the one the pulse
reads.
