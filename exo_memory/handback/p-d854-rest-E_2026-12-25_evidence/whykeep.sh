#!/bin/bash
# the store without a limit: how large it is at the first picture and when all stands, and whether the second building of the hub's shaders is found in it (quick) or not
cd C:/consonance-scratch/e-d854-out; D=why-e-d812-whole/browser-1/Default/DawnWebGPUCache; rm -f why.size
( for i in $(seq 1 90); do echo "$(date +%s) $(du -sk $D 2>/dev/null | cut -f1)" >> why.size; sleep 2; done ) & W=$!
sed 's/--opening-until areas/--opening-until areas --opening-second no/' open2.sh > open3.sh
BROWSER="--gpu-disk-cache-size-kb=524288 --in-process-gpu" bash open3.sh why e-d812-whole; kill $W 2>/dev/null
