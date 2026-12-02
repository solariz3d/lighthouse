@echo off
cd /d <home>\AppData\Local\Temp\claude\8e9709f509cfea85\a2122153-a37e-41a6-a86f-534267ec0565\scratchpad\l280e
echo == bpeq: branch against step C
node bpeq.js C:\Consonance\t180-wt-e-l280 protoC ..\l275e\cp2 calls.json
echo == replay: branch, then C
node replay.js C:/Consonance/t180-wt-e-l280 calls.json 5
node replay.js protoC calls.json 5
echo == stages on C
node stages.js instrC calls.json
echo == split: branch then C, 4 pairs
for %%i in (1 2 3 4) do (
  echo branch & node split-br.js
  echo stepC & node split-C.js
)
