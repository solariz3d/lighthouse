# The recall population, counted (D734 node `count`, pane B on D, 2026-12-18)

Packet: `loop/packet_d734_recall_2026-12-18.md:40-43`. Map: `loop/map_recall_lighthouse_2026-12-18-D.md:36`.
Source counted: `loop/vector_swarm_2026-11-13/00_ledger.md` (1,123 rows, L0001..L1123, dated 2026-06-30 to 2026-11-13).
Rule: ECHO's R2a as applied in `loop/retriever_labels_2026-08-31.md` §2 (:74-97), unit = the TURN
(`relevance_retriever_registration_2026-08-30.md:340`). Bar: `retriever_closing_2026-08-31.md` §3 (:80-129).
This file counts. It does not rule on pooling (condition B) and does not draw the held-out set; both are C's.

## The answer first

| | strict (ECHO's corpus: briefs, code, data, transcripts out) | map's corpus (`briefs/` in, map :21) |
|---|---|---|
| L board, ledger turns | **5** | 6 |
| D board, ledger turns | **8** | 10 to 12 |
| ledger, both boards | **13** | 16 to 18 |
| + ECHO's 08-31 set (L board, 13 turns, 9 clusters) | **26** (L 18, D 8) | 29 to 31 (L 19, D 10-12) |

The §3 bar is ≥25 HELD-OUT turns (about 50 labelled) at d = .35; ≥17 (about 34) at d = .50; ≥35 (about 70) at d = .25.
**No board meets it, and neither does the pool, under either corpus.** A held-out half of the pooled maximum is about 15 turns:
§3's table gives P(≥7 discordances) = .13 at n = 13 and .58 at n = 20, both at d = .35. Even all 31 pooled turns held out
with no dev half would need d = .35 or better to pass, and §3 has no design with no dev half.

## The labelled turns (row ids, for C's draw)

The miss's board is the machine of the seat that made the miss (the row's machine field, corrected from the primary where
they differ). `added` = `git log --diff-filter=A --follow --format='%h %ci' -- exo_memory/<path> | tail -1`, run
2026-12-18 on D. `lines` = `git log --reverse -S"<phrase>"` where the relevant lines could postdate the file. PC = the target
named by path in the failure sentence itself (ECHO §2.6).

### L board (5 strict, +1 briefs)
| row | date, time (local) | seat | target not reached | added (pre-dates T) | PC |
|---|---|---|---|---|---|
| L0088 | 08-31 | librarian | its own WRONG #18, `librarian/2026-08-25.md` (same two pulses) | e60b072a3 08-25 00:43 | no ("my own WRONG column") |
| L0185 | 09-07, before 03:30 | librarian | his order, `librarian/2026-09-06.md` / `journal/2026-09-06.md` | 16d2afc2f 09-06 00:33; lines 1f0904737 09-06 01:01 | no ("on disk since 09-06 01:00") |
| L0268 | 09-20 04:46 | Third Place (on L: 0150f60b9 subject) | `loop/retriever_closing_2026-08-31.md` (the line it cited, SPINE :79, was stale) | 9384b1d53 08-31 05:13 | yes (`librarian/LEDGER.md:280-287`) |
| L0645 | 11-04 | Third Place (on L: 105ccfd2c) | `record/trust-the-first-attention.md` | b34a70170 07-07 04:47 | yes (`third_place/2026-11-04.md:43`) |
| L0887 | 11-11 about 02:4x to 03:4x | Third Place (on L: b8e4fc33c) | `third_place/to_the_third_place_2026-11-11.md` | 422459ecc 11-11 01:57 | yes (`third_place/2026-11-11.md:214`) |
| *L0650* | *11-05* | *librarian* | *`briefs/t180_second_bank.md:23`, `briefs/lighthouse_the_room.md:149-150`* | *f63412e68 11-04 07:34* | *not checked (`librarian/2026-11-05.md:24-25` not opened)* |

