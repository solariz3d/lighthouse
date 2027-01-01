// mk.cjs <name> <cold,secs,full>: k_1n with the row `warm`; its road list
const fs=require('fs');const[,,n,w]=process.argv;fs.mkdirSync('car',{recursive:true});for(const f of['0.82','1']){let s=fs.readFileSync(`../push/car/k_1n_${f}.txt`,'utf8');if(!s.includes('\nunder='))throw Error('no under');s=s.replace('\nunder=',`\nwarm=${w}\nunder=`);fs.writeFileSync(`car/${n}_${f}.txt`,s)}
fs.writeFileSync(`roads_${n}.txt`,fs.readFileSync('../roads_k_1n.txt','utf8').replaceAll('a-l421-out/push/car/k_1n_','a-l421-out/snap/car/'+n+'_'));
