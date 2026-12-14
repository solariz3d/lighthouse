# Idle cameras for the car park Showroom: research (2026-12-13, D)

Asked by him, 23:11 to 23:14: "TEST DRIVE UNLIMITED camera angles that take over and show the whole car park when idle? like a dozen different angles" / "that cycle through" / "before maybe research good angles before building, then save it for L" / "i almost want to see our the windows and see a sky, but alass im always looking inward and cannot see beyond."
Run by a researcher subagent for the librarian, two passes (the second added the outward shots and the exposure section). Filed as returned, lightly tightened. Plan it feeds: `loop/plan_showroom_carpark_build_2026-12-13.md`, part 5.

**What is sourced and what is not.** Sourced: lens roles, camera heights, the pan-speed ceiling, exposure technique, the engines' auto-exposure settings. **Inference (the researcher's):** the idle timeout, shot durations, distances, speeds, EV offsets, blend times, clearances. No first-hand source was found for how Forza, Gran Turismo, Test Drive Unlimited or Need for Speed time their idle cameras.

## Principles

- **Lenses.** 14 mm wraps the car but distorts; 24-50 mm reads natural; 200 mm "looks so… deliberate" (Jalopnik). Distance shapes the look more than the lens (DIYPhotography, Adorama). A Genesis GV80 commercial used 24 mm for the hero, 40 mm for dolly pushes, 85 mm for details (Sigma). That three-lens kit is the base below.
- **Height.** Front 3/4 about 45° off the bumper, lens at the top of the headlight; low front at grille height or lower (PhotoWorkout). Full-frontal slightly above headlight height (CarBuzz). Not standing eye height (Hagerty).
- **Speed.** RED: pan no faster than one image width per 7 s (24 fps, 180° shutter). As rotation: 24 mm 10.5°/s, 50 mm 5.7°/s, 85 mm 3.4°/s, 135 mm 2.2°/s (the researcher's conversion). A ceiling for "slow luxury" at 60+ fps too (inference).
- **Pacing.** Commercials average about 1.4 s per shot (Videomaker, WARC); an ambient idle loop sits at 6-10 s per shot, alternating wide and close (inference).
- **Architecture.** Centre-line symmetry, column rhythm, the ceiling as radial symmetry, the subject where lines converge (Adorama); symmetry once or twice, not as the house style (PetaPixel). Preston bus station is shot for its curved deck edges and finned façade (Historic England, The Brutalist); 1111 Lincoln Road reads as one sculpture of slabs, columns and ramps (Architectural Record), so one shot makes the ramp the subject.
- **Comfort.** No shake or bobbing (Xbox AG 117); steady elevation, eased stops (Meta). No roll at all (inference).
- **Games.** Attract mode is a looping demo after an idle "extended period" (Giant Bomb); BeamNG's cinematic camera switches viewpoints (BeamNG docs). Forzavista players complain a single dim garage shows reflections badly (Forza forums): a case for the raking sun and the open sides.

## Looking out: a dark interior against a bright sky

- **Photographers:** bright windows pull the meter down (Digital Photography School); bracket 3-5 frames 1-2 stops apart (PhotographyTalk) and mask the dark frame's view over the room, a "window pull" (Imagen). It goes wrong as halos and unmatched reflections (Fstoppers). The other school lets the interior run darker so the view is brightest (PFRE). Cars into a low sun: expose by hand, accept a slightly blown sun (Tutkit); for a silhouette, meter the sky (Adorama).
- **Engines:** Unreal's histogram auto exposure adapts at 3 stops/s dark→bright and 1 stop/s bright→dark by default (Unreal Python API). Unity has min/max EV clamps and Progressive or Fixed adaptation. three.js has no auto exposure: `renderer.toneMappingExposure`, AgX/ACES, and the WebGPU `BloomNode(input, strength, radius, threshold)`; McCurdy sets the bloom threshold in real luminance (10 nits in his example).
- **For this hub (inference):** one authored EV per shot, snapped on a cut (adapting after a cut flashes); inside-to-outside moves ramp about 1 stop/s. Sky and city in HDR, rolled off by AgX; outward shots 1-2 stops darker, so the car and columns become rim-lit silhouettes. Bloom threshold above anything the interior reaches; bloom on in every shot so nothing pops on a cut; its cost inside the 2.6 ms frame.

## Lens to three.js vertical FOV

For `filmGauge = 36` with `setFocalLength()` (16:9, 36 × 20.25 mm); vFOV = 2·atan(10.125 / f). three.js defaults `filmGauge` to 35, about 3% narrower.

| Lens | 24 | 28 | 35 | 40 | 50 | 85 | 135 |
|---|---|---|---|---|---|---|---|
| vFOV ° | 45.7 | 39.8 | 32.3 | 28.4 | 22.9 | 13.6 | 8.6 |

## The twelve shots (positions, speeds, durations and EV: inference)

Car about 4.7 m, bays on the 10.8 m grid, sun about 11° up on one side. OUT = looks out through the open sides.

| # | Shot | Start → end | Lens | Move | Dur. | Shows |
|---|---|---|---|---|---|---|
| 1 | Establishing one-point | bay centre line ~20 m back, h 1.6 → 2 m closer | 24 mm | push 0.25 m/s | 9 s | columns and coffers converging on the car |
| 2 | Low front 3/4 | 45° off front corner, 4 m, h 0.45 → arc 15° | 35 mm | orbit 1.7°/s left | 8 s | stance, sun glint on the bonnet |
| 3 | Lamp and badge macro | 1.2 m from the lamp → slide 0.4 m | 85 mm | truck 0.05 m/s, rack lamp→badge 1.5 s | 6 s | detail |
| 4 | OUT: between the columns | inboard of the car, h 1.0, out across it to the sky between two columns → truck 3 m | 50 mm | truck 0.35 m/s, a column wipes past | 8 s | roofline against the sky; EV −1 |
| 5 | OUT: shafts toward the sun | h 0.6 behind the rear 3/4, facing the sun through the fins | 28 mm | rise 0.1 m/s, tilt 1°/s | 9 s | rim-lit silhouette, shafts, flare; EV −2 |
| 6 | Rear 3/4 low | 4.5 m off rear corner, h 0.6 → arc 15° | 35 mm | orbit 1.7°/s right | 8 s | tail lights, haunch |
| 7 | Wheel macro | 1.5 m, hub height → push 0.3 m | 85 mm | push 0.05 m/s | 6 s | rim, coffer shadows in the paint |
| 8 | Crane reveal | over the bonnet h 1.2 → 3.5 m, tilting down | 24 mm | rise 0.3 m/s, tilt ≤3°/s | 9 s | roofline, then ceiling and bays |
| 9 | Ramp view | on the helix ~1.5 m above the slab, through the slab hole | 40 mm | along the ramp 0.4 m/s | 10 s | the helix as a leading curve |
| 10 | OUT: telephoto through the fins | ~20 m back, h 0.9, car in profile against the fins, sun behind | 135 mm | truck 0.15 m/s | 8 s | fins compressed to a screen, sun between; EV −2 |
| 11 | OUT: planting and city | through the trough planting, h 1.1, out to the city, car at the frame edge | 50 mm | push 0.15 m/s, rack leaves→city | 8 s | solarpunk foreground, the world outside; EV −1 |
| 12 | Front-on dolly | front centre line 7 → 5 m, just above headlight height | 40 mm | push 0.25 m/s | 8 s | the car's face; symmetry closes the loop |

Loop about 97 s. Shots 5 and 10 face the parapet nearest the sun's azimuth; 4 and 11 can face any side. Car-relative (parented to the turntable): 2, 3, 6, 7, 8, 12. World-fixed: 1, 4, 5, 9, 10, 11. Turntable slowed to 2-3°/s or frozen during car-relative shots.

## Timeout, transitions, return (inference)

- Idle 45-60 s with no input; a setting turns it off (Xbox AG 117).
- Entry: ease from the player's camera into shot 1 over about 1.5 s.
- Hard cuts, each changing angle >30° or lens by two steps (30-degree rule); car-relative shots stay on one side across cuts (180-degree rule); 0.6-1.0 s crossfade only for big jumps (into 9 and 10); never two macros, two wides or two outward shots in a row.
- Any real input aborts: ease back over ~0.5 s (cut if >15 m away), exposure ramps back in the same 0.5 s, the waking input is not swallowed, the idle timer resets.

## Checks before a shot ships (inference)

Sample every frame offline: camera ≥0.3 m from geometry; ≥90% of the car's box inside a 5% safe margin (macros and 11 check a target point); per car model; for outward shots, no gaps or unfinished geometry at the far side, which the hub camera has never shown.

## Still unknown

- The real idle timeouts and shot lengths in those games (timing captured footage would settle it).
- The ASC critical-pan-speed table (not online).
- The real sky-to-concrete brightness range in this scene: measure it in the engine before fixing the EV offsets.

## Sources

RED panning speed https://www.red.com/red-101/camera-panning-speed · Sigma GV80 https://blog.sigmaphoto.com/2026/crafting-a-car-commercial-with-sigma-cine-high-speed-prime-lenses/ · Jalopnik https://www.jalopnik.com/a-simple-lens-trick-for-making-cars-look-heroic-1844844137/ · DIYPhotography https://www.diyphotography.net/how-focal-length-and-subject-distance-affects-car-photography/ · Adorama car https://www.adorama.com/alc/car-photography · PhotoWorkout https://www.photoworkout.com/?p=2620 · CarBuzz https://carbuzz.com/features/how-to-photograph-your-car-the-basics · Hagerty https://www.hagerty.com/media/?p=445 · Videomaker https://www.videomaker.com/article/9848-editing-its-the-pace-ace/ · WARC https://www.warc.com/Content/421e1376-baa5-472f-aa9d-adc58bea5146 · Adorama symmetry https://www.adorama.com/alc/how-to-use-symmetry-in-photography/ · Adorama leading lines https://www.adorama.com/alc/leading-lines-photography/ · PetaPixel https://petapixel.com/what-is-symmetry-in-photography/ · Historic England Preston https://historicengland.org.uk/services-skills/education/educational-images/preston-central-bus-station-and-car-park-preston-12066 · The Brutalist https://www.thebrutalist.co.uk/?p=2296 · Architectural Record 1111 Lincoln Road https://www.architecturalrecord.com/articles/8232-1111-lincoln-road · Digital Photography School https://digital-photography-school.com/?p=144617 · PhotographyTalk https://www.photographytalk.com/how-to-shoot-a-house-with-bright-windows · Imagen https://imagen-ai.com/valuable-tips/hdr-real-estate-image-retouching/ · Fstoppers https://fstoppers.com/education/why-your-real-estate-window-pulls-look-fake-and-how-fix-them-903403 and https://fstoppers.com/architecture/recover-blown-highlights-interior-shots-without-making-them-look-fake-720609 · PFRE https://photographyforrealestate.net/?p=31494 · Tutkit https://www.tutkit.com/en/text-tutorials/27780-car-photography-at-sunset-step-by-step-guide · Adorama backlit https://www.adorama.com/alc/shooting-backlit-scenes-101 · Expedition Portal https://expeditionportal.com/how-to-shoot-into-the-sun/ · Unreal auto exposure https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine · Unreal Python API https://docs.unrealengine.com/5.0/en-US/PythonAPI/class/CameraExposureSettings.html · Unity https://docs.unity3d.com/Packages/com.unity.postprocessing@3.4/manual/Auto-Exposure.html · three.js BloomNode https://threejs.org/docs/pages/BloomNode.html · three.js discourse https://discourse.threejs.org/t/tone-mapping-and-postprocessing/9868 · McCurdy https://www.donmccurdy.com/2024/04/27/emission-and-bloom/ · Xbox AG 117 https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117 · Meta comfort https://developers.meta.com/horizon/design/locomotion-comfort-usability/ · Game Accessibility Guidelines https://gameaccessibilityguidelines.com/?p=3281 · Giant Bomb https://giantbomb.com/wiki/Concepts/Attract_Mode · BeamNG https://documentation.beamng.com/getting_started/beginner-guide/ · Forza support https://support.forza.net/hc/en-us/articles/360005362074-FM7-Homespaces-and-Forzavista · Forza forums https://forums.forza.net/t/what-happened-with-forzavista-aka-view-car/635199 · 30-degree rule https://en.wikipedia.org/wiki/30-degree_rule · 180-degree rule https://en.wikipedia.org/wiki/180-degree_rule
