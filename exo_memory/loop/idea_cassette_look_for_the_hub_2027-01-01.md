# The hub's menus in the colours of nineties Lithuanian cassette covers (his idea, L, 2027-01-01 03:42)
**HIS:** "https://aesthetics.fandom.com/wiki/Lithuanian_Eurodisco id like to see the UI hub elements have this theme, it reminds me sort of speedracer in its own unique way without ripping it" · "could do artifacts"

**Shown to him:** the real hub (8f322f8c) wearing a trial look, dark and white, on Drive and Content, with the real covers beside it. An artifact, "The hub in cassette colours". Nothing is built into the product.
**Where it lies (L only, so far):** the look `C:/consonance-scratch/lib-euro-0101/app/themes/euro.css` with its textures `themes/tex/euro-*.png` (made by `tex.py`); the scripts that dress and photograph it in `C:/consonance-scratch/lib-euro-0101-work/` (`shoot.sh <name>`).
**From the covers:** four stripes, sprayed edges, sunset letters with a dark line and a hard shadow (Ledi Disko) · marbled ground (Lektra) · foil sticker, ours "T-180 Star" · letters up the side · brush script over fat letters. On Content each car's picture becomes its own cassette insert: flap, spine, front.
**Agrees with our own direction** (`research/speed_racer_ui_direction_2026-12-09.md`): slanted keys, one big DRIVE, hard edges, no blur, nothing of the film's. **Goes against it:** rule 3, no gradient letters. His word is newer.
**If he says go:** an eighth look beside `hub.css`; fonts Righteous, Bowlby One (OFL) and Yellowtail (check its licence text) bundled with their licences; the cassette needs the hub to draw a car on a clear ground; the world's own menus and the builder wear it too. The covers themselves go into nothing we ship.
**His to choose:** dark, white, or both.

## His answer, 03:55 and 03:56
**HIS:** "i love the cassette ideas for the media shot of the cars, yes like that in EVERY THEME. but for the global theme of the aesthetic, mix it with Dark Aero, Aesthetics Wiki (https://aesthetics.fandom.com/wiki/Dark_Aero) - Draincore, Aesthetics Wiki (https://aesthetics.fandom.com/wiki/Draincore)" · then: "NOT for every theme that exists, but the cassettes will be the same with our style we made with the euro one regardless of which theme is equipped, but there will also be a new theme that adopts what we are going for, u get what i mean"

**So, decided by him:**
1. THE CASSETTE, one style, the eurodisco one, the same whichever theme is on. Shown with the Hub theme and with Aqua: it stands by itself (`.euro-card` in `nova.css` carries its own colours).
2. ONE NEW THEME beside those there are, none of which changes: eurodisco + Dark Aero + Draincore. Black glass, four lit stripes, slanted keys lit from under, waves of light, chrome blades with split colours, gleams, DRIVE burning behind glass.

