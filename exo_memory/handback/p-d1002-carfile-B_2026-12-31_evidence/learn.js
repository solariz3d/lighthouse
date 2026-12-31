// node learn.js <recipe> <left out: T | S | C | none> [out.json] : one car file from the drives in kept/, judged on what was left out beside today's file
// T: the network's two spin drives and two pieces of the recorded lap; S, C: every drive on that road
const F=require('./driver/one/fit.js'),Car=require('./driver/one/car.js'),fs=require('fs'),RAD=Math.PI/180,[name,out,file]=process.argv.slice(2),t0=Date.now()
const R={old:{},                                            // the recipe of today's file
 even:{even:1},                                             // both frictions weigh the same
 slides:{even:1,slides:3},                                  // and the big slides three times as much
 fast:{even:1,slides:3,fast:2},
 onestep:{even:1,slides:3,joint:1},                         // without the second, smoother step
 long:{even:1,slides:3,rounds:400},
 fixed:{even:1,slides:3,ca:.5,ck:1.4},                      // the powers of the friction as guessed before
 bare:{even:1,slides:3,nogrip:1},
 h30:{even:1,slides:3,late:[.03,.077]},                    // the lateness held, for the practice car's springs bring their own; the rest learnt round it
 h38:{even:1,slides:3,late:[.0386,.1034]},
 h20:{even:1,slides:3,late:[.02,.06]},
 o30:{late:[.03,.077]},
 // from today's file (the one that never saw Centrifuge) on: a smooth correction by the new drives, its lateness kept
 c80:{even:1,slides:3,from:4,rounds:80},c30:{even:1,slides:3,from:4,rounds:30},c80s:{even:1,slides:3,from:4,rounds:80,blur:[3,3,3]},c80l:{even:1,slides:3,from:4,rounds:80,late:[.03,.077]},c30l:{even:1,slides:3,from:4,rounds:30,late:[.03,.077]},c80sl:{even:1,slides:3,from:4,rounds:80,blur:[3,3,3],late:[.03,.077]},c30sl:{even:1,slides:3,from:4,rounds:30,blur:[3,3,3],late:[.03,.077]},
 // smoother from the start
 m20:{even:1,slides:3,late:[.02,.06],first:[1.6,1.5,1.8],second:[3,2.5,3]},m30:{even:1,slides:3,late:[.03,.077],first:[1.6,1.5,1.8],second:[3,2.5,3]},
 w20:{even:1,slides:3,late:[.02,.06],first:[2.4,2,2.6],second:[3,2.5,3]},
 w30:{even:1,slides:3,late:[.03,.077],first:[2.4,2,2.6],second:[3,2.5,3]}}[name];if(!R)throw new Error('no recipe '+name)
