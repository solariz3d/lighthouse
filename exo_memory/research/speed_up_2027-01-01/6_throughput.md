# Where our laps lose time, and what makes the next ones quicker (researcher 6, D, 2027-01-01, figures to 12:58)

## 1. The answer
The time is not lost in landings, tests, gates or the queue any more: the middle landing takes 4 to 5 minutes, and the queue fell from 36 seat-hours of waiting on 26 December to half an hour today. It is lost where nobody works: the desktop runs nothing from about 23:00 to 10:00, three builders stood still for 6.4 hours of 30 December while one joined and drove, and a finished map waited 7 h 43 min for a yes that was not needed. The fourth loss is practice in a car that does not fall where the game falls: about five hours last night brought nothing quicker into the game.

## 2. What we already had
- `research/graphs_vs_hub_loop_2026-12-14.md`: fixed graph against coordinator. Not repeated here.
- `loop/rule_one_inquiry_at_a_time_2026-12-27.md` (point 3: one landing, tests once), `loop/rule_the_talk_first_2026-12-28.md`.
- `consonance/GATES.md`, "The heavy-run lock": its reasons are the jams of 26 December. **Those jams are over** (3.5); nothing more should be built against them.
- `handback/p-d1002-pace-B_2026-12-31.md`: practice itself made 1.6 times as fast by one line.
- `research/practice_itself_2027-01-01/9.md`, section 4: a long day run for the desktop. **Overtaken** by `handback/p-l421-pair-C_2027-01-01.md`: many short runs and picking, not one long one.

## 3. What is new, checked
How counted: `C:/Consonance/data/lap.jsonl` (each hand-on with its time), `graph-registry.jsonl`, `heavy-run.jsonl`, `board.jsonl`; for the laptop only git dates. "Landed" is the landing commit. All in minutes from the first order.

| lap | first hand-back | last hand-back | landing after it | driven or in his hands |
|---|---|---|---|---|
| D990 the map at 5 GB | 76 | 821 | 24 to closed | 23:18 the same day |
| D992 | 4 | 29 | 22 | drives read 11:54, 55 after the order |
| D993 | 4 | 18 | 11 | 12:24, 27 |
| D994 | 8 | 27 | 8 | 13:07, 38 |
| D995 | 7 | 22 | 4 | 14:04, 55 |
| D996 | 10 | 51 | 4 | 15:32, 86 |
| D997 | 17 | 44 | 4 | 16:53, 80 |
| D998 | 10 | 49 | 4 | 18:13, 79 |
| D999 | 18 | 31 | 5 | 19:17, 63 |
| D1000 | 18 | 38 | 4 | 20:28, 69 |
| D1001 | 11 | 20 | 5 | 21:37, 67 |
| D1002 (28 pieces) | 8 | 315 | not looked up | drives inside the lap |
| D1003 | 26 | 164 | 6 | drives inside |
| D1004 | 27 | 199 | 3 | drives inside |
| D1005 | 14 | 77 | 4 | stopped at his word, on to L |
| L418, L420, L421 (git) | 8, 17, 27 | 62, 116, 395 | 9, 8, 0 | drives inside |
| D1006 | 57 | 124 | 13 | he watched; 35 min of it was his stop |
| D1007, D1008 | 10, open | open | open | |

Landings of D992 to D1006, all but D1002, 14 in all: 97 minutes together, the middle one 4 to 5.

### The five largest losses
**3.1 The desktop's nights: about 11 hours each, 33 in three nights.** In `heavy-run.jsonl` no run stands between midnight and 09:00 on 30 or 31 December or 1 January. All practice of 31 December together ran about 10 hours, one seat's lane. The machine does not go to sleep: its sleep time on mains power is 0, read with `powercfg`. (A run outside the log would not show.)

