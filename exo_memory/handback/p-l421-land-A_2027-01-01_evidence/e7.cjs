const fs=require('fs');const P=(F,L)=>{let s=fs.readFileSync(F,'utf8');for(const[a,b]of L){if(s.split(a).length!==2)throw Error(F+' not once: '+a.slice(0,80));s=s.replace(a,()=>b)}fs.writeFileSync(F,s)};
P('tools/touch/src/main.rs',[
['let z = s[i]; let c = 64;','let c = 64; let noses: Vec<Option<f32>> = std::env::var("NOSES").map_or(vec![None], |v| v.split(",").map(|x| Some(x.parse::<f32>().unwrap().to_radians())).collect()); for given in noses { let mut z = s[i]; if let Some(x) = given { z.nose = x; z.yaw = x / 1.95; print!("nose {:.0}: ", x.to_degrees()); }'],
['rate: record::nose_rate(&s, i) * kn as f32','rate: z.yaw'],
]);
let s=fs.readFileSync('tools/touch/src/main.rs','utf8');const k=s.lastIndexOf('    }\n}');s=s.slice(0,k)+'    } }\n}'+s.slice(k+7);fs.writeFileSync('tools/touch/src/main.rs',s);
