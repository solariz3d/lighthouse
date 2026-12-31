// his changes up, all of his recordings of that night, read only: revs when he asks (the gear leaves), nose rate, gas; near which row of the line
process.chdir('C:/consonance-scratch/lib-s125');const {H}=require('C:/consonance-scratch/lib-s125/vs.js');const out=[]
H.forEach((h,q)=>{const S=h.S;for(let i=6;i<S.length;i++){const a=S[i-1],b=S[i];if(!(a.gear>=1&&b.gear!==a.gear))continue
let j=i;while(j<S.length&&S[j].gear<1&&S[j].t-b.t<1)j++;if(j>=S.length||S[j].gear<=a.gear)continue
let m=0;for(let k=i-1;k>=0&&a.t-S[k].t<0.6&&S[k].gear===a.gear;k--)m=Math.max(m,S[k].rpm)
const o=S[Math.max(0,i-4)];out.push({q,t:a.t,k:a.k,g:a.gear+'>'+S[j].gear,rpm:a.rpm,max:m,kmh:a.kmh,gas:a.gas,slip:a.slip,rate:(a.slip-o.slip)/(a.t-o.t),none:S[j].t-a.t})}})
console.log(Object.keys(H[0].S[9]).join(' '));console.log('changes up',out.length)
const L=H.length-1,last=out.filter(o=>o.q===L&&o.t>18.8&&o.t<120.1);for(const o of last)console.log([o.t.toFixed(2),o.k,o.g,o.rpm.toFixed(0),'most '+o.max.toFixed(0),o.kmh.toFixed(0),'gas '+o.gas,'nose '+(o.slip||0).toFixed(1),'rate '+(o.rate||0).toFixed(0),'none '+o.none.toFixed(2)].join('\t'))
const hot=out.filter(o=>o.kmh>80);const s=hot.map(o=>o.rpm).sort((a,b)=>a-b);console.log('all over 80 km/h',s.length,'| tenths',[.05,.1,.25,.5,.75,.9].map(p=>s[Math.floor(p*s.length)].toFixed(0)).join(' '))
console.log('near row 2100-2300, 1>2:');for(const o of out)if(o.k>=2100&&o.k<2350)console.log([o.q,o.t.toFixed(1),o.k,o.g,o.rpm.toFixed(0),o.kmh.toFixed(0),'gas '+o.gas,'nose '+(o.slip||0).toFixed(1),'rate '+(o.rate||0).toFixed(0)].join('\t'))
const w=hot.filter(o=>Math.abs(o.rate)>30);console.log('with the nose over 30 deg/s, either way',w.length,'of',hot.length,'| growing',hot.filter(o=>o.rate>30).length, 'their revs',hot.filter(o=>o.rate>30).map(o=>o.rpm.toFixed(0)).join(' '))
