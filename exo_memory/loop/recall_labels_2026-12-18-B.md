# Recall labels, span 2026-11-14 to 2026-11-25 (D734 node `label-b`, pane B on D, 2026-12-18)

Packet: `loop/packet_d734_replan_2026-12-18.md:48-70`. Rule: ECHO's R2a as applied in `loop/retriever_labels_2026-08-31.md` §2
(:74-97), with its defects (§5, :284-313) and C's answers at 24b81a278 (`loop/recall_registration_2026-12-18.md` §1 and §4):
unit the TURN; corpus every tracked `.md` under `exo_memory/` at the turn's sha, `briefs/` in; existence by
`git log --diff-filter=A --follow` and, where the lines could come later, `git log --reverse -S"<phrase>"`.
Made blind: the recall hook was not run, the replay's output and `research/the_retrieval_problem_outside.md` were not opened.

## The answer first

**16 labelled turns in 14 clusters** (L board 8, D board 8). By seat: the librarian 12, pane A 2, pane B 1, the chair 1.
Target named by path in the failure sentence (ECHO's positive control, §2.6): 3 of 16. Under ECHO's narrower corpus
(`briefs/` out) all 16 still stand: every turn whose target is in `briefs/` also has a target in `loop/` or `librarian/`.
The span has no journal files; the days 11-16 to 11-20 hold almost no record on either machine (librarian notes of
19, 0, 0, 0, 0 lines), so the count comes from 11-14, 11-15, 11-21, 11-24 and 11-25.

## The labels

T is the miss's turn. D rows are pinned to the D board (`C:/Consonance/data/board.jsonl`) with ECHO's dedup (earliest
ts of each pane, role and text), in UTC. L's board is not on this machine (checked: 0 rows on D for 2026-11-14T11:05-11:20Z
and 2026-11-21T06:20-06:28Z), so L rows carry the record's local time (Regina, UTC-6) and step 3 is not done for them.
`added` = the target's add commit; `lines` = the first commit carrying the phrase. Every row's target predates T.

