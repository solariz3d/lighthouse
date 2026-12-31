// puts stopwatches into the detached tree Z:/consonance/b-d1002/pace, nowhere else
const fs=require('fs'),R='Z:/consonance/b-d1002/pace/driver/brain/net/'
const ed=(f,l)=>{let s=fs.readFileSync(R+f,'utf8');const crlf=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');for(const [a,b] of l){if(s.split(a).length!==2)throw Error(f+': '+(s.split(a).length-1)+' x '+a);s=s.replace(a,()=>b)}fs.writeFileSync(R+f,s)}
ed('src/lib.rs',[[fs.readFileSync(R+'src/lib.rs','utf8').includes('pub mod brain;')?'pub mod brain;':'mod brain;','pub mod brain;\npub mod watch;']])
fs.writeFileSync(R+'src/watch.rs',`use std::sync::atomic::{AtomicU64,Ordering::Relaxed};use std::time::Instant;
pub const N:[&str;17]=["roll: judge forward","roll: brain forward","roll: hands, chance","roll: coach (Lua)","roll: car step","roll: page","roll: put anew","learn: judge fwd+copy","learn: judge back","learn: brain forward","learn: marks loop","learn: foretell","learn: brain back","sum of slopes, Adam","ALL roll","ALL windows","ALL round"];
pub static T:[AtomicU64;17]=[const{AtomicU64::new(0)};17];
pub fn add(i:usize,t:Instant)->Instant{let n=Instant::now();T[i].fetch_add((n-t).as_nanos() as u64,Relaxed);n}
pub fn wide()->bool{static W:std::sync::OnceLock<bool>=std::sync::OnceLock::new();*W.get_or_init(||std::env::var("WIDE").is_ok_and(|v|v=="1"))}
pub fn told(){let v:Vec<f64>=T.iter().map(|t|t.swap(0,Relaxed)as f64/1e9).collect();for(n,s)in N.iter().zip(&v){println!("WATCH\\t{n}\\t{s:.2}\\t{:.1}%",s/v[16]*100.0)}println!("WATCH\\trest of roll\\t{:.2}",v[14]-v[..7].iter().sum::<f64>());println!("WATCH\\trest of windows\\t{:.2}",v[15]-v[7..13].iter().sum::<f64>())}
`)
ed('src/sum.rs',[[`                if is_x86_feature_detected!("avx2")`,`                #[target_feature(enable = "avx512f,avx512vl,avx512dq,avx512bw,avx2,fma")]
                unsafe fn wider($($a: $t),*) $(-> $r)? { $inner($($a),*) }
                if $crate::watch::wide() && is_x86_feature_detected!("avx512f") && is_x86_feature_detected!("avx512vl") { return unsafe { wider($($a),*) }; }
                if is_x86_feature_detected!("avx2")`]])
const W='let w0 = std::time::Instant::now();'
ed('src/learn.rs',[
['            if judged {\n                let v = worth(&r.page[a',`            ${W}\n            if judged {\n                let v = worth(&r.page[a`],
['            nets.brain.step(&fed(&r.page[a * ni..b * ni], &hands.fed), &mut self.h, &mut o, &mut t);','            let w0 = crate::watch::add(0, w0);\n            nets.brain.step(&fed(&r.page[a * ni..b * ni], &hands.fed), &mut self.h, &mut o, &mut t);\n            let w0 = crate::watch::add(1, w0);'],
['            if coached {\n','            let w0 = crate::watch::add(2, w0);\n            if coached {\n'],
['            if leads {\n','            crate::watch::add(3, w0);\n            if leads {\n'],
['            for i in 0..c {\n                if r.stop[a + i] {',`            ${W}\n            for i in 0..c {\n                if r.stop[a + i] {`],
['            self.feel(&mut r.page[b * ni','            crate::watch::add(6, w0);\n            self.feel(&mut r.page[b * ni'],
['    if l.judge {\n        let mut lay',`    ${W}\n    if l.judge {\n        let mut lay`],
['        nets.judge.learn(&lay, &d, &mut g.judge, &mut none);','        let w1 = crate::watch::add(7, w0);\n        nets.judge.learn(&lay, &d, &mut g.judge, &mut none);\n        crate::watch::add(8, w1);'],
['    let mut t = Trace::default();\n    nets.brain.run(',`    ${W}\n    let mut t = Trace::default();\n    nets.brain.run(`],
['    let mut d_o = vec![0f32; n * 7];','    let w0 = crate::watch::add(9, w0);\n    let mut d_o = vec![0f32; n * 7];'],
['    let mut d_h = Vec::new();','    let w0 = crate::watch::add(10, w0);\n    let mut d_h = Vec::new();'],
['    nets.brain.learn(&t, &d_o, &d_h, &mut g.brain);','    let w0 = crate::watch::add(11, w0);\n    nets.brain.learn(&t, &d_o, &d_h, &mut g.brain);\n    crate::watch::add(12, w0);'],
['        let (nets, hands) = (&self.nets, &self.hands);\n        {',`        let w9 = std::time::Instant::now();\n        let (nets, hands) = (&self.nets, &self.hands);\n        {`],
['        let cars = self.shards[0].world.cars();\n        let mut out','        crate::watch::add(14, w9);\n        let cars = self.shards[0].world.cars();\n        let mut out'],
['                let parts = side_by_side(some.len()',`                ${W}\n                let parts = side_by_side(some.len()`],
['                let mut parts = parts.into_iter();','                let w0 = crate::watch::add(15, w0);\n                let mut parts = parts.into_iter();'],
['                        for s in &mut self.nets.spread {\n                            *s = s.clamp(-4.0, 0.0);\n                        }\n                    }\n                }\n','                        for s in &mut self.nets.spread {\n                            *s = s.clamp(-4.0, 0.0);\n                        }\n                    }\n                }\n                crate::watch::add(13, w0);\n'],
['        self.decisions += out.decisions;','        crate::watch::add(16, w9);\n        self.decisions += out.decisions;'],
])
ed('join/src/lib.rs',[
['    fn step(&mut self, presses: &[Press], out: &mut [Went]) {','    fn step(&mut self, presses: &[Press], out: &mut [Went]) {\n        '+W],
['            self.place.step(presses);\n        }\n','            self.place.step(presses);\n        }\n        let w0 = net::watch::add(4, w0);\n'],
['                self.feel(i);\n            }\n        }\n    }\n    fn told','                self.feel(i);\n            }\n        }\n        net::watch::add(5, w0);\n    }\n    fn told']])
for(const b of ['practise','lesson'])ed('lesson/src/bin/'+b+'.rs',[['            if now != Now::On {\n                break now;','            if now != Now::On {\n                net::watch::told();\n                break now;']])
console.log('watches in')
