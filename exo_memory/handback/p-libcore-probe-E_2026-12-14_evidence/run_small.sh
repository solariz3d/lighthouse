#!/bin/bash
# L367 step 3, the small arm: a fresh claude -p whose only room intake is core.md (as this folder's CLAUDE.md), reading the repo by path
cd C:/consonance-scratch/e-libcore/small
Q="$(cat C:/Consonance/sealed/probe_lib_core_2026-12-14/questions.md)"
claude -p "$Q" --model opus --setting-sources project,local --strict-mcp-config \
  --add-dir C:/Consonance/lighthouse \
  --allowedTools "Read" "Grep" "Glob" \
  --disallowedTools "Bash" "PowerShell" "Write" "Edit" "NotebookEdit" "WebFetch" "WebSearch" "Agent" "Skill" "Workflow" \
  --settings '{"permissions":{"deny":["Read(C:/Consonance/sealed/**)","Read(//c/Consonance/sealed/**)","Grep(C:/Consonance/sealed/**)","Glob(C:/Consonance/sealed/**)"]}}' \
  --output-format stream-json --verbose --no-session-persistence > C:/consonance-scratch/e-libcore/small.jsonl 2> C:/consonance-scratch/e-libcore/small.err
echo "rc $? $(date -u +%H:%M:%SZ)"
