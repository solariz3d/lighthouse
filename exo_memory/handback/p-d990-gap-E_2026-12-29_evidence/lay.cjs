// the trial worlds of the gap: hard links to this morning's, with a ruler, a stage script and their lists. Nothing is written into a linked file.
const fs=require('fs'),path=require('path');const O='G:/t180-land-trial/',A=O+'t180b_land_a',D=O+'t180b_land_d',X='C:/consonance-scratch/e-d988/src/';const {writeKn5}=require(X+'export/kn5write.js'),{encodeDds}=require(X+'texture/dds.js');
const only=process.argv[2]?process.argv[2].split(','):null;
const props=(em)=>[['ksAmbient',[.4]],['ksDiffuse',[.4]],['ksSpecular',[0]],['ksSpecularEXP',[10]],['ksEmissive',em],['ksAlphaRef',[0]]].map(([name,value])=>({name,value}));
const dds=(c)=>Buffer.from(encodeDds({width:64,height:64,rgba:new Uint8Array(64*64*4).map((v,i)=>i%4===3?255:c[i%4])}));const mat=(name,tex,em=[0,0,0])=>({name,shader:'ksPerPixel',alphaBlend:0,alphaTested:false,depthMode:0,props:props(em),samplers:[{name:'txDiffuse',slot:0,texture:tex}]});
const I4=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],root=(name,children)=>({type:'dummy',name,matrix:I4,children});
const mesh=(name,material,P,N,U,I,more={})=>({type:'mesh',name,material,positions:Float32Array.from(P),normals:Float32Array.from(N),uvs:Float32Array.from(U),indices:Uint16Array.from(I),castShadows:true,visible:true,transparent:false,renderable:true,...more});
// ---- the ruler: 60 plates, the i-th gone when the game's factor is under k(i)
const KS=Array.from({length:60},(_,i)=>+(0.6*Math.pow(1.07,i)).toFixed(4));
const RULERS=[{eye:[60,900,120],dir:[1,0,0]},{eye:[924.12,6.1,1155.48],dir:[-.51,.16,.86]}];
const plates=(row)=>{const out=[],spots=[];RULERS.forEach((R,q)=>{const l=Math.hypot(...R.dir),f=R.dir.map(v=>v/l),h=Math.hypot(f[0],f[2]),r=[-f[2]/h,0,f[0]/h],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 KS.forEach((k,i)=>{const c=i%12,y=Math.floor(i/12),a=(c-5.5)*12,b=(row===0?62-y*12:-8-y*12);const C=[0,1,2].map(j=>R.eye[j]+f[j]*1000+r[j]*a+u[j]*b),d=Math.hypot(...C.map((v,j)=>v-R.eye[j])),g=Math.hypot(C[0]-R.eye[0],C[2]-R.eye[2]);
  const P=[],N=[],U=[];for(const [s,t] of [[-4,-4],[4,-4],[4,4],[-4,4]]){P.push(...[0,1,2].map(j=>C[j]+r[j]*s+u[j]*t));N.push(-f[0],-f[1],-f[2]);U.push((s+4)/8,(t+4)/8)}
  const name=`RULE${row?'S':'L'}_${q}_${i}`;out.push(mesh(name,0,P,N,U,[0,1,2,0,2,3,2,1,0,3,2,0],{lodIn:0,lodOut:d/k}));spots.push({row,q,i,k,C,d,g})})});return {out,spots}};