const D=fs.readdirSync('kept').filter(f=>/json$/.test(f)).map(f=>JSON.parse(fs.readFileSync('kept/'+f)));for(const d of D)if(d.who==='player'){d.his=1;d.who='ours'}   // the lap in today's car counts like a drive of ours
const inPart=t=>(t>18&&t<34)||(t>62&&t<78),gone=s=>out==='T'?/np1/.test(s.D.name)||(s.D.his&&inPart(s.D.R[s.i][0])):out==='S'?/^saku/.test(s.D.track):out==='C'?/^centri/.test(s.D.track):false
const S=[],K=[];for(const d of D)for(const s of F.stretches(d,8)){if(gone(s))K.push(s);else if(out==='T'&&d.his&&[17,33.9,61,77.9].some((a,i)=>i%2?0:s.D.R[s.i][0]>a&&s.D.R[s.i][0]<a+1.1))continue;else S.push(s)}
const nose=s=>Math.abs(s.D.R[s.i+Math.min(10,s.e)][2])/RAD,low=S.filter(s=>s.D.grip<.95).length,high=S.length-low
for(const s of S){let w=1;if(R.even&&low&&high)w*=s.D.grip<.95?S.length/2/low:S.length/2/high;if(R.slides&&nose(s)>25)w*=R.slides;if(R.fast&&s.D.R[s.i][1]>84)w*=R.fast;s.weight=w}
if(R.ca)Object.assign(F.GRIP,{ca:R.ca,ck:R.ck});let r;if(R.from){const b=F.sumsOf('C:/consonance-scratch/lib-swarm3-1231/9/rot/'+(out==='S'?3:out==='T'?2:R.from)+'.json'),L={...b.L,hold:1};if(R.late){L.lag=R.late[0];L.light=R.late[1]}F.setBlur(R.blur||[2,1.5,2]);r=F.seek(S,{rounds:R.rounds,base:b.T,late:L,ridge:.1,rate:.03,part:2,grip:true});F.setBlur([1,1,1.2])}else if(R.ca||R.nogrip){const g=R.nogrip?{ca:0,ck:0}:{ca:R.ca,ck:R.ck};F.setBlur([1,1,1.2]);const a=F.seek(S,{rounds:R.rounds||150,late:g});F.setBlur([2,1.5,2]);const b=F.seek(S,{rounds:80,base:a.T,late:a.L,ridge:.1,rate:.03,part:2});F.setBlur([1,1,1.2]);r={T:b.T,L:b.L}}else r=F.learn(S,{joint:R.joint,rounds:R.rounds,first:R.first,second:R.second,late:R.late&&{lag:R.late[0],light:R.late[1],hold:1}})
const c=F.carOf(r.T,r.L,S,`learnt by rolling from ${new Set(S.map(s=>s.D)).size} drives on ${[...new Set(S.map(s=>s.D.track.split('__')[0]))].join(', ')}`);if(file)fs.writeFileSync(file,JSON.stringify(c)+'\n')
const now=F.sumsOf(c),was=F.sumsOf('C:/consonance-scratch/lib-swarm3-1231/9/rot/'+(out==='S'?3:out==='C'?4:2)+'.json')
const q=(a,p)=>{a.sort((x,y)=>x-y);return a.length?a[Math.floor(p*(a.length-1))]:NaN},f1=x=>x.toFixed(2)
// for a group: the whole miss; nose after 0.5 s, mean (25 at most) and lean (+ too far out); aside and speed after 1 s, middle
const see=(P,m)=>{const n=[],l=[],y=[],v=[];let e=0;for(const s of P){const o=[];e+=F.roll(m.T,m.L,s,o);if(o[1]){const x=o[1][0]/RAD;n.push(Math.min(25,Math.abs(x)));l.push(Math.max(-25,Math.min(25,x*(o[1][5]<0?-1:1))))}if(o[2]){y.push(Math.abs(o[2][1]));v.push(o[2][3]*3.6)}}const M=a=>a.reduce((p,x)=>p+x,0)/a.length;return `${f1(e/P.length)} nose ${f1(M(n))} (${M(l)>0?'+':''}${f1(M(l))}) m ${f1(q(y,.5))} km/h ${f1(q(v,.5))}`}
const kin=s=>s.D.his?'his':'ours',fast=s=>s.D.R[s.i][1]>84,G={'ours all':s=>kin(s)==='ours','ours fast':s=>kin(s)==='ours'&&fast(s),'ours fast light':s=>kin(s)==='ours'&&fast(s)&&s.D.R[s.i][6]+.17*s.D.R[s.i][1]+.0009*s.D.R[s.i][1]**2<50,'ours nose>20':s=>kin(s)==='ours'&&nose(s)>20,'his all':s=>kin(s)==='his','his fast':s=>kin(s)==='his'&&fast(s),'his 20-35':s=>kin(s)==='his'&&nose(s)>20&&nose(s)<=35,'his >35':s=>kin(s)==='his'&&nose(s)>35}
console.log(`== ${name} without ${out}: ${S.length} stretches, ${low} on 0.82; lag ${f1(r.L.lag)} ${f1(r.L.light)} grip powers ${f1(r.L.ca)} ${f1(r.L.ck)}; ${((Date.now()-t0)/1000).toFixed(0)} s`)
for(const g in G){const P=K.filter(G[g]);if(P.length>4)console.log(`${out} ${g.padEnd(16)} n${String(P.length).padStart(5)} | today ${see(P,was)} | ${name} ${see(P,now)}`)}
