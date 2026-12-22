// mut4.js <main.rs>: a live check of the lock watch. The limit drops to 2 s and one test holds the lock, with a child, for good.
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const a = 'const DIRS_HOLD_LIMIT_SECS: u64 = 300;';
if (s.split(a).length !== 2) throw new Error('limit line not found exactly once');
s = s.replace(a, 'const DIRS_HOLD_LIMIT_SECS: u64 = 2;');
s += `
#[cfg(test)]
mod zz_watch_live {
    use super::*;
    #[test]
    fn zz_a_holder_that_waits_for_good() {
        let _g = dirs_serial();
        let _child = Command::new("cmd").args(["/C", "ping -n 120 127.0.0.1 >nul"]).creation_flags(NO_WINDOW).spawn().expect("a child");
        std::thread::sleep(Duration::from_secs(120));
    }
}
`;
fs.writeFileSync(f, s);
console.log('live watch check applied');
