-- dump21_tail.lua (pane P, D706): the lines appended to B's bench21.lua (b-d706/diag21s, up to its diag21s marker) to dump car21's own
-- target at 0.70 row by row; run by a copy of B's bench21.js that reads this file. The dump it makes (target21_rows.tsv) stays in
-- scratch: its ceilings are built from his tyre data. pace21.js, accel21.js, apex21.js and dip21.js read it in memory.
-- ---------- pace21 (pane P, D706): car21's own target at skill 0.70, per row, as car21-p70 drives it (a pinned sweep file) ----------
useFiles(CAR21)
FILES['t180_pace_sweep.txt'] = 'base=0.70\nstep=0.05\nmax=0.70\n'
car.lapCount = 0
local o = Opp21({})
step(o)
local pp = o.profile
local fl = Prof.takeoffFloors(pp)
local own = 0
for i = 1, pp.n do own = own + 1 / math.max(o.target[i] / 3.6, 1) end
put('PACE21 skill %.2f rows %d own %.3f closed %s', o.skill, pp.n, own, tostring(pp.closed))
for i = 1, pp.n do
  put('ROW\t%d\t%.3f\t%.3f\t%.3f\t%.3f\t%.3f\t%d\t%d\t%.3f', i, o.target[i], pp.speed[i], pp.floor[i], fl[i], pp.ceil[i], pp.air[i], (o.lifted and o.lifted[i]) and 1 or 0, pp.s[i])
end
return table.concat(OUT, '\n')
