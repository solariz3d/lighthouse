// node rot.js <kept-out track> <out.json> : the car file learnt without that track, as rot_*.json were; LONG=1: with swings that last as measured
const F=require('./fit.js'),fs=require('fs'),K='C:/consonance-scratch/lib-swarm2-1231/CAR/kept/';const [out,file]=process.argv.slice(2),t0=Date.now();
const D=fs.readdirSync(K).filter(f=>/json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(K+f)));const S=[],T=[];for(const d of D)(d.track.startsWith(out)?T:S).push(...F.stretches(d,8));
const r=F.learn(S,{}),n=new Set(S.map(s=>s.D)).size,c=F.carOf(r.T,r.L,S,`learnt by rolling from ${n} drives on ${[...new Set(S.map(s=>s.D.track.split('__')[0]))].join(', ')}`);fs.writeFileSync(file,JSON.stringify(c)+'\n');
const ours=T.filter(s=>s.D.who!=='player'),old=F.sumsOf('C:/consonance-scratch/lib-swarm2-1231/CAR/rot_'+(out==='thunderhead_raceway'?out:out)+'.json'),now=F.sumsOf(file);
console.log(out,process.env.LONG?'LONG':'as it was','drives',n,'stretches',S.length,'judged on',ours.length,'of ours; miss',F.score(ours,now).toFixed(4),'lag',c.late.lag,c.late.light,((Date.now()-t0)/1000).toFixed(0)+' s');
