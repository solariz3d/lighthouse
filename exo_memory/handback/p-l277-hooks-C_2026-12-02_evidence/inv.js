// inv.js <repo> <settings.json> <shellDir>: pane C, L277 item 4 inventory. READ ONLY: reads files and hashes them; runs no hook, writes nothing.
// Rows: every hook source in consonance/hooks/*.js (not *.test.js) and dev/shell/hooks/*, every leaf the installer names ($files From/To,
// $unmanaged Src, $register Rel with Event/Matcher/Excluded), every installed file in <shellDir> (top level and hooks/), every registered command
// in settings.json (with its 1-based line). Per leaf: repo source, installer role, installed copy (and whether its sha256 equals the repo's),
// registered event(s) and settings line(s).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [REPO, SETTINGS, SHELL] = process.argv.slice(2);
const sha = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 12); } catch { return null; } };
const leafOf = (p) => p.replace(/\\/g, '/').split('/').pop().toLowerCase();
const rows = new Map(); const row = (leaf) => { if (!rows.has(leaf)) rows.set(leaf, { leaf, src: [], files: null, unmanaged: false, reg: [], installed: [], settings: [] }); return rows.get(leaf); };
// repo sources
for (const d of ['consonance/hooks', 'dev/shell/hooks']) for (const f of fs.readdirSync(path.join(REPO, d))) if (/\.(js|py)$/.test(f) && !/\.test\.js$/.test(f)) row(f.toLowerCase()).src.push(`${d}/${f}`);
// installer
const ps = fs.readFileSync(path.join(REPO, 'dev/shell/install.ps1'), 'utf8').split('\n');
ps.forEach((l, i) => {
  if (/^\s*#/.test(l)) return;
  let m = l.match(/@\{\s*From\s*=\s*'([^']+)';\s*To\s*=\s*'([^']+)'/); if (m) { const r = row(leafOf(m[2])); r.files = { line: i + 1, from: m[1], to: m[2], lib: /Lib\s*=\s*\$true/.test(l), wiring: /Wiring/.test(l + (ps[i + 1] || '')), hold: /Hold\s*=/.test(l + (ps[i + 1] || '')) }; }
  m = l.match(/@\{\s*Src\s*=\s*'([^']+)'/); if (m) row(leafOf(m[1])).unmanaged = i + 1;
  m = l.match(/@\{\s*Event\s*=\s*'([^']+)';\s*Rel\s*=\s*'([^']+)'/); if (m) { const both = l + (ps[i + 1] || ''); const mm = both.match(/Matcher\s*=\s*'([^']+)'/); row(leafOf(m[2])).reg.push({ line: i + 1, event: m[1], rel: m[2], matcher: mm ? mm[1] : '', excluded: /Excluded\s*=/.test(both) }); }
});
// installed
for (const sub of ['', 'hooks']) { const d = path.join(SHELL, sub); if (!fs.existsSync(d)) continue; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isFile() && /\.(js|py)$/.test(f)) row(f.toLowerCase()).installed.push({ rel: (sub ? sub + '/' : '') + f, sha: sha(p) }); } }
// settings
const st = fs.readFileSync(SETTINGS, 'utf8'), lines = st.split('\n'), S = JSON.parse(st);
for (const [ev, groups] of Object.entries(S.hooks || {})) for (const g of groups) for (const h of g.hooks || []) {
  const cmd = h.command || '', m = cmd.match(/"([^"]+\.(?:js|py))"\s*$/) || cmd.match(/(\S+\.(?:js|py))\s*$/); if (!m) continue;
  const target = m[1], li = lines.findIndex((x) => x.includes(target.replace(/\\/g, '\\\\')) || x.includes(target));
  row(leafOf(target)).settings.push({ event: ev, matcher: g.matcher || '', target, line: li + 1 });
}
// repo sha for the installer's From
const out = [];
for (const r of [...rows.values()].sort((a, b) => a.leaf.localeCompare(b.leaf))) {
  const repoSha = r.files ? sha(path.join(REPO, r.files.from.replace(/\\/g, '/'))) : r.src[0] ? sha(path.join(REPO, r.src[0])) : null;
  const inst = r.installed.map((x) => `${x.rel}${x.sha === repoSha ? ' (=repo)' : repoSha ? ' (DIFFERS ' + x.sha + ' vs repo ' + repoSha + ')' : ''}`);
  const regActive = r.reg.filter((x) => !x.excluded), regExcl = r.reg.filter((x) => x.excluded);
  let status = [];
  if (regActive.length && !r.settings.length) status.push('INSTALLER REGISTERS, NOT REGISTERED ON L');
  if (regExcl.length && r.settings.length) status.push('EXCLUDED BUT REGISTERED ON L');
  if (r.settings.length && !r.reg.length) status.push('REGISTERED ON L, NO $register ROW' + (r.files && r.files.wiring ? ' (installer: Wiring note, not wired by default)' : ''));
  if (r.settings.length && !r.installed.length) status.push('REGISTERED, FILE NOT INSTALLED');
  if (r.installed.length && !r.settings.length && !(r.files && r.files.lib)) status.push('installed, not registered');
  if (r.src.length && !r.files && !r.unmanaged && !/worker|^blind/.test(r.leaf)) status.push('repo hook not in installer');
  out.push({ leaf: r.leaf, src: r.src.join(', '), installer: [r.files ? `$files:${r.files.line}${r.files.lib ? ' lib' : ''}${r.files.wiring ? ' wiring-note' : ''}${r.files.hold ? ' hold' : ''}` : '', r.unmanaged ? `$unmanaged:${r.unmanaged}` : '', ...r.reg.map((x) => `$register:${x.line} ${x.event}${x.matcher ? '[' + x.matcher + ']' : ''}${x.excluded ? ' EXCLUDED' : ''}`)].filter(Boolean).join('; '), installed: inst.join(', '), settings: r.settings.map((x) => `${x.event}${x.matcher ? '[' + x.matcher + ']' : ''} @settings.json:${x.line}`).join('; '), status: status.join(' | ') });
}
for (const o of out) console.log(JSON.stringify(o));
