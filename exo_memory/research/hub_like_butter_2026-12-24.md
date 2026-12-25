# The hub like butter: what the field calls smooth, what we already have, what is left (librarian, D, 2026-12-24)

**HIS, 12:13:** "the idea is to make it run like butter, spooky black magic type shit in the hub first, then once its good there, then we start learning the process to implement our maps into assetto". **12:19:** "research leading industry standards".
Builds on `frame_rate_standards_and_beyond_2026-12-23.md` (the big games' methods; not repeated). Marks: READ = page opened by me, searched for the parts on this and not read whole; SUMMARY = search result only; OURS = our own file; MINE = my reasoning.

## The answer
1. **Speed and smoothness are two things, and the field measures them apart.** Average, 1 % low, 0.1 % low, and since GamersNexus' paper a fourth: **animation error**, the world moving by a different time than the screen showed. (READ [GN])
2. **We already measure all of it.** The hub writes its own late frames, their cause, and on foot the eye's jumps in cm, which is animation error under another name (OURS, `walk/record.js` in T-180). The bench can time real cars at a real window size.
3. **What we lack is a figure from D at his size, with his cars and the new roads.** Every figure so far has grey boxes, or the laptop, or a small window. That run comes before any mend.

## The standards, each beside ours
| the standard | source | ours |
|---|---|---|
| Lows beside the average: 1 % low = the mean of the slowest 1 % of frames | SUMMARY, ASUS; GN has used them since 2014 (READ) | median, p95, longest. **Add 1 % and 0.1 % lows**, so his friends can set it beside any game |
| Spikes are noticed from about 8 ms off the baseline, if they come often | READ [GN], from an old interview, not a trial | 13.9 ms and "over two steps" are looser at high rates. **Bar: no frame more than 8 ms over the median, often** (MINE) |
| Time what is shown, not what is sent (MsBetweenDisplayChange; MsAnimationError) | READ [PM]; SUMMARY, wccftech | the page cannot see the display. **One PresentMon log of his real window** checks the hub's own record. A new program on his PC: ask him first |
| Do not hand over frames as fast as you can: the queue fills, the program is held, the pace gets uneven | READ [AN] | **our "slow state" is this**: the page held in its calls until the card catches up (OURS, `handback/p-l405-hitches-O_2026-12-24.md`, "The two states"). The loop holds NO even step: it was dropped (corrected 12-24 23:1x, `handback/p-d765-step-O_2026-12-23.md`, 2) |
| Build shaders before they are needed, while the player waits anyway | SUMMARY, Epic's PSO precaching pages | have: built off the frame, full versions made ready first |
| Slice loading by time; an indivisible piece breaks the budget however small the limit; reading the clock too often costs too | READ [UE], an Epic forum thread | have slices of 4 to 5 ms. **At 360 a frame is 2.8, so a 5 ms slice is itself a late frame.** Slices must shrink to about 1 ms while he moves (MINE) |
| Recorded draws cut script; they do nothing when the card is the limit | READ [TJ] | not built. Only if the run says script is the limit |
| Lighting quality is the biggest lever in this year's Forza: one step down gave 33 % | SUMMARY, TechSpot | ours is one sun; the shadow reading and the beams are already cut (8f4c62a6, 6a26cec8) |

## Already in the build on his PC, so nobody does it again
Still things left alone and the mirror's short list (df5909e5) · lists sent only on a change · land after the building, sky last · fewer shadow readings · beams only where light falls · far versions of the solar farm and the stops · slices for rock, dwellings, places · an even step.
**Corrected:** at 12:14 I told him the reflections under the cars were a big cost to go after. That figure was from before df5909e5.
**three.js r188** (2026-12-21): a few small gains in our renderer (pipeline lookups, build key) (READ [R188]). Not a cure, and our copy carries patches; leave it for its own piece.

## What is left, in order
1. **The run, on D, exclusive:** his window size, his own cars, the new roads and the race circuit in. The cost sheet and the lanes at the hub's own camera, the gate, the drive, the town; one walk and one drive; day and night. Out: which of script, browser or card is the limit at each place, and the five dearest things.
2. **The dearest first, one at a time,** picture the same before and after. The hub's own camera is the likely worst place: 13.8 ms on L this morning, rough (OURS, `p-l405-try3-R`).
3. **The last hitches:** a place being made still holds the page 20 to 57 ms on the first lap; the sun's 10 s step 5.4 ms; the land's tiles 5.7 ms (OURS, the hitches hand-back). Also there: the Consonance app itself made a hitch every 2 s on the laptop's bench. Ours to mend, and in lighthouse, not in T-180.
4. **A budget a test holds,** so the drift track and the next place cannot spend what was won.

**The goal, his (12-23):** above 360 in the hub on D, 240 on L. **Wrong if** the average rises and he still sees it catch; or anything he can see got plainer to buy it.

## Not found
A published frame budget for an open-world racer; Forza's shadow or edge-smoothing costs; anything official on driving-past stutter in Unreal but forum threads; a trial behind the 8 ms. Far Cry 5's talk was fetched: no times in its text.

## Sources
[GN] https://gamersnexus.net/gpus-gn-extras-cpus/problem-gpu-benchmarks-reality-vs-numbers-animation-error-methodology-white (in part) · [PM] https://github.com/GameTechDev/PresentMon README-CaptureApplication · [AN] https://developer.android.com/games/sdk/frame-pacing · [UE] https://forums.unrealengine.com/t/world-partition-loading-leading-to-frame-drops/2725048 · [TJ] https://toji.dev/webgpu-best-practices/render-bundles.html · [R188] https://github.com/mrdoob/three.js/releases/tag/r188 · SUMMARY: https://rog.asus.com/kh/articles/monitors/what-are-1-lows-how-to-monitor-and-fix-stutters-in-your-pc-games/ , https://wccftech.com/display-times-frame-times-and-the-truth-about-smoothness/ , https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine , https://www.techspot.com/article/3127-forza-horizon-6-optimization/

## Every PC, not only ours (added 12:30)
**HIS, 12:27:** "even if its timed properly on our pc, doesnt that mean everyone elses pc will be different? it should run what is it called, perfectly agnostically on any hardware, wellll. maybe not perfect, but at least 60frames on lower end pcs"

**So there are three bars:** above 360 on D · a steady 144 to 240 for most · **never under 60 on a lower-end PC**.
- **A lower-end PC, proposed (MINE):** an RTX 3050 or a card near it, at 1920x1080. By the November 2026 Steam survey the 3050 is on 3.07 % of machines and the 3060 on 3.57 %; 1920x1080 is on 49.92 % (SUMMARY, gaugedb.com and a second site). Built-in graphics: no figure found, and not promised.
- **How the field does it** (SUMMARY, Epic's scalability pages): name the low and the recommended PC early; test over weak and strong card, processor and memory; settings in groups; a short benchmark on the PC picks the level; the user can change it.
- **Ours today:** I found no quality level in the hub (looked in `world.js`, `loop.js`, `pixels.js`, the home and settings pages). Every PC is asked for the same picture; only the pixel ratio is capped, and it falls back to WebGL 2 where there is no WebGPU. So a weak card just gets fewer frames.
- **Two halves:**
  1. **Work nobody sees, cut for everyone.** Fewer draws and shorter script help a weak processor the most. This is the order of work above, and it comes first.
  2. ~~**Levels for the rest.**~~ **Overtaken 13:15, see "One setting first" at the end.** What it said: Top is today's picture, untouched. Lower ones turn down what costs the card most for the least that is seen, by the cost sheet's order: shadow size, reflections, how far plants go, far detail. The hub picks from its own frames in the first seconds, never while he looks at something, and Settings can overrule it.
  - Fewer pixels, then scaled up: only on the lowest levels and never on ours. His word of 12-10 at the head of `pixels.js` (the display's own resolution) stands; a share of the pixels was withdrawn for that reason in O's plan.
- **The run on D gets two more rows:** 1920x1080, and the processor slowed in the browser. They show what a weak PC runs out of first. **They are not a weak PC:** card memory and an old driver do not show. That needs a real one: a tester's, whose hub writes its own frames down already.
- **Wrong if** a PC at the named low end drops under 60 in the middle of the hub, or the level changes while someone watches.

## Minimum specs, a DRAFT (added 12:36). Not for the README until a real PC at each line has been tried
**HIS, 12:28:** "maybe we should create a minimum specs"

| | Minimum: 1080p, lowest level, 60 | Recommended: 1440p, high, 144 | Ours: top level, 360 |
|---|---|---|---|
| Card | GTX 1650, RX 6500 XT or Arc A380 | RTX 3060 Ti, RX 6700 XT or Arc A580 | RTX 5080 |
| Processor | Core i5-8400 or Ryzen 5 1600 | 12th gen Core i5 or Ryzen 5 5600X | Ryzen 7 9850X3D |
| Memory | 16 GB | 16 GB | not checked |
| Windows | 10 (22H2) or 11, 64-bit | the same | 11 |
| Also | an SSD; Assetto Corsa with Custom Shaders Patch to drive the tracks | the same | |

- **Why these cards:** they are Forza Horizon 6's own two lines, 1080p Low at 60 and 1440p High at 60 (SUMMARY, Neowin and others). A PC that runs this year's big open-world racer should open our hub. The 144 in the middle column is ours, harder than Forza's 60, and a guess until timed. This takes the place of the RTX 3050 I proposed above: the 1650 is the lower card.
- **Two needs, kept apart:** the plain builder and the exported tracks need far less than the hub. Assetto Corsa itself asks for 2 GB of memory and a DirectX 10.1 card at the least (SUMMARY, its Steam page). **So the hub must never be the reason somebody cannot build a track:** below the minimum, a plain home screen.
- **The likely wall is memory, not frames:** one hub took 7.3 GB while it was open, in a test on L (OURS, `handback/p-l404-samepics-P_2026-12-23.md:36`). On a 16 GB PC with Assetto starting beside it, that is too much. **The timing run also reads memory and the card's memory,** and a bar goes on it: MINE, under 3 GB, and most of it let go when the game starts.
- **Not found:** the lowest card WebGPU accepts in WebView2.
- **WHEN, HIS, 12:28:** "but i mean like, maybe when we are done making the full map and optimizing". So the table above is only something to aim at while we build. The real specs are written last, from what the finished, optimised hub measures on real PCs. No piece of work comes from this section now, but for reading memory in the timing run.

## One setting first (added 13:15; it overtakes "Levels for the rest")
I planned quality levels without opening his own words on them. They are in `briefs/t180_home_launcher.md:572` and the lines after it:
- **HIS, 12-13 03:08:** "we shouldn't just make low, medium, high, ultra. Like, fuck. Every setting must look good, even if it has to be toned down somehow."
- **HIS, 12-13 03:09:** "Maybe we should just keep one solid setting that just runs good for most PCs. I think that would be good." Presets were dropped then.
- **So:** one picture, made light enough for most PCs. Only if a lower-end PC still falls under 60 after the hidden work is cut does a second one come up, and then as a finished look of its own, shown to him first. Nobody builds levels now.
