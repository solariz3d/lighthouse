#!/bin/sh
cd C:/consonance-scratch/a-d758-cut-ev
node mut758.js C:/consonance-scratch/a-d758-cut-mut final3-run C0 S1 S5 L5 L7 > final3-mut.txt 2>&1; echo "mutants rc $?"
sh full.sh