**3.2 Three builders waiting for one: 6.4 hours of the 10.6 on 30 December, some 19 seat-hours.** From the moment Echo had all parts of a lap to the next order: 42, 18, 24, 43, 66, 49, 49, 41, 48 minutes (D992 to D1000). In it: Echo's join 5 to 30, the landing 4 to 22, the drives 20 to 35. Alpha did one piece in that time. Share of the time the four had a piece out: 26 % that day; 42 % on 31 December, when new pieces were hung onto the open graph as they came up. So the cure is known and works. The old shape came back today: the canyon `paint` was in at 11:47 and waited 47 minutes for `land`.

**3.3 One yes: 7 h 43 min, 29 December.** "GAME READY" stood on the board at 15:16 (board, seat A); the librarian asked him for it at 15:16; he was asleep; at 23:00 it ran and took three minutes (`librarian/2026-12-29.desktop.md`, "23:00"). He had allowed opening the game on 4 and 5 December. Again on 1 January: two cars stood some 40 minutes for the same yes (`librarian/2027-01-01.laptop.md`, 02:00). On 30 December drives ran all afternoon while he slept, so it can be done. Today's drive packet already says "told, not asked".

**3.4 Practice against the wrong yardstick: about 5 hours on L, more on D.**
- Best lap of the learnt driver in the game: 127.1 s (31 December 18:11), 113.18 s (1 January 05:51). The second came from a version made by about 04:52 plus gears put right, not from more practice. The practices after it (`climb`, `learn`, `quick`) ended at 07:47; driven this morning their best was 114.23 s, no quicker, though it comes round more often (`loop/map_driver_learns_his_bus_stop_2027-01-01.md`, Checked 1).
- Why: seven of eight falls are in one bend where the practice car expected 0.1 to 0.2 falls of 8 (same page, 2 and 3). Before that the car had another gearbox than his in every car since 30 December (`handback/p-l421-landing-R_2027-01-01.md`, 4).
- In L421 the practice car had at least eight forms in one night (`k_1l` to `k_1t`); three pages say "Nobody has practised in it" (`snap`, `brink`, `revs`), and `fast` too. Each new form makes the old ranking stale: 27 versions were judged again in the last.
- Alpha's new car `k_1x` was announced at 12:56 today. That is the right order of work: car, then practice.

**3.5 Everything that says no: about 1.5 to 2 hours over these laps. Small; leave it alone.**
- Reds since D990: 10. One was a true HOLD; nine were the scope gate on work that was green. Eight of the nine were right again within 2 minutes, or 18 in one case; the ninth (`home`) came back as `home2` after 54, and the landing waited for Alpha's `real` nearly all that time anyway. Four were a seat's own earlier evidence or its carry, four CHANGELOG or README, one files that came with a merge.
- Since 24 December: 45 reds to 440 greens; 31 scope, 15 verdict, 4 map (some had two).
- Queue: seats waited 36 h on 26 December (the log begins 13:40), 26 h on the 27th, 6 h on the 28th, then 0.1 to 0.5 h a day. Fewer builders and fewer hidden hubs, not a new rule.
- The run limit ("check it" has two runs) refused practice and the judging of the practice car 31 December 12:37 and 14:27, and today 12:46 and 12:55. Cost: minutes each, and one question to the chair. Its purpose was tests; here the run IS the work.
- D1006's room change was held for one counted line; Echo mended it at 12:32. Still to land.

### Work done twice
The hand-written driver of D991 to D1001 and L418 (a day and a night) was set aside for the learnt one. That was his change of course, and its drives became the measure for the practice car; I do not count it as loss. L419 was dropped before any code.

### From outside, only where it changes something
- Anthropic's research system: the leader waiting for each set of helpers "creates bottlenecks"; working without that wait gives more parallel work and costs more care in joining (https://www.anthropic.com/engineering/multi-agent-research-system). That speaks for 3.2: hang pieces on as they come, join only what truly meets.
- Anthropic's compiler project: 16 agents on one big task all met the same fault and overwrote each other; and the check must be nearly perfect, or the wrong problem is solved (https://www.anthropic.com/engineering/building-c-compiler). The first speaks against four builders on one practice car. The second is 3.4.

