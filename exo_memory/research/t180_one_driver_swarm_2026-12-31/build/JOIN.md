# JOIN: the driver leaves the grid by itself and drives thrown at 300 to 520 km/h, but has not driven a whole lap: the best was 3.6 km on Sakura; on Thunderhead it falls near row 2000, 25 s in, twice

**Committed, not pushed:** 3f5457e on `one-driver` (all of `driver/one/`). The builder's CHANGELOG is not touched: outside my folder, so owed at the landing.
**Take these files:** `JOIN/after4/car.json` (the same as `car.json` in the tree) and `JOIN/after4/<track id>/` for all three tracks: car, road, table. Not driven in the game yet, only outside it.
**Everything older is out:** road files of eight numbers are refused by the readers now (ten since 03:58). The table and seam trials made beside me tonight used the older sums.

## Changed in the others' parts
- **WAY** `t180_way.lua`: a price on the nose, from 0.35 rad on 3 s a rad (`FAR, DEAR`; WITNESS's proposal, chosen in trials). A price on wheels with little on them (`LIFT 6, LIGHT 15`). The press is no longer cut off at 0.
- **TABLE** `togo.js`: the same price (`lift`, `bare`), the press not cut off. **CAR** `car.js`, `car.lua`: under a press of 0 the hold goes down to nothing. **HANDS** `t180_stick.lua`: the press not cut off. **WITNESS** `try.lua`: the same.
- **ROAD's** two numbers (twist, bowl) are in the shapes, the readers, the car's step, the table and the driver.
- The two prices (6 s, 15 m/s2) are my choice, tried in one value only. No rule for a place anywhere.

## The drives (all checked: from the record of every step; none was cut off; his folders the same after each)
| | what | end |
|---|---|---|
| 1 Thunderhead | whole lap wanted | thrown off the road at row 2000, 305 km/h, nose under 5 deg; hopped, gone at 2170 |
| 2 the very same files | the same twice? | **no**: spun at row 285, 163 km/h |
| 3 Sakura, teaching | whole-stick throws | first throw (0.17 s, foot off, 269 km/h): spun. One throw learnt from |
| 3 again, gentler throws, mended car file | | 4 throws at 361 to 372 km/h (flat, off, brake; three right, one left), all caught; then thrown off the road at row 3440, 470 km/h, gone at 3600 |
| 4 Thunderhead, all mends to then | was it the files? | past row 2000 at 243 km/h, but hopped from there, brake on and off, gone at row 2090 |
- **Joining fault, mine, not a driving fault:** drive 4 was ended by my own order twice at 3 s (it counted the wait at the lights as standing still). Mended in `order.js`, taken a third time. So seven runs in all, two more drives than the three asked for.
- **Teaching is not done as ordered:** nothing at 200, one at 270, four at 365, none at 400; one of five to the left. The car is lost at 270 from a single whole-stick throw, so the slow ones came last and were never reached.
- **Cost of a step:** middle 0.07 to 0.17 ms, 99 in 100 under 0.6; over 1 ms 7 to 16 times a drive, mostly in the first 0.2 s after the lights; worst in the middle of a drive not looked up one by one.
- **His way?** Foot flat with override .44 to .55, brake .13 to .15, off .24, foot changed 2.4 to 2.9 times a second, nose over 20 deg only .08 to .13 of the time (his .33, by TABLE's page). It throws, but less than he does, and presses the override about twice as much (his .24).
- Rows 300 to 1775: 15.48 s in drive 1, 15.04 in drive 4. The keeper 12.69, the old thrown car 14.29 (from the older page, not run by me). **So it is not quick yet either.**

## Drive 1 beside drive 2
Up to row 224 within 0.3 m and 1.5 km/h. At row 232 one lifts, the other stays on the brake; at 256 they are 2.3 m apart. The choice was near a tie, 0.04 s between the two feet, and then the brake held far less than told. By the plan's own mark (over 2 m apart before either falls) this is chance: **learn nothing from one single drive, mine included.**

## Where it left what was foretold: car file or road file
1. **The road, and it was the sums, not the file.** Wheels off the road at Thunderhead 2000 and Sakura 1870. With the two numbers in, the file says the whole load there is about 0 or under. Everybody cut the press off at 0 and so read 20 to 30. Where the file says under 0, the wheels had nothing on them .83 to 1.0 of the time (48 steps on Sakura, 19 on Thunderhead).
   **Sakura 3440 is not explained by it:** there the file says 19 to 26 and the car was light all the same.
2. **The car, with the brake on under 250 km/h:** the push across was 0 to 5 m/s2 where the file said 3 to 26 (drive 2, rows 223 to 242). Learnt: at 15 deg, 216 km/h, from 24 to 12. WITNESS had measured the brake as holding MORE than the file; at higher speed it does about as told (0.95). One stretch of one drive.
3. **The car, light and far out:** past some 40 deg at 270 km/h it does not come home, not even with the whole stick against it. The old file said it did. Learnt.
- After 1 s, middle / 9 of 10, by each drive's own files:

| | nose, deg | place, m | speed, km/h |
|---|---|---|---|
| drive 1 | 2.6 / 10.1 | 1.29 / 3.5 | 6.1 / 14.7 |
| drive 4 | **1.1 / 6.5** | **0.86 / 2.2** | **3.1 / 12.1** |
  Part of that gain may be the calmer drive: it is another drive, not the same one told twice.
- The fairer judge, drives not yet learnt from: the second teaching drive missed by 2.58 with the mended file, 2.78 with the old. A small gain. Learning drive 4 changed nothing for drive 4 (1.093, 1.090).

## Still open, the next thing
- **The hop.** After a hard press (110 m/s2) that ends quickly (35), the load goes 0, 134, 2, 88, 0 about every 0.2 to 0.35 s, while its mean over 0.36 s is what the file says. That is the body on its springs (inferred; ROAD said so before). Neither file has it and the driver does not know it. Drive 4 fell from it, Sakura 3440 looks like it. It goes with the state (the press just past), so it belongs in the car file, not at a row.
- While it hops, `air` and `road` change over at each hop and the foot goes brake, off, brake. Not looked into.
- The parked car: 4.6 m from the line at Thunderhead row 9614, so the drives were ordered to row 9560. Laps after the first have no answer yet.
- Outside the game the new files go round all three tracks in the car they were made for (one seed each: 119.9, 195.1, 274.7 s). That shows table and driver fit together, nothing about the game. In WITNESS's harder car it is still lost 3 to 5 times a lap on Thunderhead (files before the last), no better than before the light-wheel mend.
- WITNESS's harder car lost the first teaching throw as the game did (row 188, the game 180). One case.

## Wrong if
- The next drive on `after4` is thrown off where the file says a load over 40 with no hard press just before: then it is not the hop.
- Drive 4's files again part by over 2 m before a fall: then this drive's gain was luck.

## Again (O = `C:/consonance-scratch/l-one/driver/one`, J = `C:/consonance-scratch/lib-swarm2-1231/JOIN`)
- One command from a name to a car: `node O/build.js <track id> --out <folder> --name e_d418_<what> --from J/here.json --make <folder>`. Its two halves were run apart (making on all three tracks, building from made files); the whole in one line was not.
- After a drive: `node O/again.js J/here.json --kept J/kept --out <folder> --runs <run folder> --tracks <id,id>` (run once, 5:51 for three tracks). `here.json` names the old car file: set it to the new one after.
- Lay a drive: `FILES=J/after4/<id> bash J/lay.sh <n> <id> <car name> <row,d,v,psi,nose> [--to row]`, then `bash J/drive<n>.go.sh`. Grid: Thunderhead `9620,9.88,3,0,0`, Sakura `-0.2,9.48,3,0,0`. In JOIN/ drive 3 again is `drive4`, drive 4 is `drive7` (5 and 6 the two broken off).
- Read it: `node O/foretell.js --read <run> <run>/record.tsv`, `--beside`; `node J/see.js`, `raw.js` (load by the file and real), `press.js`, `push.js`. Tests: `press_test.js` (new, passes), `fit_test.js`, `road_test.js`.
