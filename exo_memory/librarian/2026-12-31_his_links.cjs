// his lap: when the nose changes sides from one bend to the next: is the switch one move or does he straighten and wait; how much of the lap is linked; and how far he is from our line
const h=JSON.parse(require('fs').readFileSync('C:/consonance-scratch/d-to-l-1230/laptop-lap-1230/laptop-lap-1230/his.json','utf8'));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const z=h.filter(m=>m.U&&!m.lost).map(m=>{const T=u([m.vx,m.vy,m.vz]),U=u(m.U),S=u(cr(U,T)),n=[m.lx,m.ly,m.lz];return{t:m.t,row:m.row,kmh:m.kmh,off:m.off,air:m.air,s:Math.atan2(dot(n,S),dot(n,T))*57.3}});
// throws: runs with |s|>12, one sign, peak>20
const thr=[];let i=0;while(i<z.length){if(Math.abs(z[i].s)>12&&!z[i].air){const g=Math.sign(z[i].s);let j=i;while(j<z.length-1&&Math.sign(z[j+1].s)===g&&Math.abs(z[j+1].s)>12)j++;const pk=Math.max(...z.slice(i,j+1).map(x=>Math.abs(x.s)));if(pk>20)thr.push({a:i,b:j,g,pk});i=j+1}else i++}
let linked=0,flip=0,same=0;const gaps=[];for(let k=1;k<thr.length;k++){const gap=z[thr[k].a].t-z[thr[k-1].b].t;gaps.push(gap);if(gap<0.5){linked++;thr[k].g!==thr[k-1].g?flip++:same++}}
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)];
console.log('throws',thr.length,'| begin within 0.5 s of the last one ending',linked,'(to the other side',flip,', same side',same+')','| gap s: quarter',q(gaps,.25).toFixed(2),'middle',q(gaps,.5).toFixed(2),'three quarters',q(gaps,.75).toFixed(2));
for(let k=1;k<thr.length;k++){const p=thr[k-1],c=thr[k],gap=z[c.a].t-z[p.b].t;if(gap<0.5)console.log(`  row ${z[p.b].row|0} (${p.g*p.pk|0} deg) to ${z[c.a].row|0} (${c.g*c.pk|0} deg) in ${gap.toFixed(2)} s at ${z[c.a].kmh|0} km/h`)}
const o=z.filter(x=>!x.air).map(x=>x.off);console.log('his way beside the line ours follows, m: tenth',q(o,.1).toFixed(1),'quarter',q(o,.25).toFixed(1),'middle',q(o,.5).toFixed(1),'three quarters',q(o,.75).toFixed(1),'nine tenths',q(o,.9).toFixed(1),'| over 3 m away:',(o.filter(x=>Math.abs(x)>3).length/o.length).toFixed(2));
