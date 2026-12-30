// the game's own states at a lip, step by step, through two hands: what turn does each ask, and what did the car do.  node replay.js <sk|th> <run> <from> <to>
const fs=require('fs'),p=require('path');const D='C:/consonance-scratch/b-d994/driver/real/';const {road}=require(D+'hands_laps.js'),{drive}=require(D+'hands_game.js'),{lua}=require(D+'hands_lua.js');
const [k,run,a,b]=process.argv.slice(2),d=`Z:/consonance/e-d995/whole/${k}/cars/e_d995_${k}/data`,f=x=>p.join(d,fs.readdirSync(d).find(n=>n.startsWith('t180_'+x+'_')));const R=road(f('profile'),f('up'));const L=[];
for(const x of fs.readFileSync(run+'/custom_shaders_patch.log','latin1').split('REAL\t').slice(1)){const c=x.split(/[\t|]/);if(c.length>31&&+c[1]>=+a-60&&+c[1]<=+b)L.push({t:+c[0],row:+c[1],off:+c[2],ph:c[3].trim(),v:c[4]/3.6,yaw:+c[6],asked:+c[7],slide:+c[8],stick:+c[9],load:[28,29,30,31].map(i=>parseFloat(c[i]))})}
const G=drive(run,R,{from:13}).filter(s=>s.ok&&s.k>=+a-70&&s.k<=+b+5);const at=r=>G.reduce((q,s)=>Math.abs(s.k-r)<Math.abs(q.k-r)?s:q);
const S=[];for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i];const n=Math.max(1,Math.round((B.t-A.t)/.003));for(let j=1;j<=n;j++){const u=j/n,m=q=>A[q]+(B[q]-A[q])*u,row=m('row'),g=at(row);S.push([(B.t-A.t)/n,m('v'),row,m('off'),g.head,m('slide'),m('yaw'),g.lean,B.ph==='air'?1:0,...B.load].join(' '))}}
const txt=x=>`[=[\n${fs.readFileSync(f(x),'utf8').trim().split(/\r?\n/).slice(1).join('\n')}\n]=]`;
fs.writeFileSync(D+'zz_replay.lua',`local O,out=Hands0.road(LINE,UP),{}
for q,Hands in ipairs({Hands0,Hands1}) do local H,W=Hands.new({line=LINE,up=UP,mass=850}),{}
 for l in ST:gmatch('[^\\n]+') do local z={};for v in l:gmatch('%S+') do z[#z+1]=tonumber(v) end
 local row=z[3];local k=O.w(math.floor(row+1.5));local T,E,U=O.t[k],O.e[k],O.u[k];local fr=row+1-math.floor(row+1.5);local function mix(a,p,b,r,c,s) return {x=a.x*p+b.x*r+c.x*s,y=a.y*p+b.y*r+c.y*s,z=a.z*p+b.z*r+c.z*s} end
 local le=math.asin(z[8]);local up=mix(U,math.cos(le),E,math.sin(le),T,0);local h=z[5]
 local s={dt=z[1],v=z[2],row=row,pos={x=O.x[k]+T.x*fr+E.x*z[4],y=O.y[k]+T.y*fr+E.y*z[4],z=O.z[k]+T.z*fr+E.z*z[4]},vel=mix(T,z[2]*math.cos(h),E,z[2]*math.sin(h),U,0),fwd=mix(T,math.cos(h+z[6]),E,math.sin(h+z[6]),U,0),up=up,yaw=z[7],load={[0]=z[10],z[11],z[12],z[13]}}
 local w,o={phase=z[9]==1 and 'air' or 'ground'},{stick=0};H:update(s,w,o);W[#W+1]=string.format('[%.2f,%.4f,%.4f]',row,w.turn or 0,o.stick or 0) end out[q]='['..table.concat(W,',')..']' end
return '['..table.concat(out,',')..']'`);
const mod=(n,h)=>`${n}=(function()\n${fs.readFileSync(h,'utf8')}\nend)()\n`;
(async()=>{let r;try{r=await lua(['zz_replay.lua'],mod('Hands0','Z:/consonance/b-d996/old_hands.lua')+mod('Hands1','Z:/consonance/b-d996/fin_hands.lua')+`LINE=${txt('profile')}\nUP=${txt('up')}\nST=[=[\n${S.join('\n')}\n]=]\n`)}finally{fs.unlinkSync(D+'zz_replay.lua')}
console.log(' row | game: asked  did  stick load kN | old asks, stick | new asks, stick');for(const l of L)if(l.row>=+a){const q=r.map(z=>z.reduce((x,y)=>Math.abs(y[0]-l.row)<Math.abs(x[0]-l.row)?y:x));console.log(l.row.toFixed(0),l.ph.slice(0,4),'|',l.asked.toFixed(3),l.yaw.toFixed(3),l.stick.toFixed(3),(l.load.reduce((x,y)=>x+y)/1e3).toFixed(0),'|',q.map(x=>x[1].toFixed(3)+' '+x[2].toFixed(3)).join(' | '))}})();
