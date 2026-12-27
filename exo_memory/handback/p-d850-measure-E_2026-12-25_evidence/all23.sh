#!/bin/bash
cd C:/consonance-scratch/e-d850-out; for r in sheet samples4a samples1 samples4b solar; do bash run23.sh $r || exit 1; done
