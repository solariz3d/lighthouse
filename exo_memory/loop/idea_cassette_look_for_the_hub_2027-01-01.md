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


## 05:02 and 05:03: the words, and how each car moves

His, 05:02: "looks so good, for the hangul title center it, its off to the left more, type a "one car"??? not sure i like that. besides that the rest of the designs are solid. Id like some of the descriptions expanded beyond the original writing, perhaps we take parts of the original writing that are good and already descritpive, and research the lore more and add more of our own details about it to it, also I had this idea, to hypothetically explain, in a dense chunk of text, how the propulsion systems of each car work in a sci fi explanation"

His, 05:03, when I offered a second side: "i dont like the other side, you can fit it all in the left side with smart space usage, its okay if the paragraphs are dense as long as readable"

Done and shown on the same artifact: both Hangul titles centred by their ink, "one car" out, every left side has a story and a "How it moves", 10.3 to 12.6 px on a card 620 px high. Talon's hidden words are only in the list below, not in the picture's letters.

Sources: each car's own ui_car.json text; speedracer.fandom.com (T-180, GRX 2008, Mach 6 2008, Hangul, Togokahn Motors, Gigerbon, Prince Kabala, Matryoshka, Kalinkov, Augury, Royalton Industries), CC BY-SA, so in our own words; github.com/ohyeah2389/Assetto-T-180/wiki "What is a T-180?" and "System Overview". Everything else is invented by us. The steps near 7,500 rpm (Gigerbon, Hangul, Type E) and the peaks are in the cars' own curves. Rule kept: nothing in the text that belongs to one paint job (no race numbers, no dragon, no sponsor).

Open: his eye on the texts; the theme's name; his go to build.

The texts as they stand now (05:26: how each one moves is rewritten from the mod):

**augury.** Nobody is meant to know who drives it. The Augury is Racer X's T-180, built in secret by the C.I.B. with Minx, a brilliant chemist and physicist who signs nothing. Every part, down to the joints of the wheelbase, is composite core, so it is light for its class and quick to change its mind. It is loud on purpose: the bureau likes race fixers to hear it coming. Most of them only ever see it once, in the mirror.

How it moves. The C.I.B.’s Apache block makes more power than any other piston engine here: 1290 bhp at 8,500 rpm, and 1120 Nm at 8,000. The Dragster Drive Computer pushes it to speeds a heavier car could not reach. The Encooler DX Porting Sequencer times and cools its ports, and optical meters match the fuel to what the wheels can hold. Six gears, drive to all four wheels. A turbojet at the back feeds the block its spare air as boost, and pushes when you slide. The exhaust leaves through composite mufflers under the floor, which is why you hear it first.

**mach6.** Pops Racer drew it, his family built it, and no sponsor owns a bolt of it. When the first was lost at Fuji they made this one in 32 hours, four fewer than Royalton's whole tower needs. Hand-laid carbon tub, hand-welded nitronium cage, and engineered wood where weight matters most. It is one of the last closed-wheel T-180s. Ask Pops about transponders and he'll say: "You want real kick, you go Bernoulli."

How it moves. One Bernoulli convergenator does two jobs. It pushes the car straight from the tail, and it packs air into the V8. So there is no generator and no transponder: just an engine, a straight-line shift with six gears, and a mechanical drive to all four wheels. The V8 makes 1065 Nm from 7,200 rpm and 1168 bhp at 8,250, and it is strong long before that, so you can leave it a gear high. Turn the car across the road with your foot down and the thrust builds with the angle. Steering servos and jump jacks run on plant oils.

**gigerbon.** Prince Kabala's own car. The Type E is the one he sells, and this is the one he keeps. Gemstones, jewels and diamonds bring the build to over 22 million dollars. The tyres are his own mix, by special exemption from the WRL. His team says the manganese ammonium pyrophosphate in them is purely for looks, and it is a lovely violet. Rivals say it is also suspiciously sticky. He says slipstreaming is for the weak.

