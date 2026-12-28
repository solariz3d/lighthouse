# For the join of D988 (librarian, D, 2026-12-28 09:2x)
HIS, 09:21: "did the music and sound note make it into the desktop hub". HIS, 09:22: "30% vol is fair for baseline for music, then 50 for car sound". This replaces music 40 and cars 75.
- Found: b5dfdf5c has 40 and 75, but the hub saves its levels at every change, touched or not, so D's store holds the older start, 0.35 and 0.3, and that won.
- Made: T-180 branch `lib-old-levels` d627e4deead02a0d0eb27639caa5e55241f26139, one commit on 04bf27fc: `app/home/controller.js`, its test, the changelog. The controller's test file passes.
- For Harmonia: join it in the landing and in his hub's build. Nobody else has the line DEFAULTS of `controller.js`.
- ADDED 09:3x: the same branch now has a second commit, 9193ccd5f59d76835cc4469aac0dc3fc8e20243e: the rods of the beginners' lamp came up through the ramp (HIS, 09:26, `Z:/consonance/lib-1228/rods_his.png`). They stood 20 to 38 cm over it, reckoned for 8, 14 and 20 cars; now they end inside the slab. Not looked at in a picture yet: one look on the joined build. The game's map takes it at its next write.