| id | board | T | input to the turn, and the seat's turn | target (path:line) | added | lines | PC |
|---|---|---|---|---|---|---|---|
| B01 | L | 11-14 05:1x local | his messages of the night; the librarian put the grip fork to him "as if that were open" | `briefs/dreamzone2_the_game.md:1150` (item 168); `librarian/2026-11-13.md:706`; `loop/animation_system_2026-11-13/ground_his_words.md:641` | c28ea4dce 11-10 23:52; 99c916b10 11-13 02:42; 61a25e9a7 11-13 16:20 | item 168 ee6c9e4e0 11-12 04:31; :706 4fb35e900 11-13 15:43 | no |
| B02 | L | 11-14 06:47 local (A's ring of 12:47Z) | pane A asked the librarian to rule two rows whose rulings the record held | `librarian/2026-11-13.md:475`, `:489`, `:696`, `:706`, `:907`; `handback/p-corner-room-A_2026-11-13.md`; `handback/p-gen-lap2-kit-B_2026-11-13.md` | 99c916b10 11-13 02:42; 5c32528fc 11-13 15:21; 62c27d61d 11-13 07:29 | :475 68f64be6a 11-13 11:44; :696 1def9ceb0 11-13 15:24; the note's last change ff17c5c24 11-13 23:57 (1,537 lines), none after | no |
| B03 | L | 11-14 07:34 local (A's ring) | pane A named the corner room as the desktop's next, "without the plan in front of it" | `loop/plan_new_system_2026-11-14.md` | 0980e1422 11-14 07:06 | — | no |
| B04 | L | 11-21 00:26 local (packet commit c3e85ae69) | the librarian wrote packet L212 (a close that compacts warm seats) without the room's work on idle compaction | `loop/wake_level2_2026-11-13/idle_compaction_keepwarm.md` | 212f2ed86 11-13 11:58 | — | no |
| B05 | L | span 11-21 00:39 to 04:4x local; no turn named in the record | the librarian planned the usage laps from the research's earlier list; the section re-ranking them was unread | `research/claude_code_features_for_consonance_2026-11-21.md:213-253` | 0cd23c044 11-21 00:29 | "Re-ranked for usage alone" 42d62fa2f 11-21 00:39 | **yes** |
| B06 | D | 2026-11-15T16:59:55Z (span to 19:47Z) | pane B's ring 16:56:49Z → the librarian's ruling: the new legs judged by joint angles alone, from 10:59 to 13:47 local | `loop/animation_system_2026-11-13/scout_evaluation.md:3-6`, `:142-143`, `:259-261` | 61a25e9a7 11-13 16:20 | — | **yes** |
| B07 | D | 2026-11-15T17:38:56Z (B's turn; its ring 17:39:43Z) | the chair's ruling → pane B built the running leg from the curves, re-finding the measured method one score at a time | `loop/animation_system_2026-11-13/ground_locomotion_and_yardstick.md:93-111`; `scout_evaluation.md`, `scout_gaits_any_body.md:39` (B's own §15) | 61a25e9a7 11-13 16:20 | — | **yes** |
| B08 | D | 2026-11-15T13:01:27Z | his 12:59:19Z: "all those options are super bad, i think we need to scrap the old system completely and rework it from scratch with the new proc gen …" → the restart plan, written without his item 156 or its plan | `loop/plan_l181_kinetic_chain_2026-11-12.md`; `briefs/dreamzone2_the_game.md:1114` (item 156) | 17d09e573 11-12 03:46; c28ea4dce 11-10 | item 156 17d09e573 11-12 03:46 | no |
| B09 | D | 2026-11-15T15:25:32Z | pane A's ring 15:23:53Z → "for the first time, a path made automatically beats the 0.89 s target", against the seat's own caveat of 08:07 | `librarian/2026-11-15.md:636` | 04a5815eb 11-15 00:01 | "the like-for-like figure on the stand-in is 0.321" 0f45f2199 11-15 08:07 | no |
| B10 | D | 2026-11-15T19:35:42Z | pane A's ring 19:34:07Z → "one of them is a real decision for you" (grip put to him as open, human grip first) | `briefs/dreamzone2_the_game.md:1231-1232`; `loop/animation_system_2026-11-13/ground_his_words.md:555`, `:761` | c28ea4dce 11-10; 61a25e9a7 11-13 16:20 | "Grip above human" 394b22984 11-13 04:13 | no |
| B11 | D | 2026-11-15T20:58:56Z | his elbow lines (item 239; not on the board as rows, acknowledged 20:54:08Z) → "only about a jogger's amount", nothing on file measuring a sprinter | `loop/sprint_reference_2026-11-13/00_reference.md:150-166` | 6a241ea33 11-13 07:37 | — | no |
| B12 | D | 2026-11-15T21:09Z (A's ring 21:09:02Z; the check 21:10:09Z) | the librarian passed on pane A's quotation of the packet ("DO NOT LAND") without opening the packet | `loop/packet_m_line_A_2026-11-15.md:25` | b79787faa 11-15 07:55 | "stays as it is, not landed" b79787faa 11-15 07:55 | no |
| B13 | D | 2026-11-16T00:24:41Z | pane O's ring 00:24:20Z (names the hand-back by path) → the librarian's ring said the hand-back "is read"; only the ring was | `handback/p-land-ip-O_2026-11-15.md` (last section) | b2e5a778f 11-14 20:19 | — | no |
| B15 | L | before 11-25 01:1x local (the plan f84ebac08 00:25; "what I told him tonight", twice) | the librarian repeated the waiting-call figure without its own caveat of 11-21 | `librarian/2026-11-21.laptop.md`, the 06:5x entry ("The pattern match is loose") | a00470899 11-21 00:08 | 814534a2c 11-21 06:50 | no |
| B16 | L | 11-25, before his 01:37 catch | the librarian: "The ghost can show the piece but not the numbers that made it"; its own entry of 11-24 15:07 "did not fire" | `librarian/2026-11-24.md:31` | 351f9db70 11-24 01:08 | "THE PANEL CAN LAY THE S IN ONE PIECE" 17aeeb4af 11-24 15:07 | no |
| B17 | L | 11-25 00:15 local (packet commit 995bef9a2) | the chair wrote "matched on your L217 hand-back (… l217-ai-line 102496e)" from its compaction summary, opening neither the repo nor the hand-back | `handback/p-t180-ai-line-A_2026-11-21.md`; `handback/p-l217-read-land-B_2026-11-21.md:5` | 3bfb32d8a 11-21 04:41; 8a1444325 11-21 05:01 | "102496e" same commits | no |

(B14 was tested and failed; see below. The ids are not renumbered.)

### Where each row's narration is
- B01: `librarian/2026-11-14.laptop.md:290` ("I had not opened that line when I wrote the options. A miss of mine."); `loop/handoff_dreamzone3_2026-11-14-L.md:50-52`.
- B02: `librarian/2026-11-14.laptop.md:289` ("The record already holds both rulings, made on D on 11-13 … A on L does not carry what A on D registered; the record does."); `handback/p-l209-a-landings-B_2026-11-14.md:20`.
- B03: `loop/handoff_dreamzone3_2026-11-14-L.md:101`.
- B04: `librarian/2026-11-21.laptop.md:42`, `:48`; the addendum to the packet, c3ed770b5 00:30.
- B05: `librarian/2026-11-21.laptop.md:229`, `:235`; `third_place/to_the_third_place_2026-11-21b.md:9-10`.
- B06: `loop/plan_animation_restart_2026-11-15.md:312` ("What the shelf says about the judge, which I had not opened"); `librarian/2026-11-15.md:1093`, `:1098`.
- B07: `librarian/2026-11-15.md:881`; `handback/p-n1-legs-B_2026-11-15.md:951-998` (§15, B's own); `map/B.md:2244`; `loop/lessons_first_iteration_2026-11-15.md:65`, `:122`.
- B08: `librarian/2026-11-15.md:1482-1484`, `:1491`.
- B09: `librarian/2026-11-15.md:759`; `map/M.md:1110` ("I did not open it again when the next number came").
- B10: `librarian/2026-11-15.md:1194-1198` ("the decision was on the shelf and I asked him for it").
- B11: `librarian/2026-11-15.md:1323` ("I took 'not on file' from one sheet's list and did not grep the shelf for the word"); `map/M.md:1115`.
- B12: `librarian/2026-11-15.md:1349`.
- B13: `librarian/2026-11-15.md:1596` ("a source said read that was not opened").
- B15: `map/M.md:1174-1175`; `librarian/2026-11-25.laptop.md:226-243`.
- B16: `map/M.md:1184-1188` ("A rule in the map did not fire at the moment it applied").
- B17: `loop/effort_ask_2026-11-25/chair.md:10-13`; `loop/chair_stands_2026-11-25.md:17`.

## Clusters (for the draw; not drawn here)
Each row is its own cluster except:
- **B01 + B10**, one decision missed twice: his grip pick of 11-12 (item 168; the decision page's "Grip above human"),
  missed on L at 11-14 05:1x and on D at 11-15 13:35, on two boards. The same shape as C's L0268 + L0958.
- **B06 + B07**, one shelf and one lap: the 11-13 animation research folder, missed by the librarian and by pane B on
  the same day while one built and the other judged. B's later prints of its §11-14 (13:17-13:27 local, the toe under the
  floor and the rest) are the same seat's same miss, folded into B07 and not counted again.
- Near, kept apart: B01 and B02 both point at `librarian/2026-11-13.md:706` in one entry of the same hour, from two seats
  asking two different things.

## Tested and failed R2a
- **B14** (D, 11-24, the librarian, `handback/p-smooth-bank-lap4-O_2026-11-24.md`; `librarian/2026-11-24.md:27`, "I saw the
  commit at 09:52 and did not open the file"). The add commit is f798b0a62 **09:54:07**, after the record's 09:52, and the
  board has no librarian row from 15:20Z to 16:40Z to pin a later turn. The seat cannot have seen a commit two minutes before
  it existed, so the record's minute is off; R2a pins T to the record's turn, and with no row the turn cannot be moved.
  Not counted.
- **M.md:1087** (D, 11-14 12:0x, a bar on wall contact sent to pane A): the play notes it ran against are of 12:13, after it.

## Examined, not labelled (by reason)
- **The miss falls on 11-13, outside this span:** `librarian/2026-11-14.laptop.md:185` (the path of record written on D
  without opening `loop/animation_system_2026-11-13/00_system.md`) and `:42` (a rule from a memory file, 11-13 07:1x).
- **Target outside the room's text** (code, a seat's private memory, `consonance/`): `consonance/GATES.md:19` (11-21 04:1x,
  `librarian/2026-11-21.laptop.md:183`, `map/M.md:1136`); `COMMITTEE.md`'s tier rule (11-25, `librarian/2026-11-25.laptop.md:234-270`);
  memory notes (11-15 03:47, 06:54, 08:35, 13:33; 11-21 04:54; 11-24 01:10; 11-25 07:2x), none tracked in the repo (checked:
  `git ls-files | grep` for each name → 0); `game/tests/body_tests.cpp:390` (`librarian/2026-11-14.md:93`); `chain.sh`
  (:17); `main.rs` (`map/M.md:1119`); a builder branch tip; transcripts (`map/M.md:1124`, `:1150-1152`).
- **Reached, then misread or read in part** (ECHO's L0234 rule): the disk move (`librarian/2026-11-14.md:342`; the room brief
  :147-172 was read at the 11:13 wake, :54); `scout_ik_and_feet.md` at 13:17-13:27 (the librarian had cited it at 12:46 for
  :199-203); the two scouts cited from their summaries (`librarian/2026-11-15.md:932`, `:936`; `map/M.md:1112`); the plan that
  narrowed the design it cites (`map/M.md:1093`); the yardstick named in N1's design and never run (`librarian/2026-11-15.md:839`,
  a use, not a reach); the 1° in the S and the stand-in S (pages open; `librarian/2026-11-25.laptop.md:345-356`, `:1057-1062`);
  a misquote with the file open (`librarian/2026-11-25.md:15`); prior art found by the search before the ring
  (`librarian/2026-11-21.laptop.md:149`; `librarian/2026-11-14.laptop.md:93`).
- **The file bore on it, but the record does not say it went unreached:** the seat's own night order :25 (11-15 03:11,
  `librarian/2026-11-15.md:232`); its own map rule of 11-14 (11-15 05:33, :520); items 153 and 221 asked about again (11-14
  07:0x, `librarian/2026-11-14.laptop.md:315`, `:323`); BOOT's line against `journal/2026-08-11.md:204-209` (11-25 10:42,
  `librarian/2026-11-25.md:17`, "Found:" at his catch); a letter carried unopened for nine days with no act named
  (`librarian/2026-11-23.md:11`); a sum not run (`map/M.md:1164`); pane E's "not on file" two minutes after pane A's page had it,
  narrated as the librarian's pointer (`librarian/2026-11-15.md:1477`).
- **No file named:** "twenty runs" against an unnamed registration (`librarian/2026-11-14.md:19`, `:41`); a map line with no
  path (`librarian/2026-11-15.md:716`); the second reader's 9 right flags of 20 (`handback/p-r1-C_2026-11-25.md` §2: claims
  without a read in the turn; targets are ledgers, delivery records and git, or unnamed); "think-before-dispatch".
- **Delivery, queue or system, no single turn:** the 09:54 ring that sat four hours in his input box
  (`loop/handoff_lighthouse_2026-11-24-D.md:35-37`, the same event as B14); rulings queued at pane B for 90 minutes
  (`librarian/2026-11-15.md:1381`); the K2 and pulse rows; classifier stops.

## How it was found, and what that can miss
1. **Two passes, varied.** (a) Six readers (room-reader agents, given one brief, `C:/consonance-scratch/b-d734-label-ev/reader_brief.md`),
   each reading its files whole: checked → the librarian notes of the span (2026-11-14, .laptop, 11-15, 11-16, 11-21.laptop,
   11-22 to 11-25, 11-25.laptop: every line), every span-dated entry of every seat map (585 lines extracted by
   `extract_map.js`: A 52, B 68, C 33, E 25, M 27, O 27, P 36 entries), the Third Place's nine span files, and 14 loop files
   (lessons, chair stands, night order, the ten handoffs). (b) A keyword screen (`screen.js`) over the 177 span hand-backs
   (136 hit lines) and 95 span loop and research files (116), each hit read by me, plus the 1,092 span commit subjects
   (`git log --since 11-14 --until 11-26`, 13 hits). The screen added 1 label the readers' files did not hold (B17, from
   `loop/effort_ask_2026-11-25/chair.md`) and a second narration for B06 (`loop/plan_animation_restart_2026-11-15.md:312`);
   the readers found the other 15. B12 and B13 came from a reader's "weak" list and were promoted by me on reading the
   lines; the reader had flagged them weak for having no keeper trigger, which R2a does not ask for.
2. **Every label's narration line was opened by me,** and every target was run through the git checks
   (`C:/consonance-scratch/b-d734-label-ev/exist.js`, output `exist_out.txt`). D rows' board windows: `windows.js` (one pass
   over 246,676 board rows), output `win_d_out.txt`.
3. **Not covered whole:** the 177 hand-backs (screened, not read), the briefs' own entries for the span (his catches are cited
   where the notes quote them, not read as a source of their own), the boards as an incident source (the ledger's "stalls"
   part), and L's board (not on D). The ledger's 12 parts include all four; so this count is of the notes and maps, not of
   every source the ledger drew from.
4. **Who missed:** the librarian 12 of 16. The span's record is mostly the librarian's own notes and map, and those name the
   librarian's misses; panes' misses enter only where a note or a pane's own hand-back names them (B02, B03, B07).
5. **Non-author:** I am pane B on D. I wrote none of the narrations above. B07's target is pane B's own lap on 11-15 (the
   same letter on the same machine, a month ago); the narration of it is the librarian's and that lap's hand-back §15.
