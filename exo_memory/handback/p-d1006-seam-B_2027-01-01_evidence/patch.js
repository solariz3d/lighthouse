// the trial copy: each rule by its name in the environment RULES=a,b ; none named: practice as it is
const fs=require('fs');const P='driver/brain/place/src/lib.rs';let s=fs.readFileSync('C:/consonance-scratch/b-l420/'+P,'utf8').replace(/\r\n/g,'\n');
const put=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' times: '+a.slice(0,80));s=s.replace(a,()=>b)};
put('/// One small step, as the game',`/// trial rules
pub struct Rules { pub lip4: bool, pub cosn: bool, pub hop: bool, pub brev: bool, pub mean: bool, pub spool: bool, pub least: f32, pub button: Vec<bool>, pub half: bool }
pub fn rules() -> &'static Rules { static R: std::sync::OnceLock<Rules> = std::sync::OnceLock::new(); R.get_or_init(|| { let v = std::env::var("RULES").unwrap_or_default(); let has = |k: &str| v.split(',').any(|x| x == k); for k in v.split(',').filter(|k| !k.is_empty()) { assert!(["lip4", "cosn", "hop", "brev", "mean", "spool", "least", "button", "half"].contains(&k), "no rule {k}"); }
    Rules { lip4: has("lip4"), cosn: has("cosn"), hop: has("hop"), brev: has("brev"), mean: has("mean"), spool: has("spool"), half: has("half"), least: if has("least") { 0.5 } else { 0.0 }, button: if has("button") { std::fs::read_to_string(std::env::var("BUTTON").unwrap()).unwrap().trim().chars().map(|c| c == '1').collect() } else { vec![] } } }) }
pub static COUNT: [std::sync::atomic::AtomicU64; 8] = [const { std::sync::atomic::AtomicU64::new(0) }; 8];
#[inline] fn count(i: usize) { COUNT[i].fetch_add(1, std::sync::atomic::Ordering::Relaxed); }
/// One small step, as the game`);
put('    t: f32, gained: f32, driven: bool, stood: f32,','    airs: f32, shaft: f32, held_on: f32, told: [f32; 3],\n    t: f32, gained: f32, driven: bool, stood: f32,');
put('braked: 0.0, t: 0.0,','braked: 0.0, airs: 9.0, shaft: 1500.0, held_on: 9.0, told: [0.0; 3], t: 0.0,');
// gears
put("fn drive(&mut self, w: &World, wish: f32, brake: f32, held: impl Fn(f32) -> bool) -> bool {","fn drive(&mut self, w: &World, wish: f32, brake: f32, held: impl Fn(f32) -> bool, soon: impl Fn(f32) -> bool) -> bool {\n        let q = rules(); self.airs = if self.weight <= 0.0 { 0.0 } else { self.airs + DT };");
put('let g = if wish == press::BY_RULE { if self.gear','let g = if wish == press::BY_RULE { let road_v = if q.cosn { (self.v * self.nose.cos()).max(3.0) } else { self.v.max(3.0) }; if q.hop && self.airs < 0.12 { 0 } else if self.gear');
put('f.revs(self.v.max(3.0), self.gear - 1), f.limiter, brake, self.since) { -1 }','f.revs(road_v, self.gear - 1), f.limiter, brake, self.since) && !(q.lip4 && brake <= 0.05 && self.rpm > 5000.0 && soon(self.v.max(3.0))) { -1 }');
put('* (1.0 - self.stands); self.rpm =','* (1.0 - self.stands) * if q.brev { 1.0 - 0.05 * brake } else { 1.0 }; self.rpm =');
put('self.to = to; self.change = 0.0; }','self.to = to; self.change = 0.0; count(1); }');
put('to < v * gears::LIP));\n','to < v * gears::LIP), |v| road.next_lip(row).is_some_and(|(to, _)| to < v * 4.0));\n');
// the button
put('self.over = p[press::OVERRIDE] > 0.0;',`{ let q = rules(); let mut on = p[press::OVERRIDE] > 0.0; if !q.button.is_empty() && self.foot > 0.95 && self.nose.abs() < 0.35 { on = on || q.button[(self.row.whole.rem_euclid(q.button.len() as i32)) as usize]; } if q.least > 0.0 { if on && !self.over { self.held_on = 0.0; } self.held_on += DT; if self.held_on < q.least && self.foot > 0.95 && self.nose.abs() < 0.35 { on = true; } } if on && !self.over { count(2); } if on { count(3); } self.over = on; count(0); }`);
// the turbine's shaft: what is missing of its steady push
put("let nose = self.rate + if self.weight > 0.0 { self.shove }",`if rules().spool { let (v, c) = (self.v, self.nose.cos().abs()); let m = (v * 3.6 / 1225.0).powf(0.75); let k = 3.15 * self.turbine * (1.0 + 0.2 * m); let drop = 1.0 - 0.4 * c; let gains = |w: f32| (w * k * drop * (1.0 - (w / 2000.0).clamp(0.0, 1.0)).powf(1.2) - 0.07 * w) / 0.18; let (mut a, mut b) = (0.1f32, 2000.0f32); for _ in 0..12 { let x = (a + b) / 2.0; if gains(x) > 0.0 { a = x } else { b = x } } let lacks = ((a - self.shaft) * k / 850.0).clamp(-8.0, 8.0); self.shaft = (self.shaft + gains(self.shaft) * DT).max(0.1); if self.high <= 0.0 { self.onward -= lacks * self.nose.cos(); } }
        { let (sn, cn) = self.nose.sin_cos(); if self.tick % SMALL == 1 { self.told = [0.0; 3]; } self.told[0] += cn * self.across - sn * self.onward; self.told[1] += cn * self.onward + sn * self.across; self.told[2] += 1.0; }
        let nose = self.rate + if self.weight > 0.0 { self.shove }`);
put('push_side: cn * ac - sn * on, push_along: cn * on + sn * ac,','push_side: if rules().mean && self.told[2] > 0.0 && !self.flown { self.told[0] / self.told[2] / G } else { cn * ac - sn * on }, push_along: if rules().mean && self.told[2] > 0.0 && !self.flown { self.told[1] / self.told[2] / G } else { cn * on + sn * ac },');
fs.writeFileSync(P,s);
const L='driver/brain/net/lesson/src/bin/laps.rs';let t=fs.readFileSync('C:/consonance-scratch/b-l420/'+L,'utf8').replace(/\r\n/g,'\n');const e='    Ok(())\n}\n';if(t.split(e).length!==2)throw new Error('end of laps');t=t.replace(e,'    let c: Vec<u64> = place::COUNT.iter().map(|c| c.load(std::sync::atomic::Ordering::Relaxed)).collect(); println!("COUNT small steps {} changes {} presses {} button steps {}", c[0], c[1], c[2], c[3]);\n'+e);fs.writeFileSync(L,t);
// his button by row
const h=JSON.parse(fs.readFileSync('his_rows.json'));const b=Array(9386).fill(0);for(let i=1;i<h.length;i++){if(!h[i].burn)continue;let a=Math.round(h[i-1].row),z=Math.round(h[i].row);if(z<a||z-a>60)continue;for(let k=a;k<=z;k++)b[k%9386]=1}fs.writeFileSync('button.txt',b.join(''));console.log('his button rows',b.reduce((x,y)=>x+y));
const {tsv,D}=require('./turb.js');const r=tsv(D+'big2r_again.tsv');let i=r.findIndex(x=>x.t>=31.367);console.log('line at row',r[i-1].row,r[i].row,'max row',Math.max(...r.map(x=>x.row)),'start',r[0].row,r[0].d);
