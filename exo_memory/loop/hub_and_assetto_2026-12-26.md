# The hub and the Assetto world: one land, two products (librarian, D, 2026-12-26 23:1x)

> **CHANGED 03:02 (12-27), HIS:** "everything we do to the hub, it should auto go into assetto since its the hub being ported, effects and all". See `loop/rule_hub_goes_into_assetto_2026-12-27.md`.
**HIS, 23:06:** "but also, what about the newest map in assetto too, we cant confuse the hub and the map in assetto, they are technically the same thing, but some things are done different"

**Rule: every order, hand-back and word to him says which one it is about, HUB or ASSETTO. "Done" in the hub is not done in Assetto.** The hub's land and places are written out into a track by `src/export/`; nothing changes in the game until a world is written again and put in.

| | HUB (the app) | ASSETTO (the track `t180b_world_look`) |
|---|---|---|
| in his hands now | fb68932f, since 23:01 today | 5d33a0ad, since 17:50 today; the game was last run before that (its log: 16:46), so NOT driven |
| drawn by | our own renderer and shaders | the game with his light filter and weather |
| travels | | shape, pictures, shade kept in the mesh |
| does not travel | | a formula in our shader: it is made again for the game or left out |
| a car on it | nothing drives | every road, ramp and yard must hold a car: `ground.kn5`, `surfaces.ini` |
| cars on show | his real cars, protos, the Sports-125 | plain shapes; his real cars by a script, D942, never seen in the game |
| hub only for now | songs, engine at the click, camera flights, the round place of the protos | |
| slow because | places come in while it runs | not known by parts: Alpha's visit (D940) waits for his yes since 16:00 |

## Ready for the NEXT Assetto world, none of it in his game (hand-backs, 12-26)
- D950 brown marks on dirt, black on tar; after open desert the tyres hold up to a fifth less until tar. **To be told him before he drives it.**
- D951 yards by the roads that a car can drive on, three places written. Its open red: the exporter does not know the hub's new desert floor (`grounds.bin`), so the desert there stays as it is.
- D954 cliffs that no longer wear each other's light.
- The protos' round place comes with it, looked at by nobody there.

## Order
1. His drive in 5d33a0ad and Alpha's visit are what tell us what is wrong and slow there. Both are his to give.
2. The next world is written after that drive, as ordered. **If he has not driven by the time the three above are joined, write it all the same** and let him drive the newer one: his time goes further, and the present world stays as the way back.
3. The quality pass in the hub (cars, houses, small things) is made so that it travels; each hand-back says in one line what of it does and what does not.
**Wrong if** he is told a thing is in and finds it only in the other one.
