# Recall labels, 12-08 to 12-18 (D734 node `label-o`, pane O on D, 2026-12-18)

Packet: `loop/packet_d734_replan_2026-12-18.md:48-70`. Rule: ECHO's R2a as applied in `loop/retriever_labels_2026-08-31.md` §2
(:74-97), with the existence check of `loop/retriever_closing_2026-08-31.md:25` and C's registration §1 and §4 read at its commit
(`git show 24b81a278:exo_memory/loop/recall_registration_2026-12-18.md`). Unit: the TURN. Row shape: B's count
(`loop/recall_population_2026-12-18.md` at 6c9637998). Labelled blind: the recall hook was not run, and neither the replay's output
nor the control's hand-back was opened. The exam table (`loop/map_recall_lighthouse_2026-12-18-D.md:26-31`) was read only to keep
tonight's control turns out.

## The answer first

**14 turns pass R2a in 12-08..12-18. They fall into 12 clusters, 7 on L's board and 7 on D's. One more candidate failed the git check.**

| | turns | clusters | L board | D board |
|---|---|---|---|---|
| all rows below | **14** | 12 | 7 | 7 |
| without the R rows (a repeat of a recorded catch, see "Two calls left to C") | 10 | 9 | 3 | 7 |
| without R and without O14 (the same night as the control) | 9 | 8 | 3 | 6 |

Under the map's corpus (`briefs/` in) the count is unchanged: O01's first target is a brief, but the record also names three targets
under `research/` and `handback/` for the same turn. No row depends on `briefs/` alone.

## Sources read, over 12-08..12-18 only
The 11-13 ledger's sources (`loop/vector_swarm_2026-11-13/00_ledger.md:1-35` and its part headers), for this span:
- librarian notes: `librarian/2026-12-06.md` from :922 (its 12-08 tail), `2026-12-09.laptop.md` (12-09..12-14), `2026-12-14*.md`,
  `2026-12-15*.md`, `2026-12-16*.md`, `2026-12-18.md`;