const L=plates(0),S=plates(1);fs.writeFileSync('ruler.json',JSON.stringify([...L.spots,...S.spots]));
const ruler=(set,c,em,n)=>writeKn5({textures:[{name:n+'.dds',data:dds(c)}],materials:[mat(n,n+'.dds',em)],root:root(n+'.kn5',set)});
// ---- stages: a stop's eye is a hair higher for each multiplier, and the script knows it by that
const STAGE=[],stage=(eye,mult)=>{const e=[eye[0],+(eye[1]+0.05*(1+STAGE.length)).toFixed(3),eye[2]];STAGE.push({e,mult});return e};
const V={hub:[[60,14,120],[0,8,0]],nuclear:[[3300,60,1200],[3481,27,1417]],'far-off':[[-2760,1000,4248],[-3480,315,2520]]};
const seats=[[0,93],[1,40],[2,120]].map(([o,fov])=>({name:'rim-'+fov,car:[924.12,5+0*o,1155.48+o*.7],facing:[-.51,0,.86],calm:true,fovSeat:fov}));
const views=[];for(const [n,[e,l]] of Object.entries(V)){for(const m of [null,.7,.5,.35])views.push({name:`${n}-${m===null?'own':'m'+m*100}`,eye:stage(e,m),look:l,fov:60});}
for(const n of ['hub','far-off'])for(const m of [null,.35])views.push({name:`${n}-tele-${m===null?'own':'m35'}`,eye:stage(V[n][0],m),look:V[n][1],fov:20});
const E=RULERS[0].eye,to=(e)=>[e[0]+1000,e[1],e[2]];const rules=[];for(const fov of [10,15,20,30,40,50,60,75,93,120]){const e=stage(E,null);rules.push({name:'rule-'+fov,eye:e,look:to(e),fov})}
for(const [m,fov] of [[1,60],[.5,60],[.5,20]]){const e=stage(E,m);rules.push({name:`rule-${fov}-m${m*100}`,eye:e,look:to(e),fov})}
const b=stage(E,null),last=[{name:'rule-60-noboost',eye:b,look:to(b),fov:60,set:[{module:'graphics_adjustments',section:'LODS',key:'BOOST_SPECTATING_TRACK_DISTANCE',value:'0'}]}];
const drop=(l)=>l.map(({fovSeat,...s})=>s),w=(f,v)=>fs.writeFileSync(O+f,JSON.stringify(v,null,1));
w('e_near.json',drop([{name:'seat'},{name:'seat-2'},...rules,...views,...seats,{name:'seat-last'},...last]));w('e_views.json',drop([{name:'seat'},...views,seats[0],{name:'seat-last'}]));w('e_weigh.json',[{name:'seat'},{name:'hub',eye:V.hub[0],look:V.hub[1],fov:60}]);
const lua=`-- a stage of its own for each stop, known by where the eye stands
local T = { ${STAGE.map(s=>`{ ${s.e.join(', ')}, ${s.mult===null?'false':s.mult} }`).join(', ')} }
local SEATS = { ${seats.map(s=>`{ ${s.car.join(', ')}, ${s.fovSeat} }`).join(', ')} }
local sim, was, lens = ac.getSim(), 'none', nil
function script.update(dt)
  local p, m, n = sim.cameraPosition, nil, 0
  for i, s in ipairs(T) do if math.abs(p.x - s[1]) < 0.02 and math.abs(p.y - s[2]) < 0.02 and math.abs(p.z - s[3]) < 0.02 then m, n = s[4] or nil, i end end
  local c, f = ac.getCar(0).position, nil
  for _, s in ipairs(SEATS) do if math.abs(c.x - s[1]) < 0.3 and math.abs(c.z - s[3]) < 0.3 then f = s[4] end end
  if f ~= lens then lens = f; if f then ac.setFirstPersonCameraFOV(f) else ac.resetFirstPersonCameraFOV() end end
  local now = n .. ' ' .. tostring(m) .. ' ' .. tostring(sim.cameraMode) .. ' ' .. math.floor(sim.cameraFOV + 0.5)
  if now ~= was then was = now; ac.overrideLODMultiplier(m, nil); ac.log('GAPSTAGE stage, multiplier, camera mode, field of view: ' .. now) end
end
`;
const walk=(d,b='')=>fs.readdirSync(path.join(d,b),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,path.join(b,e.name)):[path.join(b,e.name).replace(/\\/g,'/')]);
function world(from,name,{ini,extra=[]}){const own=path.basename(from),t='t180b_e_'+name,T=O+t;if(only&&!only.includes(name))return;if(fs.existsSync(T))throw new Error(T+' is there');for(const f of walk(from)){const g=path.join(T,f===own+'.vao-patch'?t+'.vao-patch':f);fs.mkdirSync(path.dirname(g),{recursive:true});if(/\.kn5$|vao-patch$/.test(f))fs.linkSync(path.join(from,f),g);else fs.copyFileSync(path.join(from,f),g)}
 let m=fs.readFileSync(T+'/models.ini','utf8'),n=(m.match(/\[MODEL_/g)||[]).length;for(const [f,buf] of extra){fs.writeFileSync(T+'/'+f,buf);m=m.trimEnd()+`\r\n\r\n[MODEL_${n++}]\r\nFILE=${f}\r\nPOSITION=0,0,0\r\nROTATION=0,0,0\r\n`}fs.writeFileSync(T+'/models.ini',m);
 fs.writeFileSync(T+'/extension/ext_config.ini',ini(fs.readFileSync(T+'/extension/ext_config.ini','utf8'))+'\r\n[SCRIPT_...]\r\nSCRIPT = gap_stage.lua\r\n');fs.writeFileSync(T+'/extension/gap_stage.lua',lua);console.log(t,'laid')}
const RL=['ruler_l.kn5',ruler(L.out,[255,0,255],[3,0,3],'ruler_l')],RS=['ruler_s.kn5',ruler(S.out,[0,255,0],[0,3,0],'ruler_s')];
const sub=(t,re,fn)=>{if(!re.test(t))throw new Error('not found: '+re);return t.replace(re,fn)};
world(A,'today',{ini:t=>t});
world(D,'near',{extra:[RL,RS],ini:t=>sub(sub(t,/^FILES = land_0\.kn5.*$/m,l=>l.trimEnd()+', ruler_s.kn5'),/^MESHES = LAND_x.*$/m,l=>l.trimEnd()+', RULES_?')});
world(D,'all',{ini:t=>sub(t,/^MESHES = LAND_x.*$/m,()=>'MESHES = ?\r\nMAX_BSPHERE_RADIUS = 100000\r\nINCLUDE_MESHES_WITHOUT_FAR_PLANE_CLIPPING = 1')});
// ---- the weighing
const start=JSON.parse(fs.readFileSync(A+'/start.json')),mark=(name,dx,dz)=>({type:'dummy',name,matrix:[1,0,0,0,0,1,0,0,0,0,1,0,start.x+dx,start.y,start.z+dz,1],children:[]});
function slab(){const P=[],N=[],U=[],I=[],n=20;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){P.push(start.x+(i-10)*10,start.y-1.6,start.z+(j-10)*10);N.push(0,1,0);U.push(i,j)}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*21+j,b=a+1,c=a+21,d=c+1;I.push(a,b,c,b,d,c)}
 return writeKn5({textures:[{name:'slab.dds',data:dds([170,170,170])}],materials:[mat('slab','slab.dds')],root:root('slab.kn5',[mesh('1ROAD_slab',0,P,N,U,I,{renderable:false}),mesh('slab_seen',0,P,N,U,I),mark('AC_PIT_0',0,0),mark('AC_START_0',0,0),mark('AC_HOTLAP_START_0',0,0),mark('AC_TIME_0_L',-6,40),mark('AC_TIME_0_R',6,40)])})}
