'use strict';
// lua-check.js <bench folder> <luarun.ps1> <work folder> [stops.json]: the app as it is written for the game, run under LuaJIT (the one OBS ships) with a pretend kit. A clock that is
// moved by hand stands in for time. It says whether the text compiles, which steps are gone through, and what is written when the kit fails. It cannot say that the real kit does as its notes say.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [bench, runner, work, list] = process.argv.slice(2).map((p) => path.resolve(p)), { script } = require(path.join(bench, 'app.js'));
const stops = list ? JSON.parse(fs.readFileSync(list, 'utf8')) : [{ name: 'a' }];
const kit = (o) => `local T, saved, calls, menu = 0, {}, {}, ${o.menu ?? 2}
local function hit(k) calls[k] = (calls[k] or 0) + 1 end
local V = {}; V.__index = V; V.__sub = function(a, b) return vec3(a.x - b.x, a.y - b.y, a.z - b.z) end
function V:normalize() local l = math.sqrt(self.x^2 + self.y^2 + self.z^2); if l == 0 then error('no direction') end; self.x, self.y, self.z = self.x / l, self.y / l, self.z / l end
function vec3(x, y, z) assert(type(x) == 'number' and type(y) == 'number' and type(z) == 'number', 'vec3'); return setmetatable({ x = x, y = y, z = z }, V) end
function rgbm(r, g, b, m) assert(m); return { r, g, b, m } end
local sim = setmetatable({ frame = 0, isWindowForeground = true, fps = 100, cameraClipFar = 1 }, { __index = function(_, k) if k == 'isInMainMenu' then return menu > 0 end; error('sim has no ' .. k) end })
local M = {}; M.__index = M; function M:size() return 3 end; function M:setVisible(v) assert(type(v) == 'boolean'); hit(v and 'shown' or 'hidden'); return self end; function M:ensureUniqueMaterials() return self end; function M:setMaterialTexture(t, c) assert(t == 'txDiffuse' and #c == 4); hit('painted'); return self end
ac = { dirname = function() return 'APP' end, getSim = function() return sim end, log = function() end, setAppsHidden = function() end, ScreenshotFormat = { JPG = 2 }, getCar = function() return { position = vec3(1, 2, 3 + (sim.frame % 2) * 0.001), speedKmh = 0 } end,
  grabCamera = function() ${o.noCamera ? "return nil, 'held by another'" : "hit('camera'); return { transform = {}, dispose = function() hit('camera let go') end }"} end, makeScreenshot = function(f, k, cb) assert(f:match('^APP/out/[a-z0-9-]+%.jpg$') and k == 2); hit('picture'); ${o.deaf ? '' : 'cb(nil)'} end,
  findMeshes = function(f) assert(type(f) == 'string'); return setmetatable({}, M) end, getPerformanceCPUAndGPUTime = function() return 4, 6 end, setAudioVolume = function(k, v) assert(k == 'main' and v == 0); hit('silent') end, tryToStart = function() menu = menu - 1; return true end, overrideCameraClipPlanes = function(n, f) assert(n == nil and f > 1); hit('far') end, shutdownAssettoCorsa = function() hit('closed') end }
physics = { allowed = function() return ${o.leave !== false} end, setCarPosition = function(i, p, d) assert(i == 0 and p.x and d.z == 1); hit('car put') end, setGentleStop = function() end }
io.save = function(f, t) assert(f:match('^APP/out/')); saved[#saved + 1] = f:sub(9); calls[f:sub(9)] = t end
local function js(v) if type(v) == 'table' then local o = {}; if #v > 0 then for _, w in ipairs(v) do o[#o + 1] = js(w) end; return '[' .. table.concat(o, ',') .. ']' end; for k, w in pairs(v) do o[#o + 1] = '"' .. k .. '":' .. js(w) end; return '{' .. table.concat(o, ',') .. '}' end; if type(v) == 'string' then return string.format('%q', v):gsub('\\n', 'n') .. '' end; assert(v == v and v ~= math.huge, 'a number that is none'); return tostring(v) end
JSON = { stringify = js }; os.preciseClock = function() return T end; script = {}; ui = { text = function() end }
`;
const drive = `\nlocal n = 0; while not calls['closed'] and n < 200000 do T = T + 0.01; sim.frame = sim.frame + 1; script.update(0.01); n = n + 1 end
local o = { 'after ' .. string.format('%.0f', T) .. ' s' }; for _, k in ipairs({ 'silent', 'far', 'camera', 'camera let go', 'car put', 'hidden', 'shown', 'painted', 'picture', 'closed' }) do o[#o + 1] = k .. ' ' .. (calls[k] or 0) end; return table.concat(o, ', ') .. '\\n' .. (calls['done.json'] or 'NO done.json')`;
let bad = 0; const tour = (o) => ({ settle: 4, watch: 6, far: 20000, limit: 280, stops: o.stops || stops });
for (const [what, o, want] of [['the real list of stops', {}, (d, s) => d.why === 'whole' && d.stops.length === stops.length && d.stops.every((x) => x.time.frames > 500 && Math.abs(x.time.mean - 10) < 0.01 && x.picture === 'taken') && s.includes('closed 1')],
  ['no leave to move the car', { leave: false }, (d, s) => d.why === 'whole' && s.includes('car put 0') && d.stops.some((x) => x.leave === false)], ['the camera is held by another', { noCamera: true, stops: [{ name: 'a', eye: [0, 1, 0], look: [0, 0, 1] }] }, (d) => d.why === 'whole' && /held by another/.test(d.notes[0])],
  ['a picture never answers', { deaf: true, stops: [{ name: 'a' }] }, (d) => d.stops[0].picture === 'no answer in 10 s'], ['the pits menu does not let go', { menu: 1e9, stops: [{ name: 'a' }] }, (d) => /pits menu/.test(d.notes[0]) && d.why === 'whole'],
  ['more stops than time', { stops: Array.from({ length: 60 }, (_, k) => ({ name: 's' + k })) }, (d) => /^out of time/.test(d.why)], ['a stop that looks at itself', { stops: [{ name: 'a', eye: [1, 1, 1], look: [1, 1, 1] }] }, (d) => d.why === 'whole' && /no direction/.test(d.notes[0])]]) {
  const f = path.join(work, 'app-check.lua'); fs.writeFileSync(f, kit(o) + script(tour(o)) + drive); const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', runner, f], { encoding: 'utf8', windowsHide: true }), [said, ...rest] = r.stdout.trim().split(/\r?\n/); let ok = false, why = ''; try { const d = JSON.parse(rest.join('\n')); ok = want(d, said); why = ok ? '' : rest.join('\n').slice(0, 900); } catch (e) { why = r.stdout.slice(0, 900) + e.message; } if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${what}: ${said} ${why}`);
}
process.exitCode = bad ? 1 : 0;
