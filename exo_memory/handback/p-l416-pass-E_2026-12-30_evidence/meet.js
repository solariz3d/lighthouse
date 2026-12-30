// Did a third line come? THE RULE, written 12-30 04:5x, before any race with the new car was driven.
// The same meeting is compared, not whole laps: from 500 m after the lights to 500 m past the first pass (the earliest of the races compared;
// no pass at all: to the end). Same start, same drivers. Race 2: only driver b (behind, stronger) sees. Race 3: both see. b's code is the same in both,
// so if b drives another way in race 3, it can only be because a answered: that is the line that comes of the two.
// For b: HOLDS if race 3 lies from race 2 at least twice as far as race 3 from its own repeat, and more than 1 m aside on 100 m.
// FAILS if race 3 is under 100 m of that, or no farther from race 2 than 1.25 times from its repeat. Else, or without a repeat: CANNOT TELL.
// a is printed beside it: that a moves once it sees is the cause, not the answer.
// node meet.js <race 2> <race 3> [<race 3 again>]   (names under l416-game/runs; car 1 = a, car 2 = b)
const B='C:/consonance-scratch/c-l405-rec/consonance/benches/world/race-paths/',R=require(B+'read.js'),Q=require(B+'compare.js'),L='C:/consonance-scratch/l416-base/lines/',T='thunderhead_raceway__no_dogbowls.csv',G='C:/consonance-scratch/l416-game/runs/';
const l=R.line(L+'t180_profile_'+T,L+'t180_up_'+T,'C:/consonance-scratch/c-l416-out/sections.json'),N=l.n;
const read=(run)=>{const g=[1,2].map(c=>R.record(G+run,c,l)),ps=Q.meetings(g[0],g[1],l,40).flatMap(m=>m.passes).sort((x,y)=>x.t-y.t),p=ps[0];
 const bins=g.map(x=>{const o=new Map();for(const[k,q]of x.laps)if(k>=1)for(const[b,v]of q.bins)o.set((k-1)*N+b*R.BIN,v);return o;});
 console.log(run.padEnd(16),'passes',ps.length,p?`| first: car ${p.who+1}, lap ${p.lap}, row ${Math.round(p.row)}`:'| none','| left the road or stopped:',g.map(x=>x.left.length).join(' / '),'| touches',g.map(x=>(x.hits||[]).length).join(' / '));
 return{run,bins,end:p?(p.lap-1)*N+p.row+500:3*N};};
const D=(x,y,c,end)=>{let s=0,n=0,w=0,far=0,at=0;for(const[u,v]of x.bins[c]){if(u<500||u>end)continue;const q=y.bins[c].get(u);if(q===undefined)continue;const d=Math.abs(v-q);n++;s+=d;if(d>1)w++;if(d>far){far=d;at=u;}}return{mean:n?s/n:NaN,wide:w*R.BIN,far,at,m:n*R.BIN};};
const[r2,r3,again]=process.argv.slice(2).map(read),all=[r2,r3,again].filter(Boolean),end=Math.min(...all.map(x=>x.end));
console.log(`compared: 500 m to ${Math.round(end)} m`);const show=(w,d)=>console.log(`  ${w.padEnd(34)}${d.mean.toFixed(2).padStart(6)} m on the mean; over 1 m on ${d.wide} of ${d.m} m; most ${d.far.toFixed(1)} m at ${Math.round(d.at)}`);
let ans='CANNOT TELL (no repeat)';
for(const c of[0,1]){console.log(c?'b, sees in both:':'a, sees only in race 3:');const x=D(r3,r2,c,end);show('race 3 against race 2',x);if(!again)continue;const y=D(r3,again,c,end);show('race 3 against its repeat',y);show('the repeat against race 2',D(again,r2,c,end));
 if(c)ans=x.wide<100||x.mean<=1.25*y.mean?'FAILS':x.mean>=2*y.mean?'HOLDS':'CANNOT TELL';}
console.log('ANSWER:',ans);
