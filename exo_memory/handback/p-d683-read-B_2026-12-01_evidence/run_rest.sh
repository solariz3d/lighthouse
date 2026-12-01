#!/bin/sh
# run_rest.sh (pane B, D683 read): the page pass (items 2 and 4) then the checker compare (item 1), one after the other under one heavy-run lock (each alone gave up
# after heavy-run's 30-minute wait behind the item-1 export run).
sh C:/consonance-scratch/b-d683/run_page.sh
sh C:/consonance-scratch/b-d683/run_val.sh
