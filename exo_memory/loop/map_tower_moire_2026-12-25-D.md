# The pattern in the solar tower's mirrors (librarian, D, 2026-12-25 10:3x)

**HIS, 10:30, on the idle shot "the solar tower and the hub":** "the solar tower and the hub, there is this cool, but weird pattern in the lines of the panels weird anti aliasing glitch, but it does look cool just not what we want"

**What he will see:** the far mirrors run together into calm, even glass and sky; the lines come in only as he gets near. No waves, no crawling.

## READ FIRST
- His words above. The shot: `app/home/world/idleshots.js:183`.
- `app/home/world/hub/roof.js:17`, `pulse`: our own right way, a line drawn by how much of the pixel it covers.
- `areas/solartower/field.js:28-52`, the mirrors' glass and backs; `far.js` beside it.

## Checked, by reading (T-180 as on 4f5fa73a); not seen running
- The pattern is moire: lines finer than a pixel, beating against the screen's grid.
- `field.js:36`: the lines between the mirror's panels (7 across, 5 up) have a fixed width and never ask how large a pixel is. The far slab wears the same drawing.
- `field.js:30-31`: each panel also leans its own small way, picked from the same grid, so far off neighbouring pixels mirror different sky. That sparkles too.
- The edge smoothing (4 samples) works on the edges of shapes, not on lines painted inside one: it cannot help here.
- The hub's roof panels already use `pulse`. They are not the first suspect.

## The build
1. The joints by the pixel's own size (`fwidth`), as the roof does; past the point where a panel is about two pixels, only their average darkening is left.
2. The lean of each panel fades out over the same distance, and what it did to the glint is kept as a slightly softer glint, so that the field does not go flat or dark.
3. The same look at the backs' rims, bars and tube (`field.js:43-50`), which fade by metres and not by pixels: a long lens still brings them back.
4. Then the same question for the solar farm's rows and any other painted grid in the shots: name them, mend those that show it.
Left over, perhaps: the rows of mirrors themselves are finer than a pixel at the far side. If waves stay after 1 and 2, that is the cause, and it needs the far field joined into a plainer sheet.
TIER: just do it. Three frames of that shot, before and after, once his hub is closed; a moving look too, for a still hides crawling.
**Wrong if** the waves are still there in that shot; or the near mirrors lose their crisp joints; or the field goes darker or duller as a whole.
