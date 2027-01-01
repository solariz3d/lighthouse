// HOLD=s: from so long before the lip the stick rests at 0. EVEN=1: the weight it is told is the mean of the last swing (0.27 s)
const fs=require('fs');const f='tools/lip/src/main.rs';let s=fs.readFileSync(f,'utf8');const r=(a,b)=>{if(s.split(a).length!==2)throw Error('not once '+a);s=s.replace(a,()=>b)};
r('let weight = ix("weight_now");','let weight = ix("weight_now"); let lipt = ix("next_lip"); let ev = |k: &str| std::env::var(k).ok().and_then(|v| v.parse::<f32>().ok()).unwrap_or(0.0); let (hold, even) = (ev("HOLD"), ev("EVEN") > 0.0);');
r('for _ in 0..(110.0 / 0.012) as usize {','let wi = all.page.iter().position(|p| p.name == "weight").unwrap(); let mut past = vec![[0f32; 23]; c]; for m in 0..(110.0 / 0.012) as usize {');
r('brain.step(&x, &mut h,','if even { for i in 0..c { past[i][m % 23] = x[i * ni + wi]; x[i * ni + wi] = past[i].iter().take(m + 1).sum::<f32>() / (m + 1).min(23) as f32; } } brain.step(&x, &mut h,');
r('*p = plain_press(o, &own); }','*p = plain_press(o, &own); } if hold > 0.0 { for i in 0..c { let z = w.truth(i); if z[lipt] < hold && z[phase] == 1.0 { press[i][0] = 0.0; } } }');
fs.writeFileSync(f,s);