### D board (8 strict, +2 to 4 briefs)
| row | date, time (local) | seat | target not reached | added (pre-dates T) | PC |
|---|---|---|---|---|---|
| L0282 | 09-22 09:2x | librarian | its own 08-25 predecessor entry, `map/M.md` | 5bfcde906 09-01 07:31 | no ("this entry's 08-25 predecessor", `map/M.md:961-962`) |
| L0449 | 10-26 | Third Place | `third_place/2026-09-07.md` (the dream, asked about as new) | 76d37dc67 09-14 07:54 | no ("the 09-07 note") |
| L0584 | 11-02 | the 11-02 room audit's author | `loop/chunk3_scores_2026-10-03.md:36` (30 flags scored) | 7ecf979c5 10-03 04:43 (audit 2f3048b14 11-02 17:57) | no (named at the catch, `handback/p-d627-p1-flags-P_2026-11-03.md:60`) |
| L0788 | 11-10 | D's handoff writer (inferred: D's librarian) | `loop/handoff_t180_2026-11-07.md` (L's open list) | dfef5acb7 11-07 07:48 | yes (`librarian/2026-11-11.md:7`) |
| L0797 | 11-11 10:0x | librarian (the D652 plan) | `handback/p-l161-look-E_2026-11-11.md` (+ his item 23 in `briefs/`) | c0acba9a7 11-11 02:53 | yes (`librarian/2026-11-11.md:77`) |
| L0958 | 11-12 by 02:37 | the wake plan's author | `loop/retriever_closing_2026-08-31.md` / `research/the_retrieval_problem_outside.md:233-238` | 9384b1d53 08-31; 8099b9866 08-30 | yes (`room_better_2026-11-13/in_wake.md:114-116`) |
| L1006 | 11-13, dispatch 08:46 | librarian (wake) | `librarian/2026-11-12.md` and its own 07:3x line in `librarian/2026-11-13.md`; handoff read through a 260-char cut | 98871894a 11-11 21:16 | no (named at the re-read, `librarian/2026-11-13.md:401`) |
| L1075 | 11-13 | Third Place | `handback/p-l165-render-C_2026-11-11.md:176-180` | b0e3cd8bf 11-11 07:38 | no ("the room's handbacks", `third_place/2026-11-13.md:413-415`) |
| *L0795* | *11-11 08:3x* | *librarian* | *`briefs/dreamzone3_design.md`* | *758c58df8 11-11 06:33* | *yes (`librarian/2026-11-11.md:63`)* |
| *L0806* | *11-11 15:45, 17:44, 17:53* | *pane E (three hand-backs, one carried error: 1 to 3 turns)* | *`briefs/dreamzone2_the_game.md` items 52 and 86* | *item 52 lines b9eca772b 11-11 06:07; item 86 is 15:42, 3 min before the first sheet* | *no* |

Rows in italics count only under the map's corpus (briefs in). Clustering C may want: L0268 and L0958 are the same stale
line (SPINE :79) reaching the same target three months apart on two boards; L0788 and L0797 both cross machines (an L file
missed by a D seat), so they carry condition B's independence question inside a single board.

## Tested and failed R2a (the git check, step 2)
- **L0396** (D, 10-13, Third Place, its own 10-10 entry) and **L0410** (D, 10-16, its own 10-14 entry):
  `third_place/2026-10-10.md` and `2026-10-14.md` were first added at b5d0db927 **2026-10-19 07:58**, after both misses.
  The files may have sat on disk uncommitted; R2a's check is git, so both fail (as ECHO's one failure did, its §4).
- **L1010** (D, 11-13 09:09, librarian, "the critic hasn't been run"): the file existed (abf2390da 07:38) but the lines
  saying the critic ran came in at 4af03c66c **09:12**, three minutes after the miss (`-S"critic"`: 07:38, 08:03, 09:12;
  the run began 09:02). Fails at line level.

