// the hopping sum against the wheels of our own laps in the game, 50 rows at a time, at the speeds really driven
const fs=require('fs'),A=JSON.parse(fs.readFileSync('laps.json')),{light}=require('C:/consonance-scratch/c-d994/driver/lines/hop.js');const{E,W}=require('C:/consonance-scratch/c-d988-rec/exo_memory/handback/p-d998-hump-C_2026-12-30_evidence/sweep.js');const n=E.length;
const near=E.map(()=>false);E.forEach((r,k)=>{if(r.air)for(let d=-5;d<=120;d++)near[(k+d+n)%n]=true});
const X=[],Y=[];for(const a of A.filter(a=>/^ours [12]/.test(a.name))){const v=new Array(n).fill(0),g=new Array(Math.ceil(n/50)).fill(0);for(let i=1;i<a.r.length;i++){const k=Math.floor(a.r[i][1]);if(a.r[i][1]<a.r[i-1][1]&&k<400)break;v[(k+n)%n]=a.r[i][2]/3.6;if(a.r[i][9]<=2&&a.r[i][9]>=0&&!near[(k+n)%n])g[Math.floor(k/50)]+=Math.min(.03,a.r[i][0]-a.r[i-1][0])}
 let l=30;for(let k=0;k<n;k++)v[k]?l=v[k]:v[k]=l;const m=light(E,W,v),s=g.map((_,i)=>m.slice(i*50,i*50+50).reduce((p,q)=>p+q,0));g.forEach((x,i)=>{if(i<8)return;X.push(x);Y.push(s[i])});
 console.log(a.name,'game',g.reduce((p,q)=>p+q,0).toFixed(2),'s, sum',s.reduce((p,q)=>p+q,0).toFixed(2));for(let i=8;i<g.length;i++)if(g[i]>.08||s[i]>.12)console.log('  ',i*50,g[i].toFixed(2),s[i].toFixed(2))}
const c=(a,b)=>X.filter((x,i)=>a(x)&&b(Y[i])).length;console.log('both light',c(x=>x>.05,y=>y>.05),'only game',c(x=>x>.05,y=>y<=.05),'only sum',c(x=>x<=.05,y=>y>.05),'neither',c(x=>x<=.05,y=>y<=.05));
const r=v=>v.map((x,i)=>[x,i]).sort((a,b)=>a[0]-b[0]).map(([,i],k)=>[i,k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
