// what the last 50 m before the lip were like: how far the turning, the weight and the stick went to and fro
const fs=require('fs');const f='tools/lip/src/main.rs';let s=fs.readFileSync(f,'utf8').replace(/\r/g,'');const r=(a,b)=>{if(s.split(a).length!==2)throw Error('not once '+a);s=s.replace(a,()=>b)};
r('type At = [f32; 6];','type At = [f32; 10];');
r('ix("phase"), ix("stick"));','ix("phase"), ix("stick")); let weight = ix("weight_now");');
r('vec![0f32; c]);\n            for _ in','vec![0f32; c]); let mut sw = vec![[f32::MAX, f32::MIN, f32::MAX, f32::MIN, f32::MAX, f32::MIN]; c];\n            for _ in');
r('let now: At = [','if (5137.0..5187.0).contains(&r) && lip[i].is_none() { for (k, x) in [z[yaw].to_degrees(), z[weight], z[stick] * 100.0].into_iter().enumerate() { sw[i][2 * k] = sw[i][2 * k].min(x); sw[i][2 * k + 1] = sw[i][2 * k + 1].max(x); } }\n                    let now: At = [');
r('z[way].to_degrees(), z[stick]];','z[way].to_degrees(), z[yaw].to_degrees(), sw[i][1] - sw[i][0], sw[i][2], sw[i][3], sw[i][5] - sw[i][4]];');
r('| way {:+.1} deg",','| way {:+.1} deg | yaw at it {:+.1} ({:+.1} to {:+.1}) | last 50 m: turning went over {:.0} deg/s ({:.0} to {:.0}), weight {:.1} to {:.1} g, stick over {:.0} %",');
r('m(4, false, 0.5));','m(4, false, 0.5), m(5, false, 0.5), m(5, false, 0.25), m(5, false, 0.75), m(6, false, 0.5), m(6, false, 0.25), m(6, false, 0.75), m(7, false, 0.5), m(8, false, 0.5), m(9, false, 0.5));');
fs.writeFileSync(f,s);
