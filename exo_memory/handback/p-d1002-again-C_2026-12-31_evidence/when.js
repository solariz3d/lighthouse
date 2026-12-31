// node when.js <version> [...]: waits until every version stands (or its run's log says it ended, or none was written for 20 min), then reads each on Thunderhead
const fs=require('fs'),{execFileSync}=require('child_process'),V='Z:/consonance/c-d1002/versions2/',w=process.argv.slice(2),t0=Date.now()
const there=v=>fs.existsSync(V+v+'/version.txt'),log=v=>V+v.replace(/-[^-]*$/,'')+'.log',dead=v=>/stopped:|STOPPED|panicked/.test(fs.readFileSync(log(v),'utf8'))
;(async()=>{while(!w.every(v=>there(v)||dead(v))){if(Date.now()-t0>20*60e3){console.log('20 min and not all stand');process.exitCode=2;break}await new Promise(k=>setTimeout(k,2000))}
 for(const v of w){console.log(there(v)?execFileSync('node',[__dirname+'/read.js',V+v],{encoding:'utf8',env:{...process.env,T:'2'},windowsHide:true}).split('\n').filter(l=>!/\tcoach\t/.test(l)).join('\n').trim():v+' does not stand');console.log(fs.readFileSync(log(v),'utf8').trim().split('\n').filter(l=>/^\d+\.\d/.test(l)).slice(-2).join('\n'))}})()
