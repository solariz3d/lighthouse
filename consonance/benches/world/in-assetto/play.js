'use strict';
/* play.js: the app's own script gone through in Lua over a made-up game with a camera, for the tests and for a rehearsal of a whole list (pretend.js, PRETEND_TOUR). No game.
 *   play({ stops, settle, watch }) -> { tour, shots }   tour: what the app wrote (done.json); shots: each picture it asked for: name, the camera's place (x, y, z), still (s it has stood there), leapt (s since it was moved over 500 m at once)
 *   draw(shots, dir, holeOf)       a small JPG for each, a made-up land by the camera's place; holeOf(shot) -> 0 to 1, how much of its width is not there */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), scratch = require('../../../tools/scratch.js');
const { script } = require('./app.js');
const GAME = `
local V = {} V.__index = V V.__sub = function(a, b) return vec3(a.x - b.x, a.y - b.y, a.z - b.z) end
function V:length() return math.sqrt(self.x ^ 2 + self.y ^ 2 + self.z ^ 2) end function V:normalize() local l = math.max(1e-9, self:length()) self.x, self.y, self.z = self.x / l, self.y / l, self.z / l return self end
function vec3(x, y, z) return setmetatable({ x = x or 0, y = y or 0, z = z or 0 }, V) end
NOW, SAVED, SHOTS, OPEN, CAM, WAS, STOOD, LEAPT = 0, {}, {}, {}, nil, nil, 0, -1000
CAR = { position = vec3(0, 5, 0), look = vec3(0, 0, 1), speedKmh = 0, fuel = 30, maxFuel = 60 }
sim = { frame = 9, isInMainMenu = false, timeTotalSeconds = 43200, lightDirection = vec3(0, -1, 0), dayOfYear = 80, isWeatherFXActive = true, fps = 100, cameraClipFar = 20000, isWindowForeground = true }
os.preciseClock = function() return NOW end os.time = function() return math.floor(NOW) end math.pow = math.pow or function(a, b) return a ^ b end
JSON = { stringify = function(t) return t end } io.save = function(name, t) SAVED[name:match('[^/]+$')] = t end ui = { KeyIndex = {}, text = function() end }
local function eye() return CAM and CAM.transform.position or CAR.position end
ac = { getSim = function() return sim end, dirname = function() return '.' end, log = function() end, getCar = function() return CAR end, setAudioVolume = function() end, overrideCameraClipPlanes = function() end, setAppsHidden = function() end, ScreenshotFormat = { JPG = 1 }, shutdownAssettoCorsa = function() end,
  grabCamera = function() CAM = { transform = { position = CAR.position }, dispose = function() CAM = nil end } return CAM end,
  makeScreenshot = function(name, _, back) OPEN[#OPEN + 1] = { name = name:match('([^/]+)%.jpg$'), back = back, due = NOW + SHOT } end }
physics = { allowed = function() return true end, setGentleStop = function() end, setCarPosition = function(_, p) CAR.position = p end }
script = {}
-- one frame: the app acts, then the frame is shown; a picture asked for in it is of this frame, and comes later
function FRAME(s) NOW = NOW + s script.update() local e = eye()
  if not WAS or math.abs(e.x - WAS.x) + math.abs(e.y - WAS.y) + math.abs(e.z - WAS.z) > 1e-6 then if WAS and (e - WAS):length() > 500 then LEAPT = NOW end STOOD = NOW WAS = vec3(e.x, e.y, e.z) end
  local late = {} for _, o in ipairs(OPEN) do if not o.seen then o.seen = true SHOTS[#SHOTS + 1] = { name = o.name, x = e.x, y = e.y, z = e.z, still = NOW - STOOD, leapt = NOW - LEAPT } end if NOW >= o.due then o.back() else late[#late + 1] = o end end OPEN = late end
`;
const TELL = `for _ = 1, 400000 do FRAME(STEP) if SAVED['done.json'] then break end end
  local function j(v) if type(v) == 'table' then local l = {} if #v > 0 or next(v) == nil then for i, w in ipairs(v) do l[i] = j(w) end return '[' .. table.concat(l, ',') .. ']' end for k, w in pairs(v) do l[#l + 1] = '"' .. k .. '":' .. j(w) end return '{' .. table.concat(l, ',') .. '}' end
    if type(v) == 'string' then return '"' .. v:gsub('[\\\\"]', '\\\\%0'):gsub('%c', ' ') .. '"' end if type(v) == 'number' and (v ~= v or v == math.huge or v == -math.huge) then return 'null' end return tostring(v) end
  return j({ tour = SAVED['done.json'] or { why = 'never done' }, shots = SHOTS })`;
/** Lua is wasmoon, found in the scratch folder as the bench track-script finds it */
function lua() { const root = scratch.scratchRoot(), at = process.env.CONSONANCE_WASMOON ? [process.env.CONSONANCE_WASMOON] : fs.readdirSync(root).map((d) => path.join(root, d, 'node_modules', 'wasmoon')), hit = at.find((p) => fs.existsSync(path.join(p, 'package.json'))); if (!hit) throw new Error('wasmoon was not found under ' + root); return new (require(hit).LuaFactory)().createEngine(); }
async function play({ stops, settle = 4, watch = 4, step = 0.01, shot = 0.115 }) {
  const L = await lua(); try { await L.doString(`STEP, SHOT = ${step}, ${shot}\n` + GAME); await L.doString(script({ stops, settle, watch, limit: 1800, hour: 12, far: 20000 })); return JSON.parse(await L.doString(TELL)); } finally { L.global.close(); }
}
const DRAW = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Drawing; $B={param($r,$g,$b) New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb($r,$g,$b))}; $sky=&$B 150 185 215; $sand=&$B 196 160 112; $rock=&$B 150 96 66; $dark=&$B 84 58 46
while(($l=[Console]::In.ReadLine()) -ne $null){ $p=$l.Split('|'); $x=[double]$p[1]; $z=[double]$p[2]; $hole=[double]$p[3]; $i=New-Object Drawing.Bitmap 640,400; $g=[Drawing.Graphics]::FromImage($i); $g.FillRectangle($sky,0,0,640,400); $g.FillRectangle($sand,0,240,640,160)
 for($k=0;$k -lt 7;$k++){ $h=60+50*[Math]::Sin($x/900+$k*1.7)+30*[Math]::Cos($z/700+$k); $q=&{ if($k%2){$rock}else{$dark} }; $g.FillRectangle($q,[single]($k*92),[single](240-$h),[single]90,[single]($h+12)) }
 if($hole -gt 0){ $g.FillRectangle($sky,[single](320-320*$hole),0,[single](640*$hole),400) }; $g.Dispose(); $i.Save($p[0],[Drawing.Imaging.ImageFormat]::Jpeg); $i.Dispose() }`;
function draw(shots, dir, holeOf = () => 0) {
  fs.mkdirSync(dir, { recursive: true }); const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', DRAW], { windowsHide: true, encoding: 'utf8', input: shots.map((s) => [path.join(dir, s.name + '.jpg'), s.x, s.z, holeOf(s)].join('|')).join('\n') + '\n' }); if (r.status !== 0) throw new Error('the pictures were not drawn: ' + r.stderr);
}
module.exports = { play, draw };
