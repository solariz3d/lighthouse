#!/bin/bash
# returns once no timing session holds the machine (looks every 5 s, up to 9 minutes)
for i in $(seq 1 108); do node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status 2>/dev/null | grep -q 'EXCLUSIVE HOLD: none' && exit 0; sleep 5; done
echo "a timing session still holds the machine after 9 minutes: run this again, start nothing"; exit 1
