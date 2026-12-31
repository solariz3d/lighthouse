// node tables.js <th|sakura|centrifuge> <throw:stops> ... : those tables, each in a copy of the built car's data (top/<track>_<throw>_<stops>), the road read once for all of them
const fs=require('fs'),os=require('os'),path=require('path'),Module=require('module');os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL)
const S='C:/consonance-scratch/',REAL=S+'a-l420/driver/real/',F=S+'d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from/',T='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/',O='Z:/consonance/a-d1002/levels/top/'
const [name,...want]=process.argv.slice(2),[t,l,b]={th:['thunderhead_raceway','no_dogbowls'],sakura:['sakura_speedway',''],centrifuge:['centrifuge','',S+'d-to-l-1230/laptop-car-2026-12-30/from/centrifuge/way.most.csv']}[name],id=t+(l?'__'+l:'')
const row=fs.readFileSync('Z:/consonance/a-d1002/roads_all_tyres.txt','utf8').split(/\r?\n/).find(x=>x.startsWith(id+'|')).split('|')
const room=require(REAL+'../race/room.js'),read=room.readMesh;let mesh;room.readMesh=(...a)=>mesh||(mesh=read(...a))
const main=(f,args)=>{const p=path.resolve(REAL+f),log=console.log,said=[];console.log=(...a)=>said.push(a.join(' '));try{delete require.cache[p];process.argv=['node',p,...args];Module._load(p,null,true);delete require.cache[p]}finally{console.log=log}if(process.exitCode)throw new Error(f+' stopped');return said.join('\n')}
for(const w of want){const [th,st]=w.split(':'),o=`${O}${name}_${th}_${st}`,f=k=>`${o}/t180_${k}_${id}.csv`,t0=Date.now();if(fs.existsSync(o+'/done'))continue
 fs.cpSync(row[3],o,{recursive:true})
 const said=main('speeds.js',['rows',F+'t180_car.txt',f('profile'),f('up'),f('speeds'),'--share','1','--stab','-3','--track',F+'builder',T+t,l,'--throw',th,'--stops',st,'--car',o,...(b?['--bound',b]:[])])
 fs.writeFileSync(o+'/speeds.txt',said);fs.writeFileSync(o+'/lifts.txt',main('hands_lifts.js',[f('speeds'),f('profile'),f('up'),o,'1',F+'builder',T+t,l]))
 fs.writeFileSync(o+'/ask.txt',`figures|Z:/consonance/a-d1002/figures_tyres.txt\n${[...row.slice(0,3),o,...row.slice(4)].join('|')}\n`);fs.writeFileSync(o+'/done','')
 console.log(name,th,st,/share 1: [\d.]+ s/.exec(said)[0],`(${((Date.now()-t0)/1000).toFixed(0)} s of work)`)}
