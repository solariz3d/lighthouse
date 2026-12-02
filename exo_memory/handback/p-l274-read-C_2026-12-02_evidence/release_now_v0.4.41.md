== v0.4.41 | T-180 Track Builder 0.4.41 | 2026-12-01T19:13:28Z | draft false
### Added

- **The preview shows the edge apron and the underside, exactly as the export writes them.** The exported track had them and the preview did not ("the miss match between the in game export having the apron, and then it doesnt show in the preview in track builder"). They are built in the background, so the page never waits, and drawn within 800 m of the camera; the status line says "building the apron…" meanwhile.
- **Track ▸ Edge apron has a Slope (0 to 30°) and an Underside depth (1.2 to 3 m) beside its Width.** Asked for as "it works tho just needs more room to tweak". The hull under the apron follows what you set. Each is one undo step and is saved with the track only when set, so a track that never sets them exports exactly as before. The slope is measured from the road's bank, not from the curve of a cupped road at its edge, so on a banked road 0° tilts with the bank and a level apron at the crest needs a slope about equal to the bank. The menu says when a setting no longer catches a wheel that drops off the edge: a flat apron is runoff, not a catch.
- **The pit lane is checked as you build.** The status line and the checker panel count its problems: on a closed lap as problems the export would refuse, on an open track as the warnings a Test export would list. The check runs again only when something it reads changes.
- **Sculpt ▸ Even brings a selected run to one width, from its first metre to its last.** Grabs and width strokes leave an edge scalloped, and no tool evened it. Drag a width handle or type "even to m"; beyond the run the width holds for 20 m and eases back over 30 m, and the message says which edge was kept and how far it moved. One undo step.
- **A road's right side can have its own width.** "right width m", beside "width m", moves only the right side, so a road can widen on one side. Tracks made before open and save byte for byte ("old tracks stay the same, it allows for new tracks to have the individual sides of width").
- **The flowing bank: a "flow" box on the bank field.** A bank laid through several marks stopped rolling at each one, felt as a bump in the middle of an S. Ticked, the bank flows through its marks ("bank 1 at m", "bank 2 … at … m"). A list it cannot lay is refused, naming the mark and the room it needs, and dragging its handle stays smooth.
- **View ▸ Reference track… draws a track installed in Assetto Corsa under yours, as a see-through shadow,** at true scale with its start on yours, to compare designs by eye and get a sense of scale. Line draws its AI line and Road its road. It never enters your track, a save or an export.
- **A click on a saved piece shows it as a ghost; Place piece lays it.** The panel shows the numbers that made it, so you can change them first; Cancel piece or Esc drops it. A saved piece keeps those numbers in a `.t180recipe` file beside it, which Rename carries and Delete removes.
- **The left column fades out when the pointer leaves it,** to give the preview more room, and comes back at the window's left edge or with Tab.
- The mesh reader tool reads cupped, banked and ramped roads more truly.

### Changed

- **A bank carries past a full turn into the next one instead of unwinding:** typed, dragged in Sculpt or brushed. The field still shows the bank within one turn. Saved tracks are unchanged.
- **Sculpt's Grab keeps the bank when you pull a banked road's edge out or in.** The edge moves along the road's slope, so the road widens without flattening (a 4 m pull on a 20° bank used to leave it 5° flatter). On a bank the grabbed edge no longer lands exactly under the pointer.
- **After a width brush, Extend with the width left as shown holds the width,** instead of carrying the brush's narrowing on (about 10 cm every 100 m).
- **An extra turn or climb can bend as far as the first one, even on a short piece,** and an extra bank, width, cup or edge change can be as short as the road as built can carry. A held drag says where it is held and why.
- **Sharp refuses a corner only on a red;** an amber no longer stops it, and the checker shows it as it does for Extend.
- **After a jump, the landing starts at the width, cup and edges typed for it.**
- **The look is redrawn on one corner scale, with no coloured glow** ("the refactor looks good enough"). Focus is one ring, on every control.
- **Marks, handles and the small windows on the view wear each theme's colours** ("yes handle colors per theme"), and the windows blur what is behind them ("I like the blur i think..."). A piece's later changes are quieter: one dot at rest, the whole mark on hover (the turns were "way too cluttered").
- The left column is docked at the window's left edge.
- Extend, Straight, Undo and Redo are the panel's first row again, with or without a ghost up.

### Fixed

- **The preview's underside is the one the page's Export writes,** vertex for vertex.
- **Opening a track builds its apron and underside once, not twice.**
- **The pit lane's count is always the shown lap's,** also while a Bend or Climb is dragged.
- **The next piece's ghost lies where Extend places it after a grab or an Even.** It could sit metres beside the road; the Jump's ghost, an Undo's ghost and a saved piece's ghost are fixed the same way.
- **Sharp's radius check reads a raised right edge as its own.**
- **The exporter no longer writes an AI line that Assetto Corsa cannot load for a near-vertical wall.** Such a track is exported without an AI line, and the banner says why.
- **The pit lane's gap from the road can no longer be set below 0.1 m.** A gap of 0 made the export refuse the lane; a saved track with a smaller gap opens and exports as before.
- **Menus:** File and Edit open rightwards, so a long track name is not cut; Export to Assetto Corsa shows its hover in Aurora, Skyline and Skyline Night; SIGIL's menu titles hover; a field clicked into wears one frame.
- **Hovering a box inside a row shows one explanation, not two.**
- **A refused preview no longer stays on screen after the fields are fixed.**
- Renaming a saved piece keeps its numbers.

### Known issues

- **On a straight piece the road as built still re-rounds a flowing bank;** it is exact where the road turns.
- **After a grab or a hill that reaches the road's end, Extend with the fields as shown carries that slope on along the new piece.** The ghost now shows it.
- A track saved with a right width does not open in 0.4.40 or older; set the right width back to the width first. 0.4.40 opens a track saved with an apron slope or underside depth but ignores both, drawing and exporting 25° and 1.5 m, and drops them if it saves the track.

