#!/usr/bin/env node
// SessionStart hook — the sky at wake.
//
// Thin wrapper over lib/ambient.js. Location resolves via ~/.consonance.json
// ambient_* fields (unset = Greenwich, the honest "no location set").
// Defensive throughout: no sky is better than a broken wake.
//
// PORTABILITY. This file used to live only on one machine and hardcode an
// absolute path to the repo, which meant the desktop could not reproduce the
// wake sky at all — the exact repo/disk drift the install script now exists to
// prevent. Resolution order below is first-hit-wins and needs no editing:
//
//   1. ./ambient.js            — next to this hook
//   2. ./lib/ambient.js        — in lib/ beside this hook (what install.ps1 sets up)
//   3. ../lib/ambient.js       — running straight from a repo checkout
//   4. AMBIENT_LIB env var     — an explicit override
//   5. ~/.consonance.json      → shell_lib, read through here.js, found in the same three places
//
// If none resolve, the hook emits {} and the session wakes without a sky.
'use strict';

const fs = require('fs');
const path = require('path');

const places = (name) => [[], ['lib'], ['..', 'lib']].map((at) => path.join(__dirname, ...at, name));
const firstThere = (files) => files.find((f) => f && fs.existsSync(f)) || null;

function resolveAmbient() {
  let named = null;
  try { named = require(firstThere(places('here.js'))).text('shell_lib'); } catch (_) { /* no shared file, no override */ }
  return firstThere([...places('ambient.js'), process.env.AMBIENT_LIB, named]);
}

// THE DREAM GATE. dev/dream/dream_cycle.ps1 sets CONSONANCE_DREAM=1 in the `claude -p`
// environment it spawns. The gap-dream is an ANTI-INSTRUCTION — no task, no question, no
// deliverable, no clock — and every hook that appends to a prompt quietly defeats that. This
// one would hand a dreaming instance the sky and the wall time. Found by the blind-pair review
// 2026-07-27: the dream's prompt was never the anti-instruction the runner writes, which also
// broke the byte-identical-prompt weld the dreamer-model comparison rests on.
if (process.env.CONSONANCE_DREAM) process.exit(0);

let context = '';
try {
  const lib = resolveAmbient();
  if (lib) {
    const ambient = require(lib);
    context = ambient.renderTextBlock(ambient.snapshot());
  }
} catch (_) { /* a broken sky must never block a wake */ }

process.stdout.write(JSON.stringify(
  context
    ? { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context } }
    : {}
));
