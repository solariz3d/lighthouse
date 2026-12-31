// the trial at the game's own speeds, from the game's own state at each part's start, beside the game.  node lap.js <th|cf|cw> <tag> [--rows a,b] [--parts 8] [--job '{..}'] [--set '{..}'] [--hands f] [--tyre '{..}']
const fs=require('fs'),D=process.env.DD||'C:/consonance-scratch/b-d994/driver/real/',{lua,steer,grip}=require(D+'hands_lua.js'),{road}=require(D+'hands_laps.js');
process.env.NO_COLOR="1";if(fs.existsSync('C:/Consonance/data/heavy-run.hold'))process.exit(9);
const [n,tag]=process.argv.slice(2),opt=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]};const c=require('./cars.js')[n],R=road(c.line,c.up);
const G0=JSON.parse(fs.readFileSync(__dirname+`/rec_${n}.json`)),cn={};for(const s of G0)cn[s.lap]=(cn[s.lap]||0)+1;const LP=opt("lap")?+opt("lap"):+Object.keys(cn).find(l=>cn[l]>9000),G=G0.filter(s=>s.lap===LP);const [r0,r1]=opt('rows',`250,${R.n-60}`).split(',').map(Number),parts=+opt('parts',8);
const by=new Array(R.n).fill(null);for(const s of G)if(!by[s.k])by[s.k]=s;let last=G[0];const at=by.map(s=>last=s||last);
const val=x=>Array.isArray(x)?`{${x.map(val).join(',')}}`:x&&typeof x==='object'?`{${Object.entries(x).map(([k,v])=>`${k}=${val(v)}`).join(',')}}`:typeof x==='string'?JSON.stringify(x):String(x);
const body=f=>fs.readFileSync(f,'utf8').trim(),tail=f=>body(f).split(/\r?\n/).slice(1).join('\n'),text=(a,t)=>`${a} = [=[\n${t}\n]=]\n`;
const T={grip:0.829,nose:37,hold:1.117,peak:0.089,fin:1.64,arm:0.523,home:0.400,still:30,full:190,damp:1.066,...JSON.parse(opt('tyre','{}'))};
const RB=fs.readFileSync(__dirname+`/raw_${c.raw}.bin`),RH=new Float32Array(RB.buffer,RB.byteOffset,RB.length/4);const ground=(a,b)=>{const o=[];for(let k=a;k<=b;k++){const w=R.w(k);o.push(w+' '+Array.from(RH.subarray(w*73,w*73+73),x=>x.toFixed(3)).join(' '))}return o.join('\n')};
(async()=>{const st=[];for(let i=0;i<parts;i++){let a=Math.floor(r0+i*(r1-r0)/parts);st.push(a)}
const out=(await Promise.all(st.map(async(a,i)=>{const b=i===parts-1?r1:st[i+1]+60;let q=a;while(R.air[q])q++;const s=at[q];
 const job={kind:'part',car:'wheels',tyre:T,limit:{cap:40,rate:200},rough:+opt('rough',0),seed:+opt('seed',7),from:q+1,metres:b-q,off:s.off,slide:s.slide,head:s.head,...JSON.parse(opt('job','{}'))};
 const head=`${steer(c.car)}\nGRIP = ${val(grip(c.car))}\n${body(D+'hands_wheels.lua')}\nHands = (function()\n${body(opt('hands',D+'t180_hands.lua'))}\nend)()\nfor k, v in pairs(${val(JSON.parse(opt('set','{}')))}) do Hands.SET[k] = v end\nJOB = ${val(job)}\n${text('GROUND',ground(q-20,b+260))}${text('LINE',tail(c.line))}${text('UP',tail(c.up))}${text('SPEED',at.map(z=>z.v.toFixed(3)).join('\n'))}HELD = ''\n`;
 return(await lua(['hands_ground.lua','hands_try.lua'],head))[0].map(x=>[...x,i])}))).flat();
fs.writeFileSync(__dirname+`/tr_${n}_${tag}.json`,JSON.stringify(out));
// peaks of |off| each 100 rows, trial and game
const B=100,g={},t={};for(const s of G){if(s.k<r0||s.k>r1)continue;const b=Math.floor(s.k/B);if(!g[b]||Math.abs(s.off)>Math.abs(g[b][0]))g[b]=[s.off,s.k]}
for(const x of out){const b=Math.floor((x[1]-1)/B);if(x[2]===99){console.log('LEAVES',x[1]);continue}if(!t[b]||Math.abs(x[2])>Math.abs(t[b][0]))t[b]=[x[2],Math.round(x[1]-1)]}
const L=Object.keys(g).filter(b=>t[b]).map(b=>({b:+b,g:g[b],t:t[b],d:Math.abs(t[b][0]-g[b][0])}));const m=L.map(l=>l.d).sort((a,b)=>a-b);
console.log(`${n} ${tag}: ${L.length} hundreds; apart: middle ${m[m.length>>1].toFixed(2)}, 9 in 10 ${m[Math.floor(m.length*.9)].toFixed(2)}, over half a metre ${m.filter(x=>x>.5).length}; game most ${Math.max(...L.map(l=>Math.abs(l.g[0]))).toFixed(1)}, trial ${Math.max(...L.map(l=>Math.abs(l.t[0]))).toFixed(1)}`);
L.sort((a,b)=>b.d-a.d);console.log(L.slice(0,+opt('top',14)).map(l=>`${l.g[1]}: game ${l.g[0].toFixed(1)}, trial ${l.t[0].toFixed(1)} at ${l.t[1]}, ${(at[l.g[1]].v*3.6).toFixed(0)} km/h`).join('\n'));
})().catch(e=>{console.error(e.stack.slice(0,400));process.exit(1)});
