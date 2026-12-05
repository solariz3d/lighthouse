// native-inbox.js - a seat's inbox socket and token, written where the app can read them for the native branch of its one write.
//
// A SessionStart hook. Claude Code exports the session's inbox socket and a per-session token to hooks as CLAUDE_CODE_MESSAGING_SOCKET and
// CLAUDE_CODE_MESSAGING_TOKEN; on native Windows the token is the only way it accepts a post from its own parent. The app spawns every seat with
// CONSONANCE_PANE and CONSONANCE_READY_DIR (the ready stamp's address), and this hook writes `<ready dir>/<pane>.inbox.json` = { socket, token }
// beside that stamp. The app reads it only for the one seat `native_delivery` in ~/.consonance.json names (src-tauri/src/native_send.rs); every other
// seat is pasted as before.
//
// WHAT IT DOES NOT DO: print anything (a SessionStart hook's stdout becomes the session's context, and the token is a credential); write for a session
// the app did not spawn (no CONSONANCE_PANE: nothing at all); keep a file whose token is gone (a session with no socket or token removes the old file,
// so the app falls back to paste rather than post to a dead pipe with a dead token). It fails OPEN: whatever goes wrong, it exits 0 and the seat is
// pasted, with the app's row saying why.
//
// Each SessionStart (startup, resume, clear, compact) rewrites the file, so it always holds the live session's token. The write is a temp file and a
// rename, so the app never reads half a file.
'use strict';
const fs = require('fs');
const path = require('path');

function inboxFile(env) {
  const pane = String(env.CONSONANCE_PANE || '').trim();
  const dir = String(env.CONSONANCE_READY_DIR || '').trim();
  if (!pane || !dir || /[\\/:*?"<>|]|\.\./.test(pane)) return null;
  return path.join(dir, `${pane}.inbox.json`);
}

function run(env = process.env) {
  const file = inboxFile(env);
  if (!file) return 'skipped';
  const socket = String(env.CLAUDE_CODE_MESSAGING_SOCKET || '').trim();
  const token = String(env.CLAUDE_CODE_MESSAGING_TOKEN || '').trim();
  if (!socket || !token) {
    try { fs.unlinkSync(file); } catch (_) { /* none there */ }
    return 'removed';
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ socket, token }), { mode: 0o600 });
  fs.renameSync(tmp, file);
  return 'written';
}

if (require.main === module) {
  try { run(); } catch (_) { /* fail open: the seat is pasted */ }
  process.exit(0);
}

module.exports = { run, inboxFile };
