# CSP as its makers know it, part 3: drawing, light, pictures and sound from our own Lua
Read 2026-12-28 against the installed patch 0.3.1. READ = seen at the place named. OWN = my reasoning. **Nothing here was run in the game**; every code block is a draft.
Short names: `LIB` = `extension/internal/lua-sdk/ac_track_script/lib.lua`; `APP` = `.../ac_apps/lib.lua`; `WX` = `extension/weather/base`; `TPL` = https://github.com/ac-custom-shaders-patch/acc-lua-internal/tree/main/shader-templates (commit 2031bd2, 2026-08-17; copy in `C:/consonance-scratch/lib-csp-1228/drawing/acc-lua-internal`); `LOG` = https://c1xtz.github.io/csp-logs/<version>.md; `DOC` = https://docs.acstuff.club.
The installed templates are packed inside `dwrite.dll`, so TPL may differ a little from what 0.3.1 runs.

## What this lets us do that we did not know
1. **The maker's shader templates are public** (TPL). We can see every field and value a script shader gets, instead of guessing. READ.
2. **Our land formulas can cross into the game, by two doors.** (a) Compute them into a canvas and hand it to the land's own material as its texture: the game still lights it. (b) Draw the land mesh again with a multiply blend, so our formula tints ground the game has already lit. The pieces are READ, the two uses are OWN.
3. **A shader of ours can ask "is this point in the sun's shadow?"**: `getApproximateSceneShadow(position)`, new in 0.3.0. READ `LOG 0-3-0` line 1360; used at `WX/shaders/volumetric_fog.fx:52`.
4. **Bending the picture has a documented place**: `ac.onPostProcessing` gives a weather style or a filter the whole HDR picture and its depth, and takes a changed one back. READ `ac_wfx_impl/lib.lua:18001`. A track script does not have that call, but has a likely route of its own (section 2).
5. **The patch already has a bending glass**: `Material_Glass` with `Refraction`. READ `extension/config/tracks/common/materials_glass.ini:36`. A lens with no script at all.
6. **A script can drive the track's own lamps** through a named condition: `ac.setTrackCondition`. READ `LIB:14169`.
7. **Video in the world can carry placed 3D sound** since 0.3.0. READ `LOG 0-3-0` line 1266, `LIB:15592`.
8. **Script shaders are pixel shaders only.** No vertex step of ours, no per-copy data. READ in all the TPL files. Compute shaders and GPU buffers come in 0.3.2-preview67, not in our 0.3.1. READ `LOG 0-3-2p67` lines 188-189.

## 1. Our own shaders
**What a mesh shader is given** (READ `TPL/mesh.fx`, `include_scene.fx`, `include_pin_methods*.fx`, `include_textures.fx`):

