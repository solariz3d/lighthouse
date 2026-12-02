@echo off
cd /d "C:\Consonance\t180-wt-e-l275"
node --test --test-reporter=tap app/test/core-offset-hold.test.js app/test/core-width-hold.test.js test/core_extend.test.js app/test/drag-ghost.test.js > "<home>\AppData\Local\Temp\claude\8e9709f509cfea85\a2122153-a37e-41a6-a86f-534267ec0565\scratchpad\l275e\rows.tap" 2>&1
for %%H in (core_offset_hold core_width_hold core_ramp core_right_width core_smooth_ramps core_xsec core_cup core_bank_flow core_landing_xsec) do node --max-old-space-size=4096 --test --test-reporter=tap test/%%H_mutation.test.js > "<home>\AppData\Local\Temp\claude\8e9709f509cfea85\a2122153-a37e-41a6-a86f-534267ec0565\scratchpad\l275e\mut_%%H.tap" 2>&1
echo done > "<home>\AppData\Local\Temp\claude\8e9709f509cfea85\a2122153-a37e-41a6-a86f-534267ec0565\scratchpad\l275e\tests_e.done"
