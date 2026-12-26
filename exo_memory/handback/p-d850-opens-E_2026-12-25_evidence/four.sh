#!/bin/bash
# four.sh: inside the hold: the tip's second opening, then the first opening (empty browser folder) of base and tip
O=C:/consonance-scratch/e-d850-out; bash $O/pair.sh open2 e-d812-whole; sed 's/--trace-opening second/--trace-opening first/' $O/pair.sh > $O/pair_first.sh; bash $O/pair_first.sh first2 e-d809-time e-d812-whole
