# The hub opens in 5 to 10 seconds, and the intro earns its place (librarian, D, 2026-12-25 08:4x)

**HIS, 08:37:** "well, it is okay for me to see and test now, but it needs to be fast, it needs to be under like 5-10 seconds. perhaps we can make a better engaging intro to eat into some of the time"

**What he will see:** he opens the app, something good is on the screen at once, and within 10 seconds he is in the hub and can use it. Nothing he flies toward is empty when he gets there.

## READ FIRST
His words above, and of 12-12 on the intro (`briefs/t180_home_launcher.md:295-302`): "the intro is too fast, doesnt even let us get time to load"; "too much like consonnce intro, make it so its real racing lines"; "or maybe something else entirely, something unique and abstract conveying T-180S". Then `research/webgpu_loading_without_stops_2026-12-23.md`, `handback/p-l406-loading-E_2026-12-25.md`, `handback/p-l406-drive-E_2026-12-25.md`.

## Where it stands (L, 14 cars, one opening; D not measured)
- The hub first shown 15.6 s after the blank page; every place standing at 160.9 s (`p-l406-drive-E`, the table; the build a7851c1d, before the later loading commits).
- In the builder's desert: 11 s before the first picture, about 5 of them land and roads worked out on the page; every place in 58 s, was 163.
- **A second opening is hardly quicker:** 119.3 and 115.3 s (`handback/p-d807-stand-O_2026-12-24.md:15`, D). The research's likeliest reason: the browser's shader store is 6 MB and one opening writes about 12, so it pushes its own work out. No switch for it is set in the app (`grep` over `src-tauri`, today).
- The intro today: lines that become one racing line, at least 2.5 s, at most 15 (`app/home/intro/intro.js`). At 15.6 s the load is longer than its cap.

## Three clocks, not one
1. **Something moving on the screen: under 1 s.**
2. **In the hub, with his car, usable: under 5 s is the aim, 10 the most.** On D and on L, second opening and first.
3. **The world out there:** what he sees from the hub stands when the intro ends, in its far shape at least; the rest by the way he heads, nearest first. Never an empty bowl.

## Ways, the largest first (mine, to be proved or thrown out by one trace)
1. **Work out nothing that is the same on every PC.** Land, roads, their sides, walls and lamps come out the same each time (Echo: the same hash, 1,650 pieces, 335 MB). Made once at the build, or once at first start and kept on disk. Mind: 335 MB cannot ship as it is; pack it or keep it locally.
2. **Shaders:** far fewer kinds; the store made big enough or kept by us; a first start after a new build may prepare them once, and says so. The research has the order of trials.
3. **Far shapes first,** whole places after the hub is up.

## The intro, my lean
A short film and not a live scene, so that it starts at once and costs the loading next to nothing: **from the driver's eye, flat out over the desert road at dawn, no car in the picture (they are another author's work), the gate comes up, into the dark of the way in, and out of that dark comes the live hub.** The dark hides the join for any car and any hour. The driving is the length of the load: it stays on the road until the hub is ready, then takes the gate. Any key skips it. Reduced motion: a still.
The other way is his of 12-12: abstract, lines and light. Two short drafts side by side, he picks. His own music stays his: silent, or engine and wind only.
Prior art: `app/home/intro/intro.js` (ends when loaded, skip, cap), bench `world/film`.

## First
One trace of an opening on D, page and drawing process side by side, twice in a row, after he has flown the build. It says which of the ways pays.

**Wrong if** the intro is long because the load is long; or he sits in the hub and it stutters because the work was only moved behind the film; or he flies to a place and it is not there.
