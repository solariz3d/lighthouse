# Map: a car's engine starts at the click (librarian, D, 2026-12-26 14:0x)

**HIS, 13:55:** "also why does fetching sound take so long, it should be almost instant when clicking startup for the cars."

READ FIRST: his words; `research/webgpu_loading_without_stops_2026-12-23.md`.

What he will see: Start vehicle, and it cranks. "Fetching its sound" is not seen for the car on show.

**Checked, in the code at 7ed27776 and one run of `voice.js` in node, the unpacking left out:**
- Reading and sorting one car's bank is 17 to 56 ms of work. The files are 5 to 8 MB. So it is not the size.
- `sound/voice.js` asks for the bank in 10 to 33 pieces, each after the one before has come (`readVoice`, the loop over samples). Every piece goes worker, page, program, page, worker (`hand.js` `worker.onmessage`, `world.js:751` `bankPiece`). While the hub loads the page is late for each.
- Then 10 to 34 samples are unpacked one after another, a new decoder for each (`vorbis.js` `unpack`).
- Nothing at all is begun before the click (`cars.js` `begin`), the room for sound included. Two voices are kept (`KEPT = 2`), so going back to a third car fetches again.

**Not measured:** the seconds in his hub. The bench `world/car-voices --at-once 1` reads them alone; in a loading hub it is longer.

**What must come out**
1. The bank in one ask, or at most a few side by side.
2. Samples unpacked several at once; the start's own first, the rest while it cranks, if that is still needed.
3. **Begun before he asks:** the chosen car's voice made ready once the car stands and the hub is calm, by the rule of D926 (what the frame leaves). The room for sound with it, asleep.
4. More than two voices kept, by their size (21 to 29 MB each unpacked).

TIER: check it. seen at once: yes; cheap to undo: yes
FILES: app/home/world/sound/{voice,hand,vorbis,cars,bank-worker}.js · app/home/world/world.js (bankPiece)
**Wrong if** he clicks Start on the car on show and waits, once; or the turning car stops while a voice is made ready; or a car sounds another way than before.
