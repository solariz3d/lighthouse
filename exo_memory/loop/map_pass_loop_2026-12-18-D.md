# Map: the pass loop. One forward run, land, scan, all fresh (librarian, D, 2026-12-18 23:5x)

His words, 23:5x D (`librarian/2026-12-18.md:18`): "I want every forward motion through the graph to be one singular run that makes the solution we need, even if it could be broken, because then once harmonia lands it and you see it, you scan it with the room and the original inquiry to see if it matches, if it doesnt, then it goes back into the graph forward motion again to be fixed with a tighter vector. And every time, the orch, and all the panes compact to fresh to save tokens, and this would mean you have to too, and so does harmonia."
His order, 23:5x D: "fuck it lets make it the new way first before any other real work". And: "also wtf harmonia hasnt even been working".
The same design, his 12-16 10:56 D (`loop/map_d733_red_route_2026-12-16-D.md:3`): "instead of going back to the orch, wouldnt it make sense to still send the failures to harmonia to land, then sends to the lib for them to try and figure out with the library, then once it is, it is then sent back to the orch?"
TIER: prove it for the delivery code (the red route, the close and the fresh); check it for what a fresh chair wakes into; just do it for the words. The split is the chair's.

## The loop he asked for
1. The chair reasons the split from the map and registers one graph. The pass runs to its end with no replan in the middle.
2. Harmonia lands it.
3. The librarian scans the landing against the room and his original words, and writes the result down.
4. The lap closes. The chair, the librarian and Harmonia go fresh. The panes already did, at each hand-back.
5. No match: a fresh chair opens the next pass from the scan's tighter map. Match: the all-clear goes to him.

## What today's build already does (checked tonight)
- Panes go fresh at hand-back: board 05:50Z and 05:52Z, "fresh at hand-back -> A", "-> E".
- The last green sink rings Harmonia: `consonance/src-tauri/src/graph.rs:891` `land_sink`.
- A lap close retires the chair, the librarian and Harmonia: `retire.rs:102-134` `filed_after`, read at `main.rs:12466` (fixed seats) and `main.rs:12605` (Harmonia).

