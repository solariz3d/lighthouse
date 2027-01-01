// node runs.js <threads each> <millions> <name>=<option,value,...> .. : Charlie's pair recipe (pull and floor 0.3, stick's chance 0.02) with the new teacher and the new lists, side by side
// The same command goes on after a stop. Stops and waits under 8 GB free; the program itself waits for the game. Exit 1 if one failed.
const fs=require('fs'),os=require('os'),{spawn}=require('child_process');const S='C:/consonance-scratch/b-l421-out/starts/',SL='C:/consonance-scratch/b-l421-out/slide/',C='C:/consonance-scratch/c-l421-out/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt'
const[th,millions,...L]=process.argv.slice(2);const base={from:C+'versions/p2_own-3',teacher:SL+'versions/on10-best',ways:SL+'ways_th_o.txt,'+SL+'ways_g.txt',button:'ways',stick_chance:0.02,kept:'sakura_speedway',springs:1,grip:'own',seed:2,places:6,cars:27,batch:6,threads:th,millions,judge:0.05,chance:1,lost:558,pull:0.3,floor:0.3,fade:0.001,flat:1,to_flat:0.5,calm:2,
 slides:0.5,swing:1,spread:1,again:0.5,slower:0.5,stand:0.03,brake:600,begins:C+'begins_long.txt',begins_share:0.6,feed:'OWN',blind:8,aside:'acs.exe'}
const all=L.map(l=>{const i=l.indexOf('='),name=i<0?l:l.slice(0,i),o={...base},m=i<0?[]:l.slice(i+1).split(',').filter(Boolean);for(let j=0;j<m.length;j+=2)o[m[j]]=m[j+1].replace(/;/g,',');return{name,o,stop:S+'pair/STOP_'+name,state:'waits'}})
const free=()=>os.freemem()/2**30,say=s=>{const t=new Date().toTimeString().slice(0,8)+' '+s;console.log(t);fs.appendFileSync(S+'pair/runs.txt',t+'\n')}
function start(r){fs.rmSync(r.stop,{force:true});const f=fs.openSync(S+'pair/'+r.name+'.log','a'),o={...r.o,stop:r.stop},roads=o.roads||'C:/consonance-scratch/a-l421-out/roads_k_1n.txt';delete o.roads;r.state='runs'
 const c=spawn(S+'exe/practise.exe',[roads,P,S+'versions',r.name,...Object.entries(o).flatMap(([a,b])=>['--'+a,String(b)])],{stdio:['ignore',f,f],windowsHide:true});try{os.setPriority(c.pid,os.constants.priority.PRIORITY_LOW)}catch{}
 c.on('close',x=>{fs.closeSync(f);r.state=x===0?'done':x===3?'waits':'failed';say(r.name+' '+r.state+', exit '+x)})}
say('begins: '+all.map(r=>r.name+' '+r.o.teacher+' seed '+r.o.seed).join(' | '));const t=setInterval(()=>{const f=free()
 for(const r of all)if(r.state==='runs'&&f<8&&!fs.existsSync(r.stop)){fs.writeFileSync(r.stop,'memory\n');say('under 8 GB: '+r.name+' stops')}
 const late=new Date().toTimeString().slice(0,5)>=(process.env.END||'99');for(const r of all)if(late){if(r.state==='waits')r.state='done';else if(r.state==='runs'&&!fs.existsSync(r.stop)){fs.writeFileSync(r.stop,'the hour\n');say('the hour: '+r.name+' stops')}}const w=all.find(r=>r.state==='waits');if(w&&f>9)start(w)
 if(all.every(r=>r.state==='done'||r.state==='failed')){clearInterval(t);process.exitCode=all.some(r=>r.state==='failed')?1:0}},1500)
