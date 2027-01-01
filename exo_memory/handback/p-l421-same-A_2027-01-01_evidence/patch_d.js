const fs=require('fs');let s=fs.readFileSync('src/main.rs','utf8');const r=(a,b)=>{if(s.split(a).length!==2)throw Error('not once: '+a.slice(0,60));s=s.replace(a,()=>b)};
r('fn main() {',`/// bank beside <list> <track> <drive> <s> <every m> <row from>..: the game's presses in the practice car, nothing held: both, place by place
fn beside(a: &[String]) {
    let w = world(&a[0], &a[1]); let r = &w.w.tracks[0].road; let dr = drive(&a[2], r, w.w.figures.mass); let n = r.n as f64; let long: f64 = a[3].parse().unwrap(); let ev: f64 = a[4].parse().unwrap();
    for from in &a[5..] { let from: f64 = from.parse().unwrap(); let Some(i) = dr.iter().position(|o| { let p = o.row.rem_euclid(n); o.ok && p >= from && p < from + 6.0 }) else { continue }; println!("== from {from}: game | practice\\nrow\\ts\\td\\t\\tnose\\t\\tkm/h\\t\\tload");
        let x = one(&w, &dr, i, long, |_, _, _| {}); let mut nx = -1e9; for j in 0..x.len() { let o = &dr[i + j]; if o.row < nx && j + 1 < x.len() { continue; } nx = o.row + ev; println!("{:.0}\\t{:.2}\\t{:.1}|{:.1}\\t{:+.0}|{:+.0}\\t{:.0}|{:.0}\\t{:.0}|{:.0}", o.row.rem_euclid(n), o.t - dr[i].t, o.d, x[j].0, o.nose.to_degrees(), x[j].1.to_degrees(), o.v * 3.6, x[j].2 * 3.6, o.load.iter().sum::<f32>(), x[j].4); } if x.len() < (long / 0.0121) as usize { println!("   practice: over the edge after {:.2} s", x.len() as f32 * 0.012); } }
}
fn main() {`);r('"lean" => lean(&a[1..]),','"lean" => lean(&a[1..]), "beside" => beside(&a[1..]),');fs.writeFileSync('src/main.rs',s);