How it moves. The Uniron V10 from the customer car, tuned for a better propellant than that car can use. Torque steps from 696 Nm at 7,400 rpm to 817 at 7,600, then peaks at 841, so stay above the step. Its jet and the Type E’s push harder than any other single jet here, and they spool quickly. Beryllium plating protects the blade tips. The afterburner is slow to light, so ask early. Core-lightened titanium-osmium longerons save weight. Six gears, all four wheels driven.

**grx.** Royalton's answer to the Mach 6, built for the 91st Grand Prix and Jack "Cannonball" Taylor. Both cars make 1168 bhp. The Mach 6 gets there with torque, the GRX with revs. Only two factories can make the transponder inside it, Royalton's and Musha's. Velvet purple paint, platinum flake, copper-gold plate.

How it moves. Torque is 806 Nm at 9,000 rpm and holds above 730 from 6,000 to 10,800. Gears are short and it pulls to 12,000, so you use all six. An inter-positive transponder runs the length of the car and manages the torque to all four wheels. Eight heat-exchange ports turn heat into extra thrust. The jet has the lightest rotor here, so it answers almost at once when you turn the car across the road. T-360 lets the computer steer each wheel to any angle. Twenty-four ground effect elements hold the car to the track.

**hangul.** Flagship of Togokhan Motors, the firm Tetsuo Togokhan built on precision and punishing road tests. His son Taejo drives it, and took the City-to-City two years running. At Fuji it landed on a rival's roof, fired its jump jacks and sent him into the volcano. Hangul is also an alphabet, designed to be easy to learn. The car is not.

How it moves. The TM 9-71 hotblock averages 420 psi in the chamber. Triple-annealed blades and Damascus liners are what let it do that and last. Torque steps from 720 Nm at 7,400 rpm to 845 at 7,600, then peaks at 871. It goes to the Thermionic Recipricator at the stern, a switched network that shares it between the four wheels. Six gears. The jet takes a moment to spool, but its afterburner lights faster than any other here. Hold the slide, then light it late.

**lightning.** Sakai are traditionalists, yet they were first to follow Racer Motors and put a jet in a top-level race car. What they would not have was steering on all four wheels, an "overcomplicated handicap that is no replacement for proper car design". Duggery agreed: "these computers are for teams that can't build engines". Then came a year of qualifying for nothing. The Lightning has the computer now. Nobody at Sakai brings it up.

How it moves. A quad-overbored V12, carburetted and pressure-injected. It has the least torque here, 440 Nm, so it lives on revs: 908 bhp at 16,500 rpm, and it runs on to 20,000. Six gears drive all four wheels. Cornering thrust comes from a single-spool overcharger turbine. The rotor is heavy and it pushes less than most, so turn the car across the road early and keep your foot in. All four wheels steer. The massive wing and side strakes keep it stable on the track and in the air.

**matryoshka.** It runs for Krysha Korporatsiya. Krysha means roof, and in some businesses it also means protection. Kellie "Gearbox" Kalinkov drives it and will tell you it is stronger than your car. At the Grand Prix it left the Moguls sideways and went through the giant screen. She had it rebuilt the same way. Open the body, she says, and there is a smaller car inside. Open that one and you are asking too many questions.

How it moves. Two augmented turbojets face out of the tail. Augmented means afterburning: fuel is burned a second time in the exhaust. The engine in front of them makes 1000 Nm from 7,200 to 8,000 rpm and 1136 bhp at 8,250. It stops at 8,500, so shift on time. Six gears drive all four wheels. The jets are light and spool quickly but push less than most, so this car does its best work on torque, out of the corner. The wheel hubs are caged, and small active flaps at the rear move as you drive.

**corsair.** Named after the bent-wing fighter of the Second World War, by a workshop that wanted a T-180 to sound like one. It is a mechanic's car: big parts, honest bolts, and a gearbox that likes a firm hand. It is finished by 6,000 rpm, where its rivals are only waking up, and it pulls harder than almost anything on the grid. People start it indoors once.

How it moves. A four-row radial taken from an aircraft. It trades revs for torque: 1346 Nm at 5,400 rpm, the most of any piston engine here, and it is finished at 6,000. Tall gearing makes up the speed. The turbine is a moderate one, linked to the engine twice, by air as boost and by a shaft. Its rotor is the heaviest here, so get it turning before the corner, not in it. It is fully manual: six gears, all four wheels driven. Shift early and lean on the torque.

