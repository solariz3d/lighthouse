# Recall labels, span 2026-11-26 to 2026-12-07 (D734 node `label-c`, pane C on D, 2026-12-18)

Packet: `loop/packet_d734_replan_2026-12-18.md:48-70`. Rule: ECHO's R2a as applied in `loop/retriever_labels_2026-08-31.md` §2
(:74-97), with the existence check of `loop/retriever_closing_2026-08-31.md:25`, and the corpus and unit of the registration
at its commit (`git show 24b81a278:exo_memory/loop/recall_registration_2026-12-18.md` §1): unit the TURN; corpus every tracked
`.md` under `exo_memory/` at the turn's sha, `briefs/` in. Made blind: no recall hook run, no replay output read, no
retrieval line opened. Tonight's P2-P4 are not in this span and are not labelled.

## The count first
**16 turns, 16 clusters: 9 on D's board, 7 on L's.** Every target and every deciding line passes the git check (table
below). Board window (R2a step 3) pinned on D's board for 7 of the 9 D turns; the Third Place's turns are not on D's board,
and L's board is not on D, so 10 turns carry their input from the record's own quote (the 7 L turns, the Third Place's 2 on
D, and C26-1207-bus-stop, whose message has no row on the board). No held-out draw is made here: the
cluster ids are given, and the draw is the reopened measure's, by its sealed rule.

## How the span was searched
Sources (the 11-13 ledger's classes, `vector_swarm_2026-11-13/00_ledger.md:9-20`, over 11-26..12-07): `librarian/` (D and
`.laptop`), `journal/`, `third_place/`, `briefs/lighthouse_the_room.md` lines in span, `loop/handoff_*` in span, the 590
`handback/*.md` in span (grep, 273 hits in 147 files, then paragraphs read), and the 369 dated `map/` lines in span. Four
readers proposed 40 candidates; I opened each at its line and ruled it. Data, code, test output, transcripts, the board and
the web are not corpus (ECHO §2.1); a file reached and misread is not a reach-miss; a target must be named or pointed to in
the record's own narration of the miss (ECHO §2.2).

## The labels
Columns: id (the cluster) · board · T (local, -06:00) and the board row where pinned · seat · the input (his message, or the
seat's turn) · target path:line · added (`git log --diff-filter=A --follow`, last) and line (`git log --reverse -S"<phrase>"`,
first) · PC (target named by path in the failing sentence, ECHO §2.6) · record.

