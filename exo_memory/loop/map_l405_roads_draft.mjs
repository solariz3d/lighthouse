// node map_l405_roads_draft.mjs <builder repo root> [show]: the librarian's first draft of the new road lines (map_l405_roads_for_real_cars_2026-12-24.md).
// The ring from a list of corners, the other ways by a least-cost search over the baked land on a 20 m grid. Only reads the repo; writes new.json where it is run.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
const repo = process.argv[2], at = (p) => import(pathToFileURL(repo + '/app/home/world/' + p).href);
const L = await at('outside/land.js'), NET = await at('outside/network.js');
const raw = zlib.gunzipSync(fs.readFileSync(repo + '/app/home/world/outside/land.bin')), land = L.parseLand(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const C = 20, HALF = 6000, N = 2 * HALF / C + 1, H = new Float32Array(N * N), rough = new Float32Array(N * N), id = (i, j) => j * N + i;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[id(i, j)] = land.at(i * C - HALF, j * C - HALF);
// how much the ground rises or falls within 40 m of a point: the earth a road there would have to move
for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) { let lo = 1e9, hi = -1e9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const v = H[id(i + a, j + b)]; if (v < lo) lo = v; if (v > hi) hi = v; } rough[id(i, j)] = hi - lo; }
const river = NET.RIVER.p.filter((_, i) => i % 2 === 0), wet = new Uint8Array(N * N); for (const [x, , z] of river) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = Math.round((x + HALF) / C) + a, j = Math.round((z + HALF) / C) + b; if (i >= 0 && j >= 0 && i < N && j < N) wet[id(i, j)] = 1; }
const keep = [(x, z) => Math.hypot(x + 1315, z + 2696) < 1500];
const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [1, 2], [-2, 1], [-1, 2], [2, -1], [1, -2], [-2, -1], [-1, -2]];
function way(from, to, { shun = keep, w = 0.12 } = {}) {
  const s = id(Math.round((from[0] + HALF) / C), Math.round((from[1] + HALF) / C)), g = id(Math.round((to[0] + HALF) / C), Math.round((to[1] + HALF) / C)), G = new Float32Array(N * N).fill(1e12), prev = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N);
  const heap = [[0, s]], push = (e) => { heap.push(e); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[k], heap[c]] = [heap[c], heap[k]]; k = c; } } return t; };
  G[s] = 0; const gi = g % N, gj = (g / N) | 0;
  while (heap.length) { const [, k] = pop(); if (done[k]) continue; done[k] = 1; if (k === g) break; const i = k % N, j = (k / N) | 0;
    for (const [a, b] of D) { const p = i + a, q = j + b; if (p < 2 || q < 2 || p >= N - 2 || q >= N - 2) continue; const m = id(p, q); if (done[m]) continue; const x = p * C - HALF, z = q * C - HALF; if (shun.some((f) => f(x, z)) && m !== g) continue;
      const l = Math.hypot(a, b) * C, gr = Math.abs(H[m] - H[k]) / l, c = G[k] + l * (1 + (gr / 0.07) ** 2 * 1.5 + Math.max(0, rough[m] - 3) * w + (wet[m] ? 12 : 0)); if (c < G[m]) { G[m] = c; prev[m] = k; push([c + Math.hypot(p - gi, q - gj) * C, m]); } } }
  if (prev[g] < 0) return null; const p = []; for (let k = g; k >= 0; k = prev[k]) p.push([(k % N) * C - HALF, ((k / N) | 0) * C - HALF, H[k], rough[k]]); return p.reverse(); }
const pol = (t, r) => [r * Math.cos(t * Math.PI / 180), r * Math.sin(t * Math.PI / 180)];

