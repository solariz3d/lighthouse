// line <roads.txt> <page.txt> <out.tsv> <road>=<recording.tsv> ...   every 5th decision of each drive: where across, pace, presses, and the road ahead as the page tells it
use std::fmt::Write;
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let all = lesson::All::read(&a[0], &a[1], net::weights::Grip::Own).unwrap();
    let parts = net::learn::side_by_side(a.len() - 3, 6, |k| {
        let (id, f) = a[3 + k].split_once('=').unwrap();
        let mut o = String::new();
        let t = match all.track(id) { Ok(t) => t, Err(e) => { eprintln!("{f}: {e}"); return o } };
        let text = std::fs::read_to_string(f).unwrap();
        let raw = table(&text);
        let d: Result<Vec<_>, String> = drives::stretches(&raw).into_iter().map(|(a, b)| drives::lay(all.ground, t, &raw[a..b], drives::LATE)).collect();
        match d.map(|d| d.into_iter().filter(|d| d.len() > 300).collect::<Vec<_>>()) {
            Err(e) => eprintln!("{f}: {e}"),
            Ok(d) => {
                eprintln!("{id} {f}: {} stretches, {:.0} s", d.len(), d.iter().map(Vec::len).sum::<usize>() as f64 * 0.012);
                for (s, d) in d.iter().enumerate() {
                    for m in d.iter().step_by(std::env::var("STEP").map_or(5, |s| s.parse().unwrap())) {
                        write!(o, "{id}\t{k}.{s}\t{:.3}\t{:.1}\t{:.2}\t{:.2}\t{:.2}\t{:.3}\t{:.3}\t{:.2}\t{}\t{}\t{}\t{:.2}", m.t, m.row, m.d, m.page[56] * 12.0, m.speed, m.nose, m.way, m.press[1], m.press[2], m.air as u8, m.counts as u8, m.need).unwrap();
                        for c in 0..16 { write!(o, "\t{:.2}\t{:.2}", m.page[52 + 6 * c] * 15.0, m.page[53 + 6 * c] * 10.0).unwrap(); }
                        o.push('\n');
                    }
                }
            }
        }
        o
    });
    std::fs::write(&a[2], parts.concat()).unwrap();
}

// the table form: t, x y z, gas, brake, steer, over, nx ny nz; the speed from the places
fn table(text: &str) -> Vec<drives::Raw> {
    let mut l = text.lines();
    let h: Vec<&str> = l.next().unwrap().split('\t').collect();
    let at = |k: &str| h.iter().position(|c| *c == k).unwrap();
    let c = ["t", "x", "y", "z", "nx", "ny", "nz", "gas", "brake", "steer", "over", "kmh"].map(at);
    let mut r: Vec<drives::Raw> = l.map(|l| {
        let w: Vec<&str> = l.split('\t').collect();
        let g = c.map(|i| w.get(i).and_then(|x| x.parse::<f64>().ok()).unwrap_or(f64::NAN));
        drives::Raw { t: g[0], at: [g[1], g[2], g[3]], vel: [g[11] / 3.6, 0.0, 0.0], fwd: [g[4], g[5], g[6]], stick: (-g[9] / 180.0).clamp(-1.0, 1.0), foot: (g[7] - g[8]).clamp(-1.0, 1.0), over: g[10], air: 0.0 }
    }).filter(|z| z.at[0].is_finite() && z.fwd[0].is_finite()).collect();
    let p: Vec<_> = r.iter().map(|z| (z.t, z.at)).collect();
    for i in 0..r.len() {
        let (a, b) = (p[i.saturating_sub(2)], p[(i + 2).min(p.len() - 1)]);
        r[i].vel = [0, 1, 2].map(|k| (b.1[k] - a.1[k]) / (b.0 - a.0).max(1e-3));
    }
    r.retain(|z| z.vel.iter().map(|v| v * v).sum::<f64>().sqrt() > 5.0);
    r
}
