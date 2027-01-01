// every replay whose own head names the Mach 6: one line of facts, and its frames thinned to 0.03 s into f/<n>.bin
const fs=require('fs'),path=require('path');const R=require('./rd.cjs');const me=+process.argv[2],of=+process.argv[3];
const D='C:/Users/nname/Documents/Assetto Corsa/replay/',H='C:/consonance-scratch/lib-s125/his_1230/';
const L=[...fs.readdirSync(D).filter(f=>f.endsWith('.acreplay')).sort().map(f=>D+f),...fs.readdirSync(H).filter(f=>f.endsWith('.acreplay')).map(f=>H+f)];
const sub=(a,i,j)=>[a[3*i]-a[3*j],a[3*i+1]-a[3*j+1],a[3*i+2]-a[3*j+2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const q=(a,p)=>{const b=Array.from(a).filter(isFinite).sort((m,n)=>m-n);return b.length?b[Math.min(b.length-1,Math.floor(p*b.length))]:NaN};
L.forEach((f,n)=>{if(n%of!==me)return;const o={n,f:path.basename(f)};const fd=fs.openSync(f),hd=Buffer.alloc(4096);fs.readSync(fd,hd,0,4096,0);fs.closeSync(fd);
 if(!/mach6/.test(o.f)&&!/ohyeah2389_t180_mach6/.test(hd.toString('latin1')))return;o.day=new Date(fs.statSync(f).mtime).toISOString().slice(0,16);
 try{const x=R.read(f);o.track=x.track;o.ncar=x.ncar;o.S=x.S;o.dt=x.dt;const st=Math.max(1,Math.round(.03/x.dt)),h=Math.max(2,Math.round(.06/x.dt)),N=x.N-1;o.min=N*x.dt/60;
  const V=i=>[x.vx[i],x.vy[i],x.vz[i]];let e=0,c=0;for(let i=50;i<N-50;i+=23){const d=sub(x.pos,i+1,i-1).map(v=>v/(2*x.dt));if(Math.hypot(...d)>400||Math.hypot(...d)<10)continue;e+=Math.hypot(d[0]-x.vx[i],d[1]-x.vy[i],d[2]-x.vz[i])/Math.hypot(...d);c++}o.velmiss=c?e/c:null;
  const C=18,out=[];for(let i=h;i<N-h;i+=st){if(x.gap[i]||!x.wheelsOk[i])continue;let bad=false;for(let j=i-h;j<i+h;j++)if(x.gap[j+1])bad=true;if(bad)continue;
   const v=V(i),s=Math.hypot(...v);if(s<8)continue;const a=V(i+h).map((p,k)=>(p-V(i-h)[k])/(2*h*x.dt));a[1]+=9.81;const u=[x.nrm[3*i],x.nrm[3*i+1],x.nrm[3*i+2]];const vu=dot(v,u);let T=v.map((p,k)=>p-vu*u[k]);const tl=Math.hypot(...T);T=T.map(p=>p/tl);const Lf=cr(u,T);
   const w=[x.fwd[3*i],x.fwd[3*i+1],x.fwd[3*i+2]];const nose=Math.atan2(dot(w,Lf),dot(w,T))*57.29578;
   out.push(i*x.dt,x.pos[3*i],x.pos[3*i+1],x.pos[3*i+2],s*3.6,nose,dot(a,Lf),dot(a,T),dot(a,u),x.gas[i],x.brake[i],x.steer[i],x.gear[i],x.rpm[i],x.boost[i],u[0],u[1],u[2])}
  const M=out.length/C,g=k=>{const a=new Float32Array(M);for(let i=0;i<M;i++)a[i]=out[i*C+k];return a};const no=g(5),km=g(4),b=g(14),ga=g(9),sd=g(6);
  o.sec=M*st*x.dt;let bk=0,o20=0,m=0,ag=0,gn=0,fl=0;for(let i=0;i<M;i++){if(km[i]<108)continue;m++;const z=Math.abs(no[i]);if(z>90)bk++;if(z>20)o20++;if(ga[i]>.9)fl++;if(z>12&&z<60&&Math.abs(sd[i])>15){gn++;if(no[i]*sd[i]>0)ag++}}
  o.back=bk/m;o.o20=o20/m;o.noseIn=gn?ag/gn:null;o.flat=fl/m;o.top=q(km,.999);o.steer=[q(x.steer,.001),q(x.steer,.999)];o.rpm=q(x.rpm,.999);o.gear=q(x.gear,.999);o.boost=[.01,.25,.5,.75,.9,.99,1].map(p=>q(b,p));o.gasr=[q(x.gas,.01),q(x.gas,.99)];
  o.rows=M;fs.writeFileSync('f/'+n+'.bin',Buffer.from(Float32Array.from(out).buffer));o.p0=[x.pos[3*600],x.pos[3*600+2]].map(v=>+v.toFixed(2));
 }catch(er){o.err=String(er.message).slice(0,60)}fs.appendFileSync('facts'+me+'.jsonl',JSON.stringify(o)+'\n')});
