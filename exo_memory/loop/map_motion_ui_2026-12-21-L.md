# Map: Motion in how we build all UI (2026-12-21, L)

**DROPPED 01:1x L, his, after the preview (https://claude.ai/artifact/A85V59zNY4xhGQhqzTYfRx): "i dont know if i like that motion concept at all. Perhaps we should drop it and start on increasing the world design".** Not a lap. Nothing was built or vendored. The hub keeps its hand-written FX. Kept for the record only.

His, 00:43 L: "nice when bug squashing done, lets heavily implement that motion repo into how we build all UI"
Order: after L392 (the bug lap) lands and he has had his look. Not before. The ledger takes it as the next lap on L.
His yes on the dependency is that line. Version and scope below are this seat's reading of it, not his.

## What it is (looked up 00:4x, motion.dev docs and the repo README)
- `motion` 15.0.2 (changelog top item, 2026-12-08), MIT. Motion+ (FX, Motion UI, its Three.js/vgpu integration layer, paid MCP tools) is a separate paid licence: none of it is vendored.
- No bundler: the docs give `https://cdn.jsdelivr.net/npm/motion@<ver>/+esm` (ES module) and `dist/motion.js` (a global, `Motion`). The real dist file names are not in the docs: read them from the npm tarball (npm pack into scratch), never guess.
- Sizes: `animate` mini 3.2 kB (WAAPI only), hybrid 22 kB (independent transforms, CSS variables, SVG paths, sequences, colours, JS objects, so three.js values: `animate(cube.rotation, {...})`). `scroll` 3.8 kB, `inView` 0.5 kB, `spring` for mini.
- Reduced motion: only React's MotionConfig has it. In vanilla code we check it ourselves.
- For the AI side: `npx motion-ai` installs the free `/motion` skill and the free hosted MCP docs server `https://mcp.motion.dev` (no account) for Claude Code. Dev time only.

## The two UIs today (checked)
- The hub (t180-track-builder `app/`, 402 js/css/html files): ES modules, no package.json deps, three vendored at `app/vendor/three/` with LICENSE, README, PATCHES.md. Motion is hand-written in `app/home/intro/intro.js`, `page.js`, `world/loop.js`, `world/turn.js`, `world/themes/reflection.js`, `world/world.js`. The FX gate is `controller.js:48` / `:464` (`fxOn: !reducedMotion && state.fx`) and `home.css:129`, `:156`.
- Consonance (`consonance/ui/`): classic `<script>` tags, xterm vendored at `ui/vendor/`, `intro.js`, `app.js`, `term.js`, `stick.js`, `app.css`. 9 lines of keyframes/transitions/`.animate(` across css and js.

## Must do (each a test)
1. Vendored, pinned, licensed: `app/vendor/motion/` (hub, the ES build) and `consonance/ui/vendor/` (the global build), each with LICENSE and a README naming 15.0.2 and the file's sha256. A test reads the version and fails on a Motion+ file.
2. One motion module per app wraps `animate`. It honours reduced motion: the hub's `fxOn` and `prefers-reduced-motion` in Consonance. Test: with reduce on, every call lands on the final state at once.
3. The hand-written JS motion moves onto it: the hub's intro, page turns, the tab wipe and streak, start lights, light sweep, tach needle (roadmap piece 11), the camera turn. Consonance's intro, pane open/close, board rows. A simple CSS hover can stay CSS. Each moved piece names what it replaced.
4. Building rule: new UI motion goes through the module. One line in the builder core or BUILDING.md and one in the hub's brief, so the panes build that way from now on.
5. Agents: `/motion` skill and the docs MCP for the builder seats, so they write against the real API. It is a machine change on L and goes in the handoff under "D must apply".

## Falsifiers
- The Showroom frame time rises past D724's figures (ogU p95 2.6 ms, librarian/2026-12-15.md:15) by more than the moved motion costs. Measure before and after; don't assume.
- Reduced motion or the hub's FX switch stops turning motion off.
- A Motion+ file or licence turns up in either vendor folder.
- The panes start pulling it from a CDN at runtime (the hub works offline).

## Prior art and open
- Roadmap pieces 10 (intro) and 11 (racing FX): plan_t180_hub_roadmap_2026-12-09.md.
- Unweighed: hybrid (22 kB) for the hub, needed for three.js values and sequences; mini may be enough for Consonance. Decide from the tarball and one measure.
- Open, his: whether "all UI" includes Consonance's own screens. This map reads it as yes.
