#!/bin/bash
# G's road along its own true middle, twice, from its road file alone
cd C:/consonance-scratch/a-l421-out; ID=G_ID; export GROUND="Z:/consonance/a-d1005/older/roads/road|$ID"; M=C:/consonance-scratch/a-l420/driver/brain/page/middle.js
nice -n 15 node $M tools Z:/consonance/a-d1005/older/roads/road $ID - - - r1 && nice -n 15 node $M tools r1 $ID - - - r2 && nice -n 15 node $M tools r2 $ID - - - r3
