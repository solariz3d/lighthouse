'use strict';
/* app.js: the small Lua app that makes the tour from inside the game. It runs on the patch's own app kit, lives in a folder of its own and writes only into it (out/):
 * A stop with jump is leapt to: what is seen is photographed from the first moment on, before anything has settled. A stop with a way and seen is photographed on the way, and then again standing at the same places.
 *   started.json   the first picture stood        done.json   the tour is over (or why it is not)        <stop>.jpg   a picture a stop
 * It goes from the pits to the track, then stop by stop: puts the car or takes the camera, waits, reads the time of every frame, takes the picture. Then it closes the game.
 * A stop with a way is not stood at but gone along, at a car's pace, by the camera alone: every second and the worst frames are written down with the place they fell in. A stop with groups switches one
 * after the other out of the world and back, each beside the whole. A stop with bare takes shadows, reflections and the mirror away, one on top of the other: not given back, so it comes last.
 * A stop with acts does things in the game, one after the other, as the one at the wheel would: presses keys, puts the car, sets what is in its tank, waits, reads where the car is and takes pictures.
 * What the kit gives it: lib.lua of ac_apps, installed with the patch. */
const NAME = 't180_visit', READ = 2.5;   // s after a stop, for the memory to be read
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
local READ = ${READ}   -- the camera stays while the memory is read, or the figure would be the next stop's

-- the wall clock to a fraction of a second, so that what is read outside the game can be laid beside it
local ahead = 0
local function sync() local s = os.time(); repeat coroutine.yield() until os.time() ~= s; ahead = os.time() - clock() end
local function wall() return clock() + ahead end

