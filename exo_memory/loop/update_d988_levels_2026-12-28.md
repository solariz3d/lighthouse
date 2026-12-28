# For the join of D988 (librarian, D, 2026-12-28 09:2x)
HIS, 09:21: "did the music and sound note make it into the desktop hub". HIS, 09:22: "30% vol is fair for baseline for music, then 50 for car sound". This replaces music 40 and cars 75.
- Found: b5dfdf5c has 40 and 75, but the hub saves its levels at every change, touched or not, so D's store holds the older start, 0.35 and 0.3, and that won.
- Made: T-180 branch `lib-old-levels` d627e4deead02a0d0eb27639caa5e55241f26139, one commit on 04bf27fc: `app/home/controller.js`, its test, the changelog. The controller's test file passes.
- For Harmonia: join it in the landing and in his hub's build. Nobody else has the line DEFAULTS of `controller.js`.
