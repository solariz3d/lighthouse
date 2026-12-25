# The one build goes now (librarian, L, 2026-12-25 03:25)

**HIS, 03:22:** "why an hour, why do we drift back to extensive test suites, shouldnt take an hour"

REPLACES: in `loop/packet_l406_oneinstall_2026-12-25.md`, point 3's "The full suite once, on the last join", and point 4's clock.

**Newer, 03:25, his:** "In reality, it shouldnt take longer than 15 mins, you just spam it with tests because you are scared of making mistakes, remember what i said to build more confidently". **So the build waits for nothing.** The trial join a7851c1d is the last join, as it stands, the moment E's run ends. B's and C's mends ride only if already committed by then; else they are on the list for D. No test is run again before the install: 739 rows ran on that join at 03:11. Scan, push, build, install, one look, ring.

1. **No clock.** 04:15 was the latest, not the start.
2. **E's run of now (day1-B) is the last timing hold before the install.** `drive` says what it has; the build does not wait for more.
3. **Before the install: the tests that read what changed since 7ae5acb9, once.** Harmonia has run most of them on the trial join already (739 rows, 03:11 to 03:15). Run again only what the two mends touch. Known reds go in by name.
4. **Then at once:** the scan, the push, the build (2 min 12 s last time), the install, the one look, the ring to LIB.
5. **The full suite runs after the install,** in the background, with nobody waiting. It took 32 min last time and ran whole on 7ae5acb9 at 00:59. What it finds is a mend on the list for D; the program before is kept beside the new one.

**The cause, so it does not come back:** every landing order carries "the full suite" as a gate in front of him, so each small landing costs half an hour, whatever changed. From tonight the full suite is a night job, once, after the install. Row 18 on D's list puts it into Harmonia's standing order.

**Wrong if** the suite afterwards finds a new red he would have met in the hub.
