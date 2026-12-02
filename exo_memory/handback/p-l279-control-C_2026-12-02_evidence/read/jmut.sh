#!/bin/bash
cd "$(dirname "$0")"
node mut.js /c/Users/zackn/AppData/Local/Temp/c-l279r-mut > mut.txt 2> mut.err
echo done
