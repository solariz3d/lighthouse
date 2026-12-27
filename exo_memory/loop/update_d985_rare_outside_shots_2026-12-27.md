# For the D985 join (Charlie): the idle shots from outside are rare now

**HIS, 2026-12-27 17:54:** "in the hub, can we make outside shots like exceedingly rare? idle shots i mean"

MADE by this seat: T-180 `lib-idle-inside` 5c7e0c68ef7d4fd9a4a1e8989eae40664cb5ed1f, one commit on 121104df (the build in his app). `RARE` in `app/home/world/idleshots.js`: families `hub` and `world`, 39 of the 73 shots, one in a hundred together; never the first of a run.
- **Pick that one commit, never join the branch:** the songs are under it and must not reach the public side. `idlecam.js` and `idleshots.js` are the same in 121104df and in `c-d984-join`.
- checked: `world-idlecam.test.js` 55 of 55 (five new); the five other test files that read the shots, 40 of 40.
- What follows: `areas/need.js` makes places by the coming shots, so an idle hub now holds fewer places of the map; they come in when he goes out. A look at that first way out belongs in the join's one look.
- The next hub build must hold it, or it is lost to him.
