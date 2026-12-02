@echo off
cd /d <home>\AppData\Local\Temp\claude\8e9709f509cfea85\a2122153-a37e-41a6-a86f-534267ec0565\scratchpad\l280e
echo == stages on the branch
node stages.js instrBr calls.json
node stages.js instrBr calls.json
echo == split: base then branch, 4 pairs
for %%i in (1 2 3 4) do (
  echo base & node split.js
  echo branch & node split-br.js
)
