-- try.lua: the driver on a road outside the game, in a car that is NOT the one its table was made from. try.js puts JOB, the car's files and the four-wheel car
-- (../real/hands_wheels.lua, hands_ground.lua) before it. Two kinds of car:
--   wheels   four wheels on springs over the track's own mesh, the author's steering, engine, box, turbine, brakes. The sums are lap_trial.lua's; what differs: the
--            driver is this folder's, how a braked wheel holds (JOB.tyre.lock, least) can be set, the state it begins in is given, and in a flight nothing pushes or turns (there the car goes straight on over the line)
--   simple   the car file rolled forward from what the hands and feet really press, with faults the driver is not told of (JOB.fault: nose, late, hold, brake, bumps, turns)
-- The parts of the driver run as they are, each step of 3 ms: the way, the foot, the stick. No air part: phase is ground, runup or air by the road's flights, and a flight
-- is passed over, not flown. JOB.driver 'old' puts the hands and feet of ../real/ in the same car, to measure the new ones by.
-- Lost: the car's middle past the road's true edge, nose over 90 degrees off its way or off the road's, standing, or the driver says so. With JOB.on it is put down again 150 rows on.
local DT, G = 0.003, 9.81
local max, min, abs, floor, sin, cos, rad, deg, sqrt, atan2 = math.max, math.min, math.abs, math.floor, math.sin, math.cos, math.rad, math.deg, math.sqrt, math.atan2
local C, F = JOB.car, JOB.fault
local function text(p) local f = assert(io.open(p, 'rb'), 'no file ' .. p) local t = f:read('*a') f:close() return t end
local function part(name, p) return assert(loadstring(text(p):gsub('\r', ''), '@' .. name))() end

-- the driver's files, and the road for every trial
local read = part('t180_read', JOB.one .. '/t180_read.lua')
local road = read.road(text(JOB.files .. '/t180_one_' .. JOB.id .. '_road.txt'), text(JOB.files .. '/t180_one_' .. JOB.id .. '_road0.txt'))
local Car, togo = part('t180_car1', JOB.carLua), nil
do local head, ps = text(JOB.files .. '/t180_one_' .. JOB.id .. '_togo.txt'), {} for i = 0, tonumber(head:match('\npieces=(%d+)')) - 1 do ps[i + 1] = text(JOB.files .. '/t180_one_' .. JOB.id .. '_togo' .. i .. '.txt') end togo = read.togo(head, ps) end
local mind = Car.new(read.car(text(JOB.mindCar)))        -- what the driver believes of its car
local seed = JOB.seed; local function rnd() seed = (seed * 16807) % 2147483647 return seed / 2147483647 * 2 - 1 end
local function lin(a, p, b, q, c, r) return { x = a.x * p + b.x * q + (c and c.x * r or 0), y = a.y * p + b.y * q + (c and c.y * r or 0), z = a.z * p + b.z * q + (c and c.z * r or 0) } end
local function dot(a, b) return a.x * b.x + a.y * b.y + a.z * b.z end
local function turned(a, b, u) return atan2((a.y * b.z - a.z * b.y) * u.x + (a.z * b.x - a.x * b.z) * u.y + (a.x * b.y - a.y * b.x) * u.z, dot(a, b)) end
local function flownAt(row) row = row % road.n for _, l in ipairs(road.lips) do if l.land > l.lip and row > l.lip and row < l.land or l.land < l.lip and (row > l.lip or row < l.land) then return l end end end
local function runup(row, v) for _, l in ipairs(road.lips) do if (l.lip - row) % road.n < v * 1.8 then return true end end return false end

