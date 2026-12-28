# Idea: the hub's intro drawn by hand (HIS, D, 2026-12-28 10:56)
HIS: "the intro is better, but i wonder if we could make it a different art style completely, like maybe an animated sketched, like stop motion type shit it would be insane"

- **State:** a talk, not an order. No GO yet. Not in D988: the intro as Bravo made it goes into that build.
- **Rough test, made from Bravo's film, not in the hub:** `Z:/consonance/lib-1228/sketch/draw.cjs` (`paper` or `chalk`, 12 pictures a second), films in `Z:/consonance/lib-1228/sketch/page/`. It draws over finished pictures; blurred parts, the car's dark side most of all, come out mushy. The real one should find its lines from the car's and the road's shapes, before blur and glow.
- **Searched, read as search summaries only, pages not opened:** a well known animated film drew mostly on twos and left motion blur out (creativebloq.com/features/how-into-the-spider-verse-got-its-mind-blowing-look); a ready drawn-look library holds each drawing two frames and draws its textures anew (superhivemarket.com/products/boil-hand-drawn-toon-shaders/docs).
- **A help, inferred, not tried:** Bravo saw the opening stand still for about 2.7 s in all while the hub loads. At 12 drawings a second short stops would show less; long ones still would.
- **To look at again:** on 27 December he wrote "a paper t-180 with the wheels"; the seats read it as "proper". Ask only if it matters.

## 11:00, his answer to the filter, and the second try
HIS: "sort of, but the car and track are more full and stylized not just photoshop video filter"
- **Made from the intro's own shapes:** T-180 branch `lib-ink` on Bravo's 00ded44f, only `app/home/intro/scene.js`; NOT for D988, not tested, a first pass. Film `Z:/consonance/lib-1228/sketch/page/ink.mp4`, drawn by `shoot.cjs`, one car of his (read only).
- **Reference searched, summary only:** Redline (2009), solid black shadows and stretched cars drawn by hand (zimmerit.moe/takeshi-koike-katsuhito-ishii-talk).
- **Known faults:** the smoke covers the car in some bends; small loose balls on the straights; the lens is wider and the camera nearer than Bravo's; other cars and window shapes not looked at; the name "T-180 HUB" is not in the film.

## 11:05, the look is right, the colours are not
HIS: "yes sort of like that! but it has to be for every car and random how it was you know? but now different color scheme, i want something more subtle with normal coloring"
- **Made:** `lib-ink`, second commit: grey tar, red and white kerbs, pale blue sky, desert hills, every car in its own paint; smoke from the rear wheels only; the camera farther back for a long car. The purple one is the commit before it.
- **Looked at on six of his fourteen cars,** film `Z:/consonance/lib-1228/sketch/page/day.mp4`. The other eight not.
- **Random:** `keep.js` `pick()` is not touched: one of his cars by chance, never the one shown last.
- **Left:** the black lines across the tar are heavy where one passes close; the fire starts at one place in the middle whatever the car's own exhausts are; tones may still want to be softer (his word).

## 11:07, a good base; the cars were hollow
HIS: "the drawings look like a good base to work off of, but some of the cars when back facing straight is like transparent in the artifact"
- **Cause:** not the colours: the outside of the body was left out and the inside drawn. Mended on `lib-ink` ad47da72 and, for the real intro, `lib-intro-side` 7d26ca1a.
- **Looked at:** all fourteen of his cars, from behind and from the side (`Z:/consonance/lib-1228/sketch/all74.png`, `all60.png`).
- **Left:** the flame comes from the middle whatever the car's exhausts; the black lines over the road are heavy up close; a loose smoke ball at times.

