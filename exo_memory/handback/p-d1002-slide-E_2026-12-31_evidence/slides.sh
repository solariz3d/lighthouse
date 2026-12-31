#!/bin/bash
# slides.sh [roads.txt] [--lag s ..]: the table over the nine drives, 6 s. More drives: add their .tsv to nine.txt
cd C:/consonance-scratch/e-l420-out; R=roads.txt; case "$1" in *.txt) R=$1; shift;; esac
Z:/consonance/e-d1002/target/release/slides.exe $R 0 "$@" $(cat Z:/consonance/e-d1002/nine.txt)
