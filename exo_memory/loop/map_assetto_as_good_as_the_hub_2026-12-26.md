# Map: in Assetto it looks as good as the hub (the librarian, 2026-12-26 11:0x)

HIS, 11:00, on the whole world as a map he opens and drives: "alsao i needs to look as good as the hub in the hyb world". Before it, 10:58: "i wonder when i could open it as a map world".

**What he will see:** he stands at the same spot in Assetto and in the hub, and one looks as good as the other: the light, the sky and the haze as well as the things.
**The mark for every piece of the export from now on:** the game's own picture beside the hub's, same spot, same hour. A drawing of the files is a help on the way, not the proof.
TIER, my lean: check it; whatever writes into his game's settings: prove it.

## READ FIRST
His words above; `research/assetto_whole_world_and_deeper_mod_2026-12-26.md`; `handback/p-d901-look-A_2026-12-26.md` (origin/main); `loop/packet_d912_lacks_2026-12-26.md`; on his disk, only read, `extension/internal/lua-sdk/ac_wfx_impl/lib.lua:12613-12951` and `ac_pp_filters` beside it.

## Who has what
- The walls' beds, the painted lines, the cars and leaves in the hall, the dark in the shade: Papa, D912. Water, steam, beams: Alpha, D909. The light that water throws: Oscar, D908.
- **Nobody has the air: sky, sun, haze and brightness as one.** D901 says "NOT set: I found no setting by which a track sets them". True for a track's own settings, and there is another door.

## The door, checked on his disk (patch 0.3.1)
- The patch lets a **weather style** be a script of one's own. Its library has calls for the light's colour and direction (`setLightColor`, `setLightDirection`), the shadow's strength (`setLightShadowOpacity`), the fog's colour, distance and height (`setFog…`), the sky (`setSkyColor`, `setSkyV2…`) and the stars' own picture (`setSkyStarsMap`).
- A second library, `ac_pp_filters`, is there for picture filters: exposure and tone belong there (inferred from the name, not opened).
- He has Pure and Sol as styles. The patch's makers keep an open example of a style, https://www.github.com/ac-custom-shaders-patch/acc-weatherfx-base (from a search summary: sun strength, ambient light, fog, brightness; not opened).
- So the hub's own sun, sky, haze and tone, whose numbers we have in our code, can be tried as a style and a filter. That the two pictures then match is the bet, not known.

## Open, the first thing to find out
1. **How a style and a filter are chosen for our world alone.** They look like the player's own settings, not the track's (inferred). The hub writes the race's file itself (`launch.rs:342-345`: the sun's angle and the weather's name), so it may be able to choose them and put his back after. His Pure and his filter must be as he left them after any end, a crash too.
2. What a player without our style sees: his own Pure over our world must still look good.
3. What a script may not do: the soft light thrown back in the shade. That is baked (Alpha, D901) or the game's own ambient light.

## In what order
- The visit as it stands first, with his Pure: the first true picture of the game. It tells what is dark in the game and what only in our drawing. Do not hold it for this.
- Then the style, tuned against that picture, and a second look.
**Wrong if** his own weather or filter is changed after a drive; or it matches at noon and not by night; or the frame rate pays for it unseen.

## The end he named
The whole world as a track he picks and drives: after D910 closes the south, the visit, and D912. The ground to drive on is in the files (`1SAND_LAND` in `ground.kn5`).
Absent: I found no earlier try of ours at a weather style or a filter; I did not search every hand-back.
SOURCES: exo_memory/loop/packet_d912_lacks_2026-12-26.md, exo_memory/research/assetto_whole_world_and_deeper_mod_2026-12-26.md, C:/consonance-scratch/p-d907-out/sheet.png
