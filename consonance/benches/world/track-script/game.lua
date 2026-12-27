-- game.lua: the stand-in for the game. SAID (from JavaScript) is the game's own reference; nothing is given to a script that the reference does not name.
local pack, unpack_, floor = table.pack, table.unpack, math.floor
local KIND, NOTE = SAID.kind, function(what, name, more, c) js_note(what, name, more or '', c and c.name or '') end
local quoted = function(s) return '"' .. s:gsub('[%c"\\]', function(c) return string.format('\\u%04x', c:byte()) end) .. '"' end
local function num(n) if n ~= n or n == 1/0 or n == -1/0 then return quoted(tostring(n)) end if n == floor(n) and math.abs(n) < 1e15 then return string.format('%d', n) end return string.format('%.5g', n) end
local function plain(v, deep) local t = type(v)
  if t == 'number' then return num(v) elseif t == 'boolean' then return tostring(v) elseif t == 'string' then return quoted(#v > 300 and v:sub(1, 300) .. '...' or v) elseif t == 'nil' then return 'null' elseif t ~= 'table' then return quoted(t) end
  local mt = getmetatable(v) if mt and mt.say then return mt.say(v) end if deep > 4 then return '"..."' end
  local keys, list = {}, #v > 0 for k in next, v do keys[#keys + 1] = k if type(k) ~= 'number' then list = false end end if list then local o = {} for i = 1, #v do o[i] = plain(v[i], deep + 1) end return '[' .. table.concat(o, ',') .. ']' end
  table.sort(keys, function(a, b) return tostring(a) < tostring(b) end) local o = {} for i, k in ipairs(keys) do o[i] = quoted(tostring(k)) .. ':' .. plain(rawget(v, k), deep + 1) end return '{' .. table.concat(o, ',') .. '}' end
local function args(...) local a, o = pack(...), {} for i = 1, a.n do o[i] = plain(a[i], 0) end return '[' .. table.concat(o, ',') .. ']' end
local function fault(what) NOTE('fault', what, debug.traceback('', 2)) end

-- ---- vectors and colours ----
local function kind(name, fields)
  local M = {} M.__index = function(_, k) local v = rawget(M, k) if v == nil and type(k) == 'string' then if SAID.calls[name .. ':' .. k] then error('the bench has no ' .. name .. ':' .. k .. ' yet; add it to game.lua', 2) end error(name .. ' has no "' .. k .. '" in the game', 2) end return v end
  M.__newindex = function(_, k) error(name .. ' has no "' .. tostring(k) .. '" in the game', 2) end
  M.lua = function(v) return name .. '(' .. M.say(v):sub(2, -2) .. ')' end
  M.say = function(v) local o = {} for i, f in ipairs(fields) do o[i] = num(rawget(v, f)) end return '[' .. table.concat(o, ',') .. ']' end
  local function make(...) local a, v = {...}, {} for i, f in ipairs(fields) do v[f] = a[i] or (name == 'rgbm' and i == 4 and 1) or (#a == 1 and type(a[1]) == 'number' and name ~= 'rgbm' and a[1]) or 0 end return setmetatable(v, M) end
  local function each(op) return function(a, b, out) local v = out or make() for _, f in ipairs(fields) do rawset(v, f, op(type(a) == 'number' and a or rawget(a, f), type(b) == 'number' and b or (type(b) == 'table' and rawget(b, f)) or b)) end return v end end
  local add, sub, mul, div = each(function(a, b) return a + b end), each(function(a, b) return a - b end), each(function(a, b) return a * b end), each(function(a, b) return a / b end)
  M.__add, M.__sub, M.__mul, M.__div = add, sub, mul, div M.__unm = function(a) return mul(a, -1) end M.__eq = function(a, b) for _, f in ipairs(fields) do if rawget(a, f) ~= rawget(b, f) then return false end end return true end
  M.__tostring = function(v) return '(' .. M.say(v):sub(2, -2) .. ')' end M.__len = function() return #fields end
  M.add, M.sub, M.mul, M.div = function(a, b, o) return add(a, b, o or a) end, function(a, b, o) return sub(a, b, o or a) end, function(a, b, o) return mul(a, b, o or a) end, function(a, b, o) return div(a, b, o or a) end
  M.scale = function(a, k, o) return mul(a, k, o or a) end M.addScaled = function(a, b, k, o) return add(a, mul(b, k), o or a) end M.clone = function(a) return add(a, 0) end
  M.set = function(a, b, ...) if type(b) == 'table' then return add(b, 0, a) end local c = {b, ...} for i, f in ipairs(fields) do rawset(a, f, c[i] or b) end return a end
  M.setLerp = function(a, b, c, k) for _, f in ipairs(fields) do rawset(a, f, rawget(b, f) + (rawget(c, f) - rawget(b, f)) * k) end return a end M.lerp = function(a, b, k, o) return M.setLerp(o or a, a, b, k) end
  M.dot = function(a, b) local s = 0 for _, f in ipairs(fields) do s = s + rawget(a, f) * rawget(b, f) end return s end M.lengthSquared = function(a) return M.dot(a, a) end M.length = function(a) return math.sqrt(M.dot(a, a)) end
  M.normalize = function(a, o) local l = M.length(a) return mul(a, l > 0 and 1 / l or 0, o or a) end M.distanceSquared = function(a, b) return M.lengthSquared(sub(a, b)) end M.distance = function(a, b) return M.length(sub(a, b)) end M.closerToThan = function(a, b, d) return M.distanceSquared(a, b) < d * d end
  M.unpack = function(a) local o = {} for i, f in ipairs(fields) do o[i] = rawget(a, f) end return unpack_(o) end M.table = function(a) return {M.unpack(a)} end M.new = make
  return make, M end
local V3
vec2 = kind('vec2', {'x', 'y'}) vec3, V3 = kind('vec3', {'x', 'y', 'z'}) vec4 = kind('vec4', {'x', 'y', 'z', 'w'}) rgb = kind('rgb', {'r', 'g', 'b'})
V3.cross = function(a, b, o) local x, y, z = a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x return V3.set(o or a, x, y, z) end
local makeColour = kind('rgbm', {'r', 'g', 'b', 'mult'}) rgbm = setmetatable({new = makeColour, from0255 = function(r, g, b, a) return makeColour(r / 255, g / 255, b / 255, a or 1) end, colors = setmetatable({white = makeColour(1, 1, 1, 1), black = makeColour(0, 0, 0, 1), transparent = makeColour(0, 0, 0, 0), red = makeColour(1, 0, 0, 1), green = makeColour(0, 1, 0, 1), blue = makeColour(0, 0, 1, 1), yellow = makeColour(1, 1, 0, 1), gray = makeColour(.5, .5, .5, 1)}, {__index = function(_, k) error('the bench has no rgbm.colors.' .. tostring(k) .. ' yet', 2) end})}, {__call = function(_, ...) return makeColour(...) end})

-- ---- what LuaJIT and the game add to plain Lua ----
unpack = unpack_ table.unpack, table.pack, utf8, math.tointeger, math.type, math.ult = nil math.pow = function(a, b) return a ^ b end loadstring = load
bit = {bor = function(...) local r = 0 for _, v in ipairs{...} do r = r | floor(v) end return r end, band = function(a, ...) for _, v in ipairs{...} do a = floor(a) & floor(v) end return a end, bxor = function(a, b) return floor(a) ~ floor(b) end, lshift = function(a, n) return (floor(a) << n) & 0xffffffff end, rshift = function(a, n) return (floor(a) & 0xffffffff) >> n end}
local said = tostring tostring = function(v) if type(v) == 'number' and v == floor(v) and math.abs(v) < 1e15 then return string.format('%d', v) end return said(v) end   -- 5.4 would write 3.0
math.clamp = function(x, a, b) if type(x) == 'table' then error('the bench has math.clamp for numbers alone', 2) end return math.max(a, math.min(b, x)) end math.saturate = function(x) return math.clamp(x, 0, 1) end math.clampN, math.saturateN = math.clamp, math.saturate math.sign = function(x) return x > 0 and 1 or x < 0 and -1 or 0 end
math.round = function(x, d) local k = 10 ^ (d or 0) return floor(x * k + .5) / k end math.lerp = function(a, b, k) return a + (b - a) * k end math.lerpInvSat = function(v, a, b) return math.saturate((v - a) / (b - a)) end math.remap = function(v, a, b, c, d) return c + (v - a) / (b - a) * (d - c) end math.smoothstep = function(x) return x * x * (3 - 2 * x) end math.smootherstep = function(x) return x * x * x * (x * (x * 6 - 15) + 10) end
math.lagMult = function(lag, dt) return math.saturate((1 - lag) * dt * 60) end math.applyLag = function(v, to, lag, dt) return lag <= 0 and to or v + (to - v) * math.lagMult(lag, dt) end
table.indexOf = function(t, x) for i, v in ipairs(t) do if v == x then return i end end end table.contains = function(t, x) for _, v in pairs(t) do if v == x then return true end end return false end table.clear = function(t) for k in pairs(t) do t[k] = nil end end table.nkeys = function(t) local n = 0 for _ in pairs(t) do n = n + 1 end return n end
table.removeItem = function(t, x) local i = table.indexOf(t, x) if i then table.remove(t, i) return true end return false end table.map = function(t, f, d) local o = {} for i, v in ipairs(t) do local a, k = f(v, i, d) if k ~= nil then o[k] = a else o[#o + 1] = a end end return o end table.filter = function(t, f, d) local o = {} for i, v in ipairs(t) do if f(v, i, d) then o[#o + 1] = v end end return o end
string.startsWith = function(s, a) return s:sub(1, #a) == a end string.endsWith = function(s, a) return a == '' or s:sub(-#a) == a end string.trim = function(s) return (s:gsub('^%s+', ''):gsub('%s+$', '')) end string.split = function(s, d) local o, i = {}, 1 while true do local a, b = s:find(d, i, true) if not a then o[#o + 1] = s:sub(i) return o end o[#o + 1] = s:sub(i, a - 1) i = b + 1 end end
for _, n in ipairs{'math', 'table', 'string'} do setmetatable(_G[n], {__index = function(_, k) if SAID.calls[n .. '.' .. tostring(k)] then error('the bench has no ' .. n .. '.' .. k .. ' yet; add it to game.lua', 2) end end}) end

-- ---- the state a script is told ----
local zero = {number = 0, boolean = false, string = ''}
local function state(class, now) local fields = SAID.classes[class] or error('the reference has no class ' .. class) for k in pairs(now) do if not fields[k] then error('the bench tells a script of ' .. class .. '.' .. k .. ' and the reference does not: the reference has changed') end end
  return setmetatable({}, {__index = function(_, k) if now[k] ~= nil then return now[k] end local f = fields[k] if not f then if SAID.calls['_ac_' .. class:sub(4) .. ':' .. tostring(k)] then NOTE('gap', class .. ':' .. k .. '()') return function() end end error(class .. ' has no "' .. tostring(k) .. '" in the game', 2) end NOTE('gap', class .. '.' .. k .. ' (told as empty)') if zero[f] ~= nil then return zero[f] end return _G[f] and _G[f]() or nil end,
    __newindex = function(_, k) error(class .. '.' .. tostring(k) .. ' can only be read', 2) end, say = function() return quoted(class) end}) end
local CARS, NOW = {}, {ui = {mousePos = vec2(-1, -1), mouseDelta = vec2(), mouseWheel = 0, isMouseLeftKeyDown = false, isMouseLeftKeyClicked = false, uiScale = 1, windowSize = vec2(SAID.wide, SAID.high), dt = 0}}
NOW.sim = {time = 0, gameTime = 0, dt = 0, frame = 0, isPaused = false, isReplayActive = false, isReplayOnlyMode = false, isLive = true, isInMainMenu = false, isOnlineRace = SAID.online, isSessionStarted = true, isSessionFinished = false, raceSessionType = 1, carsCount = 1 + #SAID.standing, focusedCar = 0, closelyFocusedCar = 0, cameraPosition = vec3(), cameraLook = vec3(0, 0, 1), cameraUp = vec3(0, 1, 0), cameraSide = vec3(1, 0, 0), cameraFOV = 56, windowWidth = SAID.wide, windowHeight = SAID.high, windowSize = vec2(SAID.wide, SAID.high), whiteReferencePoint = 1, isVRMode = false, isTripleMode = false, isWindowForeground = true}
local function carAt(i, at, look, fuel) return {index = i, position = at, look = look, up = vec3(0, 1, 0), side = vec3(look.z, 0, -look.x), velocity = vec3(), speedKmh = 0, speedMs = 0, fuel = fuel, maxFuel = SAID.fuelMost, gear = 0, rpm = 900, physicsAvailable = i == 0, isConnected = true, isActive = true, isRemote = SAID.online and i > 0, isUserControlled = i == 0, isAIControlled = false, isInPitlane = false, isInPit = false, aabbSize = vec3(2.4, 1.3, 5.6), aabbCenter = vec3(0, .6, 0)} end
CARS[0] = {now = carAt(0, vec3(SAID.x, SAID.y, SAID.z), vec3(0, 0, 1), SAID.fuel)} for i, c in ipairs(SAID.standing) do CARS[i] = {now = carAt(i, vec3(c[1], c[2], c[3]), vec3(0, 0, 1), 30)} end for i = 0, #CARS do CARS[i].seen = state('ac.StateCar', CARS[i].now) end
local SIM, UI = state('ac.StateSim', NOW.sim), SAID.classes['ac.StateUI'] and state('ac.StateUI', NOW.ui) or setmetatable({}, {__index = NOW.ui}) sim, car = SIM, CARS[0].seen

-- ---- the names of the game ----
local CANVAS, SHOWN, spaces, tools = nil, {}, {ac = {}, ui = {}, physics = {}, render = {}}, {}
local function object(name, more) return setmetatable(more or {}, {__index = function(_, k) return function(self, ...) NOTE('call', name .. ':' .. tostring(k), args(...)) return self end end, say = function() return quoted(name) end}) end
local CONTROL = {button = 1, checkbox = 1, slider = 1, combo = 1, selectable = 1, inputText = 1}
local function drawn(path) local n = path:match('^ui%.(%a+)$') return n and (n:find('^draw') or n:find('^dwrite') or n:find('^text') or n:find('^image') or n:find('^path') or n:find('^glow') or n:find('^begin') or n:find('^end') or n:find('Window$') or CONTROL[n] or n:find('Button$')) end
local function called(path) return function(...)
  local own = path:sub(1, 3) == 'ui.' if path:sub(1, 8) == 'physics.' and not SAID.rights then fault(path .. ' without the right: ' .. SAID.why) return nil end
  if own and CANVAS and (CONTROL[path:sub(4)] or path:find('Button$')) then fault(path .. ' in a canvas: the reference says controls do not work there') end
  if own and not CANVAS and KIND == 'track' and drawn(path) then fault(path .. ' with no canvas under it: nothing says the game shows a track\'s script on the flat screen') end
  for i = 1, select('#', ...) do local a = select(i, ...) if type(a) == 'table' and not getmetatable(a) then local x = rawget(a, 'textures') if type(x) == 'table' then for _, c in pairs(x) do SHOWN[c] = true end end elseif type(a) == 'table' then SHOWN[a] = true end end
  NOTE(drawn(path) and 'draw' or path:sub(1, 7) == 'render.' and 'draw' or 'call', path, args(...), CANVAS) if not drawn(path) and path:sub(1, 7) ~= 'render.' then NOTE('gap', path .. '()') end
  for i = select('#', ...), 1, -1 do local f = select(i, ...) if type(f) == 'function' and (path:find('Window$')) then return f() end end end end
local function look(path) if SAID.values[path] then return setmetatable({}, {__index = function(_, k) local v = SAID.values[path][k] if v == nil then error('the game has no ' .. path .. '.' .. tostring(k), 2) end return v end}) end
  local c = SAID.calls[path] if c and c.closed and KIND == 'track' then return function() fault(path .. ' is not given to a track\'s script (reference, line ' .. floor(c.line) .. ')') end end
  if SAID.above[path] then return setmetatable({}, {__index = function(_, k) return look(path .. '.' .. tostring(k)) end, __call = c and function(_, ...) return called(path)(...) end or nil}) end if c then return called(path) end error('no such thing in the game: ' .. path, 2) end
local BUTTONS, STEP, EACH = {}, {presses = {}, keys = {}}, {}
local function listen(what, who, f) local l = {what = what, who = who, f = f} EACH[#EACH + 1] = l return setmetatable({}, {__call = function() l.gone = true end, __index = {dispose = function() l.gone = true end}}) end
local function tell(what, who, ...) for i = 1, #EACH do local l = EACH[i] if l.what == what and not l.gone and (l.who == nil or who == nil or l.who == who or l.who == -1) then l.f(...) end end end

local ac_, ui_, ph, re = spaces.ac, spaces.ui, spaces.physics, spaces.render
ac_.getSim = function() return SIM end ac_.getUI = function() return UI end ac_.getCar = setmetatable({}, {__call = function(_, i) return CARS[i] and CARS[i].seen end, __index = function(_, k) return look('ac.getCar.' .. k) end})
ac_.iterateCars = setmetatable({}, {__call = function() local i = -1 return function() i = i + 1 if CARS[i] then return i, CARS[i].seen end end end, __index = function(_, k) return look('ac.iterateCars.' .. k) end})
ac_.log = function(...) NOTE('log', 'ac.log', args(...)) end ac_.debug = function() end ac_.setMessage = function(a, b) NOTE('event', 'message', args(a, b)) end ac_.isInReplayMode = function() return NOW.sim.isReplayActive end
ac_.isKeyPressed = function(k) return STEP.keys[k] == true end ac_.isKeyDown, ac_.isKeyReleased = ac_.isKeyPressed, function() return false end ac_.onCarJumped = function(i, f) return listen('jumped', i, f) end ac_.onSessionStart = function(f) return listen('session', nil, f) end ac_.configValues = function(t) return t end
ac_.getTrackID = function() return 'bench_track' end ac_.getTrackFullID = ac_.getTrackID ac_.getFolder = function() return '/script' end
ac_.ControlButton = function(id, d) BUTTONS[id] = true local b = {} local function hit() return STEP.presses[id] == true end return setmetatable(b, {say = function() return quoted(id) end, __index = function(_, k)
  local t = {configured = function() return d ~= nil end, boundTo = function() return d and 'a key' or nil end, pressed = hit, down = hit, released = function() return false end, onPressed = function(_, f) return listen('press', id, f) end, setAlwaysActive = function(s) return s end, disabled = function() return false end, setDisabled = function(s) return s end}
  if t[k] then return t[k] end if SAID.calls['_ac_ControlButton:' .. k] then error('the bench has no ControlButton:' .. k .. ' yet', 2) end error('ac.ControlButton has no "' .. tostring(k) .. '" in the game', 2) end}) end
ac_.AudioEvent = setmetatable({}, {__call = function(_, ...) NOTE('call', 'ac.AudioEvent', args(...)) return object('AudioEvent') end, __index = function(_, k) if k ~= 'fromFile' then return look('ac.AudioEvent.' .. k) end return function(...) NOTE('call', 'ac.AudioEvent.fromFile', args(...)) return object('AudioEvent') end end})

-- kept between runs: words, numbers, yes and no, vectors and colours, nothing else
local KEPT = load('return ' .. js_kept())() local function wrap(v) if type(v) == 'table' then return true end local t = type(v) return t == 'string' or t == 'number' or t == 'boolean' end
local function put(k, v) if not wrap(v) or (type(v) == 'table' and not (getmetatable(v) or {}).say) then fault('ac.storage cannot keep a ' .. type(v) .. ' (' .. tostring(k) .. '); words, numbers, yes or no, vectors and colours') return end if KEPT[k] ~= v then KEPT[k] = v NOTE('event', 'kept', args(k, v)) if type(v) == 'table' then js_keep(k, getmetatable(v).lua(v), true) else js_keep(k, v, false) end end end
ac_.storage = setmetatable({}, {__call = function(_, l, p) if type(l) == 'string' then local d, o = p, {} return {get = function() if KEPT[l] ~= nil then return KEPT[l] end return d end, set = function(_, v) put(l, v) end} end p = p or ''
  for k, v in pairs(l) do if not wrap(v) then fault('ac.storage cannot keep a ' .. type(v) .. ' (' .. tostring(k) .. ')') end end
  return setmetatable({}, {__index = function(_, k) local v = KEPT[p .. k] if v ~= nil then return v end return l[k] end, __newindex = function(_, k, v) if l[k] == nil then fault('ac.storage: "' .. tostring(k) .. '" is not in the table it was made with') return end put(p .. k, v) end}) end, __index = function(_, k) return KEPT[k] ~= nil and tostring(KEPT[k]) or nil end, __newindex = function(_, k, v) put(k, tostring(v)) end})
ac_.storageHasKey = function(_, k) return KEPT[k] ~= nil end

ui_.windowSize = function() return CANVAS and CANVAS.wh or vec2(SAID.wide, SAID.high) end ui_.mousePos = function() return NOW.ui.mousePos end ui_.mouseClicked = function() return NOW.ui.isMouseLeftKeyClicked end ui_.keyboardButtonPressed = ac_.isKeyPressed ui_.time = function() return NOW.sim.gameTime end ui_.frameCount = function() return NOW.sim.frame end
ui_.measureDWriteText = function(t, s) return vec2(#tostring(t) * (s or 14) * .5, (s or 14) * 1.3) end ui_.measureText = function(t) return ui_.measureDWriteText(t, 14) end ui_.isImageReady = function() return true end ui_.imageSize = function() return vec2(512, 512) end
local canvases = {} CANVASES = canvases
ui_.ExtraCanvas = function(size) local c, name = {wh = type(size) == 'number' and vec2(size, size) or size}, 'canvas ' .. (#canvases + 1) canvases[#canvases + 1] = c c.name = name
  local m = {update = function(s, f) if CANVAS then fault('a canvas painted from inside another') end CANVAS = c c.painted = true local ok, e = pcall(f, NOW.sim.dt) CANVAS = nil if not ok then error(e, 0) end return s end, size = function() return c.wh end, dispose = function() c.gone = true end, clear = function(s) NOTE('draw', 'clear', '[]', c) return s end}
  return setmetatable(c, {__index = function(_, k) if m[k] then return m[k] end if SAID.calls['_ui_ExtraCanvas:' .. tostring(k)] then return function(s, ...) NOTE('draw', 'canvas:' .. k, args(...), c) return s end end if k == 'painted' or k == 'gone' then return nil end error('a canvas has no "' .. tostring(k) .. '" in the game', 2) end, say = function() return quoted(name) end}) end
re.on = function(n, f) return listen('draws', nil, f) end
ph.allowed = function() return SAID.rights end ph.raycastTrack = function(p, d, len, at, normal) if d.y >= 0 then return -1 end local t = (p.y - SAID.ground) / -d.y if t < 0 or t > len then return -1 end if at then at:set(p + d * t) end if normal then normal:set(0, 1, 0) end return t end
local function asked(name, i) if not SAID.rights then fault('physics.' .. name .. ' without the right: ' .. SAID.why) return end if not CARS[i] then fault('physics.' .. name .. ' for car ' .. tostring(i) .. ', which is not there') return end if i > 0 and SAID.online then fault('physics.' .. name .. ' for another player\'s car') return end return CARS[i].now end
local function where() return string.format('%s%s, %.0f km/h', SAID.sessions[NOW.sim.raceSessionType + 1] or '?', NOW.sim.isReplayActive and ', in a replay' or NOW.sim.isPaused and ', paused' or '', CARS[0].now.speedKmh) end
ph.setCarPosition = function(i, at, dir) local c = asked('setCarPosition', i) if not c then return end if dir == nil then fault('physics.setCarPosition without a direction lays the car along the AI line, and a free world has none') dir = c.look end
  local d = vec3(dir.x, 0, dir.z) if d:length() < 1e-6 then fault('physics.setCarPosition with a direction that is nought or straight up') d = c.look:clone() end d:normalize() if SAID.tail then d = -d end
  local off = at.y - SAID.ground if off < -.05 or off > 1.5 then fault(string.format('physics.setCarPosition %.1f m off the ground', off)) end for k, o in pairs(CARS) do if k ~= i and o.now.position:distance(at) < 6 then fault(string.format('physics.setCarPosition %.1f m from car %d, which stands there', o.now.position:distance(at), k)) end end
  NOTE('event', 'moved', args(at, d, where())) c.position = vec3(at.x, SAID.ground, at.z) c.look = d c.side = vec3(d.z, 0, -d.x) c.velocity = vec3() c.speedKmh, c.speedMs = 0, 0 if i == 0 then js_moved(at.x, SAID.ground, at.z) end STEP.jumped = i end
ph.setCarFuel = function(i, l) local c = asked('setCarFuel', i) if not c then return end if l > c.maxFuel + 1e-6 or l < 0 then fault(string.format('physics.setCarFuel %.1f of %.1f litres', l, c.maxFuel)) end c.fuel = math.clamp(l, 0, c.maxFuel) NOTE('fuel', 'fuel', args(c.fuel, where())) end
ph.resetCarState = function(i, k) local c = asked('resetCarState', i) if not c then return end c.fuel = c.maxFuel * (k or .5) NOTE('event', 'reset', args(k or .5, where())) STEP.jumped = i end

for n, own in pairs(spaces) do for k in pairs(own) do if not SAID.calls[n .. '.' .. k] and not SAID.values[n .. '.' .. k] then error('the bench stands in for ' .. n .. '.' .. k .. ' and the reference has no such thing: the reference has changed') end end
  _G[n] = setmetatable({}, {__index = function(_, k) if own[k] ~= nil then return own[k] end return look(n .. '.' .. tostring(k)) end, __newindex = function(_, k) error(n .. '.' .. tostring(k) .. ' can only be read', 2) end}) end
local loadScript = loadfile function START(name) local f, e = loadScript('/script/' .. name) if not f then error(e, 0) end f() end
os = {time = os.time, clock = os.clock, date = os.date, difftime = os.difftime} io = nil dofile, loadfile = nil
local TIMERS, nextId = {}, 0 local function timer(f, s, key, again) if key ~= nil then for _, t in ipairs(TIMERS) do if t.key == key then return t.id end end end nextId = nextId + 1 TIMERS[#TIMERS + 1] = {id = nextId, f = f, at = NOW.sim.gameTime + (s or 0), every = again and (s or 0), key = key} return nextId end
setTimeout = function(f, s, k) return timer(f, s, k) end setInterval = function(f, s, k) return timer(f, s, k, true) end clearTimeout = function(id) for i, t in ipairs(TIMERS) do if t.id == id then table.remove(TIMERS, i) return true end end return false end clearInterval = clearTimeout
package.path = '/script/?.lua' script = {}
setmetatable(_G, {__index = function(_, k) if SAID.calls[k] or SAID.above[k] then error('the bench does not stand in for ' .. k .. ' yet', 2) end end})

-- ---- one frame, called from JavaScript ----
local function ask(name, ...) local f = rawget(script, name) if f then f(...) end end
function BEGIN() local known = {} for _, n in ipairs(SAID.script) do known[n] = true end for k, f in pairs(script) do if type(f) == 'function' and not known[k] then fault('script.' .. k .. ' is never called: the game knows ' .. table.concat(SAID.script, ', ')) end end end
function FRAME(dt, x, y, z, lx, lz, kmh, s) s = s ~= '' and load('return ' .. s)() or {} local S, c = NOW.sim, CARS[0].now S.frame, S.time, S.gameTime = S.frame + 1, S.time + dt * 1000, S.gameTime + dt S.dt = S.isPaused and 0 or dt NOW.ui.dt = dt STEP.presses, STEP.keys, NOW.ui.isMouseLeftKeyClicked = {}, {}, false
  if x then c.position, c.look, c.side, c.speedKmh, c.speedMs, c.velocity = vec3(x, y, z), vec3(lx, 0, lz), vec3(lz, 0, -lx), kmh, kmh / 3.6, vec3(lx, 0, lz) * (kmh / 3.6) end S.cameraPosition, S.cameraLook = c.position + vec3(0, 1.1, 0), c.look:clone() S.cameraSide = c.side:clone()
  for i = 1, #s do local e = s[i] local w, v = e.what, e.value NOTE('event', 'happens', args(w, v)) if w == 'pause' then S.isPaused = v ~= 'off' S.dt = S.isPaused and 0 or dt elseif w == 'replay' then S.isReplayActive = v ~= 'off' ask(S.isReplayActive and 'onReplayStart' or 'onReplayStop') elseif w == 'menu' then S.isInMainMenu = v ~= 'off' elseif w == 'session' then S.raceSessionType = e.number tell('session')
      elseif w == 'press' then if not BUTTONS[v] then fault('the button "' .. v .. '" was pressed and the script has not made it') end STEP.presses[v] = true tell('press', v) elseif w == 'key' then STEP.keys[e.number] = true elseif w == 'mouse' or w == 'click' then NOW.ui.mousePos = vec2(e.x, e.y) NOW.ui.isMouseLeftKeyClicked = w == 'click' elseif w == 'leave' then CARS[e.number].now.isConnected = false CARS[e.number].now.isActive = false end end
  S.isLive = not S.isPaused and not S.isReplayActive for i = #TIMERS, 1, -1 do local t = TIMERS[i] if t and S.gameTime >= t.at then if t.every then t.at = S.gameTime + t.every if t.f() == clearInterval then clearTimeout(t.id) end else table.remove(TIMERS, i) t.f() end end end
  ask('frameBegin', dt, S.dt) ask('update', S.dt) local j = STEP.jumped if j then STEP.jumped = nil tell('jumped', j, j) end ask('draw3D') tell('draws') if KIND == 'online' then ask('drawUI') end end
function LEFT() local o = {} for _, c in ipairs(canvases) do if rawget(c, 'painted') and not SHOWN[c] then o[#o + 1] = c.name end end return table.concat(o, ', ') end
function FUEL() return CARS[0].now.fuel end
