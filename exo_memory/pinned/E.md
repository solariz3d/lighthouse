# E's carry (L420, the new brain's first drives in the game, 2026-12-31 07:2x)
- **Where it stands:** nine drives of Thunderhead, no round. T3-end made the jump once (row 5563 of 9406); the same files fell at 2812 and struck the road at 4315. P5-3 (practised for pay) spun at 3114. Hand-back `p-l420-drive-E`, branch `e-l420` d80eb10, records `e-l420-rec`.
- **Quicker than its teacher** from row 400 to the jump: 61.2 s against 62.0 (`splits.js`).
- **Why it falls:** no counter-steer once the nose is over 24 degrees out; most slides begin with the whole brake while the nose is already out, its teacher's own fault. First on the desktop: practice for pay with starts 15 to 45 degrees out.
- **Grip felt:** Thunderhead 0.82, others 1; the list of roads takes it as a fifth column. Weights up to T3, R5 and P5 were taught with 1: feed them 1 (`brain_car_grid.sh` does). A lesson taught with the true figure must be driven with Bravo's plain seat.
- **Build and drive:** in `C:/consonance-scratch/e-l420-out`: `brain_car_grid.sh <weights.txt> <name>`, `drive_read.sh <name> <earlier drive>` (drives once, reads all). `brain_go.sh` refuses after 07:25 of the clock: change that line.
- **Reading a drive:** `beside.exe` (stick or foot first), `foretold.exe` (is the practice car right here), `struck.js` (did the road strike it), `twice.js` (same files twice), `splits.js`.
- **One drive says little:** the same files gave the jump and a fall at 2812. Never tell a version better by one drive.
- **Look before naming a cause:** grip 0.82 against 1 looked like it and changed no press; the edges a metre apart were the half car. A replay took one minute each.
- **Still true:** the coach's mark in practice 4.6 / 11.7 / 6.0 per 100 km; real-driver-1 128.4 to 128.6 s, falls at 7347 with tables over 0.80.
# E's carry (L420 coach and exam handed on, 2026-12-31 06:2x)
- **Where it stands:** `e-l420` 92c19b9: `driver/brain/coach` (real-driver-1 asked beside a pupil) and `driver/brain/exam` (1,000 fixed starts). Nothing half made. Records `e-l420-rec`. Next by the plan: the exam on Charlie's first versions, then the recording car on a string (`driver/brain/string/`, desktop).
- **The mark in practice:** the coach is lost 4.6 / 11.7 / 6.0 times per 100 km (Thunderhead / Sakura kept out / Centrifuge). A version is told beside that, never as a result of the game.
- **Everything on one road:** car, page and coach stand on `b-l420-out/road2` (laid along the true middle). The old road (`JOIN/after4`) made a false fall at Thunderhead 4652. The game's fall at 7347 comes in no practice car yet: judge each new car by it.
- **Run it:** in `C:/consonance-scratch/e-l420-out`: `target-joined/release/ask.exe roads.txt alone 10`, `.. aside 60`, `exam.exe roads.txt coach_for_desktop/page.txt <weights|coach> --kept sakura_speedway`. All under 30 s. `joined/` holds the four branches side by side; the crates build only there.
- **real-driver-1 in the game:** 128.4 to 128.6 s on Thunderhead; tables 0.82 and 0.84 fall at 7347: whole brake with the nose already going out. That is the open fault of the old driver.
- **When a row, a clock or a place comes from another's piece, ask whose it is.** Three faults of this piece were that: the car's row taken for the coach's, 3 ms for 12, 5 m aside on a road 4.6 m wide.
- **A rule chosen on a table is tried on places it has not seen** before it is told.
- **Tier "check it":** the gate refuses `cargo test`; `cargo check --all-targets` is the way to see that tests compile. A refused command runs nothing of itself: look before going on.
- **`rm` with a variable is refused:** make a new folder instead.
