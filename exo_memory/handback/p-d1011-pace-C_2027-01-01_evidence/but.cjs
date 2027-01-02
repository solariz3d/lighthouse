const fs=require('fs')
const ed=(f,rs)=>{let s=fs.readFileSync(f,'utf8');const cr=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');for(const[a,b]of rs){const n=s.split(a).length-1;if(n!==1)throw new Error(f+': '+n+' times: '+a.slice(0,80));s=s.split(a).join(b)}fs.writeFileSync(f,cr?s.replace(/\n/g,'\r\n'):s);console.log(f,cr?'crlf':'lf')}
ed('join/src/beside.rs',[
['    /// the override is not asked of him but read off the drive that lies nearest\n    button: bool,\n}',
`    /// the override is not asked of him but read off the drive that lies nearest
    button: bool,
    /// another who answers in his place on these stretches: road, from row, to row
    but: Option<(Arc<Teacher>, Vec<(usize, f32, f32)>)>,
}`],
['pedal: false, button: false })','pedal: false, button: false, but: None })'],
['    /// A press the teacher does not make would be pulled to nothing.\n    pub fn fits',
`    /// On these stretches (road, from row, to row) \`other\` is copied in his place. Both feel the whole drive, so the other knows how the car came there.
    pub fn but(mut self, other: Teacher, rows: Vec<(usize, f32, f32)>) -> Result<Teacher, String> {
        if rows.is_empty() || rows.iter().any(|(_, a, b)| !(a < b)) {
            return Err("another teacher wants stretches, each from a row to a later one".into());
        }
        self.but = Some((Arc::new(other), rows));
        Ok(self)
    }
    /// A press the teacher does not make would be pulled to nothing.
    pub fn fits`],
[`, PRESSES[k], self.name)),
            None => Ok(()),`,`, PRESSES[k], self.name)),
            None => self.but.as_ref().map_or(Ok(()), |(b, _)| b.fits(pupil)),`],
['        format!("{}, who counts {where_}{pedal}{button}{}{}", self.name, if left.is_empty() { "" } else { ", not copied: " }, left.join(", "))',
`        let but = self.but.as_ref().map_or(String::new(), |(b, r)| format!("; on {} stretches {} in his place", r.len(), b.told()));
        format!("{}, who counts {where_}{pedal}{button}{}{}{but}", self.name, if left.is_empty() { "" } else { ", not copied: " }, left.join(", "))`],
['    /// the decision it was last asked at\n    asked: Option<usize>,\n}','    /// the decision it was last asked at\n    asked: Option<usize>,\n    /// the one who answers in its place on some stretches, and room for his answers\n    but: Option<(Box<Beside>, Vec<Answer>)>,\n}'],
['        Beside { h: vec![','        let but = who.but.as_ref().map(|(b, _)| (Box::new(Beside::new(b.clone(), cars)), vec![Answer::default(); cars]));\n        Beside { but, h: vec!['],
['        self.h[car * m..(car + 1) * m].fill(0.0);\n','        self.h[car * m..(car + 1) * m].fill(0.0);\n        if let Some((b, _)) = &mut self.but {\n            b.clear(car);\n        }\n'],
[`                o.press[1] = f32::NAN;
            }
        }
`,`                o.press[1] = f32::NAN;
            }
        }
        if let (Some((b, his)), Some((_, rows))) = (&mut self.but, &self.who.but) {
            b.answer(decision, pages, truth, his);
            for ((o, his), t) in out.iter_mut().zip(his.iter()).zip(truth) {
                if rows.iter().any(|(road, from, to)| *road == t.track as usize && (*from..*to).contains(&t.row)) {
                    *o = *his;
                }
            }
        }
`]])
ed('lesson/src/bin/practise.rs',[
['"button", "deep"','"button", "but", "but_rows", "deep"'],
['//! --blind: so many decisions',`//! --but <another version> --but_rows <road>:<from>-<to>,..: on these stretches that one is copied in the teacher's place, and counts there by the same --ways. For a driver that is good but for a place or two,
//! where an older one is safe: begin the stretch well before the fall, for the car must come to it as the other would.
//! --blind: so many decisions`],
['                Some(b) => return Err(format!("--button {b}: ways is wanted")),\n            }\n',
`                Some(b) => return Err(format!("--button {b}: ways is wanted")),
            }
            match (said("but"), said("but_rows")) {
                (None, None) => {}
                (Some(v), Some(r)) => {
                    let mut rows = Vec::new();
                    for s in r.split(',') {
                        let wrong = || format!("--but_rows {s}: <road>:<from row>-<to row> is wanted");
                        let (road, at) = s.rsplit_once(':').ok_or_else(wrong)?;
                        let (x, y) = at.split_once('-').ok_or_else(wrong)?;
                        rows.push((all.track(road)?, x.parse::<f32>().map_err(|_| wrong())?, y.parse::<f32>().map_err(|_| wrong())?));
                    }
                    if rows.iter().any(|(t, ..)| Some(*t) == kept) {
                        return Err("--but_rows: one on the road that is kept out".into());
                    }
                    let other = join::beside::Teacher::read(&v, &all.page, grip, both_ways, &ways, num("near", join::beside::NEAR)?)?;
                    t = t.but(other, rows)?;
                }
                _ => return Err("--but and --but_rows go together".into()),
            }
`],
['["near", "leave", "pedal", "button"]','["near", "leave", "pedal", "button", "but", "but_rows"]']])
