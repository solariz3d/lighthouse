// beside a trace: when the board says the hub is closed for an install, or an install starts, stop the trace at once (installs come first)
const fs = require('fs'), { execFileSync } = require('child_process'), F = 'C:/Consonance/data/board.jsonl'; let off = fs.statSync(F).size;
const kill = () => { try { execFileSync('powershell.exe', ['-NoProfile', '-Command', "$p = @(Get-CimInstance Win32_Process | Where-Object { ($_.CommandLine -like '*trace.cjs*' -or $_.CommandLine -like '*t180st-*' -or $_.CommandLine -like '*e-l362-defer*') -and $_.Name -ne 'powershell.exe' -and $_.CommandLine -notlike '*abort.cjs*' }); foreach ($n in @('chrome.exe','node.exe','env.exe','bash.exe')) { $p | Where-Object { $_.Name -eq $n } | ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch {} } }"], { windowsHide: true }); } catch (e) {} };
const tick = () => { const sz = fs.statSync(F).size; if (sz > off) { const fd = fs.openSync(F, 'r'), b = Buffer.alloc(sz - off); fs.readSync(fd, b, 0, b.length, off); fs.closeSync(fd); off = sz;
  for (const l of b.toString('utf8').split('\n')) { let j; try { j = JSON.parse(l); } catch (e) { continue; } const t = String(j.text || ''); if (String(j.pane || '').startsWith('a2122153')) continue;
    // a seat's restated conversation summary (it opens with the artifact marker, and runs long) quotes old notices; it is not one (08:12Z, a false stop)
    if (/^\s*<artifact-content-authored-by-others/.test(t) || t.length > 1500) continue;
    if (/hub closed|hub is closed|install(ing)? (now|starts|starting)|release your (exclusive )?(timing )?hold/i.test(t) && !/waits for his next|as soon as (your|the) hub|once (your|the) hub|when (your|the) hub/i.test(t)) { /* a promise of a later install is not one starting (08:51Z, a false stop) */ console.log('ABORT: ' + t.slice(0, 200).replace(/\n/g, ' ')); kill(); process.exit(0); } } }
  setTimeout(tick, 3000); };
tick();
