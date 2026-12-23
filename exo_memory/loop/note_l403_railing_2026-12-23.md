# L403: one more branch for the landing, the hole in the roof's railing (librarian, L, 2026-12-23 04:4x)

**HIS, 04:39,** a picture with the spot ringed, named "gap in hub top railing what the heck".

- **Branch** `lib-l403-railgap` in `C:/Users/zackn/Downloads/t180-track-builder` (worktree `C:/consonance-scratch/lib-railgap`), one commit on d34b89c: **542fc2956047a727d071de6fb2ec01719453f70f**. Files: `app/home/world/hub/roof.js`, `hub/roof_parts.js`, `app/test/hub-roof.test.js`, `CHANGELOG.md`. None of the first six pieces touches the three code files.
- **Cause:** the lane off the ramp crosses the wall round the opening at a slant; the wall's end was cut straight at the centre (`sizes.js` landingArc), so it met the lane at the wall's outer side and stood 1.68 m off at the edge.
- **Fix:** `revolve` takes an end as an angle for each radius; the wall, its soil, its lamp line and its rail start along the lane's own line. The other side of the ramp is as it was.
- **Checked:** the new row in `hub-roof.test.js` red on d34b89c (1.68 m), green now for 1, 14 and 24 cars; that file 12 of 12; garden, roads, sizes and shell 39 of 39. Looked at before and after from his place and up close, by day.
- **Not checked:** at night, and with real cars. The bed's plants start where they did, so the new metre of bed is bare soil.
- **For the landing:** merge it with the rest. `CHANGELOG.md` may meet the other pieces' entries: keep all.
