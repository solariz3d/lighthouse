-- scene.lua: the part of the game a script that works on the scene talks to: nodes, meshes and their points, as the patch's own reference says them (ac_track_script/lib.lua). NAME, TOLD, FRAME and the calls of run.js
-- (SCAN, EXISTS, SIZE, OPEN, POINTS, KEEP, RAY) are set before it. A call that is not here stops the script and is named. A node's place in the world is what it was at the end of the last frame, as in the game.
local function V3(x, y, z) return setmetatable({ x = x or 0, y = y or 0, z = z or 0 }, VEC) end
VEC = { __index = {} } local v = VEC.__index
function v:set(a, b, c) if type(a) == 'table' then self.x, self.y, self.z = a.x, a.y, a.z else self.x, self.y, self.z = a, b, c end return self end
function v:length() return math.sqrt(self.x * self.x + self.y * self.y + self.z * self.z) end
function v:distance(o) return (self - o):length() end
function v:clone() return V3(self.x, self.y, self.z) end
VEC.__add = function(a, b) return V3(a.x + b.x, a.y + b.y, a.z + b.z) end VEC.__sub = function(a, b) return V3(a.x - b.x, a.y - b.y, a.z - b.z) end
VEC.__mul = function(a, b) if type(b) == 'number' then return V3(a.x * b, a.y * b, a.z * b) elseif type(a) == 'number' then return b * a end return V3(a.x * b.x, a.y * b.y, a.z * b.z) end
VEC.__div = function(a, b) return V3(a.x / b, a.y / b, a.z / b) end
vec3 = V3
vec2 = function(x, y) return { x = x or 0, y = y or 0 } end
vec4 = function(x, y, z, w) return { x = x, y = y, z = z, w = w } end
rgbm = function(r, g, b, m) return { r = r, g = g, b = b, mult = m } end

local M4 = {} M4.__index = M4
function mat4x4(a, b, c, d) return setmetatable({ row1 = a, row2 = b, row3 = c, row4 = d }, M4) end
local ROWS, COLS = { 'row1', 'row2', 'row3', 'row4' }, { 'x', 'y', 'z', 'w' }
local function flat(m) local r = {} for i, k in ipairs(ROWS) do for j, c in ipairs(COLS) do r[4 * i + j - 4] = m[k][c] end end return r end
local function full(r) return mat4x4(vec4(r[1], r[2], r[3], r[4]), vec4(r[5], r[6], r[7], r[8]), vec4(r[9], r[10], r[11], r[12]), vec4(r[13], r[14], r[15], r[16])) end
local function one() return full({ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 }) end
M4.identity = one
function M4:set(o) for _, k in ipairs(ROWS) do self[k] = vec4(o[k].x, o[k].y, o[k].z, o[k].w) end return self end
function M4:clone() return one():set(self) end
function M4:mul(o) local a, b, r = flat(self), flat(o), {} for i = 0, 3 do for j = 1, 4 do local s = 0 for k = 0, 3 do s = s + a[4 * i + k + 1] * b[4 * k + j] end r[4 * i + j] = s end end return full(r) end
function M4:transformPoint(p) local a, b, c, d = self.row1, self.row2, self.row3, self.row4 return V3(p.x * a.x + p.y * b.x + p.z * c.x + d.x, p.x * a.y + p.y * b.y + p.z * c.y + d.y, p.x * a.z + p.y * b.z + p.z * c.z + d.z) end
function M4:transformVector(p) local a, b, c = self.row1, self.row2, self.row3 return V3(p.x * a.x + p.y * b.x + p.z * c.x, p.x * a.y + p.y * b.y + p.z * c.y, p.x * a.z + p.y * b.z + p.z * c.z) end
function M4:inverse()
  local a, b, c, d = self.row1, self.row2, self.row3, self.row4 local x, y, z = b.y * c.z - b.z * c.y, b.z * c.x - b.x * c.z, b.x * c.y - b.y * c.x local det = a.x * x + a.y * y + a.z * z if det == 0 then error('a matrix with no way back') end
  local r = mat4x4(vec4(x / det, (a.z * c.y - a.y * c.z) / det, (a.y * b.z - a.z * b.y) / det, 0), vec4(y / det, (a.x * c.z - a.z * c.x) / det, (a.z * b.x - a.x * b.z) / det, 0), vec4(z / det, (a.y * c.x - a.x * c.y) / det, (a.x * b.y - a.y * b.x) / det, 0), vec4(0, 0, 0, 1))
  local t = r:transformVector(V3(d.x, d.y, d.z)) r.row4 = vec4(-t.x, -t.y, -t.z, 1) return r
end

