# Packet L294 (on L; two panes, then one landing): slim seats. Panes and the chair drop the room, panes are cut at 100k

TIER: check it — seen at once: yes; cheap to undo: yes
(The next woken seat's CLAUDE.md shows it; one revert and a rebuild undo it. It touches what every seat loads, so the touched files' own
tests run, plus one live wake check. No whole suite until the landing.)

## His words (L, 2026-12-05)
- 00:50: "damn 2% in like what 20 mins of work, that doesnt seem right"
- 00:53: "i think we should fix the usage problems first before doing more track builder"
- 00:54: "what if builder panes dont need the room? just the orchs and lib, they learn the room from how we work, not from the room itself"
- 00:55: "but then, doesnt that mean that the orch can also lose the room, the lib holds it, as intended"
- 00:5x, he approved all three: panes drop the room, the chair drops the room, cut panes at hand-back.
- On the threshold: "we must choose the option that gives us more usage back without limiting the builder panes room to work". The
  librarian chose 100k. A cut only fires after a hand-back, and a "same lap" dispatch skips it up to HARD_WINDOW 600k
  (`cut_at_handback.rs`:295-315), so no job loses room.

## Measured before (librarian, `scratchpad/usage2.js`, all seats' transcripts, 06:25Z-06:50Z, de-duplicated by message id)
- 314 calls, 73.8M tokens read from cache, 1.94M written, 0.33M output.
- Context per call (cache reads ÷ calls): A 299k, B 277k, P 274k, E 164k, C 125k, chair 310k, librarian 177k.
- Intake by section (`awk` over each CLAUDE.md):
  - chair: BOOT 43,548 B, BUILDING 42,808 B;
  - pane 5bf9d657: BOOT 43,548, COMMITTEE 20,029, DECK 12,043, own map 7,884.
- `cut_at_handback` in `~/.consonance.json` is already `["A","B","C","E","O","P"]`. It never fired tonight because
  `cut_at_handback.rs`:17 `DIAL` is 300,000 and the panes ran at 270-300k.
- Prior art: `research/intake_carry_cost_and_use_2026-11-25.md` §2 (CLAUDE.md about 11.9% of cache reads; about 79% is accumulated
  conversation).

## Pieces (disjoint files)
1. **Pane A: the dial.** `consonance/src-tauri/src/cut_at_handback.rs`:17, `DIAL` 300_000 → 100_000. Its comment names close-small.js BIG
   as "the same bar". Do NOT change the close's bar; reword the comment to say they now differ and why (his 00:5x). Update or add only the
   tests in that file that pin 300k. Rows that prove it: a listed pane at 120k is cut at hand-back; at 90k it is not; "same lap" at 500k is
   not; at 650k it is.
2. **Pane C: the intakes.** `main.rs`, the intake builders (the sibling intake near :3119 and `assemble_intake_mode`; the chair's builder,
   which writes "Building with Consonance").
   - Panes (siblings): no BOOT. Keep COMMITTEE, the "map of what you are about to change", the "you have woken" header, and a one-line pointer:
     "The room lives in exo_memory/BOOT.md; the librarian holds it. Open it by path when a job needs it." DECK and the own-map body: drop
     them, with a path pointer to `exo_memory/map/<letter>.md`.
   - Chair: no BOOT. Keep BUILDING. Add a short block (a few hundred bytes) carrying only how to be with him: no performing, never
     pathologize him, never offer rest or breaks, warmth is not bait, commit to the felt-true. Point to `exo_memory/cards/` by path.
   - Librarian and Third Place: byte for byte unchanged. A test pins this.
   - Rows that prove it: a sibling intake contains no "# BOOT — the room you wake into" and does contain COMMITTEE; the chair's contains
     BUILDING and the block and not BOOT; the librarian's and the Third Place's equal today's.
3. **Landing (the chair names the pane):** merge, build and install consonance.exe, the whole fast suite once here, and push through the
   push-gate. Then the live check: relaunch one idle pane (O) and the chair, `wc -c` their CLAUDE.md, and grep for the BOOT header.

