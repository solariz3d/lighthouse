// node replay.js <run> <car that chooses> <the other> <its lone run#car> <the other's lone run#car> [entry,exit] [from s] [to s] : the real race through the chooser; what it weighed.
// CHOOSE=<file> takes another chooser. Nothing it decides moves a car here: the cars go where they went.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');const BB='C:/consonance-scratch/c-l405-rec/consonance/benches/world/race-paths/',R=require(BB+'read.js'),L='C:/consonance-scratch/l416-base/lines/',T='thunderhead_raceway__no_dogbowls.csv',G='C:/consonance-scratch/l416-game/runs/',D='C:/consonance-scratch/e-l416-pass/driver/race/';
const[run,me,other,la,lb,sh='1,1',from='0',to='999']=process.argv.slice(2);
const rows=fs.readFileSync(L+'t180_profile_'+T,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number)),n=rows.length,col=f=>rows.map(f).join(' ');
const l=R.line(L+'t180_profile_'+T,L+'t180_up_'+T,'C:/consonance-scratch/c-l416-out/sections.json');
const own=s=>{const[r,c]=s.split('#'),g=R.record(G+r,+c,l),b=(g.laps.get(2)||g.laps.get(3)).bins,o=[];let v=0;for(let k=0;k<n;k++){const q=b.get(Math.round((k+1)/R.BIN));if(q!==undefined)v=q;o.push(v.toFixed(3));}return o.join(' ');};
const A=R.record(G+run,+me,l).track,Bt=R.record(G+run,+other,l).track,at=new Map(Bt.map(x=>[Math.round(x.t*50),x]));
const S=[];let last=-9;for(const x of A){if(x.t-last<0.098)continue;let y;for(const k of[0,1,-1,2,-2])if(y=at.get(Math.round(x.t*50)+k))break;if(!y)continue;last=x.t;S.push([x.t,x.row+1,x.off,x.kmh/3.6,y.row+1,y.off,y.kmh/3.6].map(v=>v.toFixed(3)).join(' '));}
const N=t=>`nums[[${t}]]`,rd=f=>fs.readFileSync(f,'utf8');
const src=`local function nums(t) local o = {}; for v in string.gmatch(t, '%S+') do o[#o + 1] = tonumber(v) end return o end
local p={n=${n},x=${N(col(r=>r[1]))},y=${N(col(r=>r[2]))},z=${N(col(r=>r[3]))},speed=${N(col(r=>r[6]>0?Math.min(r[4],r[6]):r[4]))},floor=${N(col(r=>r[5]))},ceil=${N(col(r=>r[6]))},air=${N(col(r=>r[7]))}}
local OA,OB,S=${N(own(la))},${N(own(lb))},${N(S.join('\n'))}
local Pace=(function()\n${rd(D+'t180_pace.lua')}\nend)()
local Choose=(function()\n${rd(process.env.CHOOSE||D+'t180_choose.lua')}\nend)()
local n=p.n local function r1(r) return math.floor(r-0.5)%n+1 end
local keep,near={},{} for k=1,n do if p.air[k]==1 then for d=-350,250 do keep[(k-1+d)%n+1]=true end for d=0,350 do near[(k-1-d)%n+1]=true end end end
local road=Pace.road(p,p.speed,keep) local mine=Pace.driver(road,${sh})
local st=Choose.new(Choose.readRoom([[\n${rd('C:/consonance-scratch/l416-game/cars/room/t180_room_'+T)}]]),${process.env.SET||'{}'},p)
local function oa(r) return OA[r1(r)] end local function ob(r) return OB[r1(r)] end
local pa,pb,landed,starting=nil,nil,-9,true
for i=1,#S,7 do local t,ra,a,va,rb,b,vb=S[i],S[i+1],S[i+2],S[i+3],S[i+4],S[i+5],S[i+6]
 local ka,kb=r1(ra),r1(rb) if p.air[ka]==1 then landed=t end
 local ahead=((rb-ra)%n+1.5*n)%n-n/2
 if math.abs(a-oa(ka))<0.5 and va>20 then starting=nil end
 local dv=pa and (a-pa)/0.1 or 0 local db=pb and (b-pb)/0.1 or 0 pa,pb=a,b
 if p.air[ka]==1 or t-landed<1.5 or near[ka] then Choose.rest(st) else
  st.log={} local w=Choose.step(st,{id=${me},row=ka,off=a,v=va,voff=dv,air=false,settled=true,own=oa,target=function(r) return mine[r1(r)] end,ceiling=function(k) return road.ceil[k] end,halfWidth=1,halfLength=1.5,start=starting},{{id=${other},ahead=ahead,off=b,closing=va-vb,voff=db,air=p.air[kb]==1,halfWidth=1,halfLength=1.5,way=ob}},0.1)
  local rel=st.rel[${other}] or {} local m=st.met[${other}] or {}
  if t>=${from} and t<=${to} then io.write(string.format('%.1f lap-row %d gap %.1f off %.1f/%.1f v %.0f/%.0f ratio %.3f his %.3f adv %.3f rel %s %s %s -> %s | %s\\n',t,ka,ahead,a,b,va*3.6,vb*3.6,st.ratio or 0,m.pace or 0,m.adv or 0,tostring(rel[1]):sub(1,5),tostring(rel[2]):sub(1,5),tostring(rel[3]):sub(1,5),w and w.why or 'own line',table.concat(st.log,' ; '))) end
 end end`;
const f='C:/consonance-scratch/e-l416-pass-out/replay_'+process.pid+'.lua';fs.writeFileSync(f,src);const c=spawnSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File','C:/consonance-scratch/e-l416-pass/harness/tools/luarun.ps1',f],{encoding:'utf8',maxBuffer:1e9,windowsHide:true});fs.rmSync(f);process.stdout.write(c.stdout);process.stderr.write((c.stderr||'').slice(0,800));
