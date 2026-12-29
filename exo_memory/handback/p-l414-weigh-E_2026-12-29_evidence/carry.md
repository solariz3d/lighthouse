# E's carry (L414 weigh handed on, 2026-12-29)
- **The map on the card: about 12 GB with the game** (11.8 at least, by parts on L; D 12.7 reckoned). Game alone 1.04. What is only hit: nothing on the card, 4 GB of ordinary memory.
- **3.0 GB stand in no file:** `shapes.lua` welds 8,755 meshes while loading. Weigh with `kn5-weight --needs 0,300`; it counts them.
- **A place on the roads needs 1.45 GB at most** of 8.2 drawn, 300 m to spare. Cure: keep only the near part; first the script's squares, then the files' pieces (the patch's streaming, block in `tools/world-ac.cjs`:210). Reckoned after: 4.2 GB.
- **First trial, not done:** does the game give memory back when a script lets a mesh go? Everything hangs on it.
- **"Claimed" holds the card's memory a second time.** Read the game's own share, never the whole card.
- **L cannot open the whole map** (tiny track 6.5 GB of its free memory, then the parts). The places half runs whole, 8 GB free: trials go there. The whole is D's.
- **Bench:** `in-assetto --least-free 2`; one opening a list, each waiting for room (`_evidence/inside2.sh`). `--documents` with the OneDrive path on L.
- **Parts are hard links to his map:** never write into their files; take the folders away after.
- Not run by me: the eight new tests of the two benches.