## Examined, not labelled (by reason)
- **Target outside the room's text** (ECHO §2.1): L0266 (`loop/run2/rig/briefs.js`, a rig script), L0775 = L0779 (one event;
  the read sat in `Desktop/t180-track-builder/reads`), L0833 (stage 8 of the data), L0419 (`prism.js`), L0212, L0467, L0489,
  L0525, L0557, L0569, L0613, L0629, L0634, L0657, L0699, L0700, L0728, L0793, L0908, L0930, L1002, L1119, L1071 (web), L0310
  (transcript), L0107 (Main's private memory tier).
- **No file named in the record** (§2.2): L0019 (already ECHO's C08/C09, not counted twice), L0041, L0050, L0263, L0341,
  L0346, L0376, L0462, L0551, L0599, L0633, L0653, L0723, L0724, L0927, L0959, L1009, L1077, L0109 ("the
  ledger", unnamed; `journal/2026-09-01.md:167-170`), L0043 ("the pre-correction carrier").
- **The file was reached and misread or misfiled, not missed:** L0098 = L0106 (its own handoff, filed "in no order"),
  L0110 (wrong source quoted), L0262 (presence read as delivery), L0234 (read the sitting, skipped :386-418: a partial reach),
  L0598 (the card "read that morning": reached and not used, the composition wall, map :20), L0962, L0659 (E's item 2 named
  the other design; no reach-miss narrated, `librarian/2026-11-05.md:123`), L0778 (the Third Place's handoff came after).
- **No single turn, or not a reach of a text's content (aggregate, delivery, system):** L0031, L0061 (an enumeration task), L0094, L0340, L0352, L0358,
  L0363, L0364, L0415, L0428, L0463, L0472, L0487, L0543, L0565, L0623, L0704, L0729, L0830, L0915, L1005, L1068 (a
  subagent not briefed), L0644 (a rule unrunnable on L).

## How it was counted, and what that can miss
1. **Two passes, varied.** (a) A keyword regex over all 1,123 rows (exist, on disk, not reached, unread, unopened, forgot,
   re-derived and 20 more) → 89 rows. (b) Four readers (room-reader agents), blind to (a), each reading a quarter whole:
   checked → rows L0001..L0300, L0301..L0580, L0581..L0860, L0861..L1123 (300 + 280 + 280 + 263 = 1,123), listing 21, 27, 31
   and 18 rows. I opened the primary of every candidate either pass named as YES or MAYBE with a file, then ran the git checks.
2. **The keyword screen alone found 6 of the 13 strict labels.** The readers found all 13 and the screen found none they
   missed. So a regex count of this ledger undercounts by about half; the readers' own misses are not measured (no third
   pass was run).
3. **The ledger is an incident ledger, not a reach-miss census.** It was built for cost (`00_ledger.md:1-36`), its second
   reader puts about 10% of rows as unreliable (`:1219-1222`), and it ends 2026-11-13: **2026-11-14 to 2026-12-18 is not in
   it and is uncounted.** `map/M.md:987-993` (L0376: "missed lookups 27-36% of decidable errors" over 101 WRONG entries)
   points at more misses in the WRONG columns than the ledger carries as rows. 13 is the ledger's count, not the room's.
4. **R2a step 3 (the board window) was not done.** L's board is not on this machine; D's turns could be extracted with
   `loop/retriever_label_window.js` and were not. Times above are the record's, at minute or worse resolution (ECHO §5.2).
5. **Blindness (step 4):** I did not open `research/the_retrieval_problem_outside.md`. I read the map (which quotes its
   :72 and :85) and `in_wake.md:114-123` (which quotes its :233-238 status line) before labelling.
6. **Who missed (ECHO §5.6 reversed):** of the 13 strict, the librarian 5, the Third Place 5, and three seats named by
   their document (the 11-02 audit, D's 11-10 handoff, the 11-12 wake plan; inferred). The chair: 0. ECHO's set was 10 of 13
   chair. The pooled set would be balanced across seats, but each board is dominated by a different seat and period.
7. Counter non-author: I am pane B on D; I wrote neither the 08-30 registration nor ECHO's labels, and I am not the librarian.