**talon.** Looking like it would prefer to be on the ready ramp at [[Dreamland]] or escorting Megafortresses over [[the Indian Ocean]], the Talon brings air supremacy to your nearest racetrack. It has radar-absorbent paint and [[panels of kev-light-fiber]]. I'd share more info, but you don't have the security clearance. If one rolls off the trailer, stand well clear of any windows.

How it moves. There is no prime mover. Two oversized jet turbines from [[the latest aerial dominance project]] do the work. The inlets are divertless: a bump in the skin [[turns the slow air aside]] and nothing in them moves. Past the speed of sound every other jet here loses thrust. This one [[does not]]. The bearings are micro-polished ceramic. The control computer has five copies, in case of [[four failures]]. Output was read at 8050 hp. Torque is [[withheld from this copy]]. This page does not exist.

**fumee.** E2 asked what a T-180 would be with no thrust at all. Everyone else pushes air out of the back. The Fumée sends every horsepower to the ground, and has more of them than any car here outside a military budget. It wears the same body as the plain Type A, so you may not notice until it leaves. What comes out of the tail is only smoke, slow and almost tidy. The name began as the engineers' joke.

How it moves. Two KaraSugoi gas turbines, one for the front wheels and one for the rear. Each drives through a torque converter with vanes that change angle, to multiply torque when you are slow and pass it straight on when you are fast. They make torque and no thrust: 2109 bhp and 1354 Nm. Power builds late and peaks at 18,000 rpm. Every other T-180 has a jet to push it round a bend. This one has its tyres, so brake, turn, and get back on the power early, because the turbines need time to spin up.

**typea.** The plain one. E2 will sell a Type A to anyone who can pay. It has the Fumée's body, none of the mystery, and comes in any colour you like. New teams learn in it, and old teams don't always admit they did. Mechanics love it because it does today what it did yesterday. E2 loves it because it pays for the Fumée. No diamonds, no secrets, no hatch under the floor.

How it moves. A KaraSugoi pulse-detonation engine with 26 chambers. Each charge is detonated, not burned. It makes 1062 bhp at 10,800 rpm and 723 Nm at 9,000, and the curve has no steps and no surprises. Twin underchargers do three jobs: they boost the engine, cool the charge, and add a little thrust. It is the least thrust of any T-180 with a jet, so this one corners on grip more than push. The rest is conventional. Six gears, all four wheels driven, and the same body as the Fumée.

**typee.** The Gigerbon for people who are not princes. Kabala Motors sells it to customers with the same shape, the same old V10 and none of the diamonds. It costs more than it should, and most of the difference goes to Royalton, who license the part that shares out its torque. It is reliable, quick, and calmer than it looks. Owners talk about it the way other people talk about boats.

How it moves. The V10 is an old Uniron design, licensed and developed further. It is reliable and quick, but it never fitted well with the twin turbojets on either side of it. Torque steps from 696 Nm at 7,400 rpm to 817 at 7,600. Below the step the car is calm. Above it you have all 841. The jets push hard and spool quickly, but the afterburner is slow to light, so ask early. Six gears drive all four wheels, and a wireless induction transponder, forged by Royalton, shares the torque between them.

**typef.** Gödelian Autonomics set out to prove that a good T-180 could be cheap. The proof is complete, consistent, and fits on one invoice. New teams buy it because it gets them onto the grid. They keep it because it is easy on fuel, easy to repair, and cheap to replace when somebody bone-headed drives into it. Engineers adore it. Nobody has the poster.

How it moves. A four-stage hadron injection drive feeds a long-throw V12. It makes only 444 Nm, so it works on revs: 874 bhp at 19,000 rpm. Engine and jet are cross-coupled, so when the jet works it boosts the V12 too. A heave and sway compensator is interlocked with the drive and keeps it reliable. The jet is slow to wake, but it gains more from speed than any other here, so it is at its best in fast corners. Six gears, all four wheels driven.

