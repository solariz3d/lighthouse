// how the nose goes out for a bend: the slide against the bend of the common line (what the road will ask) and against the car's own path
const fs=require('fs'),A=JSON.parse(fs.readFileSync(__dirname+'/laps.json')),{R}=require('./passes9.js');
const T=0,ROW=1,V=2,SL=3,ST=4,GAS=5,BR=6,AC=7,ON=9,OFF=10;const n=R.n;const B=R.BEND||R.bend;if(!B)throw Error(Object.keys(R).join());
const w=k=>((Math.round(k)%n)+n)%n;const need=(row,v)=>{let s=0;for(let d=-8;d<=8;d++)s+=B[w(row+d)];return(v/3.6)**2*s/17+9.81*0};
const med=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},q=(a,p)=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(p*a.length))]:NaN};
const lean=k=>9.81*R.E[w(k)][1];
// what the tyres must do across the road for the line's bend
const EV=[];
for(const a of A){const r=a.r;let seg=[[]];for(let i=0;i<r.length;i++){if(i&&(r[i][0]-r[i-1][0]>.08||r[i][0]<r[i-1][0]||Math.abs(r[i][1]-r[i-1][1])>40&&Math.abs(r[i][1]-r[i-1][1])<n-60))seg.push([]);seg[seg.length-1].push(r[i])}
 for(const s of seg){if(s.length<100)continue;const m=s.length;const nd=s.map(x=>need(x[ROW],x[V])+lean(x[ROW]));
  const at=(t,i)=>{let j=i;while(j<m-1&&s[j][0]<t)j++;while(j>0&&s[j][0]>t)j--;return j};
  for(let i=1;i<m;i++){for(const g of[1,-1]){ // the need passes 20 upward in direction g, and stays over 20 on the mean of the next 0.6 s
    if(!(g*nd[i-1]<20&&g*nd[i]>=20))continue;const j=at(s[i][0]+.7,i);if(s[j][0]-s[i][0]<.6)continue;let c=0;for(let k=i;k<j;k++)c+=g*nd[k]>14?1:0;if(c/(j-i)<.9)continue;
    if(EV.length){const e=EV[EV.length-1];if(e.lap===a.name&&e.g===g&&s[i][0]-e.t<1&&s[i][0]>=e.t)continue}const b=at(s[i][0]-1.2,i);if(s[i][0]-s[b][0]<1)continue;
    const plate=med(nd.slice(i,j).map(x=>g*x)),held=med(s.slice(at(s[i][0]+.3,i),j).map(x=>g*x[SL]));if(held<6)continue;
    // half and tenth crossing times, last crossing before being held
    const cross=(f,lev,from,to)=>{for(let k=to;k>from;k--)if(f(k)>=lev&&f(k-1)<lev)return s[k][0];return NaN};
    const pk=at(s[i][0]+.35,i);const sl=k=>g*s[k][SL];const first=(lev)=>{for(let k=b+1;k<j;k++)if(sl(k)>=lev&&sl(k-1)<lev){let ok=1;for(let z=k;z<Math.min(j,k+10);z++)if(sl(z)<lev-2)ok=0;if(ok)return s[k][0]}return NaN};
    const s0=sl(b);const t2=first(3),t50=first(held*.5),t90=first(held*.9),n50=(()=>{for(let k=b+1;k<j;k++)if(g*nd[k]>=plate*.5&&g*nd[k-1]<plate*.5)return s[k][0];return NaN})();
    let peak=0,rate=0,stk=0,tstick=NaN;for(let k=b;k<j;k++){peak=Math.max(peak,sl(k));if(k>5)rate=Math.max(rate,(sl(k)-sl(k-6))/(s[k][0]-s[k-6][0]));}
    const pm=s.slice(b,j);let gasoff=0,br=0;for(let k=b;k<j;k++){const d=k?Math.min(.05,s[k][0]-s[k-1][0]):0;if(s[k][GAS]<.5)gasoff+=d;if(s[k][BR]>.1)br+=d}
    EV.push({t:s[i][0],own:med(s.slice(at(s[i][0]+.3,i),j).map(x=>g*x[AC])),who:a.name.slice(0,3),lap:a.name,row:Math.round(s[i][ROW]),g,v:s[i][V],plate,held,before:s0,lead3:s[i][0]-t2,lead50:n50-t50,to90:t90-t2,late90:t90-s[i][0],peak,rate,gasoff,br})}}}}
fs.writeFileSync(__dirname+'/ev.json',JSON.stringify(EV));
const f=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'-';const row=(name,z)=>console.log(name.padEnd(22),'n',String(z.length).padStart(3),' asked',f(med(z.map(e=>e.plate)),0),' km/h',f(med(z.map(e=>e.v)),0),' lead50 s',['.25','.5','.75'].map(p=>f(q(z.map(e=>e.lead50),+p))).join('/'),' 3deg->90%',f(med(z.map(e=>e.to90))),' 90% after bend',f(med(z.map(e=>e.late90))),' own path',f(med(z.map(e=>e.own)),0),' held',f(med(z.map(e=>e.held)),0),' peak',f(med(z.map(e=>e.peak)),0),' deg/s',f(med(z.map(e=>e.rate)),0),' gasoff',f(med(z.map(e=>e.gasoff))),' brake',f(med(z.map(e=>e.br))));
for(const who of['his','our'])row(who+' all',EV.filter(e=>e.who===who));
for(const[a,b]of[[120,220],[220,300],[300,380],[380,520]])for(const who of['his','our'])row(`${who} ${a}-${b}`,EV.filter(e=>e.who===who&&e.v>=a&&e.v<b));
for(const[a,b]of[[15,30],[30,50],[50,80],[80,200]])for(const who of['his','our'])row(`${who} asked ${a}-${b}`,EV.filter(e=>e.who===who&&e.plate>=a&&e.plate<b));
// bend by bend
const G=[];for(const e of EV.slice().sort((x,y)=>x.row-y.row)){const l=G.find(h=>h.g===e.g&&Math.abs(h.row-e.row)<45);l?l.z.push(e):G.push({g:e.g,row:e.row,z:[e]})}
console.log('\nbend by bend, where both have passes');for(const h of G){const a=h.z.filter(e=>e.who==='his'),b=h.z.filter(e=>e.who==='our');if(a.length<2||!b.length)continue;for(const[nm,z]of[['his',a],['our',b]])row(`${h.row} ${nm}`,z)}
