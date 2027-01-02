# The hub opens clean: no white, nothing popping in (librarian, D, 2027-01-01 22:4x). HUB

**What he will see:** he starts the hub and it is dark at once, never white; it shows sooner; and when the hall appears, what stands outside it is already there, or comes in so softly that he does not notice.

## His words, 22:37 and 22:41
"hub stays white screen for a few seconds too long before it loads, also, too many effects right outside of the hub pop in within few seconds, it needs to not look like things obviously popping in" · GO: "hub closed fix when u can".
Earlier, 12:56: the aqueduct's water "just popped up after a whole song".
(His third point, every idle shot has a car, this seat does: branch `lib-car-shots`.)

READ FIRST
- His words above · `loop/bug_hub_water_pops_in_late_2027-01-01.md` (what D1010 half mended) · `research/speed_up_2027-01-01/8_hub.md`, sections 3 and 4.3 (places worked out anew at each opening; the tape that keeps a place's sums) · `handback/p-d1010-landing-R_2027-01-01.md` · `research/webgpu_loading_without_stops_2026-12-23.md`.

## Read by me, in his own log (`input-late.log`, the installed hub da09c158) and the tree a2d03750
- **22:36 opening: the hub showed 14.9 s after the page began.** Before the walls, on the same log: 10.2 and 10.7 s (12-31), 11.4 s (21:20 today). Bravo's map was being written beside it at 22:36, and the land takes half a second longer since the walls: how much is which, not known.
- Longest stops before it showed: `kit/surface.js` @8215 twice, 1.1 and 1.2 s; `pageturn.js` @854, `world.js` 0.33 s.
- **The white: cause NOT found.** The window is made hidden with a dark ground (`tauri.conf.json`, #060606) and shown by the page after its first paint (`app/titlebar.js`:44 `revealWindow`, 3 s fallback; `lib.rs`:1001 shows it after 8 s whatever happened). The intro lies on the look's own ground and plays `intro/smoke.mp4`. So white is either the window shown before its page has painted, or the intro itself; his look is not known to me (Skyline's ground is near white). The log's `intro` field is missing in these openings, so the intro's own frames are not on record.
- **What pops in: NOT named.** Only two places are in tonight's log: `dam`, ready 41.0 s, shown 46.8 at a cut; `gaswest`, shown 107.6 unseen. Neither is "within a few seconds", so it is something that `areas/tell.js` does not write down: inferred, the things round the hub itself (planting, water, smoke, shadows, sharp pictures).

## The work, as I see it
1. **Look first:** open the installed hub hidden, as he opens it, and take a picture every quarter second from the window's first moment to 60 s, from the chosen car's view. Two lists out of it: when it is white and what is on the screen then; what appears after the hall shows, by name and second.
2. **The white:** dark from the window's first frame, in every look.
3. **The pops:** what stands close round the hub is in before the hall shows, if that costs no more than a second; the rest comes in softly or while unseen, and never at a stroke before his eyes. Far places stay as they are.
4. **Sooner:** the two 1.1 s stops in `surface.js` are the first place to look. Target: no slower than the 10 to 11 s before the walls, with nothing running beside it.
- The two test rows left over from D1010 and the lake's list (`LAKE.arms`) may come along, if the same hands are free.

**One hub build for all of it,** with `lib-car-shots` in, from his private branch `his-d1007-NEVER-PUSH` a2d03750 (songs, cards, Night Tape kept). The build takes up to 6.6 GB: after Bravo's map is written, and not beside a game. His hub is closed since 22:41.
**Wrong if** any picture of the first seconds is white, or a thing stands in one picture of the hall and was not in the one before, without a fade, a cut or a turn of the eye.
**Absent:** which look he wears; any film of an opening of this hub.
TIER: check it — seen at once: yes; cheap to undo: yes
