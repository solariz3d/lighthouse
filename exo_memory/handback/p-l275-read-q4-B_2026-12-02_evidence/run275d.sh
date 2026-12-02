#!/bin/sh
# run275d.sh (pane B, L275 Q4d re-read): f5a97b0..86764f2. acorn on the 7 files; O's proof (o_check.js, unmodified) on them in a detached tree at 86764f2;
# the two quote nets at 86764f2 (O's quotes_left phrases, and my wider net from the base). Under heavy-run, BelowNormal.
R=<downloads>/t180-track-builder; W=<downloads>/t180-b-l275; Q=<scratch>
E=/c/Consonance/lighthouse/exo_memory/handback/p-l275-q4-comments-O_2026-12-02_evidence
node --expose-internals $Q/b_tok.js $R f5a97b0 86764f2 $Q/tok_q4d.json > $Q/tok_q4d.log 2>&1; echo "tok q4d exit $?"
node --expose-internals $Q/b_tok.js $R 98ff3b0 86764f2 $Q/tok_q4all.json > $Q/tok_q4all.log 2>&1; echo "tok 98ff3b0..86764f2 exit $?"
node --experimental-vm-modules $E/o_check.js $W f5a97b0 --files $Q/q4d_files.txt > $Q/ocheck_q4d.log 2>&1; echo "o_check q4d exit $?"
node --expose-internals $Q/b_quotes.js $R 98ff3b0 86764f2 $E/quotes_left.txt $Q/quotes_q4d.json > $Q/quotes_q4d.log 2>&1; echo "quotes (O's list) exit $?"
node --expose-internals $Q/b_quotes2.js $R 98ff3b0 86764f2 $Q/quotes2_q4d.json > $Q/quotes2_q4d.log 2>&1; echo "quotes2 (wide) exit $?"
