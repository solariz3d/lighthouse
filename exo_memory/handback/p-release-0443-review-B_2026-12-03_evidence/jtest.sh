cd "C:/Users/zackn/AppData/Local/Temp/claude/2b46c68187c81881/0845a868-38f2-4cc2-b45a-431e0c088fb1/scratchpad/r0443c/t_ccd7791"
echo "== row 1 with PRINT_D437B"; PRINT_D437B=1 node --test --test-reporter=tap --test-name-pattern="row 1" app/test/export-isolated.test.js 2>&1 | grep -E "D437B PIN|^# (tests|pass|fail)|^not ok"
echo "== ailine_vertical + trackfiles"; node --test --test-reporter=tap test/ailine_vertical.test.js test/trackfiles.test.js 2>&1 | grep -E "^# (tests|pass|fail)|^not ok"
echo DONE