local function save(name, what) io.save(OUT .. name, JSON.stringify(what), true) end
local function note(text) R.notes[#R.notes + 1] = tostring(text); ac.log('visit: ' .. tostring(text)) end
local function try(what, act) local ok, err = pcall(act); if not ok then note(what .. ': ' .. tostring(err)) end; return ok end
local function wait(s) local t = clock(); repeat coroutine.yield() until clock() - t >= s end
local function v3(p) return vec3(p[1], p[2], p[3]) end

local function spread(l)
  local sum = 0; for i = 1, #l do sum = sum + l[i] end; table.sort(l)
  local function at(p) return l[math.max(1, math.ceil(#l * p))] end
  return { frames = #l, mean = sum / #l, p50 = at(0.5), p95 = at(0.95), p99 = at(0.99), worst = l[#l] }
end
local function frames(s)
  local l, t, cs, gs, k = {}, clock(), 0, 0, 0; local last = t
  repeat coroutine.yield(); local n = clock(); l[#l + 1] = (n - last) * 1000; last = n; local c, g; if ac.getPerformanceCPUAndGPUTime then c, g = ac.getPerformanceCPUAndGPUTime() end; if c and g then cs = cs + c; gs = gs + g; k = k + 1 end until n - t >= s
  local r = spread(l); if k > 0 then r.cpu = cs / k; r.gpu = gs / k end; return r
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

-- a picture that is asked for and not waited for: what came of it stands in "one" later
local function shot(name, one)
  one.name = name; one.picture = 'no answer'; one.open = true
  if not try('picture ' .. name, function() ac.makeScreenshot(OUT .. name .. '.jpg', ac.ScreenshotFormat.JPG, function(err) one.picture = err and tostring(err) or 'taken'; one.open = false end) end) then one.picture = 'refused'; one.open = false end
  return one
end
local function answered(one) local t = clock(); while one and one.open and clock() - t < 5 do coroutine.yield() end end

-- a leap of the camera, from where it was: a row of pictures from the first moment on, as fast as the game gives them, after two seconds two a second. What was missing in them is told outside the game,
-- beside the picture the stop itself takes at its end. The first is asked for two frames after the leap, or it could still show the place that was left
local function leap(stop, r, from)
  local e, t0, asked, one = stop.eye, clock(), -1, nil; r.leap = { metres = math.sqrt((e[1] - from[1]) ^ 2 + (e[2] - from[2]) ^ 2 + (e[3] - from[3]) ^ 2), row = {} }
  coroutine.yield(); r.leap.first = (clock() - t0) * 1000; coroutine.yield()
  while clock() - t0 < stop.jump do
    local t = clock() - t0; if not (one and one.open) and t - asked >= (t < 2 and 0.1 or 0.5) then asked = t; one = shot(stop.name .. '-jump-' .. (#r.leap.row + 1), { after = t }); r.leap.row[#r.leap.row + 1] = one end
    coroutine.yield()
  end
  answered(one)
end

-- a way that is photographed: at speed, every stop.seen metres, the camera held for three frames so that the place is known to the metre; then standing at each of the same places. It is not timed, for the pictures cost frames
local function seen(stop, r, all, put)
  local t0, held, k, one = clock(), 0, 1, nil; r.from = wall(); r.seen = { metres = all, speed = stop.speed, step = stop.seen, row = {} }
  while true do
    coroutine.yield(); local m, at = (clock() - t0 - held) * stop.speed, k * stop.seen; if m >= all then break end
    if at < all and m >= at then local h = clock(); k = k + 1; put(at); coroutine.yield()
      if one and one.open then r.seen.row[#r.seen.row + 1] = { at = at, picture = 'the one before it was not done' } else one = shot(stop.name .. '-seen-' .. (k - 1), { at = at }); r.seen.row[#r.seen.row + 1] = one end
      put(at); coroutine.yield(); put(at); coroutine.yield(); held = held + clock() - h
    else put(m) end
  end
  answered(one)
  for i, o in ipairs(r.seen.row) do put(o.at); wait(i == 1 and math.max(TOUR.settle, stop.still or 1.5) or stop.still or 1.5); if o.picture == 'taken' then o.still = o.name:gsub('%-seen%-', '-still-', 1); o.stood = picture({ name = o.still }) end end
  r.to = wall(); r.front = sim.isWindowForeground; r.picture = picture(stop)
end

-- nobody drives: the car is held where it stands, and one that has rolled away all the same ends the visit
local home = nil
local function hold() local ok = physics.allowed() and true or false; R.held = ok; if ok then try('hold the car', function() physics.setGentleStop(0, true) end) end; local p = ac.getCar(0).position; home = vec3(p.x, p.y, p.z) end
local function gone() local p = ac.getCar(0).position; local d = math.sqrt((p.x - home.x) ^ 2 + (p.z - home.z) ^ 2); if d > (R.rolled or 0) then R.rolled = d end; return d > 3 end

-- the camera goes along a way, stop.way, at stop.speed metres a second, looking stop.ahead metres on; dips and bends are followed, never cut
local function going(stop, r)
  local w, at = stop.way, { 0 }; for i = 2, #w do at[i] = at[i - 1] + math.sqrt((w[i][1] - w[i - 1][1]) ^ 2 + (w[i][2] - w[i - 1][2]) ^ 2 + (w[i][3] - w[i - 1][3]) ^ 2) end
  local all, k, j, was = at[#w], 1, 1, 0
  local function place(m, i) while i < #w - 1 and at[i + 1] < m do i = i + 1 end; local f = math.min(1, math.max(0, (m - at[i]) / math.max(1e-6, at[i + 1] - at[i]))); return vec3(w[i][1] + (w[i + 1][1] - w[i][1]) * f, w[i][2] + (w[i + 1][2] - w[i][2]) * f, w[i][3] + (w[i + 1][3] - w[i][3]) * f), i end
  local function put(m) local e, l; if m < was then k, j = 1, 1 end; was = m; e, k = place(m, k); l, j = place(math.min(all, m + stop.ahead), j); local d = l - e; if d:length() > 0.5 then d:normalize(); cam.transform.look = d; cam.transform.up = up(d) end; cam.transform.position = e; return e end
  put(0); wait(stop.first and TOUR.settle or 1.5); if stop.seen then return seen(stop, r, all, put) end
  local t0, last, l, secs, n, sum, worst = clock(), clock(), {}, {}, 0, 0, 0; local worsts, sec = {}, 0; r.from = wall()
  while true do
    coroutine.yield(); local now = clock(); local ms, m = (now - last) * 1000, (now - t0) * stop.speed; last = now
    l[#l + 1] = ms; n = n + 1; sum = sum + ms; worst = math.max(worst, ms); if #worsts < 12 or ms > worsts[#worsts][1] then worsts[#worsts + 1] = { ms, math.min(m, all) }; table.sort(worsts, function(a, b) return a[1] > b[1] end); if #worsts > 12 then worsts[#worsts] = nil end end
    if now - t0 - sec >= 1 then secs[#secs + 1] = { n, sum / n, worst, math.min(m, all) }; sec = sec + 1; n, sum, worst = 0, 0, 0 end
    if m >= all then break end; put(m)
  end
  r.to = wall(); r.time = spread(l); r.way = { metres = all, speed = stop.speed, seconds = secs, worst = worsts }; r.front = sim.isWindowForeground; r.picture = picture(stop)
end

-- what a group costs: the whole, without it, the whole again, and so on. found: how many pieces the name took hold of. how: hide (without it: gone), cubemap (out of the reflections), secondary (out of the mirrors)
local OFF = { hide = function(q, off) q:setVisible(not off) end, cubemap = function(q, off) q:excludeFromCubemap(off) end, secondary = function(q, off) q:excludeFromSecondary(off) end }
local function costs(stop, r)
  r.groups = {}; r.from = wall(); local root = ac.findNodes('trackRoot:yes')
  local function some(names) local l, n = {}, 0; for _, f in ipairs(names) do local q = root:findMeshes(f); if q:size() > 0 then l[#l + 1] = q; n = n + q:size() end end; return l, n end
  local function spell() wait(0.35); local a = wall(); local t = frames(stop.each or 1.6); return { t.p50, t.mean, a, wall() } end
  local whole = spell()
  for _, g in ipairs(stop.groups) do local l, n = some(g.of); local one = { name = g.name, found = n }; r.groups[#r.groups + 1] = one
    if n > 0 then if try('hide ' .. g.name, function() for _, q in ipairs(l) do OFF[g.how or 'hide'](q, true) end end) then one.without = spell() end; try('show ' .. g.name, function() for _, q in ipairs(l) do OFF[g.how or 'hide'](q, false) end end); local back = spell(); one.whole = { whole, back }; whole = back end end
  r.to = wall()
end

-- shadows, then reflections, then the mirror, taken off the whole world one on top of the other
local function bare(stop, r)
  local l = ac.findNodes('trackRoot:yes'):findMeshes('?'); r.pieces = l:size(); r.bare = {}; r.from = wall()
  local function spell(name) wait(0.6); local a = wall(); local t = frames(2.5); r.bare[#r.bare + 1] = { name = name, p50 = t.p50, mean = t.mean, from = a, to = wall() } end
  spell('the whole'); try('shadows', function() l:setShadows(false) end); spell('its shadows off'); try('reflections', function() l:excludeFromCubemap(true) end); spell('and out of the reflections')
  try('mirror', function() l:excludeFromSecondary(true); ac.disableVirtualMirror(true) end); spell('and out of the mirrors'); r.to = wall()
end

-- the steps of a stop with acts. The game takes the way it is given for the car's tail, so a nose is turned about
local function near(at) local p = ac.getCar(0).position; return math.sqrt((p.x - at[1]) ^ 2 + (p.y - at[2]) ^ 2 + (p.z - at[3]) ^ 2) end
-- a drive-by: the car is sent off along its nose and kept at one speed, and a row of pictures is taken, as fast as the game gives them: from the stop's own eye while the car is
-- within so many metres of what it looks at, or, with ride, by a camera that goes along with the car (metres beside it, above it, ahead of its middle), where one picture should show what the next one shows
local function drive(stop, a, log)
  local leave = physics.allowed() and true or false; if not leave then log('pass ' .. a.pass, { leave = false }); return end
  local nx, nz, sent, taken, open, t0, tail = a.nose[1], a.nose[2], 0, 0, false, clock(), 0
  local function spot(q) local p = ac.getCar(0).position; return vec3(p.x + nz * q[1] + nx * q[3], p.y + q[2], p.z - nx * q[1] + nz * q[3]) end
  local function off() local p = ac.getCar(0).position; return (p.x - stop.look[1]) * nx + (p.z - stop.look[3]) * nz end
  try('pass ' .. a.pass, function() physics.setCarPosition(0, v3(a.from), vec3(-nx, 0, -nz)); physics.setGentleStop(0, false) end); wait(0.3)
  if a.ride and not cam then look({ eye = a.from, look = { a.from[1] + nx, a.from[2], a.from[3] + nz } }) end
  t0 = clock()
  while clock() - t0 < 20 do
    local c = ac.getCar(0); if not try('keep the speed', function() physics.setCarVelocity(0, vec3(nx * a.speed, math.min(0, c.velocity.y), nz * a.speed)) end) then break end
    if a.ride and cam then local e, l = spot(a.ride), spot(a.at); local d = l - e; d:normalize(); cam.transform.position = e; cam.transform.look = d; cam.transform.up = up(d); cam.fov = a.fov or 40; cam.dofFactor = 0 end
    if a.ride and clock() - t0 > 1 or not a.ride and off() > -a.within then
      if not a.ride and off() > a.within then break end
      if not open and sent < a.shots then sent = sent + 1; open = true; local name = stop.name .. '-' .. a.pass .. '-' .. sent; local one = log('pass ' .. a.pass .. ' ' .. sent, { name = name, picture = 'no answer', kmh = c.speedKmh, after = clock() - t0 })
        if not a.ride then one.along = off() end; if not try('picture ' .. name, function() ac.makeScreenshot(OUT .. name .. '.jpg', ac.ScreenshotFormat.JPG, function(err) one.picture = err and tostring(err) or 'taken'; taken = taken + 1; open = false end) end) then one.picture = 'refused'; open = false end end
      if sent >= a.shots and not open then break end
    end
    coroutine.yield()
  end
  tail = clock(); while open and clock() - tail < 5 do coroutine.yield() end; if sent == 0 then log('pass ' .. a.pass, { picture = 'THE CAR NEVER CAME BY' }) end
  try('stop the car', function() physics.setCarVelocity(0, vec3()); physics.setGentleStop(0, true) end); wait(0.5); if a.ride and stop.eye then look(stop) end
end

-- the game's own driver takes the car for a while; then the game's replay is held still, moment by moment, and every take is photographed out of it: by a camera that goes along with the car, or by one
-- that stands beside the road (stand: metres beside, above, ahead of where the car is half way through the take). The pictures lie at even steps, so they make a film
local function lap(a, log)
  local one = log('ai ' .. a.ai, { leave = physics.allowed() and true or false, seconds = {} }); if not one.leave then return end; if not ac.hasTrackSpline() then one.why = 'the track has no driving line'; return end
  local c = ac.getCar(0); local was, nose = vec3(c.position.x, c.position.y + 0.1, c.position.z), vec3(-c.look.x, -c.look.y, -c.look.z)   -- back there afterwards: on a bank it would roll
  local p, q = ac.trackProgressToWorldCoordinate(a.from), ac.trackProgressToWorldCoordinate(a.from + 0.002); local d = q - p; d:normalize()
  if cam then cam:dispose(); cam = nil end
  try('to the line', function() physics.setCarPosition(0, vec3(p.x, p.y + 0.4, p.z), vec3(-d.x, -d.y, -d.z)); physics.setGentleStop(0, false) end); wait(0.3)
  try('the driver', function() physics.setCarAutopilot(true); if a.push then physics.setCarVelocity(0, vec3(d.x * a.push, d.y * a.push, d.z * a.push)) end end)
  local t0, told = clock(), -1
  repeat coroutine.yield(); local s = clock() - t0; if s - told >= 1 then told = s; local c = ac.getCar(0); one.seconds[#one.seconds + 1] = { t = s, kmh = c.speedKmh, along = ac.worldCoordinateToTrackProgress(c.position), at = { c.position.x, c.position.y, c.position.z } } end until clock() - t0 >= a.seconds
  local t1 = clock(); try('the replay', function() one.on = ac.tryToToggleReplay(true, a.seconds) end); local w = clock(); repeat coroutine.yield() until sim.isReplayActive or clock() - w > 5
  one.replay = sim.isReplayActive and true or false; one.frames = sim.replayFrames; one.frameMs = sim.replayFrameMs; one.taken = 0
  if one.replay then
    local last = sim.replayFrames - 1
    local function hold(t) local f = math.max(0, math.min(last, last - (t1 - t0 - t) * 1000 / sim.replayFrameMs)); ac.setReplayPosition(math.floor(f), f - math.floor(f)) end
    local function stay(t, n) for _ = 1, n do hold(t); coroutine.yield() end end
    local function beside(o) local c = ac.getCar(0); local e = c.position + c.side * o[1] + c.up * o[2] + c.look * o[3]; return vec3(e.x, e.y, e.z) end
    for k, f in ipairs(a.film) do
      local eye; if f.stand then stay(f.at + f.seconds / 2, 6); eye = beside(f.stand) end
      if not cam then look({ eye = { p.x, p.y + 1, p.z }, look = { q.x, q.y + 1, q.z } }) end; if not cam then break end
      for i = 0, math.floor(f.seconds * a.fps) - 1 do
        local t = f.at + i / a.fps; stay(t, 3); local function aim() local e = eye or beside(f.ride); local l = beside(f.look or { 0, 0.5, 0 }); local v = l - e; v:normalize(); cam.transform.position = e; cam.transform.look = v; cam.transform.up = up(v); cam.fov = f.fov or 45; cam.dofFactor = 0 end
        for _ = 1, 4 do aim(); stay(t, 1) end; aim(); local done, why = false, nil   -- the car is shown a frame after the replay is set: aimed only once, the camera is now and then a step behind
        if not try('film', function() ac.makeScreenshot(string.format('%s%s-%d-%04d.jpg', OUT, a.ai, k, i), ac.ScreenshotFormat.JPG, function(err) done, why = true, err end) end) then break end
        local s = clock(); while not done and clock() - s < 5 do hold(t); coroutine.yield() end; if done and not why then one.taken = one.taken + 1 elseif not one.why then one.why = why and tostring(why) or 'a picture never came' end
      end
    end
    one.film = clock() - w; try('out of the replay', function() ac.tryToToggleReplay(false) end); w = clock(); repeat coroutine.yield() until not sim.isReplayActive or clock() - w > 5
  end
  try('the driver goes', function() physics.setCarAutopilot(false); physics.setCarPosition(0, was, nose); physics.setCarVelocity(0, vec3()); physics.setGentleStop(0, true) end); wait(1)
end

local function acts(stop, r)
  r.acts = {}; local function log(what, one) one = one or {}; one.what = what; r.acts[#r.acts + 1] = one; return one end
  for i, a in ipairs(stop.acts) do
    if a.wait then wait(a.wait)
    elseif a.key then local k = ui.KeyIndex[a.key]; local one = log('key ' .. a.key, { front = sim.isWindowForeground, known = k ~= nil })
      if k then try('key ' .. a.key, function() ac.sendKeyboardButtonEvent(k, true) end); wait(0.12); try('key up ' .. a.key, function() ac.sendKeyboardButtonEvent(k, false) end); wait(0.12) end
    elseif a.put then local one = log('put', { leave = physics.allowed() and true or false }); if one.leave then try('put', function() physics.setCarPosition(0, v3(a.put), vec3(-a.nose[1], 0, -a.nose[2])); physics.setCarVelocity(0, vec3()); physics.setGentleStop(0, true) end) end; wait(0.5)
    elseif a.fuel then local one = log('fuel', { leave = physics.allowed() and true or false }); if one.leave then try('fuel', function() physics.setCarFuel(0, a.fuel) end) end; wait(0.2)
    elseif a.read then local c = ac.getCar(0); local one = log('read ' .. a.read, { at = { c.position.x, c.position.y, c.position.z }, kmh = c.speedKmh, fuel = c.fuel, tank = c.maxFuel }); if a.at then one.off = near(a.at) end
      if a.nose then one.turned = math.deg(math.acos(math.max(-1, math.min(1, (c.look.x * a.nose[1] + c.look.z * a.nose[2]) / math.max(1e-6, math.sqrt(c.look.x ^ 2 + c.look.z ^ 2)))))) end
    -- the patch starts a script again when its file is written; the folder is the visit's own copy of the track
    elseif a.again then local one = log('again ' .. a.again); one.done = try('again ' .. a.again, function() local f = ac.getFolder(ac.FolderID.CurrentTrack) .. '/' .. a.again; local was = io.load(f); if not was then error('it is not there') end; if not io.save(f, was) then error('it cannot be written') end end) and true or false
    elseif a.pass then drive(stop, a, log)
    elseif a.ai then lap(a, log)
    elseif a.picture then log('picture ' .. a.picture, { name = stop.name .. '-' .. a.picture, picture = picture(stop, '-' .. a.picture) }) end
  end
  local p = ac.getCar(0).position; home = vec3(p.x, p.y, p.z)
end

-- settings of the patch, written as its own window writes them: it watches these files and takes them up while the game runs. They stay until another stop sets them; the visit puts the files back
local function worn(stop, r)
  r.set = {}
  for _, s in ipairs(stop.set) do try('set ' .. s.module .. ' ' .. s.key, function()
    local f = ac.getFolder(ac.FolderID.ExtCfgUser) .. '/' .. s.module .. '.ini'; ac.INIConfig.load(f, ac.INIFormat.Default):setAndSave(s.section, s.key, tostring(s.value))
    local now = ac.INIConfig.load(f, ac.INIFormat.Default):get(s.section, s.key, ''); r.set[#r.set + 1] = { what = s.module .. ' ' .. s.section .. ' ' .. s.key, asked = tostring(s.value), now = tostring(now) }
  end) end
  wait(2.5); r.extraFX = ac.isModuleActive(ac.CSPModuleID.ExtraFX) and true or false
end

local function visit(stop)
  local r = { name = stop.name, bareOf = stop.none }; R.stops[#R.stops + 1] = r
  if stop.set then worn(stop, r) end
  if stop.clock then try('hour', function() TOUR.hour = stop.clock; local function off() local d = (stop.clock - sim.timeTotalSeconds / 3600) % 24; return d > 12 and d - 24 or d end; if math.abs(off()) > 0.05 then r.moved = ac.setWeatherTimeOffset(sim.timePostOffset + off() * 3600, true) and true or false end end); wait(4) end
  r.hour = sim.timeTotalSeconds / 3600
  if stop.way then try('look ' .. stop.name, function() look({ eye = stop.way[1], look = stop.way[2], fov = stop.fov }) end); if cam then going(stop, r) else r.picture = 'no camera' end; save('sofar.json', R); wait(READ); return end
  for _, f in ipairs(stop.show or {}) do try('show ' .. f, function() ac.findMeshes(f):setVisible(true) end) end
  for _, f in ipairs(stop.hide or {}) do try('hide ' .. f, function() local m = ac.findMeshes(f); r.hidden = (r.hidden or 0) + m:size(); m:setVisible(false) end) end
  for _, p in ipairs(stop.paint or {}) do try('paint ' .. p.what, function() local m = ac.findMeshes(p.find); r.painted = (r.painted or 0) + m:size(); m:ensureUniqueMaterials():setMaterialTexture('txDiffuse', rgbm(p.rgb[1], p.rgb[2], p.rgb[3], 1)) end) end
  if stop.car then
    r.leave = physics.allowed() and true or false
    if r.leave then try('car to ' .. stop.name, function() physics.setCarPosition(0, v3(stop.car), stop.facing and v3(stop.facing) or vec3(0, 0, 1)); physics.setGentleStop(0, true); home = v3(stop.car) end) end
  end
  -- not given back: what never threw a shadow would throw one after it
  for _, f in ipairs(stop.shadeless or {}) do try('shadeless ' .. f, function() local m = ac.findNodes('trackRoot:yes'):findMeshes(f); r.shadeless = (r.shadeless or 0) + m:size(); m:setShadows(false) end) end
  local from = cam and cam.transform.position or ac.getCar(0).position; from = { from.x, from.y, from.z }
  try('look ' .. stop.name, function() look(stop) end)
  -- one of the game's own cameras, and how wide the driver sees; the next stop with a view says its own, and his settings are put back with the rest
  if stop.view then try('view ' .. stop.name, function() ac.setCurrentCamera(stop.view.camera); if stop.view.fov then ac.setFirstPersonCameraFOV(stop.view.fov) else ac.resetFirstPersonCameraFOV() end end) end
  if stop.jump and cam then leap(stop, r, from) else wait(stop.car and TOUR.settle * 2 or TOUR.settle) end
  if stop.acts then acts(stop, r) end
  r.from = wall(); r.time = frames(TOUR.watch); r.to = wall(); r.front = sim.isWindowForeground; r.fps = sim.fps; r.clip = sim.cameraClipFar
  if stop.groups then costs(stop, r) end; if stop.bare then bare(stop, r) end
  if stop.car and not stop.calm then try('tremble', function() r.tremble = tremble(3) end) end
  r.view = { camera = tonumber(sim.cameraMode), fov = sim.cameraFOV, detail = sim.worldDetailLevel }
  r.picture = picture(stop); if stop.again then wait(stop.again); r.again = picture(stop, '-again') end; save('sofar.json', R); wait(READ)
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
  try('hour', hour); hold(); sync()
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
module.exports = { NAME, READ, MANIFEST, script, lua };
