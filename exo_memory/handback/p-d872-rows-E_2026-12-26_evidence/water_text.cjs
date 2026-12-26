// water_text.cjs <checkout> ...: takes `water` out of outside/desert.js as it stands and writes each caller's shader by three's own builder: how many different texts
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{for(const root of process.argv.slice(2)){const W=path.join(root,'app/home/world'),THREE=await import(pathToFileURL(path.join(root,'app/vendor/three/build/three.webgpu.js')));const TSL=THREE.TSL;
 const src=fs.readFileSync(path.join(W,'outside/desert.js'),'utf8'),a=src.indexOf('  const water = ('),b=src.indexOf('  const damPlace',a);if(a<0||b<0)throw Error('no water in '+root);
 const {vec2,vec3,float,mix}=TSL,basic=()=>{const m=new THREE.MeshBasicNodeMaterial();m.setupEnvironment=()=>null;return m};
 const names=['Fn','float','vec2','vec3','uniform','positionWorld','cameraPosition','normalize','length','mix','mx_noise_float'];
 const mirror=(P,v,N,sh,colour)=>({face:N.x.abs(),mirror:N,deep:colour.mul(sh.x)}),wave=TSL.time.mul(0.35);
 const water=new Function('THREE','TSL','basic','mirror','wave','shadeOf','fog',...names,src.slice(a,b)+';return water;')(THREE,TSL,basic,mirror,wave,()=>vec2(1,1),(c)=>c,...names.map(n=>TSL[n]));
 const calls={slow:{ripple:.4},flow:{ripple:.7,colour:[.045,.066,.045]},quick:{ripple:.5,colour:[.045,.066,.045]},raised:{ripple:.9,colour:[.05,.1,.09]},tank:{ripple:.3},canyon:{colour:[.035,.15,.115],ripple:.55},north:{colour:[.018,.105,.085],ripple:.7},solar:{colour:[.05,.13,.11],ripple:.5}};
 const text=(material)=>{const g=new THREE.PlaneGeometry();const r=new THREE.WebGPURenderer({canvas:{style:{},addEventListener(){},width:1,height:1}}),mesh=new THREE.Mesh(g,material);r.hasFeature=()=>false;r.hasCompatibility=()=>true;r.backend.device={features:new Set(),limits:{maxUniformBufferBindingSize:65536}};r._bindings={getSharedBindGroup:(x)=>x};
  const q=r.backend.createNodeBuilder(mesh,r);q.scene=new THREE.Scene();q.camera=new THREE.PerspectiveCamera();q.material=material;q.build();return q.vertexShader+q.fragmentShader};
 const T=Object.values(calls).map(c=>text(water(c)));console.log(path.basename(root),'waters',T.length,'different texts',new Set(T).size,'shortest',Math.min(...T.map(t=>t.length)));}})().catch(e=>{console.error(e);process.exit(1)});
