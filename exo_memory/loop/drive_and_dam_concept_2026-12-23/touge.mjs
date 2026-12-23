// where can a hairpin road climb today's rock? For every cell: the least height that must be reshaped to get there at 9 % or gentler
import fs from 'fs';const B='./src/app/home/world/';const land=await import(B+'outside/land.js'),{AREAS}=await import(B+'areas/plan.js'),K=await import(B+'areas/links.js');const D=Math.PI/180;
const f=fs.readFileSync(B+'outside/land.bin'),L=land.parseLand(f.buffer.slice(f.byteOffset,f.byteOffset+f.length),[]),k=.0075/land.H_STEP,at=(x,z)=>(L.at(x,z)+40)*k-40;
const st=16,n=563,o=-4496,h=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=at(o+i*st,o+j*st);
const mv=[];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const g=(p,q)=>q?g(q,p%q):Math.abs(p);if((a||b)&&g(a,b)===1)mv.push([a,b,Math.hypot(a,b)*st])}
const G=.09,d=new Float64Array(n*n).fill(1e12),pr=new Int32Array(n*n).fill(-1),len=new Float32Array(n*n);const hp=[];const push=(v,c)=>{let i=hp.length;hp.push([v,c]);while(i){const q=(i-1)>>1;if(hp[q][0]<=v)break;hp[i]=hp[q];i=q}hp[i]=[v,c]},pop=()=>{const r=hp[0],e=hp.pop();if(hp.length){let i=0;for(;;){let l=2*i+1;if(l>=hp.length)break;if(l+1<hp.length&&hp[l+1][0]<hp[l][0])l++;if(hp[l][0]>=e[0])break;hp[i]=hp[l];i=l}hp[i]=e}return r};
for(const r of K.ROADS)for(const[x,z]of r.p){const c=Math.round((z-o)/st)*n+Math.round((x-o)/st);if(d[c]){d[c]=0;push(0,c)}}
while(hp.length){const[v,c]=pop();if(v>d[c])continue;const i=c%n,j=(c-i)/n;for(const[a,b,l]of mv){const I=i+a,J=j+b;if(I<4||J<4||I>n-5||J>n-5)continue;const m=J*n+I,e=Math.max(0,Math.abs(h[m]-h[c])-G*l);
 // the ground between the two ends must not stand far above or below the road either
 let bump=0;for(let q=1;q<4;q++){const y=at(o+(i+a*q/4)*st,o+(j+b*q/4)*st),w=h[c]+(h[m]-h[c])*q/4;bump=Math.max(bump,Math.abs(y-w)-3)}
 const w=v+e+Math.max(0,bump)*.7+l*.0016;if(w<d[m]){d[m]=w;pr[m]=c;len[m]=len[c]+l;push(w,m)}}}
const sees=(x,z,y)=>{const R=Math.hypot(x,z);for(let s=.04;s<.97;s+=20/R){if(at(x*(1-s),z*(1-s))>(y+2)*(1-s)+12*s)return false}return true};
const c=[];for(let j=8;j<n-8;j+=2)for(let i=8;i<n-8;i+=2){const m=j*n+i;if(h[m]<110)continue;let lo=1e9,hi=-1e9;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const y=h[(j+b)*n+i+a];lo=Math.min(lo,y);hi=Math.max(hi,y)}if(hi-lo>9)continue;const x=o+i*st,z=o+j*st;c.push({m,x,z,y:h[m],v:d[m],len:len[m],R:Math.hypot(x,z),b:Math.atan2(z,x)/D})}
console.log('flat places over 110 m, 100 m across:',c.length,'reached with under 5 m reshaped:',c.filter(q=>q.v-q.len*.0016<5).length);
c.sort((a,b)=>a.v/a.y-b.v/b.y);const pick=[];for(const q of c){if(pick.length>13)break;if(q.R>4300||pick.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<450))continue;q.see=sees(q.x,q.z,q.y);pick.push(q)}
for(const q of pick)console.log(`bearing ${q.b.toFixed(0)} dist ${q.R.toFixed(0)} height ${q.y.toFixed(0)} road ${q.len.toFixed(0)} m, reshaped ${(q.v-q.len*.0016).toFixed(0)} m, sees the hub ${q.see}`);
const t=c.filter(q=>q.R<4300&&sees(q.x,q.z,q.y));console.log('that see the hub:',t.length);const p2=[];for(const q of t){if(p2.length>7)break;if(p2.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<450))continue;p2.push(q);console.log(`  SEES: bearing ${q.b.toFixed(0)} dist ${q.R.toFixed(0)} height ${q.y.toFixed(0)} road ${q.len.toFixed(0)} m, reshaped ${(q.v-q.len*.0016).toFixed(0)} m`)}
// one big flat site for town and houses together, 760 x 460 m, near the river
const rv=JSON.parse(fs.readFileSync('page/river.json')).p,T=[];for(let b=-180;b<180;b+=4)for(let r=760;r<=1240;r+=60){const X=r*Math.cos(b*D),Z=r*Math.sin(b*D);let lo=1e9,hi=-1e9;for(let u=-380;u<=380;u+=38)for(let w=-230;w<=230;w+=46){const y=at(X-u*Math.sin(b*D)+w*Math.cos(b*D),Z+u*Math.cos(b*D)+w*Math.sin(b*D));lo=Math.min(lo,y);hi=Math.max(hi,y)}T.push({b,r,d:hi-lo,rv:Math.min(...rv.map(q=>Math.hypot(q[0]-X,q[1]-Z)))})}
T.sort((a,b)=>a.d-b.d);console.log('town sites:',T.filter(q=>q.rv<560).slice(0,7).map(q=>`${q.b}/${q.r} rise ${q.d.toFixed(1)} river ${q.rv.toFixed(0)}`).join(' | '),'\n any:',T.slice(0,5).map(q=>`${q.b}/${q.r} rise ${q.d.toFixed(1)} river ${q.rv.toFixed(0)}`).join(' | '));
console.log('roads km',(K.ROADS.reduce((s,r)=>s+K.lengthOf(r.p),0)/1000).toFixed(1),'lines',K.LINES.map(l=>l.name+' '+(K.lengthOf(l.p)/1000).toFixed(1)).join(', '));
