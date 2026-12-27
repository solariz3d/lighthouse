'use strict';
/* app.js: the small Lua app that makes the tour from inside the game. It runs on the patch's own app kit, lives in a folder of its own and writes only into it (out/):
 *   started.json   the first picture stood        done.json   the tour is over (or why it is not)        <stop>.jpg   a picture a stop
 * It goes from the pits to the track, then stop by stop: puts the car or takes the camera, waits, reads the time of every frame, takes the picture. Then it closes the game.
 * What the kit gives it: lib.lua of ac_apps, installed with the patch. */
const NAME = 't180_visit';
const lua = (v) => {
  if (v === null || v === undefined) return 'nil'; if (typeof v === 'number') { if (!Number.isFinite(v)) throw new Error('a stop holds a number that is none'); return String(v); } if (typeof v === 'boolean') return String(v);
  if (typeof v === 'string') return '"' + v.replace(/[\\"]/g, '\\$&').replace(/[\0-\x1f]/g, (c) => '\\' + String(c.charCodeAt(0)).padStart(3, '0')) + '"';
  if (Array.isArray(v)) return '{' + v.map(lua).join(', ') + '}'; return '{' + Object.entries(v).map(([k, w]) => '["' + k.replace(/[^\w-]/g, '_') + '"] = ' + lua(w)).join(', ') + '}';
};
const MANIFEST = `[ABOUT]\nNAME = Visit\nVERSION = 1\nDESCRIPTION = Takes pictures and frame times of one track, then closes the game. Put in for one visit and taken out after it.\n\n[CORE]\nLAZY = NONE\n\n[WINDOW_...]\nID = main\nNAME = Visit\nFUNCTION_MAIN = windowMain\nSIZE = 200, 60\n`;

/** tour: { stops, settle, watch, limit } in seconds, hour of the day. The frame times are read off the clock, not off what the game says of itself */
const script = (tour) => `local TOUR = ${lua(tour)}
local OUT = ac.dirname() .. '/out/'
local sim, clock = ac.getSim(), os.preciseClock
local R = { stops = {}, notes = {} }
local cam, born, over = nil, clock(), false

local function save(name, what) io.save(OUT .. name, JSON.stringify(what), true) end
local function note(text) R.notes[#R.notes + 1] = tostring(text); ac.log('visit: ' .. tostring(text)) end
local function try(what, act) local ok, err = pcall(act); if not ok then note(what .. ': ' .. tostring(err)) end; return ok end
local function wait(s) local t = clock(); repeat coroutine.yield() until clock() - t >= s end
local function v3(p) return vec3(p[1], p[2], p[3]) end

local function frames(s)
  local l, t = {}, clock(); local last = t
  repeat coroutine.yield(); local n = clock(); l[#l + 1] = (n - last) * 1000; last = n until n - t >= s
  local sum = 0; for i = 1, #l do sum = sum + l[i] end; table.sort(l)
  local function at(p) return l[math.max(1, math.ceil(#l * p))] end
  return { frames = #l, mean = sum / #l, p50 = at(0.5), p95 = at(0.95), p99 = at(0.99), worst = l[#l] }
end

-- how much the car trembles where it stands: what is left of its place when even movement is taken off, in mm
local function tremble(s)
  local a, b, n, sum, most, t = nil, nil, 0, 0, 0, clock()
  repeat
    coroutine.yield(); local p = ac.getCar(0).position; local c = { p.x, p.y, p.z }
    if a then local d = 0; for k = 1, 3 do local e = (c[k] - 2 * b[k] + a[k]) * 1000; d = d + e * e end; n = n + 1; sum = sum + d; most = math.max(most, math.sqrt(d)) end
    a, b = b, c
  until clock() - t >= s
  local car = ac.getCar(0); return { rms = math.sqrt(sum / math.max(n, 1)), most = most, frames = n, kmh = car.speedKmh, at = { car.position.x, car.position.y, car.position.z } }
end

-- straight down there is no up left in the sky: the way it leans is the top of the picture
local function up(d) if math.abs(d.y) < 0.995 then return vec3(0, 1, 0) end; local h = vec3(d.x, 0, d.z); if d.x == 0 and d.z == 0 then return vec3(0, 0, -1) end; h:normalize(); return h end

local function look(stop)
  if not stop.eye then if cam then cam:dispose(); cam = nil end; ac.setAppsHidden(true); return end
  if not cam then local err; cam, err = ac.grabCamera('visit'); if not cam then note('no camera: ' .. tostring(err)); return end; cam.ownShare = 1 end
  local e, l = v3(stop.eye), v3(stop.look); local d = l - e; d:normalize()
  cam.transform.position = e; cam.transform.look = d; cam.transform.up = up(d); cam.fov = stop.fov or 60; cam.dofFactor = 0
end

local function picture(stop, more)
  local done, why = false, nil
  if try('picture ' .. stop.name, function() ac.makeScreenshot(OUT .. stop.name .. (more or '') .. '.jpg', ac.ScreenshotFormat.JPG, function(err) done, why = true, err end) end) then
    local t = clock(); repeat coroutine.yield() until done or clock() - t > 10
    if not done then return 'no answer in 10 s' end; return why and tostring(why) or 'taken'
  end
  return 'refused'
end

-- nobody drives: the car is held where it stands, and one that has rolled away all the same ends the visit
local home = nil
local function hold() local ok = physics.allowed() and true or false; R.held = ok; if ok then try('hold the car', function() physics.setGentleStop(0, true) end) end; local p = ac.getCar(0).position; home = vec3(p.x, p.y, p.z) end
local function gone() local p = ac.getCar(0).position; local d = math.sqrt((p.x - home.x) ^ 2 + (p.z - home.z) ^ 2); if d > (R.rolled or 0) then R.rolled = d end; return d > 3 end

local function visit(stop)
  local r = { name = stop.name }; R.stops[#R.stops + 1] = r
  for _, f in ipairs(stop.show or {}) do try('show ' .. f, function() ac.findMeshes(f):setVisible(true) end) end
  for _, f in ipairs(stop.hide or {}) do try('hide ' .. f, function() local m = ac.findMeshes(f); r.hidden = (r.hidden or 0) + m:size(); m:setVisible(false) end) end
  for _, p in ipairs(stop.paint or {}) do try('paint ' .. p.what, function() local m = ac.findMeshes(p.find); r.painted = (r.painted or 0) + m:size(); m:ensureUniqueMaterials():setMaterialTexture('txDiffuse', rgbm(p.rgb[1], p.rgb[2], p.rgb[3], 1)) end) end
  if stop.car then
    r.leave = physics.allowed() and true or false
    if r.leave then try('car to ' .. stop.name, function() physics.setCarPosition(0, v3(stop.car), vec3(0, 0, 1)); physics.setGentleStop(0, true); home = v3(stop.car) end) end
  end
  try('look ' .. stop.name, function() look(stop) end)
  wait(stop.car and TOUR.settle * 2 or TOUR.settle)
  r.time = frames(TOUR.watch); r.front = sim.isWindowForeground; r.fps = sim.fps; r.clip = sim.cameraClipFar
  try('cpu and gpu', function() local c, g = ac.getPerformanceCPUAndGPUTime(); r.cpu, r.gpu = c, g end)
  if stop.car then try('tremble', function() r.tremble = tremble(3) end) end
  r.picture = picture(stop); if stop.again then wait(stop.again); r.again = picture(stop, '-again') end; save('sofar.json', R)
end

local function finish(why)
  if over then return end; over = true; R.why = why; if cam then try('camera', function() cam:dispose() end) end
  save('done.json', R); try('close', function() ac.shutdownAssettoCorsa() end)
end

-- the hour the game really has, and its sun; a game that did not take the hour is moved to it once
local function hour()
  local function off() local d = (TOUR.hour - sim.timeTotalSeconds / 3600) % 24; return d > 12 and d - 24 or d end
  if math.abs(off()) > 0.25 then R.moved = ac.setWeatherTimeOffset(off() * 3600, true) and true or false; wait(3) end
  local l = sim.lightDirection; R.hour = sim.timeTotalSeconds / 3600; R.light = { l.x, l.y, l.z }; R.day = sim.dayOfYear; R.patchWeather = sim.isWeatherFXActive
end

local run = coroutine.create(function()
  repeat coroutine.yield() until sim.frame > 2
  save('started.json', { frame = sim.frame })
  try('sound', function() ac.setAudioVolume('main', 0, -1, false) end)
  local t = clock(); while sim.isInMainMenu and clock() - t < 30 do ac.tryToStart(true); wait(1) end
  if sim.isInMainMenu then note('the game stayed in the pits menu') end
  try('far', function() ac.overrideCameraClipPlanes(nil, TOUR.far) end)
  try('hour', hour); hold()
  for _, stop in ipairs(TOUR.stops) do if clock() - born > TOUR.limit then return 'out of time before ' .. stop.name end; visit(stop); if gone() then return 'the car was not held: it had rolled ' .. math.floor(R.rolled) .. ' m at ' .. stop.name end end
  return 'whole'
end)

function script.update()
  if over then return end
  local ok, said = coroutine.resume(run)
  if not ok then note(debug.traceback(run, tostring(said))); finish('the app failed') elseif coroutine.status(run) == 'dead' then finish(said) end
end
function script.windowMain() ui.text('visit') end
`;
module.exports = { NAME, MANIFEST, script, lua };