## 11:10, HIS: "now that is the real base"
- **Base:** `lib-ink`, its newest commit (flames from each car's own jets, thin joints in the road, the loose smoke ball gone).
- **How the jets are known:** `turbine.js` lays by `jets|<car>` in the intro's store when it builds a car's plumes; `keep.js` `pick()` hands it on. A car the hub has not built since then has one flame from the middle. NOT yet seen in the real hub: the test page wrote the same record itself.
- **Checked:** fourteen cars looked at in film; the intro and turbine tests 51 pass, 0 fail.
- **Left before it is the real intro:** the name "T-180 HUB" in this style, the opening and the end, how evenly it draws while the hub loads, other window shapes.

## 11:19, the ending, his
HIS: "it needs to do the t-180 360 transition and then the camera zooms into the hood as it rounds the first 360 and does another 180 facing the camera then white to open"
- **Made on `lib-ink`** (newest commit): `scene.frame({ end })`, 2.8 s: 360 by 1.4 s with the camera down on the hood, 180 by 1.95 s, held facing, a white burst from the nose. `road.js` `stand()` keeps the feet on the road while it turns.
- **Looked at:** twelve cars at the hood and facing; three whole films from three bends (`Z:/consonance/lib-1228/sketch/page/ending.mp4`; the hub in it is a clip joined on). Intro and turbine tests 51 pass, 0 fail; none of them covers the ending.
- **Owed before it is in the hub:** `intro.js` and `worker.js` must start the ending when the load is done, hold the box 2.8 s, and fade from white; a skip opens at once; where the name T-180 HUB stands.

## 11:27, the first ending was wrong
HIS: "nooo broo thats all wrong, dont zoom into the car until right before it ends, and plus the 180 spin it does is fast and not continuous from the 360. it basically a 360+180 degree spin"
- **Wrong in mine (11:19):** I cut it in three: a 360, a stop on the hood, a quick 180.
- **Now** (`lib-ink`, newest commit; replaces the 11:19 timing above): one turn of 540 degrees in 2.0 s at one speed, the camera back; it goes in on the hood from 1.72 s; white from 2.12 s, full by 2.46 s. Filmed with three cars; intro and turbine tests 51 pass, 0 fail, none covers the ending.
- **Small faults left:** a trail of dots at the ends of twin flames while it spins; the smoke in the spin is loose balls.

## 11:29, which way it spins
HIS: "very close, except the spin must correspond to the turn it goes into right turns,it spins left, left turns it spins right"
- **Made** (`lib-ink`, newest commit): `road.js` `turnIn()` finds the next bend the car goes into; the ending begins there and turns against it. The car stays part of the way up the bank. Filmed: a left, a right, a left (`page/ending.mp4`).
- **What it costs:** the bends come 2.8 to 4.9 s apart (measured, 2 to 31 s of the drive), so once the hub is ready the car may drive on up to about 5 s before it spins, then 2.5 s. HIS to weigh when it is wired in.

## 11:31 to 11:33, no spin; the line; real tracks
HIS: "its also not going hard enough into the outside banking, it needs to follow a better line, the cars i mean"; "fk it remove the spin altogether, perhaps we can do more variations of turns instead"; "learn from real t-180 track sections"
- **Replaces** the endings of 11:19, 11:27 and 11:29: no spin. Kept as my assumption: the camera goes in on the hood at the last moment, then white (about 0.95 s in all).
- **The road** (`lib-ink`, newest commit, `tools/intro/make_track.js`): from `research/t180_real_track_research_2026-12-14.md` §brief 2 to 7. Eight kinds of corner in one stretch of 2,640 m: in steps, tighter, a long one over a crest, a flick, a hairpin in a dip, one that closes. The numbers of the measured tracks, not a copy of any one's section.
- **The line:** tyres at the kerb before the corner and through it, then over to the other wall. Speed in the picture 62 to 95 m/s. Each opening starts elsewhere on the road.
- **Looked at:** three whole films, two frames of each of the fourteen cars (`Z:/consonance/lib-1228/sketch/page/`). Intro and turbine tests 51 pass, 0 fail; none covers the ending.
- **Owed before it is in the hub:** as listed under 11:19, without the spin; no wait for a bend any more.

## 11:38, set aside
HIS: "as fun as this was and cool, i think we should scrap it and go for some more minimalistic but iconic at the same time"
- The drawn intro stops here. `lib-ink` 1a25a560 stays as a branch, nothing deleted; it goes into no build. `lib-intro-side` (cars no longer see-through) is in the D988 join and stays there: the intro in that build needs it.
- Next: the talk on a minimal one. My pitch to him: black, one line of light that is the banked road, one car through it once, the line becomes the name. NEXT: his word on it, before anything is made.

## 11:39, what people should remember from it
HIS, to "the car, or the name?": "the smoke"
- Said back to him: black; one car slides through once, seen only by its flame; its tyre smoke fills the picture, the name shows in it, and it clears onto the hub. Asked: real-looking smoke or drawn (my view: real). NEXT: his word, then a first film.

## 11:40, HIS GO for the smoke
HIS: "pre rendered HELLA DOPE SMOKE SIMULATION"; then: "it could be like, a train of 4-5 cars going through the same curve different lines through the smoke all affecting each other"
- Made in Blender on D, no window; work in `Z:/consonance/smoke-1228/`. Every car is a solid body in the air, so each tears the smoke of the ones before it. NEXT: a first small film of the smoke, to him.

## 11:41, the cars in the smoke
HIS: "the real t-180s, and they could be random bunch of them every time"
- **The way to it (planned, not built):** the smoke is a film made once, in layers with gaps where the cars go; the hub draws five of the player's own installed cars into the gaps live. So no maker's car is in the film we ship.
- **Made:** `Z:/consonance/smoke-1228/scene.py` (Blender: `b.sh <name> bake|render`), `cars.cjs` (reads the installed cars, writes shapes to scratch only). Small simulation, 110 cells along: `t3`. Large one, 256: `big`, in heavy-run's line behind the landing's tests at 11:46.
- **Looked at:** stills `Z:/consonance/smoke-1228/page/`; a rough film rendering there at 11:51 (`rough.mp4`).
- **Known:** the small one is soft up close; once the smoke reaches the camera it goes flat grey; the name in the smoke and the clearing onto the hub are not begun.

## 11:53 to 11:55, every car, and the sound
HIS: "wait, add ALL THE T-180S, START WITH THE PROTOS, THEN ALL OF THE T-180S COME IN BEHIND IMAGINEEEEEEEEEE"; "IMAGINE THE SOUND IF WE DID IT RIGHT"; "whatcha ma call it the doppler effect or whatever, every t-180s engine noise and turbines mixing together throughout the soundscape"
- **Replaces** the bunch of five: three protos first, then fourteen T-180s, none touching (`scene.py all=17 step=6.2`). First tiny look: the pack is lost in the smoke; the camera has to look up the road at them.
- **Sound:** each car its own source on its own path from the same simulation: engine and turbine apart, true Doppler and distance.

## 12:03, he waits for the film
HIS: "i am waiting for ur sim shit to be done"
- In work: `Z:/consonance/smoke-1228/big17` (208 cells along, seventeen cars, 270 frames at 60 a second), the film rendered behind it (`big17/film`, every second frame). Harmonia asked on the board to hold her timings until it is over.
- **Sound, made:** `sound/mix.cjs` -> `sound/full.wav`, `slow.wav`: all seventeen banks read by the hub's own code, engine and turbine apart, each heard late by its distance, so the Doppler is the paths' own; seen in the spectrogram, heard by nobody yet. The sounds are the makers' work: this machine only.

## 12:16, the sound: each car to be pointed at
HIS: "IT SOUNDs good, but you are right that they blend together, i almost want precision in the sound, like if you close your eyes, you can imagine and pin point down in your head each one as it passes znoomph"
- **Made** (`sound/mix3d.cjs`): the ears stand in the road beside the camera (11.6 m up the wall), so cars pass left, right and close by, 1.1 to 8.3 m off; each placed by the browser's own head model; the others step back while one passes; a breath and a low blow of air at each pass. Slow: a car every 0.2 s; `p_wide`: every 0.35 s, not in time with this film.
- **The film is done:** `Z:/consonance/smoke-1228/page/the_smoke.mp4`, full speed, 6.5 s, seventeen cars, white at the end. The solver skipped 11 of 270 frames; there the smoke of the frame before stands.
- **Open, his:** full speed or slow; cars further apart or not (that needs a new simulation).

## 12:24, on the first whole film
HIS: "the first two protos are dark, plus it just appears on the screen not coming from across, also far left you can see a gap between the track and the edge of the screen with the light illuminating the back drop. also i feel like the cars in the mid and back dont fight through the smoke enough? idk tho"; then: "the sound was rlly good"
- **Being made** (`v2.js` over `scene.py`): a light only the cars take; the film begins with nobody in it; the wall runs on past the picture; the lines cross, each car drags the air and opens a tunnel in the smoke; the pack further apart. The sound's way stays, set to the new film.

## 13:30, the second film
- **Why frames went missing:** the simulation blows up on some grid sizes (speeds run to infinity, `health.py` counts it): at 72 cells every time, at 208 eleven frames, at 84 none, twice. The gap under the cars was my first guess and wrong. So: 84 and its multiples; 168 is running, 252 if he likes it.
- **Settings that let every car be seen:** `res=168 step=9 swing=2.6 fade=14 puff=.45 ppuff=.35 thick=1.3 swell=270 key=20000`; a black sheet over the wall's rim so no outline stands behind haze; the smoke swells to white only after the last car.
- Sound for it: `sound/mix4.cjs`, the cars' lines read from the simulation's own `lines.json`.
