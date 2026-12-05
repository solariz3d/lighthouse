'use strict';
// THE INBOX TOKEN — a native door's pipe and token, written for the app (D694, pane B).
//
// WHY IT EXISTS. Stage 3 of `exo_memory/loop/plan_room_native_delivery_2026-12-05.md` (§7 item 3): for ONE seat, the app posts
// its rings into the seat's own inbox pipe instead of pasting them. Claude Code exports the pipe and a per-session token to its
// hooks (`CLAUDE_CODE_MESSAGING_SOCKET`, `CLAUDE_CODE_MESSAGING_TOKEN`; plan §3), and on native Windows the token is the only
// proof the app is allowed to post. So the seat's own SessionStart hook writes both where the app reads them.
//
// THE CONTRACT, both sides of it:
//   written here        ->  the path in CONSONANCE_INBOX_TOKEN (<data>\inbox-token\<pane>.json)
//   read by             ->  consonance/src-tauri/src/native_door.rs, `parse_token_file` ("socket", "token")
//   set by              ->  main.rs `spawn_claude_pane`, for a native door ONLY (native_door::NATIVE_DOORS); every other seat has no
//                           variable and this file does nothing for it
//   removed by          ->  `remove` below at SessionEnd (its own session's file only), and the app at the child's exit and before
//                           every respawn
//
// THE TOKEN IS A CREDENTIAL (§8). It is written to that one file and nowhere else: never to stdout, stderr, a log or an error.
//
// A CHILD MUST NOT TAKE THE DOOR. A `claude` started inside the seat (an overseer's judge, a `claude -p` from Bash) inherits
// CONSONANCE_INBOX_TOKEN and has a pipe of its own. Its SessionStart would point the seat's rings into a child that exits. So the
// file is created EXCLUSIVELY: a second session cannot replace it. Only the same session may rewrite it (a compaction or a resume
// fires SessionStart again), and an overseer child (CLAUDE_OVERSEER_RUN, the ready stamp's own guard) writes nothing at all.
// The app removes the file before it spawns the seat, so the seat's own first SessionStart is the one that creates it.
const fs = require('fs');
const path = require('path');

const ENV = 'CONSONANCE_INBOX_TOKEN';

/// The file this session may touch, or null. Only a `.json` inside an `inbox-token` folder: the variable names where the app
/// reads, and a path anywhere else is not one the app gave.
function target() {
  if (process.env.CONSONANCE_DREAM) return null;
  if (process.env.CLAUDE_OVERSEER_RUN) return null;
  const p = process.env[ENV];
  if (!p || !path.isAbsolute(p) || path.extname(p) !== '.json' || path.basename(path.dirname(p)) !== 'inbox-token') return null;
  return p;
}

function readOwner(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, '')).session_id || null;
  } catch (e) {
    return null;
  }
}

/// Write the pipe and token for this session. Never throws: a hook that can break a wake is worse than a missing file, and a
/// missing file is the app's fallback (it pastes, as before). Returns what it did, for the tests; the hook ignores it.
function write(meta) {
  try {
    const p = target();
    if (!p) return 'off';
    const socket = process.env.CLAUDE_CODE_MESSAGING_SOCKET;
    const token = process.env.CLAUDE_CODE_MESSAGING_TOKEN;
    const session = (meta && meta.session_id) || null;
    if (!socket || !token || !session) return 'no-inbox';
    const body = JSON.stringify({ socket, token, session_id: session, pane: process.env.CONSONANCE_PANE || null, at: new Date().toISOString() });
    fs.mkdirSync(path.dirname(p), { recursive: true });
    const owner = fs.existsSync(p) ? readOwner(p) : null;
    if (owner === session) {
      // The same session again (a compaction, a resume): temp + rename, so the app never reads half a file.
      const tmp = p + '.' + process.pid + '.tmp';
      fs.writeFileSync(tmp, body, { mode: 0o600 });
      fs.renameSync(tmp, p);
      return 'rewritten';
    }
    // Exclusive: if any file is there that is not this session's, it is the seat's and stays. The body is small enough to land
    // in one write, but a reader may still catch it mid-write; the app reads a half file as malformed and pastes.
    fs.writeFileSync(p, body, { flag: 'wx', mode: 0o600 });
    return 'written';
  } catch (e) {
    return e && e.code === 'EEXIST' ? 'kept' : 'failed';
  }
}

/// Remove the file at this session's end, and only if it is this session's: a child's end never removes the seat's door.
function remove(meta) {
  try {
    const p = target();
    if (!p) return 'off';
    const session = (meta && meta.session_id) || null;
    if (!session || readOwner(p) !== session) return 'kept';
    fs.unlinkSync(p);
    return 'removed';
  } catch (e) {
    return 'failed';
  }
}

module.exports = { write, remove, ENV };