**demo.** The first one. Slip Angle built the demo chassis to show what a T-180 is before anyone decorates it: engine, turbine, four wheels that steer, and jacks that throw it in the air. No sponsor, no paint worth crying over. It has been crashed, cut, welded and copied, and every Slip Angle car since has some of it inside. Play it loud.

How it moves. The standard recipe. A big V12 makes 442 Nm at 10,000 rpm and 871 bhp at 19,000, and drives all four wheels through six gears you shift yourself. A turbine is linked to it by air and by shaft, and boosts it as it spins. On a straight it runs part open. Turn the car across the road with your foot down and it opens up by itself, flat out at 60 degrees of slide. Now it is pushing you into the corner. The clutch pedal can work it by hand, afterburner too. That is a T-180. The others are variations.

## 05:10 to 05:16: real typesetting, a layout of its own for each car, and the facts of the mod

His, 05:10: "you can make the credits on bottom left smaller but still visible with better formatting to unlock more space for the text, looks like a high school photoshop or powerpoint with how the text is formatted"

His, 05:12: "now that we have the whole idea for the cards, we could take a crack at redesigning each one to be unique formatting wise"

His, 05:16: "also reading the GRX description, doesnt make sense, bc it has gears in reality like the car in game for the mod, it is closer to a mach6 for the mod"

