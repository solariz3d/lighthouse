fn old_rule(text: &str) -> bool {
    let t = text.replace('\\', "/").to_lowercase();
    t.contains("consonance/private") || t.contains("private/third_place")
}
fn new_rule(text: &str) -> bool {
    let t = text.to_lowercase().replace("%5c", "/").replace("%2f", "/").replace('\\', "/");
    let segs: Vec<&str> = t.split('/').map(|s| if s == ".." { s } else { s.trim_end_matches(&['.', ' '][..]) }).filter(|s| !s.is_empty()).collect();
    let mut resolved: Vec<&str> = Vec::new();
    for s in &segs {
        if *s == ".." { resolved.pop(); } else { resolved.push(s); }
    }
    [segs.join("/"), resolved.join("/")].iter().any(|t| t.contains("consonance/private") || t.contains("private/third_place"))
}


fn walk(d:&std::path::Path,out:&mut Vec<std::path::PathBuf>){ if let Ok(rd)=std::fs::read_dir(d){ for e in rd.flatten(){ let p=e.path(); let n=p.file_name().unwrap().to_string_lossy().to_string(); if p.is_dir(){ if n!=".git" && n!="target" && n!="node_modules" { walk(&p,out);} } else if [".md",".json",".jsonl",".txt",".log"].iter().any(|x| n.ends_with(x)) { out.push(p);} } } }
fn main(){ let mut files=Vec::new(); for a in std::env::args().skip(1){ let p=std::path::PathBuf::from(&a); if p.is_dir(){walk(&p,&mut files);} else {files.push(p);} }
 let (mut f,mut lines,mut of,mut nf,mut ol,mut nl)=(0,0,0,0,0,0);
 for p in &files { let Ok(b)=std::fs::read(p) else {continue}; let t=String::from_utf8_lossy(&b); f+=1;
  let (o,n)=(old_rule(&t),new_rule(&t)); if o {of+=1;} if n {nf+=1;} if n&&!o { println!("FILE-DIFF {}", p.display()); } if o&&!n { println!("FILE-LOST {}", p.display()); }
  for (k,l) in t.lines().enumerate(){ lines+=1; let (o,n)=(old_rule(l),new_rule(l)); if o {ol+=1;} if n {nl+=1;} if n&&!o { println!("LINE-DIFF {}:{} {:?}", p.display(), k+1, l.chars().take(200).collect::<String>()); } if o&&!n { println!("LINE-LOST {}:{}", p.display(), k+1); } } }
 println!("files {f} old {of} new {nf} | lines {lines} old {ol} new {nl}"); }
