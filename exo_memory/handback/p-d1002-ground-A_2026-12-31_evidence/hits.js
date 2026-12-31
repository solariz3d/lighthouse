// hits.js <rec folder>: contacts the game counted, gathered: when, how many, speed before and after
const fs=require('fs'),path=require('path'),d=process.argv[2];let c;const A=[],E=[];
for(const g of fs.readdirSync(d).filter(x=>/^rec_\d+\.tsv$/.test(x)).sort())for(const l of fs.readFileSync(path.join(d,g),'latin1').split('\n')){const p=l.split('\t');if(p[0]==='H'&&p[1]==='cols_S')c=p[2].split(',');else if(p[0]==='A'&&c&&p[1+c.indexOf('car')]==='1')A.push([+p[1],+p[1+c.indexOf('kmh')]]);else if(p[0]==='E'&&p[3]==='collision')E.push([+p[1],+p[6],+p[7],+p[8],+p[9].replace('depth=','')])}
const G=[];for(const e of E){const g=G[G.length-1];if(g&&e[0]-g[g.length-1][0]<.03)g.push(e);else G.push([e])}
const at=t=>{let b=A[0];for(const a of A)if(Math.abs(a[0]-t)<Math.abs(b[0]-t))b=a;return b[1]};
for(const g of G)console.log(g[0][0].toFixed(3),'n',g.length,'deep',Math.max(...g.map(e=>e[4])).toFixed(3),'km/h',at(g[0][0]-.012).toFixed(0),'>',at(g[g.length-1][0]+.012).toFixed(0),'pos',g[0].slice(1,4).map(x=>x.toFixed(1)).join(' '))