-- the turbine by the car's own script, for its push, its heat and how far it is open
math.saturateN = function(v) return math.clamp(v, 0, 1) end
math.remap = function(v, a, b, c, d) return c + (v - a) / (b - a) * (d - c) end
math.applyLag = function(v, target, lag, dt) return v + (target - v) * math.clamp((1 - lag) * dt * 60, 0, 1) end
_G.class = function() local c = {}; c.__index = c; return setmetatable(c, { __call = function(k, ...) local o = setmetatable({}, k); if o.initialize then o:initialize(...) end; return o end }) end
vec3 = function(x, y, z) return { x = x or 0, y = y or 0, z = z or 0 } end
DEBUG, Sim = false, { ambientTemperature = 26 }
Data = { speedKmh = 0, localVelocity = { x = 0, y = 0, z = 1 } }
local pushed, boost, calls = { 0, 0 }, 1, 0
ac = { addForce = function(_, _, f) calls = calls % 2 + 1; pushed[calls] = f.z end, overrideTurboBoost = function(_, b) boost = b end, debug = function() end }
for k, v in pairs(MODS) do package.preload[k] = assert(loadstring(v, k)) end
local config, Turbine = require('car_config').turbojet, require('script_turbojet')
local function map(n, a, b, c, d) return math.clamp((n - a) / (b - a), 0, 1) * (d - c) + c end
local function jet(j, v, slide, gas, burner, air)
  local kmh = v * 3.6; Data.speedKmh = kmh; Data.localVelocity.x, Data.localVelocity.z = v * sin(slide), v * cos(slide)
  local base = map(gas * map(abs(slide * map(kmh, 2, 20, 0.1, 1)), rad(config.helperStartAngle), rad(config.helperEndAngle), 0, 1), 0, 1, config.minThrottle, 1)
  base = min(max(base, gas * 0.4), 1)
  if burner then j.targetThrottle = 1; j.targetThrottleAfterburner = j.throttle > 0.9 and 1 or 0 else j.targetThrottleAfterburner = 0; j.targetThrottle = base * (air and 0.5 or 1) end
  calls = 0; j:update(DT); return (pushed[1] + pushed[2]) / JOB.mass
end

