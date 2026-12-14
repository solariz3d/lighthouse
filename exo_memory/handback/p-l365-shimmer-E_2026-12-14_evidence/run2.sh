#!/bin/bash
# usage: run2.sh <tag> <app_root>   the reference glide (2x CSS, box 2x2 down) then the scored clip, for one tree
cd C:/consonance-scratch/e-l365-bench
T=$1; A=$2
rm -rf out/$T out/${T}_ref
APP_ROOT=$A OUT=C:/consonance-scratch/e-l365-bench/out/${T}_ref MODE=clip REF=1 node shim.cjs
APP_ROOT=$A OUT=C:/consonance-scratch/e-l365-bench/out/$T MODE=clip REFDIR=C:/consonance-scratch/e-l365-bench/out/${T}_ref node shim.cjs
