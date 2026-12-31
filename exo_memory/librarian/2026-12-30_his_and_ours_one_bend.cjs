const fs=require('fs');const run='Z:/consonance/e-d1001/whole/drives/1-thunderhead-straight/runs/E-83-thunderhead-084-straight';
const ld='Z:/consonance/e-d1001/whole/t84s/line/';const rd=f=>fs.readFileSync(f,'utf8').trim().split(/\r?\n/);
const nm=w=>ld+fs.readdirSync(ld).find(f=>f.startsWith('t180_'+w+'_'));
const L=rd(nm('profile')).slice(1).map(l=>l.split(',').map(Number)),U=new Map(rd(nm('up')).slice(1).map(l=>{const q=l.split(',').map(Number);return[q[0],q.slice(1)]}));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((x,i)=>x-b[i]),nrm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const near=(p,a,b)=>{let m=1e9,k=a;for(let i=a;i<=b;i++){const d=Math.hypot(p[0]-L[i][1],p[1]-L[i][2],p[2]-L[i][3]);if(d<m){m=d;k=i}}return[k,m]};
const side=(p,k)=>{const T=nrm(sub(L[k+3].slice(1,4),L[k-3].slice(1,4)));let u=null;for(let j=0;j<20&&!u;j++)u=U.get(k-j)||U.get(k+j);return dot(sub(p,L[k].slice(1,4)),nrm(cross(u,T)))};
const A=4180,B=4720;
// ours from raw world positions, against Echo's own column, to fix the sign
const D=JSON.parse(fs.readFileSync('Z:/consonance/e-d1001/read/d83.json')),e=new Map(D.E.map(x=>[x[0].toFixed(3),x[1]]));
const O=D.A.filter(s=>s[2]===1&&s[1]>=A&&s[1]<=B);
let cols=null;for(const f of fs.readdirSync(run+'/rec').filter(f=>/^rec_/.test(f)).sort()){for(const l of rd(run+'/rec/'+f)){const p=l.split('\t');if(p[0]==='H')console.log(p[1],(p[2]||'').slice(0,420))}break}
const H=JSON.parse(fs.readFileSync('Z:/consonance/a-d997/his.json')),his=[];
for(const h of H){const p=[h.x,h.y,h.z],[k,m]=near(p,A-40,B+40);if(m>12||k<A||k>B)continue;const v=[h.vx,h.vy,h.vz],l=[h.lx,h.ly,h.lz];let u=U.get(k)||U.get(k-1)||U.get(k+1);if(!u)continue;his.push({k,off:side(p,k),kmh:h.kmh,t:h.t,slide:Math.atan2(dot(cross(v,l),u),dot(v,l))*57.2958,gas:h.gas,brake:h.brake})}
const bin=(k,st)=>Math.round(k/st)*st,ST=10,out=[];
for(let r=A;r<=B;r+=ST){const o=O.filter(s=>bin(s[1],ST)===r),h=his.filter(s=>bin(s.k,ST)===r),m=(z,f)=>z.length?+(z.reduce((a,x)=>a+f(x),0)/z.length).toFixed(2):null;const ed=o.map(s=>e.get(s[0].toFixed(3))).filter(x=>x!==undefined);
out.push({r,o:[m(o,s=>s[4]),m(o,s=>s[3]),m(o,s=>s[6]),m(o,s=>s[0]),m(o,s=>s[12]),m(o,s=>s[13]),ed.length?Math.min(...ed):null],h:[m(h,s=>s.off),m(h,s=>s.kmh),m(h,s=>s.slide),m(h,s=>s.t),m(h,s=>s.gas),m(h,s=>s.brake)]})}
fs.writeFileSync(__dirname+'/paths.json',JSON.stringify(out));
console.log('row | ours off kmh slide t gas brake edge | his off kmh slide t gas brake');for(const x of out)console.log(x.r,x.o.join(' '),'|',x.h.join(' '));