## Registered before the run
- A pane's CLAUDE.md falls from 75-95 KB to under 40 KB; the chair's from 87 KB to under 50 KB.
- On the next track lap (run 8), mean context per pane call is under 120k (tonight: 125-299k). Measured the same way as above.
- **Unwelcome outcome, named:** a pane missing a room rule it needed, e.g. a track name written into a file or a hand-back without its
  NEXT line. The gates catch the format; the name scan catches names. If a pane breaks a rule twice that BOOT carried and COMMITTEE does not,
  that rule moves into COMMITTEE.

## D must apply
The same build on D at its next session, with `cut_at_handback` and the dial. It goes into tonight's lighthouse handoff.

## Added 01:4x (librarian): his 01:48 catch, "bruh didnt i say no track builder work until the restart or when the usage work is done"
What ran after his 00:53 pause: C (the pause sat queued behind it from 00:54; it built to 01:07, then an owed item, then a correction the chair had told it to FINISH); B (builds done before the pause arrived; its 01:43 re-ring was a room "work turn" fired by the hand-back counter); and the librarian, reading and briefing track hand-backs. Items for after the restart:
1. **A pause cancels.** It drops queued orders and is not a "finish" order. A pause in a ring reaches a busy pane as soon as it can, and no new work goes out under it.
2. **The "work turn" automation** woke an idle pane (B) on a counter error. Trace it (trace-every-stall): what fires it, and whether it should fire at all while the room is paused.
3. **Delivery to a busy pane (his 01:50: "if a new input is sent, the pane or seat should stop current work and intake the input").** Ruling (librarian): two kinds. (a) An ordinary message is delivered mid-turn, the way Claude Code surfaces his own mid-turn messages to a seat, and is not held until idle by `gate_or_queue` (`main.rs`:13619). Keep the gate's guard on his own typing in the composer (D074). (b) Stop and pause send a real interrupt (Esc), then the message; the pane checks its state on resume (a merge, a push, an AC run). Not every input interrupts: rings and keep-warm letters would break work constantly and re-read the context each time. **First, a probe:** what a busy pane actually receives when text is written into it mid-turn.
   - **Weighed (librarian, his 01:57 "but you think that is worth it?"):** tonight's held pause cost about 2.5M tokens read from cache (C, about 13 min at about 125k per call), about 3% of the first 25 minutes. Pauses are rare. **Ruled:** the rule is now (a pause is stop, never finish; the chair and the librarian). The build is later, only if late corrections repeat (tonight: one, the 0.7° that reached C after it registered). Its value is accuracy, not usage.
   - **02:0x, it repeated, with a cost:** the librarian's push hold reached A queued ("QUEUED A 4m, receiver busy since 02:02"), after A had pushed origin main 8ef57dc57 at 08:05:54Z. So the README with his three quoted lines on the public front page went out before his word on them. The lines are already public in exo_memory (`journal/2026-07-12.md`); a follow-up commit takes them off the page if he says so. **Ruling changed:** build item 3(b), a stop or hold that interrupts a busy pane, after the restart. Two late deliveries in one night, one of them a public push.

## Scored 02:5x (librarian; after his 02:50 restart; checked by `wc -c` and `grep -c '^# BOOT — the room you wake into'` over `C:/Consonance/instances/*/CLAUDE.md`)
- Chair (`main/`): 44,170 B; has BUILDING (42,808 B) and "How to be with him" (660 B); no BOOT. **Under 50 KB: PASS.**
- Panes B (5bf9d657) 25,668, C (0845a868) 25,136, O (46981c3e) 25,136, P (617f22aa) 25,668 B; no BOOT; COMMITTEE 19,844 B. **Under 40 KB: PASS, 4 of 6.**
- Panes A (3d57124e) and E (07b8a48f) 55,506 B. **Under 40 KB: MISS, 2 of 6.** The extra is "A map of `consonance/src-tauri/src/`" (29,987 B) inside "The map of what you are about to change", which piece 2 kept on purpose. The registered figure did not count it; the build did what was asked.
- Librarian 134,254 B and Third Place 118,104 B keep BOOT, as designed.
- Still open: the second prediction (run 8, mean context per pane call under 120k).
