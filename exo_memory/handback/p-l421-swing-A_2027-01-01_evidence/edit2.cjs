const fs=require('fs');let f='hook/src/main.rs',s=fs.readFileSync(f,'utf8');const r=(a,b)=>{if(s.split(a).length!==2)throw Error('not once '+a.slice(0,90));s=s.replace(a,()=>b)};
// STILL=1: the stick evened out over one swing; 2: held at its mean from there to the lip
r('p.step_small(&[[o.stick, o.gas - o.brake,','p.step_small(&[[match still { 1 => { let (a, b) = (j.saturating_sub(11), (j + 11).min(dr.len() - 1)); dr[a..=b].iter().map(|q| q.stick).sum::<f32>() / (b - a + 1) as f32 } 2 => { let q: Vec<f32> = dr[i0..].iter().take_while(|q| q.row < 5188.0).map(|q| q.stick).collect(); if o.row < 5188.0 { q.iter().sum::<f32>() / q.len() as f32 } else { o.stick } } _ => o.stick }, o.gas - o.brake,');
r('let mut out = vec![(o.d, o.nose, o.v, hop, down)];','let still: u8 = std::env::var("STILL").ok().and_then(|v| v.parse().ok()).unwrap_or(0); let mut out = vec![(o.d, o.nose, o.v, hop, down)];');
fs.writeFileSync(f,s);
f='tools/feed/src/main.rs';s=fs.readFileSync(f,'utf8');
r('("roll", roll.to_vec()),','("- weight alone", vec!["weight"]), ("- road\'s press here", vec!["press_here"]), ("- push along", vec!["push_along"]), ("- high, off_speed", vec!["high", "off_speed"]), ("roll", roll.to_vec()),');
fs.writeFileSync(f,s);
