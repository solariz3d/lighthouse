'use strict';
/* game.js: the game as a process: is anything open, start it, and close the one that was started here and no other. */
const { execFile, spawn } = require('child_process');
const path = require('path');
const { gamesIn, readProcesses } = require('../../../tools/heavy-run.js');
const EXE = 'acs.exe', NAMED = /^[a-z0-9-]+\.exe$/i, KEEPERS = [/^content manager/i, /^assettocorsa(\.exe)?$/i, /^t-?180[ -]?track[ -]?builder/i];   // they write the same settings, or are his work
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ask = (file, args) => new Promise((ok, no) => execFile(file, args, { windowsHide: true, encoding: 'utf8', timeout: 25000, maxBuffer: 1 << 24 }, (e, out) => (e ? no(e) : ok(out))));

/** the game's processes: [{ pid, parent, born, file }]. Fails loudly: an unread list is never "none" */
async function running(exe = EXE) {
  if (!NAMED.test(exe)) throw new Error('not a program\'s name: ' + exe);
  const text = await ask('powershell', ['-NoProfile', '-NonInteractive', '-Command', `$ErrorActionPreference='Stop'; '[' + ((Get-CimInstance Win32_Process -Filter "Name='${exe}'" | ForEach-Object { '{"pid":' + $_.ProcessId + ',"parent":' + $_.ParentProcessId + ',"born":' + ([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds() + ',"file":' + (ConvertTo-Json ([string]$_.ExecutablePath)) + '}' }) -join ',') + ']'`]);
  return JSON.parse(text);
}
/** the one started here, and what it started itself. A number used again by another program has another birth */
const ownOf = (rows, own) => (own ? rows.filter((r) => (r.pid === own.pid && r.born === own.born) || (r.parent === own.pid && r.born >= own.born)) : []);

/** why the game must not be opened now; [] is clear */
function whyNot(rows, { steam = true, exe = EXE } = {}) {
  if (!rows) return ['the list of programs could not be read']; const why = [], games = gamesIn(rows, [exe]);
  for (const g of games) why.push(`${g.name} is open (${g.pid})`); for (const r of rows) if (!games.some((g) => g.pid === r.pid) && KEEPERS.some((re) => re.test(r.name))) why.push(`${r.name} is open (${r.pid})`);
  if (rows.some((r) => /^logonui$/i.test(r.name))) why.push('the screen is locked, and the game ends at once on a locked screen');
  if (steam && !rows.some((r) => /^steam$/i.test(r.name))) why.push('Steam is not running, and the game needs it');
  return why;
}
async function start(folder, exe = EXE) {
  const child = spawn(path.join(folder, exe), [], { cwd: folder, detached: true, stdio: 'ignore' }); let gone = null; child.on('exit', (code) => { gone = { code }; });
  await new Promise((ok, no) => { child.once('spawn', ok); child.once('error', no); }); child.unref();
  let own = null; for (let k = 0; k < 5 && !own && !gone; k++) own = (await running(exe)).filter((r) => r.pid === child.pid).map(({ pid, born }) => ({ pid, born }))[0] || null;
  if (!own && !gone) { child.kill(); throw new Error('the game was started but could not be found again; it was closed'); }
  return { own, ended: () => gone };
}
/** asks it to close, then makes it. True when none of ours is left */
async function close(own, { exe = EXE, polite = 10000, hard = 10000, log = () => {} } = {}) {
  const wait = async (ms) => { for (const t = Date.now(); ;) { if (!ownOf(await running(exe), own).length) return true; if (Date.now() - t > ms) return false; await sleep(300); } };
  if (!ownOf(await running(exe), own).length) return true;
  for (const [flags, ms, said] of [[[], polite, 'asked the game to close'], [['/F'], hard, 'made the game close']]) { for (const r of ownOf(await running(exe), own)) { log(said + ' (' + r.pid + ')'); await ask('taskkill', ['/PID', String(r.pid), ...flags]).catch(() => {}); } if (await wait(ms)) return true; }
  return false;
}
module.exports = { EXE, NAMED, running, ownOf, whyNot, start, close, sleep, readProcesses };