| Thing | Name |
|---|---|
| Pixel | `pin.PosH`, `pin.Tex` (the mesh's UV), `pin.ScreenPos` (0..1) |
| Place | `pin.PosC` (metres from the camera), `pin.GetPosW()` (world), `pin.PosL` (mesh's own) |
| Normal | `pin.NormalW`; mesh only, the quad has none; no tangent |
| Depth of the scene | `pin.GetDepth()`, `linearizeDepth()` |
| Fog | `pin.Fog`, `pin.ApplyFog(c, mult, perPixel)`, `pin.GetFogColor()`, `pin.GetFogAlphaMultiplier(1)` |
| Sun and sky | `gLightDirection` (points away from the sun, READ from its use in `GetFogColor`), `gLightColor`, `gAmbientColor`, `gSpecularColor` |
| Shadow | `pin.GetCloudShadow()`; `getApproximateSceneShadow(pos, false)` (not in the public template, but in the changelog and the installed weather) |
| Reflection | `txReflectionCubemap`, "only available in main pass" |
| Earlier picture | `txPreviousFrame`, "only available in main pass" |
| Brightness | `gWhiteRefPoint` (what white is now), `USE_LINEAR_COLOR_SPACE` |

- `fullscreenPass` adds `gTexToCamera`, `gCameraToTex`, `gPreviousCameraToTex`. READ `TPL/fullscreen.fx:13-17`.
- **Lamps and headlights: none are passed in.** READ by absence. A shader that replaces the ground is dark under headlights unless we work each lamp out ourselves (OWN).
- Up to 32 textures, any numbers, `defines`, shaders from files with `#include`. READ `LIB:14953-15030`, `LOG 0-1-78` lines 181-187. A failed compile stops the whole script; adding a value or texture later compiles again. READ same place.
- `render.mesh` takes no blend mode; call `render.setBlendMode` / `setDepthMode` / `setCullMode` first. READ `LIB:14990`.

**Moments** (READ `LIB:12317`): `main.root.opaque`, `main.track.opaque`, `main.track.transparent`, `main.root.transparent`, `main.smoke`, `mirror.track.opaque`, `mirror.root.transparent`, `shadow.root`, `main.hud.vr`. There is **none for the reflection cubemap**, so script drawing will be missing from car reflections (OWN). The order between them is not written down.

**Can we paint the land? Three doors, best first.**

**A. Formula into a canvas, canvas into the land's own material.** Shadows, headlights, rain, reflections and mirrors keep working, because the game's own shader still draws the ground (OWN, high confidence). `setMaterialTexture` accepts a canvas: READ `LIB:15187` (what counts as an image) and `LIB` at `ui.ExtraCanvas` ("apply as material textures to scene geometry").
```lua
local land = ac.findMeshes('LAND_12_07'):ensureUniqueMaterials()   -- one tile
local tex = ui.ExtraCanvas(vec2(2048, 2048), 12, render.TextureFormat.R8G8B8A8.UNorm)
local ok = tex:updateWithShader({ async = false, cacheKey = 1, textures = {},
  values = { gMin = vec2(3000, -1000), gSize = vec2(1000, 1000) },
  shader = [[ float4 main(PS_IN pin) {
    float2 w = gMin + pin.Tex * gSize;                 // world x,z if the tile's UV runs 0..1
    float k = saturate(0.5 + 0.5 * sin(w.x * 0.05) * sin(w.y * 0.037));
    return float4(lerp(float3(.62,.44,.28), float3(.74,.58,.40), k), 1); } ]] })
if ok then land:setMaterialTexture('txDiffuse', tex) end
```
Same way for `txNormal` (ripples that take the real sun) or a layer mask. **Limit:** a 1 km tile at 2048 is about 0.5 m a dot: right for mixed grounds, far too coarse for ripples. Ripples want a small repeating normal texture, computed once. Memory: 2048² × 4 bytes with smaller copies is about 21 MB before compression, so 144 such tiles is about 3 GB: fill only the near ones, or bake them to DDS ahead (OWN sums). Whether the smaller copies fill by themselves I did not check.

**B. Draw the land again, multiplying.** The mesh drawn at `'original'` over the lit ground; the shader returns a *ratio*, 1 = no change. The docs describe the multiply blend as "colorizing stuff behind it" (READ `DOC/configs/shader-replacements`, masking pass). Light, shadow, lamps and rain under it survive (OWN), at full screen sharpness, any formula.
```lua
local land = ac.findMeshes('LAND_?')
local p = { mesh = land, transform = 'original', async = true, cacheKey = 1, textures = {}, values = { gWet = 0 },
  shader = [[ float4 main(PS_IN pin) {
    float3 w = pin.GetPosW(); float far = length(pin.PosC);
    float wave = w.x * 18 + 2.5 * sin(w.z * 1.3);                       // about 35 cm ripples
    float slope = cos(wave) * 0.35 * saturate(1 - fwidth(wave) / 2);    // fades before it shimmers
    float3 n = normalize(pin.NormalW), r = normalize(n + float3(slope, 0, 0));
    float sun = getApproximateSceneShadow(pin.PosC + gCameraShiftedPosition, false);
    float a = saturate(dot(n, -gLightDirection)), b = saturate(dot(r, -gLightDirection));
    float ratio = lerp(1, (b + .3) / (a + .3), sun * (1 - gWet) * saturate(1 - far / 300));
    ratio = lerp(1, ratio, pin.GetFogAlphaMultiplier(1));               // leave the haze alone
    return float4(ratio.xxx, 1); } ]] }
render.on('main.track.opaque', function ()
  p.values.gWet = ac.getSim().rainWetness
  render.setBlendMode(render.BlendMode.BlendMultiply)
  render.setDepthMode(render.DepthMode.ReadOnlyLessEqual)
  render.setCullMode(render.CullMode.Back)
  render.mesh(p)
end)
```
Unknown until tried: whether the ground is already drawn when `main.track.opaque` calls us (else use `main.track.transparent`, where cars are drawn too and only depth protects them); whether the two draws fight at the same depth; whether multiply is plain "picture × ours". The game's lamps get the ripple's sun ratio too, a small lie. If `getApproximateSceneShadow` will not compile in a track script, take `sun` out.
**C. Replace the ground wholly** (opaque `render.mesh`). We would do sun, sky, shadow and fog; headlights and rain are lost. Good for things that light themselves, wrong for land (OWN).

Real bumps, not paint: `Material_DisplacementMap` has tessellation from a height map in the normal's alpha, 40 m by default. READ `materials_track.ini:122-142`. Scripts can also move vertices (`alterVertices`, `LIB:9740`; costly each frame on a dense mesh, READ).

**Cost.** A: nothing per frame once filled. B: one more draw per land mesh, plus our formula on the ground's pixels (OWN). Measure with `render.measure('ripples', fn)`, shown in the Render Stats app. READ `LIB:15032`.

## 2. Bending the picture round an object
**What is known.** `dynamic::screen`, `::hdr`, `::depth` are open to all scripts, need Graphics Adjustments on, and are "not very reliable in general". READ `LIB:15172-15176`. All seven installed filters read `dynamic::screen` *after* the scene; no installed script reads `dynamic::hdr` *while* the scene is drawn. READ by search. Switching away to a canvas mid-scene and back is the maker's own habit: `backupRenderTarget`, draw, `restoreRenderTarget`. READ `WX/src/render_volumetric_fog.lua:66-68`.

**Try first: a track script.** Copy the picture to a canvas, then one full-screen pass that only touches pixels near the hole. Copying first avoids reading the picture we are writing (OWN).
```lua
local size, copy
local v = { gHole = vec3(), gRing = 0.05, gDark = 0.026 }   -- radians, set each frame
local lens = { blendMode = render.BlendMode.Opaque, depthMode = render.DepthMode.Off, async = true, cacheKey = 1,
  textures = { txScene = false }, values = v, shader = [[
float4 main(PS_IN pin) {
  float4 q = mul(float4(pin.Tex, pin.GetDepth(), 1), gTexToCamera); float3 to = q.xyz / q.w;
  float hole = length(gHole); float3 c = gHole / hole, d = normalize(to);
  float t = acos(clamp(dot(c, d), -1, 1));
  if (t > gRing * 6 || length(to) < hole) discard;           // far off, or something stands in front
  if (t < gDark) return float4(0, 0, 0, 1);
  float s = t - gRing * gRing / t;                           // the point-lens rule
  s = lerp(s, t, smoothstep(gRing * 4, gRing * 6, t));       // no seam at the edge
  float3 side = normalize(d - c * dot(c, d));
  float3 from = c * cos(s) + side * sin(s);
  float4 uv = mul(float4(from * hole * 2, 1), gCameraToTex); uv.xyz /= uv.w;
  if (any(uv.xy < 0) || any(uv.xy > 1) || uv.w <= 0) uv.xy = pin.Tex;   // off the screen: leave it
  return float4(txScene.SampleLevel(samLinearClamp, uv.xy, 0).rgb, 1); } ]] }
render.on('main.track.transparent', function ()
  v.gHole:set(HOLE_POS):sub(ac.getSim().cameraPosition)
  local now = render.getRenderTargetSize()
  if not copy or now.x ~= size.x or now.y ~= size.y then
    size = now:clone(); copy = ui.ExtraCanvas(size, 1, render.TextureFormat.R16G16B16A16.Float) end
  render.backupRenderTarget()
  copy:updateWithShader({ textures = { txIn = 'dynamic::hdr' }, blendMode = render.BlendMode.Opaque,
    shader = 'float4 main(PS_IN pin) { return txIn.SampleLevel(samPointClamp, pin.Tex, 0); }' })
  render.restoreRenderTarget()
  lens.textures.txScene = copy
  render.fullscreenPass(lens)
end)
```
- The moment: `main.track.transparent`. The same stage in a weather style is "right after all transparent surfaces of a track, but before transparent car surfaces" (READ `ac_wfx_impl/lib.lua:15640`), so windscreens come after. Our `haze.lua` draws there now; if both are on, their order matters.
- If the copy is black or a frame old, sample `txPreviousFrame` in the lens shader: it needs no canvas, but the lens then sees last frame's lens and lags in fast turns (OWN).
- Always wrong: what lies outside the screen cannot be bent in, and mirrors and reflections show no lens (OWN).
- `uv.w <= 0` as "behind us" is a guess about the matrix's sign; check it first if the ring is empty.
**Fall-back 1, the surest contract:** the same shader in our own weather style through `ac.onPostProcessing`, reading `dynamic::pp::hdr` and `dynamic::pp::depth` and returning an HDR canvas of equal size. READ `ac_wfx_impl/lib.lua:17990-18001`; short working example `WX/src/render_linear.lua`. It works only while that weather is chosen, and it bends windscreens and smoke too. A filter can do the same (`ac_pp_filters/lib.lua:16268`), but the driver must switch it on.

**Fall-back 2, no script:** a sphere or disc mesh with a normal map and the patch's glass. A cheap look, not a true ring (OWN).
```ini
[Material_Glass]
Materials = lens_glass
Refraction = 1    ; and UseNormalMap = 1
```
It uses the colour buffer passed "from opaque stage to following stages, used mainly for refraction", on by default. READ `graphics_adjustments.ini:192-197`.
**Not first:** `ac.GeometryShot` draws the scene a second time from any camera (`LIB:10459-10667`), the only way to see behind us, but at the price of another scene. `ui.ExtraCanvas` alone is storage, not a source.

## 3. Many copies of one model
- **From a script there is no instancing call in 0.3.1.** Searched LIB and TPL. READ by absence.
- `loadKN5` loads once and copies "with sharing of resources such as vertex buffers". READ `LIB:9762-9768`. That saves memory and loading; each copy is still its own draw (OWN, high).
- **True instancing: the trees.** `[TREES]` in the track's config, "heavy use of instancing", "hundreds of thousands". READ `DOC/tracks/trees`. Per copy: place, angle, size, width, colour. One mesh per level of detail; it has the trees' shading and wind.
- `ac.overrideTrackTrees(list, text)` swaps the list live, "each frame if amount of data is small", but only for scripts with file access. READ `APP:15594-15606`; it is absent from LIB. So: an app yes, a track script no.
- **One merged mesh** built by script: `createMesh`, at most 65,535 vertices each (indices are 16-bit, READ `LIB:9560`). Good for clumps of pebbles: one draw for hundreds. `createMeshAsync` avoids the stop.
- `createBoundingSphereNode` under `carsRoot:yes` lets a whole group be skipped when out of view. READ `LIB:9752-9760`.
## 4. Moving things and light
- **Nodes:** `setPosition`, `setRotation`, `setOrientation` (`LIB:9875-9902`); meshes cannot move, their parent node can (READ `LIB:10422`). **Animations and skinned figures:** `setAnimation('walk.ksanim', 0..1)`, and `blendAnimation` to mix. READ `LIB:9798-9814`. **Bending:** `applyBendingShader`, up to 8 points. READ `LIB:10131`.
- **Rigid bodies:** `physics.RigidBody(collider, kg)`, then `node:setTransformationFrom(body)` each frame. READ `LIB:11050-11084`. Tracks must first allow extended physics (`DOC/tracks/physics/enabling-extended-physics`).
- **Dust, sparks, flame:** `ac.Particles.Smoke / Sparks / Flame`, `:emit(pos, velocity, amount)`; `Detractor` pushes smoke, eight at most. READ `LIB:16236-16323`.
```lua
local dust = ac.Particles.Smoke({ color = rgbm(.72,.58,.42,.35), size = 1.5, life = 6, growK = 2, thickness = .4 })
function script.update(dt) dust:emit(vec3(10, 1, 20), ac.getWindVelocity(), 0.3) end
```
- **Lamps by script:** `ac.LightSource(ac.LightType.Regular)`: colour, range, spot, shadows, `volumetricLight`, `linkTo(node)`. READ `LIB:14780-14833`. Cheaper with `affectsCars=false`, `showInReflections=false`, `specularMultiplier=0` (READ there).
- **The track's own lamps:** put a script-fed input in the config, then drive it. The function is READ; it can also override the game's own `AMBIENT` input (READ `LOG 0-1-76` line 308), so `INPUT` most likely takes our key by its bare name (OWN): try it on one lamp.
```ini
[CONDITION_...]
NAME = NEON_A
INPUT = OUR_NEON
LUT = (|0=0|1=1|)
[LIGHT_...]
CONDITION = NEON_A
```
In the script: `ac.setTrackCondition('OUR_NEON', math.random() > 0.08 and 1 or 0.2)`.
- **Flicker without script:** `FLASHING_FREQUENCY`, `FLASHING_NOISE_AMPLITUDE`, `SIMULATE_HEATING`. READ `DOC/tracks/conditions`. **Glow live:** `mesh:setMaterialProperty('ksEmissive', rgb(...))`, as the maker's traffic tool does (`csp-traffic-tool/src/simulation/SmoothEmissive.lua:13`).
- **Wind:** `ac.getWindVelocity()` reads it. READ `LIB:3518`. Trees and grass wave by themselves.
## 5. Screens
```lua
local film = ui.MediaPlayer('film.mp4', { use3D = true, reverbResponse = true, minDistance = 15, maxDistance = 400 })
film:useAsTexture():setMuted(false):setUpdatePeriod(1/24)
ac.findMeshes('DRIVE_IN'):setMaterialTexture('txDiffuse', film):setMaterialTexture('txEmissive', film)
film:audio():setPosition(vec3(100, 8, 50))
```
- READ: a player may be a mesh's texture; default refresh is 20 a second; `useAsTexture` mutes, loops, makes small copies and pauses with the game; codecs are those Windows has. `LIB:15560-15786`. Whether the screen's shader has a `txEmissive` slot depends on its material.
- Cost: decoding uses the video hardware plus "a separate DirectX device" (READ). One film is fine, a street of them is not (OWN). For short loops, GIF/WEBP textures "could be a faster alternative". READ `LOG 0-3-0` line 1268.
- Signs and boards: `setMaterialTexture('txDiffuse', { textureSize=…, callback=… })`; limit the refresh and skip when far. READ `LIB:9608-9627`. LED look: `Material_DigitalScreen`.
## 6. Sound
```lua
local s = ac.AudioEvent.fromFile({ filename = 'bar.ogg', use3D = true, loop = true, useOcclusion = true,
  minDistance = 4, maxDistance = 120, insideConeAngle = 90, outsideConeAngle = 200, outsideVolume = 0.3,
  dsp = { ac.AudioDSP.LowPassSimple } }, true)               -- true = answers to tunnel reverb
s:setPosition(vec3(40, 2, -10), vec3(0, 0, 1)); s.cameraInteriorMultiplier = 0.6
s.inAutoLoopMode = true                                      -- starts only when near enough
```
- READ `LIB:14762-14779`, `9289-9343`. `linkTo(node)` moves the sound with a node; `ac.AudioEvent.group` is one fader for many. Files with the same settings are loaded once. An inside-car view defaults to a quarter volume. Default `maxDistance` is 10 km: always set it.
- Reverb: the flag above, or our own `SFXReverb`/`Echo` through `dsp`. Occlusion only "for configured tracks". Many at once: no limit is written; `inAutoLoopMode` keeps far ones silent (OWN).
- Without script: `[EVENT_...]` with a soundbank and conditions. READ `DOC/tracks/audio`.
## 7. Film cameras
`ac.grabCamera` exists for apps, tools, new modes and online scripts, **not for a track script**. READ `APP:18120-18127`; absent from LIB.
```lua
local cam = ac.grabCamera('opening flight')                  -- nil if another script holds it
if cam then
  cam.transform.position:set(p); cam.transform.look:set(dir); cam.transform.up:set(0, 1, 0)
  cam.fov, cam.dofFactor, cam.dofDistance = 35, 1, 60
  cam.ownShare = math.smoothstep(k)                          -- 0 the game's camera, 1 ours; dispose() at the end
end
```
It also holds exposure and the listener's speed for sound. READ `APP:18129-18160`. The maker's rally start is a full example (`extension/lua/new-modes/rally/mode.lua:327-380`). `ac.setExtraTrackLODMultiplier()` is meant for "cameras flying over the track" (READ `LOG 0-2-3`, Gameplay API).

## Not found
- Any public script that samples `dynamic::hdr` in the middle of the scene, or that paints land with `render.mesh`; both uses are ours to try.
- The order of the `render.on` moments against the ground, cars and sky; what `txPreviousFrame` holds exactly.
- Whether `render.mesh` with many meshes skips those out of view, or draws hidden detail levels too.
- A script moment for the reflection cubemap; instancing or a vertex step in 0.3.1; measured costs of any of it.
- `github.com/ac-custom-shaders-patch/acc-shaders`: git answers "not found", and it is not in the organisation's public list. The game's own HLSL is not public there; `sdk-shaders` holds stand-ins for the kn5 editor.