const deg=Math.PI/180, runs=NET.runs, road=(n)=>NET.ROADS.find((r)=>r.name===n);
const near=(p,x,z)=>{let d=1e9;for(const q of p)d=Math.min(d,Math.hypot(q[0]-x,q[1]-z));return d;};
const R0=1536, rim=(t)=>{const p=road("rim road").p;let b=p[0],e=9;for(const q of p){let a=Math.atan2(q[1],q[0])/deg-t;a-=360*Math.round(a/360);if(Math.abs(a)<e){e=Math.abs(a);b=q;}}return Math.hypot(...b);};
// ---- the ring: about 95 m off the rock foot, out into every gap and round every nose; pinned where a place or a bridge already meets it ----
const roughAt=(x,z)=>{const i=Math.round((x+HALF)/C),j=Math.round((z+HALF)/C);return rough[id(i,j)];};
const M=1440, T=(k)=>k*360/M, free=new Float64Array(M);
for(let k=0;k<M;k++){let r=1120;for(;r<1900;r+=10){const [x,z]=pol(T(k),r);if(roughAt(x,z)>7||land.at(x,z)>16)break;}free[k]=r;}
const PIN=[[17,5],[-56,5],[166,5],[118,5.5],[-143,6.5],[64.7,3],[-93.8,3],[-81,2.5],[-116,2.5]];
const pin=(t)=>{let m=0;for(const [a,w] of PIN){let d=Math.abs(t-a);d=Math.min(d,360-d);m=Math.max(m,Math.min(1,Math.max(0,(w+5-d)/5)));}return m*m*(3-2*m);};

// the ring by hand: corners [bearing, metres out, radius of the bend], straights between them
const V=[[-174,1590,260],[-161,1470,220],[-146,1560,300],[-131,1430,240],[-118,1555,320],[-100,1590,420],[-84,1545,380],[-68,1500,300],[-52,1570,260],[-38,1430,230],[-22,1600,240],[-9,1470,220],[4,1640,240],[17,1550,420],[29,1520,260],[44,1400,240],[60,1520,300],[75,1500,300],[91,1590,300],[103,1800,170],[116,1540,260],[131,1500,300],[146,1420,220],[159,1530,300],[172,1560,320]], Q=V.map(([t,r,R])=>[...pol(t,r),R]), nV=Q.length, line=[];
for(let i=0;i<nV;i++){const p=Q[(i+nV-1)%nV],q=Q[i],n=Q[(i+1)%nV],u=[p[0]-q[0],p[1]-q[1]],w=[n[0]-q[0],n[1]-q[1]],lu=Math.hypot(...u),lw=Math.hypot(...w);const c=(u[0]*w[0]+u[1]*w[1])/lu/lw,ang=Math.PI-Math.acos(Math.max(-1,Math.min(1,c)));let tan=q[2]*Math.tan(ang/2);const cap=0.47*Math.min(lu,lw);let R=q[2];if(tan>cap){R=R*cap/tan;tan=cap;}
 const A=[q[0]+u[0]/lu*tan,q[1]+u[1]/lu*tan],B=[q[0]+w[0]/lw*tan,q[1]+w[1]/lw*tan],bis=[u[0]/lu+w[0]/lw,u[1]/lu+w[1]/lw],lb=Math.hypot(...bis)||1,O=[q[0]+bis[0]/lb*R/Math.cos(ang/2),q[1]+bis[1]/lb*R/Math.cos(ang/2)];
 let a0=Math.atan2(A[1]-O[1],A[0]-O[0]),a1=Math.atan2(B[1]-O[1],B[0]-O[0]),d=a1-a0;d-=2*Math.PI*Math.round(d/2/Math.PI);const m=Math.max(1,Math.ceil(Math.abs(d)*R/8));for(let k=0;k<=m;k++)line.push([O[0]+R*Math.cos(a0+d*k/m),O[1]+R*Math.sin(a0+d*k/m)]);
 if(process.argv[3])console.log(V[i].join(),"bend",Math.round(ang/deg),"deg, radius",Math.round(R));}
