# The hub: no camera turn on the left button (librarian, D, 2026-12-26 17:0x)
**HIS, 17:04:** "also do u think it would be better to remove the left click camera spin? i think so"
My answer to him: yes. The right button already spins the car, which shows the same thing; the left one swings the whole hub round it, gets the camera stuck at an angle where it was let go, and must go home before each car change.
**What he will see:** a left drag no longer moves the camera; a left click does what it does today; the right drag spins the car as before; a car change starts at once.
FILES (one hand; ask on the board first, Bravo's D936 is near by): `app/home/world/world.js` (the left-drag part, some 570 on; `orb` at 526 to 544 and in the car change) · `app/home/world/orbit.js` and its test, which then have no user · whatever hint names it.
Keep: walking, F7, the idle cameras' own orbits (`idleplace.js`, another thing), a click's 4 px of slack.
Not decided, HIS: whether the left drag shall spin the car instead, as the right one does. Not built until he says so.
TIER: check it: left drag, right drag, click, car change, walk, back. **Wrong if** a click is lost; or the camera moves on a left drag; or a car change waits.
