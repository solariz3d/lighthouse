# Brief: a home for T-180s (the launcher), his idea, 2026-12-03 (D)

His words, verbatim, in order:
- 13:18: "but wait so whats your plan for like, how it is utilized in content manager, is it a csp addon? Or are we going to incorporate our own launcher from track builder itself, it could be cool, it isnt its own, just like a wrapper or front that then accesses content manager"
- 13:23: the single screen, kept in `briefs/t180_export_ai_line.md` (13:23).
- 13:26: "But see this changes the scope of the project a bit, it should be T-180 Launcher or a name for it, then inside of it it also has the track builder, but then it becomes a home for t-180s ontop of content manager, I even rememebred, and had the idea for skin making for the cars, since the UV mapping or whatever the fuck they yapp about is very hard to make skins unfolding the texture or whatever idk how it works, but if we can create a way to simplify the process as well for skin and livery making for the t-180s, that can be a thing too, even a dedicated track texture maker. It will be all packaged together, do you like that idea>"

## The shape (state; his to change)
One app, a home for T-180s, sitting on top of Content Manager (CM does settings, content install, CSP and the online lobby):
1. the single screen: car, track, time, weather, AI count and tier, Go through CM's link; results, media, content;
2. the Track Builder, inside it;
3. the AI driver: "Race the AI", and "Install AI car" built from the player's own installed car;
4. a livery maker: paint on the 3D car and have it projected onto the texture, so nobody unfolds UVs by hand;
5. a track texture maker.
Name: his ("T-180 Launcher or a name for it"). Not started. Proposed order in `loop/packet_t180_ai_driver_on_D_2026-12-03.md`, "Heard 13:23".
Open: the car's art is CC BY-NC-ND; whether a livery tool may ship a template made from the author's textures is to be read before any release.

- **13:53 (D), his word on the look:** "also for the design philsophy of the launcher wrapper, i guess go for the track builder aesthetic, with the corresponding themes. got it?" So the launcher takes the Track Builder's look and its same set of themes (read from the builder's own theme files when the build starts, not re-invented).

- **2026-12-05 14:00 (D), his words:** "also in the event all queued work is done some how, refine the launcher, even plan out and research how we can start to implement the track builder into it as well as other things like the idea for t-180 skin maker, track texure maker, even able to customize the underside apron of tracks by adding details or even images. You rememebr the plan for the launcher and what it should be rigth?" New in it: **the apron underside as a canvas** (details, or images placed on it) is a sixth part, beside the track texture maker. Ordered as the lowest priority of the night: after L296's queue is done, a plan and research pass only (no build), in this brief's shape, with the builder's look and themes (13:53, above).
- **2026-12-05 14:02 (D), his words:** "I wonder, can even sculpt and design the apron underside for more customizible feel?" Read with his 12-02 rule for the apron (`briefs/t180_sculpt_even.md`:128, 05:54): "even though the apron should look nice, the whole point of it is to stop the wheels from dropping under the track and clipping through it". So part 6 grows from images to shape: the catch band next to the road stays fixed (the collision part); everything under and beyond it is sculptable and paintable. Plan and research only tonight, with the rest of the launcher.
- **2026-12-05 14:02 (D), his confirmation:** "it wouldnt change the actual safety net part that catches the wheel, but the thicker underside that isnt rlly interacted with ever by the cars". To check in the research: whether that underside is exported as a physics surface or only as visual mesh, since a sculpted shape on a physics surface could still be hit by a car that falls past the edge.
- **2026-12-09 01:15 (L), his words:** "how about lets park the ai work, and do the track builder work, i dont even remember where we were for it". AI line parked after L311 (gears bar not met, handback/p-l311-gears-B_2026-12-09.md). Builder at v0.4.43, main ea93c66.