- **What made it look cheap:** one template on fourteen cards, type too big for a narrow column, ragged edges, bold run-in headings. Now: credit on one line at about 7.5 px; a reading face made for narrow columns on each card; lines broken over the whole paragraph at once (Knuth and Plass, with TeX's British hyphenation patterns), squared on both sides where the style wants it.
- **The fourteen layouts:** Mach 6 two reels; Gigerbon illuminated page; GRX skyline of bars; Hangul book page beside an upright title; Lightning the curve as last light over the sea; Matryoshka box in a box in a box; Corsair jazz sleeve; Talon form; Fumee smoke under the curve; Type A food label; Type E hills and their reflection on the picture's own horizon; Type F loose shapes, hard shadow; Demo cut and paste; Augury side A and side B.
- **Rule kept: the engine text may invent, but never against the car in the mod.** I had written GRX from the film and the makers' blurb without opening the car. Read in the makers' public source (github.com/ohyeah2389/Assetto-T-180, each car's drivetrain.ini and car_config.lua, at HEAD; the installed v0.12.0 is older): all fourteen have six gears and drive all four wheels, 45 percent to the front; twelve have one jet, Talon two, Fumee none and two turboshafts; GRX's jet has the lowest inertia of all (0.15). GRX and Type E are rewritten, and a Corsair line that implied the others are not manual.
- **Files (L only):** `C:/consonance-scratch/lib-euro-0101-work/`: `mkflap.py` writes `flap.js` (layouts, styles, line breaker), `words.js` the texts, `all.sh` draws everything, `modsrc/` the source files read.
- **For the build:** the line breaker must come along (or its breaks be stored), and the fonts' licences.

Open: his eye; the theme's name; his go to build.

## 05:20: how the engine text should sound

His, 05:20: "the grx description is still like grasping at straws like a larper"

Rewritten. The fault: claims stacked up with no mechanism, and winks at the reader. The rule now: start from a true figure of the car, name one part, say what it does and what that leads to, and what the driver feels; no boast, no joke to cover a gap. For GRX the true figure is that it makes the same 1168 bhp as the Mach 6 (cars.json), at 10,800 rpm instead of 8,250, with 806 Nm against 1,065 and shorter gearing (final 3.667 against 2.625).

## 05:21 to 05:26: whole cards, and the mod first

His, 05:21: "LOL the type A is effectively the canadian NO NAME brand aesthetic i fuck with it hard. But also, didnt you notice all of the text is still formatted on the left side?"

His, 05:26: "i think we took too many creative liberties for the propulsion of some of the cars drifting from what the cars are in the mod, they should be that first"

- **The card is composed whole now, 870 by 620, not a left side beside a front.** The words go where each design wants them: Mach 6 along the top; Gigerbon two wings round the arch; GRX below its skyline; Hangul on the right, opening from the other side; Lightning a paper band at the foot; Matryoshka inside nested frames; Corsair round the radial; Talon under the plate; Fumee inside the smoke; Type A a packet in English and French; Type E in the sky and the water; Type F and Demo loose pieces; Augury two stickers. This replaces his 05:03 "fit it all in the left side", at his 05:21. The printed fold and spine are gone from the card itself, except on Hangul; the spines stay on the shelf.
- **Rule: the mod first.** "How it moves" holds the mod's own named parts, its curve, its settings and how it drives. A named part may be explained by what its name says; no mechanism is added. I had invented for most of them (frozen fuel, shells inside shells, charged fuel).
- **Read for it:** the installed cars on L are v0.13.0 (their ui_car.json), whose figures the cards already had; the makers' source at tag v0.13.0 has the same car_config.lua and drivetrain.ini I read, for every car. `research/t180_car_how_it_works_2026-11-27.md` says v0.12.0 is installed: out of date, and its power figures with it (1797 bhp for the Mach 6 there, 1168 now).
- **How the cars differ in the mod:** strongest single jet Gigerbon and Type E (3.5), then GRX and Type F (3.25), weakest Type A (2.5); lightest rotor GRX (0.15), heaviest Corsair (0.30); fastest afterburner Hangul (0.35), slowest Gigerbon and Type E (0.75); Type F's jet gains most with speed (0.35 against 0.2); only Talon keeps full thrust past Mach 1. The jet runs at up to 0.4 on the gas alone and opens from 30 to 60 degrees of slide.
- **Files (L only):** `C:/consonance-scratch/lib-euro-0101-work/`: `whole.js` the fourteen cards, `words13.py` the engine texts, `modsrc13/` the source read, `all.sh` draws it.

Open: his eye; the theme's name; his go to build.

## 05:35: words that know their space

His, 05:35: "in the hangul one, the text leaves a lot of empty space on the right, id like to some how fill it. same for gigerbon. I love all the designs, and some of them the text is good, like the type f, demo, tbh not much of them, the text needs to be aware of space and being balanced with it"

- **Why Type F and Demo worked:** their boxes hug the words. Everywhere else I had drawn a space and let the words stop where they ran out.
- **Rule: either the box shrinks to the words, or the words fill the box.** Blocks side by side begin on one line and end on one line. Order: share the width so both are equally long, then the largest type that fits without loose lines, then a little leading for the last pixels; what is still over goes to a picture (a taller curve), never to blank.
- **Built into the typesetter** (`fit2.js`, same folder): `pair` shares a width between two columns, `fill` runs a column to its last line, `own` lets one block have its own size, `edge` sets each line to follow a curve (Fumee's words run down the edge of the smoke), `rest` stretches a bar (Talon).
- Gigerbon is an altarpiece: two equal wings, figures above one gold line, words below it. Hangul's column runs full. Type E has words left in the sky and figures right.

## 05:43: Lightning in detail, Gigerbon's corners

His, 05:43: "gigerbon now there is too much room on the top lol. the lightning card looks beautiful, but i want the style to be more detailed, not realistic, but detailed for the style it is already going for. besides that they are good"

- **Twelve of the fourteen are good at his word.** The two he named are redone and shown.
- **Gigerbon:** 1083 and 841 are large and fill the corners over the arch, where an altarpiece has its ornament.
- **Lightning:** looked at a real Hiroshi Nagai painting again (the article linked on the page). His detail is hard edges: separate fat palm leaves with pale tips and nearly black undersides, flowers as round dabs over black with white sparks, near-black shadows, the sea in bands with white lines. Mine had been smeared by a paint filter on top of leaves too fine to read.
- **What is in it now:** the filter is gone (drawn at twice the size and brought down); a lit town and a moon over the bay, a parasol, drinks, a boombox with a cassette, a drinks machine, a shop with a room behind the glass and a roof sign that reads Sakai in Japanese, clouds, birds. The car is the mod's own model, unchanged.
- **Files (L only):** `scene/shore2.js` the scene, `paint2.py` the finish, same folder; day and night render in about six seconds. The sign is one more Japanese word for a reader to check.
