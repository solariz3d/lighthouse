-- diag23b.lua (pane B, D706): model diagnostics of car23b's wide line (handback p-d706-car23-B section 7.3). It is bench23b.lua's
-- stand-ins and Y3 model, then runs of car23b with one constant or line changed at a time (by exact anchors), on G x 0.67, 1, 1.5.
-- Run as bench23b.js runs bench23b.lua (a copy of bench23b.js beside it). Not a bench: no row passes or fails.
-- bench23b.lua (pane B, D706): car23b's bench (lighthouse handback p-d706-car23-B section 6.2, rows registered at 4f1016c0f before the
-- build). bench23b.js prepends CAR22 (car23b), CAR21 (car23, Y3's red arm), TRACK_ID, HIS (his unchanged steer files), PIN (his steer
-- items, as ac.getScriptSetupValue gives them; never printed), HIS_SHA, then bench22b.lua's stand-ins (up to "build the drivers").
--   Y1  sign and schedule: on TH rows at 100-320 km/h, offsets +-0.5-3 m, heading errors -2, 0, +2 deg and g 0.5-5, with I = 0, the
--       feed-forward column = C-I1's nose target x 2.6 clamp(g, 1, 4) / |G(v)|, and the line part = the registered formula on a miss
--       computed here, both to 1e-9; red: |G| a constant 2.6 must fail. (As first written, Y1 compared the whole column with C-I1's at
--       a 1.5 s lookahead; C-I1's own miss at 1.5 s is no longer the law's, see build23b.js, so the parity is on the feed-forward.)
--   Y2  the bound and the anti-windup: offsets 4-10 m, |line part| = A_LINE / V where it binds and never over it; held at a 10 m miss for
--       3 s, I does not grow while the bound binds its way, and its share |I| V stays within half the bound; red: the hold removed must
--       show I growing;
--   Y3  closed loop on a model plant shaped like P section 28's (below): 18 runs, the slip under 15 deg and the offset under 1.0 m
--       throughout; red first: car23's line law on the nominal plant must spin (past 90 deg) or go 8 m off before row 330;
--   L23b the car loads as car23b on both read paths: the "(car23)" line, none nil, and the "(car23b)" line, no car23 warning.
-- Prints counts, ratios, rows, offsets and angles: no value of his.
local function finish23b() return table.concat(OUT, '\n') .. string.format('\nbench23b: %d passed, %d failed', npass, nfail) end
local function count(s, pat) local n, i = 0, 1; while true do local a, b = s:find(pat, i, true); if not a then return n end; n, i = n + 1, b + 1 end end
local function swap(text, a, b) if count(text, a) ~= 1 then return nil end; return (text:gsub(a:gsub('%p', '%%%0'), (b:gsub('%%', '%%%%')))) end
math.sign = math.sign or function(x) if x > 0 then return 1 elseif x < 0 then return -1 end return 0 end
math.lerp = math.lerp or function(a, b, t) return a + (b - a) * t end   -- CSP's, as bench23.lua stands it in

