// readtwin.js <reader t180_profile.lua> <csv>...: each CSV parsed by the car's own profile reader (P.parse) under LuaJIT through the
// clone's luarun.ps1: the row count and closed, or the reader's refusal. Read only; prints no coordinate.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const RUNNER = 'C:/consonance-scratch/e-n23/repo/harness/tools/luarun.ps1';
const [reader, ...csvs] = process.argv.slice(2);
const src = fs.readFileSync(reader, 'utf8').replace(/\r\n/g, '\n').replace(/\nreturn P\s*$/, '\n');
for (const c of csvs) {
  const csv = path.resolve(c), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e-n23-')), f = path.join(dir, 'run.lua');
  fs.writeFileSync(f, src + `\nlocal fh = io.open([[${csv}]], 'rb'); local text = fh:read('*a'); fh:close()\nlocal p, err = P.parse(text)\nif not p then return 'REFUSED ' .. tostring(err) end\nreturn 'READ n=' .. p.n .. ' closed=' .. tostring(p.closed)`);
  const got = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', RUNNER, '-File', f], { encoding: 'utf8', windowsHide: true }).trim();
  console.log(`${path.basename(csv)}: ${got}`);
}
