# Piece: the intro's car takes the real line, on a T-180's wheels (librarian, D, 2026-12-27 23:2x)
**HIS, 23:20,** after opening the new hub: "the intro is defintelly closer what we want, the car needs to take the proper lines, going to the outside of the banking each turn, and becoming a paper t-180 with the wheels, we take the same work from the reflection point for the wheels moving". 23:21: "put that into handoff too"
I read "paper" as "proper". Said to him; if he meant paper, he will say so.

**What he will see:** in every bend the car climbs to the outside, high on the bank, comes down through the bottom as the road straightens and goes up the other side. All four wheels point where each corner is really going, as at the Reflection Point, while the body hangs sideways.

READ FIRST: `loop/piece_intro_on_a_real_t180_track_2026-12-27.md` · `app/home/world/themes/wheelsteer.js` and its use in `themes/mirror.js`:446 · his own drives and his word on lines, before drawing one by eye.

## Checked, in T-180 d306fc84
- **The line,** `app/home/intro/road.js` `tripOf()`: the car aims at 6.1 m out from the middle, times the bend at that very metre, and follows late. So it does go out, but not to the top of the bank, and only once the bend is there: no line, a reaction. The body looks 11 m ahead, the place on the road not at all.
- **The wheels,** `app/home/intro/scene.js` `wheels()`: only the front two steer, by one angle, 0.6 rad at most; the rear two never do. That is a common car, no T-180.
- **The Reflection Point's:** `wheelsteer.js` `step()` gives each of the four its own angle from speed, slip, turning rate and where it sits, slewed at 200 degrees a second. Pure numbers, no three: the intro can use the same file. The intro's worker loads plain scripts and that one is a module: one source, not a copy.

## The work
1. The line planned over the whole bend ahead: out early, highest where the bend is hardest, across the bottom between two bends. How high is measured from the road's own width and cup, tyres on the tar.
2. The four wheels by `step()`, with the drive's own slip and turning rate; rolling along where each points. Smoke and spray come off the wheels that slide.
3. The camera follows the new line and keeps the car whole in the picture up on the bank.
**Bounds:** the hub opens no later; the first opening's plain coupe may keep its two steering wheels.
TIER: just do it — seen at once: yes; cheap to undo: yes. A film to him before the build.
**Wrong if** the car is ever on the inside of a bend, a wheel leaves the road, or a wheel flicks round.
