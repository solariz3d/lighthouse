// b_redact.js (pane B): copy files into an evidence folder with machine paths replaced: the scratch folder -> <scratch>, the downloads folder -> <downloads>,
// the home folder -> <home>, in every spelling (/c/Users/..., C:/Users/..., C:\Users\..., and C:\\Users\\... as JSON writes it).  node b_redact.js <outdir> <file...>
'use strict';
const fs = require('fs'), path = require('path');
const [outdir, ...files] = process.argv.slice(2);
const B = String.fromCharCode(92), home = ['<home parts>'];
const forms = (parts) => [
  '/c/' + parts.join('/'), 'C:/' + parts.join('/'), 'C:' + B + parts.join(B), 'C:' + B + B + parts.join(B + B), 'c:' + B + parts.join(B),
];
const scratch = [...home, '<the scratch folder parts>'];   // the machine's own folder, left out here
const rules = [[forms(scratch), '<scratch>'], [forms([...home, 'Downloads']), '<downloads>'], [forms(home), '<home>']];
fs.mkdirSync(outdir, { recursive: true });
for (const f of files) {
  let t = fs.readFileSync(f, 'utf8');
  for (const [fs_, to] of rules) for (const from of fs_) t = t.split(from).join(to);
  fs.writeFileSync(path.join(outdir, path.basename(f)), t);
}
console.log('copied', files.length);
