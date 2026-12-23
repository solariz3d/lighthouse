# L403: a shot whose place is not in the world yet (librarian, L, 2026-12-23 03:1x)

**HIS, 03:04:** "there needs to be new camera shots show casing the driveway and the central monument as well."

Neither the driveway nor the monument is built; they come in a later lap, with their own shots. So this lap only leaves the door open.

REPLACES: `loop/packet_l403_picker_2026-12-23.md`, "What must come out" 4. It stands whole, with one sentence more: a shot whose `needs` names a place the world does not have is left out of the draw, without an error and without a wait.
FILES: app/home/world/idlecam.js · app/test/world-idlecam.test.js

- **Must:** a made-up shot that needs a place called `nowhere` is never picked in the 10,000 picks, and every other rule still holds.
- **For C:** `needs` may one day name a place that is not one of the nine areas. Nothing to build; do not make the table refuse it.
- Not in this lap: the driveway, the monument, their shots.
