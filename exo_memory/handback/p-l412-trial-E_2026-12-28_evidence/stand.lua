-- the stand trial: one shape many times, a way at a time, chosen by where the eye stands. All it does and how long that took goes to the log, each line with the track's name in front
local STAGES, EYE, ROW = { --[[STAGES]] }, vec3(--[[EYE]]), { --[[ROW]] }
local clock, sim, born = os.preciseClock, ac.getSim(), os.preciseClock()
local function say(text) ac.log('t180b_stand_trial: ' .. text) end
local function try(what, act) local ok, err = pcall(act); if not ok then say('FAILED ' .. what .. ': ' .. tostring(err)) end; return ok end
local world = ac.findNodes('trackRoot:yes')
local WRITTEN = { 'W_plant_1000_?', 'W_plant_10000_?', 'W_pump_300_?', 'W_pump_3000_?', 'I_PLANT', 'I_PUMP' }
local OF = { plant_1000 = 'plant', plant_10000 = 'plant', pump_300 = 'pump', pump_3000 = 'pump' }

-- a field's list: how many squares, how many stand in each, then x, y, z, yaw, size of every one. The kit's own cast first, by hand if that is not to be had
local SAID
local function numbers(data)
  local ok, p = pcall(function() local q = ffi.cast('const float*', data); local n = q[0]; if not (n >= 1 and n < 1e6) then error('it reads ' .. tostring(n)) end; return q end)
  if ok then return function(i) return p[i] end end
  if not SAID then SAID = true; say('ffi.cast is not to be had: ' .. tostring(p)) end
  return function(i) local a, b, c, d = data:byte(4 * i + 1, 4 * i + 4); local e = (d % 128) * 2 + math.floor(c / 128); if e == 0 then return 0 end; local v = (1 + ((c % 128) * 65536 + b * 256 + a) / 8388608) * 2 ^ (e - 127); return d > 127 and -v or v end
end
local function squares(field)
  local data = io.load(ac.dirname() .. '/stand/' .. field .. '.list'); if not data then error('no list ' .. field) end
  local at, l = numbers(data), {}; local n, o = at(0), 0; o = 1 + n
  for s = 1, n do local own = {}; for k = 1, at(s) do own[k] = { at(o), at(o + 1), at(o + 2), at(o + 3), at(o + 4) }; o = o + 5 end; l[s] = own end
  return l
end
local function matrix(p, x, z) local c, s, k = math.cos(p[4]), math.sin(p[4]), p[5]; return mat4x4(vec4(c * k, 0, -s * k, 0), vec4(0, k, 0, 0), vec4(s * k, 0, c * k, 0), vec4(p[1] - x, p[2], p[3] - z, 1)) end

-- a node and a copy of the file for each one. ball: a square's copies hang in a node with a ball round them, among the cars, as the patch's own page advises
local function nodes(root, field, ball)
  local file, n, worst, t0 = 'stand/' .. OF[field] .. '.kn5', 0, 0, clock(); local first
  for i, own in ipairs(squares(field)) do
    local home, x, z = root, 0, 0
    if ball then for _, p in ipairs(own) do x, z = x + p[1] / #own, z + p[3] / #own end; local r = 0; for _, p in ipairs(own) do r = math.max(r, math.sqrt((p[1] - x) ^ 2 + (p[3] - z) ^ 2) + 3) end; home = ac.findNodes('carsRoot:yes'):createBoundingSphereNode('T180B_BALL_' .. i, r); home:setPosition(vec3(x, 0, z)); root[#root + 1] = home end
    for _, p in ipairs(own) do local t = clock(); local one = home:createNode('T180B_ONE', false); one:loadKN5(file); one:getTransformationRaw():set(matrix(p, x, z)); t = clock() - t; n = n + 1; if n == 1 then first = t else worst = math.max(worst, t) end end
  end
  say(string.format('%s of %s: %d stood in %.1f ms; the first %.2f ms, the slowest after it %.2f ms', ball and 'balls' or 'nodes', field, n, (clock() - t0) * 1000, first * 1000, worst * 1000))
end

