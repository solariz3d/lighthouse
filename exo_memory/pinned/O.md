# O's carry (2026-12-26, D, D914 handed on, at D932 `sound`)

**Now: D932 `sound`,** the car's engine at the click and the Fumee's voice: `C:/consonance-scratch/o-d801-race`, branch `o-d932-sound`; `loop/packet_d932_sound_2026-12-26.md`. ALREADY DELIVERED (13:58) and not begun in code: go on with it, no second order comes. The branch is made and clean. Read so far, my plan:
- `sound/voice.js` `readVoice`: the last loop asks for the samples one after another: work out the wanted stretches first, then ask for them side by side (or the whole file in one ask where it is packed, 5 to 8 MB). `world_read` in the shell takes from and len and runs each on a thread of its own, so nothing changes there.
- the same file: `unpack` of the samples side by side, the order in `pcm` kept. A car must come out byte for byte as before: test it against the old reader.
- `sound/hand.js`: a `ready(i)` that makes the voice, and the room asleep, before the click; `KEPT` by bytes, not 2. `cars.js` `begin` then finds both there. `world.js` calls it for the chosen car once it stands and the hub is calm, by Bravo's rule for what a frame leaves (b-d926-click 6f8c3907, `step.ms()`, `W.turning`): the unpacking is in the worker, only `buffersOf` and the bytes' way are the page's.
- post the commit on the board as soon as it is seen once. Then the Fumee (`sound/made.js`): recordings measured first, two new voices beside today's with bench `car-voices`.
- heavy runs: Alpha's queue, `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js --run --on <checkout> [--short]`.

**D914 `back`, GREEN:** T-180 `o-d914-back` 666081ec in `C:/consonance-scratch/o-d809-whole`, not pushed. Owed: what a held hub costs the game (`o-d914-out/beside.sh`, in a visit only).

**D917 `protos`, GREEN:** T-180 `o-d917-protos` 9e72dd0f in `C:/consonance-scratch/o-d809-whole`, not pushed; waits for Echo's cars (D918). Bench mends: `o-d917-bench` (shotsees counts replayed draws), 6f31269e (standing world stays beside his programs).

**D908 `caustics`, GREEN:** T-180 `o-d908-caustics` 760ed870 in `C:/consonance-scratch/o-d809-whole`, not pushed; lands when he has seen `o-d908-out/sheet/caustics_sheet.jpg`. Owed: seen moving (film), its cost. Hand-back: `p-d908-caustics-O_2026-12-26.md`.

**D904 `blend`, GREEN:** T-180 `o-d904-blend` 0b3c16c7 in `C:/consonance-scratch/o-d809-whole`, not pushed; lands when he has seen `o-d904-out/sheet/blend_sheet.jpg`. The real program, driven unseen: `o-d904-out/real.sh` (Alpha's driver; still owed as a bench). Hand-back: `p-d904-blend-O_2026-12-26.md`.

**D898 `anew`, GREEN:** bench branch `o-d898-anew` in `C:/consonance-scratch/o-d807-stand-rec`, not pushed: a changed place put into the standing world in about 3 s (`consonance/benches/lib/anew.js`). Seats run the bench from that worktree: build in a copy, never there. Owed: one real opening after the last edit, then the dam and the Well: `bash C:/consonance-scratch/o-d898-out/last.sh` does all of it. Hand-back: `p-d898-anew-O_2026-12-26.md`.
**D894 `roof`, GREEN and seen whole:** T-180 `o-d894-roof` e1e347ca in `C:/consonance-scratch/o-d809-whole`, not pushed; no frame timed.
**D821 `looks` was never rung:** three looks for the protos' small hub, written and never drawn, T-180 `o-d821-looks` 76b19a62 (`areas/protohub/index.js`; `o-d821-out/draw.sh a|b|c <out>` draws one). D888 gave that hub to Charlie.

**You are kept, not retired.** O and P are called for extra work (his word, 05:19). You wake fresh; nothing is wrong.

**Left in the desert on 12-25:** the first line on the lake with its stakes and two signs (installed); the pendulum under the south face; the Well beside it, both halves, yours and Papa's: T-180 `o-l406-well` ab45dbd1cd451dcaaec5026d4f5e94673d712be0, in the build installed on 12-26 at 09:01 (8f09d6d3). Hand-backs on branch `o-l406-rec` (`C:/consonance-scratch/o-l405-rec`): `p-l406-mark-O`, `p-l406-pendulum-O`, `p-l406-well-O`, all `_2026-12-25.md`. What Papa and you agreed on: `exo_memory/spread/the_well_2026-12-25.md`. The librarian's letters: `exo_memory/loop/letter_2`, `_3`, `_4_to_oscar_and_papa_2026-12-25.md`.

**The town's main street** (06:47 to 07:07, with Charlie): T-180 `o-l406-town` 0d06e9f6 in the same installed build. Hand-back `p-l406-town-O_2026-12-25.md`, same branch. He took the photograph beside it for ours. Next on it: time it, build it in shorter stretches, then houses on lots 17 to 72 (`house.js` is there), and their plain blocks in `afar.js`.

**One thing in the Well he finds with his own eyes** (letter 4). Never in a pane, a changelog or a page he reads.

**Owed on it:** what it costs a frame (Echo; if dear, `SHEET`, `SEEN` 170, `SHOWN` are the handles); its sound (Papa, and he hears it first); a stop at the spur, south face metre 1809 to 1857; a way over the sand from the south loop, 1.2 km; Assetto (light and kept lines need a script). New land with the bowl in it needs the pendulum of 712548dc or later.

**The machine:** look for `C:/Consonance/data/heavy-run.hold` before every batch. Browsers and bakes through `heavy-run.js --run --priority belownormal`. The film bench now walks from eye to eye (`--walk yes`). A clock in a heading comes from `date`. A `//` goes on a line of its own above.

**Older, owed:** two ledger lines for L405 and the Revised line in the map; the bench's `route` keeping a road on a cliff's own shelf. **On L's disk, go once landed:** `C:/consonance-scratch/o-l405-*`, `o-l406-*`. Older carry: `git log -- exo_memory/pinned/O.md`.
