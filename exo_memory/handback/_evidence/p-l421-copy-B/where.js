const fs=require('fs'),[,,road,near,dir]=process.argv
const T=fs.readFileSync(road,'utf8').split(/\r?\n/),n=+T.find(l=>l.startsWith('n=')).slice(2),e=+T.find(l=>l.startsWith('every=')).slice(6)
const Q=T.filter(l=>/^-?\d/.test(l)).map(l=>l.split(',').slice(0,3).map(Number)),N=fs.readFileSync(near,'utf8').trim().split('\n').map(Number)
const B=500,K=Math.ceil(n/B),b=Array.from({length:K},()=>({s:0,br:0,nose:0,files:new Set()}));const per=[]
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.tsv'))){let tot=0,last=-1,rows=new Set()
 for(const l of fs.readFileSync(dir+'/'+f,'utf8').split('\n')){if(l[0]!=='S')continue;const w=l.split('\t').map(Number),t=w[1];if(t-last<0.095)continue;const dt=Math.min(0.1,t-last);last=t
  const p=[w[10],w[11],w[12]],v=[w[15],w[17]],L=[w[18],w[20]];let bi=0,bd=1e18;for(let i=0;i<Q.length;i++){const d=(Q[i][0]-p[0])**2+(Q[i][1]-p[1])**2+(Q[i][2]-p[2])**2;if(d<bd){bd=d;bi=i}}
  const k=Math.floor(bi*e/B),c=b[k];c.s+=dt;tot+=dt;rows.add(k);c.files.add(f);if(w[6]>0.05)c.br+=dt
  const a=Math.abs(Math.atan2(v[0]*L[1]-v[1]*L[0],v[0]*L[0]+v[1]*L[1]))*57.3;if(a>20)c.nose+=dt}
 per.push([f.slice(0,17),tot.toFixed(0),[...rows].sort((a,b)=>a-b).join(',')])}
b.forEach((c,k)=>console.log(k*B,c.s.toFixed(0)+' s','brake',(100*c.br/c.s).toFixed(0)+'%','nose>20',(100*c.nose/c.s).toFixed(0)+'%','files',c.files.size,'near',(100*N.slice(k*B,k*B+B).reduce((a,x)=>a+x,0)/B).toFixed(0)+'%'))
per.sort((a,b)=>b[1]-a[1]).slice(0,14).forEach(p=>console.log(p.join('\t')))
