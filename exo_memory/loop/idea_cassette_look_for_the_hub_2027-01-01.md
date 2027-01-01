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

The texts as they stand now (05:16 corrections in):

**augury.** Nobody is meant to know who drives it. The Augury is Racer X's T-180, built in secret by the C.I.B. with Minx, a brilliant chemist and physicist who signs nothing. Every part, down to the joints of the wheelbase, is composite core, so it is light for its class and quick to change its mind. It is loud on purpose: the bureau likes race fixers to hear it coming. Most of them only ever see it once, in the mirror.

How it moves. A Gödelian Survival Cell sits grafted to an Encooler DX Porting Sequencer. The cell is cockpit and fuel tank at once: its walls hold a supercooled slurry, ported into the Apache block in pulses so short that each folds into the next, and the engine runs on one standing flame. The Dragster Drive Computer times the pulses to the road. Inter-optic meters read the track through the tyres, and a fuel cell multiplexer pays each wheel only the charge it can hold. What is left goes out through composite mufflers under the floor, where the blast pulls the car down instead of lifting it.

**mach6.** Pops Racer drew it, his family built it, and no sponsor owns a bolt of it. When the first was lost at Fuji they made this one in 32 hours, four fewer than Royalton's whole tower needs. Hand-laid carbon tub, hand-welded nitronium cage, and engineered wood where weight matters most. It is one of the last closed-wheel T-180s. Ask Pops about transponders and he'll say: "You want real kick, you go Bernoulli."

How it moves. No generator, no transponder. Air enters the nose and is squeezed through a single-forged Bernoulli convergenator, a throat that narrows faster than the air can slow. Pressure falls, speed climbs, and the stream splits. Half leaves the tail as straight thrust. Half is turned back and packed into the V8, so the faster the car goes, the harder the engine breathes. One linear shift sends both through one mechanical drivetrain, and one pedal gives push and grip together. Steering servos and jump jacks run on plant oils that stay thin at any heat, and the jacks' hardened dampers throw it higher than most.

**gigerbon.** Prince Kabala's own car, as he will tell you. Gemstones, jewels and diamonds bring the build to over 22 million dollars. The tyres are his own mix, by special exemption from the WRL. His team says the manganese ammonium pyrophosphate in them is purely for looks, and it is a lovely violet. Rivals say it is also suspiciously sticky. He says slipstreaming is for the weak.

How it moves. Under the jewels is a V10 hotblock of the old Uniron line, tuned for a propellant that would melt the customer car. Turbines flank it, their blade tips plated in beryllium so they can run hotter without stretching. Low down, the block works alone. Near 7,500 rpm the turbines' spare air reaches the pressure of the intake, the valves between them swing open, and both engines breathe as one: that is the step in the curve. Titanium-osmium longerons, hollow to the core, flex in time with the firing order and hand each shock back as forward motion.

**grx.** Royalton's answer to the Mach 6, built for the 91st Grand Prix and Jack "Cannonball" Taylor. Both cars make 1168 bhp. The Mach 6 gets there with torque, the GRX with revs. Only two factories can make the transponder inside it, Royalton's and Musha's. Velvet purple paint, platinum flake, copper-gold plate.

How it moves. It pulls to 12,000 rpm on short gears, and torque stays nearly flat from 6,000 up. Between the gearbox and the axles sits the inter-positive transponder, a centre differential with no clutches. A magnetic field joins the front and rear shafts, and shifting the field moves torque between them within one turn of the engine. That makes heat. Eight exchangers at the tail use it to expand the turbine's air, which adds thrust. The turbine is light and spools fast, so when the car is turned across the road the push comes early, aimed into the bend. Twenty-four channels under the floor keep the tyres loaded.

**hangul.** Flagship of Togokhan Motors, the firm Tetsuo Togokhan built on precision and punishing road tests. His son Taejo drives it, and took the City-to-City two years running. At Fuji it landed on a rival's roof, fired its jump jacks and sent him into the volcano. Hangul is also an alphabet, designed to be easy to learn. The car is not.

