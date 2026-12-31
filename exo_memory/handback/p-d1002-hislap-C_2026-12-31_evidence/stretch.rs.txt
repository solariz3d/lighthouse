// scratch: stretch <roads> <page> <lap.tab> <begins.txt> <version|coach> [..]: Thunderhead. A: seconds a stretch of 500 rows, each driver at his own pace, beside the recorded lap.
// B: put down at the lap's own starts: metres behind the lap after 1, 2, 4, 8 s, speed beside it, and lost. The same copies of the car for everyone.
use lesson::*;
use net::brain::Trace;
use net::learn::{plain_press, side_by_side};
use net::weights::{File, PRESSES};
use net::world::{Answer, Went, World};
use place::Truth;
const STEP: f64 = 0.012;
fn mid(v: &mut Vec<f64>) -> f64 { if v.is_empty() { return f64::NAN; } v.sort_by(f64::total_cmp); v[v.len() / 2] }
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let t = std::fs::read_to_string(&a[2]).unwrap(); let mut l = t.lines(); let h: Vec<&str> = l.next().unwrap().split('\t').collect();
    let ix = ["t", "row", "v"].map(|k| h.iter().position(|x| *x == k).unwrap());
    let lap: Vec<[f64; 3]> = l.map(|l| { let w: Vec<&str> = l.split('\t').collect(); ix.map(|i| w[i].parse().unwrap()) }).filter(|r: &[f64; 3]| r[0] > 18.6 && r[0] < 130.0).collect();
    let first = All::read(&a[0], &a[1], net::weights::Grip::Own).unwrap(); let n = first.ground.world.tracks[0].road.n as f64;
    let mut run = 0.0; let far: Vec<(f64, f64, f64)> = lap.iter().enumerate().map(|(i, r)| { if i > 0 { let mut d = r[1] - lap[i - 1][1]; if d < -n / 2.0 { d += n; } run += d; } (r[0], lap[0][1] + run, r[2]) }).collect();
    let when = |row: f64| { let k = far.partition_point(|f| f.1 < row).clamp(1, far.len() - 1); let (p, q) = (far[k - 1], far[k]); p.0 + (q.0 - p.0) * ((row - p.1) / (q.1 - p.1).max(1e-6)).clamp(0.0, 1.0) };
    let parts = (n / 500.0) as usize; // the last, short one is left out
    let base = |k: usize| { let r = k as f64 * 500.0; if r < far[0].1 { r + n } else { r } };
    println!("A\tseconds by stretch, middle\n{:<20}{}\tsum\ttries lost\nthe lap             {}\t{:.1}", "rows from", (0..parts).map(|k| format!("\t{}", k * 500)).collect::<String>(), (0..parts).map(|k| format!("\t{:.2}", when(base(k) + 500.0) - when(base(k)))).collect::<String>(), (0..parts).map(|k| when(base(k) + 500.0) - when(base(k))).sum::<f64>());
    let list = join::begins(&std::fs::read_to_string(&a[3]).unwrap(), |_| Ok(0)).unwrap(); let picked: Vec<join::Begin> = list.iter().step_by(3).copied().collect();
    let mut tail = String::new();
    for who in &a[4..] {
        let all = All::read(&a[0], &a[1], if who == "coach" { net::weights::Grip::Own } else { grip_of(who).unwrap() }).unwrap();
        let f = (who != "coach").then(|| File::read(&text(&format!("{who}/weights.txt")).unwrap(), &all.page).unwrap());
        let brain = f.as_ref().map(|f| (f.brain(), all.page.iter().map(|i| f.groups.contains(&i.group)).collect::<Vec<bool>>(), PRESSES.map(|p| f.presses.iter().any(|q| q == p))));
        let name = who.rsplit(['/', '\\']).next().unwrap();
        let drive = |cars: usize, seed: u64, lay: Option<&[join::Begin]>, steps: usize, see: &mut dyn FnMut(usize, usize, &[f32], bool)| {
            let coach = if brain.is_none() { Some(all.coach().unwrap()) } else { None };
            let mut w = all.real(&[0], cars, seed, coach, true).unwrap();
            if let Some(b) = lay { for (i, b) in b.iter().enumerate() { w.lay_turning(i, b); } }
            let mem = brain.as_ref().map_or(0, |b| b.0.sizes.mem); let (mut hid, mut o, mut tr) = (vec![0f32; cars * mem], vec![0f32; cars * 7], Trace::default());
            let (mut press, mut went, mut ans) = (vec![[0f32; 5]; cars], vec![Went::default(); cars], vec![Answer::default(); cars]); let mut gone = vec![false; cars];
            for s in 0..steps {
                if let Some((b, fed, own)) = &brain { let ni = b.sizes.ins; let mut x = vec![0f32; cars * ni]; for (i, x) in x.chunks_exact_mut(ni).enumerate() { w.page(i, x); x.iter_mut().zip(fed).filter(|(_, f)| !**f).for_each(|(v, _)| *v = 0.0); } b.step(&x, &mut hid, &mut o, &mut tr); for (p, o) in press.iter_mut().zip(o.chunks_exact(7)) { *p = plain_press(o, own); } }
                else { w.coach(&press, &mut ans); for (p, a) in press.iter_mut().zip(&ans) { *p = a.press; } }
                w.step(&press, &mut went);
                for i in 0..cars { if gone[i] { continue; } gone[i] = went[i].ended != 0; see(s, i, w.truth(i), gone[i]); }
            }
        };
        let (at_row, at_v) = (Truth::index("row").unwrap(), Truth::index("speed").unwrap());
        // A
        let got = side_by_side(3, 3, |k| { let cars = 32; let mut last = vec![(f64::NAN, 0.0f64); cars]; let mut open = vec![None::<(usize, f64)>; cars]; let mut out = vec![vec![]; parts]; let mut lost = 0;
            drive(cars, 91_000 + k as u64, None, (45.0 / STEP) as usize, &mut |s, i, z, gone| { if gone { lost += 1; return; } let row = z[at_row] as f64; let t = s as f64 * STEP; let was = last[i].0; last[i] = (row, t); if was.is_nan() || t < 6.0 { return; }
                let (p, q) = ((was / 500.0) as usize, (row / 500.0) as usize); if p != q { if let Some((k, t0)) = open[i].take() { if k == p && k < parts { out[k].push(t - t0); } } open[i] = Some((q, t)); } });
            (out, lost) });
        let mut line = String::new(); let mut sum = 0.0; for k in 0..parts { let mut v: Vec<f64> = got.iter().flat_map(|g| g.0[k].clone()).collect(); let m = mid(&mut v); sum += m; line += &format!("\t{m:.2}"); }
        println!("{name:<20}{line}\t{sum:.1}\t{} of 96", got.iter().map(|g| g.1).sum::<usize>());
        // B
        let marks = [83usize, 167, 333, 667]; let mut behind = vec![vec![]; 4]; let mut speed = vec![vec![]; 4]; let mut lost = [0usize; 4];
        let t0: Vec<f64> = picked.iter().map(|b| { let r = b.start.row; when(if r < far[0].1 { r + n } else { r }) }).collect(); let mut gained = vec![0f64; picked.len()]; let mut was = picked.iter().map(|b| b.start.row).collect::<Vec<f64>>();
        drive(picked.len(), 92_000, Some(&picked), 667, &mut |s, i, z, gone| { let r = z[at_row] as f64; let mut d = r - was[i]; if d < -n / 2.0 { d += n; } was[i] = r; gained[i] += d;
            for (m, k) in marks.iter().enumerate() { if gone && s < *k { lost[m] += 1; } if s + 1 == *k && !gone { let t = t0[i] + *k as f64 * STEP; let j = far.partition_point(|f| f.0 < t).min(far.len() - 1); let r0 = picked[i].start.row; let r0 = if r0 < far[0].1 { r0 + n } else { r0 }; behind[m].push(far[j].1 - r0 - gained[i]); speed[m].push((z[at_v] as f64 - far[j].2) * 3.6); } } });
        tail += &format!("{name:<20}{}\n", (0..4).map(|m| format!("\t{:.0} m {:+.0} km/h {} lost", mid(&mut behind[m]), mid(&mut speed[m]), lost[m])).collect::<String>());
    }
    println!("B\tfrom {} of the lap's own starts: behind it, speed beside it (middle), lost, after 1, 2, 4, 8 s\n{tail}", picked.len());
}
