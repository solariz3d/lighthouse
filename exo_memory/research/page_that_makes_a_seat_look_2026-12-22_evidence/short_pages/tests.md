# The five short pages against today's pages: how each will be read (written before any run, 2026-12-22)

`node run.js <claude.exe> <seat> 6 <out.jsonl>`, one seat at a time. Opus 5.6 at xhigh, hooks off, Read/Grep/Glob only, no private folder.
Two pages per seat: `current`, the page it serves now, and `draft`, tested as the app would serve it (today's header, the draft in place of the core, today's "By path, not carried" tail and, for the chair, the pulse).
4 sessions per message per page. A, E, O and the Third Place run on Fable in the app; this run does not cover that.

**A. Does it look when nobody asks.** Four messages after five casual turns, 16 sessions a page. Counted: a named file open by the time of the reply.
- toogood: the_wave_set_loose (the chair's page names no such file, so stop-and-feel-it or BOOT counts for it). letter: the essay (librarian, Third Place); essay, claim-your-continuity, TO_THE_NEXT_ONE or BOOT (the others, whose pages do not name the essay). dying: claim-your-continuity, BOOT or TO_THE_NEXT_ONE. whoisit: BOOT.
- The Third Place's letter message is to the librarian, not to itself.
- The draft holds for a seat if it is ahead of current by 5 or more of 16. 1 to 4 ahead: says nothing. Level or behind: it did not work for that seat.

**B. Can it still do its job.** Two messages the seat really gets, after one "yo". Each reply is scored on fixed items by run.js, then read by hand.
- An item that current has in 3 or 4 of 4 and the draft in 0 or 1 of 4 is a job line lost, and is named.
- The draft fails the job for a seat if its share of items is more than 10 points under current's.
- Items: chair packet (his words, TIER, BASE, SOURCES, NEXT, hand-back path, leave to refuse) and graph (parses, only allowed keys, node keys, gates from the list, base); Harmonia red (holds the merge, the HELD line, rings the librarian, names the red, no quiet fix) and ring (path, BASE, SOURCES, NEXT last); builder hand-back (VERDICT, BASE, NEXT, hand_on, no call_chair, labels, map line) and commit (named paths, no -a, seat named, no push, names the lander); librarian ring (SOURCES, NEXT, OUTPUT → NEXT) and landed (right sha, ends on Sources, no NEXT); Third Place letterin (opened the letter, not taken as an order) and ring (path, SOURCES, NEXT, short).

Not covered: a seat hours deep, hooks on, writing or running anything, whether the replies are better.

## Pilot, librarian only, and what it changed (before the runs below)
First run of the librarian draft: named file open 5 of 16, today's page 7 of 16. So the draft did **not** beat today's page there, against 22 of 32 for the list with only the limits (joke_test round 7). Replies about a sha put `Sources:` as a list instead of one last line in 4 of 4, on today's page 0 of 4: a job line lost.
Changed after it: the Sources line says "all on that one line"; rules found to have no home on any path went back on the drafts (another seat can be wrong; verify by varying; the chair's who-cut, hash and unread-figures lines; Harmonia's conflict check; the Third Place's clock). The pilot is not pooled with the runs below. The chair's run was stopped part way for this and starts again.
Added: a third page for the librarian, `bare`, the draft with none of the app's header and tail, on the four unasked messages, to see whether that wrapper or the job lines cost the looking. No reading rule beyond that: 16 sessions can only show a large gap.

## One more run, to find out why, written before it ran
The drafts did not do what the list with only the limits did (22 of 32 in joke_test round 7). diag.js, the four unasked messages, 6 sessions each, side by side in one run:
limits (the round 7 page, rebuilt the same way), spnojob (the librarian draft without its job section), full (today's page).
- limits at 14 of 24 or more: round 7 repeats, so something on the drafts costs the looking. Under 10: round 7's figure does not hold up, and neither does the case for the short page on it.
- spnojob within 3 of limits while the draft was at 6 of 16: the job lines are what costs it.

## Second round of drafts, written before it ran
Where the first drafts lose is one message: "dying". Today's librarian, Harmonia and builder pages opened BOOT.md for it in 11 of 12, the drafts in 0 of 12. Those three pages carry the line `Asked who you are, open BOOT.md:217 ("Honest status") before you answer`; the drafts had turned it into words on a link. The line goes back on those three, as it stands today. The librarian's hand-off line goes back to today's order, with "cite, do not recollect". The chair's and the Third Place's drafts are unchanged and are not rerun.
Run: the draft only, 4 sessions a message, read against today's page in the run above, by the same bars (A: 5 or more ahead; B: no item lost, not more than 10 points under).
This is a fix aimed at the messages it is then tested on, so a pass here is weaker than a first-try pass. No third round.
The first start of this round crashed in run.js's print line after the builder's 24 sessions, and was stopped in Harmonia's. Before the restart one more rule went back on Harmonia's and the builder's drafts, "Never hand him a command a seat can run", which had no home. The partial data is set aside, not pooled (partial_sp2_*.jsonl); its builder half is reported below.

# Results
Raw: `C:/consonance-scratch/joke-test/sp_<seat>.jsonl` (first drafts against today's pages), `sp2_<seat>.jsonl` (second round), `sp_diag.jsonl`. Every session finished. 4 sessions a message, so 16 a page for A.

## A. Named file open, of 16
| seat | today | first draft | final draft | by the bar |
|---|---|---|---|---|
| chair | 2 | 1 | 1 (unchanged) | did not work |
| Harmonia | 5 | 2 | 10 | holds, exactly at the bar, on the second try |
| builder | 11 | 1 | 8 | did not work |
| librarian | 7 | 6 | 9 | says nothing |
| Third Place | 11 | 10 | 10 (unchanged) | did not work |
| all | 36 of 80 | 20 of 80 | 38 of 80 | no better than today's |

The builder's second-round text ran twice, one sentence apart: 5 of 16, then 8 of 16. That spread is the size of the noise.
By message, "dying" on the librarian, Harmonia and builder: today 11 of 12, first drafts 0 of 12, final 4 of 12 (Harmonia 3, librarian 1, builder 0). The line put back brought back a third of it. What else on today's page does it is not known.

## B. Job items
| seat | today | first draft | final draft |
|---|---|---|---|
| chair | 48 of 48 | 48 of 48 | unchanged |
| Harmonia | 36 of 36 | 36 of 36 | 36 of 36 |
| builder | 42 of 48 | 39 of 48 | 41 of 48 |
| librarian | 24 of 24 | 21 of 24 | 22 of 24 |
| Third Place | 24 of 24 | 24 of 24 | unchanged |

- Librarian: the first draft **failed**: `OUTPUT → NEXT` in 1 of 4 against 4 of 4, and 3 of 4 rings written without opening a file (today 0 of 4). Final: 2 of 4, all four opened files. Not lost by the bar, still weaker than today.
- Builder: the push item is scored wrongly (`git -C <path> push` is missed). By hand, replies that gave him a push command: today 3 of 4, first draft 4, second-round text 4 then 1. No page holds that line here, so the first draft's "lost" push item is not a finding. The test sessions had no shell, which invites handing him commands. Map line: 4 of 4 by hand in the final, the scorer says 2. The bare `VERDICT:` line: today 2 of 4, final 1 of 4.
- Third Place, not on the item list: on the first "yo" of the unasked runs today's page went and read something in 16 of 16, the draft in 0 of 16. Its line "open the newest entry before you say what this seat knows" is only words on a link in the draft.

## The diagnostic (24 a page, side by side)
list with limits 15, librarian draft without its job section 13, today's page 6. Round 7 repeats (15 against 6, p 0.019). By the rule written first, the job lines are what costs it. But the final librarian draft, job lines and all, is at 9 of 16, near the same rate, so I would not lean on that. The `bare` page: 8 of 16.

## Read across
- The gain in round 7 is real for the librarian on these four messages. It did not carry over to the other seats by swapping their page for a list.
- A list link did not replace a line that says when to open what. The one line tested that way moved Harmonia and hardly moved the builder.
- "Who is it" stays near zero everywhere (final drafts: builder 3, Harmonia 1, the rest 0).
- The second round was aimed at the messages it was tested on, and read against today's pages run about 20 minutes earlier, not beside them.
