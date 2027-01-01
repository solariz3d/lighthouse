const fs=require('fs');let s=fs.readFileSync('src/main.rs','utf8');const r=(a,b)=>{if(s.split(a).length!==2)throw Error('not once: '+a.slice(0,60));s=s.replace(a,()=>b)};
r('fn main() {',`/// bank loads <road list> <track> <drive.tsv> <s> <every m> <row from>..: load by place, held to the game's nose, speed and push: game | what the road asks | one spring | body on its wheels; the game's and the cars' height over the road
fn loads(a: &[String]) {
    let w = world(&a[0], &a[1]); let tr = &w.w.tracks[0]; let (r, c) = (&tr.road, &tr.car); let dr = drive(&a[2], r, w.w.figures.mass); let n = r.n as f64; let long: f64 = a[3].parse().unwrap(); let ev: f64 = a[4].parse().unwrap();
    for from in &a[5..] { let from: f64 = from.parse().unwrap(); let Some(i) = dr.iter().position(|o| { let p = o.row.rem_euclid(n); o.ok && p >= from && p < from + 6.0 }) else { continue }; println!("== from {from}\\nrow\\tt\\tkm/h\\tgame\\troad\\tspring\\tbody\\thop\\tsp_high\\tbo_high\\tright\\tleft");
        let f = |f: &mut Force, o: &Row1, g: &At| { f.nose = Some((o.nose, o.yaw)); f.speed = Some(o.v); f.across = Some(o.turn * o.v - g.side); }; let x = one_as(&w, &dr, i, long, false, f); let y = one_as(&w, &dr, i, long, true, f); let mut nx = -1e9;
        for j in 0..x.len().min(y.len()) { let o = &dr[i + j]; if o.row < nx { continue; } nx = o.row + ev; let p = Row::new(o.row.rem_euclid(n)); let g = r.at(p, o.d); let (a1, b1) = r.room(p); println!("{:.0}\\t{:.2}\\t{:.0}\\t{:.1}\\t{:.1}\\t{:.1}\\t{:.1}\\t{:.2}\\t{:.2}\\t{:.2}\\t{:.1}\\t{:.1}", p.f64(), o.t, o.v * 3.6, o.load.iter().sum::<f32>(), g.pressed(o.way) * o.v * o.v + g.down + c.air(o.v), x[j].4, y[j].4, o.h - g.high, x[j].3, y[j].3, o.d - a1, b1 - o.d); } }
}
fn main() {`);
r('"lean" => lean(&a[1..]),','"lean" => lean(&a[1..]), "loads" => loads(&a[1..]),');fs.writeFileSync('src/main.rs',s);
