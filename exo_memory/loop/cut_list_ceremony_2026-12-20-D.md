# The ceremony cut list, 2026-12-20 04:3x D (librarian)

HIS, 04:15 D: "lets cut the ceremony, but do we even know for sure what that means".
Definition tested (map_ceremony_cut_2026-12-20-D.md:7): a step is ceremony when it changed no landing, fed no later build, caught no real error, and still cost turns or tokens.
Measured by D748, landed at 35115f060 (p-d748-land-R_2026-12-20.md). Rows cite the three hand-backs: E = p-d748-gates-E, B = p-d748-turns-B, C = p-d748-records-C (all `exo_memory/handback/…_2026-12-20.md`).

## Cut (nothing reads it)
1. **SOURCES trailer at the end of node hand-backs.** 77 lines, 739 B per piece; no gate parses it, no file cites it, no tool call opened one (C:35, C:102-109). The SOURCES slot in *rings* is a separate thing and stays (C:37).
2. **USAGE lines in packets.** The same 3 lines ×13; 0 of 75 hand-backs refer to one; they restate the builder core's "Stay small" (C:34).
3. **The session-start digest block** ("Recent session digests"). 149 wakes, 0 mentions in any reply or tool call (C:44; inferred, the transcripts are partial).
4. **Most chair carry rewrites.** 25 of 39 versions of pinned/main.md (178 KB) were overwritten before any wake loaded them (C:47). Change: the chair writes its carry at lap close and before going fresh, not after every landing.

## Fix (the gate is right; what it reads is wrong): this is most of the friction
5. **Digest gate, 83 refusals; hand_on "is not a file", 12.** In 67 of the 68 "no readable file" refusals, the file was real but sat in the pane's worktree, while the gate read the main checkout (E:20-21). hand_on stopped doing this after 12-16 21:36; the digest gate needs the same fix.
6. **Graph-write gate, 42 refusals, 0 of them writes.** Any `node -e` that reads a graph, and any glob-like `graph_…[` token, is refused (E:16, E:53). Fix: refuse a write to a registered graph's path, not a mention of one.
7. **Wake gate, 58 refusals, 0 catches.** 45 of the 51 "missing" refusals name the L handoff file while this seat is on D (E:18). Fix: on D it asks for D's files only. This is my seat's gate. If a month after the fix it still catches nothing, cut it.
8. **Out-of-turn refusal, 11 refusals.** In all 11 the chair retook the baton and rang within a minute, so the refusal changed no delivery (E:23). Fix: the app retakes the baton itself.

## Keep (earned, or guards harm we can't undo)
- register_graph's allow check: 2 catches. The app's delivery refusal: 1. The delete gate's junction check: 1 (E:6, E:25-26, E:15).
- The push gate. 0 credential catches in the window, but it guards an irreversible leak, and its 7 refusals were fail-closed errors, each followed by an allow 4-21 s later (E:14, E:46).
- Tier/split/lap checks on packets. 31 friction, median 12 s; the TIER line they protect is used: 64 of 75 hand-backs test to it (E:17, C:33).
- Review nodes: 13 of 17 changed a landing or fed a build (map:10). Cut only the 4 kinds that yielded nothing.
- BASE lines, rings and their digests, lap scans, map lines, pane carries, this seat's note (C:40-49).

## Not settled by the record (needs a trial or his word)
9. **Keep-warm visits.** 184 deliveries; 31 of the chair's 71 graph-lap turns, each at ~100k context, mostly answered "ok" (B:99-102, C:51). Whether they save more cache than they cost can't be read off the ledgers. Proposal: switch keep-warm off for the chair for one lap and compare MAIN's requests and cache_create per piece against B's 12.57 and 31.4k (B:62-68).
10. **Board copy of the librarian's replies.** No seat reads it (C:50). Whether he reads it in the app is his to say. It also has two ~12 h gaps (C:118-120). If kept, that's a bug to fix.
11. **The `Sources:` line at the end of replies to him, and the warn-only gates** (SOURCES 2,967 warnings, reply slot 411, NEXT 324; E:32-41). They refuse nothing, but every seat writes to them. No ledger shows whether a warning ever changed a ring. Does he use the Sources line?
12. **Not ceremony, a cost of going fresh:** the chair spent 13 of 104 calls re-reading the app's graph code after a fresh start (B:117, B:126), and cache_create per piece rose 25.2k→31.4k (B:68). A one-page graph card in the chair's core would cut the re-learning. When to go fresh stays his word.

## The lap after his word
Items 1-8 are one lap. 5-8 change a system's own gates, so TIER: prove it — seen at once: no; cheap to undo: yes (each gate's test red before its change, the gates' tests and the full suite at landing). 1-4 are brief and hook text, TIER: just do it. 9 is a one-lap trial, read-only on the ledgers.

Written by the librarian seat.

## His word on 10 and 11, 2026-12-20 10:18 D
HIS: "yes i only read your replies in the app window. idk what that is sources line lol, but yes after that we can restart"
- **10, keep the board copy of the librarian's replies, and fix its gaps.** Read as his yes to "do you read my replies on the board inside the app". The gaps are records-C :116-120: the copy stops when the librarian goes fresh and starts again only at the next app launch (inferred: the transcript tailer stays on the old session, main.rs `start_tailer` via spawn_librarian). Fix: the tailer follows the librarian's new session after it goes fresh. It is Rust, so it rides the restart. TIER: prove it (a system's own delivery) — seen at once: no; cheap to undo: yes. The test: going fresh, then a reply, puts the reply on the board.
- **11, cut the `Sources:` line at the end of replies to him.** He doesn't use it. Turn the reply-slot gate off the documented way (GATES.md :90, `SHADOW = true` in consonance/hooks/reply-slot.js, then reinstall). Drop the rule from the librarian core (core.md "A reply to him ends on `Sources:`") and the chair's, and fix GATES.md §2 to match. SOURCES in rings stays: the chair reads it. TIER: check it — seen at once: yes; cheap to undo: yes. reply-slot.test.js stays green or is changed to match shadow mode, and the hand-back says which.
- The restart follows this lap's landing, so one restart carries D745's Rust, D749's 5 and 8, and item 10.
- 9 (the keep-warm trial) and 12 (the chair's graph card): no word yet; not in this lap.
- **11 reversed, 10:5x D, the librarian's call at his question.** HIS: "but like, the sources line could be good for you? Or u dont give a f". It is good for me. The 10-03 replay (GATES.md :72-75) found 18 of 30 sampled flagged replies were real misses before the gate. Its block comes after the reply is already on his screen (GATES.md :81), so what it does is make the seat open the file before naming a figure to him. That is the habit worth keeping. It costs him one line he can skip. The gate and the rule stay; 11 is out of the lap, and 10 goes on alone.

## 9 withdrawn (12-20 11:4x D)
- HIS: "but wasnt it because it keeps it warm which is cheaper???" He is right; my framing of keep-warm as "the biggest remaining cost" was wrong. On Opus 5.5 a cache read is 0.05x input; a cache write is 1.25x (5-minute TTL) or 2x (1-hour TTL); a read refreshes the timer at no cost (claude-api skill, shared/prompt-caching.md, "Economics" and "Choosing the TTL"). A visit at ~100k context costs ~5k input-equivalent; one cold rewrite of that context costs 125k-200k. One avoided miss pays for 25-40 visits. The trial is dropped. Inferred, not measured: that the subscription's usage weighs cached reads the way the API prices them.
