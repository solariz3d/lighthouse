// Charlie's bench race-paths as it is, but the first 500 m of lap 1 are left out of every run alike: the grid stands just past the line, so
// there a car is still leaving its place, and another place on the grid would be read as another way. node paths.js <out> <runs> [show] [lap]
const B='C:/consonance-scratch/c-l405-rec/consonance/benches/world/race-paths/',fs=require('fs');const R=require(B+'read.js'),was=R.record,OFF_M=500;
R.record=(...a)=>{const g=was(...a),l=g.laps.get(1);if(l)for(const b of [...l.bins.keys()])if(b*R.BIN<OFF_M)l.bins.delete(b);return g;};
// three faults of the sheet put right on the way to the drawing: a meeting that holds several passes was headed by its first one and not by the
// one at the place shown; the last line spoke of repeats that were not run; the log's reasons ran over the edge. --end <text>: the last line
const S=require(B+'sheet.js'),drawn=S.draw,argv=process.argv.slice(2),e=argv.indexOf('--end'),END=e<0?null:argv.splice(e,2)[1];
S.draw=(d,png)=>{for(const m of d.meets){if(m.passes.length){const p=m.passes.reduce((x,y)=>Math.abs(y.t-m.t)<Math.abs(x.t-m.t)?y:x);m.head=m.head.split(':')[0]+': '+d.cars[p.who].hue+' comes by on the '+p.side;}m.tell=m.tell.split('. ')[0];}
 if(typeof d.swing==='string')d.swing=d.swing.replace('Two lone runs of the same driver differ','Alone, the same driver differs from lap to lap');
 if(d.end&&END)d.end=END.split('|');return drawn(d,png);};
const [out,runs,show,lap]=argv,L='C:/consonance-scratch/l416-base/lines/',T='thunderhead_raceway__no_dogbowls.csv';fs.mkdirSync(out,{recursive:true});
require(B+'run.js').run({inputs:{line:L+'t180_profile_'+T,up:L+'t180_up_'+T,road:'C:/consonance-scratch/c-l416-out/sections.json',runs,show:show||'',lap:lap||'',near:'40',track:'Thunderhead',title:'',what:''},out,log:(s)=>console.log(s)}).catch(e=>{console.error(e);process.exit(1)});
