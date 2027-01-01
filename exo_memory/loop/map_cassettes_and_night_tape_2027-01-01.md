# The cassettes, the new theme and the corner go into the hub (librarian, D, 2027-01-01 13:1x): HUB

**What he will see:** in his own hub, Content opens a T-180 as its own cassette card, each of the fourteen in its own style, with his own best lap and distance on it; in Settings a new theme, Night Tape; and the top bar's right end mended in every theme. And the aqueduct's water no longer arrives minutes late.

**HIS GO, 2027-01-01 12:59:** "and then the theme and formatting rework put it all in", after "arent they glorious" of the fourteen cards. So all fourteen stand as drawn, Lightning and Gigerbon too.

## READ FIRST
- `loop/idea_cassette_look_for_the_hub_2027-01-01.md`, whole: his words in their order and what each changed. **The newest word on a thing wins; the older sections describe looks he has since turned down.**
- The pictures to match, open them before any code: `C:/consonance-scratch/lib-euro-0101-work/cov/_t0.jpg`, `_t1.jpg` (the cards), `cov/<car>.jpg` (each large), `look6_wide.png` (theme in the hub, Drive and Content; the Augury card in it is the old one). His page: https://claude.ai/artifact/RLgN9AjR8BsLsr6k4sGZBo
- `research/one_scale_for_every_theme_2027-01-01.md` for why, NOT for its sizes: he kept the first sizing, 04:16.
- `loop/bug_hub_water_pops_in_late_2027-01-01.md`

## What "the formatting rework" is, by his words
The corner (Rescan like the tabs, `corner.css`), in every theme; WIDE lettering (Michroma) in the new theme; and the cards' own typesetting. **Not** the one scale: `scale.css` stays out, and the list row stays 28.

## The pieces, and where they meet
1. **The corner, every theme.** `C:/consonance-scratch/lib-euro-0101/app/themes/corner.css`. In the app the window's own buttons stand right of Rescan, so the 16 is the gap to them.
2. **The cards on Content** (`app/home/content/page.js` `carPage`, `content.css`). The card is 870 by 620 and the same whichever theme is on. Art as a picture per car; **words, figures, curve, best and distance live.** Design and typesetter: `lib-euro-0101-work/whole.js`, `fit2.js`, `flap.js`, `words.js`, `words13.py`; figures `cars.json`. The line breaker comes along, or its breaks are stored. Best and distance: `home_stats` (`src-tauri/src/stats.rs:197`) already gives Drive its best lap and the distance in the car; read its rule, and where there is nothing leave the dash. Say which track the best is on. Skins, Drive now and Paint stay within reach, and a picked skin must still be seen: the card shows one skin only. Any car that is not one of the fourteen keeps today's page. A smaller window: the card shrinks whole, its words still readable.
3. **The new theme, "Night Tape"** (my name for it; his to change, so it stands in one place). `nova.css` over `euro.css`, letters `nova-type.css`, WIDE only. An entry beside the others, which do not change; `git grep skyline-night` shows every file a theme touches (`app/lib/theme.js`, `tokens.css`, `settings.js`, `menubar/items.js`, `home/boot.js`, `index.html`, `world/looks.json` and their tests). **Out, by his word:** the chrome blades (`nova-thorn.png`), every fat, rounded and brush letter. The builder's own page wears it too. The glass blur lies over a live world: look at what it costs a frame, and make it cheaper before it is made plainer.
4. **The water,** the three points of the bug file. Loader files only (`app/home/world/areas/`); nothing of pieces 1 to 3.
Seams: 1 and 3 share the bar and the theme files; 2 and 3 meet only in `content.css`. 4 meets none of them.

## Found today
- The theme's textures were not in the parcel. Drawn again here with its own scripts into `lib-euro-0101/app/themes/tex/`; `nova-sky.jpg` is byte for byte L's.
- The stylesheets name fonts in `app/lib/fonts/` that are not there. Michroma and the cards' letters are in `lib-euro-0101-work/fonts/`. Each that is used needs its licence text beside it, as `OFL-*.txt` are now.
- A bench for the looking: `app-page`.

## Base, and what stays private
- **Base: T-180 `34f0a745`** (`b-free-me-NEVER-PUSH`, his installed hub with both new songs). His next build starts there.
- **Two sorts of commit.** The corner, the theme and the page's code hold nothing of anybody's and are kept apart, so that they can go to main. The cards' pictures hold the makers' cars (four of them redrawn, and their licence allows unchanged only): they stay on a NEVER-PUSH branch, and the page does well without them. No release in this order.
- Before any release, not before his build: a reader of Korean, Japanese, Russian and French; the ruling on Talon, Corsair, Demo and Type E.
- ASSETTO: nothing here is drawn in the game.

**Then** one hub build, installed with his hub closed and the old one kept beside it, and a picture of it to him with the word that it is in.
**Wrong if** a card in the hub, laid beside its picture in `cov/`, has other line ends, loose holes or clipped words; if another theme looks different anywhere but the corner; or if he has to ask where his skins went.
The canyons and the driver go on; this waits for neither, and takes no canyon walls in.
TIER: check it — seen at once: yes; cheap to undo: yes
