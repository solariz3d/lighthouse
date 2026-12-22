// node look.cjs <out folder> [views] [--cars 14] [--clock low|noon|night]: the hub's parts in one plain scene with a real sun and shadows, before the
// room's round light exists. Mine from c-d760-shell; roof*.js from B's branch; materials.js, sun.js from O's.
const http=require('http'),fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const HEAVY='C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js',a=process.argv.slice(2),o={};const pos=[];for(let i=0;i<a.length;i++)a[i].startsWith('--')?o[a[i].slice(2)]=a[++i]:pos.push(a[i]);
if(!process.env.CONSONANCE_HEAVY_RUN_TOKEN){const r=spawnSync(process.execPath,[HEAVY,'--run','--priority','belownormal','--cmd','c shell look','--',process.execPath,__filename,...a],{stdio:'inherit',windowsHide:true,cwd:__dirname});process.exit(r.status??1)}
const puppeteer=require('C:/consonance-scratch/e-l362-pp/node_modules/puppeteer-core');
const R='C:/consonance-scratch/',MINE=R+'c-d760-shell',over=(u)=>/\/hub\/roof/.test(u)?R+'b-d760-roof':/\/hub\/(materials|sun|floor|bays|garden)\.js/.test(u)?R+'o-d760-split':MINE;
const VIEWS={out:{c:[-62,30,150],l:[4,9,0],f:32},low:{c:[-88,4.2,86],l:[0,9,0],f:26},gate:{c:[-24,1.7,86],l:[-10,5.5,46],f:28},near:{c:[-46,1.7,62],l:[-34,5,45],f:24},top:{c:[-40,120,105],l:[0,0,-4],f:35},
 col:{p:[1,-1.6,1.7,6],q:[0,0,6.2,0],f:24},in:{c:[-15.4,2.1,38.6],l:[28,3.6,10.3],f:21},ceil:{c:[-14,1.6,40],l:[-34,6.5,22],f:18},room:{c:[-12.9,1.7,48],l:[-6,3,0],f:22},neck:{c:[-33,2.2,56],l:[-31.5,6.6,48.5],f:45},road:{c:[-38,1.7,142],l:[0,6,0],f:35}};
