# AI on a multiplayer AC server: the options (research agent, run by the librarian on L, 2026-12-09)

Ask: his 03:14, "some how getting our AI to work for everyone at once on a multiplayer server, and I have no clue how that is going to work" (briefs/t180_home_launcher.md). This is a research agent's report, filed as returned, in two parts: the first pass, and a follow-up on his T-180 server's software. The server's address is not written here.

## Findings
- **Stock Kunos acServer has no AI cars.** Not found in any primary source; the "Kunos has no online AI" claim comes from hosting guides (sec). AssettoServer lists AI traffic as a feature it adds over the default server.
- **AssettoServer's AI is traffic, not racing physics.** `AiState.Update()` (AssettoServer/Server/Ai/AiState.cs):
  - moves the car along `fast_lane.ai` by Catmull-Rom;
  - writes position, rotation and velocity straight in;
  - fakes steering (neutral), gear (2) and rpm (from speed).
  - Config: `EnableAi` in extra_cfg.yml; `AI=fixed|auto` in entry_list.ini; `AiParams` (MaxSpeedKph, CorneringSpeedFactor, …).
  - On a hit, the AI car stops for 1-3 s. Race and qualifying sessions are "experimental" in its own docs.
- **CSP:**
  - A server can push Lua scripts to clients (`[SCRIPT_...]`); modes B/D allow custom car physics.
  - 0.3.0-preview302 added `[TWEAKS] ALT_ONLINE_CARS=<n>`: extra script-driven "remote" cars (`shared/sim/altonline`), seen as replayed positions on other screens.
  - CSP's custom-AI docs: a remote car online "can't be controlled".
  - `physics.setCarAutopilot` is used online in CSP's own mode code.
- **Existing work:** ProfessorTee/AssettoServer-AI-Race (sec; 1 developer, 0 stars, last push 2026-11-09). Racing bots run server-side on a simplified physics model it builds itself; a "real vehicle model" branch is work in progress. Plugin hook: `IExternalAiController`.

## His server (03:17)
- Its /INFO and an empty /api/details fit stock acServer, or a Go wrapper around it. AssettoServer fills /api/details (HttpController.cs). Strong hint, not proven.
- On stock acServer only option (d) needs nothing from the host. (a) and (c) need the host on AssettoServer, which by default also requires players to run CSP 0.1.77+.

## Options, best first
- **(d) One AC copy per AI car, joining as a player, our driver controlling it.** Real AC physics; everyone sees a normal opponent; works on stock acServer. Each AI uses a car slot (his server: 8 cars, 12 clients). Prove first:
  - our driver script loads on a player car online (CSP physics mode on a stock server not checked);
  - the autopilot switch works there;
  - several AC copies can run on one PC (not documented).
- **(a) Port the driver to the server** (as ProfessorTee does): C#, with a car model we write ourselves. AC's tyre physics are lost, so the driver needs re-tuning. Needs AssettoServer.
- **(b) One client hosts AI via `altonline`.** Unproven that one client can run full physics for cars not its own. Whether a normal online session can enable the extra cars is not found.
- **(c) Our line and speeds fed into AssettoServer traffic AI.** Cheapest, but it slides along a line: no physics, no reactions. A visual stand-in only. Needs AssettoServer.

Sources: github.com/compujuckel/AssettoServer (Server/Ai/AiState.cs, AiBehavior.cs, Configuration/Extra/AiParams.cs, EntryCarAi.cs, Network/Http/HttpController.cs) · compujuckel/assettoserver-docs (intro.mdx, thebeginnersguide.md) · cup.acstuff.club/docs/csp/misc/server-extra-options · cup.acstuff.club/docs/csp/other-things/custom-ai · c1xtz.github.io/csp-logs/0-3-0p302 (community mirror) · ac-custom-shaders-patch/acc-lua-internal included-new-modes/p2p-1v1/mode.lua · ac-custom-shaders-patch/acc-lua-examples new_modes/altonline_ghost/script.lua · github.com/ProfessorTee/AssettoServer-AI-Race (sec) · shockbyte.com AC free-roam AI guide (sec).

## His ruling, 2026-12-09 03:22 (L)
"several copies is stupid, forget that forever. Maybe there can be a way to rewrite our model when it comes to that to work on kunos, IDK THO. Either way, we arent worrrying about AI work tonight."
- Option (d), one AC copy per AI car, is struck for good.
- His open lean: rewrite the model so it works on Kunos' stock server. Unexplored. Note that this file found no AI support in stock acServer, so that path starts from zero.
- The AI stays parked tonight.