## The gaps, each with its line
1. **A red stops at MAIN.** `graph.rs:989-1026` `red()` rings the chair and hands it the baton. Tonight both reds of D734's first graph went that way, the chair replanned, and Harmonia was never rung: 0 landings in the 65 minutes since launch (5 of 6 sinks of the second graph green at 05:52Z, lap.jsonl). The build is D733 piece 1, mapped whole at `map_d733_red_route_2026-12-16-D.md:9-17`, seams (a) baton, (b) greens not downstream of the red, (c) the red's own text. Its prerequisite is the verdict gate, built this pass by A (`handback/p-d734-verdict-A_2026-12-18.md`, under P's review).
2. **A second pass inside the same lap closes nothing.** The replan kept "LAP: D734 same lap" (`loop/packet_d734_replan_2026-12-18.md:3`). No close, so no fixed seat went fresh; the chair reported 146k at 05:47Z. One pass has to be one lap id.
3. **File-then-open within a minute is read as no close.** `retire.rs:79-82` `LAP_CLOSE_SETTLE_MS`, `:104-106`. Prior attempt and why it broke: L374, his 12-09 17:2x (`librarian/2026-12-09.laptop.md:776`: "you broke all the seats"). The seats were retired after the next lap had opened, mid-work. So the order has to be: scan written → lap filed → three seats fresh → the fresh chair opens the next pass. Never file and open in one breath.
4. **Nothing on a fresh chair's wake names the next pass.** `consonance/tools/handoff-check.js` check 7 shows an open lap with its map and his words; after a close with nothing open it shows none. `loop/OWED.md:3-4` is read from origin/main, so a local row is invisible until pushed. A ring sent to the old chair is lost at its fresh; `main.rs:12564` `hold_for_respawn` only holds a ring that arrives during the respawn. Where the next-pass pointer lives is unbuilt.
5. **The scan has no file.** Today the librarian reads a landing and answers in chat. The loop needs one file per pass: his inquiry verbatim, what landed (shas), MATCH or TIGHTEN on a machine-read line, and for each miss what the room says and the tighter vector. It also carries the history (pass 1 missed X because Y), since the librarian that scans pass 2 is fresh. Prior line: the decision seed (`librarian/2026-12-18.md:6`), his 09-15 "quantize the generator, not the checklist" (`third_place/2026-09-15.md:185`).
6. **Where broken work lands. His, open.** The 12-16 ruling (`map_d733_red_route_2026-12-16-D.md:11`): "Harmonia lands NO red code": greens and the red's record go to main, the broken branch is kept. Tonight: "even if it could be broken". My reading, put to him at 23:5x, no answer on disk: main gets greens and the record; "even if broken" means the pass is not stopped for a replan.
7. **The loop has no bound without him.** Proposed, mine: three passes on one inquiry without MATCH stops the loop and brings it to him. His 22:5x: "the whole point of consonance eventually is for it to be for others without me there."
8. **The board mislabels the landing ring, and "green" does not mean the work is good.** At 05:54:54Z the app wrote `call_librarian P -> LIB [Received]` for its ring to Harmonia (it reuses the librarian-call door, `graph.rs:902` `pane_call_librarian_exec`); the text went to Harmonia's pane, nothing came to the librarian. The same ring says "green at every sink" while P's hand-back is VERDICT: HOLD: the edge gates read files, not verdicts. Both read wrong on his screen (his 23:56 D: "all the panes r like yes send to the lib???????? WHYY").

## Falsifiers, fixed now, each with its why
- F1. Between a pass's first root delivery and Harmonia's landing ring, the board has zero `RED … -> Main` rows. Why: "every forward motion through the graph to be one singular run".
- F2. After each landing the scan file is committed before the lap's `filed` row, and the board shows a fresh row for the chair, the librarian and Harmonia before the next pass's first root delivery. Why: "every time, the orch, and all the panes compact to fresh … you have to too, and so does harmonia".
- F3. The fresh chair opens the next pass with no ring after the close and no word from him; the new LAP.md row cites the scan file. Why: his 22:5x, above.
- F4. Recorded at each close, by `node consonance/tools/usage-median.js --since <the pass's open>`: the chair's and the librarian's context, and the pass's requests. No pass or fail line yet; tonight's first hour (954 requests, chair near 146k) is the figure to beat. Why: "The orch was also at a high context."
- These stop applying if he changes the loop's shape; they are scored against his words above, not against this list.

## What to run first
D734's pass finishes: P's review is the last sink. Its landing is the loop run once by hand on today's build: the librarian writes the scan file, the chair files D734 and opens nothing for over a minute, and the board should show the three fresh rows. That tests gap 3's order before any code. Then this lap, from its own id, based on A's landed gate.

## Waits behind this, at his order
D734's follow-up (recall by meaning; his choice of route, `map_d734_reds_2026-12-18-D.md:45-46`), D733 pieces 2, 3, 4 and 6, lap 6.

## Also carry
Any packet that makes a model call names the model: `/model` saved fable as the global default tonight (`librarian/2026-12-18.md:14-15`).

## Absent
No scan file exists for any lap. No count of passes per inquiry exists. Nothing measures a pass's cost on its own; F4 starts it.

## Added 12-19 00:0x D: the seed and the recall are this loop's other two parts
His, 12-18 23:5x D, asked whether the new way is good and answered with its weak points (the librarian's check at the end, each pass writing why it missed): "thats also where the other fix comes in where we mix the memorycore seed thingy mabobs".
- **The seed is gap 5.** The scan file is the pass condensed before the threads dissolve, his 12-18 23:0x: "we need to take the transcript before it dissolves and condense it into an elegant artifact that quantizes the pattern of the context into a seed" (`librarian/2026-12-18.md:6`). It is what every fresh seat wakes into for the next pass. Built inside this lap.
- **The recall covers the check.** A fresh librarian scanning a landing is the case the recall hook is for: the room's lines in front of the seat before it answers (`loop/map_recall_lighthouse_2026-12-18-D.md`). The scan is also the recall's exam B as it stands (the same check on fresh seats, with and without). The recall's build stays behind this lap at his order; the loop is where it gets measured.
