'use strict';
/* guard.js <visit folder>: stands beside a visit. If the visit is stopped before it has put everything back (its window closed, its process ended), this closes the
 * game that visit opened and puts everything back. It ends by itself when the visit says it is done. */
const path = require('path'), fs = require('fs');
const { finish, readState, note } = require('./visit.js');
const { sleep } = require('./game.js');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
(async () => {
  const dir = path.resolve(process.argv[2]);
  for (;;) { const s = readState(dir); if (!s || s.phase === 'done') return; if (!alive(s.visitor)) break; await sleep(1000); }
  note(dir, 'the visit was stopped; the guard closes the game it opened and puts everything back');
  const end = await finish(dir); note(dir, end.ok ? 'the guard has put everything back' : 'the guard could NOT put everything back: ' + end.why.join('; '));
})().catch((e) => { fs.appendFileSync(path.join(process.argv[2], 'visit.log'), 'guard: ' + e.stack + '\n'); process.exitCode = 1; });
