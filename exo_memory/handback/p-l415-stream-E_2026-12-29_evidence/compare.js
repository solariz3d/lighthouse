// two folders of pictures held against each other, all at once: node compare.js <today's folder> <the other's> <sheet.jpg> name,name,...
// prints how alike each pair is (PSNR, dB; the same world twice gives 44 to 46) and lays the pairs under each other, today's on the left.
// A thin thing that is missing hardly moves the figure (the far walls: 46 dB): the sheet is for the eye.
const { execFile } = require('child_process'), fs = require('fs'), path = require('path');
const [a, b, sheet, names] = process.argv.slice(2), list = names.split(',').filter((n) => [a, b].every((d) => fs.existsSync(path.join(d, n + '.jpg')) || console.log(n, 'is not in', d)));
const ff = (args) => new Promise((yes, no) => execFile('ffmpeg', ['-hide_banner', ...args], { maxBuffer: 1e8 }, (e, out, err) => (e ? no(new Error(err.slice(-400))) : yes(err))));
(async () => {
  const said = await Promise.all(list.map(async (n) => { const t = await ff(['-i', path.join(a, n + '.jpg'), '-i', path.join(b, n + '.jpg'), '-lavfi', 'psnr', '-f', 'null', '-']); return `${n.padEnd(14)} ${/average:([0-9.inf]+)/.exec(t)[1].slice(0, 5)} dB`; }));
  console.log(said.join('\n'));
  const files = list.flatMap((n) => ['-i', path.join(a, n + '.jpg'), '-i', path.join(b, n + '.jpg')]), rows = list.map((_, i) => `[${2 * i}]scale=1000:-1[l${i}];[${2 * i + 1}]scale=1000:-1[r${i}];[l${i}][r${i}]hstack[p${i}]`);
  await ff(['-loglevel', 'error', '-y', ...files, '-filter_complex', rows.join(';') + (list.length > 1 ? ';' + list.map((_, i) => `[p${i}]`).join('') + `vstack=${list.length}` : ';[p0]null'), sheet]);
  console.log('the sheet:', sheet);
})().catch((e) => { console.error(e.message); process.exit(1); });
