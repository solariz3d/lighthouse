// hands_lap.js as it is, but the road under the line is read from one file made before (GROUND_FILE), not made anew for every run
const fs=require('fs'),D='C:/consonance-scratch/b-d994/driver/real/';let t=fs.readFileSync(D+'hands_lap.js','utf8');
const rep=(a,b)=>{if(t.split(a).length!==2)throw new Error('not once: '+a);t=t.replace(a,()=>b)};
rep("require('./hands_laps.js')",`require('${D}hands_laps.js')`);rep("require('./hands_ground.js')",`require('${D}hands_ground.js')`);
rep("path.join(__dirname, 'hands_road.js')",`'${D}hands_road.js'`);rep("G = path.join(out, 'ground.txt')","G = process.env.GROUND_FILE");
rep("  fs.rmSync(G, { force: true }); ground(opt('tree'), opt('track'), opt('layout', ''), line, up, G);","  if (!fs.existsSync(G)) throw new Error('no road file ' + G);");
fs.writeFileSync('lap_shared.js',t);
