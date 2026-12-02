cd /c/Users/zackn/AppData/Local/Temp/claude/2b46c68187c81881/0845a868-38f2-4cc2-b45a-431e0c088fb1/scratchpad/l281
for c in 313b95a 33c54aa 2406936; do s=$(date +%s); node m281.js C:/Users/zackn/AppData/Local/Temp/c-l281-$c > m_$c.json 2> m_$c.err; echo "$c exit $? $(( $(date +%s) - s )) s" >> j281.log; done
