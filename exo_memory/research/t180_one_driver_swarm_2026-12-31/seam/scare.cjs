// one stretch, rows 300 to 2300, made with other steps; then driven on paper from his lane and from the table's
const Z=require('./togo_x.js'),id='thunderhead_raceway__no_dogbowls',{car,road}=Z.open({car:'fine/car.json',carjs:'C:/consonance-scratch/l-one/driver/one/car.js',dir:'fine',id});
const opt=JSON.parse(process.argv[2]),o={...Z.OPTIONS,...opt,v0:38,nv:Math.round((165-38)/(opt.dv||6.5))},t0=Date.now();if(!opt.dv)o.dv=6.5;
const T=Z.frame(car,road,o);T.places=T.places.filter(p=>p.row>=300&&p.row<=2300);const m=T.places.length,size=T.nd*T.nv*T.np*T.nb;
const part=Z.stretch(car,road,T,o,0,m-2,0),V=new Float32Array(m*size);V.set(part.V);const gr=new Float64Array(m);gr.set(part.grows);const W=Z.whole(T,[{V,grows:gr}],[0]);
const D=57.2958,out=[];for(const s of [[480,-1,93,0,-.21],[480,-5,92,0,-.35],[320,0,84,0,0]]){const L=Z.lap(car,road,W,s,{rows:1560-s[0],late:true}),a=L.filter(q=>q.row>=480&&q.row<1560),md=k=>{const b=a.map(k).sort((x,y)=>x-y);return b[b.length>>1]};
out.push(`from d ${s[1]} row ${s[0]}: ${L.off?'OFF '+L.off.toFixed(0):(a.at(-1).t-a[0].t).toFixed(2)+' s'} out ${(a.at(-1).v*3.6).toFixed(0)} d mid ${md(q=>q.d).toFixed(1)} nose mid ${md(q=>Math.abs(q.nose)*D).toFixed(1)}`)}
console.log(JSON.stringify(opt),'| '+((Date.now()-t0)/1000).toFixed(0)+' s, x'+(size/(13*20*13*9)).toFixed(1),'\n   '+out.join('\n   '));
