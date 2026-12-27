#!/bin/bash
# tests.sh <out> [checkout]: the tests of the files the opening touched
cd C:/consonance-scratch/${2:-e-d812-whole}; node --test --test-reporter=tap --test-concurrency=2 app/test/home-drive-arrows.test.js app/test/home-world-connect.test.js app/test/home-world-light.test.js app/test/home-world-ringlight.test.js app/test/world-daylight.test.js app/test/world-noclip.test.js app/test/world-reflect.test.js app/test/world-turn.test.js app/test/world-walk.test.js app/test/world-show.test.js app/test/hub-sound-show.test.js app/test/world-cache.test.js app/test/kept-world.test.js app/test/home-intro.test.js > C:/consonance-scratch/e-d850-out/$1 2>&1; echo "exit $?"
grep -E "^# (tests|pass|fail|skipped)|^ *not ok" C:/consonance-scratch/e-d850-out/$1 | cut -c1-300
