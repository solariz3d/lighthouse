# The name of a place, and the menu of places

Open `index.html` from the disk. It drives in at once: the name comes up by itself. The buttons under the picture do the rest; `M` opens the menu (the key can be changed), left and right choose, Enter goes.

The drives behind it, `day.mp4` and `night.mp4` (1920 x 1080, 25 a second, the rim road at 300 km/h), are not in the repository, for their size; without them the page shows the still of the place.

## The name, second by second

`numbers.js` has every figure; this is the order. u is a 1080th of the screen's height, so nothing of it stands lower than 216 u, a fifth of the way down.

| seconds | what moves |
|---|---|
| 0 to 0.5 | the road the place lies on is drawn from left to right, bent as it is on the map, with the pink slab at its end. Behind it the top of the screen goes a little dark, like a windscreen's tinted strip |
| 0.3 to 0.76 | the road goes level |
| 0.5 to 0.95 | the slab runs back to the middle |
| 0.6 to 1.25 | the letters rise from behind the road, one after another, 0.022 s apart |
| 0.85 to 1.15 | the count under the line |
| 1.25 to 3.3 | nothing moves |
| 3.3 to 4.0 | the letters go down behind the road, and the slab drives off with it to the right |

## The menu

The screen goes dark (0.22 s), the land comes in (0.2 to 0.7), and the roads spread over it from where the car stands (0.12 to 1.4); each place comes when they have reached it. A new choice moves the blue slab there in 0.24 s, and its name rises like the name of a found place. A place not found is a dark slab with no name and cannot be chosen. A station carries a pump. Blue is what is chosen, yellow is what acts, pink is you, as in the hub. A name stands on the side away from the middle of the land.
Going there: a slab of ink comes over at 12 degrees, the car is moved in the dark (0.32 to 0.62 s), and it leaves to the right.

## For the game's script

- `draw.js` asks its pen for seven things: `quad` is `ui.drawQuadFilled`, `line` is `ui.pathLineTo` with `ui.pathStroke`, `text` is `ui.dwriteDrawText`, `wide` is `ui.measureDWriteText`, `clip` is `ui.pushClipRect`, `image` is `ui.drawImage`, `shade` is `ui.drawRectFilledMultiColor`. No turned text and no clip at an angle is asked for.
- `text` gives the letters' foot; the game wants the top of the line. It needs Barlow Condensed as TTF beside the script (SIL Open Font License, as `app/lib/fonts/OFL-BarlowCondensed.txt`); the app's own files are WOFF2, which it does not read.
- `name` and `menu` say false when they are over: then the script draws nothing.
- The key and the wheel's button are one `ac.ControlButton`, which lets the driver change both; the page only knows a keyboard.
- With three screens the middle one counts. On a narrow screen the menu is made smaller as a whole; the name is not.

`places.js` is a copy of the one table of places, for the picture only: the script reads the table. After a change of the land or the roads: `node mocks/places/make-map.cjs`.
