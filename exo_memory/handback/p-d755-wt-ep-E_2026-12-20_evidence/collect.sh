#!/bin/bash
# E, D755 wt-ep: each e/p lighthouse worktree's state by the packet's own commands. Read only.
# columns: folder | branch | HEAD | tracked-changes | untracked-in-exo_memory | untracked-other | origin refs containing HEAD | cherry + | cherry -
grep -iE "^C:/consonance-scratch/[ep]" e-d755-wt-list.tsv | grep -v "/e-d755-wt	" | while IFS=$'\t' read wt head br; do
  br=${br#refs/heads/}
  tc=$(git -C "$wt" status --porcelain --untracked-files=no | wc -l)
  ue=$(git -C "$wt" status --porcelain --untracked-files=all -- exo_memory 2>/dev/null | grep -c '^??')
  ua=$(git -C "$wt" status --porcelain --untracked-files=normal 2>/dev/null | grep -c '^??')
  refs=$(git -C "$wt" branch -r --contains HEAD 2>/dev/null | sed 's/^ *//' | tr '\n' ',' | sed 's/,$//')
  cp=$(git -C "$wt" cherry origin/main HEAD 2>/dev/null | grep -c '^+'); cm=$(git -C "$wt" cherry origin/main HEAD 2>/dev/null | grep -c '^-')
  printf "%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n" "${wt#C:/consonance-scratch/}" "$br" "${head:0:9}" "$tc" "$ue" "$ua" "${refs:-none}" "$cp" "$cm"
done
