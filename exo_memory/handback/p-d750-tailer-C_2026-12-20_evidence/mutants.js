// D750 tailer mutants: apply each to main.rs, run tailer_fresh_tests, restore. Fails loud if a mutant does not apply.
const fs = require("fs");
const { spawnSync } = require("child_process");
const file = "C:/consonance-scratch/c-d750-tailer/consonance/src-tauri/src/main.rs";
const cargo = "C:/Users/nname/.cargo/bin/cargo.exe";
const orig = fs.readFileSync(file, "utf8");
const mutants = [
  ["M1 reaper ignores liveness", "if self.seen && self.misses > TAIL_REAP_MISSES && !live() {", "if self.seen && self.misses > TAIL_REAP_MISSES {"],
  ["M2 live = in the map only", "    in_map || restarting\n", "    in_map\n"],
  ["M3 live = restarting only", "    in_map || restarting\n", "    restarting\n"],
  ["M4 reaper never fires", "if self.seen && self.misses > TAIL_REAP_MISSES && !live() {", "if false && !live() {"],
];
const crlf = orig.includes("\r\n");
let applied = 0, caught = 0;
try {
  for (const [name, from0, to0] of mutants) {
    const from = crlf ? from0.replace(/\n/g, "\r\n") : from0;
    const to = crlf ? to0.replace(/\n/g, "\r\n") : to0;
    const n = orig.split(from).length - 1;
    if (n !== 1) { console.log(`${name}: NOT APPLIED (${n} matches)`); continue; }
    fs.writeFileSync(file, orig.replace(from, to));
    applied++;
    const r = spawnSync(cargo, ["test", "--bin", "consonance", "--", "tailer_fresh_tests"], { cwd: "C:/consonance-scratch/c-d750-tailer/consonance/src-tauri", encoding: "utf8", windowsHide: true });
    const out = (r.stdout || "") + (r.stderr || "");
    const result = (out.match(/test result: .*/) || ["no result line"])[0];
    const failed = out.split("\n").filter(l => /^test .* FAILED/.test(l)).map(l => l.replace(/^test tailer_fresh_tests::/, "").replace(/ \.\.\. FAILED.*/, ""));
    const red = r.status !== 0 && failed.length > 0;
    if (red) caught++;
    console.log(`${name}: ${red ? "CAUGHT" : "SURVIVED"} | ${result} | red: ${failed.join(", ") || "-"}`);
  }
} finally {
  fs.writeFileSync(file, orig);
}
console.log(`applied ${applied} / caught ${caught} / of ${mutants.length}`);