**Shown 04:0x:** the same artifact, new version. Files: `C:/consonance-scratch/lib-euro-0101/app/themes/nova.css` over `euro.css`, textures `tex/nova-*`, made by `lib-euro-0101-work/tex2.py`; photographed by `shoot2.sh <name>`.
**Open:** his eye on the new theme, and its name ("nova" is only the file's).
**For the build:** the cassette's car needs a clear-ground picture of every car from the hub's own renderer; fields from `ui_car.json` (maker, name, power, torque, weight, top speed), missing ones left out; long names must fit the front and the spine. The glass blur lies over the live world: its cost on the laptop is not measured.

## His answer, 04:01
**HIS:** "i like it a lot more, but im not sure what that shape in the middle above race is, i know its like some abstract styling but i dont like it, also all the stylized fonts need to be more serious, but elegant"

**Done:** the chrome blades are out everywhere, never to come back. Every fat, rounded and brush letter is out, the cassette's included, and its "hot lap!" scribble. Two letterings shown on the real hub: WIDE (Michroma, mine to recommend: it fits the black glass and its 0 reads as a 0) and ROMAN (Marcellus: the more elegant, but its 0 in "T-180" looks like an O). A fashion serif (Bodoni Moda) was tried and dropped: its thin strokes vanish over the swirl. Styles: `nova-type.css` over `nova.css`; `shoot3.sh <name>`.
**Open:** which lettering, and the theme's name.

## His answer, 04:04 and 04:05
**HIS:** "wide lettering and then its close, we just need to unslopify the sizing with real design philosophy of graphic design, we may have some research on hand, but should do new research too" · then: "what we learn could also affect all themes if we learn how to do it right"

**Decided:** WIDE lettering (Michroma).
**Done:** one scale under every theme, `research/one_scale_for_every_theme_2027-01-01.md`. Shown before and after on the same artifact: new theme (Drive, Content), his Hub theme (Drive), and the cassette with its grid. Styles: `C:/consonance-scratch/lib-euro-0101/app/themes/scale.css`, over the others; dressed by `lib-euro-0101-work/scale.js`, photographed by `n.sh <name>`; the list row is 32 in `content/page.js`.
**For the build, in this order:** the scale first, for every look (it is the floor the rest stands on), then the cassette, then the new theme.
**Open:** his eye on the sizes, and the theme's name.

## His answer, 04:16
**HIS:** "it made me realize we had it right in the beginning, except the top right where it says rescan, in the new one that formatting is better"

**Decided:** the FIRST sizing stays, everywhere, in the themes there are too; the one scale is out. Kept from it: Rescan matches the tabs (28 high, same letters) and stands 16 from the edge. I read "right in the beginning" as the cassette too; said so to him.
**Done:** `themes/corner.css` over `nova-type.css`; `scale.css` is not loaded; the list row is back to 28. Shown on the same artifact.
**For the build, now:** the corner, the cassette, the new theme. In the app the window's own buttons stand right of Rescan: there the 16 is the gap to them, not to the edge.
**Open:** the theme's name; his word to build.

## His order, 04:18
**HIS:** "now we need to make an art piece for each t-180 that is unique and in different unique cassette styles"

**What it changes:** the cassette is no longer one eurodisco style for every car. Each car has its own, shown whichever theme is on. Augury keeps the eurodisco swirl.
**Done, 04:28:** fourteen covers, each with flap, spine and front in one style, shown on the same artifact as a shelf of spines. Styles: Augury eurodisco · Mach 6 seventies blank tape, its wheels dead centre on two reels · Gigerbon royal gold, banknote rings · GRX art deco · Hangul eighties Korean pop · Lightning Japanese city pop with a paper strip · Matryoshka Soviet MK-60, the car nested three times · Corsair two-ink jazz sleeve, 18 cylinders · Talon radar drawing · Fumée smoke · Type A supermarket own brand · Type E new age water · Type F Memphis · Demo Chassis photocopied punk demo.
**Where:** `C:/consonance-scratch/lib-euro-0101-work/` on L: `covers.js` (all fourteen, writes `covers.html` and `cov/<car>.jpg`), `art/`, `fonts/`, `page6/` (the artifact). The cars were photographed with the new bench `car-alone`. Figures from each car's `ui_car.json`.
**For the build:** the front and spine as a picture per car, the flap as live text (his best and distance are blank in the mock). Font licences to be confirmed and bundled. The Korean, Japanese and Russian words are mine: nobody who reads them has checked them. Cars are drawn unchanged, except the Talon (lines), Corsair (two inks), Demo (photocopy) and the Type E's reflection: weigh those against the cars' art licence (no changed versions) before any release. Car pictures stay out of commits.
**Open:** which covers he wants changed; the theme's name; his word to build.

## His answer, 04:40 to 04:44
**HIS:** "some of them are amazing, i dont like the design on the gigerbon like its too busy, but i get what u were going for and like the idea, the GRX design is chill but not formatted right and the design repeats smaller on the left rather than having a secondary design that flows with the right side one. lightning concept is amazing but needs to be fleshed out with the aesthetics a little more looks cartoonish and cheap, for type A ,remove the red racing car title its just a skin the type a could be any color. type e design is good but needs to be fleshed out too same as the lightning looks too cheap, all the other styles work and are good, however, id also like the left side stats of the car to look more like formatted to be sized without leaving so much open space, maybe put the description of the car below it to read like description of the car" · then: "OHHH EVEN SHOW LIKE THE RPM POWER BANDS WITH HP AND TORQURE IN THE CARDS IMAGINE" · then: "YEAH Like talon is classified document type beat"

**His rules for a card, from this:** the left side never repeats the front smaller; it is a second design that flows from it. No open space on the left: figures, power band, description fill it. Nothing on a cover that is only true of one skin.
**Done:** every flap has the figures large in two columns, the power band, the car's own description set as large as fits (whole sentences, first ones kept), and the makers' credit. GRX one picture across the fold, its bands framing the figures. Gigerbon one arch, no gems or rings. Lightning a place built in 3D round the real car (`scene/shore.js`), the flap the same shore after sunset. Type E a salt flat at dawn (`scene/flat.js`, `scene/sky.html`). Talon's flap a blacked-out file. Same artifact, fourteen covers again.
**Where:** `C:/consonance-scratch/lib-euro-0101-work/`: `covers_v1.js` + `edit2.py` + `edit3.py` write `covers.js`; `curves.py` writes `cars.json` from each `ui_car.json`; `page7/` is the artifact. References looked at: Nagai's paintings, a 1932 Bugatti poster.
**Found in the cars' files, for the build:** `powerCurve` and `torqueCurve` are there for all fourteen, in hp and Nm, so one scale serves both. Talon's has two points that mean nothing (8,000 at 500 rpm): blacked out. Fumee's curve peaks at 840 Nm and 2,123 hp while its listed figures are 1,354 Nm and 2,109: shown as they are, not explained. Curves are drawn smooth through the file's points.
**For the build:** the flap as live text and a live curve (hover can read off a speed). A longer description could scroll. Car from another skin on the cover is possible since the scenes are rendered.
**Open:** his eye on the redone ones; the theme's name; his word to build.
