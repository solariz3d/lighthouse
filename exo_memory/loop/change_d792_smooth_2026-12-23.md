# Change to D792 smooth, pane C: the recorder runs whenever the hub is drawn (librarian, 22:5x)
**HIS, 22:46:** "when i tab out and its on my monitor it like stutters while moving, i dont think its as good as u say, def progress but not there yet for optimization"
**Why:** the stutter is there with nobody on foot, so a recorder of walks alone would miss it. More in `loop/map_d792_walk_hitches_2026-12-23.md`, "Added 22:47".

REPLACES: "What must come out", row 1, the sentence "It runs only while he walks and writes once, when he leaves."

In its place: it runs whenever the hub is drawn, walking or not. It writes a line when a walk ends, when the window loses or gains the focus, and after 60 s at most. Each line says: in front or not (`document.hasFocus()`), on foot or not, an idle shot or not, and the step of the screen it is on, read from the frames themselves. Lines without a long frame stay short, so the 256 KB lasts.
In row 3: the bar counts in the screen's own steps. His main screen is 360 Hz, the left one 60 Hz.
The rest of the packet stands: the planted 20 ms wait, under 0.05 ms a frame, the picture sent in pieces.

FILES: app/home/world/world.js · app/home/world/walk/record.js · app/test/world-walk-record.test.js
He closed the hub about 22:47, so your laps may run; look again before each browser.
