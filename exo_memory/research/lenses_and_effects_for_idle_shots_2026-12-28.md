# Lenses and effects for the idle shots (librarian, L, 2026-12-28 07:2x; asked by him)
**HIS, 07:16:** "for some of the idle shots of the cars, i wonder could we fiddle with like, the lenses used, creating the effect of different fov and like whats the word, focal ranges? idk"; **07:17:** "need to research photography and effects"
Beside `car_photography_speedhunters_2026-12-28.md` and `showroom_idle_cameras_2026-12-13.md`. ALL BELOW IS FROM SEARCH SUMMARIES; no page was opened yet. Before anything is framed: open the pages, and real pictures.

## The words
- **Focal length** (mm) sets the field of view. **Wide** (24 to 35) near the car: its nose swells, the hall falls away. **Long** (85 to 200) from afar: the car keeps its true shape, the hall stands large and close behind it.
- It is the DISTANCE that flattens, not the glass; the lens then crops (adorama/petapixel guides, summary; which of them says it was not kept). So a long shot must stand far back: the hall has to have the room.
- **Depth of field:** aperture, focal length and distance together say how much is sharp.
## Effects, and what each needs from the hub
| effect | what one sees | needs |
|---|---|---|
| Dolly zoom | camera moves one way, lens the other: the car stays the same size, the hall stretches or closes in. A deep, layered background makes it read; slow is uneasy, fast a jolt | nothing new on the card; a shot with two lenses (`idleplace.js`:87 has one) |
| Rack focus | sharp goes from the near wheel to the next car | blur. The search returned nothing on it |
| Shallow focus | hall soft, car sharp | blur |
| Anamorphic | out-of-focus lamps as tall ovals, a thin streak, often blue, across a lamp | blur, and a streak on the lamps |
| Panning blur | car sharp, the hall streaks | the table turns, no car rolls in the hub (his, 12-24): only for a camera that rides the table |
| Light painting | a bar of light drawn along the body in the dark | a moving lamp; as "a bar of light" on the old list |
| Polariser | reflections turned down on glass and paint | a value in the paint, for one shot |
- three.js has a depth-of-field node for our renderer: focus distance, focus range, size of the blur (threejs.org DepthOfFieldNode). It is NOT among the parts the hub ships (`app/vendor/three/addons/tsl/display`), and no figure for its cost was found: measured first, on L.
## Pages
en.wikipedia.org/wiki/Dolly_zoom · studiobinder.com/videos/dolly-zoom-guide · adorama.com/alc/car-photography · petapixel.com/2024/10/16/the-automotive-photography-survival-guide · autoblog.com/2020/06/06/car-photography-using-focal-length (the same car at 38 to 200 mm: OPEN THIS FIRST) · red.com/red-101/anamorphic-lenses · nofilmschool.com/anamorphic-bokeh-balls · threejs.org/docs/pages/DepthOfFieldNode.html
## Not found
Rack focus, split diopter, tilt-shift, camera rigs on a car, 85 mm in particular.
