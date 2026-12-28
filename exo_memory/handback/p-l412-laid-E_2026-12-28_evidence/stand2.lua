-- the second stand trial: made meshes in every way of giving them their paint, and what ten thousand cost. All it finds goes to the log, each line with the track's name in front
local STAGES, EYE, ROW = { --[[STAGES]] }, vec3(--[[EYE]]), { --[[ROW]] }
local PAINT = {
  --[[PAINT]]
}
local clock, sim, born, dir = os.preciseClock, ac.getSim(), os.preciseClock(), ac.dirname()
local function say(text) ac.log('t180b_stand_trial: ' .. text) end
local function try(what, act) local ok, err = pcall(act); if not ok then say('FAILED ' .. what .. ': ' .. tostring(err)) end; return ok end
local world, BLANK = ac.findNodes('trackRoot:yes'), 64998

-- a list of 32 bit numbers
local function numbers(data) return function(i) local a, b, c, d = data:byte(4 * i + 1, 4 * i + 4); local e = (d % 128) * 2 + math.floor(c / 128); if e == 0 then return 0 end; local v = (1 + ((c % 128) * 65536 + b * 256 + a) / 8388608) * 2 ^ (e - 127); return d > 127 and -v or v end end
local function squares(field)
  local data = io.load(dir .. '/stand/' .. field .. '.list'); if not data then error('no list ' .. field) end
  local at, l = numbers(data), {}; local n, o = at(0), 0; o = 1 + n
  for s = 1, n do local own = {}; for k = 1, at(s) do own[k] = { at(o), at(o + 1), at(o + 2), at(o + 3), at(o + 4) }; o = o + 5 end; l[s] = own end
  return l
end

