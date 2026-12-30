# Update, L416, Echo: on the fast line until the pass begins (librarian, L, 12-30 05:2x)

HIS, 05:15: "the following car does not take the fastest line as the same car infront leading up to the overtake, the following car always seems to be down below the optimal line on banked turns"

**He is right, measured on 25 banked bends** (`node C:/consonance-scratch/lib-s125/low.js E-20-both E-23-both-m3 E-24-both-m4`): metres below the line, mean

| race | car in front | car behind | bends where the one behind is lower by 0.3 m or more |
|---|---|---|---|
| E-20 | 0.09 | 0.60 | 16 of 25 |
| E-23 m3 | 0.12 | 0.71 | 16 |
| E-24 m4 | 0.10 | 0.90 | 18 |

The same full car alone (A-10): 0.10. So it is the choosing, not its line, and it grew from version to version. Worst in E-24: 8933 3.4 m, 6867 2.6, 1712 2.4, 4481 2.2, 3721 2.1.

**What it goes with** (`node C:/consonance-scratch/lib-s125/lowcost.js E-20-both E-21-one E-23-both-m3 E-24-both-m4`): on its line it is 0.6 % quicker than the car ahead; 0.3 to 1 m lower 1.1 % slower; 1.5 m and more 1.8 % slower. Other things differ between those bends, so it is not all the low line's doing.

**Which choice does it** (`node C:/consonance-scratch/lib-s125/lowby.js E-24-both-m4`): `share n` most, 52 of 180 looks on banks, 1.0 m low as asked, **with the other about 26 m ahead**: there is nobody to share with at 26 m. Then `right of` 1.1, `left of` 0.7, the fan. Shares are sixths of the road's whole width, so none need lie on the fast line. While it only `waits` it is 0.2 to 0.6 low.

**What I would try (mine, a guess):**
1. Until the pass begins (your braking place less `OUT_S`, or beside the other), the way is its own line. `share`, `left of`, `right of` count only when the two are, or within the way's first second or two will be, side by side.
2. `SIDE` (0.2 % a metre) is too cheap below the line on a bank. The laps beside the line said more; charge that.
3. His outside way needs the same: up the bank behind it at full speed, the run comes from there.
I read m8: the seeing-through of a braking pass is in it, this is not.
**Seen right when** the one behind is within 0.3 m of the front car's height on the banks until it goes for it, and closes there. **Wrong if** it then sits on the tail for three laps all the same.
SOURCES: C:/consonance-scratch/l416-game/runs/E-20-both · C:/consonance-scratch/l416-game/runs/E-23-both-m3 · C:/consonance-scratch/l416-game/runs/E-24-both-m4 · C:/consonance-scratch/l416-game/cars/e_d416p_both_m6/data/t180_choose.lua · C:/consonance-scratch/l416-game/cars/e_d416p_both_m8/data/t180_choose.lua
