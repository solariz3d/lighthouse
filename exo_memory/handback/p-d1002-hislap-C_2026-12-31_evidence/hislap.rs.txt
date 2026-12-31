// scratch: hislap <roads> <lap.tab> <recording.tsv> <from s> <to s> <out.tsv>: the practice car put down all along a recorded lap and given its presses; after 0.5 and 1 s beside what happened
use coach::{record::{put_down, Seen, BEFORE}, roads::Order};
use net::learn::side_by_side;
use place::Ended;
use std::fmt::Write;
const G: f32 = 9.81;
fn q(v: &mut Vec<f32>, p: f32) -> f32 { if v.is_empty() { return f32::NAN; } v.sort_by(f32::total_cmp); v[((v.len() - 1) as f32 * p).round() as usize] }
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let o = Order::read(&a[0]).unwrap(); let n = o.world.tracks[0].road.n as f64;
    let t = std::fs::read_to_string(&a[1]).unwrap(); let mut l = t.lines(); let h: Vec<&str> = l.next().unwrap().split('\t').collect();
    let c = |k: &str| h.iter().position(|x| *x == k).unwrap();
    let ix = ["t", "row", "d", "v", "nose", "way", "yaw", "stick", "gas", "brake", "burner", "air", "left", "push_side", "push_along", "asked", "need"].map(c);
    let rows: Vec<Vec<f64>> = l.map(|l| { let w: Vec<&str> = l.split('\t').collect(); ix.iter().map(|i| w[*i].parse().unwrap_or(f64::NAN)).collect() }).collect();
    let s: Vec<Seen> = rows.iter().map(|r| { let g = |k: usize| r[k] as f32; Seen { t: g(0), row: r[1], d: g(2), v: g(3), nose: g(4), way: g(5), yaw: g(6), stick: g(7), foot: g(8) - g(9), over: g(10), p_stick: g(7), p_foot: g(8) - g(9), p_over: g(10), phase: if g(11) > 0.0 { 2.0 } else { 1.0 }, left: g(12), push_side: g(13), push_along: g(14), spring: 0.0 } }).collect();
    let rec = std::fs::read_to_string(&a[2]).unwrap(); let mut gears: Vec<(f32, f32)> = rec.lines().filter(|l| l.starts_with("S\t")).map(|l| { let w: Vec<&str> = l.split('\t').collect(); (w[1].parse().unwrap(), w[3].parse().unwrap()) }).collect();
    for i in (0..gears.len() - 1).rev() { if gears[i].1 < 1.0 { gears[i].1 = gears[i + 1].1; } }
    let gear = |t: f32| gears[gears.partition_point(|g| g.0 <= t).max(1) - 1].1;
    let (from, to): (f32, f32) = (a[3].parse().unwrap(), a[4].parse().unwrap());
    let at: Vec<usize> = { let mut next = from; (0..s.len()).filter(|i| { let y = s[*i].t; if y >= next && y < to { next = y + 0.1; true } else { false } }).collect() };
    // kind: 0 straight 1 bend 2 slide over 20 degrees 3 over 340 km/h; air: in the air within the second looked at, or in the second before
    let got = side_by_side(at.len(), 2, |k| {
        let i = at[k]; let z = s[i]; let need = rows[i][16].abs() as f32;
        let kind = if z.v * 3.6 > 340.0 { 3 } else if z.nose.abs().to_degrees() > 20.0 { 2 } else if need > 1.0 { 1 } else { 0 };
        let air = (i.saturating_sub(83)..(i + 84).min(s.len())).any(|j| s[j].phase != 1.0);
        let mut e = [[[f32::NAN; 5]; 2]; 2]; let mut lost = [[false; 2]; 2]; let mut could = false;
        for own in 0..2 {
            let Some((mut p, _)) = put_down(&o.world, 0, &s, i, 1) else { continue }; could = true;
            for m in 0..83 {
                let z = s[(i + m).min(s.len() - 1)]; let mut x = z.given();
                if own == 1 { let g = p.truth()[0].gear; x[4] = if g == 0.0 { 0.0 } else { (gear(z.t) - g).clamp(-1.0, 1.0) }; }
                p.step(&[x]); let y = p.truth()[0]; let w = s[(i + m + 1).min(s.len() - 1)];
                for (h, after) in [42, 83].iter().enumerate() { if m + 1 == *after {
                    lost[own][h] = p.ended()[0] != Ended::No; let side = if z.nose < 0.0 { -1.0 } else { 1.0 }; let mut r = y.row as f64 - w.row; if r > n / 2.0 { r -= n } if r < -n / 2.0 { r += n }
                    if !lost[own][h] { e[own][h] = [(y.speed - w.v) * 3.6, side * (y.nose - w.nose).to_degrees(), y.d - w.d, r as f32, (y.gear > 0.0 && y.gear != gear(w.t)) as u8 as f32]; } } }
            }
        }
        (i, kind, air, could, e, lost)
    });
    let mut out = String::from("t\trow\tkmh\tnose\tneed_g\tkind\tair\tput\tkmh_05\tnose_05\tm_05\tkmh_1\tnose_1\tm_1\trow_1\tlost_1\this_gear_kmh_1\this_gear_nose_1\n");
    for (i, k, air, could, e, lost) in &got { let z = s[*i]; let _ = writeln!(out, "{:.2}\t{:.1}\t{:.0}\t{:.0}\t{:.1}\t{k}\t{}\t{}\t{:.1}\t{:.1}\t{:.2}\t{:.1}\t{:.1}\t{:.2}\t{:.1}\t{}\t{:.1}\t{:.1}", z.t, z.row, z.v * 3.6, z.nose.to_degrees(), rows[*i][16], *air as u8, *could as u8, e[0][0][0], e[0][0][1], e[0][0][2], e[0][1][0], e[0][1][1], e[0][1][2], e[0][1][3], lost[0][1] as u8, e[1][1][0], e[1][1][1]); }
    std::fs::write(&a[5], out).unwrap(); let _ = (BEFORE, G);
    println!("gears\tkind\tmoments\tnot put\tafter\tkm/h: 1 in 10\tmiddle\t9 in 10\tnose out, degrees: 1 in 10\tmiddle\t9 in 10\tplace across, m, middle miss\t9 in 10\tlost");
    for own in 0..2 { for air in [false, true] { for kind in 0..5 { let v: Vec<_> = got.iter().filter(|g| g.2 == air && (g.1 == kind || kind == 4)).collect(); if v.is_empty() { continue; }
        for (h, said) in ["0.5", "1"].iter().enumerate() { let col = |c: usize, abs: bool| v.iter().map(|g| g.4[own][h][c]).filter(|x| x.is_finite()).map(|x| if abs { x.abs() } else { x }).collect::<Vec<f32>>(); let (mut a, mut b, mut d) = (col(0, false), col(1, false), col(2, true));
            println!("{}\t{}{}\t{}\t{}\t{said}\t{:+.1}\t{:+.1}\t{:+.1}\t{:+.1}\t{:+.1}\t{:+.1}\t{:.2}\t{:.2}\t{}", ["rule", "his"][own], if air { "AIR " } else { "" }, ["straight", "bend", "slide>20", ">340 km/h", "all"][kind], v.len(), v.iter().filter(|g| !g.3).count(), q(&mut a, 0.1), q(&mut a, 0.5), q(&mut a, 0.9), q(&mut b, 0.1), q(&mut b, 0.5), q(&mut b, 0.9), q(&mut d, 0.5), q(&mut d, 0.9), v.iter().filter(|g| g.5[own][h]).count()); } } } }
}