line.push(line[0]);const ringE=NET.even(line,10,12);
// ---- the back roads and the big loop: found over the ground, then rounded ----
const round=(p,pass)=>NET.even(NET.curve(NET.even(p.map((q)=>[q[0],q[1]]),70,3),10),10,pass);
const nuc=road("to the nuclear plant").p, sol=road("to the solar farm").p;
const inRing=(x,z)=>Math.hypot(x,z)<1560;
const W1=way([2950,980],pol(1.5,1580),{shun:[...keep,inRing,(x,z)=>near(nuc.filter((q)=>Math.hypot(...q)<2500),x,z)<260],w:0.10});
const E1=way([-2960,260],pol(178,1580),{shun:[...keep,inRing,(x,z)=>near(sol,x,z)<190],w:0.05});
const water=NET.RIVER.p.map((q)=>[q[0],q[2]]), rs=runs(water), iR=water.findIndex((q,i)=>rs[i]>3000&&Math.hypot(...q)>1560&&q[0]<-900);
const Mx=-1315,Mz=-2696;
const bank=[];for(let i=iR;i<water.length-6;i+=4){const a=water[Math.max(0,i-5)],b=water[Math.min(water.length-1,i+5)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let s=1;const n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];if((water[i][0]+n[0]*50-Mx)**2+(water[i][1]+n[1]*50-Mz)**2<(water[i][0]-Mx)**2+(water[i][1]-Mz)**2)s=-1;const v=[water[i][0]+s*n[0]*62,water[i][1]+s*n[1]*62];bank.push(v);if(v[1]<-3650)break;}
const cross=bank[bank.length-1];
const S1=way([cross[0]+150,cross[1]-160],[-760,-4330],{w:0.1}), S2=way([-760,-4330],pol(-101,1640),{w:0.1});
const joinAt=ringE.reduce((b,q)=>Math.hypot(q[0]-bank[0][0],q[1]-bank[0][1])<Math.hypot(b[0]-bank[0][0],b[1]-bank[0][1])?q:b);
const big=round([joinAt,...bank,...(S1||[]),...(S2||[]).slice(1)],14);

// each new road ends square on what it meets: cut where it first comes within 60 m of it, then one step on to it
const meet=(p,to,end)=>{const q=end?[...p]:[...p].reverse();let k=q.findIndex((v,i)=>i>q.length/2&&near(to,...v)<60);if(k<0)k=q.length-1;const o=q.slice(0,k),e=o[o.length-1]||q[0];o.push(to.reduce((b,v)=>Math.hypot(v[0]-e[0],v[1]-e[1])<Math.hypot(b[0]-e[0],b[1]-e[1])?v:b));return end?o:o.reverse();};
const west=meet(round(W1,8),ringE,true),east=meet(round(E1.slice(5),6),ringE,true),loop=meet(big.slice(6),ringE,true);
const NEW={ring:ringE,west:NET.even(west,10,4),east:NET.even(east,10,4),big:NET.even(loop,10,4)};
const radii=(p)=>{const o=[];for(let i=2;i<p.length-2;i++){const a=p[i-2],b=p[i],c=p[i+2],A=Math.hypot(b[0]-c[0],b[1]-c[1]),B=Math.hypot(a[0]-c[0],a[1]-c[1]),D=Math.hypot(a[0]-b[0],a[1]-b[1]),K=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;o.push(K<1e-6?1e9:A*B*D/(4*K));}return o;};
for(const [n,p] of Object.entries(NEW)){if(!p){console.log(n,"NONE");continue;}const s=runs(p),q=radii(p),sh=(a,b)=>(100*q.filter((v)=>v>=a&&v<b).length/q.length).toFixed(0)+" %";let hi=0,ro=0;for(const v of p){hi=Math.max(hi,land.at(...v));ro=Math.max(ro,roughAt(...v));}
 console.log(n+": "+Math.round(s[s.length-1])+" m; least radius "+Math.round(Math.min(...q))+"; under 175: "+sh(0,175)+", 175 to 600: "+sh(175,600)+", 600 to 1500: "+sh(600,1500)+", over: "+sh(1500,1e12)+"; highest ground "+hi.toFixed(0)+" m, roughest "+ro.toFixed(0));}
fs.writeFileSync("new.json",JSON.stringify(NEW));