-- the squares made whole here, out of one shape's points: what is drawn is what a written file would hold, and the disk holds one shape and a list
local function shapeOf(root, file, name) local t = clock(); local own = root:createNode(name, false); own:loadKN5(file); own:setVisible(false); local m = own:findMeshes('?'); return m, m:getVertices(), m:getIndices(), (clock() - t) * 1000 end
local function weld(root, name, m, V, I, own)
  local nv, ni, sv, si = V:size(), I:size(), V.raw, I.raw; local vb, ib = ac.VertexBuffer(#own * nv), ac.IndicesBuffer(#own * ni); local dv, di, o, q = vb.raw, ib.raw, 0, 0
  for _, p in ipairs(own) do
    local x, y, z, c, s, k = p[1], p[2], p[3], math.cos(p[4]), math.sin(p[4]), p[5]
    for i = 0, nv - 1 do local a, d = sv[i], dv[o + i]; local f, n = a.pos, a.normal; d.pos:set(x + k * (f.x * c + f.z * s), y + k * f.y, z + k * (f.z * c - f.x * s)); d.normal:set(n.x * c + n.z * s, n.y, n.z * c - n.x * s); d.uv:set(a.uv) end
    for i = 0, ni - 1 do di[q + i] = si[i] + o end
    o, q = o + nv, q + ni
  end
  local t = clock(); local mesh = root:createMesh(name, 'T180B_MADE', vb, ib, false, true); if not mesh then error('no mesh came back') end
  mesh:assignMaterialFrom(m, 1); mesh:setShadows(true); return o, q / 3, (clock() - t) * 1000
end
local function made(root, field)
  local t0 = clock(); local m, V, I, open = shapeOf(root, 'stand/' .. OF[field] .. '.kn5', 'T180B_SHAPE'); local most, points, faces, given, n = math.floor(32000 / V:size()), 0, 0, 0, 0
  local list = squares(field); local read = (clock() - t0) * 1000 - open
  for _, own in ipairs(list) do for i = 1, #own, most do local part = {}; for k = i, math.min(#own, i + most - 1) do part[#part + 1] = own[k] end; n = n + 1; local a, b, c = weld(root, 'T180B_MADE_' .. n, m, V, I, part); points, faces, given = points + a, faces + b, given + c end end
  local all = (clock() - t0) * 1000; say(string.format('made of %s: %d meshes, %d points, %d triangles in %.1f ms: %.1f the shape, %.1f the list, %.1f handed to the game, %.1f the rest', field, n, points, faces, all, open, read, given, all - open - read - given))
end

-- the row that is always there: N a copy as it comes, NS a copy that takes the world's own dressed material, M made here. The dress: red as the file has it, green as the settings want it
local function row(root)
  for _, r in ipairs(ROW) do for i, at in ipairs(r.at) do try('row ' .. r.way, function()
    if r.way == 'M' then for _, f in ipairs({ { 'pump', 0 }, { 'plant', 1.5 } }) do local m, V, I = shapeOf(root, 'stand/' .. f[1] .. '.kn5', 'T180B_ROW_SHAPE'); weld(root, 'T180B_ROW_M_' .. f[1] .. i, m, V, I, { { at.x + f[2], 0, at.z, 0, 1 } }) end
      local own = root:createNode('T180B_ROW_SHAPE', false); own:loadKN5('stand/test.kn5'); own:setVisible(false); local dress = ac.findMeshes('W_ROW0_DRESS'); for _, q in ipairs({ 'S_DRESS', 'S_DARK' }) do local m = own:findMeshes(q); weld(root, 'T180B_ROW_M_' .. q .. i, q == 'S_DRESS' and dress or m, m:getVertices(), m:getIndices(), { { at.x, 0, at.z, 0, 1 } }) end
    else local own = root:createNode('T180B_ROW_' .. r.way .. i, false); own:loadKN5('stand/pump.kn5'); own:loadKN5('stand/test.kn5'); local bush = own:createNode('T180B_ROW_BUSH', false); bush:loadKN5('stand/plant.kn5'); bush:setPosition(vec3(1.5, 0, 0)); own:setPosition(at)
      if r.way == 'NS' then own:findMeshes('S_DRESS'):setMaterialsFrom(ac.findMeshes('W_ROW0_DRESS')); own:findMeshes('?'):setShadows(true) end
      if i == 1 then for _, q in ipairs({ 'S_PUMP', 'S_PLANT', 'S_DARK' }) do local m = own:findMeshes(q); say(string.format('row %s %s: %d found, casts shade %s, material %s, shader %s', r.way, q, m:size(), tostring(m:isCastingShadows(1)), tostring(m:materialName(1)), tostring(m:shaderName(1)))) end end end
  end) end end
end

local function hide() for _, f in ipairs(WRITTEN) do try('hide ' .. f, function() world:findMeshes(f):setVisible(false) end) end end
local function kept()
  local old = ac.findNodes('T180B_KEPT'); if old:size() > 0 then say('STARTED AGAIN: the node that was to be kept is still there (' .. old:size() .. ')'); return end
  local k = world:createNode('T180B_KEPT', true); k:loadKN5('stand/pump.kn5'); k:setPosition(vec3(19, 0, -300)); say('the first start: a node that is to be kept stands')
end
local still = 'ones left of an earlier start: ' .. ac.findNodes('T180B_ROW_N1'):size()
try('hide', hide); try('kept', kept); local home; try('home', function() home = world:createNode('T180B_ROW', false) end); if home then local t = clock(); row(home); say(string.format('the row stands, %.1f ms; %s', (clock() - t) * 1000, still)) end

-- ---- the stages ----
local now, root = nil, nil
local function clear() if root then for i = 1, #root do root[i]:dispose() end; root.node:dispose(); root = nil end; hide() end
local function holder() root = setmetatable({ node = world:createNode('T180B_STAGE', false) }, { __index = function(t, k) return function(_, ...) return t.node[k](t.node, ...) end end }); return root end
local DO = {
  nothing = function() end,
  written = function(f) local m = world:findMeshes('W_' .. f .. '_?'); m:setVisible(true); say('written ' .. f .. ': ' .. m:size() .. ' meshes shown') end,
  ini = function(f) local m = world:findMeshes('I_' .. OF[f]:upper()); m:setVisible(true); say('ini ' .. f .. ': ' .. m:size() .. ' meshes shown') end,
  nodes = function(f) nodes(holder(), f, false) end, spheres = function(f) nodes(holder(), f, true) end, made = function(f) made(holder(), f) end,
  heavy = function() local h, t = holder(), clock(); for i = 1, 700 do local one = h:createNode('T180B_HEAVY', false); one:loadKN5('stand/heavy.kn5'); one:setPosition(vec3(i % 30, 0, -200)) end; say(string.format('heavy: 700 copies of one file in %.1f ms', (clock() - t) * 1000)) end,
}
function script.update(dt)
  local e, want = sim.cameraPosition, nil
  if math.abs(e.y - EYE.y) < 0.02 and math.abs(e.z - EYE.z) < 0.02 then local k = (e.x - EYE.x) / 0.05; local i = math.floor(k + 0.5); if math.abs(k - i) < 0.3 then want = STAGES[i + 1] end end
  if want == now then return end
  now = want; try('clear', clear); if want then try(want.way .. ' ' .. want.field, function() DO[want.way](want.field) end) end
end
say(string.format('ready, %.1f ms after its start', (clock() - born) * 1000))
