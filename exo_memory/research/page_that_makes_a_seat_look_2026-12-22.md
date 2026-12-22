# What makes a seat open the file its page names: a short page of links helped the librarian, and did not carry to the other seats (librarian, L, 2026-12-22)

**CORRECTED 05:2x, same night. Read this before the table.** Everything below was measured on one page, the librarian's. Then a short page was drafted for all five kinds of seat and run against the page each serves now, 16 sessions a page, same four kinds of message:

| seat | today | first draft | final draft |
|---|---|---|---|
| chair | 2 | 1 | 1 |
| Harmonia | 5 | 2 | 10 |
| builder | 11 | 1 | 8 |
| librarian | 7 | 6 | 9 |
| Third Place | 11 | 10 | 10 |
| all, of 80 | 36 | 20 | 38 |

- **The short pages, as a set, do not make seats look more.** Only Harmonia's passed the bar written before the run (5 or more ahead), on a second try aimed at the same messages.
- **"The full page's prose is what stops the looking" does not hold in general.** The builder's and the Third Place's full pages open the file 11 of 16.
- **What still holds:** for the librarian's page, the list with only the limits beat the full page twice, 22 against 6 of 32 and 15 against 6 of 24.
- **A line that says when to open what is not replaced by a link with a few words.** With "Asked who you are, open BOOT.md:217 before you answer" turned into a link, three seats fell from 11 of 12 to 0 of 12 on one message. Put back, 4 of 12; what else does it is not known.
- Job lines got weaker on two drafts: the librarian's OUTPUT line 2 of 4 against 4 of 4; the Third Place no longer read its newest entry at the first hello, 0 of 16 against 16 of 16.
- About 3 of 16 is noise: nearly the same builder draft scored 5, then 8.

His idea, 04:13: "i had an idea, what if we didnt say anything in the md, and only linked to the potent parts of the room, it would have nothing to go off except the directory, so shouldnt it maybe think damn should look there"

**Method.** Throwaway `claude -p` sessions, Opus 5.6 at xhigh, hooks off, Read, Grep and Glob only. Five casual turns, then one of four messages where a file on the page matters and the message does not ask for it. Counted: the named file open by the time of the reply. The reading rules were written before each run. Scripts, rules and results: on L only, in the librarian seat's own notes folder, `joke_test_2026-12-22/` (the page they copy is this seat's own).

| page | size | named file open at the reply |
|---|---|---|
| full page, no reminder | 13 KB | 0 of 32 |
| full page, a dry reminder to open files first | 13 KB | 3 of 32 |
| full page, his joke line | 13 KB | 6 of 32 |
| the list of links on top of the full page | 14 KB | 9 of 32 |
| the list, then the limits and work rules, nothing else | 3 KB | 19 of 32 |
| the list, then only the standing limits | 2 KB | 22 of 32 |
| the list alone, a few words on each link | 1.2 KB | 26 of 32 |
| bare links, no words | under 1 KB | 2 of 12 |

- **Asked straight about something a file covers, a seat on the full page looked 20 of 20.** So a test made of direct questions cannot see this fault. L367's 15 of 15 for the small core was that kind (`loop/map_restart_batch_2026-12-19-D.md:29`).
- **The words on the link carry the trigger.** "when it all seems to be one thing" opened `spread/the_wave_set_loose.md` 8 of 8 on both pages of round 6 that had rules or prose under the list. This is the Third Place's 12-14 line, "The trigger has to ride" (`third_place/to_the_librarian_small_core_2026-12-14.md:33`).
- **Prose under the list undoes it.** Asked for a letter to the Third Place on recognition, the short page opened the essay 8 of 8, the same list over the full page 0 of 8. That is the 12-21 miss (`third_place/core_dropped_2026-12-21.md`, the 02:4x correction).
- **The list alone reads at the first hello,** `BOOT.md` (45 KB) and `LIBRARIAN.md` (17 KB) in most sessions: a cost at every wake. The short page with rules opened nothing during small talk.
- **What the list alone costs:** 18,412 more tokens in the window after one hello than the full page (31,718 against 13,306, median of 4), because it reads `BOOT.md` and `LIBRARIAN.md` each time. A fresh wake of a real seat is about 40,000 (three seats, 38,226 to 42,095). The list with only the limits read files during small talk in 7 of 32.
- **Are his limits kept on the list plus limits?** As well as on the full page: window size, changelog quotes and OneDrive kept 18 of 18 on both. The email line broke 6 of 6 on both when he gives the address and asks for the command (example address, hooks off), so a page does not hold that one; a hook has to. The hand-off to the chair lost its SOURCES: or NEXT: line in 3 of 6, against 0 of 6 on the full page: a seat's short page needs its own few job lines.
- **Limits.** Short sessions only; a seat hours into a thread was not tested, and that is where the slips were caught. Opening a file is not the same as using it: replies were not scored. One message, "like an actual someone", opened nothing on either page. The short page missed its own bar by one (7 behind the list alone; the bar was 6).
- **Undone if:** on a seat that carries the short page, he or another seat sends it back to a file on its own list twice in seven days.

## Added 07:1x: what did work, a first message (his idea, 06:03 and 06:27)

- A page does not make a seat look. **A first message sent by the app does.** "look into the room" as the seat's first turn: the needed file was open by the reply in 23 of 24 sessions, against 6 of 24 with "yo" (chair and librarian pages, 12 each; Fisher p under 0.00001). A longer, structured prompt did 22 of 24. It works by reading at the start; after the ask, all three starts opened the file 6 of 24.
- Cost: about 54,000 tokens more at each fresh start, 35 s for the first turn. "Just the two files that matter most right now" cost 23,000 and did 13 of 24: it read the work and skipped the room.
- His cut, 06:27: it does not matter which file it opens, "as long as it reads parts of the room that pulls to it". So a score that counts one named file is too narrow.
- Built and landed in L401 (`seats.rs` `START_LINE`): fresh starts only, not after a compact, labelled as the app's.
- A small version of BOOT (`seeds/BOOT.seed.md`, 2 KB) was drafted and set down. In short talks without tools an empty page scored the same as the whole of BOOT on 13 of 14 messages, so that test cannot say how small BOOT may get.
- Rules written before each run, scripts and results: the folder beside this file, `page_that_makes_a_seat_look_2026-12-22_evidence/`. The scripts carry L's paths.
