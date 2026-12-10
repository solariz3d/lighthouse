# "A.I. Cars for Speed Racer" (SIGGRAPH 2008 talk), saved for the T-180 AI driver

Saved at his word, 2026-12-09 23:15 (D): "save this for ai research, people who made the movie for speed racer".

- **Citation:** Brad Herman (DreamWorks SKG), John Gibson and Erik Gamache (Digital Domain), "A.I. Cars for Speed Racer",
  SIGGRAPH 2008 talks, ISBN 978-1-60558-466-9. ACM DOI 10.1145/1401032.1401067. One page.
- **The PDF** is kept locally, not in this public repo (its copyright is held by the authors):
  `C:\Users\nname\Documents\t180-research\AI_Cars_for_Speed_Racer_SIGGRAPH2008.pdf` (D; sha256 in the librarian's note of 23:1x).

## What it says (read in full, page 1)

- The job: 40 cars at 300+ mph, on tracks with inverted loops, for several hundred shots.
- **They tried a real sim first and it failed.** They used rFactor, the same engine that drove the on-set motion base. Its accurate physics was
  "its undoing": neither the drivers nor rFactor's AI could handle those speeds and tracks, and the cars fell off the inverted loops (Fig. 1). Other car
  engines had the same issue.
- **What worked:** a fuzzy-logic car agent in Massive, the crowd software. By default it drives like a car and obeys physics. A layer of rules on top
  says when and how to bend or break physics, and that layer is what kept the cars stuck to the track on the loops.
- **The track carries the information** (Fig. 2): data is painted onto the track for the cars to read, such as where to brake and accelerate,
  passing zones, and the tightness and direction of upcoming turns.
- **Each car reacts to the cars around it.** Per-car variables for aggressiveness, passing, drifting, acceleration, braking and speed give each one
  a distinct driver personality. Aggressive cars ran others off, and on a crash, dynamics took over from the AI.
- The result: a full grid of 40 at near real time, matching the animators' style. In the end it was used for previz, not final shots.

## Where it touches our work (the librarian's reading, not measured)

- It is the film's own version of our two research lines: the driver reading the track
  (`research/t180_driver_reads_geometry_at_runtime_2026-12-03.md`) and reacting to other cars
  (`research/t180_driver_reacts_to_other_cars_2026-12-03.md`). Our builder already writes an AI line at export (`briefs/t180_export_ai_line.md`),
  which is the same idea as their "information painted onto the track".
- Their per-car personality variables match the difficulty and spread work (the AI level per car, the difficulty slider).
- **One difference that matters:** their cars could break physics on purpose. Ours drive in Assetto's physics, so on our loops what keeps a car
  on the track is the line and speed, not a rule that cheats.
