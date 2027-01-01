//! laps <roads.txt> <page.txt> <version> --starts <file> [--cars 96] [--threads 4] [--seed 91000] [--spread 1] [--hold <as in practise>] [--jump <road>:<from row>-<to row>]
//! Whole laps in the practice car: from every line of --starts so many cars drive one lap, each in a copy drawn from the range the car was found to be off by: the whole of it,
//! or the share --spread says. In the whole range many cars are none that exists, and who drives slowly gets most of them round. Who is lost stays lost.
//! A line of --starts: road, row, m from the middle, m/s, way, nose, rate, stick, as in a list of starts, and last the row the lap is counted from. A car put down before that line comes to it flying.
//! One line a start comes out, as JSON: cars; times, s from line to line; falls, the rows; early, how many were lost before the line; kmh, the speed at the line; button, the share of the time the
//! override was on; touch, how far the nose was out, degrees, at every landing of a flight over 0.3 s that came down between the rows of --jump.
//! The same seed gives every version the same cars. A practice figure is no result.
use lesson::*;
use net::brain::Trace;
use net::learn::{plain_press, side_by_side};
use net::weights::{File, PRESSES};
use net::world::{Went, World};
use place::{Start, Truth};

/// s of a decision, and after how many a car that is still on its way is given up
const DECISION: f64 = 0.012;
const LONGEST: f64 = 500.0;
/// Cars of one piece of the work; the seeds hang on it.
const PIECE: usize = 24;

struct From {
    track: usize,
    start: Start,
    /// rows from there to the line the lap is counted from
    before: f64,
}

#[derive(Default)]
struct Got {
    times: Vec<f64>,
    falls: Vec<i64>,
    early: usize,
    kmh: Vec<f32>,
    /// decisions driven, and those with the override on
    steps: [u64; 2],
    touch: Vec<f32>,
    /// decisions and metres outside the middle: before a bend, in one; flat and straight or in a bend under 20 degrees, with the button
    wide: [f64; 4],
    flat: [f64; 2],
    line: [f64; 2],
    rows: [[f64; 2]; 4],
}


fn main() {
    if let Err(e) = laps() {
        eprintln!("stopped: {e}");
        std::process::exit(1);
    }
}

fn starts(file: &str, all: &All) -> Result<Vec<From>, String> {
    let mut out = vec![];
    for l in text(file)?.lines().map(str::trim).filter(|l| !l.is_empty() && !l.starts_with('#')) {
        let wrong = || format!("{file}: a road and eight numbers are wanted: {l}");
        let (head, line) = l.rsplit_once('\t').ok_or_else(wrong)?;
        let line: f64 = line.parse().ok().filter(|v: &f64| v.is_finite() && *v >= 0.0).ok_or_else(wrong)?;
        let b = join::begins(head, |id| all.track(id))?[0];
        let n = all.ground.world.tracks[b.start.track].road.n as f64;
        out.push(From { track: b.start.track, start: b.start, before: (line - b.start.row).rem_euclid(n) });
    }
    if out.is_empty() { Err(format!("{file}: no starts")) } else { Ok(out) }
}

