#!/bin/bash
# tests.sh <checkout> <outdir> <files...>: each file by itself, five at a time
cd $1; O=$2; shift 2; mkdir -p $O; one(){ f=$1; s=$(date +%s); timeout 520 node --max-old-space-size=3500 --test $f > $2/$(basename $f).txt 2>&1; echo "$(( $(date +%s)-s )) s $(basename $f) $(grep -aoE '(pass|fail) [0-9]+' $2/$(basename $f).txt | tr '\n' ' ')"; }; export -f one
printf '%s\n' "$@" | xargs -P 5 -I{} bash -c "one {} $O"