-- ---- the paint, in every way ----
local function words(key, files)
  local p = PAINT[key]; if not p then error('no paint ' .. key) end
  local l = { 'SHADER = ' .. p.shader, 'BLEND_MODE = ' .. (p.cut and 'ALPHA_TEST' or 'OPAQUE'), 'CAST_SHADOWS = 1' }
  for i, q in ipairs(p.pics) do if files then l[#l + 1] = 'RESOURCE_' .. (i - 1) .. ' = ' .. q[1]; l[#l + 1] = 'RESOURCE_FILE_' .. (i - 1) .. " = '" .. dir .. '/stand/' .. q[2] .. "'" else l[#l + 1] = 'RESOURCE_' .. (i - 1) .. ' = ' .. q[1] .. ", 'color::#888'" end end
  for i, q in ipairs(p.props) do l[#l + 1] = 'PROP_' .. (i - 1) .. ' = ' .. q end
  return table.concat(l, '\n'), p
end
local function paint(mesh, way, m, key)
  if way == 'assign' or way == 'whole' or way == 'static' or way == 'altered_assign' then mesh:assignMaterialFrom(m, 1)
  elseif way == 'unique' then mesh:assignMaterialFrom(m, 1); mesh:ensureUniqueMaterials()
  elseif way == 'late' then setTimeout(function() try('late', function() mesh:assignMaterialFrom(m, 1) end) end, 1)
  elseif way == 'set' then mesh:setMaterialsFrom(m)
  elseif way == 'file' then mesh:applyShaderReplacements((words(key, true)))
  elseif way == 'pic' then local text, p = words(key, false); mesh:applyShaderReplacements(text); for _, q in ipairs(p.pics) do mesh:setMaterialTexture(q[1], 'stand/' .. q[2]) end
  end
  mesh:setShadows(true)
end
local OWN_NAME = { named = true, set = true }   -- these are made under the paint's own name

local function shapeOf(root, file) local own = root:createNode('T180B_SHAPE', false); own:loadKN5(file); own:setVisible(false); local m = own:findMeshes('?'); return m, m:getVertices(), m:getIndices(), m:materialName(1) end
-- one mesh out of many copies of a shape. own: x, y, z, yaw, size of each
local function weld(root, name, way, m, V, I, key, own)
  local nv, ni, sv, si = V:size(), I:size(), V.raw, I.raw; local altered = way == 'altered' or way == 'altered_assign'
  local cx, cz = 0, 0; if altered then for _, p in ipairs(own) do cx, cz = cx + p[1] / #own, cz + p[3] / #own end end
  local function set(d, a, x, y, z, c, s, k) local f, n = a.pos, a.normal; d.pos:set(x + k * (f.x * c + f.z * s), y + k * f.y, z + k * (f.z * c - f.x * s)); d.normal:set(n.x * c + n.z * s, n.y, n.z * c - n.x * s); d.uv:set(a.uv) end
  if altered then
    if #own * ni > BLANK then error('more than a blank file holds') end
    local vb = ac.VertexBuffer(BLANK); local dv, o = vb.raw, 0
    for _, p in ipairs(own) do local c, s = math.cos(p[4]), math.sin(p[4]); for i = 0, ni - 1 do set(dv[o + i], sv[si[i]], p[1] - cx, p[2], p[3] - cz, c, s, p[5]) end; o = o + ni end
    for i = o, BLANK - 1 do dv[i].pos:set(0, 0, 0); dv[i].normal:set(0, 1, 0) end
    local t = clock(); local node = root:createNode(name, false); node:setPosition(vec3(cx, 0, cz)); node:loadKN5('stand/blank_' .. (way == 'altered' and key or 't_grey') .. '.kn5'); local mesh = node:findMeshes('BLANK'); if mesh:size() ~= 1 then error('no blank mesh') end
    mesh:alterVertices(vb); if way == 'altered' then mesh:setShadows(true) else paint(mesh, way, m, key) end; return mesh, o, o / 3, (clock() - t) * 1000
  end
  local vb, ib = ac.VertexBuffer(#own * nv), ac.IndicesBuffer(#own * ni); local dv, di, o, q = vb.raw, ib.raw, 0, 0
  for _, p in ipairs(own) do
    local c, s = math.cos(p[4]), math.sin(p[4])
    for i = 0, nv - 1 do if way == 'whole' then dv[o + i] = sv[i] end; set(dv[o + i], sv[i], p[1], p[2], p[3], c, s, p[5]) end
    for i = 0, ni - 1 do di[q + i] = si[i] + o end
    o, q = o + nv, q + ni
  end
  local t = clock(); local mesh = root:createMesh(name, OWN_NAME[way] and key or 'T180B_MADE_' .. way, vb, ib, false, way ~= 'static'); if not mesh then error('no mesh came back') end
  paint(mesh, way, m, key); return mesh, o, q / 3, (clock() - t) * 1000
end

-- what a mesh says of itself: its paint, its picture, one number of it, and its first point as the game holds it
local function ask(act) local ok, v = pcall(act); if not ok then return '?' end; return tostring(v) end
local function tell(what, mesh)
  local v = '?'; pcall(function() local b = mesh:getVertices(); local a = b.raw[0]; v = string.format('%d points, first at %.2f %.2f %.2f, looks %.2f %.2f %.2f, uv %.3f %.3f', b:size(), a.pos.x, a.pos.y, a.pos.z, a.normal.x, a.normal.y, a.normal.z, a.uv.x, a.uv.y) end)
  say(what .. ': material ' .. ask(function() return mesh:materialName(1) end) .. ', shader ' .. ask(function() return mesh:shaderName(1) end) .. ', picture ' .. ask(function() return mesh:getTextureSlotFilename(1, 'txDiffuse') end) .. ', ksAmbient ' .. ask(function() return mesh:getMaterialPropertyValue(1, 'ksAmbient') end) .. ', shade ' .. ask(function() return mesh:isCastingShadows(1) end) .. ', ' .. v)
end
local function dump(what, mesh) say(what .. ' as the patch has it: ' .. ask(function() return (mesh:dumpShaderReplacements():gsub('%s*[\r\n]+%s*', ' | ')):sub(1, 1800) end)) end

local THINGS = { { 'pump', 0 }, { 'plant', 1.5 }, { 'cube', 2.6 } }
local function row(root)
  for _, r in ipairs(ROW) do for _, f in ipairs(THINGS) do try('row ' .. r.way .. ' ' .. f[1], function()
    if r.way == 'written' then local w = world:findMeshes('W_ROW_' .. f[1]:upper()); tell('row written ' .. f[1], w); if f[1] == 'plant' then dump('written plant', w) end return end
    local home = r.way == 'static' and ac.findNodes('staticRoot:yes') or root
    local m, V, I, key = shapeOf(root, 'stand/' .. f[1] .. '.kn5'); if r.way == 'assign' then tell('the file\'s own ' .. f[1], m) end
    local mesh = weld(home, 'T180B_ROW_' .. r.way .. '_' .. f[1], r.way, m, V, I, key, { { r.x + f[2], 0, r.z, 0, 1 } })
    tell('row ' .. r.way .. ' ' .. f[1], mesh); if f[1] == 'plant' and (r.way == 'assign' or r.way == 'file') then dump(r.way .. ' plant', mesh) end
    if r.way == 'late' then setTimeout(function() try('late told', function() tell('row late, after it, ' .. f[1], mesh) end) end, 2) end
  end) end end
  try('four', function() local own = root:createNode('T180B_FOUR', false); own:loadKN5('stand/four.kn5'); own:setPosition(vec3(--[[FOUR]])) end)
end

-- ---- the stages: made once each, and thrown away when the eye goes on ----
local function matrix(p) local c, s, k = math.cos(p[4]), math.sin(p[4]), p[5]; return mat4x4(vec4(c * k, 0, -s * k, 0), vec4(0, k, 0, 0), vec4(s * k, 0, c * k, 0), vec4(p[1], p[2], p[3], 1)) end
local function made(root, how, field)
  local t0 = clock(); local m, V, I, key = shapeOf(root, 'stand/plant.kn5'); local most, n, points, faces, given = math.floor(how == 'altered' and BLANK / I:size() or 32000 / V:size()), 0, 0, 0, 0; local first
  for _, own in ipairs(squares(field)) do for i = 1, #own, most do local part = {}; for k = i, math.min(#own, i + most - 1) do part[#part + 1] = own[k] end; n = n + 1; local mesh, a, b, c = weld(root, 'T180B_MADE_' .. n, how, m, V, I, key, part); first = first or mesh; points, faces, given = points + a, faces + b, given + c end end
  say(string.format('made %s of %s: %d meshes, %d points, %d triangles in %.1f ms, %.1f of them handed to the game', how, field, n, points, faces, (clock() - t0) * 1000, given)); tell('its first, when all stand', first)
end
local switched, BUDGET, sims = nil, 20, '?'
local function wild(root, how, field)
  local t0 = clock(); local own, meshes, at = root:createNode('T180B_SHAPE', false), {}, numbers(io.load(dir .. '/stand/' .. field .. '.list')); own:loadKN5('stand/' .. field .. '.kn5'); own:setVisible(false)
  local o, shapes = 1, {}; for s = 1, at(0) do local parts = {}; local n = at(o); o = o + 1; for k = 1, n do parts[k] = { from = at(o), to = at(o + 1), shade = at(o + 2) == 1, name = string.format('SHAPE_%04d_%d_%d', s - 1, math.floor(at(o + 3) / 10), at(o + 3) % 10), key = at(o) .. ',' .. at(o + 1) .. ',' .. at(o + 4) }; o = o + 5 end; shapes[s] = parts end
  local list = {}; local n = at(o); o = o + 1; for q = 1, n do local s = { x = at(o), z = at(o + 1), runs = {} }; local r = at(o + 2); o = o + 3; for k = 1, r do s.runs[k] = { at(o) + 1, at(o + 1) }; o = o + 2 end; list[q] = s end
  local all, named = own:findMeshes('?'), {}; for i = 1, #all do local m = all:at(i); named[m:name()] = m end
  for s = 1, #shapes do for _, p in ipairs(shapes[s]) do local m = named[p.name]; if not m then error('no mesh ' .. p.name) end; p.m = m; p.paint = m:materialName(1); local V, I = m:getVertices(), m:getIndices(); p.V, p.I, p.nv, p.ni, p.sv, p.si = V, I, V:size(), I:size(), V.raw, I.raw end end
  local stood, points, faces, made, line, done = 0, 0, 0, 0, o, 0; switched = {}
  for _, s in ipairs(list) do
    if clock() - t0 > BUDGET then break end
    local open, todo = {}, {}
    for _, run in ipairs(s.runs) do for k = 1, run[2] do for _, p in ipairs(shapes[run[1]]) do local w = open[p.key]; if not w or w.nv + p.nv > 60000 then w = { nv = 0, ni = 0, p = p }; open[p.key] = w; todo[#todo + 1] = w end; w[#w + 1] = p; w[#w + 1] = line; w.nv, w.ni = w.nv + p.nv, w.ni + p.ni end; line = line + 13; stood = stood + 1 end end
    for _, w in ipairs(todo) do
      local vb, ib = ac.VertexBuffer(w.nv), ac.IndicesBuffer(w.ni); local dv, di, v, x = vb.raw, ib.raw, 0, 0
      for e = 1, #w, 2 do
        local p, r = w[e], w[e + 1]; local px, py, pz, a, b, c, d, sx, sy, sz, pu, pv = at(r), at(r + 1), at(r + 2), at(r + 3), at(r + 4), at(r + 5), at(r + 6), at(r + 7), at(r + 8), at(r + 9), at(r + 11), at(r + 12)
        local r0, r1, r2, r3, r4, r5, r6, r7, r8 = 1 - 2 * (b * b + c * c), 2 * (a * b - c * d), 2 * (a * c + b * d), 2 * (a * b + c * d), 1 - 2 * (a * a + c * c), 2 * (b * c - a * d), 2 * (a * c - b * d), 2 * (b * c + a * d), 1 - 2 * (a * a + b * b)
        local sv, si = p.sv, p.si
        for q = 0, p.nv - 1 do local f, g = sv[q], dv[v + q]; local fp, fn = f.pos, f.normal; local x1, y1, z1, nx, ny, nz = fp.x * sx, fp.y * sy, fp.z * sz, fn.x / sx, fn.y / sy, fn.z / sz
          g.pos:set(px + r0 * x1 + r1 * y1 + r2 * z1, py + r3 * x1 + r4 * y1 + r5 * z1, pz + r6 * x1 + r7 * y1 + r8 * z1); local mx, my, mz = r0 * nx + r1 * ny + r2 * nz, r3 * nx + r4 * ny + r5 * nz, r6 * nx + r7 * ny + r8 * nz; local len = math.max(1e-9, math.sqrt(mx * mx + my * my + mz * mz)); g.normal:set(mx / len, my / len, mz / len); g.uv:set(f.uv); g.uv.x, g.uv.y = g.uv.x + pu, g.uv.y - pv end
        for q = 0, p.ni - 1 do di[x + q] = si[q] + v end; v, x = v + p.nv, x + p.ni
      end
      made = made + 1; local mesh = root:createMesh('T180B_WILD_' .. made, OWN_NAME[how] and w.p.paint or 'T180B_MADE_' .. how, vb, ib, false, true); if not mesh then error('no mesh came back') end; paint(mesh, how, w.p.m, w.p.paint); mesh:setShadows(w.p.shade); points, faces = points + w.nv, faces + w.ni / 3
      switched[#switched + 1] = { mesh = mesh, x = s.x, z = s.z, from = w.p.from, to = w.p.to, on = true }
    end
    done = done + 1
  end
  say(string.format('wild %s: %d copies, %d of %d squares, %d meshes, %d points, %d triangles in %.1f ms%s', how, stood, done, #list, made, points, faces, (clock() - t0) * 1000, done < #list and '; STOPPED, its time was over' or ''))
end
-- a made mesh knows no distances: each is shown between its two, measured to its square's middle
local function far(e) for _, s in ipairs(switched) do local d = math.sqrt((e.x - s.x) ^ 2 + e.y ^ 2 + (e.z - s.z) ^ 2); local on = d >= s.from and d < s.to; if on ~= s.on then s.on = on; s.mesh:setVisible(on) end end end

-- ---- what is given to do beside, so that a rate that is held does not hide a cost ----
local WAIT, GOAL, wait, layers, veil, frames, passed, setting = 0.006, 0.0095, 0, 0, {}, 0, 0, false
local function load(kind) wait = kind == 'cpu' and WAIT or 0; for i, v in ipairs(veil) do v:setVisible(kind == 'card' and i <= layers) end end
local function set(dt) frames, passed = frames + 1, passed + dt; if frames < 4 then return end; local mean = passed / frames; frames, passed = 0, 0; if mean < GOAL and layers < #veil then layers = layers + 1; veil[layers]:setVisible(true) else setting = false; say(string.format('the card\'s own work is set: %d of %d panes, a frame of %.1f ms', layers, #veil, mean * 1000)) end end

local root, now, sums, since = nil, nil, nil, 0
local function hide() for _, f in ipairs({ 'W_plant_10000_?', 'I_PLANT', 'I_PUMP' }) do world:findMeshes(f):setVisible(false) end end
local function clear() switched = nil; if root then root:dispose(); root = nil end; hide() end
local function shown(f, what) local m = world:findMeshes(f); m:setVisible(true); say(what .. ': ' .. m:size() .. ' meshes shown') end
local DO = {
  nothing = function() end, set = function() layers, frames, passed, setting = 0, 0, 0, true end,
  written = function(s) shown('W_' .. s.field .. '_?', 'written ' .. s.field) end, ini = function(s) shown(s.field == 'plant_10000' and 'I_PLANT' or 'I_PUMP', 'ini ' .. s.field) end,
  nodes = function(s) root = world:createNode('T180B_STAGE', false); local t, n = clock(), 0; for _, own in ipairs(squares(s.field)) do for _, p in ipairs(own) do local one = root:createNode('T180B_ONE', false); one:loadKN5('stand/plant.kn5'); one:getTransformationRaw():set(matrix(p)); n = n + 1 end end; say(string.format('nodes: %d stood in %.1f ms', n, (clock() - t) * 1000)) end,
  made = function(s) root = world:createNode('T180B_STAGE', false); made(root, s.how, s.field) end, wild = function(s) root = world:createNode('T180B_STAGE', false); wild(root, s.how, s.field) end,
}
local function nameOf(s) return s.way .. ' ' .. s.how .. ' ' .. s.field .. ' ' .. s.load end
local function report() if now and sums and sums.n > 0 then say(string.format('cost %s: %d frames, %.2f ms each; the kit says processor %.2f, card %.2f, cpuTime %.2f, held at %s; wait %.1f, panes %d', nameOf(now), sums.n, 1000 * sums.dt / sums.n, sums.c / sums.n, sums.g / sums.n, sums.t / sums.n, tostring(sims), wait * 1000, now.load == 'card' and layers or 0)) end; sums = nil end
function script.update(dt)
  local e, want = sim.cameraPosition, nil
  if math.abs(e.y - EYE.y) < 0.02 and math.abs(e.z - EYE.z) < 0.02 then local k = (e.x - EYE.x) / 0.05; local i = math.floor(k + 0.5); if math.abs(k - i) < 0.3 then want = STAGES[i + 1] end end
  if want ~= now then
    report(); local was = now; now = want; setting = false
    -- the same things under the other load stay as they stand
    if not (want and was and want.way == was.way and want.how == was.how and want.field == was.field) then try('clear', clear); if want then try(nameOf(want), function() DO[want.way](want) end) end end
    try('load', function() load(want and want.load) end); sums = { n = 0, dt = 0, c = 0, g = 0, t = 0 }; since = clock(); return
  end
  if not want then return end
  if switched then far(e) end
  if setting then set(dt) end
  if wait > 0 then local till = clock() + wait; while clock() < till do end end
  if clock() - since > 1.5 and sums then sums.n, sums.dt = sums.n + 1, sums.dt + dt; pcall(function() local c, g = ac.getPerformanceCPUAndGPUTime(); sums.c, sums.g = sums.c + c, sums.g + g end); pcall(function() sums.t = sums.t + sim.cpuTime; sims = sim.fpsCapped end) end
end

try('panes', function() local l = world:findMeshes('VEIL_?'); for i = 1, #l do veil[i] = l:at(i) end; load(nil) end)
try('hide', hide)
local function theRow() try('row', function() local home, t = world:createNode('T180B_ROW', false), clock(); row(home); say(string.format('the row stands, %.1f ms', (clock() - t) * 1000)) end) end
local rowStands = false
local eachFrame = script.update
function script.update(dt) if not rowStands and sim.cameraPosition.z < -200 then rowStands = true; theRow() end; eachFrame(dt) end
-- what models.ini stood in one size gets a size of its own from here, once: the first is left as it is
try('sized', function()
  local SIZES, l = { { 1, 1, 1 }, { 0.6, 0.6, 0.6 }, { 1.4, 1.4, 1.4 }, { 0.8, 1.5, 1.2 } }, world:findMeshes('I_SIZED'); say('sized: ' .. #l .. ' stand')
  for i = 1, #l do try('sized ' .. i, function()
    local one = l:at(i):getParent(); local m, w = one:getTransformationRaw(), one:getWorldTransformationRaw(); local k = math.floor((w.row4.x + 160) / 3.2 + 0.5) + 1; local s = SIZES[k]; if not s then error('it stands at x ' .. tostring(w.row4.x)) end
    local was = string.format('%.2f %.2f %.2f', m.row1.x, m.row1.z, m.row4.x); for q, row in ipairs({ m.row1, m.row2, m.row3 }) do row.x, row.y, row.z = row.x * s[q], row.y * s[q], row.z * s[q] end
    say(string.format('sized %d: node %s, %s in it, was %s, now %.2f %.2f %.2f, in the world at %.2f', k, ask(function() return one:name() end), ask(function() return one:getChildrenCount() end), was, m.row1.x, m.row1.z, m.row4.x, one:getWorldTransformationRaw().row4.x))
  end) end
end)
try('wind', function() tell('wind moves', world:findMeshes('W_WIND_MOVES')); tell('wind still', world:findMeshes('W_WIND_STILL')); say('wind ' .. ask(function() return sim.windSpeedKmh end) .. ' km/h') end)
say(string.format('ready, %.1f ms after its start; %d panes', (clock() - born) * 1000, #veil))