fn laps() -> Result<(), String> {
    let a: Vec<String> = std::env::args().skip(1).collect();
    if a.len() < 3 || a.len() % 2 != 1 {
        return Err("laps <roads.txt> <page.txt> <version> --starts <file> [--option value ...]".into());
    }
    let known = ["starts", "cars", "threads", "seed", "spread", "hold", "jump"];
    if let Some(o) = a[3..].iter().step_by(2).find(|o| !o.strip_prefix("--").is_some_and(|o| known.contains(&o))) {
        return Err(format!("{o}: not known"));
    }
    let said = |k: &str| a[3..].chunks(2).find(|o| o[0][2..] == *k).map(|o| o[1].as_str());
    let whole = |k: &str, other: usize| said(k).map_or(Ok(other), |v| v.parse::<usize>().ok().filter(|v| *v > 0).ok_or(format!("--{k} {v}: a whole number over 0 is wanted")));
    let (cars, threads, seed) = (whole("cars", 96)?, whole("threads", 4)?, whole("seed", 91_000)? as u64);
    if cars % PIECE != 0 {
        return Err(format!("--cars in pieces of {PIECE} are wanted"));
    }
    let mut all = All::read(&a[0], &a[1], grip_of(&a[2])?)?;
    all.widths = unlike(said("spread").map_or(Ok(1.0), |v| v.parse::<f32>().map_err(|_| format!("--spread {v}: 0 to 1 is wanted")))?, said("hold"))?;
    let jump = match said("jump") {
        None => None,
        Some(j) => {
            let read = || { let (road, rows) = j.split_once(':')?; let (from, to) = rows.split_once('-')?; Some((road, from.parse::<f32>().ok()?, to.parse::<f32>().ok()?)) };
            let (road, from, to) = read().ok_or(format!("--jump {j}: <road>:<from row>-<to row> is wanted"))?;
            Some((all.track(road)?, from..to))
        }
    };
    let froms = starts(said("starts").ok_or("--starts: where do the cars begin?")?, &all)?;
    let file = File::read(&text(&format!("{}/weights.txt", a[2]))?, &all.page)?;
    let (brain, fed, own) = (file.brain(), all.page.iter().map(|i| file.groups.contains(&i.group)).collect::<Vec<bool>>(), PRESSES.map(|p| file.presses.iter().any(|q| q == p)));
    let at = |n: &str| Truth::index(n).ok_or(format!("the practice car does not know {n}"));
    let (row, nose, over, speed, phase) = (at("row")?, at("nose")?, at("override_on")?, at("speed")?, at("phase")?);
    let (dd, footx) = (at("d")?, at("foot")?);
    let ped = std::env::var("PED").ok().map(|f| join::press::Places::read(&text(&f).unwrap(), |id| all.track(id)).unwrap());
    let hand: f32 = std::env::var("HAND").ok().map_or(0.0, |h| h.parse().unwrap());
    let line = std::env::var("LINE_FILE").ok().map(|f| join::line::Line::read(&text(&f).unwrap(), 1.0, hand).unwrap());
    let tr = std::env::var("TRACE").ok().and_then(|t| { let (a, b) = t.split_once('-')?; Some((a.parse::<f32>().ok()?, b.parse::<f32>().ok()?)) });
    let pieces = cars / PIECE;
    let parts = side_by_side(froms.len() * pieces, threads, |k| -> Result<Got, String> {
        let (f, c) = (&froms[k / pieces], PIECE);
        let n = all.ground.world.tracks[f.track].road.n as f64;
        let mut w = all.real(&[f.track], c, seed + (k % pieces) as u64 * 100, None, true)?;
        for i in 0..c {
            w.lay(i, f.start);
        }
        let (mut h, mut o, mut trace, mut x) = (vec![0f32; c * brain.sizes.mem], vec![0f32; c * brain.sizes.outs], Trace::default(), vec![0f32; c * brain.sizes.ins]);
        let (mut press, mut went) = (vec![[0f32; 5]; c], vec![Went::default(); c]);
        // rows made, the row before, s at the line, s in the air, is it still on its way
        let (mut on, mut was, mut began, mut air, mut drives) = (vec![0f64; c], vec![f.start.row; c], vec![0f64; c], vec![0f64; c], vec![true; c]);
        let mut g = Got::default();
        let mut pages = vec![[0f32; 159]; c];
        for s in 0..(LONGEST / DECISION) as usize {
            for (i, x) in x.chunks_exact_mut(brain.sizes.ins).enumerate() {
                w.page(i, x);
                x.iter_mut().zip(&fed).filter(|(_, f)| !**f).for_each(|(v, _)| *v = 0.0);
            }
            for (p, x) in pages.iter_mut().enumerate() { w.page(p, x); }
            brain.step(&x, &mut h, &mut o, &mut trace);
            for (p, o) in press.iter_mut().zip(o.chunks_exact(brain.sizes.outs)) {
                *p = plain_press(o, &own);
            }
            if hand > 0.0 { if let Some(l) = &line { for i in 0..c { let z = w.truth(i); if z[phase] == 0.0 { press[i][0] = (press[i][0] + l.steers(&pages[i], z[dd])).clamp(-1.0, 1.0); } } } }
            if let Some(p) = &ped { for i in 0..c { let z = w.truth(i); if z[phase] == 0.0 { let q = p.says(f.track, z[row], z[speed], z[nose], press[i][1]); if let Some(o) = q { press[i][2] = o as u8 as f32; } } } }
            w.step(&press, &mut went);
            let t = s as f64 * DECISION;
            for i in (0..c).filter(|i| drives[*i]) {
                let (z, x) = (w.truth(i), &pages[i]);
                if let Some((a, b)) = tr { if z[row] >= a && z[row] < b && i < 24 { eprintln!("TR\t{k}.{i}\t{:.1}\t{:.2}\t{:.1}\t{:.3}\t{:.3}\t{:.2}\t{}\t{:.2}\t{:.1}", z[row], z[dd], z[speed], x[2] * 0.3, z[nose], z[footx], z[over], press[i][0], x[52] * 15.0); } }
                if z[phase] != 0.0 || x[56] * 12.0 < 3.0 { continue; }
                let need = |k: usize| x[52 + 6 * k] * 15.0;
                let (d, now) = (z[dd], need(0));
                let peak = (3..9).map(need).fold(0f32, |a, b| if b.abs() > a.abs() { b } else { a });
                if now.abs() >= 4.0 { g.wide[2] += 1.0; g.wide[3] += (-now.signum() * d) as f64; }
                else if now.abs() < 2.0 && peak.abs() >= 4.0 { g.wide[0] += 1.0; g.wide[1] += (-peak.signum() * d) as f64; }
                if z[footx] > 0.9 && z[nose].abs() < 0.35 { g.flat[0] += 1.0; g.flat[1] += (z[over] > 0.0) as u8 as f64; }
                if let Some(l) = &line { g.line[0] += 1.0; g.line[1] += ((d / (x[56] * 12.0)).clamp(-1.0, 1.0) - l.wants(x)).powi(2) as f64; }
                for (k, (a, b)) in [(200.0, 300.0), (1950.0, 2200.0), (7500.0, 7750.0), (8700.0, 8800.0)].iter().enumerate() {
                    if z[row] >= *a && z[row] < *b { g.rows[k][0] += 1.0; g.rows[k][1] += (z[over] > 0.0) as u8 as f64; }
                }
            }
            for i in (0..c).filter(|i| drives[*i]).collect::<Vec<_>>() {
                let z = w.truth(i);
                g.steps[0] += 1;
                g.steps[1] += (z[over] > 0.0) as u64;
                let here = z[row] as f64;
                let d = here - was[i];
                on[i] += if d < -n / 2.0 { d + n } else if d > n / 2.0 { d - n } else { d };
                was[i] = here;
                if f.before > 0.0 && on[i] >= f.before && began[i] == 0.0 {
                    began[i] = t;
                    g.kmh.push(z[speed] * 3.6);
                }
                if z[phase] == 2.0 {
                    air[i] += DECISION;
                } else {
                    if air[i] > 0.3 && jump.as_ref().is_some_and(|(r, rows)| *r == f.track && rows.contains(&z[row])) {
                        g.touch.push(z[nose].abs().to_degrees());
                    }
                    air[i] = 0.0;
                }
                if went[i].ended != 0 {
                    drives[i] = false;
                    g.early += (on[i] < f.before) as usize;
                    g.falls.push(here as i64);
                } else if on[i] >= n + f.before {
                    drives[i] = false;
                    g.times.push(t - began[i]);
                }
            }
            if !drives.contains(&true) {
                break;
            }
        }
        Ok(g)
    }).into_iter().collect::<Result<Vec<_>, _>>()?;
    for (f, parts) in froms.iter().zip(parts.chunks(pieces)) {
        let mut g = Got::default();
        for p in parts {
            g.times.extend(&p.times);
            g.falls.extend(&p.falls);
            g.kmh.extend(&p.kmh);
            g.touch.extend(&p.touch);
            g.early += p.early;
            for k in 0..4 { g.wide[k] += p.wide[k]; for j in 0..2 { g.rows[k][j] += p.rows[k][j]; } }
            for k in 0..2 { g.flat[k] += p.flat[k]; g.line[k] += p.line[k]; }
            (g.steps[0], g.steps[1]) = (g.steps[0] + p.steps[0], g.steps[1] + p.steps[1]);
        }
        g.times.sort_by(f64::total_cmp);
        g.falls.sort();
        g.kmh.sort_by(f32::total_cmp);
        g.touch.sort_by(f32::total_cmp);
        let of = |a: f64, b: f64| b / a.max(1.0);
        println!("OUT\t{}\t{}\t{}/{cars}\t{:.1}\tbefore {:.1}\tin {:.1}\toff the line {:.2}\tbutton of flat {:.2}\tof all {:.2}\tat 250 {:.2} 2000 {:.2} 7600 {:.2} 8750 {:.2}", a[2].rsplit('/').next().unwrap(), &all.id(f.track)[..8.min(all.id(f.track).len())], g.times.len(), g.times.get(g.times.len() / 2).unwrap_or(&f64::NAN), of(g.wide[0], g.wide[1]), of(g.wide[2], g.wide[3]), of(g.line[0], g.line[1]).sqrt(), of(g.flat[0], g.flat[1]), g.steps[1] as f64 / g.steps[0].max(1) as f64, of(g.rows[0][0], g.rows[0][1]), of(g.rows[1][0], g.rows[1][1]), of(g.rows[2][0], g.rows[2][1]), of(g.rows[3][0], g.rows[3][1]));
        println!("{{\"road\":\"{}\",\"cars\":{cars},\"times\":{:?},\"falls\":{:?},\"early\":{},\"kmh\":{:?},\"button\":{:.4},\"touch\":{:?}}}",
            all.id(f.track), g.times, g.falls, g.early, g.kmh, g.steps[1] as f64 / g.steps[0].max(1) as f64, g.touch);
    }
    Ok(())
}
