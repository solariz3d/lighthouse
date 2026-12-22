#!/bin/sh
cd C:/consonance-scratch/a-d758-cut-ev
DRY=1 node mut758.js C:/consonance-scratch/a-d758-cut-mut dry2 | tail -1
node mut758.js C:/consonance-scratch/a-d758-cut-mut final2-run > final2-mut.txt 2>&1; echo "mutants rc $?"
sh full.sh
