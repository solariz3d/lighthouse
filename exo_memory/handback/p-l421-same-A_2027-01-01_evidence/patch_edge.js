// patch_edge.js: SCRATCH ONLY. the practice car's outer corner past the road's true end loses push. EDGE=0 switches it off
const fs=require('fs');const P=(F,L)=>{let s=fs.readFileSync(F,'utf8');for(const[a,b]of L){if(s.split(a).length!==2)throw Error(F+' not once: '+a.slice(0,80));s=s.replace(a,()=>b)}fs.writeFileSync(F,s)};const D='tree/driver/brain/place/src/';
P(D+'road.rs',[['pub struct Road { pub blows: Vec<Blow>,','pub struct Road { pub ends: Vec<(f32, f32)>, pub blows: Vec<Blow>,'],['let r = Road { blows: vec![],','let r = Road { ends: vec![], blows: vec![],'],
['let p = format!("{folder}/t180_one_{id}_blows.txt"); match','if std::env::var("EDGE").map_or(true, |x| x != "0") { let p = format!("{folder}/t180_one_{id}_ends.txt"); let t = std::fs::read_to_string(&p).map_err(|e| format!("{p}: {e}"))?; let (_, rows) = parse(&t, "ends 1")?; r.ends = rows.iter().map(|x| numbers(x).map(|v| (v[0], v[1]))).collect::<Result<_, _>>()?; if r.ends.len() != r.m { return Err("ends of another road".into()); } }\n        let p = format!("{folder}/t180_one_{id}_blows.txt"); match'],
['    /// d of the road\'s true middle\n','    /// where the road truly ends, (right, left) in d; None where the file is not told\n    #[inline] pub fn end(&self, r: Row) -> Option<(f32, f32)> { if self.ends.is_empty() { return None; } let (k, j, w) = self.between(r); let (a, b) = (self.ends[k], self.ends[j]); Some((a.0 * (1.0 - w) + b.0 * w, a.1 * (1.0 - w) + b.1 * w)) }\n    /// d of the road\'s true middle\n']]);
P(D+'lib.rs',[['self.turn = (self.across + g.side) / v;\n','if let Some((a, b)) = road.end(self.row) { self.across *= corner(self.nose, self.d, self.across, a, b); } self.turn = (self.across + g.side) / v;\n'],
['/// The state of one car.\n',`/// m from the car's middle to a wheel, along and aside; what is left of its push by how far its outer corner is past the road's end, m, as the game's falls showed it
const WHEEL: (f32, f32) = (1.715, 0.9);
const PAST: [(f32, f32); 5] = [(0.0, 1.0), (0.15, 0.81), (0.45, 0.68), (0.8, 0.55), (1.5, 0.41)];
fn corner(nose: f32, d: f32, across: f32, right: f32, left: f32) -> f32 {
    let far = WHEEL.0 * nose.sin().abs() + WHEEL.1 * nose.cos().abs(); let past = if across > 0.0 { right - (d - far) } else { d + far - left }; if past <= 0.0 { return 1.0; }
    for w in PAST.windows(2) { if past < w[1].0 { return w[0].1 + (w[1].1 - w[0].1) * (past - w[0].0) / (w[1].0 - w[0].0); } } PAST[4].1
}
/// The state of one car.
`]]);