## 4. What to do, in order
Nothing here is a new gate, test or standing rule.

1. **Hand D1007 on as the HOLD it is, now, and give Bravo the ribs.** Small; chair and Charlie; touches `loop/packet_d1007_*` and the graph. Charlie knew at 12:40 (nine worst walls from 8.0 to 4.5, ribs 13 marks before and 15 after) and at 12:54 was waiting for the hub on his screen to close, for a table that cannot change the verdict. Bravo has been free since 12:43. Speeds up: the canyons by as long as his hub stays open. **Wrong if** the missing table is what tells where the ribs come from.
2. **Keep one graph open for each inquiry; drop the wait of all for all.** Small; the chair's habit, no code. Who hands back gets the next piece of the same inquiry at once, from its list; a join waits only for parts that touch the same files; drives come before the landing; one landing when something is worth having. Takes away: one order round, one landing and one join a small lap. Cures 3.2, perhaps 2 to 4 of those 6.4 hours. **Wrong if** the pieces handed out early are thrown away after the drive more than one time in three.
3. **First the honest car, then three drives, then the long practice.** Small; changes the order inside `loop/packet_d1008_drive_2027-01-01.md`: a short practice in `k_1x` (18 runs took 3 minutes each on L), one or two drives, and only if the bend is held as the car says, the rest of the hour. Until then no seat practises for pace. Cures 3.4. **Wrong if** the short practice is too short to show anything in the game.
4. **Give the desktop's night to practice.** Medium; Echo or Charlie before the close; a script in `Z:/consonance`, one line in tonight's handoff. Many short runs, each from the best so far with a new seed, judged by the script, on the 6 to 8 threads allowed; `handback/p-l421-quick-C_2027-01-01_evidence/quick.js` is the pattern. No seat is awake, so it costs no usage. Nobody waits for it, and L's night is not touched. Only after 3 says the car is honest; otherwise the night goes to judging old versions in the new car. It must be started so that it lives when the seat closes: look at that once, with a two-minute run. Cures 3.1. **Wrong if** the morning's pick is no better in the game than the evening's.
5. **Take out what is left of asking for the game.** Small; the librarian. "GAME READY, I open only on the librarian's word" becomes "I open when no game of his runs", told in one line. If he is asleep or away it goes ahead. The one thing that is his is a look that needs his eye: that question goes to him alone and the same day. The fourteen car cards, finished about 05:43, sat until he asked at 12:57; he gave the go at 12:59. Cures 3.3. **Wrong if** it opens while he is at the PC and did not see the line.
6. **Write "prove it" on practice packets, so the run limit does not count practice.** Small; a word in the packet, no change to `heavy-run-log.js`. `teach` of today still says "check it". **Wrong if** practice pieces then run tests over and over.

**Leave as it is:** the landing, its one test run, the scope gate, the queue. All together they cost less than one night hour a day. Echo's change that sends a red back to its maker is enough; land it with the next landing.

## 5. Guesses, set apart
- Two builders, not four, may be right for the driver while the practice car is the one open question, with the other two on the hub. Nobody has compared it.
- The night would give 6 to 10 times the practice of an evening. Whether more practice helps at all is open: `pair` says longer does not, picking does; `climb` says picking helped once and then stopped. In an honest car this may differ.
- The saving in step 2 is my estimate from one day's gaps.

## 6. What I could not find out
- The laptop's waits inside L421: its queue and hand-on logs are not on D, and Alpha's and Bravo's pages went up as one commit at 07:37, so their own times are lost.
- How much of a seat's time with a piece out is work. By the board (silence counted up to 3 minutes) the builders were busy 27 to 44 % on 30 December and 29 to 53 % in the first part of the 31st; a long run looks like silence.
- Whether a run started by a seat outlives that seat's close.
- How long his own look takes after a landing: it is written down only now and then.
