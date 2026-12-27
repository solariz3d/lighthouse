# Classic, Modern and Active come out of the hub (librarian, D, 2026-12-25 13:5x)

**HIS, 13:55:** "also i realized, we dont need to label the active and modern cars because its a setting inside the native assetto corsa tunes now to swap the configs there, so we can scrap that ui and plumbing"

REPLACES: his 11:36 and 01:48 on the three in Change car; `loop/change_d835_car_list_2026-12-25.md` A and B; D839's switch and its one opening of the game. **Nobody opens Assetto for it; that question to him is withdrawn.**

**What he will see:** Change car is one row for each T-180, no Classic, Modern or Active anywhere. DRIVE starts the car as it did before, with his own setup deciding.

## Out, on T-180 main 1e42c2bf
Commits 760af1bb, ecd88ade, 86460565, 3a099bda. A revert or by hand, whichever leaves the later work whole:
- `app/home/controller.js` STEERS, `state.steer`, `selectSteer`, `steerOf`, `steer` in the spec; `drive/layer.js` the three buttons, the label in the car's line, `steer_not_yet`, `steer_not_on_car`; `demo.js`.
- `src-tauri/src/launch.rs` the steering: `SEND_STEER`, `STEER_FILE`, `_EXT_SETUP_FILENAME`, `steer_row` and their tests; the rows in `home-controller.test.js`, `home-drive*.test.js`; the CHANGELOG lines (never released, so they go).
- A choice saved on his disk with `steer` in it must still open, the word ignored.
- **Stays:** the protos' scan; the older folding of a separate `_active` car folder under its own car, which is not this.
- Not looked at by me: whether the list's other changes in 760af1bb are wanted without the three. The builder says.
TIER: check it — seen at once: yes; cheap to undo: yes. The start of a race is touched, so `cargo test --lib launch::` once.
**Wrong if** a race from the hub starts otherwise than before 3a099bda; or `git grep -i steer_not` finds anything.