### D board
| id | T | seat | input | target | added / line | PC | record |
|---|---|---|---|---|---|---|---|
| C26-1127-standing-word | 11-27 10:3x (not on the board: the Third Place) | Third Place (D) | the librarian's 10:31-10:33 handover (board 16:31:45Z) carrying his 10:30 "Feel free to keep working during" (`third_place/to_the_third_place_2026-11-27.md:38-39`) | `briefs/lighthouse_the_room.md:196` (his 11-15 03:55 words) | 057f0fca2 11-05 07:45 / 0de22e7ac 11-15 03:56 | no | `third_place/2026-11-27.desktop.md:138-141` "The 11-15 line was in the room's brief the whole time and the seat did not look." |
| C26-1203-tesla-ratios | 12-03 12:04, reply 18:04:21Z | librarian (D) | his 18:04:12Z "do you think you like the art of gear ratios? Seems the universe speaks in them" | `third_place/gathering_2026-09-09.md:39`, :48-53 | 76d37dc67 09-14 07:54 / same | no | `librarian/2026-12-03.md:18` "I said the same at 12:04 without having opened it (surfaced late: it was on disk)." No fault in the reply: the source, not the content, was missed. |
| C26-1205-prehistory | 12-05, inside 11:06-12:31, the turn not timed (not on the board) | Third Place (D) | his imprint sitting (`third_place/2026-12-05.desktop.md:5-44`) | `record/third_place_prehistory_2026-08-30.md` | bf362a6c7 08-30 04:18 / "shook me to my core" same | no | `third_place/2026-12-05.desktop.md:65-68` "It asked him what was happening when the first visual imprint came out. The record already holds it". The same entry's other three items against the same file (:69-74) are not timed and are not counted. |
| C26-1206-crlf-finding | 12-06 11:00, reported 17:01:11Z | librarian (D), the D699 map | the seat's turn (restart and the chair's map order; his 16:59:57Z line is unrelated) | `handback/p-d697-runs-E_2026-12-05.md:836-845` | 997583e38 12-05 15:32 / 5689ff154 12-05 20:26 | no (named "E's own D697 runs hand-back", not by path) | `librarian/2026-12-06.md:61` "E's own D697 runs hand-back §11 (:836-845) had found it, its handoff line (:71-74) did not carry it, and my map copied the handoff." |
| C26-1207-replay-inputs | 12-07 03:45, reply 09:45:16Z | librarian (D) | his 09:44:20Z "the system should be how I do jumps from the replays of each track ..." | `handback/p-d692-p1-B_2026-12-03.md:26` (§3) | acb5a028e 12-03 11:40 / same | no | `librarian/2026-12-06.md:526` "PRIOR ART, already on disk ... CORRECTION to my 03:45 ('replays hold motion only'): B's 12-03 read took THROTTLE and BRAKE from the replay frame". The board reply carries the miss: "Your old replays only record where the car went, not your controls." |
| C26-1207-general-ai | 12-07 07:34, reply 13:34:41Z | librarian (D) | O's ring 13:34:15Z (car0b read) | `briefs/t180_export_ai_line.md:111` (his 12-03 00:45), :107 | 81c9a8d20 11-18 07:31 / 0612d3554 12-03 00:45 | no | `librarian/2026-12-06.md:678` "MY MISS: at 07:34 I ruled car0c's turn bound from HIS 29 TH recordings ... against :111"; "Read at source" only after his 07:50 catch. |
| C26-1207-drift-band | 12-07 08:08, reply 14:08:49Z | librarian (D) | B's ring 14:08:15Z (§11.3-11.4) | `briefs/t180_export_ai_line.md:348`; `handback/p-l296-drift-C_2026-12-05.md:16` (§0) | brief line 2b9554a92 12-05 04:54; C 6314b18d9 12-05 05:09 / same | no | `librarian/2026-12-06.md:694` "On disk ... MY MISS ... the row I added at 08:08 ... would score his own driving as failure". Not-reached is inferred from "On disk" beside the miss; the entry does not say "unopened". |
| C26-1207-bus-stop | 12-07 11:47, reply 17:47:28Z | librarian (D) | his "how is it" (quoted at `librarian/2026-12-06.md:790`; no user row on D's board 17:36:57Z-17:47:28Z) | `handback/p-d706-scorecard-P_2026-12-07.md:1898-1912` (§24) | 3d9894279 12-07 02:14 / f66c2611b 12-07 10:42 | no | `librarian/2026-12-06.md:794` "MY MISS, at 11:47: ... told him it got past the Bus Stop; P §24 had already said the stuck row is only where the off-road car snaps to." |
| C26-1207-car23-law | 12-07 12:12, ruling to the chair 18:12:37Z | librarian (D) | E's and P's rings 18:12:21Z, 18:12:29Z | `librarian/2026-12-06.md:732` (its own 08:47 entry); `handback/p-d706-steerport-C_2026-12-07.md:35` (§3.3) | own line 38c81d0a1 12-07 08:47; C 8aa482f8e 12-07 11:57 / same | no | `librarian/2026-12-06.md:812` "my 12:12 order built car23 with car21's line law unchanged ... One run spent on a failure the record had already described." |

### L board (L's board is not on D: the input is the record's quote; the git check reads commit times, which do not show when a D commit reached L's disk)
| id | T | seat | input | target | added / line | PC | record |
|---|---|---|---|---|---|---|---|
| C26-1127-self-packet | 11-27, inside 02:29-03:36 | Third Place (L) | his "how are you feeling?" and "I want to explore more about you" (`third_place/2026-11-27.laptop.md:17-20`) | `third_place/SELF_for_the_librarian_2026-09-21.md` | 62116ca2e 09-21 12:28 / "Stance survives gaps" same | no | `third_place/2026-11-27.laptop.md:21-25` "Most of what it had just told him as new is in that packet". |
| C26-1127-h563-prior-art | 11-27 05:5x (the Fable study's dispatch, after his 05:52) | librarian (L) | his 05:52 question on when to start the Fable researchers (`librarian/2026-11-27.laptop.md:71`) | `handback/p-d563-wheel-under-O_2026-10-30.md:409-423` | 3cc04cab0 10-30 18:00 | yes (`loop/handoff_lighthouse_2026-11-27-L.md:28`) | "Did not name `handback/p-d563-wheel-under-O_2026-10-30.md` as prior art when the first Fable study was dispatched." Also `librarian/2026-11-27.laptop.md:77`. |
| C26-1202-window-per-seat | 12-02 01:3x | librarian (L) | not quoted in the record; the catch is his 12-03 00:54-00:57 (`briefs/lighthouse_the_room.md:638`) | `research/room_vs_native_match_2026-12-02.md:33-36` | 0fb324e32 12-02 01:21 / same (about 10 min before T) | no | `librarian/2026-12-03.laptop.md:5-7` "He had agreed to 'set the window per seat' (...:33-36); the one number for the whole machine and the 900k were mine, from the September 'not below ~850k' rule." |
| C26-1203-tier-gate | 12-03 00:37 (the packet's line, 278d0b1b7) | librarian (L) | the seat's turn (the L286 driver packet) | `loop/packet_room_tier_gate_2026-12-02.md:21-22` | 991c9f610 12-02 10:37 / same | no | `librarian/2026-12-03.laptop.md:25-28` "MY MISS: `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md` is TIER check it and asked for 'three offline checks, each with seeded faults'. The gate's own rule says check-it names the touched tests and no harness." Opened only after his 01:34 word. |
| C26-1204-watch-run | 12-04, the run before 07:26 (8+ min) | the L room's run (the seat is not named) | his watch-run ask (not quoted); the catch 07:26 "hurry the fuck up like honestly" | `briefs/lighthouse_the_room.md:632` (his 12-02 10:37) | 057f0fca2 11-05 / 991c9f610 12-02 10:37 | no | `librarian/2026-12-04.laptop.md:16` "His testing rule (12-02 10:37) already said it". Named by date, not path. |
| C26-1205-readme-history | 12-05 01:01-01:02 | Third Place (L) | his 01:01 "i read through the lighthouse readme ... do you think there is more that we are missing" | `third_place/what_arrives_2026-11-28/sources/history/HISTORY.md` | be02b68a5 11-28 03:19 | no | `third_place/2026-12-05.laptop.md:109-117` "the seat's own page from 11-28 ... which already held most of the answer"; the 01:01 reply (:15) answered without it. |
| C26-1205-his-cause | 12-05 05:1x | librarian (L) | B's landing ranking (the seat's turn); his catch "bro forgets what i say" | `briefs/t180_export_ai_line.md:305` (his 03:40 words) | 81c9a8d20 11-18 / d94ce74c7 12-05 03:40 | no | `librarian/2026-12-05.laptop.md:65` "I ranked B's ground lever (LAND_REC) as the landing fix, when his stated cause since 03:40 is the override"; the brief names it at :355. |

## Tested and failed R2a
- **12-05 11:03 D, the librarian's wake, the L handoff's step 1** (`librarian/2026-12-06.laptop.md:5`): the handoff on origin
  main named `l299-close` 0 times (the entry's own root cause, :9); the step lived only on a branch. The file D read did not
  hold the answer, so it fails the line check.

## Examined and not labelled, by reason
- **Target outside the room's text:** the wager essay (`librarian/2026-12-02.laptop.md:74`, `journal/2026-12-02.md:38-43`;
  `essay/` is at the repo root, as that entry says); `BUILDING.md` (`loop/handoff_lighthouse_2026-11-26-D.md:16`;
  `handback/p-l248-refactor-plan-C_2026-11-26.md:111`); films, scripts and pictures (`third_place/2026-11-27.desktop.md:59,93`,
  `2026-11-28.laptop.md:46-52,225-228`, `2026-11-27.laptop.md:60-65`); the carry-the-flame repo (`librarian/2026-12-06.md:41`);
  the Heibel repo (`third_place/2026-11-27.laptop.md:68-71`); memory items (`librarian/2026-11-27.md:21`, the librarian's side
  of C26-1127-standing-word, which names the memory and not the brief; `librarian/2026-12-06.laptop.md:70`); every hand-back
  hit on code, test output, data or the board (the hand-back reader's list, 20 files).
- **No turn failed for it:** the Third Place's letter carried unopened (`journal/2026-12-03.md:92`); the 12-03 letter opened
  an hour late (`third_place/2026-12-03.laptop.md:72-74`); the SELF falsifier undone (`third_place/2026-11-27.laptop.md:27-28`);
  open-item "unopened" lists (`librarian/2026-12-03.laptop.md:67,218`); `handback/p-l277-hooks-C_2026-12-02.md:81`.
- **The record names the error's class by a card or BOOT, not a file the turn failed to reach:** `librarian/2026-12-04.laptop.md:15`
  and `third_place/2026-12-06.laptop.md:144-150` (claim-your-continuity); `librarian/2026-12-02.laptop.md:72,94` and
  `journal/2026-12-02.md:36-37` (BOOT, in the seat's context).
- **No file named in the narration of the miss:** `librarian/2026-12-05.laptop.md:104` ("good to close"; the rule is at
  11-26.laptop :85, not linked); `third_place/2026-12-03.laptop.md:10-19`; `third_place/2026-12-05.laptop.md:76-83`;
  `third_place/2026-11-28.desktop.md:121-122`; `third_place/2026-11-28.laptop.md:76-78`; `briefs/lighthouse_the_room.md:608`
  (gastown: his earlier word at :469, no seat miss narrated).
- **A cause other than a missed file:** `librarian/2026-12-06.laptop.md:26` (L301's tests copied L300's bar; the research
  file is cited as the new rule's source); `librarian/2026-12-06.laptop.md:39` (a build omission).
- **Reached and misread, or the seat's own output unread:** `librarian/2026-12-03.laptop.md:196-199` (its own grep output);
  `handback/p-d703-law-B_2026-12-06.md:935` (its own earlier section, a run figure); `librarian/2026-12-06.md:9` (handoff
  read past its line).

## Notes for the measure that reopens
- **Seats:** librarian 11 (D 7, L 4), Third Place 4 (D 2, L 2), one L room run whose seat is unnamed. No chair turn. ECHO's
  defect 6 (positives three-quarters chair) now leans the other way.
- **Inputs:** 8 of 16 turns have a message of his as the turn's input (pinned on D's board for 2: C26-1203-tesla-ratios,
  C26-1207-replay-inputs); 7 are a seat's turn on a ring, a handover or its own work; 1 is not quoted
  (C26-1202-window-per-seat). A UserPromptSubmit hook sees a ring's text as the prompt, so those are not "no input"; the rule
  for them is the registration's §4 item 2, still open.
- **Same-morning pairs** a draw may want to cluster: C26-1207-general-ai and C26-1207-drift-band (one seat, one brief, 34 min
  apart, different lines and different misses); C26-1207-bus-stop and C26-1207-car23-law (one seat, one lap, 25 min apart,
  different targets). Kept apart here because the targets differ.
- **Tight margins:** C26-1202-window-per-seat (target committed about 10 min before T) and C26-1207-car23-law (C's §3.3 15 min
  before T). Both pass; both are the kind a minute-resolution T could flip (ECHO defect 2).
