// a drive's rows given to the feet's rule for the gears: node replay.cjs <feet.lua> <HOLD 0|1> <x.tsv> <data folder>
const fs=require('fs'),path=require('path'),cp=require('child_process'),[,,feet,hold,tsv,data]=process.argv
const l=fs.readFileSync(tsv,'utf8').trim().split(/\r?\n/),at={};l[0].split('\t').forEach((k,i)=>{if(!(k in at))at[k]=i})
const K=['t','row','v','nose','gear','rpm','p_brake','load0','load1','load2','load3']
const R=l.slice(1).map(x=>{x=x.split('\t');return K.map(k=>x[at[k]]).join(' ')}).join('\n')
const q=s=>'[====[\n'+s+']====]',D=['engine.ini','drivetrain.ini','brakes.ini','car.ini','tyres.ini','power.lut'].map(f=>`['${f}']=${q(fs.readFileSync(path.join(data,f),'latin1'))}`).join(',')
const air=fs.readFileSync(path.join(data,fs.readdirSync(data).find(f=>/^t180_profile_/.test(f))),'utf8').trim().split(/\r?\n/).slice(1).map((l,i)=>[i,+l.split(',')[7]]),lips=air.filter(a=>a[1]).map(a=>`[${a[0]}]=1`).join(',')
const src=`local F=assert(loadstring(${q(fs.readFileSync(feet,'latin1').replace(/\r/g,''))}))()
local f=F.new({${D},set={HOLD=${hold}}}) local free=setmetatable({},{__index=function() return 1e3 end}) local w={line={n=${air.length},air={${lips}}},n=${air.length}}
local R={} for x in (${q(R)}):gmatch('[^\\n]+') do local r={} for n in x:gmatch('%S+') do r[#r+1]=tonumber(n) end R[#R+1]=r end
local out,own,tillT,v0,a0,t0,to={},nil,0,0,0,0,nil          -- own: the gear it has where it parted from the record, else nil
for i=1,#R-1 do local r,q=R[i],R[i+1]
 for j=0,3 do local k=j/4 local function m(c) return r[c]+(q[c]-r[c])*k end
  local v,g,rpm=m(3),r[5],m(6)
  if own then local held=r[1]+j*.003-t0 v=held<.35 and math.max(v,v0+a0*held) or v g=own rpm=math.min(f.limiter,v/f:perRev(own)) if to then if r[1]+j*.003>=tillT then own,to=to,nil g=own rpm=math.min(f.limiter,v/f:perRev(own)) else g=0 end end end
  if own and not to and r[5]==own then own=nil end
  local s={v=v,slide=-m(4),gear=g,rpm=rpm,load={[0]=m(8),m(9),m(10),m(11)},ground=0,row=r[2],boost=1} for c=0,3 do if s.load[c]>0 then s.ground=s.ground+1 end end
  f.brake,f.count,f.airS=r[7],0,s.ground==0 and 0 or f.airS+.003 f:firm(s,.003)
  local was=f.gear local o=f:shift(s,free,.003,w)
  if g>=1 and o>g and (not f.asked or f.asked~=i) and not to then out[#out+1]=string.format('%.2f\\t%d\\t%d>%d\\t%.0f\\t%.0f\\tnose %.1f\\t%s',r[1],r[2],g,o,rpm,v*3.6,m(4)*57.3,own and 'carried on' or 'its own row') f.asked=i end
  if g>=1 and o~=g and not to and (own or q[5]==g and (R[i+3] or q)[5]==g) then if not own then own=g v0,t0,a0=v,r[1],0 end to=o tillT=r[1]+j*.003+.2 end
  if not own and r[5]>=1 and q[5]<1 and o==r[5] and j==3 then own=r[5] v0,t0=v,r[1]+.009 local b=R[math.max(1,i-10)] a0=(v-b[3])/math.max(.01,r[1]-b[1]) end
 end end
return table.concat(out,'\\n')`
const f=path.join(__dirname,'r_'+process.pid+'.lua');fs.writeFileSync(f,src,'latin1')
console.log(cp.execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File','C:/consonance-scratch/b-l420/harness/tools/luarun.ps1',f],{encoding:'latin1'}));fs.unlinkSync(f)
