// hook2.cjs: after hook.cjs: KINDS="name:word,word;name:..": the lays are driven once per kind in one process; every line then begins with K<tab>name before it
const fs=require('fs'),f='fast/tools/wall/src/main.rs';let s=fs.readFileSync(f,'utf8');const ed=(a,b)=>{if(s.split(a).length!==2)throw Error('not once '+a.slice(0,70)+' '+(s.split(a).length-1));s=s.replace(a,()=>b)};
ed('for row in &a[7..] { let row: f64','let kinds: Vec<(String, String)> = std::env::var("KINDS").map_or(vec![("-".into(), std::env::var("FEED").unwrap_or_default())], |k| k.split(\';\').map(|x| { let (a, b) = x.split_once(\':\').unwrap(); (a.to_string(), b.to_string()) }).collect()); for (kind, words) in &kinds { println!("KIND\\t{kind}"); for row in &a[7..] { let row: f64');
ed('let q = std::env::var("FEED").unwrap_or_default(); let q: Vec<String>','let q = words.clone(); let q: Vec<String>');
ed('md(&noses), md(&ds)); } println!("{line}"); return; }','md(&noses), md(&ds)); } } println!("{line}"); return; }');
fs.writeFileSync(f,s);console.log('kinds in');
