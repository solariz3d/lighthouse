# Idea, his: graphics profiles that come with the hub and the map (librarian, L, 2026-12-28)

**HIS, 03:08:** "also i had an epiphany, we could make a profile for both base assetto graphics, and CSP extra features too, that can come with the hub and map, so that everyone can have a similar looking, good looking experience if they can run the ultra maxed out CSP profile with more graphic systems within CSP"

Not started. It waits for the light world and the light hub; the profiles are judged on the finished map.

## Checked on this laptop tonight
- **The game's own graphics:** the hub reads and writes them already, and keeps profiles in Content Manager's Video presets (`app/home/settings/profiles.js:22`: `cfg/video.ini`, `system/cfg/graphics.ini`, `cfg/oculus.ini`). `cfg/oculus.ini` and the screen's size and refresh must stay each person's own.
- **The patch's:** nothing in the hub touches them. One preset is one `.ini` in Content Manager's `Presets/Custom Shaders Patch Presets/`, its sections named `[EXTRA_FX:TAA]`, and `AFFECTED_SECTIONS` says which parts it may change. So ours can name the graphics parts only and never a wheel's force, the pad, or the chaser camera (his own preset sets `t180cam`).
- **Extra FX is off as the patch ships** (`extension/config/extra_fx.ini:10`): its smoothing, local reflections, three kinds of ambient occlusion, screen-space light with a light bounce, volumetric headlights, fog blur, motion blur. So most people do not have them today, whatever we build into the map. A light bounce works only on tracks set up for it (`loop/map_assetto_looks_night_cars_2026-12-26.md:12`).
- **It scales too:** the patch has DLSS, FSR 2 and 3 and Snapdragon GSR (`graphics_adjustments.ini:28`), which is what an ultra profile can be paid with.

## My shape for it (a lean, not weighed)
Three: **Smooth** (240 on most machines), **Pretty** (the one the hub offers), **Ultra** (everything that is worth its cost, for strong cards). One look in all three: the same weather style, tone and filter; only the costly effects differ. One click in the hub, his or her old settings kept first and one click back. Never put on by itself.

## To find out, in this order
1. Does the hub's own launch read the patch's settings from the same place Content Manager writes them? 2. The cost of each effect one by one on our map, the bench `world/in-assetto`, on L and on D. 3. Which look worse in a T-180 at 600 km/h (smearing from smoothing, motion blur, upscaling). 4. Which weather style and filter may be shipped, by its licence; else the patch's own `base`. 5. Which patch version the profile needs, and what an older one does with it.
**Wrong if** somebody presses it and a control, a camera or a screen size of theirs changes, or cannot get back; or he sets two machines to Ultra and they do not look alike.
