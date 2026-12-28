# Piece: the mod's own opponents out of the hub, the plumbing kept (librarian, D, 2026-12-27)
TIER: check it — seen at once: yes; cheap to undo: yes
HIS, 18:25: "keep the plumbing for ours in the future, remove his". For D985, on `b-d985-purpose` ed049e1f, before Charlie's join.

What he will see: a race against T-180s is not offered; the page says in one line that there are no T-180 opponents to race. Everything else drives as before.

1. **Out:** a race never starts with a T-180 in an opponent's place, since that car runs the mod's own opponent. One place decides whether a car has a driver we stand behind (none today); the page and `launch.rs` both ask it, so ours is switched on there later.
2. **Out:** the lines saying the opponents are the car maker's and experimental; the notes in `raceline.rs` that tell what THEIR driver cannot do; `src/export/opponentlap.js`, its test and its MAP and CHANGELOG lines. It stays readable at ed049e1f. The bench `opponents-lap` keeps its tracks and its lap loop and takes the driver's rule as a setting: ours is tried on it.
3. **Stays:** the grid with a car, skin and strength for each, presets, the pit count, the look at a track's line, the world's note that its roads are for driving.
4. **Assumed by me:** cars that are not T-180s keep the game's own AI and can still be raced. Every installed car of the mod is left as it is.
5. CHANGELOG in product voice: nobody named, nothing said against anybody's work.

Wrong if: any way through the page, a preset or a saved grid still starts a T-180 opponent.
