#!/bin/sh
# run275a.sh (pane B, L275 Q4 read, C1): my acorn check on Q4 and on a control (Q1, which changes code), then O's proof re-run with mutants. Under heavy-run, BelowNormal.
R=<downloads>/t180-track-builder; W=<downloads>/t180-b-l275; Q=<scratch>
E=/c/Consonance/lighthouse/exo_memory/handback/p-l275-q4-comments-O_2026-12-02_evidence
node --expose-internals $Q/b_tok.js $R 98ff3b0 8db0817 $Q/tok_q4.json > $Q/tok_q4.log 2>&1; echo "tok q4 exit $?"
node --expose-internals $Q/b_tok.js $R 98ff3b0 8fea62c $Q/tok_ctrl_q1.json > $Q/tok_ctrl_q1.log 2>&1; echo "tok control q1 exit $?"
node $Q/b_ocheck.js $E/o_check.js $W 98ff3b0 $Q > $Q/b_ocheck.log 2>&1; echo "ocheck exit $?"
node --expose-internals $Q/b_grep.js $R 8db0817 $Q/grep_q4.json > $Q/grep_q4.log 2>&1; echo "grep q4 exit $?"
node --expose-internals $Q/b_grep.js $R 98ff3b0 $Q/grep_base.json > $Q/grep_base.log 2>&1; echo "grep base exit $?"
node --expose-internals $Q/b_quotes.js $R 98ff3b0 8db0817 $E/quotes_left.txt $Q/quotes_b.json > $Q/quotes_b.log 2>&1; echo "quotes exit $?"