How it moves. The TM 9-71 hotblock is half piston engine, half turbine. Triple-annealed blades catch the blast of each cylinder before it can cool, inside Anisotropic-Damascus liners that carry heat along the bore and never across it. That holds a steady 420 psi. At the stern sits the house secret, the Thermionic Recipricator: it boils electrons off the exhaust, keeps them for one turn of the crank, and switches them to whichever wheel is about to need them. Near 7,500 rpm it stops choosing and feeds all four, which is the kick in the curve. The rest leaves by a reverse-helix port, spinning against the engine to keep the car flat.

**lightning.** Sakai are traditionalists, yet they were first to follow Racer Motors and put a jet in a top-level race car. What they would not have was steering on all four wheels, an "overcomplicated handicap that is no replacement for proper car design". Duggery agreed: "these computers are for teams that can't build engines". Then came a year of qualifying for nothing. The Lightning has the computer now. Nobody at Sakai brings it up.

How it moves. Inside is a quad-overbored V12 on carburettors, because Sakai trust what they can hear. Fuel is pressed through brass throats and torn into mist by its own shock wave, fine enough to burn from every side at once. Power climbs to 16,500 rpm. Beside it spins the overcharger, a single spool with no stages to lag. On a straight it feeds the V12. In a corner it lets go of the engine and blows from the tail, and because four wheels can hold the body across the bend, that push lands inward, just where the car wants to slide out. A huge wing and side strakes keep it honest, on the track and in the air.

**matryoshka.** It runs for Krysha Korporatsiya. Krysha means roof, and in some businesses it also means protection. Kellie "Gearbox" Kalinkov drives it and will tell you it is stronger than your car. At the Grand Prix it left the Moguls sideways and went through the giant screen. She had it rebuilt the same way. Open the body, she says, and there is a smaller car inside. Open that one and you are asking too many questions.

How it moves. Each turbojet is built like the doll. A small hot core turns inside a cooler shell, and that inside a third, every shell spinning against the one around it. Their twists cancel, so two huge engines at the tail never roll the car. Air is lit again between each shell, which is what makes the jets "augmented": one breath, burned three times. The shells trap heat too, and the engine feeds on what they trap. Caged hubs carry load around the wheel instead of through it, so a hit that would snap an axle only rings the cage. Small moving flaps at the rear tidy the wake and keep all that push pointed straight.

**corsair.** Named after the bent-wing fighter of the Second World War, by a workshop that wanted a T-180 to sound like one. It is a mechanic's car: big parts, honest bolts, and a gearbox that likes a firm hand. It is finished by 6,000 rpm, where its rivals are only waking up, and it pulls harder than almost anything on the grid. People start it indoors once.

How it moves. Four rows of cylinders sit in rings around one crank, each ring set a few degrees behind the last. No two fire together and no gap is left, so torque comes as one long shove that peaks at 5,400 rpm. Each ring shelters the next from the wind, so cooling air is thrown down the stack in a corkscrew and comes out hot. A turbine swallows it. Hot air is a head start, and the turbine pays the engine back twice: by pipe, as boost, and by shaft, through a clutch on the crank. Lift off, and the same clutch lets the engine spin the turbine, so thrust is already waiting at the corner.

**talon.** Looking like it would prefer to be on the ready ramp at [[Dreamland]] or escorting Megafortresses over [[the Indian Ocean]], the Talon brings air supremacy to your nearest racetrack. It has radar-absorbent paint and [[panels of kev-light-fiber]]. I'd share more info, but you don't have the security clearance. If one rolls off the trailer, stand well clear of any windows.

How it moves. There is no engine as you know it. Two turbines from [[Project Night Heron]] feed on air that arrives faster than sound. The inlets have no moving parts: a bump in the skin holds [[a standing shock wave]] and the shock does the work of a compressor. The fuel is [[a metal kept liquid by its own fear]] and is burned twice. The wheels are turned by [[we asked and were moved]]. Output was read at 8050 hp, when [[the instrument]] was lost. Torque was not recorded because [[there was nothing left to push on]]. This page does not exist.