-- things: { name, mesh = the number run.js knows its points by, or nil, own = its matrix, world = as of the last frame, kids, up, shown, clear, paint, colour }
local ALL = {} local TOP = { name = 'top', own = one(), world = one(), kids = {}, shown = true }
local R = {} local REF = {}
local function ref(list) return setmetatable({ list = list }, REF) end
REF.__len = function(s) return #s.list end
REF.__index = function(_, k) if R[k] then return R[k] end error('the scene of this bench has no ' .. tostring(k), 2) end
local function hang(t, up) t.kids, t.up, t.shown = t.kids or {}, up, t.shown ~= false up.kids[#up.kids + 1] = t ALL[#ALL + 1] = t return t end
local function each(t, f) f(t) for _, k in ipairs(t.kids) do each(k, f) end end
local function fits(name, filter) local p = '^' .. filter:gsub('[%^%$%(%)%%%.%[%]%*%+%-]', '%%%0'):gsub('%?', '.*') .. '$' return name:find(p) ~= nil end
local function found(from, filter, mesh) local l = {} for _, t in ipairs(from) do for _, k in ipairs(t.kids) do each(k, function(q) if (q.mesh ~= nil) == mesh and fits(q.name, filter) then l[#l + 1] = q end end) end end return ref(l) end
local function first(s) return s.list[1] or error('nothing is in this reference', 3) end
local function meshes(s) local l = {} for _, t in ipairs(s.list) do each(t, function(q) if q.mesh then l[#l + 1] = q end end) end return l end
-- a file's things: a line each, depth, kind, number, clear, paint, sixteen numbers, name
function load_into(up, path, filter)
  local at, n = { [0] = up }, 0
  for line in OPEN(path):gmatch('[^\n]+') do
    local depth, kind, id, clear, paint, m, name = line:match('^(%d+) (%a+) (%-?%d+) (%d) ([^\t]*)\t([^\t]*)\t(.*)$') depth = tonumber(depth)
    local t = { name = name } if kind == 'mesh' then t.mesh, t.clear, t.paint = tonumber(id), clear == '1', paint else local r = {} for x in m:gmatch('%S+') do r[#r + 1] = tonumber(x) end t.own, t.world = full(r), one() end
    at[depth + 1] = hang(t, at[depth]) n = n + 1
  end
  return n
end
function R:at(i) return ref({ self.list[i] }) end
function R:size() return #self.list end
function R:name(i) return self.list[i or 1].name end
function R:getParent() return ref({ first(self).up }) end
function R:findNodes(f) return found(self.list, f, false) end
function R:findMeshes(f) return found(self.list, f, true) end
function R:createNode(name) return ref({ hang({ name = name, own = one(), world = one() }, first(self)) }) end
local LATER = {}
local function wants(p) return type(p) == 'string' and p or p.filename end
function R:loadKN5(p) load_into(first(self), wants(p)) return self end
function R:loadKN5Async(p, done) local up = first(self) LATER[#LATER + 1] = { at = FRAME + 2, act = function() local ok, why = pcall(load_into, up, wants(p)) if ok then done(nil, ref({ up })) else done(tostring(why)) end end } end
function R:loadKN5LODAsync(p, _, done) return R.loadKN5Async(self, p, done) end
function R:getTransformationRaw() local t = first(self) if not t.own then error('a mesh has no matrix of its own') end return t.own end
function R:getWorldTransformationRaw() local t = first(self) if not t.own then error('a mesh has no matrix of its own') end return t.world:clone() end
function R:setRotation(axis, angle)   -- about the upright only
  if axis.x ~= 0 or axis.z ~= 0 then error('this bench turns things about the upright only') end local c, s = math.cos(angle), math.sin(angle) local o = first(self).own o.row1, o.row2, o.row3 = vec4(c, 0, -s, 0), vec4(0, 1, 0, 0), vec4(s, 0, c, 0) return self end
function R:setVisible(on) for _, t in ipairs(self.list) do t.shown = on and true or false end return self end
function R:dispose() for _, t in ipairs(self.list) do local l = t.up.kids for i = #l, 1, -1 do if l[i] == t then table.remove(l, i) end end each(t, function(q) q.gone = true end) end self.list = {} end
for _, k in ipairs({ 'setShadows', 'excludeFromCubemap', 'ensureUniqueMaterials', 'applySkin', 'storeCurrentTransformation' }) do R[k] = function(self) return self end end
function R:isTransparent(i) return self.list[i or 1].clear == true end
function R:materialName(i) return self.list[i or 1].paint end
function R:setMaterialTexture(slot, to) if slot == 'txDiffuse' and type(to) == 'table' and to.r then for _, t in ipairs(self.list) do t.colour = { to.r, to.g, to.b } end end return self end
function R:setMaterialsFrom(o) local s = first(o) for _, t in ipairs(self.list) do t.colour, t.painted, t.paint = s.colour, true, s.paint end return self end
-- what a mesh's points are, as a string of 32 bytes each; to: another way for them
local function whole(id) local s = POINTS(id) return s end
function R:getLocalAABB() local lo, hi = V3(1e9, 1e9, 1e9), V3(-1e9, -1e9, -1e9)
  local function go(t, m) if t.mesh then local x0, y0, z0, x1, y1, z1 = BOX(t.mesh, table.concat(flat(m), ' ')):match('(%S+) (%S+) (%S+) (%S+) (%S+) (%S+)') lo:set(math.min(lo.x, tonumber(x0)), math.min(lo.y, tonumber(y0)), math.min(lo.z, tonumber(z0))) hi:set(math.max(hi.x, tonumber(x1)), math.max(hi.y, tonumber(y1)), math.max(hi.z, tonumber(z1))) end for _, k in ipairs(t.kids) do go(k, k.own and k.own:mul(m) or m) end end
  for _, t in ipairs(self.list) do go(t, one()) end return lo, hi, #meshes(self) end
local function buffer(n, make) local r = {} for i = 0, n - 1 do r[i] = make(i) end return { raw = r, size = function() return n end } end
function R:getVertices() local t = meshes(self)[1] if not t then return nil end local s = whole(t.mesh) return buffer(#s // 32, function(i) local a, b, c, d, e, f, g, h = string.unpack('<ffffffff', s, 32 * i + 1) return { pos = V3(a, b, c), normal = V3(d, e, f), uv = vec2(g, h) } end) end
function R:getIndices() local t = meshes(self)[1] if not t then return nil end local s = CORNERS(t.mesh) return buffer(#s // 2, function(i) return (string.unpack('<H', s, 2 * i + 1)) end) end
function R:createMesh(name, paint, V, I)
  local n, k, p, x, top = V:size(), I:size(), {}, {}, 0 if n > 65535 then error(n .. ' points in one mesh') end
  for i = 0, n - 1 do local q = V.raw[i] for _, w in ipairs({ q.pos.x, q.pos.y, q.pos.z, q.normal.x, q.normal.y, q.normal.z }) do if w ~= w or math.abs(w) > 1e6 then error('a point of ' .. name .. ' is nowhere') end end p[i + 1] = string.pack('<ffffffff', q.pos.x, q.pos.y, q.pos.z, q.normal.x, q.normal.y, q.normal.z, q.uv.x, q.uv.y) end
  for i = 0, k - 1 do x[i + 1] = string.pack('<H', I.raw[i]) top = math.max(top, I.raw[i]) end if top >= n then error('a corner of ' .. name .. ' past its last point') end
  return ref({ hang({ name = name, mesh = KEEP(name, table.concat(p), table.concat(x)), clear = false, paint = paint, made = true }, first(self)) })
end
function R:alterVertices() error('alterVertices changes a shape other cars may share: the game keeps one copy (DEDUPLICATE_MESHES)') end
function R:boundingSphere(i) local x, y, z, r = BALL(self.list[i or 1].mesh):match('(%S+) (%S+) (%S+) (%S+)') return V3(tonumber(x), tonumber(y), tonumber(z)), tonumber(r) end
function R:raycast(ray) local t = first(self) return RAY(t.mesh, table.concat(flat(t.up.world), ' '), ray.o.x, ray.o.y, ray.o.z, ray.d.x, ray.d.y, ray.d.z) end
render = { createRay = function(o, d) return { o = o:clone(), d = d:clone() } end }

FRAME = 0
local eye = V3(0, 2, 0) local sim = { cameraPosition = eye, gameTime = 0, dt = 0 }
ac = setmetatable({ log = function(...) local l = {} for _, x in ipairs({ ... }) do l[#l + 1] = tostring(x) end TOLD(table.concat(l, ' ')) end, getSim = function() return sim end, FolderID = setmetatable({}, { __index = function(_, k) return k end }), getFolder = function(k) return FOLDER(k) end, dirname = function() return FOLDER('script') end,
  findNodes = function(f) if f == 'trackRoot:yes' then return ref({ TOP }) end return found({ TOP }, f, false) end, findMeshes = function(f) return found({ TOP }, f, true) end }, { __index = function(_, k) error('the scene of this bench has no ac.' .. tostring(k), 2) end })
io.scanDir = function(d, f) local l = {} for x in SCAN(d, f or '*'):gmatch('[^\n]+') do l[#l + 1] = x end return l end
io.dirExists = function(d) return EXISTS(d, true) end io.fileExists = function(d) return EXISTS(d, false) end io.fileSize = function(f) return SIZE(f) end
script = {}
local function settle(t, m) if t.own then t.world = t.own:mul(m) m = t.world end for _, k in ipairs(t.kids) do settle(k, m) end end
function READY(files) for f in files:gmatch('[^\n]+') do load_into(TOP, f) end settle(TOP, one()) end
function STEP(dt, x, y, z)
  FRAME, sim.gameTime, sim.dt = FRAME + 1, sim.gameTime + dt, dt eye:set(x, y, z)
  local due = {} for i = #LATER, 1, -1 do if LATER[i].at <= FRAME then due[#due + 1] = table.remove(LATER, i) end end for i = #due, 1, -1 do due[i].act() end
  if script.update then script.update(dt) end settle(TOP, one())
end
-- what is seen at the end: number, whether a script made it, its paint's colour, matrix, name
function SCENE() local l = {} local function go(t, m, loaded) if t.mesh and t.shown then l[#l + 1] = table.concat({ t.mesh, t.made and 'made' or 'read', t.made and not t.painted and 'bare' or t.colour and table.concat(t.colour, ',') or '-', table.concat(flat(m), ' '), t.name }, '\t') end for _, k in ipairs(t.kids) do go(k, k.own and k.own:mul(m) or m) end end go(TOP, one()) return table.concat(l, '\n') end
