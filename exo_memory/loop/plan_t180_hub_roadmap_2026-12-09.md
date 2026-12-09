# Plan: the T-180 hub, the whole road from here (librarian, D, 2026-12-09 13:5x)

Written at his word, 13:54: "going to bed, try use up the rest 8% of usage finishing up the plans for the hub. do you have the plasn".
This file is the map. It replaces nothing; each piece points at its own master. His words are in `briefs/t180_home_launcher.md`
(the brief); the older masters are `loop/plan_t180_launcher_2026-12-05.md` (the launcher plan, §1 the parts, §5 his six questions) and
`loop/plan_l318_drive_parity_2026-12-09.md` (Drive parity).

SOURCE: what produces the hub is the builder repo (`Downloads/t180-fresh`, branches below) plus CM underneath it; what limits it is
his eye for the look, his 11:12 "instant", the 8% weekly budget left until Friday afternoon, and the names he has not yet given.

## Where each piece stands (checked against origin 2026-12-09 13:2x unless marked)

| # | Piece | State | Master |
|---|---|---|---|
| 1 | The hub shell (tabs, looks, Build opens at once) | landed on `p-l315-land` da8901b; builder main HELD | handback/p-l315-landing-P_2026-12-09.md |
| 2 | Settings (CM's settings mirrored, the hub's own section) | done, `e-l318-settings` 0a1a4e1f3 | handback/p-l318-settings-E_2026-12-09.md §D707 |
| 3 | Drive screen (edges only, centre clear, folded panels) | done, `c-d707-drive` 9cf66bc5d; **his yes 13:19** | handback/p-d707-drive-C_2026-12-09.md §7 |
| 4 | Launch (race.ini via CM, assist lock, tops 36/60) | done, `b-l318-launch` 43fe34290 | handback/p-l318-launch-B_2026-12-09.md §D707 |
| 5 | **The landing of 2-4** (merge, full sets, install on D, live checks) | **routed to P at 13:19, in flight** | handback/p-l315-landing-P_2026-12-09.md §D707 (trial merge) |
| 6 | The live run of record + the grip read (F1) | after 5 | launchread-O §F1; brief 10:25 |
| 7 | The world: real-time look | prototype done in scratch; **his "i like the look for now" 13:19** | handback/p-l318-world-A_2026-12-09.md "D707 — real time" |
| 8 | **The world: the showroom ring** | **routed to A 13:45-13:52, in flight** | brief 13:45, 13:46-13:48, 13:51-13:52 |
| 9 | The world inside the hub | not started; **needs his yes on three.js** | this file, below |
| 10 | The hub intro | queued after 9 | brief 11:13 |
| 11 | Builder main | HELD until he has tried 5 installed | brief 13:19 |

## The order from here, and who does it

1. **P lands 2-4** (in flight). TIER: prove it (install, a gate). E first, then C, from P's trial resolution (one walker, C's);
   C §4's mount edits; the full JS and Rust sets; install on D, announced; live, read-only: Settings shows his values, a preset file
   saves. Then **6**: one AC session (B's live run of record) with AC's surface grip read under his CM's 200 and under Green 95.
2. **A builds the ring** (in flight), scratch only. TIER: check it. All T-180s converted with every skin; N turntables evenly on one circle,
   the camera outside looking in; 18 fixture sets, dark, only the chosen slot's on (his 13:48); the glide about 0.5 s with a wind-up,
   an FOV kick with speed and an overshoot settle, lights on at arrival (13:51-13:52); only the chosen car turns, with the right-drag
   fling (13:42); lighter detail for far cars if the frame needs it. The timing table at 1080p and 2560×1600; the preview keys in
   `view.html` (arrows move between cars).
3. **His look at the ring**, in the preview the librarian opens.
4. **The world into the hub** (piece 9), only with his yes on three.js as a product dependency (the named trade: a new library in a
   public app). Then, by one pane:
   - the world as the layer under the Drive mode, through C's `mount({ world })` (C §5); nothing at the centre (C's test holds);
   - the look-change hitch (about 50 ms, A's table) fixed by a material set per look, so a look change is a swap like a skin;
   - the car's paint and reflection tuned toward the trace (A's named next steps: a per-look environment boost, a blurred SSR);
   - SSR at half resolution above 1080p (2560×1600 misses 6.9 ms at full);
   - the fling on the right button, so left clicks stay with the UI.
   TIER: check it, raised to prove it for the preload and the shader cache (stored data).
5. **The intro** (piece 10): short, in the spirit of Consonance's signal intro; it covers the preload; skippable; ends early when
   the load is done; never hides an unbounded load (A's table says what fits: all of the 2-car prototype in 2.1-2.4 s; the full ring
   is measured in step 2).
6. **Builder main** gets 5 (a fast-forward) after he has tried the install. Then one batched release (release in batches).

## Later pieces, each its own lap, in his order where he gave one

- **AI housing** (launcher plan §1, brief 03:06): solo first, an offline grid where each AI has its own car (launch.rs today takes one
  `aiCar`; it needs a list `{car, skin, level?}` written as one CAR_n each). Install AI car waits on the AI driver and on plan Q4
  (no Python on a player's machine).
- **Replays**: CM's `replay` route (Commands.cs:245) is found, not read; read it first.
- **Paint (the livery editor)**: a mode that swaps the Drive UI away over the same world (his 07:20). Projection painting, no UV
  unwrapping (launcher plan §3.3). **Blocked on launcher plan Q1, the car-art licence (CC BY-NC-ND).**
- **Textures (the track texture maker)**: mostly built in `src/texmaker/`; the part is finishing its mount and opening it from the hub
  (launcher plan §1).
- **The apron underside sculpt** (brief 12-05 14:02; launcher plan §3.4, Q5): visual only, capped in size.
- **Multiplayer AI**: research only so far (brief 03:14).
- **Media** and **Content** tabs: present in the shell, not yet planned. Each needs his word on what it holds before a plan.

## His open calls (none blocks steps 1-3)

1. three.js in the product (step 4).
2. F1, the track state's default, once the grip read is in (step 1).
3. The launcher plan's six questions (§5): the livery licence, one app or two (answered in practice: one), "See it in Assetto",
   Install AI car without Python, the sculpt's limits, the name.
4. The difficulty slider's two choices (handback/p-d697-slider-P_2026-12-05.md §3-4).
5. The label glow in four looks (handback/p-l315-design-A_2026-12-09.md §re-grounded §4).
6. The "T-180" name itself (the Speed Racer research's flag, research/speed_racer_ui_direction_2026-12-09.md, "Rights").

## Budget

8% of the week is left until Friday afternoon (his 13:54). Steps 1 and 2 are in flight and are where it goes. Nothing new is opened
tonight beyond them; this file is the queue for when the budget resets.

## Falsifier

This plan failed if, at the next wake, a seat starts a hub piece from memory rather than from this table and the master it names, or if
a piece listed here as his call is built without his word.
