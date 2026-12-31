// scratch: wild <roads> <page> <version>.. : 24 cars a road, 40 s each, a lost one is put down anew. Pace, share of the time with the nose over 12 degrees, and slides: over 16 degrees until under 8 again (home) or lost
use lesson::*;
use net::brain::Trace;
use net::learn::{plain_press, side_by_side};
use net::weights::{File, PRESSES};
use net::world::{Went, World};
use place::Truth;
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    println!("who\troads\tkm/h\tnose over 12 degrees, % of the time\tslides over 16\tcame home\tof those over 30\tcame home\tlost per 100 km");
    for who in &a[2..] {
        let all = All::read(&a[0], &a[1], grip_of(who).unwrap()).unwrap();
        let f = File::read(&text(&format!("{who}/weights.txt")).unwrap(), &all.page).unwrap();
        let fed: Vec<bool> = all.page.iter().map(|i| f.groups.contains(&i.group)).collect();
        let own = PRESSES.map(|p| f.presses.iter().any(|q| q == p));
        let (b, n) = (f.brain(), 24usize);
        let got = side_by_side(all.folders.len(), 3, |r| {
            let mut w = all.real(&[r], n, 55_000 + r as u64, None, true).unwrap();
            let (nose, ni) = (Truth::index("nose").unwrap(), b.sizes.ins);
            let (mut h, mut o, mut t) = (vec![0f32; n * b.sizes.mem], vec![0f32; n * 7], Trace::default());
            let (mut press, mut went, mut peak) = (vec![[0f32; 5]; n], vec![Went::default(); n], vec![0f32; n]);
            let mut s = [0f64; 8]; // metres, moments, nose out, slides, home, big, big home, lost
            for _ in 0..(40.0f32 / 0.012) as usize {
                let mut x = vec![0f32; n * ni];
                for (i, x) in x.chunks_exact_mut(ni).enumerate() { w.page(i, x); x.iter_mut().zip(&fed).filter(|(_, f)| !**f).for_each(|(v, _)| *v = 0.0); }
                b.step(&x, &mut h, &mut o, &mut t);
                for (p, o) in press.iter_mut().zip(o.chunks_exact(7)) { *p = plain_press(o, &own); }
                w.step(&press, &mut went);
                for i in 0..n {
                    let q = w.truth(i)[nose].abs().to_degrees();
                    s[0] += went[i].gained as f64; s[1] += 1.0; s[2] += (q > 12.0) as u8 as f64;
                    if q > 16.0 || peak[i] > 0.0 { peak[i] = peak[i].max(q); }
                    let lost = went[i].ended != 0;
                    if peak[i] > 0.0 && (lost || q < 8.0) { s[3] += 1.0; s[4] += !lost as u8 as f64; if peak[i] > 30.0 { s[5] += 1.0; s[6] += !lost as u8 as f64; } peak[i] = 0.0; }
                    if lost { s[7] += 1.0; w.put(i); h[i * b.sizes.mem..(i + 1) * b.sizes.mem].fill(0.0); peak[i] = 0.0; }
                }
            }
            s
        });
        let mut all_s = [0f64; 8];
        got.iter().for_each(|g| all_s.iter_mut().zip(g).for_each(|(a, b)| *a += b));
        for (name, s) in [("Thunderhead", got[0]), ("all", all_s)] {
            println!("{}\t{name}\t{:.0}\t{:.1}\t{:.0}\t{:.0}\t{:.0}\t{:.0}\t{:.1}", who.rsplit(['/', '\\']).next().unwrap(), s[0] / s[1] / 0.012 * 3.6, s[2] / s[1] * 100.0, s[3], s[4], s[5], s[6], s[7] / s[0] * 1e5);
        }
    }
}
