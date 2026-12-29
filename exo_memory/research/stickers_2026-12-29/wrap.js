// wrap.js: lays a flat sticker on a car as vinyl is laid: the body's own triangles are unrolled from the point it is put on, not looked at from the side.
//   const S = surface(car)                         the car's drawn triangles, joined where their corners meet
//   const hit = S.hit(eye, dir)                    the first of them a look meets: { t, at, n }
//   const L = S.lay(hit, { up, reach })            the patch round it, unrolled: L.uv (metres; right and up), L.tris; 'thrown' for the old way, from straight before it
//   S.cut(L, pieces, lift)                         flat convex pieces (metres, y up) cut out of it: positions, normals, uvs, indices
// Unrolled in two steps: triangle after triangle over their shared edges, nearest first; then evened out so that each triangle keeps its shape as well as the
// body lets it (as-rigid-as-possible, Liu and others 2008). Where a body only bends one way the first step is exact.
'use strict';
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
function surface(car,takes=m=>m.visible!==false&&!m.transparent){
 const P=[],at=new Map(),T=[],key=p=>p.map(x=>Math.round(x*2000)).join();const id=p=>{const k=key(p);let i=at.get(k);if(i===undefined){i=P.length;P.push(p);at.set(k,i)}return i};
 for(const m of car.meshes){if(!takes(m))continue;const g=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]];for(let t=0;t<m.indices.length;t+=3){const q=[0,1,2].map(k=>m.indices[t+k]),p=q.map(i=>g(m.positions,i)),v=p.map(id);if(v[0]===v[1]||v[1]===v[2]||v[0]===v[2])continue;const f=cross(sub(p[1],p[0]),sub(p[2],p[0]));if(!(len(f)>1e-10))continue;T.push({v,p,n:q.map(i=>unit(g(m.normals,i))),f:unit(f),mesh:m.name})}}
 const E=new Map(),ek=(a,b)=>a<b?a+'_'+b:b+'_'+a;T.forEach((t,i)=>{for(let k=0;k<3;k++){const e=ek(t.v[k],t.v[(k+1)%3]);(E.get(e)||E.set(e,[]).get(e)).push(i)}});
 const lift=P.map(()=>[0,0,0]);for(const t of T)t.v.forEach((v,k)=>{lift[v]=add(lift[v],t.n[k],len(cross(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0]))))});
 function hit(eye,dir){dir=unit(dir);let best=null;T.forEach((t,i)=>{const d=dot(t.f,dir);if(d>-1e-6)return;const s=dot(t.f,sub(t.p[0],eye))/d;if(!(s>0)||best&&s>=best.s)return;const q=add(eye,dir,s);for(let k=0;k<3;k++)if(dot(cross(sub(t.p[(k+1)%3],t.p[k]),sub(q,t.p[k])),t.f)<-1e-9)return;best={s,t:i,at:q,n:t.f}});return best}
 const far=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y||1e-12,s=Math.max(0,Math.min(1,-(a[0]*x+a[1]*y)/l));return Math.hypot(a[0]+s*x,a[1]+s*y)};
 const over=(q,w)=>{const m=[(w[0][0]+w[1][0]+w[2][0])/3,(w[0][1]+w[1][1]+w[2][1])/3];for(let k=0;k<3;k++){const a=q[k],b=q[(k+1)%3];if((b[0]-a[0])*(m[1]-a[1])-(b[1]-a[1])*(m[0]-a[0])<=1e-9)return false}return true};
 function lay(h,{up=[0,1,0],reach=.35,way='laid',rounds=150}={}){
  const n=h.n;let u=add(up,n,-dot(up,n));if(len(u)<.05)u=add([0,0,1],n,-n[2]);u=unit(u);const r=cross(u,n),flat=p=>{const d=sub(p,h.at);return[dot(d,r),dot(d,u)]};
  const uvT=new Map([[h.t,T[h.t].p.map(flat)]]),order=[h.t],open=[];
  const push=i=>{const t=T[i],q=uvT.get(i);for(let k=0;k<3;k++){const a=t.v[k],b=t.v[(k+1)%3];for(const j of E.get(ek(a,b)))if(!uvT.has(j)&&dot(T[j].f,n)>-.25&&dot(T[j].f,t.f)>-.2){const d=far(q[k],q[(k+1)%3]);if(d<reach)open.push({d,j,i,k})}}open.sort((x,y)=>y.d-x.d)};
  push(h.t);while(open.length){const {j,i,k}=open.pop();if(uvT.has(j))continue;const a=T[i].v[k],b=T[i].v[(k+1)%3],A=uvT.get(i)[k],B=uvT.get(i)[(k+1)%3],t=T[j],o=t.v.findIndex(v=>v!==a&&v!==b);if(o<0)continue;
   const pa=t.p[t.v.indexOf(a)],pb=t.p[t.v.indexOf(b)],e=sub(pb,pa),l=len(e),w=sub(t.p[o],pa),x=dot(w,e)/l,y=Math.sqrt(Math.max(0,dot(w,w)-x*x)),ex=[(B[0]-A[0])/Math.hypot(B[0]-A[0],B[1]-A[1]),(B[1]-A[1])/Math.hypot(B[0]-A[0],B[1]-A[1])],s=Math.sign((B[0]-A[0])*(uvT.get(i)[(k+2)%3][1]-A[1])-(B[1]-A[1])*(uvT.get(i)[(k+2)%3][0]-A[0]))||1;
   const O=[A[0]+ex[0]*x+s*ex[1]*y,A[1]+ex[1]*x-s*ex[0]*y];const Q=t.v.map(v=>v===a?A:v===b?B:O);if(order.some(m=>over(uvT.get(m),Q)))continue;uvT.set(j,Q);order.push(j);push(j)}
  // one place for each corner: the mean of what its triangles say, the near ones first
  const acc=new Map();for(const i of order){const q=uvT.get(i),w=1/(.02+Math.min(...[0,1,2].map(k=>far(q[k],q[(k+1)%3]))))**2;T[i].v.forEach((v,k)=>{const a=acc.get(v)||acc.set(v,[0,0,0]).get(v);a[0]+=q[k][0]*w;a[1]+=q[k][1]*w;a[2]+=w})}
  let uv=new Map([...acc].map(([v,a])=>[v,[a[0]/a[2],a[1]/a[2]]]));
  if(way==='thrown')for(const v of uv.keys())uv.set(v,flat(P[v]));
  else{const X=order.map(i=>{const p=T[i].p,e=unit(sub(p[1],p[0])),f=cross(T[i].f,e);return p.map(q=>[dot(sub(q,p[0]),e),dot(sub(q,p[0]),f)])}),W=X.map(x=>[0,1,2].map(k=>{const a=x[k],b=x[(k+1)%3],c=x[(k+2)%3],p=[a[0]-c[0],a[1]-c[1]],q=[b[0]-c[0],b[1]-c[1]];return Math.max(.02,Math.min(20,(p[0]*q[0]+p[1]*q[1])/Math.abs(p[0]*q[1]-p[1]*q[0])))}));
   const pin=new Set(T[h.t].v),even=uv=>{let left=0;for(let r=0;r<=rounds;r++){const sum=new Map([...uv.keys()].map(v=>[v,[0,0,0]]));order.forEach((i,z)=>{const v=T[i].v,x=X[z],w=W[z];let c=0,s=0;for(let k=0;k<3;k++){const m=(k+1)%3,a=[x[m][0]-x[k][0],x[m][1]-x[k][1]],b=[uv.get(v[m])[0]-uv.get(v[k])[0],uv.get(v[m])[1]-uv.get(v[k])[1]];c+=w[k]*(a[0]*b[0]+a[1]*b[1]);s+=w[k]*(a[0]*b[1]-a[1]*b[0])}const l=Math.hypot(c,s)||1;c/=l;s/=l;if(r===rounds){for(let k=0;k<3;k++){const m=(k+1)%3,a=[x[m][0]-x[k][0],x[m][1]-x[k][1]],p=uv.get(v[k]),q=uv.get(v[m]);left+=w[k]*((q[0]-p[0]-c*a[0]+s*a[1])**2+(q[1]-p[1]-s*a[0]-c*a[1])**2)}return}
     for(let k=0;k<3;k++){const m=(k+1)%3,a=[x[m][0]-x[k][0],x[m][1]-x[k][1]],R=[c*a[0]-s*a[1],s*a[0]+c*a[1]],p=uv.get(v[k]),q=uv.get(v[m]),A=sum.get(v[k]),B=sum.get(v[m]);A[0]+=w[k]*(q[0]-R[0]);A[1]+=w[k]*(q[1]-R[1]);A[2]+=w[k];B[0]+=w[k]*(p[0]+R[0]);B[1]+=w[k]*(p[1]+R[1]);B[2]+=w[k]}});
    if(r<rounds)for(const [v,a] of sum)if(!pin.has(v)&&a[2])uv.set(v,[a[0]/a[2],a[1]/a[2]])}return{uv,left}};
   const a=even(uv),b=even(new Map([...uv.keys()].map(v=>[v,flat(P[v])])));uv=(a.left<=b.left?a:b).uv}
  return{tris:order,uv,n}}
 function cut(L,pieces,up=.002){const O={positions:[],normals:[],uvs:[],indices:[]},box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))],B=pieces.map(box);let area=0,worst=0,sum=0;
  for(const i of L.tris){const t=T[i],q=t.v.map(v=>L.uv.get(v)),b=box(q),D=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[2][0]-q[0][0])*(q[1][1]-q[0][1]);if(!(D>1e-12))continue;let laid=0;
   pieces.forEach((piece,z)=>{const c=B[z];if(c[0]>b[2]||c[2]<b[0]||c[1]>b[3]||c[3]<b[1])return;let v=q.map((a,k)=>({a,k:[0,1,2].map(m=>+(m===k))}));const turn=Math.sign(piece.reduce((s,p,m)=>{const w=piece[(m+1)%piece.length];return s+p[0]*w[1]-w[0]*p[1]},0));
    for(let e=0;e<piece.length&&v.length;e++){const [ax,ay]=piece[e],[bx,by]=piece[(e+1)%piece.length],side=o=>turn*((bx-ax)*(o.a[1]-ay)-(by-ay)*(o.a[0]-ax)),o=[];for(let m=0;m<v.length;m++){const a=v[m],w=v[(m+1)%v.length],s=side(a),r=side(w);if(s>=0)o.push(a);if((s>=0)!==(r>=0)){const h=s/(s-r),mix=(x,y)=>x+(y-x)*h;o.push({a:a.a.map((x,y)=>mix(x,w.a[y])),k:a.k.map((x,y)=>mix(x,w.k[y]))})}}v=o}
    if(v.length<3)return;const at=O.positions.length/3;for(const o of v){let p=[0,0,0],n=[0,0,0],l=[0,0,0];for(let k=0;k<3;k++){p=add(p,t.p[k],o.k[k]);n=add(n,t.n[k],o.k[k]);l=add(l,unit(lift[t.v[k]]),o.k[k])}O.positions.push(...add(p,unit(l),up));O.normals.push(...unit(n));O.uvs.push(...o.a)}
    for(let m=1;m+1<v.length;m++){O.indices.push(at,at+m,at+m+1);laid+=Math.abs((v[m].a[0]-v[0].a[0])*(v[m+1].a[1]-v[0].a[1])-(v[m+1].a[0]-v[0].a[0])*(v[m].a[1]-v[0].a[1]))/2}});
   // how much this triangle is pulled or squeezed: the two singular values of body to sticker
   if(laid){const e=unit(sub(t.p[1],t.p[0])),f=cross(t.f,e),x=t.p.map(p=>[dot(sub(p,t.p[0]),e),dot(sub(p,t.p[0]),f)]),d=x[1][0]*x[2][1],a=(q[1][0]-q[0][0])/x[1][0],c=(q[1][1]-q[0][1])/x[1][0],bb=((q[2][0]-q[0][0])-a*x[2][0])/x[2][1],dd=((q[2][1]-q[0][1])-c*x[2][0])/x[2][1],s=a*a+bb*bb+c*c+dd*dd,g=Math.abs(a*dd-bb*c),hi=Math.sqrt((s+Math.sqrt(Math.max(0,s*s-4*g*g)))/2),lo=g/hi,off=Math.max(hi,1/lo)-1;area+=laid;sum+=off*laid;worst=Math.max(worst,off)}}
  return{positions:Float32Array.from(O.positions),normals:Float32Array.from(O.normals),uvs:Float32Array.from(O.uvs),indices:Uint16Array.from(O.indices),area,mean:sum/area,worst}}
 return{T,P,hit,lay,cut}}
module.exports={surface};