const names=(pos[1]||Object.keys(VIEWS).join(',')).split(','),OUT=pos[0];fs.mkdirSync(OUT,{recursive:true});
const PAGE=`<!doctype html><title>zz-headless-test</title><body style="margin:0;background:#000"><script type="module">
import * as THREE from '/app/vendor/three/build/three.webgpu.js';import * as T from '/app/vendor/three/build/three.tsl.js';
import {hubSizes,laneAt} from '/app/home/world/hub/sizes.js';import * as shell from '/app/home/world/hub/shell.js';import * as roof from '/app/home/world/hub/roof.js';import {createMaterials} from '/app/home/world/hub/materials.js';
const q=${JSON.stringify({cars:+(o.cars||14),clock:o.clock||'low'})};try{
const S=hubSizes(q.cars),{vec3,float,mix,uniform,positionWorld,normalWorld,length,exp,smoothstep,step,mx_noise_float,max}=T;
const L={low:{e:12,a:200,c:[1,.74,.48],amb:.095,day:1},noon:{e:22,a:255,c:[1,.86,.66],amb:.11,day:1},night:{e:50,a:200,c:[.02,.03,.05],amb:.012,day:0}}[q.clock],e=L.e*Math.PI/180,az=L.a*Math.PI/180,to=new THREE.Vector3(Math.cos(e)*Math.cos(az+Math.PI),Math.sin(e),Math.cos(e)*Math.sin(az+Math.PI));
if(q.clock!=='night')to.set(Math.cos(e)*Math.cos(2.75),Math.sin(e),Math.cos(e)*Math.sin(2.75));
const toSun=vec3(uniform(to)),sunCol=vec3(uniform(new THREE.Color(...L.c))),uAmb=uniform(L.amb),uDay=uniform(L.day),uSunUp=uniform(1);
const scene=new THREE.Scene();const haze=(c,P)=>mix(c,vec3(.5,.46,.44).mul(uDay.mul(.9).add(.02)),float(1).sub(exp(length(P.sub(T.cameraPosition)).mul(-.0009))));
scene.backgroundNode=mix(vec3(.72,.62,.52),vec3(.2,.36,.62),smoothstep(0,.45,T.positionWorldDirection.y)).mul(uDay.mul(.95).add(.012));
const pat=createMaterials({shade:()=>vec3(0),toSun,sunCol,uAmb,uDay,uSunUp,haze});
const std=(alb)=>{const m=new THREE.MeshBasicNodeMaterial();const s=new THREE.MeshStandardNodeMaterial({roughness:1,metalness:0,side:THREE.DoubleSide});const P=positionWorld;s.colorNode=alb(P,normalWorld);
 const r=length(P.xz),inside=step(P.y,7.6).mul(step(r,S.lower.r1));s.aoNode=mix(float(1),exp(max(float(S.edge+4).sub(r),0).div(-11)).mul(.75).add(.16).add(exp(max(r.sub(18),0).div(-6)).mul(.12)),inside);return s};
const mats={...pat,mat:std,concreteMat:(uv,k=1)=>std((P,N)=>pat.concrete(...uv(P,N)).mul(k))};
const sun=new THREE.DirectionalLight(new THREE.Color(...L.c),4*Math.PI);sun.position.copy(to).multiplyScalar(300);sun.castShadow=true;const B=S.lower.r1+8;Object.assign(sun.shadow.camera,{left:-B,right:B,top:B,bottom:-B,near:50,far:600});sun.shadow.mapSize.set(8192,8192);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(sun);
scene.add(new THREE.HemisphereLight(new THREE.Color(.9,.96,1.06),new THREE.Color(L.c[0]*.6,L.c[1]*.68,L.c[2]*.85),L.amb*4.2*Math.PI));
const mesh=(g,c)=>{const m=new THREE.Mesh(g,std(c));m.receiveShadow=true;scene.add(m);return m};
mesh(new THREE.CircleGeometry(4000,128).rotateX(-Math.PI/2).translate(0,-.05,0),(P)=>vec3(.42,.25,.16).mul(mx_noise_float(vec3(P.xz.mul(.3),1)).mul(.16).add(mx_noise_float(vec3(P.xz.mul(4),1)).mul(.1)).add(.95)));
mesh(new THREE.CircleGeometry(S.edge+.2,200).rotateX(-Math.PI/2),(P)=>vec3(.3,.29,.28).mul(mx_noise_float(vec3(P.xz.mul(.4),1)).mul(.12).add(.95)));
mesh(new THREE.RingGeometry(S.loop.r0,S.loop.r1,200).rotateX(-Math.PI/2).translate(0,.01,0),()=>vec3(.1,.1,.1));
{const pt=laneAt(S.gate.path,1),pos=[];for(let i=1;i<pt.length;i++){const[p,r]=[pt[i-1],pt[i]],E=(p,s)=>[p[0]-Math.sin(p[2])*3.6*s,.012,p[1]+Math.cos(p[2])*3.6*s];pos.push(...E(p,1),...E(r,1),...E(r,-1),...E(p,1),...E(r,-1),...E(p,-1))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();mesh(g,()=>vec3(.1,.1,.1))}
{const pos=[],P=S.spiral,n=300;const V=(r,i)=>{const s=P.turn*i/n,a=P.a0+s/P.rc;return[r*Math.cos(a),P.y(s),r*Math.sin(a)]};for(let i=0;i<n;i++)for(const [r0,r1,d,u] of [[P.r0,P.r1,0,0],[P.r0,P.r1,-.4,-.4],[P.wallR,P.wallR,-.4,1],[P.r0,P.r0,-.4,1]]){const A=V(r0,i),B=V(r1,i),C=V(r1,i+1),D=V(r0,i+1);A[1]+=d;D[1]+=d;B[1]+=u;C[1]+=u;pos.push(...A,...B,...C,...A,...C,...D)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();mesh(g,()=>vec3(.34,.33,.31)).castShadow=true}
for(const a of S.bays){const c=new THREE.Group();const d=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,.16,64),std(()=>vec3(.2,.2,.21)));const b=new THREE.Mesh(new THREE.BoxGeometry(1.9,.75,5.2).translate(0,.75,0),std(()=>vec3(.5,.06,.04)));const k=new THREE.Mesh(new THREE.BoxGeometry(1.4,.45,2).translate(0,1.3,-.2),std(()=>vec3(.05,.05,.06)));c.add(d,b,k);c.position.set(S.rr*Math.cos(a),.08,S.rr*Math.sin(a));c.rotation.y=-a+.5;c.traverse(m=>{m.castShadow=m.receiveShadow=true});scene.add(c)}
const sh=shell.build({},S,mats);scene.add(sh.group);let info={shell:sh.info};
try{const rf=roof.build({},S,mats);scene.add(rf.group);info.roof=rf.info;rf.group.traverse(m=>{m.castShadow=true})}catch(e){info.roofErr=String(e.stack)}
sh.group.traverse(m=>{if(m.name!=='light lines')m.castShadow=m.receiveShadow=true});
const ren=new THREE.WebGPURenderer({antialias:true});await ren.init();ren.setSize(1600,900);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.AgXToneMapping;ren.toneMappingExposure=q.clock==='night'?3:.95;document.body.append(ren.domElement);
const cam=new THREE.PerspectiveCamera(40,16/9,.1,6000);
window.shot=async(v)=>{const f=(v.x||0);cam.fov=2*Math.atan(12*9/16*36/24/ v.f*1)*180/Math.PI;let c=v.c,l=v.l;if(v.p){const C=S.columns.filter(k=>k.ring==='inner')[1],fr=([d,x,y,z])=>{const r=C.r+(z||0);return[r*Math.cos(C.a)-x*Math.sin(C.a),y,r*Math.sin(C.a)+x*Math.cos(C.a)]};c=fr(v.p);l=fr(v.q)}
 else if(S.rr>30&&!v.fix){const k=S.lower.r1/55;if(Math.hypot(c[0],c[2])<70){const g=k;c=[c[0]*g,c[1],c[2]*g];l=[l[0]*g,l[1],l[2]*g]}}
 cam.position.set(...c);cam.lookAt(...l);cam.updateProjectionMatrix();await ren.renderAsync(scene,cam);await ren.renderAsync(scene,cam);info.calls=ren.info.render.drawCalls;info.tris=ren.info.render.triangles;return info};window.ready=1}catch(e){window.err=String(e.stack);window.ready=1}
</script>`;
const TY={'.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/'){s.setHeader('content-type','text/html');return s.end(PAGE)}fs.readFile(path.join(over(u),u),(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',TY[path.extname(u)]||'application/octet-stream');s.end(d)})});
srv.listen(0,'127.0.0.1',async()=>{const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio','--enable-unsafe-webgpu','--hide-scrollbars','--no-first-run','--window-size=1600,900']});let code=0;
try{const p=await b.newPage();p.on('console',m=>{if(/error|warn/.test(m.type()))console.log(m.type(),m.text().slice(0,400))});p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,400)));await p.setViewport({width:1600,height:900});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction('window.ready',{timeout:90000});
const err=await p.evaluate('window.err');if(err){console.log('ERR',err);code=1}else for(const n of names){const i=await p.evaluate((v)=>window.shot(v),VIEWS[n]);await p.screenshot({path:path.join(OUT,(o.tag||q())+'_'+n+'.jpg'),type:'jpeg',quality:88});if(n===names[0])console.log(JSON.stringify(i))}}catch(e){console.log('FAIL',e.message);code=1}finally{await b.close();srv.close();process.exit(code)}});
function q(){return (o.clock||'low')+(o.cars||14)}