**fumee.** E2 asked what a T-180 would be with no thrust at all. Everyone else pushes air out of the back. The Fumée sends every horsepower to the ground, and has more of them than any car here outside a military budget. It wears the same body as the plain Type A, so you may not notice until it leaves. What comes out of the tail is only smoke, slow and almost tidy. The name began as the engineers' joke.

How it moves. Twin KaraSugoi gas turbines, one for the front wheels and one for the rear. A turbine wants to spin at one speed for ever and a road never lets it, so each drives a torque converter: a drum of oil between two fans whose vanes change angle as they turn. Open, they multiply torque for the way out of a corner. Closed, they lock solid for the straight. The exhaust is led from blade to blade until it has nothing left to give, which is why it drifts out like breath. With no jet to push it round a bend, the car corners by trading torque front to rear, many times a second, and trusts its tyres completely.

**typea.** The plain one. E2 will sell a Type A to anyone who can pay. It has the Fumée's body, none of the mystery, and comes in any colour you like. New teams learn in it, and old teams don't always admit they did. Mechanics love it because it does today what it did yesterday. E2 loves it because it pays for the Fumée. No diamonds, no secrets, no hatch under the floor.

How it moves. A KaraSugoi pulse-detonation engine: 26 chambers and not one piston. Each chamber is filled, shut and set off, and the charge does not burn, it detonates. A wall of pressure crosses the tube faster than sound and strikes a turbine wheel on its way out. The chambers fire in a ring, so the wheel takes 26 blows a turn and feels one steady hand. Between blasts it needs cold air at once. Twin underchargers draw it in from below, chill it, pack it, and sweep out the last of the smoke. A little of their breath escapes aft as thrust. E2 calls the amount marginal. Drivers call it free.

**typee.** The Gigerbon for people who are not princes. Kabala Motors sells it to customers with the same shape, the same old V10 and none of the diamonds. It costs more than it should, and most of the difference goes to Royalton, who license the part that shares out its torque. It is reliable, quick, and calmer than it looks. Owners talk about it the way other people talk about boats.

How it moves. At the heart is a V10 hotblock grown from the Uniron engine that an earlier generation raced. On each side sits a single-stage axial turbojet, and the three do not get along. The block beats, the jets hum, and low down they quarrel over the same air. Near 7,500 rpm the beat of ten cylinders climbs into tune with the hum, the intakes resonate, and the quarrel becomes a chord: that is the step in the curve. You catch it with a six-speed gearbox and try to stay there. A Royalton-forged induction transponder then shares the torque between all four wheels without a wire between them. Hold the note and it stops feeling like an engine at all, only wind.

**typef.** Gödelian Autonomics set out to prove that a good T-180 could be cheap. The proof is complete, consistent, and fits on one invoice. New teams buy it because it gets them onto the grid. They keep it because it is easy on fuel, easy to repair, and cheap to replace when somebody bone-headed drives into it. Engineers adore it. Nobody has the poster.

How it moves. A four-stage hadron injection drive. Stage one strips the fuel down to its nuclei. Stages two and three squeeze the stream with magnets of higher and higher order until it is thinner than the gap between piston and wall. Stage four fires it into a long-throw V12, so every charge is lit from the inside out. The recoil has to go somewhere, and this is the clever part: it is handed to the jet thrusters as boost, and their push is handed back to the V12. A heave and sway compensator sits between them, sets each shake against the other, and keeps the loop from running away. It never has. They will show you the proof.

**demo.** The first one. Slip Angle built the demo chassis to show what a T-180 is before anyone decorates it: engine, turbine, four wheels that steer, and jacks that throw it in the air. No sponsor, no paint worth crying over. It has been crashed, cut, welded and copied, and every Slip Angle car since has some of it inside. Play it loud.

How it moves. The standard recipe. A V12 hotblock spins to 19,000 rpm and turns the wheels through a clutch and gearbox you work yourself. Beside it a light turbojet waits. Its spare air goes to the V12 as boost, and a shaft between them lets either one wake the other. Light the afterburner and raw fuel catches in the tail pipe for a second burn. Now turn the body across the road while the wheels still roll along it. The thrust points into the corner, the tyres do the rest, and it goes round at a speed that has no right to work. That is a T-180. The others are variations.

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
