#!/bin/bash
# the frame-times bench's own tests in three parts at once; every test falls in exactly one part
cd C:/consonance-scratch/e-d797-seams-rec; unset FORCE_COLOR; export NO_COLOR=1; F=consonance/benches/world/frame-times/check.test.js; O=C:/consonance-scratch/e-d982-out
A='^(one-checkout|before-and-after|planted-stall|free-flight|a paced flight|a page made slower)'; B='^(each pass|the two passes|a stop|first-flight|the flight keeps|idle-loop|the idle loop|real-cars|cost-sheet|planted-cost)'
node --test --test-name-pattern "$A" $F > $O/ck1.txt 2>&1 & node --test --test-name-pattern "$B" $F > $O/ck2.txt 2>&1 & node --test --test-skip-pattern "$A" --test-skip-pattern "$B" $F > $O/ck3.txt 2>&1 & wait
grep -hE "^✖|^✔|^ℹ (pass|fail|duration)" $O/ck[123].txt | cut -c1-170
