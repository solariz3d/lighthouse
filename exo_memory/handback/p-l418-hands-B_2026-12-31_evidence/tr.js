// tr.js <a dir> <b dir> <part> <from row> <to row> <step>
const [,, A,B,p,r0,r1,st]=process.argv,fs=require('fs'),G=[A,B].map(d=>JSON.parse(fs.readFileSync(`${d}/part${p}.json`)));
console.log(' row  km/h | '+[A,B].map(x=>x+': off slide want stick press across').join(' | '));
for(let r=+r0;r<=+r1;r+=+st)console.log(String(r).padStart(5),G.map(q=>{const x=q.reduce((b,y)=>Math.abs(y[1]-1-r)<Math.abs(b[1]-1-r)?y:b);return x[2]===99?'gone':[x[6].toFixed(0),x[2].toFixed(1),(x[3]*57.3).toFixed(0),(x[5]*57.3).toFixed(0),(x[4]*180).toFixed(0),x[14],x[18]].map(z=>String(z).padStart(6)).join('')}).join(' |'));
