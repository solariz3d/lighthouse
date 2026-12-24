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
| Do not hand over frames as fast as you can: the queue fills, the program is held, the pace gets uneven | READ [AN] | **our "slow state" is this**: the page held in its calls until the card catches up (OURS, `handback/p-l405-hitches-O_2026-12-24.md`, "The two states"). The loop holds an even step since e32ab8b6 |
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
