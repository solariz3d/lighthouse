// one part of the written map again: the changed file's sum is set by hand, for its one change (SKYLINE) reaches rock_and_water alone; the part is marked unwritten. Stops if any other file differs
const fs=require('fs'),c=require('crypto'),M='Z:/consonance/c-d990/map/',D=M+'t180b_world_look.parts/',f=D+'base.json',b=JSON.parse(fs.readFileSync(f)),sha=p=>c.createHash('sha1').update(fs.readFileSync(p)).digest('hex');
if(!fs.existsSync(M+'base.before.json'))fs.copyFileSync(f,M+'base.before.json');const off=Object.entries(b.files).filter(([p,s])=>!fs.existsSync(p)||sha(p)!==s).map(([p])=>p);console.log(Object.keys(b.files).length,'files, differ:',off.join(', ')||'none');
if(off.length!==1||!/[\\/]worldwrite\.js$/.test(off[0])){console.log('not as expected: nothing touched');process.exit(1)}
b.files[off[0]]=sha(off[0]);fs.writeFileSync(f,JSON.stringify(b));fs.renameSync(D+'rock_and_water.json',M+'rock_and_water.json.before');console.log('set');
