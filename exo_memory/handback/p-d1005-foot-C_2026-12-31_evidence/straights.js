// what the net asks on the near straights (radius over 500 m by the line, over 30 m), from answers.exe. node straights.js <file>
const fs=require('fs'),L='Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv'
const P=fs.readFileSync(L,'utf8').split(/\r?\n/).filter(l=>/^\d/.test(l)).map(l=>l.split(',').slice(1,4).map(Number)),n=P.length
const rad=i=>{const w=15,a=P[(i-w+n)%n],b=P[i%n],c=P[(i+w)%n],u=b.map((v,k)=>v-a[k]),v=c.map((x,k)=>x-b[k]),nu=Math.hypot(...u),nv=Math.hypot(...v),d=Math.min(1,u.reduce((s,x,k)=>s+x*v[k],0)/nu/nv),an=Math.acos(d);return an<1e-6?1e9:(nu+nv)/2/an}
const near=P.map((_,i)=>rad(i)>500);fs.writeFileSync('Z:/consonance/c-d1005/air/near.txt',near.map(x=>x?1:0).join('\n')+'\n')
const R=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').slice(1).map(l=>l.split('\t').map(Number)).map(r=>({t:r[0],row:r[1],v:r[2]*3.6,nose:r[3]*57.3,tb:r[4],bu:r[5],foot:r[6],ov:r[7],w:r[8],rf:r[9],af:r[10],rb:r[11],ab:r[12]})).filter(r=>r.t>6)
const S=R.filter(r=>near[Math.round(r.row)%n]),pc=(a,f)=>(100*a.filter(f).length/a.length).toFixed(0)+' %',q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]}
console.log('near straights',(S.length*.012).toFixed(1),'s of',(R.length*.012).toFixed(1),'| asked flat',pc(S,r=>r.af>.95),' half',pc(S,r=>r.af>.05&&r.af<=.95),' off/brake',pc(S,r=>r.af<=.05))
console.log('raw foot (1.2 is the edge of flat), 10 25 50 75 90 %:',[.1,.25,.5,.75,.9].map(p=>q(S.map(r=>r.rf),p).toFixed(2)).join(' '))
console.log('raw button (over 0 is down), same:',[.1,.25,.5,.75,.9].map(p=>q(S.map(r=>r.rb),p).toFixed(2)).join(' '),' chance of a press in practice between 10 and 90 %:',pc(S,r=>Math.abs(r.rb)<2.2))
for(const [a,b] of [[0,200],[200,300],[300,400],[400,500],[500,900]]){const s=S.filter(r=>r.v>=a&&r.v<b);if(s.length>40)console.log(`${a}-${b} km/h ${(s.length*.012).toFixed(1)} s: flat ${pc(s,r=>r.af>.95)}, half ${pc(s,r=>r.af>.05&&r.af<=.95)}, brake ${pc(s,r=>r.af<-.05)}, button ${pc(s,r=>r.ab>0)}; foot while the button is down: flat ${pc(s.filter(r=>r.ab>0),r=>r.af>.95)}`)}
const up=S.filter(r=>r.ab>0),no=S.filter(r=>!(r.ab>0)&&r.af>.05);console.log('button down: foot middle',q(up.map(r=>r.af),.5).toFixed(2),'| button up, on the gas: foot middle',q(no.map(r=>r.af),.5).toFixed(2))
const pr=[];let s0=null;for(const r of R){if(r.ab>0&&s0===null)s0=r.t;if(!(r.ab>0)&&s0!==null){pr.push(r.t-s0);s0=null}}console.log('presses',pr.length,'middle',q(pr,.5).toFixed(2),'s, under 0.15 s',pr.filter(x=>x<.15).length)