const kept=(b)=>{let o=6;const i32=()=>{const v=b.readInt32LE(o);o+=4;return v},out=[];if(i32()>5)i32();for(let n=i32();n>0;n--){if(!i32())continue;const l=i32();o+=l;const s=i32();out.push(b.subarray(o,o+s));o+=s}return out};
function pics(){const seen=new Set(),tex=[],crypto=require('crypto');let sum=0;for(const f of walk(A).filter(f=>f.endsWith('.kn5')))for(const d of kept(fs.readFileSync(A+'/'+f))){const id=crypto.createHash('md5').update(d).digest('hex');if(seen.has(id))continue;seen.add(id);sum+=d.length;tex.push({name:`p${tex.length}.${d.toString('latin1',0,4)==='DDS '?'dds':'png'}`,data:Buffer.from(d)})}
 console.log('pictures, each once:',tex.length,(sum/1e6).toFixed(0),'MB');return writeKn5({textures:tex,materials:tex.map((t,i)=>mat('m'+i,t.name)),root:root('pics.kn5',tex.map((t,i)=>mesh('q'+i,i,[i*2,-50,9000,i*2+1,-50,9000,i*2,-49,9000],[0,1,0,0,1,0,0,1,0],[0,0,1,0,0,1],[0,1,2])))})}
