// node run.js <name> <threads> <roads list(s)> [more options for practise]: one run of practice for pay from P5-3, the coach's pull kept, no slides unless asked. Ends under 8 GB free or by STOP.
const fs=require('fs'),os=require('os'),{spawn}=require('child_process'),D='Z:/consonance/c-d1002/',O=D+'again/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt',V=D+'versions2',STOP=O+(process.env.HALT||'STOP')
const [name,threads,roads,...more]=process.argv.slice(2);if(fs.existsSync(STOP))throw new Error('the stop file still lies there')
fs.mkdirSync(V,{recursive:true})
const o={from:'C:/consonance-scratch/c-l420-out/practice1/versions/P5-3',kept:'sakura_speedway',springs:1,grip:'own',seed:1,minutes:40,places:12,cars:20,slides:0,judge:0.05,chance:1,lost:4467,pull:0.3,floor:0.3,threads,stop:STOP,aside:'none'}
for(let i=0;i<more.length;i+=2)o[more[i].slice(2)]=more[i+1];if(o.millions)delete o.minutes
let least=99;setInterval(()=>{const f=os.freemem()/2**30;least=Math.min(least,f);if(f<8&&!fs.existsSync(STOP)){console.log('UNDER 8 GB',f);fs.writeFileSync(STOP,'memory\n')}},1000).unref()
const f=fs.openSync(`${V}/${name}.log`,'a');spawn(D+(process.env.EXE||'exe5')+'/practise.exe',[roads,P,V,name,...Object.entries(o).flatMap(([k,v])=>['--'+k,String(v)])],{stdio:['ignore',f,f],windowsHide:true}).on('close',c=>{console.log(name,'exit',c,'least free GB',least.toFixed(1));process.exitCode=c===3?0:c===null?1:c})
