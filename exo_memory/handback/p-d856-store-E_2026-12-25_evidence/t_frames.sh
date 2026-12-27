O=C:/consonance-scratch/e-d856-out; T="node $O/trial.cjs --exe $O/exe/new.exe"
for k in on off off on; do $T --name frames_$k --folder $O/run-$k --store $k --frames 15 --cost 10; done