local function lutAt(A, p, k) if p <= A[1][1] then return A[1][k] end for i = 2, #A do if p <= A[i][1] then local a, b = A[i - 1], A[i] return a[k] + (b[k] - a[k]) * (p - a[1]) / (b[1] - a[1]) end end return A[#A][k] end
local function torque(rpm) return rpm > C.curve[#C.curve][1] and 0 or lutAt(C.curve, rpm, 2) end
local function ratio(g) return C.gears[g] * C.final end
local function radius(omega) return C.radius + C.grows * omega * 1e-3 end
local function gearFor(v) for g = 1, C.count do if v / (radius(v / C.radius) * math.pi / 30 / ratio(g)) < C.limiter * 0.94 then return g end end return C.count end

-- the engine's box, the same for both cars: a change takes its time, and for a moment after it nothing pushes
local Box = {} Box.__index = Box
function Box:step(o, v) local g = o.gear
  if g and g ~= self.gear and not self.to and g >= 1 then self.to, self.t = min(g, C.count), 0 end
  if self.to then self.t = self.t + DT if self.t >= C.change then self.gear, self.to, self.cut = self.to, nil, 0.05 end elseif self.cut > 0 then self.cut = self.cut - DT end
  local w = v / radius(v / C.radius); local want = w * (1 + (self.slip or 0)) * 30 / math.pi * ratio(self.to or self.gear)
  self.rpm = min(C.limiter, self.rpm + (want - self.rpm) * min(1, DT / 0.02)); if self.gear == 1 and self.rpm < 3000 then self.rpm = 3000 end
  return not self.to and self.cut <= 0 end
local function box(v) return setmetatable({ gear = gearFor(v), cut = 0, rpm = 5000 }, Box) end

-- a car: { row, d, v, psi, nose, yaw, press, load (all that lies on the wheels, m/s2), loads[0..3] N, ground, flown, push (m/s2 to the left, gravity not in it), pos, fwd, vel, up, side, box, jet, why }
local Plant = {}
local function shared(c, v) c.box, c.jet, c.o = box(v), Turbine({ id = 'single' }), { stick = 0, gas = 1, brake = 0, clutch = 1, gear = nil, burner = false }; c.o.gear = c.box.gear; for _ = 1, 1000 do jet(c.jet, v, 0, 0.7, false, false) end return c end

function Plant.simple(x)
  local own, late = Car.new(read.car(text(JOB.plantCar))), nil; local L = own.c
  local c = shared({ row = x[1], d = x[2], v = x[3], psi = x[4], nose = x[5], yaw = 0, loads = { [0] = 0, 0, 0, 0 }, push = 0, ground = 4 }, x[3])
  local rate, na, nb, kick, k, sticks, N, burnt = 0, 0, 0, 0, 0, {}, max(1, floor((L.dead + F.late) / DT + 0.5)), 0
  local function mixed(nose, P, v, o, pulls) local b, g = o.brake, pulls and o.gas or 0; local j = burnt * (1 - b); local w = { [0] = b, (1 - b) * (1 - g) * (1 - burnt), (1 - b) * g * (1 - burnt), j }
    local s = { 0, 0, 0, 0, 0 } for f = 0, 3 do if w[f] > 1e-4 then local h = { own:hold(nose, P, v, f) } if f == 0 then local _, off = own:hold(nose, P, v, 1) h[2] = off + (h[2] - off) * F.brake end for q = 1, 5 do s[q] = s[q] + w[f] * h[q] end end end return s end
  function c:place() local T, U, S = road:frame(self.row); local k0, j, w = road:between(self.row); local a, b = road.p[k0], road.p[j]; local _, _, _, _, _, _, _, high = road:at(self.row, self.d)
    local function m(i) return a[i] * (1 - w) + b[i] * w + S[({ 'x', 'y', 'z' })[i]] * self.d + U[({ 'x', 'y', 'z' })[i]] * high end
    self.pos = { x = m(1), y = m(2), z = m(3) }; self.up, self.side = U, S; self.vel = lin(T, self.v * cos(self.psi), S, self.v * sin(self.psi)); self.fwd = lin(T, cos(self.psi + self.nose), S, sin(self.psi + self.nose)) end
  function c:step(o)
    local v = max(3, self.v); local bend, press, side, down, along, go, wide, _, twist, bowl = road:at(self.row, self.d); do local a, b = sin(self.psi), cos(self.psi) press = press * b * b + 2 * a * b * twist + a * a * bowl end local fly = flownAt(self.row); self.flown = fly ~= nil
    na = na + (rnd() * 3 - na) * DT / 0.3; nb = nb + (rnd() * 3 - nb) * DT / 0.05
    jet(self.jet, v, self.nose, o.gas, o.burner, self.flown); burnt = self.jet.throttleAfterburner or 0
    local pulls = self.box:step(o, v); sticks[k % 400] = o.stick; local asked = sticks[(k - N) % 400] or 0; k = k + 1
    if fly then rate, self.push, self.load, self.press, self.ground = rate * (1 - DT), 0, 0, 0, 0; self.row = self.row + v * cos(self.psi) * DT; self.d = self.d + v * sin(self.psi) * DT; self.yaw = 0 for i = 0, 3 do self.loads[i] = 0 end return end
    local P = press * v * v + down; P = P * (P > 0 and max(0, 1 + F.bumps * nb * 2) or 1); if F.hop > 0 then local w0 = 2 * math.pi / 0.34; if not self.zc then self.zc, self.zv = P / (w0 * w0), 0 end local Fs = max(0, w0 * w0 * self.zc + 2 * (F.hop / 100) * w0 * self.zv); self.zv = self.zv + (P - Fs) * DT; self.zc = math.max(-0.3, self.zc + self.zv * DT); P = Fs end; local W = max(0, P + L.down * v + L.more * v * v); local s = self.nose < 0 and -1 or 1
    local h = mixed(self.nose, P, v, o, pulls); local out, home, keep = h[3], h[4], h[5]; local so = -asked * s   -- the stick as the car file has it, + outward
    local want = so >= keep and out * (so - keep) / max(1e-6, 1 - keep) or home * (keep - so) / max(1e-6, 1 + keep); want = math.clamp(want, min(home, out), max(home, out)); if L.swing then want = math.clamp(want, -L.swing, L.swing) end want = want * s * F.nose
    rate = rate + (want - rate) * min(1, DT / (W < L.under and L.light or L.lag)); kick = kick + (F.bumps * nb * 20 - kick / 0.1) * DT
    if F.turns > 0 and o.gas < 0.5 and abs(self.nose) > rad(8) then kick = kick + s * rad(F.turns) * DT / 0.1 end                      -- a foot that lifts or brakes turns the nose in
    self.push = s * h[1] * F.hold + (W > 1 and F.bumps * na * 60 or 0); local turn = (self.push + side) / v
    local r2 = W > 0 and rate + kick or rate; self.nose = self.nose + r2 * DT; self.yaw = r2 + turn; self.psi = self.psi + (turn - bend * v * cos(self.psi)) * DT
    self.d = self.d + v * sin(self.psi) / wide * DT; self.row = self.row + v * cos(self.psi) / go * DT; self.v = max(1, v + (h[2] + along) * DT)
    self.press, self.load, self.ground = P, W, W > 1 and 4 or 0; for i = 0, 3 do self.loads[i] = W / 4 * JOB.mass end end
  c:place(); c.press, c.load = 0, 0; return c end

function Plant.wheels(x)
  local R = LINER; local c = shared({ row = x[1], d = x[2], v = x[3], psi = x[4], nose = x[5], push = 0, ground = 4, loads = { [0] = 0, 0, 0, 0 } }, x[3])
  local at, slide, head, v = x[1] % road.n + 1, x[5], x[4], x[3]; local k = R.w(floor(at + 0.5)); local nose = v * R.bend[k]; local W = Wheeled(JOB.tyre, JOB.limit); local _, side0 = Apart(R, at); local off = x[2] + side0
  local B, across, na, nb = Body(R, at, off, v), 0, 0, 0
  local hold = function(p) return lutAt(GRIP, p, 2) end
  function c:place() local k = R.w(floor(at + 0.5)); local u, T, e = R.u[k], R.t[k], R.e[k]; local f = at - floor(at + 0.5); local over, side, tip = Apart(R, at); local true_ = off - side; local z = B.z - over
    self.pos = { x = R.x[k] + T.x * f + e.x * true_ + u.x * z, y = R.y[k] + T.y * f + e.y * true_ + u.y * z, z = R.z[k] + T.z * f + e.z * true_ + u.z * z }
    self.lean = B.lean - tip; local cl, sl = cos(self.lean), sin(self.lean); self.shake = JOB.rough * rnd() * 0.02
    self.vel = lin(T, v * cos(head), e, v * sin(head) + self.shake, u, B.vz); self.fwd = lin(T, cos(head + slide), e, sin(head + slide)); self.up, self.side = lin(u, cl, e, sl), lin(e, cl, u, -sl)
    self.row, self.d, self.v, self.psi, self.nose, self.yaw = (at - 1) % road.n, true_, v, head, slide, nose * cl - B.q * sl + JOB.rough * rnd() * 0.1 end
  function c:step(o)
    local k = R.w(floor(at + 0.5)); local u, T, e = R.u[k], R.t[k], R.e[k]; local flown = flownAt(at - 1) ~= nil; self.flown = flown
    B:step(DT, at, off, head + slide, v, v * sin(head), across, head); W.load, W.down = B.load, 0.17 * v + 0.0009 * v * v
    local cl, sl, ground = cos(self.lean), sin(self.lean), 0; for i = 0, 3 do self.loads[i] = flown and 0 or B.load[i] * JOB.mass / 4; if self.loads[i] > 0 then ground = ground + 1 end end
    local pulls = self.box:step(o, v); local gear, rpm = self.box.gear, self.box.rpm; local coupled = pulls and not flown; local thrust = jet(self.jet, v, slide, o.gas, o.burner, flown or ground == 0)
    local rad_ = radius(v / C.radius); local pull = coupled and ((rpm >= C.limiter - 1 and 0 or torque(rpm) * (1 + boost) * o.gas) - C.coast * rpm * (1 - o.gas)) * ratio(gear) / rad_ / JOB.mass or 0
    local D, along, spare, short = {}, {}, 0, 0
    for i = 0, 3 do D[i] = flown and 0 or (JOB.tyre.along or JOB.tyre.hold) * B.load[i] * hold(B.load[i]) / 4; local a = pull * (i < 2 and C.front or 1 - C.front) / 2
      if a > D[i] then short = short + (a - D[i]); a = D[i] else spare = spare + D[i] - a end; along[i] = a end
    if short > 0 and spare > 0 then local give = min(1, short * C.lock / spare); for i = 0, 3 do along[i] = along[i] + (D[i] - along[i]) * give end end
    local keep, eng, brk, over_, turn2, sum = {}, 0, 0, 0, 0, 0
    for i = 0, 3 do local a, d = -rad(W.is[i]), D[i]; local e_, b = along[i], o.brake * C.brakes * (i < 2 and C.brakeFront or 1 - C.brakeFront) / rad_ / JOB.mass; if flown then b = 0 end
      local F_ = e_ - b; keep[i] = 1; if d <= 0 then F_, e_, b = 0, 0, 0 elseif F_ < -d then F_ = -(JOB.tyre.lock or 0.7) * d; b = e_ - F_; keep[i] = JOB.tyre.least or 0.2 else keep[i] = max(JOB.tyre.least or 0.2, sqrt(max(0, 1 - (F_ / d) ^ 2))) end
      local c_, s_ = cos(a + slide), sin(a + slide); eng, brk, over_ = eng + e_ * c_, brk - b * c_, over_ + F_ * s_; sum = sum + (d > 0 and F_ / d or 0) / 4
      turn2 = turn2 + JOB.tyre.arm * (F_ * sin(a) * (i < 2 and 1.715 or -1.715) - F_ * cos(a) * (i % 2 == 0 and 0.9 or -0.9)) / 1.39 end
    W.keep = keep; self.box.slip = max(-0.2, min(0.2, sum * JOB.tyre.peak / 1.5))
    local press = B.press; local pull_ = -G * (e.y * cos(head) - T.y * sin(head)); local push, turn, scrub = W:step(DT, o.stick, 1, slide, nose, press, max(v, 3), u.y); local free = flown or ground == 0
    if flown then push, turn, turn2, over_, scrub = 0, 0, 0, 0, 0 end                                                                    -- and no gravity across: the flight is the line's
    push = push + over_ + (flown and 0 or thrust * sin(slide)); local loads = flown and 0 or (B.load[0] + B.load[1] + B.load[2] + B.load[3]) / 4
    local roll, wings = -loads * (C.roll0 + C.roll1 * v * v) * 1e-3, -C.wings * v * v; local hill = -G * (T.y * cos(head) + e.y * sin(head))
    v = max(1, v + DT * (eng + brk + thrust * cos(slide) + scrub + roll + wings + hill) / (coupled and 1 + (C.wheels + C.engine * ratio(gear) ^ 2) / (rad_ * rad_ * JOB.mass) or 1))
    na = na + (rnd() * 3 - na) * DT / 0.3; nb = nb + (rnd() * 3 - nb) * DT / 0.05; local rough = free and 0 or JOB.rough
    across = push; push = push * cl + (free and 0 or press) * sl; self.push = push
    local path = flown and R.bend[k] * B.along or (push + pull_ + B.side + rough * na * 60) / max(v, 3)
    if flown then nose = nose - nose * DT + path * DT else nose = nose + DT * (turn + turn2 + B.turn + rough * nb * 20) end; slide = slide + DT * (flown and 0 or nose - path)
    local go_ = B.along; local turns = flown and 0 or go_ * B.twist; head = head + DT * (path - go_ * R.bend[k] - turns * B.vz / max(v, 3)); off = off + DT * (v * sin(head) - turns * B.z)
    at = at + go_ * DT; if at > R.n + 0.5 then at = at - R.n end; self.press, self.load, self.ground = press, loads, flown and 0 or ground end
  c:place(); c.press, c.load = 0, 0; return c end

-- the drivers: each gives update(s, w, o) and what it wished in w
local function fileOf(name) local f = io.open(JOB.carDir .. '/' .. name, 'rb') if not f then f = io.open(JOB.files .. '/' .. name, 'rb') end if not f then return nil end local t = f:read('*a') f:close() return t end
local said = {}
local function new_()
  local data = { car = mind, road = road, togo = togo, set = JOB.set, file = fileOf, log = function(l) if #said < 200 then said[#said + 1] = l end end }
  local way = part('t180_way', JOB.way).new(data); local foot, stick = JOB.foot and part('t180_foot', JOB.foot).new(data), JOB.stick and part('t180_stick', JOB.stick).new(data)
  return function(s, w, o) way:update(s, w)
    if foot then foot:update(s, w, o) else       -- no foot part yet: the foot asked, at once, and a gear by the speed
      o.gas, o.brake, o.burner = w.foot >= 2 and 1 or 0, w.foot == 0 and 1 or 0, w.foot == 3; if s.rpm > C.limiter * 0.97 and s.gear >= 1 and s.gear < C.count then o.gear = s.gear + 1 elseif s.gear > 1 and s.rpm * C.gears[s.gear - 1] / C.gears[s.gear] < C.limiter * 0.9 then o.gear = s.gear - 1 end end
    if stick then stick:update(s, w, o) else     -- no stick part yet: the car file's own stick for the turning wished
      local side = s.nose < 0 and -1 or 1; local _, _, out, home, keep = mind:hold(s.nose, s.press, s.v, w.foot or 1); local r = (w.rate or 0) * side
      local still = max(home, min(out, 0)); local q = r >= still and keep + (1 - keep) * r / max(0.05, out) or keep - (1 + keep) * r / min(-0.05, home); o.stick = max(-1, min(1, -q * side)) end end end
local function old_()
  local Feet = part('t180_feet', JOB.old .. '/t180_feet.lua'); local w0 = { line = { n = road.n, air = {} }, n = road.n, turn = 0 }; for r = 0, road.n - 1 do w0.line.air[r] = flownAt(r) and 1 or 0 end
  local speeds = part('t180_speeds', JOB.old .. '/t180_speeds.lua').new({ speeds = JOB.speeds, share = 1 }); local raw = speeds.speed; speeds.speed = function(z, row) return raw(z, row) * JOB.pace end; local set = { THROW = JOB.throw }; w0.speed = function(row) return speeds:speed(row) end
  local H, Fe = OldHands.new({ road = LINER, set = set, mass = JOB.mass, speeds = JOB.speeds }), Feet.new(setmetatable({ set = set }, { __index = DATA }))
  return function(s, w, o) for k, v in pairs(w0) do w[k] = v end; local ph, sl = w.phase, s.slide; s.slide = s.nose; s.off = s.d; w.phase = 'ground'; H:update(s, w, o); w.phase = ph; Fe:update(s, w, o); s.slide = sl; w.state = 'road'
    w.foot = o.brake > 0.05 and 0 or o.burner and 3 or o.gas > 0.9 and 2 or 1; w.rate, w.u, w.sure, w.togo, w.next = w.turn or 0, 0, 0, 0, 0; w.row, w.d, w.v, w.psi, w.noseAt = s.row, s.d, s.v, s.psi, s.nose end end

-- where a car can be put down: on the line, in the quietest place of the next 300 rows, at 0.9 of the speed from which the table has the fewest seconds to go
local function begin(from) local best, least = nil, 1e9
  for r = from, from + 300, 10 do if not (flownAt(r) or flownAt(r + 60) or flownAt(r - 40)) then local row = r % road.n; local a, b = road:room(row); local d = max(a + 1, min(b - 1, 0)); local s, at = 1e9, 40
    for v = 30, togo.v0 + (togo.nv - 1) * togo.dv, 3 do local q = togo:at(row, d, v, 0, 0) if q < s then s, at = q, v end end; local v, loud = 0.9 * at, 0
    for q = 0, 60, 10 do local bend, press, side, down = road:at(row + q, d); loud = max(loud, abs(v * v * bend - side) + 2 * max(0, 25 - press * v * v - down)) end
    if loud < least then best, least = { row, d, v, 0, 0 }, loud end end end
  return best or error('nowhere to put the car down behind row ' .. from) end

local COLS = 't row d v psi nose yaw press load ground state phase u foot wish_nose wish_rate sure togo next p_row p_d p_v p_psi p_nose stick gas brake clutch gear rpm burner turbine heat_core heat_frame held cost_ms x y z here push belief rate room'
local out = io.open(JOB.out, 'wb'); out:write((COLS:gsub(' ', '\t')), '\n')
local t, went, lost, seconds, steps, tight, thrown, feet, rowT = 0, 0, {}, 0, 0, { 99, 0 }, 0, { [0] = 0, 0, 0, 0 }, {}
local function go(x)
  local c, drive, w, o = Plant[JOB.plant](x), (JOB.driver == 'old' and old_ or new_)(), {}, nil; o = c.o; local s, last, i, from, driven, stood = { t = 0 }, nil, 0, c.row, false, 0
  s.isStarted, s.stickRange, s.ax, s.ay, s.az = true, 180, 0, 0, 0
  if JOB.driver ~= 'old' then w.line = { n = road.n }; w.n = road.n end
  local row = c.row
  while went < JOB.rows do i = i + 1; c:place()
    s.dt, s.t, s.v, s.vel, s.pos, s.fwd, s.up, s.side, s.yaw = DT, s.t + DT, sqrt(dot(c.vel, c.vel)), c.vel, c.pos, c.fwd, c.up, c.side, c.yaw
    s.row, s.d, s.h = road:where(c.pos, last); last = s.row; s.off = s.d; local T, U, S = road:frame(s.row); s.psi = turned(T, c.vel, U); s.nose = turned(c.vel, c.fwd, U); s.slide = -s.nose
    local _, press, _, down, _, _, _, _, twist, bowl = road:at(s.row, s.d); do local a, b = sin(s.psi), cos(s.psi) press = press * b * b + 2 * a * b * twist + a * a * bowl end s.press = press * s.v * s.v + down; s.right, s.left = road:room(s.row); s.load, s.ground = c.loads, c.ground; s.air = c.flown or c.ground == 0
    s.rpm, s.gear, s.clutch, s.boost = c.box.rpm, c.box.to and 0 or c.box.gear, (c.box.to or c.box.cut > 0) and 0 or 1, boost; s.turbine, s.burnerNow, s.heatCore, s.heatFrame = c.jet.throttle, c.jet.throttleAfterburner or 0, c.jet.heatCore, c.jet.heatFrame
    s.stickLast, s.gasLast, s.brakeLast = o.stick, o.gas, o.brake; w.phase = c.flown and 'air' or runup(s.row, s.v) and 'runup' or 'ground'
    local a = os.clock(); drive(s, w, o); seconds, steps = seconds + os.clock() - a, steps + 1
    for _, k in ipairs({ 'stick', 'gas', 'brake' }) do if type(o[k]) ~= 'number' or o[k] ~= o[k] then error('the driver gives no ' .. k .. ' at row ' .. floor(s.row)) end end
    if w.phase == 'air' then o.stick, o.brake = 0, 0 end
    -- how near the outer wheel is to the true edge, and whether it is lost
    local eR, eL = s.right - road.half, s.left + road.half; local rear = s.d - 1.7 * sin(s.nose + s.psi); local room = min(eL - max(s.d, rear), min(s.d, rear) - eR) - 0.9
    if not c.flown and room < tight[1] then tight = { room, s.row } end
    if s.v > 15 then driven = true end; stood = driven and s.v < 3 and stood + DT or 0
    local why = (s.d > eL or s.d < eR) and not c.flown and 'over the edge' or cos(s.nose) < 0 and 'turned round' or cos(s.psi) < 0 and 'the wrong way' or stood > 3 and 'it stands' or w.state == 'lost' and 'the driver says so' or (s.v ~= s.v or s.d ~= s.d) and 'no number'
    feet[o.brake > 0.05 and 0 or o.burner and 3 or o.gas > 0.95 and 2 or 1] = feet[o.brake > 0.05 and 0 or o.burner and 3 or o.gas > 0.95 and 2 or 1] + DT; if abs(s.nose) > rad(20) then thrown = thrown + DT end
    if i % 10 == 1 or why then local s_ = s.nose < 0 and -1 or 1; local ac_ = mind:hold(s.nose, s.press, s.v, w.foot or 1)
      local r = { t, s.row, s.d, s.v, s.psi, s.nose, s.yaw, s.press, c.load, s.ground, w.state or '-', w.phase, w.u or 0, w.foot or 1, w.nose or 0, w.rate or 0, w.sure or 0, w.togo or 0, w.next or 0, w.row or 0, w.d or 0, w.v or 0, w.psi or 0, w.noseAt or 0,
        o.stick, o.gas, o.brake, o.clutch or 1, s.gear, s.rpm, o.burner and 1 or 0, s.turbine, s.heatCore, s.heatFrame, w.held or '-', 0, s.pos.x, s.pos.y, s.pos.z, togo:at(s.row, s.d, s.v, s.psi, s.nose), c.push, s_ * ac_, 0, room }
      for q = 1, #r do if type(r[q]) == 'number' then r[q] = string.format('%.4g', r[q]):find('e') and string.format('%.3f', r[q]) or string.format('%.3f', r[q]) end end; out:write(table.concat(r, '\t'), '\n') end
    if why then lost[#lost + 1] = string.format('{"row":%.0f,"why":"%s","t":%.2f,"v":%.1f,"d":%.1f,"nose":%.0f}', s.row, why, t, s.v * 3.6, s.d, deg(s.nose)); return s.row end
    c:step(o); t = t + DT; local moved = (c.row - row) % road.n; if moved < road.n / 2 then went = went + moved end; row = c.row
    if went - (rowT[#rowT] and rowT[#rowT][1] or -100) >= 50 then rowT[#rowT + 1] = { went, t } end
  end end
local x = JOB.start or begin(JOB.from)
while went < JOB.rows do local at = go(x) if at then if not JOB.on then break end; x = begin(at + 150); went = went + 150; out:write('\n') end end
out:close()
local rt = {}; for i, q in ipairs(rowT) do rt[i] = string.format('[%.0f,%.2f]', q[1], q[2]) end; local ls = {} for i, l in ipairs(said) do ls[i] = string.format('%q', l:gsub('[%c\\"]', ' ')) end
return string.format('{"t":%.2f,"went":%.0f,"n":%d,"lost":[%s],"room":[%.2f,%.0f],"msStep":%.4f,"thrown":%.1f,"feet":[%.1f,%.1f,%.1f,%.1f],"start":[%s],"rowT":[%s],"said":[%s]}', t, went, road.n, table.concat(lost, ','), tight[1], tight[2], seconds / max(1, steps) * 1000, thrown, feet[0], feet[1], feet[2], feet[3], table.concat(x, ','), table.concat(rt, ','), table.concat(ls, ','))
