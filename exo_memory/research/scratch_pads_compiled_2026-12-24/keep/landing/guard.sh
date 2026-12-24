#!/bin/sh
# Stops (exit 1) while an exclusive hold stands: heavy-run.js --status exits non-zero then. Use as: sh guard.sh && <step>
s=$(node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --status)
rc=$?
if [ "$rc" -ne 0 ]; then echo "guard: stop (status rc $rc)"; printf '%s\n' "$s" | grep -E 'EXCLUSIVE|GATE'; exit 1; fi
if ! printf '%s\n' "$s" | grep -q 'EXCLUSIVE HOLD: none'; then echo "guard: stop, the hold line is not 'none'"; printf '%s\n' "$s"; exit 1; fi
exit 0
