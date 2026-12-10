# Plan L319: the world in the hub (librarian, D, 2026-12-09 22:5x)

His words, 22:55: "i want to see the car in the world and move between them. do next up". "Next up" was my 22:54 list: the 3D world on the
Drive screen (it needs the three.js yes), the intro, and the T-180-only filter. **Read as his yes on three.js in the product**
(roadmap open call 1). He can veto it. Brief entry 22:55.

SOURCE: the ring prototype (`C:\consonance-scratch\a-d707\world`, handback/p-l318-world-A_2026-12-09.md "D707 — the ring") and the
landed hub (`p-l315-land` a092934, `app/home/drive/layer.js`: `mount({ world })` takes a world element; the slot is `#drive-world`,
contain: strict). What limits it: the car files are the player's own (they are never shipped, and are read at run time from their AC folder);
his 11:12 "instant"; 144 Hz; the budget (7% of the week).

TIER: check it, raised to prove it for the texture path and the preload cache (stored data); seen at once: partly; cheap to undo: yes.

## The parts and the pane for each (in parallel; P lands)

**A: the world, in the product.** Base `p-l315-land` a092934, branch `a-l319-world`.
1. Vendor three.js 0.187 (MIT) as files under `app/vendor/three/`, with its licence. The builder has no package dependencies and stays that
   way: no npm or CDN at run time.
2. **Cars read at run time from the player's AC folder**, never shipped. kn5 is read by the builder's own `tools/kn5.cjs`/`readKn5` path
   (or its in-app equivalent). DDS goes **straight to the GPU block-compressed** (BC1/BC3 via `texture-compression-bc`), which is A's named
   fix for the 4.4 s open and the 4.4 GB. Fall back to decode only where the adapter lacks BC. The builder already has `src/texture/dds.js`.
3. The ring as the Drive world: every T-180 the hub found gets a slot. Only the chosen slot is lit (his 13:48); the glide is 0.5 s with the FOV
   kick (13:51-13:52); right-drag flings (13:42); the left button stays with the UI.
4. **The Drive panel's car choice and the ring are one thing.** Change car (or ←/→) glides the camera to that car; the skin dropdown swaps
   its skin; the look follows the hub theme.
5. Fix the look-change hitch (a material set per look, so a change is a swap). Run SSR at half resolution above 1080p.
6. The bakes (floor pools and ring skies, one per look) ship as the hub's own image files. They hold no car data.
7. Timing table on D, idle-gated: open to first frame with every car; turning and glide p95; look, car and skin change; GPU memory.
   **The bar:** turning and glide p95 ≤ 6.9 ms at 1080p, and the open fits the intro (below).
- Not his yet, so off by default as a constant: the standby glow on dark slots. The slot order is the hub's car order until he gives a list.

**C: the intro, and the mount.**
- A short intro in the spirit of Consonance's signal intro. It covers the preload, ends as soon as the load is done, is skippable,
  respects reduced motion, and never hides an unbounded load (a cap with a fallback to the placeholder).
- Wire `mount({ world })` in `page.js` to A's world element, and clear P's leftovers (the dead `home.css` rules, `demo.js` `home_stats`,
  the `page.js` head comment).

**E: the T-180 filter** (roadmap piece 12, brief 01:37 and 02:51). Cars and tracks shown in the hub are T-180 only: by id, by the T-180 tag
or name in `ui_*.json`, by a stamp the builder writes at export, and by a pin list. The geometry test (the share of steep banked road)
is a later lap. A red-first test on a fixture AC folder. The header count shows T-180 tracks only.

**P: landing.** Merge E, then C, then A onto `p-l315-land`; full JS and Rust sets; install on D, announced. Then the librarian shows him.

## Order, and the budget

All three start now in parallel. With 7% left, each pane stops at a clean point and writes `stopped at:` if the budget runs short.
Priority, if only one can finish: **A**, because it is what he asked to see.

## Falsifier

This lap failed if he opens the installed hub and does not see a car in the world, or if moving between cars stutters at 144 Hz, or
if any car file or texture from the player's AC folder lands in the repo or the installer.
