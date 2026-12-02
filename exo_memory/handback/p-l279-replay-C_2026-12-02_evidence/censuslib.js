// censuslib.js: pane C, L279 replay read. census.js lines 8-56 (exo_memory/research/t180_what_separates_a_break_2026-11-27_evidence/census.js), verbatim except:
// loadSurface takes the mesh filter as a regex (MESH), keys its cache by it and keeps more than one surface. The kn5 reader is the builder's tools/kn5.cjs on L.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {readKn5}=require('C:/Users/zackn/Downloads/t180-track-builder/tools/kn5.cjs');
const G=9.81, CELL=4;
const surfCache=new Map();
function loadSurface(folder,config,MESH){
  const key=folder+'|'+(config||'')+'|'+MESH; if(surfCache.has(key))return surfCache.get(key); 
  let ini=path.join(folder,'models.ini'); if(config&&fs.existsSync(path.join(folder,'models_'+config+'.ini')))ini=path.join(folder,'models_'+config+'.ini');
  if(!fs.existsSync(ini)){const c=fs.readdirSync(folder).filter(f=>/^models.*\.ini$/.test(f));ini=c.length?path.join(folder,c[0]):null;}
  const files=!ini?fs.readdirSync(folder).filter(f=>f.toLowerCase().endsWith('.kn5')):[...fs.readFileSync(ini,'utf8').matchAll(/^FILE\s*=\s*(.+?)\s*$/gm)].map(m=>m[1]);
  const builder=/^t180b_/.test(path.basename(folder));
  const T=[];const names=new Set();
  for(const f of files){const p=path.join(folder,f);if(!fs.existsSync(p))continue;let k;try{k=readKn5(p);}catch(e){continue;}
    for(const m of k.meshes){const ok=MESH.test(m.name);if(!ok)continue;names.add(m.name.replace(/[#_]?\d+$/,''));
      for(let i=0;i+2<m.idx.length;i+=3){for(const v of[m.idx[i],m.idx[i+1],m.idx[i+2]])T.push(m.pos[v*3],m.pos[v*3+1],m.pos[v*3+2]);}}}
  const tri=new Float64Array(T);const n=tri.length/9;const grid=new Map();
  for(let t=0;t<n;t++){const o=t*9;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let v=0;v<3;v++)for(let a=0;a<3;a++){const x=tri[o+v*3+a];if(x<lo[a])lo[a]=x;if(x>hi[a])hi[a]=x;}
    const a0=Math.floor(lo[0]/CELL),a1=Math.floor(hi[0]/CELL),b0=Math.floor(lo[1]/CELL),b1=Math.floor(hi[1]/CELL),c0=Math.floor(lo[2]/CELL),c1=Math.floor(hi[2]/CELL);
    if((a1-a0+1)*(b1-b0+1)*(c1-c0+1)>4000)continue; // absurdly large triangle (ground plane): skipped
    for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++)for(let c=c0;c<=c1;c++){const k=a+','+b+','+c;let l=grid.get(k);if(!l){l=[];grid.set(k,l);}l.push(t);}}
  const s={tri,n,grid,stamp:new Int32Array(n),tick:0,names:[...names].slice(0,12),folder};surfCache.set(key,s);return s;
}
// ray through p along dir, heights searched in [-reach,+reach]. Returns the hit nearest p:
// {h along dir, d perpendicular distance to the hit triangle's plane (+ = p on the dir side), n triangle normal turned to dir, q the hit}
function probe(S,p,dir,reach){
  S.tick++;const ox=p[0]+dir[0]*reach,oy=p[1]+dir[1]*reach,oz=p[2]+dir[2]*reach;const L=2*reach;let best=null;
  let lastk='';
  for(let s=0;s<=L+0.01;s+=1){const x=ox-dir[0]*s,y=oy-dir[1]*s,z=oz-dir[2]*s;const k=Math.floor(x/CELL)+','+Math.floor(y/CELL)+','+Math.floor(z/CELL);if(k===lastk)continue;lastk=k;const l=S.grid.get(k);if(!l)continue;
    for(const t of l){if(S.stamp[t]===S.tick)continue;S.stamp[t]=S.tick;const o=t*9,tr=S.tri;
      const e1x=tr[o+3]-tr[o],e1y=tr[o+4]-tr[o+1],e1z=tr[o+5]-tr[o+2],e2x=tr[o+6]-tr[o],e2y=tr[o+7]-tr[o+1],e2z=tr[o+8]-tr[o+2];
      const dx=-dir[0],dy=-dir[1],dz=-dir[2];
      const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x;const det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const inv=1/det;
      const tx=ox-tr[o],ty=oy-tr[o+1],tz=oz-tr[o+2];const u=(tx*px+ty*py+tz*pz)*inv;if(u<-1e-6||u>1+1e-6)continue;
      const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x;const v=(dx*qx+dy*qy+dz*qz)*inv;if(v<-1e-6||u+v>1+1e-6)continue;
      const tt=(e2x*qx+e2y*qy+e2z*qz)*inv;if(tt<0||tt>L)continue;const h=tt-reach;
      if(!best||Math.abs(h)<Math.abs(best.h)){let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;let c=nx*dir[0]+ny*dir[1]+nz*dir[2];const raw=c<0?-1:1;if(S.wsign&&raw!==S.wsign)continue;if(c<0){nx=-nx;ny=-ny;nz=-nz;c=-c;}
        best={raw,h,d:h*c,n:[nx,ny,nz],q:[p[0]-dir[0]*h,p[1]-dir[1]*h,p[2]-dir[2]*h]};}}}
  return best;
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
function tag(track){if(/^t180b_/.test(track))return track;if(crypto.createHash('sha256').update(track.split('_')[0]).digest('hex').slice(0,12)==='69e4689d488c')return'[T1]';/* evidence copy: the name test is by hash, so the name is not written here */return'[other-'+crypto.createHash('sha256').update(track).digest('hex').slice(0,6)+']';}
function cfmOf(folder){try{const t=fs.readFileSync(path.join(folder,'data','surfaces.ini'),'utf8');const m=t.match(/^SOFT_CFM\s*=\s*([0-9.eE+-]+)/m);return m?m[1]:'';}catch(e){return'';}}
function section(S,q0,n0,T,maxW){ // walk the surface sideways from q0 both ways in 1 m steps, bisecting the last step
  const res={};
  for(const sg of[1,-1]){let q=q0,n=n0,dist=0,edge=null;
    for(let k=0;k<maxW;k++){let lat=norm(cross(n,T));lat=mul(lat,sg);const cand=add(q,lat);const h=probe(S,cand,n,1.5);
      if(h){q=h.q;n=h.n;dist+=1;continue;}
      let lo=0,hi=1,ql=q;for(let b=0;b<4;b++){const mid=(lo+hi)/2;const hm=probe(S,add(q,mul(lat,mid)),n,1.5);if(hm){lo=mid;ql=hm.q;}else hi=mid;}
      dist+=lo;edge=ql;break;}
    const open=!!edge;if(!edge)edge=q; if(sg>0){res.dPlus=dist;res.ePlus=edge;res.openPlus=open;}else{res.dMinus=dist;res.eMinus=edge;res.openMinus=open;}}
  return res;
}
module.exports={loadSurface,probe,section,sub,dot,cross,mul,add,norm};
