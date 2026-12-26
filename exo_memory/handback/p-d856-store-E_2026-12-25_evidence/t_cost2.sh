O=C:/consonance-scratch/e-d856-out; T="node $O/trial.cjs --exe $O/exe/new.exe"
for k in on off off on; do $T --name cost_$k --folder $O/run-$k --store $k --view hub --frames 12 --cost 8 --switches "--disable-frame-rate-limit --disable-gpu-vsync"; done
