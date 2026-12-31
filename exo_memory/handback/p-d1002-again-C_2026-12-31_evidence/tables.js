// node tables.js <row no. in the list> <grip,grip,..> : the coach's table of speeds for a road of each grip, by the car's own table maker, its road read once.
// The part of the push a bend is asked is 0.8 x grip, and the tyres' own curves (the brake) go down by grip too. All else of the built car stays.
const fs=require('fs'),path=require('path'),os=require('os'),Module=require('module'),S='C:/consonance-scratch/',REAL=S+'a-l420/driver/real/',O='Z:/consonance/c-d1002/again/'
os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL)
const FROM=S+'d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from/',T='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/'
const rows=fs.readFileSync('Z:/consonance/a-d1002/roads_all_tyres.txt','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&!l.startsWith('figures|')).map(l=>l.split('|'))
const [id,,,data]=rows[+process.argv[2]],[t,l='']=id.split('__')
const room=require(REAL+'../race/room.js'),read=room.readMesh;let mesh;room.readMesh=(...a)=>mesh||(mesh=read(...a))
const main=(f,args)=>{const p=path.resolve(REAL+f);delete require.cache[p];process.argv=['node',p,...args];Module._load(p,null,true);delete require.cache[p]}
for(const g of process.argv[3].split(',').map(Number)){
 const to=O+`grips/${id}@${g}`;if(fs.existsSync(to+'/done'))continue
 const t0=Date.now();fs.mkdirSync(to,{recursive:true})
 for(const f of fs.readdirSync(data))if(fs.statSync(path.join(data,f)).isFile())fs.copyFileSync(path.join(data,f),path.join(to,f))
 const T2=fs.readFileSync(to+'/tyres.ini','latin1'),luts=[...new Set([...T2.matchAll(/^\s*DY_CURVE\s*=\s*([^\s;]+)/gm)].map(m=>m[1]))];if(!luts.length)throw new Error('no tyre curves')
 for(const f of luts){const a=fs.readFileSync(to+'/'+f,'latin1');fs.writeFileSync(to+'/'+f,a.split(/\r?\n/).map(l=>{const p=l.split('|');return p.length===2?p[0]+'|'+(+p[1]*g):l}).join('\n'),'latin1')}
 const line=`${to}/t180_profile_${id}.csv`,up=`${to}/t180_up_${id}.csv`,sp=`${to}/t180_speeds_${id}.csv`
 main('speeds.js',['rows',FROM+'t180_car.txt',line,up,sp,'--share','1','--stab','-3','--track',FROM+'builder',T+t,l,'--throw',(0.8*g).toFixed(4),'--car',to])
 // never quicker than the table the car is driven by: that one knew bounds this maker is not told
 {const own=fs.readFileSync(path.join(data,"t180_speeds_"+id+".csv"),"utf8").replace(/\r/g,"").trim().split("\n"),mine=fs.readFileSync(sp,"utf8").trim().split("\n");if(own.length!==mine.length)throw new Error("rows")
  fs.writeFileSync(sp,mine.map((r,k)=>k&&+own[k].split(",")[1]<+r.split(",")[1]?own[k].split(",").slice(0,5).join(","):r).join("\n")+"\n")}
 main('hands_lifts.js',[sp,line,up,to,'1',FROM+'builder',T+t,l])
 // the pupil's car keeps its tyres: the curves were only for the table
 for(const f of luts)fs.copyFileSync(path.join(data,f),path.join(to,f))
 const a=fs.readFileSync(sp,'utf8').split('\n'),b=fs.readFileSync(path.join(data,`t180_speeds_${id}.csv`),'utf8').replace(/\r/g,'').split('\n');let d=0,m=0,r=0,n=0
 for(let k=1;k<Math.min(a.length,b.length);k++){if(!a[k])continue;const x=+a[k].split(',')[1],y=+b[k].split(',')[1];if(a[k]!==b[k])d++;m=Math.max(m,Math.abs(x-y));r+=x/y;n++}
 fs.writeFileSync(to+'/done','')
 console.error(`TABLE ${id} @${g}: ${((Date.now()-t0)/1000).toFixed(0)} s; beside the car's own table ${d} of ${n} rows other, the most ${m.toFixed(1)} km/h, speed ${(r/n).toFixed(3)} of it; memory ${(process.memoryUsage.rss()/2**30).toFixed(1)} GB`)
}
