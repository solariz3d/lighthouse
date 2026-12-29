-- trial.lua: does the game give memory back? A phase a stop: the camera's place says which one it is, and the act comes 3.5 s after the camera did, when the last stop's memory has been read.
local clock, sim = os.preciseClock, ac.getSim()
local function say(t) ac.log('shapes: trial: ' .. t) end
local EX, EY, EZ, COUNT, SIDE = 5000, 2500, 4000, 300, 200   -- a mesh of SIDE x SIDE points
local track = ac.findNodes('trackRoot:yes'); local root = track:createNode('TRIAL', false)
local own = root:createNode('TRIAL_ONCE', false); own:loadKN5('shapes/shapes.kn5'); own:setVisible(false)
local source = own:findMeshes('?'):at(1); local paint = source:materialName(1); say('paint ' .. tostring(paint))
local held = {}
local function stats(l) table.sort(l); local s = 0; for i = 1, #l do s = s + l[i] end; if #l == 0 then return 'none' end; return string.format('mean %.3f, middle %.3f, 95th %.3f, worst %.3f ms', s / #l, l[math.ceil(#l / 2)], l[math.ceil(#l * 0.95)], l[#l]) end
local function buffers(i, side)
  local n = side * side; local vb, ib = ac.VertexBuffer(n), ac.IndicesBuffer((side - 1) * (side - 1) * 6); local v, x = vb.raw, ib.raw
  local ox, oz = EX + (i % 20 - 10) * 60, EZ + (math.floor(i / 20) - 7) * 60; local q = 0
  for a = 0, side - 1 do for b = 0, side - 1 do local g = v[a * side + b]; g.pos:set(ox + a * 50 / side, EY - 700, oz + b * 50 / side); g.normal:set(0, 1, 0); g.uv:set(a / 8, b / 8) end end
  for a = 0, side - 2 do for b = 0, side - 2 do local o = a * side + b; x[q], x[q + 1], x[q + 2], x[q + 3], x[q + 4], x[q + 5] = o, o + 1, o + side, o + 1, o + side + 1, o + side; q = q + 6 end end
  return vb, ib
end

local kept, shared = {}, nil
local function count() return string.format('script heap %.1f MB', collectgarbage('count') / 1024) end
local function clean() collectgarbage('collect'); collectgarbage('collect') end
local function empty(l) l:clear(); l:shrinkToFit() end
local function name(i) return 'TRIAL_' .. i end
-- A: buffers alone, let go to the cleaner. B: buffers alone, emptied by hand
local function bare() for i = 1, COUNT do kept[i] = { buffers(i, SIDE) } end; say('buffers made, ' .. count() .. ', one holds ' .. kept[1][1]:capacityBytes() .. ' and ' .. kept[1][2]:capacityBytes() .. ' bytes') end
local function bareGo(by) if by then for i = 1, #kept do empty(kept[i][1]); empty(kept[i][2]) end end; kept = {}; local t = clock(); clean(); say(string.format('cleaned in %.2f ms, ', (clock() - t) * 1000) .. count()) end
-- C: moved into the mesh, then emptied by hand. D: one pair of buffers for all, copied into each mesh. E: beside the frame, emptied when it is there
local function moved() for i = 1, COUNT do local vb, ib = buffers(i, SIDE); held[i] = root:createMesh(name(i), paint, vb, ib, false, true); held[i]:setMaterialsFrom(source); if i == 1 then say('after moving the buffers hold ' .. vb:capacityBytes() .. ' and ' .. ib:capacityBytes() .. ' bytes') end; empty(vb); empty(ib) end; say('moved, ' .. count()) end
local function copied() if not shared then shared = { buffers(1, SIDE) } end; local l = {}; for i = 1, COUNT do shared[1].raw[0].pos.y = EY - 700 + i / 10; local t = clock(); held[i] = root:createMesh(name(i), paint, shared[1], shared[2], false, false); held[i]:setMaterialsFrom(source); l[i] = (clock() - t) * 1000 end; say('copied: ' .. stats(l) .. '; the buffer still holds ' .. shared[1]:size() .. ' points') end
local function beside(move) local call, got = {}, {}; for i = 1, COUNT do local vb, ib = buffers(i, SIDE); local t = clock(); root:createMeshAsync(name(i), paint, vb, ib, false, move, function(err, m) got[#got + 1] = (clock() - t) * 1000; empty(vb); empty(ib); if m then m:setMaterialsFrom(source); held[#held + 1] = m else say(tostring(err)) end; if #got == COUNT then say('beside the frame: there after ' .. stats(got)) end end); call[i] = (clock() - t) * 1000 end; say('beside the frame: the call ' .. stats(call)) end
local function drop() for i = 1, #held do held[i]:dispose() end; held = {}; clean(); say('let go, ' .. count()) end
local files, file = { 'trial/place_farms.kn5', 'trial/place_nuclear.kn5' }, nil
local function load(k) local t = clock(); file = root:createNode('TRIAL_FILE', false); local m = file:loadKN5(files[k]); say(string.format('loaded %s in %.0f ms: %s', files[k], (clock() - t) * 1000, tostring(m and m:size()))) end
local function unload() local t = clock(); file:dispose(); file = nil; collectgarbage(); collectgarbage(); say(string.format('file let go in %.1f ms', (clock() - t) * 1000)) end
local acts = {
  [2] = bare, [3] = function() bareGo(false) end, [4] = bare, [5] = function() bareGo(true) end, [6] = moved, [7] = drop, [8] = copied, [9] = drop, [10] = copied, [11] = drop, [12] = function() beside(true) end, [13] = drop, [14] = function() beside(false) end, [15] = drop,
  [16] = function() load(1) end, [17] = unload, [18] = function() load(1) end, [19] = unload, [20] = function() load(2) end, [21] = unload,
}
local phase, since, done = 0, 0, {}
function script.update(dt)
  local e = sim.cameraPosition; if math.abs(e.y - EY) > 0.4 then phase = 0; return end
  local k = math.floor(e.x - EX + 0.5); if k ~= phase then phase, since = k, clock() end
  if acts[k] and not done[k] and clock() - since > 3 then done[k] = true; say('phase ' .. k); local ok, err = pcall(acts[k]); if not ok then say('phase ' .. k .. ' FAILED: ' .. tostring(err)) end end
end
