const fs=require('fs'),f='Z:/consonance/b-d1002/pace/driver/brain/coach/src/coach.lua'
let s=fs.readFileSync(f,'utf8')
if(s.includes('COACH_JIT'))throw Error('in already')
s=s.replace("local ffi = require('ffi')",`local ffi = require('ffi')
local JIT, seen, asks = os.getenv('COACH_JIT') or 'base', { start = 0, stop = 0, abort = 0, flush = 0 }, 0
if JIT == 'big' then require('jit.opt').start('maxmcode=65536', 'sizemcode=1024', 'maxtrace=60000', 'maxside=1000', 'maxsnap=2000') end
if JIT == 'off' then jit.off() end
jit.attach(function(what) seen[what] = (seen[what] or 0) + 1 end, 'trace')
local function count() asks = asks + 1; if asks % 5000 == 0 then io.stderr:write(string.format('JIT %s %s asks %d start %d stop %d abort %d flush %d\\n', jit.version, JIT, asks, seen.start, seen.stop, seen.abort, seen.flush)) end end`)
s=s.replace("function answer(_, numbers)\n","function answer(_, numbers)\n  count()\n").replace("function answer(_, numbers)\r\n","function answer(_, numbers)\r\n  count()\r\n")
if(!/\n  count\(\)/.test(s))throw Error('count not in')
fs.writeFileSync(f,s)
