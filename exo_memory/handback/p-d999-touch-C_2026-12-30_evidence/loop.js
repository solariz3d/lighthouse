// the flight closed: from the state the car left with (or the table's), the module's own override law step by step, down to the touch
// node loop.js <lua body file>
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');const root='C:/consonance-scratch/c-d994/';const q=t=>'[==[\n'+t+']==]',src=p=>q(fs.readFileSync(root+p,'latin1'));
const W='Z:/consonance/e-d998/whole/',cars={th:['t80o','thunderhead_raceway__no_dogbowls'],sk:['s60','sakura_speedway']};const D=W+'t80o/cars/e_d998_t80o/data/';const f=n=>q(fs.readFileSync(D+n,'latin1'));
const ln=(k,w)=>{const[c,I]=cars[k];return q(fs.readFileSync(`${W}${c}/cars/e_d998_${c}/data/t180_${w}_${I}.csv`,'latin1'))};
const AIR=process.env.AIR||'driver/real/t180_air.lua',JMP=process.env.JMP||'driver/jump/t180_jump.lua';
const lua=`local function mod(t,n) return assert(loadstring(t,n))() end
local files={${['aero.ini','car.ini',...fs.readdirSync(D).filter(n=>/AOA.*lut$/.test(n))].map(n=>'["'+n+'"]='+f(n)).join(',')}}
local AirM,JumpM,kicks=mod(${src(AIR)},'air'),mod(${src(JMP)},'jump'),mod(${src('driver/jump/t180_jump_kicks.lua')},'kicks')
local jetT=mod(${f('car_config.lua')},'cfg').turbojet
local CAR=${q(fs.readFileSync('Z:/consonance/a-d997/can/t180_car.txt','latin1'))}
local out={} function say(...) out[#out+1]=string.format(...) end
function make(line,up) return AirM.new{Jump=JumpM,kicks=kicks,car=files,jet=jetT,stab=-3,line=line,up=up,figures=CAR} end
TH=make(${ln('th','profile')},${ln('th','up')}) SK=make(${ln('sk','profile')},${ln('sk','up')})
Air=AirM
-- closed: s = the state at the lip; the module's own looks at 3 ms, air from 0.03 s on. -> clear, past, nose, down, t, pressed
function closed(A,at,s0,wait)
  local j,s=A.jump,{} for k,v in pairs(s0) do s[k]=v end s.t=0 j:begin(at,'x')
  local slope,a=math.tan(math.rad(at.slope)),math.rad(at.slope) local clear,press,p0=nil,false,0
  while s.t<4 do local z,y=s.z,s.y
    if s.t>(wait or .03) then press=j:air(s,.003) end
    j:step(s,press,.003,z>=at.gap and y+at.drop-(z-at.gap)*slope or nil) if press then p0=p0+.003 end
    local under=.41+2.04*math.abs(math.sin(math.rad(s.pitch-at.slope)))
    if not clear and s.z>=at.gap then clear=s.y+at.drop-under end
    if s.z>=at.gap and s.y<=-at.drop+(s.z-at.gap)*slope+under then break end
    if s.y<-at.drop-40 then break end end
  return clear or -1,s.z-at.gap,s.pitch-at.slope,-(s.vy*math.cos(a)-s.vz*math.sin(a)),s.t,p0 end
${fs.readFileSync(process.argv[2],'utf8')}
return table.concat(out,'\\n')`;
const t=path.join(os.tmpdir(),'loop_'+process.pid+'.lua');fs.writeFileSync(t,lua,'latin1');try{console.log(execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',root+'harness/tools/luarun.ps1',t],{encoding:'utf8',maxBuffer:1e8,windowsHide:true}).trim())}finally{fs.unlinkSync(t)}
