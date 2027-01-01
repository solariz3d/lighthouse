// node runs.js <millions> <threads each> <places each> <name>[:<option>,<value>,...] ...   practices side by side, all from H_calm5-end by the recipe of 31 December without --far; what stands behind the name comes on top.
// Given again with the same words it goes on where it was. Ends by the file STOP here, or under 8 GB free. While acs.exe is open the runs stand aside by themselves.
const fs=require('fs'),os=require('os'),{spawn}=require('child_process')
const O='C:/consonance-scratch/b-l421-out/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt',V=O+'hand',STOP=O+'STOP_HAND'
const [millions,threads,places,...runs]=process.argv.slice(2)
if(!runs.length)throw new Error('no run is named');if(fs.existsSync(STOP))throw new Error('the stop file still lies there')
fs.mkdirSync(V,{recursive:true})
const base={from:'Z:/consonance/c-d1005/versions/H_calm5-end',kept:'sakura_speedway',springs:1,grip:'own',seed:1,places,cars:20,threads,millions,judge:0.1,chance:1,lost:558,pull:0,floor:0,fade:0.001,flat:1,to_flat:0.5,calm:2,
 slides:0.5,swing:1,spread:1,again:0.5,slower:0.5,stand:0.03,brake:600,begins:'Z:/consonance/c-d1002/new/begins.txt',begins_share:0.3,feed:'OWN',stop:STOP,aside:'acs.exe'}
let least=99;setInterval(()=>{const f=os.freemem()/2**30;least=Math.min(least,f);if(f<8.5&&!fs.existsSync(STOP)){console.log('UNDER 8.5 GB',f.toFixed(1));fs.writeFileSync(STOP,'memory\n')}},1000).unref()
const go=s=>new Promise(k=>{const i=s.indexOf(':'),name=i<0?s:s.slice(0,i),more=i<0?[]:s.slice(i+1).split(','),o={...base};if(more.length%2)throw new Error(s+': every option wants a value')
 for(let j=0;j<more.length;j+=2)o[more[j]]=more[j+1].replace(/;/g,',')
 const roads=o.roads||'Z:/consonance/b-d1005/roads_k_1z.txt';delete o.roads
 const f=fs.openSync(`${V}/${name}.log`,'a'),t=Date.now()
 spawn(O+'exe/'+(process.env.EXE||'practise.exe'),[roads,P,V,name,...Object.entries(o).flatMap(([a,b])=>['--'+a,String(b)])],{stdio:['ignore',f,f],windowsHide:true}).on('close',c=>{console.log(name,'exit',c,((Date.now()-t)/60000).toFixed(1)+' min, least free GB',least.toFixed(1));k(c)})})
Promise.all(runs.map(go)).then(c=>{process.exitCode=c.some(x=>x!==0)?1:0})
