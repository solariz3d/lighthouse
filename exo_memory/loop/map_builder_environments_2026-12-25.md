# The builder's environments (librarian, L, 2026-12-25 03:20). For D, from 16:00

**HIS, 03:12:** "i tried the build in the desert, it shouldnt have its own button, but rather just the builder, then when you open the builder, it can say environments, the desert hub will be the first one."
**HIS, 03:12:** "but also, i want it to load as much of the world as possible so i can see all props and where i am pulled to build the track"
**HIS, 03:13:** "it needs to run smoother still, but does surprise me with how good it is already" · "why does it take so long to load bro"
Before it (`third_place/handoff_2026-12-24-L.md:18-40`): "you make the world first, then once its complete, i see it, and build the track into the environment with my creativity."

**What he will see:** one Build button. The builder opens and asks where: Desert Hub first. He picks it and is high over the whole desert with everything standing in it. He flies to the spot that pulls him and begins there.

## READ FIRST
1. His words above.
2. `handback/p-d812-places-O_2026-12-24.md`: every place comes in by the hub's own loader, far shape first; 39 places and 5 stops; land after 5 s, all after 91 and 114 s; long gaps of 108 to 351 ms while they come in; **the hub's own building is not there.**
3. `handback/p-d812-whole-E_2026-12-24.md`: his way through it, picture by picture; what is weak.
4. In T-180: `app/home/index.html:40` and `app/home/page.js:70` (the button), `app/home/nav.js` (`toDesert`, `?world=1`), `app/index.html:471` (the world is given once, when the builder opens), `app/core/coreshell.js:1687` (`newDoc` takes that same world), `app/preview/worldview.js` (`whole`, `state()`), `app/home/world/areas/index.js` (near and far).

## The pieces
1. **The chooser (the Engineer).** The Desert button goes; the list stands in the builder at its opening and at File, New. A saved track keeps the environment it was drawn in (`world` in the document) and opens in it, with no question. The list is data, one row an environment, so a second one is a row and not new code. **My lean, his to rule: "Empty" stays as the last row,** the plain ground his old tracks lie on.
2. **The whole world, soon (the Tuner).** Two parts: what is missing, and how long it takes.
   - Missing: the hub's own building; then lay the builder's view beside the hub's from the same six places and list each prop one has and the other lacks (poles, signs, plants, rocks, far shapes that go too soon from high up).
   - Time: all far shapes first, the ones in view before the rest; nobody is walking yet, so the loader may take far more of each frame until he first draws, then as gently as now. Inferred, not measured.
   - **Why it is slow, read in the code:** the places are made nearly one after another (`areas/index.js` `loadAreas`: one is made while the last one's shaders wait), in steps of about a millisecond while his hand or eye moves (`outside/desert.js` `frame.spell`), and shapes, shadows and shaders are all made anew at every opening; nothing is kept. The drip was our choice against stutters: the last place came in at 98 s after it (`handback/p-l405-loading-P_2026-12-24.md:12`).
   - **So, for the builder:** (a) a short loading screen that works flat out and shows the world only when it stands; no frame to protect there. (b) Keep what was made: finished shapes and shadow pictures on disk, made once a version, only read after that. (c) Shaders: see first which part of the time is theirs, since the browser may keep some. **Measure the split first (making, shaders, waiting), one run.** The hub can have (b) too.
   - A plain line while it fills: how many places of how many.
3. **The first look (the Artist).** The opening view from high up, the whole map in it, by day, and the flight down from there. W and Shift fly today and the page hardly says so.

**First, one picture for him:** the chooser and the opening view, drawn before it is built.
**Prior art to look at:** how Planet Coaster, Cities: Skylines and Trackmania's editor ask for a map or mood before a new build. Not looked up yet.

**Smoother:** he flew it on the laptop and it is not smooth enough yet. One timed flight while places come in and one after, longest frames named, before anything is mended.

**Wrong if** he opens the desert and something he drove past in the hub is not there; or he waits a minute to see it; or an old track of his opens on other ground than it was drawn on; or the drag gets slower than it is (p95 under 6 ms, `frame-times`, page builder).
