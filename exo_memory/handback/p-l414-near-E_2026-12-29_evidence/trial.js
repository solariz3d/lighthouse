// the trial track: a slab, two places that the patch streams, a script that makes and lets go
const fs=require('fs'),path=require('path'); let src=fs.readFileSync('C:/consonance-scratch/e-l414-out/halves.js','utf8').split('\n');
const cut=src.findIndex(l=>l.startsWith('const ext=')); const head=src.slice(1,cut).join('\n');
const {slab,M,ini}=new Function('require',head+'\nreturn {slab,M,ini};')(require);
const N='C:/consonance-scratch/e-l414-out/near',to=N+'/t180b_n_trial'; if(fs.existsSync(to))throw new Error('there');
const put=(f,b)=>{fs.mkdirSync(path.dirname(path.join(to,f)),{recursive:true});fs.writeFileSync(path.join(to,f),b)},link=(f,g=f)=>{fs.mkdirSync(path.dirname(path.join(to,g)),{recursive:true});fs.linkSync(path.join(M,f),path.join(to,g))};
const S=['place_well.kn5','place_solarfarm.kn5']; put('slab.kn5',slab); S.forEach(f=>link(f)); put('models.ini',ini(['slab.kn5',...S])); put('data/surfaces.ini',fs.readFileSync(M+'/data/surfaces.ini'));
const walk=(d,b='')=>fs.readdirSync(path.join(d,b),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,path.join(b,e.name)):[path.join(b,e.name)]); for(const f of walk(M,'ui'))put(f,fs.readFileSync(path.join(M,f)));
link('extension/shapes/shapes.kn5'); link('place_farms.kn5','extension/trial/place_farms.kn5'); link('place_nuclear.kn5','extension/trial/place_nuclear.kn5'); put('extension/trial.lua',fs.readFileSync(N+'/trial.lua'));
put('extension/ext_config.ini',`[SCRIPT_...]\r\nSCRIPT = trial.lua\r\n\r\n[KN5_STREAMING_...]\r\nFILES = ${S.join(', ')}\r\nMESHES = ?\r\nLAYOUT_SPECIFIC = 0\r\nINCLUDE_PHYSICS_MESHES = 0\r\n`);
const far=(n,k)=>({name:n,eye:[5000+k,2500,4000],look:[5000+k,1800,4001],fov:60}), names=['base','make1','go1','make2','go2','async','async-go','node','node-go','alter','alter-go','ten-rounds','small','file1','file1-go','file1-again','file1-again-go','file2','file2-go'];
const stops=[{name:'seat'},...names.map((n,i)=>far(n,i+1)),{name:'well',eye:[-5600,30,-3870],look:[-5672,-4,-3957],fov:60,again:3},far('well-gone',20),{name:'solar',eye:[-3500,60,500],look:[-3600,10,800],fov:60,again:3},{name:'well-2',eye:[-5600,30,-3870],look:[-5672,-4,-3957],fov:60,again:3},far('all-gone',20)];
fs.writeFileSync(N+'/trial_stops.json',JSON.stringify(stops,null,1)); console.log(stops.length,'stops');
fs.writeFileSync(N+'/trial_list.json',JSON.stringify({parts:[{name:'trial',track:'t180b_n_trial',stops:'trial_stops.json',hour:12,settle:8,watch:1,twice:'yes','load-limit':90,'tour-limit':330}]},null,1));
