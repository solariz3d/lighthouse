# Idea, his: graphics profiles that come with the hub and the map (librarian, L, 2026-12-28)

**HIS, 03:08:** "also i had an epiphany, we could make a profile for both base assetto graphics, and CSP extra features too, that can come with the hub and map, so that everyone can have a similar looking, good looking experience if they can run the ultra maxed out CSP profile with more graphic systems within CSP"

Not started. It waits for the light world and the light hub; the profiles are judged on the finished map.

## Checked on this laptop tonight
- **The game's own graphics:** the hub reads and writes them already, and keeps profiles in Content Manager's Video presets (`app/home/settings/profiles.js:22`: `cfg/video.ini`, `system/cfg/graphics.ini`, `cfg/oculus.ini`). `cfg/oculus.ini` and the screen's size and refresh must stay each person's own.
- **The patch's:** nothing in the hub touches them. One preset is one `.ini` in Content Manager's `Presets/Custom Shaders Patch Presets/`, its sections named `[EXTRA_FX:TAA]`, and `AFFECTED_SECTIONS` says which parts it may change. So ours can name the graphics parts only and never a wheel's force, the pad, or the chaser camera (his own preset sets `t180cam`).
- **Extra FX is off as the patch ships** (`extension/config/extra_fx.ini:10`): its smoothing, local reflections, three kinds of ambient occlusion, screen-space light with a light bounce, volumetric headlights, fog blur, motion blur. So most people do not have them today, whatever we build into the map. A light bounce works only on tracks set up for it (`loop/map_assetto_looks_night_cars_2026-12-26.md:12`).
- **It scales too:** the patch has DLSS, FSR 2 and 3 and Snapdragon GSR (`graphics_adjustments.ini:28`), which is what an ultra profile can be paid with.

## What each profile must be
**HIS, 03:11:** "wait, i want all profiles to look good, we dont need settings that needlesly tank frames for diminishing returns in quality, even for the max profile, should target FPS just as much as graphic fidelity, finding the middle between the best possible graphics, and the fastest possible frames."

- **Every effect earns its place:** what it adds to the eye against the ms it takes, measured one at a time. One that costs and is hardly seen is in none of them, the top one included. No profile is "everything on".
- **An effect is tried at each of its steps,** and the step where more is no longer seen is the one taken.
- **All of them look good, and alike:** the same weather style, tone and filter. The lowest is not the ugly one; it leaves out what is least missed.
- **Each has a frame rate it holds,** not only a look. His, 03:12, of the profile: his PC 360 or close and never under 300 anywhere, his laptop 200 to 240 stable. The standing table: `loop/goal_frame_rates.md`.
- How many there are follows from the measuring: a second or third only if it is truly seen or truly faster.
- One click in the hub, the old settings kept first and one click back. Never put on by itself.

## To find out, in this order
1. Does the hub's own launch read the patch's settings from the same place Content Manager writes them? 2. The cost of each effect one by one on our map, the bench `world/in-assetto`, on L and on D. 3. Which look worse in a T-180 at 600 km/h (smearing from smoothing, motion blur, upscaling). 4. Which weather style and filter may be shipped, by its licence; else the patch's own `base`. 5. Which patch version the profile needs, and what an older one does with it.
**Wrong if** somebody presses it and a control, a camera or a screen size of theirs changes, or cannot get back; or two machines on the same profile do not look alike; or he turns one effect off in any of them and sees no difference but gains frames.