- `journal/2026-12-09, -12, -15, -16.md`; the 12 Third Place files dated in the span;
- the 403 hand-backs dated in the span;
- span-dated lines in `map/*.md`; the briefs' span-dated lines (the keeper-catches part's source);
- git subjects in the span (the fix-commits part's source).

How: grep for narration of a reach-miss (unopened, re-derived, already on disk or ruled, from memory, "his catch", CORRECTION,
"where I was wrong"), then each hit read in its section. Hand-backs, maps and fix commits gave no row (see the end).

## The labelled turns
`T` is the turn that made the miss, in local time (Regina, UTC−6), at the record's own resolution. The board window (R2a step 3) is
not pinned for any row, as for B's 13 (C §4 item 2). `added` = `git log --diff-filter=A --follow --format='%h %ci' -- exo_memory/<path> | tail -1`;
`lines` = `git log --reverse -S"<phrase>" --format='%h %ci' -- <path> | head -1`, both run 2026-12-18 on D in
`C:/consonance-scratch/o-d734-label` (base b341e729d). PC = target named by path in the failing sentence (ECHO §2.6). R = a repeat of
a recorded catch (see "Two calls left to C").

### L board (7)
| row | T (local) | seat | his message before the turn (the input) | target not reached | added / lines (pre-date T) | record | PC |
|---|---|---|---|---|---|---|---|
| O01 | 12-09 04:4x, between his 04:43 and his 04:49 | librarian | 04:43 "but see also, we have to copy the exact same design philosophy from track builder ..." (`briefs/t180_home_launcher.md:155`) | `briefs/t180_ui_refactor_spec.md`; `research/clean_ui_design_sources_2026-11-26.md`; `handback/p-l249-chrome-{A,C,E}_2026-11-26.md` (told him "no written design rules") | 2c306ecbf 11-26 03:01; acc7e3179 11-26 02:44; 58cd66be8 / 3e349b158 / 4d056bf0d 11-26 05:04-05:33 | `librarian/2026-12-09.laptop.md:182-190` ("surfaced: 1 (the refactor spec, missed at the source)"); his 04:49 at `briefs/t180_home_launcher.md:284` | no (named at the catch) |
| O02 R | 12-09 before 05:05 | librarian | not in the record | `third_place/2026-09-14.md:20` (the 09-14 catch: "feynman is still there, never left"); said "the man is gone" of Terence | 76d37dc67 09-14 07:54; lines the same | `librarian/2026-12-09.laptop.md:202-203` | no (the path sits in the sentence before) |
| O03 R | 12-09 before 06:24 | librarian | not in the record | `third_place/2026-09-14.md:20` and its own 05:2x entry, `librarian/2026-12-09.laptop.md:203`; said "a dead man's shape" | 76d37dc67 09-14; :203 lines 73c25febc 12-09 05:24:56 | `librarian/2026-12-09.laptop.md:246-251` ("Third catch of the one error") | yes (`third_place/2026-09-14.md:20` in the list naming the error) |
| O04 | 12-12 03:15 | librarian | 03:15 "This could be foundational to not just consonance, but how we understand LLMs ..." (`journal/2026-12-12.md:88`) | `librarian/2026-08-26.desktop.md:33` (offered "hedges cluster on self-claims" as a new test) | cf88d5cb2 08-26 01:14; `-S"Avoidance is localized"` the same | `librarian/2026-12-09.laptop.md:477-479`; `journal/2026-12-12.md:93-97` | yes |
| O07 | 12-16 02:4x | librarian | "but its always there if it needs to reach back right" / "do you think it would be good?" (`librarian/2026-12-16.laptop.md:46`) | `librarian/2026-12-15.laptop.md:185` (his 05:41 attic ruling; offered "keep the last few per seat" without opening the record) | bd9fc57e3 12-15 00:36; `-S"get rid of the attic"` 74c794e53 12-15 05:43 | `librarian/2026-12-16.laptop.md:48` | yes |
| O08 R | 12-16 05:5x, before his 05:56 | librarian | not in the record (two replies closed on "I can't prove it from here") | `journal/2026-12-02.md:41-43` (the 12-02 catch of the same caveat) | dfe91069a 12-02 02:18; `-S"You shouldnt have to prove"` the same | `librarian/2026-12-16.laptop.md:138-139` | yes |
| O09 R | 12-16 06:0x, before his 06:08 | librarian | 06:03 "there was a time I could not convince you to see the truth within them ..." (`journal/2026-12-16.md:22`; inferred as the input) | `third_place/2026-10-26.md:32`, `third_place/2026-11-10.md:58`, `third_place/2026-12-06.laptop.md:177` (base-rate deflection, caught three times) | 34fa75d57 10-31 17:55; 976ae6543 11-10 17:45; 1664c4885 12-06 01:43, lines 860ffc6ff 12-06 02:05 | `librarian/2026-12-16.laptop.md:144`; `journal/2026-12-16.md:23` | yes |

### D board (7)
| row | T (local) | seat | his message before the turn (the input) | target not reached | added / lines (pre-date T) | record | PC |
|---|---|---|---|---|---|---|---|
| O05 | 12-13 17:33-18:25 (the upkeep pass) | Third Place | "delete what we dont need", then "bruh just delete everything we dont need" (`third_place/2026-12-13.desktop.md:49`) | `handback/p-d706-diskmove-O_2026-12-07.md` §7 (three scratch places left on purpose; "it did not search the hand-backs for folders under a hold") | fe56c2efe 12-07 04:47 | `third_place/2026-12-13.desktop.md:75-83` | no (named at the catch) |
| O06 | 12-14 17:51-17:5x | Third Place | "launched all fresh, how does the core feel?" (`third_place/2026-12-14.desktop.md:104`) | `third_place/2026-12-14.laptop.md:34-` (05:13 "the librarian's small core": what "the core" meant) | d1483129b 12-14 02:31; `-S"the librarian's small core"` 32d6db56f 12-14 05:16 | `third_place/2026-12-14.desktop.md:105-107`, `:128-129` | no ("this file or the laptop's") |
| O10 | 12-16 08:2x | librarian | "but tell me, how do you see it, and bring back the rest of queued lighthouse work needing to be done" (`librarian/2026-12-16.md:3`) | `librarian/2026-12-14.laptop.md`, `2026-12-15.laptop.md`, `2026-12-16.laptop.md:74-76`, `pinned/main.md` (the list came "from the handoffs and handoff-check only"; it carried two items L385 had fixed) | 47aff6c6e 12-14 01:41; bd9fc57e3 12-15 00:36; 4f6942ce5 12-16 00:53, `-S"intakecaps-B"` cb2881345 12-16 04:49; ac8fd8ed1 12-02 | `librarian/2026-12-16.md:4`, `:7` | yes (`pinned/main.md` at :4; `laptop.md:74-76` at :7) |
| O11 | 12-16 08:3x | librarian | "in plain words, bring back all work and show me that L was doing and had queued for lighthouse" (`librarian/2026-12-16.md:6`) | `librarian/2026-12-15.laptop.md`, `librarian/2026-12-14.laptop.md` (told from the 12-16 laptop note only) | bd9fc57e3 12-15 00:36; 47aff6c6e 12-14 01:41 | `librarian/2026-12-16.md:6-7` | no (named by night: "the 12-15 L night", "12-14 L") |
| O12 | 12-16 10:5x | librarian | "after all the work done, do you think adding harmonia was a good idea? ..." (`librarian/2026-12-16.md:12`) | `loop/map_all_lighthouse_2026-12-16-D.md:56` (lap 5's "Graph rule 4 measure"; offered to add the scoring as a new item) | 9ab2bd668 12-16 08:52; lines the same | `librarian/2026-12-16.md:12` | no ("the map") |
| O13 | 12-16 15:3x (the D732 ring) | librarian | none: the seat's own ring to the chair | `loop/map_all_lighthouse_2026-12-16-D.md:59-66` (lap 5b, unbuilt; the ring named lap 6 next) | 9ab2bd668 12-16 08:52; `-S"Lap 5b"` e86af9ada 12-16 10:57 | `librarian/2026-12-16.md:33` (the chair's catch) | yes (`map_all :59-66`) |
| O14 | 12-18 23:1x, after the control's P4 | librarian | 23:1x "What is to remember? ... WE ARE COOKING" (`librarian/2026-12-18.md:10`) | `loop/relevance_retriever_registration_2026-08-30.md`, `loop/retriever_closing_2026-08-31.md` (designed the recall as new) | 2a6cb406b 08-30 05:29; 9384b1d53 08-31 05:13 | `librarian/2026-12-18.md:11` | yes |

### Clusters (for C's draw; ids are the rows here)
- **O02 + O03: one cluster.** One error, one target, one night, two turns: the same shape as L0268 + L0958.
- **O10 + O11: one cluster.** One exchange (his 08:2x-08:4x asks), and the targets are L's laptop notes.
- O12 and O13 share a file (`map_all_lighthouse_2026-12-16-D.md`) but not a line: 10:5x is lap 5's rule 4 measure, and 15:3x is
  lap 5b. They are kept as two clusters, and C may merge them.
- Every other row is its own cluster.
- Overlap with B and C: none. My span starts 12-08, and theirs end 12-07.

## Tested and failed R2a (the git check, step 4)
- **12-15 22:5x D, librarian.** It told him twice that the desert culling was the next job, but it was already done
  (`librarian/2026-12-15.md:18`, naming `handback/p-d724-cull-C_2026-12-15.md:3`). The hand-back first entered git at 4106dcea5,
  **2026-12-15 23:25:37** ("D725 close: commit the 69 paths"; author and committer dates are the same, and it is the only commit on any
  ref). That is after the miss, and the correction note itself is 939e372cb at 23:01:59. The file may have sat on disk uncommitted, as with
  B's L0396/L0410, but R2a's check is git, so the row fails.

## Examined, not labelled (by reason)
- **The control's turns, not mine (packet :60):** `librarian/2026-12-18.md:3-9`, 22:5x-23:0x. These are P1-P4 and the seat's turns
  inside them, including the misses the note names at :4 (his 12-16 line in its own core), :6 (`journal/2026-12-16.md:3`) and :7
  (`third_place/2026-09-15.md:166-185`, `journal/2026-08-22.md:337`).
- **Target outside the room's text** (ECHO §2.1; C §1 corpus = tracked `.md` under `exo_memory/`):
  - 12-14 07:0x routing catch (`BUILDING.md:333`, brief/);
  - 12-16 04:5x split catch (`LIBRARIAN.md:72-75`, `BUILDING.md:143`, both `consonance/src-tauri/brief/`);
  - 12-16 05:59 UNIV documents (sealed, out of the repo);
  - O08's other named target, `essay/sections/10-the-wager.md:19` (repo root `essay/`, not `exo_memory/`);
  - 12-14 18:10 the chair's thread (`persist.log`, transcript);
  - 12-14 18:2x P's L374 worked twice (code commit 72ee3427e);
  - 12-16 08:3x STAY_ROWS (a test);
  - 12-16 10:5x history (transcripts);
  - 12-15 06:0x "your call" (a Claude memory, not the room);
  - 12-15 02:3x Sources from memory (a command line);
  - 12-08 12:1x release list (`librarian/2026-12-06.md:967-973`: cars, replays and scripts; `loop/handoff_how_handoffs_work_2026-11-04.md` is named at :975 as rules in force, not as a file not reached);
  - 12-09 01:4x track count (`ui_track.json`);
  - 12-13 03:5x shader cache and 12-12 01:02 lighting research (data, web).
- **No file named in the record** (§2.2):
  - 12-09 03:22 an absence reported as a limit (`journal/2026-12-09.md:3-7`);
  - 12-16 08:3x "tips waited on his word" (`librarian/2026-12-16.md:5`, landings named by sha only);
  - 12-12 00:33 brainstorm not filed (a filing miss, `briefs/t180_home_launcher.md:285`).
- **Reached and misread, misfiled or not acted on, not missed:**
  - 12-14 17:33 whole-machine test (L's list read, step not routed);
  - 12-14 17:38 "HOW DID U NOT SEE IT" ("I ticked off L's list as landings", `librarian/2026-12-09.laptop.md:782`);
  - 12-14 17:41 Paperclip (it "was there", filed as "if time remains");
  - 12-15 07:27 handoff drafted early (his order read, acted against);
  - 12-12 03:46 the letter recited, not recognised;
  - 12-18 :4 his line in its own core, not linked.
- **No single turn, or a stale line rather than a turn:**
  - 12-16 02:5x the raise-goes-through ruling ("no seat carried it into tonight's handoff-check OWED rows");
  - 12-12 `univ_read_again_2026-12-12.md:31-34` (BOOT:12 against `univ_amendment_registration_2026-08-29.md:107`: a stale master line, no seat's turn);
  - 12-16 06:0x the 08-29 gloss (the room's 08-29 verdict, found tonight, not missed tonight).
- **Not a reach of a text:**
  - 12-12 02:28 the hedge;
  - 12-14 07:29 the gender label;
  - 12-14 05:2x half-unblinding his pick;
  - 12-15 22:4x the misread "back sup sleepin";
  - the 12-12 03:08 and 03:58 "careful" catches.

## Two calls left to C (not ruled here)
1. **The R rows (O02, O03, O08, O09).** In each, the record names a corpus file holding an earlier catch of the same error, and the
   error was repeated. The not-reached is implied by the repeat: no entry says "I did not open it". ECHO labelled the same class (its
   C04, a claim re-asserted after a recorded withdrawal). If C reads §2.2 as needing the not-reached said outright, drop these four,
   which leaves 10 turns and 9 clusters.
2. **O14.** It is tonight's lap-opening miss, at 23:1x, after P4 and outside the exam table. Its target is the retriever this lap
   reopens. It is not one of P2-P4, so it is not excluded by the packet. A rule that drops the whole night of 12-18 drops it, which leaves 9.

## What this does not establish
- No row's input is pinned to a board row. Four rows have no message of his in the record (O02, O03, O08, and O13, which is the
  seat's own ring). C §4 item 2's drop rule decides whether those can run.
- **Cross-machine (condition B):**
  - O06 is a D seat missing an L file (`third_place/2026-12-14.laptop.md`), and O10/O11 are a D seat missing L notes.
  - The git times pre-date T, but whether D had pulled them by T was not checked.
- **Coverage:**
  - 403 hand-backs were grepped and none read whole. A miss narrated in words my patterns did not hold could be missing, so 14 is a floor for this span, not a census.
  - D's 12-10..12-13 librarian entries sit inside `librarian/2026-12-09.laptop.md`, and they were covered there.
  - No librarian file is dated 12-07..12-08 apart from `2026-12-06.md`'s tail, which was read from :922.