-- the registered law's numbers (section 6.1), read here independently of the script
local REG = { T_L = 1.5, A = 9.81, KMH = { 50, 115, 200, 285 }, G = { 2.42, 3.93, 5.03, 7.31 }, ICPT_KG = 2.6 }
local function Greg(kmh)
  local k, g = REG.KMH, REG.G
  if kmh <= k[1] then return g[1] end
  for n = 2, #k do if kmh <= k[n] then return g[n - 1] + (g[n] - g[n - 1]) * (kmh - k[n - 1]) / (k[n] - k[n - 1]) end end
  return g[#g]
end

-- a car built from a tree (with its script text possibly changed), loaded with his steer modules and his values (the script path)
local function loadAs(carT, scriptText)
  local CP = { steer = 0, clutch = 1, localVelocity = vec3(), wheels = {} }
  for w = 0, 3 do CP.wheels[w] = { slipAngle = 0, load = 0 } end
  package.loaded['script_acConnection'] = { car_cphys = CP }
  for _, m in ipairs({ 't180_steer', 'script_pid', 'script_threesixtyctrlr', 'script_state' }) do package.loaded[m] = nil; package.preload[m] = nil end
  for _, m in ipairs({ 'script_pid', 'script_threesixtyctrlr', 'script_state' }) do
    local text = HIS[m]
    package.preload[m] = function() return assert(loadstring(text, '@' .. m .. '.lua'))() end
  end
  SETUP = {}
  for k, v in pairs(PIN) do SETUP['CUSTOM_SCRIPT_ITEM_' .. k] = v end
  local t = {}
  for k, v in pairs(carT) do t[k] = v end
  if scriptText then t.script = scriptText end
  local Opp = loadCar(t)
  useFiles(t)
  LOG = {}
  car.localAngularVelocity, car.acceleration, car.gear = vec3(), vec3(0, 1, 0), 3
  Data.clutch = 1
  local o = Opp({})
  step(o)
  local log = {}
  for _, l in ipairs(LOG) do log[#log + 1] = l end
  return o, log
end

-- ---------- L23b: the car loads as car23b ----------
local function hasLines(log)
  local c23, nonil, c23b, warned = false, false, false, false
  for _, l in ipairs(log) do
    if l:match('^T%-180 local AI %(car23%): his steering controller on four wheels') then c23 = true; nonil = l:match('his steer items read, none nil') ~= nil end
    if l:match('^T%-180 local AI %(car23b%): the line law asks a yaw rate') then c23b = true end
    if l:match('^WARN') and l:match('%(car23') then warned = true end
  end
  return c23, nonil, c23b, warned
end
do
  for _, withScript in ipairs({ false, true }) do
    local how = withScript and 'his values from ac.getScriptSetupValue' or 'no script setup values (the setup.ini path)'
    local ok, o, log = pcall(function()
      if withScript then return loadAs(CAR22) end
      local o, log = loadAs(CAR22)   -- then again with no script setup values
      SETUP = {}
      local Opp = loadCar(CAR22); useFiles(CAR22); LOG = {}
      local o2 = Opp({}); step(o2)
      local l2 = {}; for _, l in ipairs(LOG) do l2[#l2 + 1] = l end
      return o2, l2
    end)
    if not ok then check('L23b the car loads as car23b (' .. how .. ')', false, 'error: ' .. tostring(o))
    else
      local c23, nonil, c23b, warned = hasLines(log)
      check('L23b the car loads as car23b (' .. how .. '): the (car23) line, none nil; the (car23b) line; no car23 warning', o.profile ~= nil and c23 and nonil and c23b and not warned,
        string.format('car23 line %s, none nil %s, car23b line %s, car23 warning %s', tostring(c23), tostring(nonil), tostring(c23b), tostring(warned)))
    end
  end
end

-- ---------- placements on the line: row i, offset off (m, along cross(up, look)), heading error psi (rad), speed v (m/s), g ----------
local function setState(o, i, off, psi, v, g)
  local p = o.profile
  local j = i + 1
  local a, b = vec3(p.x[i], p.y[i], p.z[i]), vec3(p.x[j], p.y[j], p.z[j])
  local up = vec3(0, 1, 0)
  local d = b - a
  local look = unit(d - up * d:dot(up))
  local side = cross3(up, look)
  local vel = (look * math.cos(psi) + side * math.sin(psi)) * v
  car.position, car.look, car.up, car.side = a + side * off, unit(vel), up, cross3(up, unit(vel))
  car.velocity, car.speedKmh = vel, v * 3.6
  Data.gForces = vec3(0, g, 0)
  return a, look, up, vel
end

local ROWS = { 300, 1000, 2100, 3500, 5000, 7600 }
local KMHS = { 100, 150, 200, 250, 285, 320 }
local PSIS = { -2, 0, 2 }
local GS = { 0.5, 1.7, 3.2, 5 }

-- ---------- Y3: closed loop on a model plant ----------
-- The body's yaw rate r follows -Gt(v) x 203 with a 0.08 s lag (P 28.1's L); the course rate follows r with lag tauC, never past
-- aMax / V; the slip is the body's heading less the course's; the car moves along its course at V, its height the located row's. A
-- positive rate turns toward cross(up, travel), C-I1's +kappa (inferred AC sign, as section 6.1). 203 is the line law's column,
-- clamped at his column's stop; the drift part is not in the model (both arms alike).
local Steer = nil
local function colStop()
  if not Steer then
    package.loaded['t180_steer'] = nil
    Steer = assert(loadstring(CAR22.mods['t180_steer'], '@t180_steer.lua'))()
  end
  local items = {}
  for k, v in pairs(PIN) do items[k] = v end
  return Steer.new(items).maxSteer / 180
end
local Y3_FROM, Y3_TO, Y3_KMH = 160, 330, 300
local function lineNeed(p, v)
  local best = 0
  for i = Y3_FROM, Y3_TO do
    local a, b, c = vec3(p.x[i - 5], 0, p.z[i - 5]), vec3(p.x[i], 0, p.z[i]), vec3(p.x[i + 5], 0, p.z[i + 5])
    local ab, bc, ca = (b - a):length(), (c - b):length(), (a - c):length()
    local cr = (b - a).x * (c - a).z - (b - a).z * (c - a).x
    local k = 2 * math.abs(cr) / math.max(1e-9, ab * bc * ca)
    if k * v * v > best then best = k * v * v end
  end
  return best
end
local function runY3(o, mult, tauC, startOff, aMax, stop)
  local p = o.profile
  local v = Y3_KMH / 3.6
  local i0 = Y3_FROM
  local a, b = vec3(p.x[i0], p.y[i0], p.z[i0]), vec3(p.x[i0 + 1], p.y[i0 + 1], p.z[i0 + 1])
  local t0 = unit(vec3(b.x - a.x, 0, b.z - a.z))
  local up = vec3(0, 1, 0)
  local psiC = math.atan2(t0.x, t0.z)
  local psiB, r, wc = psiC, 0, 0
  local pos = a + cross3(up, t0) * startOff
  local dir = function(s) return vec3(math.sin(s), 0, math.cos(s)) end
  o.hint, o.yawI, o.yawStepNo, o.landRec, o.yawWas = nil, nil, nil, nil, nil
  o.steerPID:reset(); o.lineSt = nil
  local maxB, maxOff, endRow, why, firstRow = 0, 0, i0, 'reached', nil
  for k = 1, 20000 do
    local look = dir(psiB)
    car.position, car.velocity, car.look, car.up, car.side = pos, dir(psiC) * v, look, up, cross3(up, look)
    car.speedKmh = v * 3.6
    car.localAngularVelocity = vec3(0, r, 0)
    Data.gForces = vec3(0, 1, 0)
    o.stepNo = (o.stepNo or 0) + 1
    local i, f, _, lp, tdir = o:profilePlace()
    local steer, disp = o:profileSteer(i, f, lp, tdir, DT)
    local col = math.max(-stop, math.min(stop, steer))
    r = r + (-(Greg(car.speedKmh) * mult) * col - r) * DT / 0.08
    local lim = aMax / v
    wc = wc + (math.max(-lim, math.min(lim, r)) - wc) * DT / tauC
    psiB, psiC = psiB + r * DT, psiC + wc * DT
    pos = pos + dir(psiC) * (v * DT)
    pos = vec3(pos.x, p.y[i], pos.z)
    local beta = math.deg(math.abs(psiB - psiC))
    if beta > maxB then maxB = beta end
    if math.abs(disp) > maxOff then maxOff = math.abs(disp) end
    endRow = i
    if beta > 90 then why = 'spun'; firstRow = i; break end
    if math.abs(disp) > 8 then why = 'off 8 m'; firstRow = i; break end
    if i >= Y3_TO then break end
  end
  return { maxB = maxB, maxOff = maxOff, row = endRow, why = why, first = firstRow }
end
local function runD(o, mult, tauC, yawLag, aMax, stop, trace)
  local p = o.profile
  local v = Y3_KMH / 3.6
  local i0 = Y3_FROM
  local a, b = vec3(p.x[i0], p.y[i0], p.z[i0]), vec3(p.x[i0 + 1], p.y[i0 + 1], p.z[i0 + 1])
  local t0 = unit(vec3(b.x - a.x, 0, b.z - a.z))
  local up = vec3(0, 1, 0)
  local psiC = math.atan2(t0.x, t0.z)
  local psiB, r, wc = psiC, 0, 0
  local pos = a + cross3(up, t0) * 0.5
  local dir = function(s) return vec3(math.sin(s), 0, math.cos(s)) end
  o.hint, o.yawI, o.yawStepNo, o.landRec, o.yawWas, o.yawE = nil, nil, nil, nil, nil, nil
  o.steerPID:reset(); o.lineSt = nil
  local maxB, maxOff, lastRow = 0, 0, -1
  for k = 1, 20000 do
    local look = dir(psiB)
    car.position, car.velocity, car.look, car.up, car.side = pos, dir(psiC) * v, look, up, cross3(up, look)
    car.speedKmh = v * 3.6
    Data.gForces = vec3(0, 1, 0)
    o.stepNo = (o.stepNo or 0) + 1
    local i, f, _, lp, tdir = o:profilePlace()
    local steer, disp = o:profileSteer(i, f, lp, tdir, DT)
    local col = math.max(-stop, math.min(stop, steer))
    r = r + (-(Greg(car.speedKmh) * mult) * col - r) * DT / yawLag
    local lim = aMax / v
    wc = wc + (math.max(-lim, math.min(lim, r)) - wc) * DT / tauC
    psiB, psiC = psiB + r * DT, psiC + wc * DT
    pos = pos + dir(psiC) * (v * DT)
    pos = vec3(pos.x, p.y[i], pos.z)
    local beta = math.deg(math.abs(psiB - psiC))
    if beta > maxB then maxB = beta end
    if math.abs(disp) > maxOff then maxOff = math.abs(disp) end
    if trace and i % 10 == 0 and i ~= lastRow then lastRow = i; put('       row %d off %+.2f ff %+.4f col %+.4f line %+.4f I %+.6f', i, disp, o.pubFF or 0, col, o.yawLine or 0, o.yawI or 0) end
    if beta > 90 or math.abs(disp) > 8 or i >= Y3_TO then break end
  end
  return maxB, maxOff
end
local stop = colStop()
local o0 = loadAs(CAR22)
local aMax = 2 * lineNeed(o0.profile, Y3_KMH / 3.6)
local function try(name, text, mult, tauC, yawLag, trace)
  local o = text and loadAs(CAR22, text) or o0
  local b, off = runD(o, mult, tauC, yawLag, aMax, stop, trace)
  put('     D %s (G x %.2f, lag %.2f, yaw lag %.3f): slip %.1f deg, offset %.2f m', name, mult, tauC, yawLag, b, off)
end
local S = CAR22.script
local function sw2(pairs_)
  local t = S
  for _, ab in ipairs(pairs_) do t = swap(t, ab[1], ab[2]); if not t then put('     anchor missing: %s', ab[1]); return nil end end
  return t
end
local FF, TL, AL, COL = 'local YAW_T_FF_S = 0.6 ', 'local YAW_T_L_S = 1.5 ', 'local YAW_A_LINE = 9.81 ', '  local col = -ask / G'
put('     (1) as built, traced every 10 rows')
try('as built', nil, 1, 0.26, 0.08, true)
put('     (2) the line part\'s bound at 3 g')
try('A 3 g', sw2({ { AL, 'local YAW_A_LINE = 29.4 ' } }), 1, 0.26, 0.08)
put('     (3) the feed-forward window, s')
for _, ffw in ipairs({ 0.3, 0.6, 0.9, 1.2, 1.5, 2.0 }) do
  local t = sw2({ { FF, 'local YAW_T_FF_S = ' .. ffw .. ' ' } })
  for _, mult in ipairs({ 0.67, 1, 1.5 }) do try('ff ' .. ffw, t, mult, 0.26, 0.08) end
end
put('     (4) the line part\'s lookahead, with the window 1.2 s')
for _, tl in ipairs({ 1.0, 2.0 }) do
  local t = sw2({ { FF, 'local YAW_T_FF_S = 1.2 ' }, { TL, 'local YAW_T_L_S = ' .. tl .. ' ' } })
  for _, mult in ipairs({ 0.67, 1, 1.5 }) do try('ff 1.2, T_L ' .. tl, t, mult, 0.26, 0.08) end
end
put('     (5) an integral on the measured yaw error (ask - body yaw), time s')
for _, ti in ipairs({ 0.15, 0.3, 0.6 }) do
  local t = sw2({ { COL, '  self.yawE = (self.yawE or 0) + (ask - car.localAngularVelocity.y) * (dt or 0); local col = -(ask + self.yawE / ' .. ti .. ') / G' } })
  for _, mult in ipairs({ 0.67, 1, 1.5 }) do try('yaw integral ' .. ti, t, mult, 0.26, 0.08) end
end
return table.concat(OUT, '\n')
