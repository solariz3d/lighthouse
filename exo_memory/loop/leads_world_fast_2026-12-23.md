# Leads for the fast world (librarian, 2026-12-23): guesses, none checked

1. **The road decides the detail.** In the game nobody leaves the road. Once he has drawn it, we can work out from the road itself what is ever seen, from how close, and at what speed. What is never seen is not exported; what flies by at 900 km/h gets a simpler version than what stands on a slow corner. No source read does this for a track. Wrong if a jump, a replay camera or a crash shows a hole.
2. **The hub's cameras are few.** The turn and the idle shots are known in advance, so what each can see can be stored. The free flight is the exception and draws everything.
3. **Canyon walls hide most of the map.** Whole land tiles and areas behind them could be skipped with one cheap height test for each tile.
4. **Nothing moves, so draw less often.** Far reflections and shadows can be refreshed every few frames when the camera is still.
5. **The hub opens on a picture.** The last frame of the last visit shows at once, and the live world fades in over it.