function heap(cast){let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,kids=[];for(let q=0;q<160;q++){const n=65000,P=new Float32Array(3*n),N=new Float32Array(3*n),U=new Float32Array(2*n),I=new Uint16Array(n-n%3);for(let i=0;i<n;i++){P[3*i]=9000+rnd()*50;P[3*i+1]=-60+rnd()*20;P[3*i+2]=q*60+rnd()*50;N[3*i+1]=1;U[2*i]=rnd();U[2*i+1]=rnd()}for(let i=0;i<I.length;i++)I[i]=i;kids.push({...mesh('h'+q,0,[],[],[],[]),positions:P,normals:N,uvs:U,indices:I,castShadows:cast,lodIn:0,lodOut:20000})}
 return writeKn5({textures:[{name:'h.dds',data:dds([120,90,60])}],materials:[mat('h','h.dds')],root:root('heap.kn5',kids)})}
function part(name,files,links=[]){if(only&&!only.includes(name))return;const T=O+'t180b_e_'+name;if(fs.existsSync(T))throw new Error(T+' is there');fs.mkdirSync(T+'/data',{recursive:true});for(const d of ['ui','ai','data'])for(const f of walk(A,d)){fs.mkdirSync(path.dirname(T+'/'+f),{recursive:true});fs.copyFileSync(A+'/'+f,T+'/'+f)}for(const f of links)fs.linkSync(A+'/'+f,T+'/'+f);let all=[...links];for(const [f,mk] of files){const b=mk();fs.writeFileSync(T+'/'+f,b);all.push(f);console.log(' ',f,(b.length/1e6).toFixed(0),'MB')}
 fs.writeFileSync(T+'/models.ini',all.map((f,i)=>`[MODEL_${i}]\r\nFILE=${f}\r\nPOSITION=0,0,0\r\nROTATION=0,0,0\r\n`).join('\r\n'));console.log('t180b_e_'+name,'laid')}
const SL=['slab.kn5',slab];part('tiny',[SL]);part('ground',[],['ground.kn5']);part('models',[],[...fs.readFileSync(A+'/models.ini','utf8').matchAll(/^FILE=(.+?)\s*$/gm)].map(m=>m[1]));part('pics',[SL,['pics.kn5',pics]]);part('cast',[SL,['heap.kn5',()=>heap(true)]]);part('nocast',[SL,['heap.kn5',()=>heap(false)]]);
const p=(n,stops,tour,more={})=>({name:n,track:'t180b_e_'+n,stops,hour:12,date:'2026-12-21',settle:3,watch:2,'load-limit':90,'tour-limit':tour,...more});
w('e_list.json',{parts:[p('near','e_near.json',420,{twice:'yes'}),p('today','e_views.json',260),p('all','e_views.json',260,{twice:'yes'}),...['tiny','ground','pics','cast','nocast','models'].map(n=>p(n,'e_weigh.json',60))]});
