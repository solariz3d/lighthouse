// scratch: how much of what the practice car holds does the coach's own table ask, road by road
use coach::roads::Order;
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let o = Order::read(&a[0]).unwrap();
    let dirs: Vec<&str> = o.folders.iter().map(String::as_str).collect();
    let mut c = coach::Coach::open(&o.world, &dirs).unwrap();
    println!("road\tgrip\trows asked over .3\tof what it holds: middle\t9 in 10\tof the load (g side / g load): middle\t9 in 10\tbrake wanted 9 in 10 m/s2\t99 in 100");
    for (t, tr) in o.world.tracks.iter().enumerate() {
        let r = &tr.road; let g = 9.81f32;
        let (mut share, mut mu, mut v_at) = (vec![], vec![], vec![]);
        for k in 0..r.n {
            let row = place::Row { whole: k, part: 0.0 }; let d = r.middle(row); let p = r.world(row, d, 0.0); let (f, _, _) = r.frame(row);
            let v = match c.on_line(t, p, f) { Ok(q) => q.asked, Err(_) => { v_at.push(f32::NAN); continue } };
            v_at.push(v);
            if r.flight(row).is_some() { continue; }
            let at = r.at(row, d); let on = at.press * v * v + at.down; let load = on + tr.car.air(v); let need = (v * v * at.bend - at.side).abs();
            if load < 3.0 { continue; }
            let hold = (0..10).map(|i| tr.car.hold(i as f32 * 0.08, on, v, &[0.0, 1.0, 0.0, 0.0]).across).fold(0.0, f32::max);
            share.push(need / hold.max(0.1)); mu.push(need / load / 1.0); let _ = g;
        }
        let q = |x: &[f32], p: f32| { let mut y: Vec<f32> = x.iter().copied().filter(|v| v.is_finite()).collect(); y.sort_by(f32::total_cmp); if y.is_empty() { f32::NAN } else { y[((y.len() - 1) as f32 * p) as usize] } };
        let bend: Vec<f32> = share.iter().copied().filter(|s| *s > 0.3).collect(); let mb: Vec<f32> = mu.iter().zip(&share).filter(|(_, s)| **s > 0.3).map(|(m, _)| *m).collect();
        let n = v_at.len(); let brake: Vec<f32> = (0..n).map(|k| (v_at[k] * v_at[k] - v_at[(k + 10) % n].powi(2)) / 20.0).filter(|b| *b > 1.0).collect();
        println!("{}\t{}\t{:.2}\t{:.2}\t{:.2}\t{:.2}\t{:.2}\t{:.0}\t{:.0}", r.id, tr.friction, bend.len() as f32 / n as f32, q(&bend, 0.5), q(&bend, 0.9), q(&mb, 0.5), q(&mb, 0.9), q(&brake, 0.9), q(&brake, 0.99));
    }
}
