-- trial.lua: does the game give memory back? A phase a stop: the camera's place says which one it is, and the act comes 3.5 s after the camera did, when the last stop's memory has been read.
local clock, sim = os.preciseClock, ac.getSim()
local function say(t) ac.log('shapes: trial: ' .. t) end
local EX, EY, EZ, COUNT, SIDE = 5000, 2500, 4000, 300, 200   -- a mesh of SIDE x SIDE points
local track = ac.findNodes('trackRoot:yes'); local root = track:createNode('TRIAL', false)
local own = root:createNode('TRIAL_ONCE', false); own:loadKN5('shapes/shapes.kn5'); own:setVisible(false)
local source = own:findMeshes('?'):at(1); local paint = source:materialName(1); say('paint ' .. tostring(paint))
local held, node, waiting = {}, nil, 0
local function stats(l) table.sort(l); local s = 0; for i = 1, #l do s = s + l[i] end; if #l == 0 then return 'none' end; return string.format('mean %.3f, middle %.3f, 95th %.3f, worst %.3f ms', s / #l, l[math.ceil(#l / 2)], l[math.ceil(#l * 0.95)], l[#l]) end
local function buffers(i, side)
  local n = side * side; local vb, ib = ac.VertexBuffer(n), ac.IndicesBuffer((side - 1) * (side - 1) * 6); local v, x = vb.raw, ib.raw
  local ox, oz = EX + (i % 20 - 10) * 60, EZ + (math.floor(i / 20) - 7) * 60; local q = 0
  for a = 0, side - 1 do for b = 0, side - 1 do local g = v[a * side + b]; g.pos:set(ox + a * 50 / side, EY - 700, oz + b * 50 / side); g.normal:set(0, 1, 0); g.uv:set(a / 8, b / 8) end end
  for a = 0, side - 2 do for b = 0, side - 2 do local o = a * side + b; x[q], x[q + 1], x[q + 2], x[q + 3], x[q + 4], x[q + 5] = o, o + 1, o + side, o + 1, o + side + 1, o + side; q = q + 6 end end
  return vb, ib
end
local function make(count, side, under)
  local fill, create, dress = {}, {}, {}; local t0 = clock()
  for i = 1, count do local t = clock(); local vb, ib = buffers(i, side); local u = clock(); local m = (under or root):createMesh('TRIAL_' .. i, paint, vb, ib, false, true); local w = clock(); m:setMaterialsFrom(source); local z = clock(); held[#held + 1] = m; fill[i], create[i], dress[i] = (u - t) * 1000, (w - u) * 1000, (z - w) * 1000 end
  say(string.format('made %d of %d points in %.0f ms; filling %s; making %s; paint %s', count, side * side, (clock() - t0) * 1000, stats(fill), stats(create), stats(dress)))
end
local function drop(gc) local l, t0 = {}, clock(); for i = 1, #held do local t = clock(); held[i]:dispose(); l[i] = (clock() - t) * 1000 end; held = {}; local a = clock(); if gc then collectgarbage(); collectgarbage() end; say(string.format('let go of %d in %.0f ms: %s; cleaning %.1f ms', #l, (clock() - t0) * 1000, stats(l), (clock() - a) * 1000)) end
local function async(count, side)
  local call, back = {}, {}; waiting = count
  for i = 1, count do local vb, ib = buffers(i, side); local t = clock(); root:createMeshAsync('TRIAL_' .. i, paint, vb, ib, false, true, function(err, m) back[#back + 1] = (clock() - t) * 1000; waiting = waiting - 1; if err or not m then say('async: ' .. tostring(err)) else m:setMaterialsFrom(source); held[#held + 1] = m end; if waiting == 0 then say('async: the last one is there; from call to there ' .. stats(back)) end end); call[i] = (clock() - t) * 1000 end
  say('async: the call itself ' .. stats(call))
end
local files, file = { 'trial/place_farms.kn5', 'trial/place_nuclear.kn5' }, nil
local function load(k) local t = clock(); file = root:createNode('TRIAL_FILE', false); local m = file:loadKN5(files[k]); say(string.format('loaded %s in %.0f ms: %s', files[k], (clock() - t) * 1000, tostring(m and m:size()))) end
local function unload() local t = clock(); file:dispose(); file = nil; collectgarbage(); collectgarbage(); say(string.format('file let go in %.1f ms', (clock() - t) * 1000)) end
local rounds, rest = 0, 0
local acts = {
  [2] = function() make(COUNT, SIDE) end, [3] = function() drop(true) end,
  [4] = function() make(COUNT, SIDE) end, [5] = function() drop(false) end,
  [6] = function() async(COUNT, SIDE) end, [7] = function() drop(true) end,
  [8] = function() node = root:createNode('TRIAL_NODE', false); make(COUNT, SIDE, node) end, [9] = function() node:dispose(); node, held = nil, {}; collectgarbage(); collectgarbage(); say('let go of the node alone') end,
  [10] = function() make(COUNT, SIDE); local l = {}; for r = 1, 3 do for i = 1, COUNT do local vb = buffers(i, SIDE); local t = clock(); held[i]:alterVertices(vb); l[#l + 1] = (clock() - t) * 1000 end end; say('filled anew three times: ' .. stats(l)) end, [11] = function() drop(true) end,
  [12] = function() rounds = 10 end,   -- ten rounds more: does it creep?
  [13] = function() make(1000, 39); drop(true); make(1000, 12); drop(true) end,          -- what a middling square costs in time
  [14] = function() load(1) end, [15] = unload, [16] = function() load(1) end, [17] = unload, [18] = function() load(2) end, [19] = unload,
}
local phase, since, done = 0, 0, {}
function script.update(dt)
  rest = rest + 1; if rounds > 0 and rest > 15 then rest = 0; if #held > 0 then drop(true); rounds = rounds - 1 else make(COUNT, SIDE) end end
  local e = sim.cameraPosition; if math.abs(e.y - EY) > 0.4 then phase = 0; return end
  local k = math.floor(e.x - EX + 0.5); if k ~= phase then phase, since = k, clock() end
  if acts[k] and not done[k] and clock() - since > 3.5 then done[k] = true; say('phase ' .. k); local ok, err = pcall(acts[k]); if not ok then say('phase ' .. k .. ' FAILED: ' .. tostring(err)) end end
end
