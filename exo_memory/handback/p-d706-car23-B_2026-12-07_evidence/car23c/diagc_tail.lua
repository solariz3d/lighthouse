
-- ===== diagc (pane B, D706, p-d706-car23-B section 9.2, registered at ad94fac25): P2 and P3 on the plant fitted to car23b's record =====
-- REC (c23b_rows.lua, from rowsLua.js) carries car23b's 17 passes as medians by row and P1's fit. The plant: the body's yaw rate follows
-- -k |G(v)| x 203 delayed d s through a lag T_y; the course rate follows it through tau_c, never past a_max / V; V is the record's median
-- speed at the located row; 203 is the law's column plus the record's median 211 at that row times the column's clamp, all clamped at
-- the clamp (steer23's u). The start is the record's at row 150. Not a bench: prints numbers, and P2's verdict as registered.
local stop = colStop()
local o0 = loadAs(CAR22)
local P0 = o0.profile
local aMax = 2 * lineNeed(P0, Y3_KMH / 3.6)
local S = CAR22.script
local KL = '  local kappaL = chord * 2 * (sumD / ICPT_KAPPA_POINTS) / (sumD2 / ICPT_KAPPA_POINTS)'
local KLN = "\n  -- the miss in the line's frame, T ahead"
local H = swap(S, KL .. KLN, KL .. '\n  if KAPPA_EXACT then kappaL = KAPPA_EXACT(p, i, f, V, lineAt, up) end' .. KLN)
if not H then put('     an anchor is missing: no hooked runs'); return table.concat(OUT, '\n') end
local oH = loadAs(CAR22, H)
-- car23c's feed-forward as registered (section 9.1): the circle through the line at s - 10, s, s + 10 (metres as rows, as C-I1), s = f + V tau
function KX(p, i, f, V, lineAtF, up)
  local s0 = f + V * KX_TAU
  local A, B, C = lineAtF(p, i, s0 - 10), lineAtF(p, i, s0), lineAtF(p, i, s0 + 10)
  A, B, C = A - up * A:dot(up), B - up * B:dot(up), C - up * C:dot(up)
  local ab, bc, ca = (B - A):length(), (C - B):length(), (A - C):length()
  return 2 * cross3(B - A, C - A):dot(up) / math.max(1e-9, ab * bc * ca)
end
local function near(t, r)
  if t[r] then return t[r] end
  for d = 1, 10 do if t[r - d] then return t[r - d] end; if t[r + d] then return t[r + d] end end
  return 0
end

local function runF(o, pl)
  local p = o.profile
  local st = REC.start
  local i0 = st.row
  local a, b = vec3(p.x[i0], p.y[i0], p.z[i0]), vec3(p.x[i0 + 1], p.y[i0 + 1], p.z[i0 + 1])
  local t0 = unit(vec3(b.x - a.x, 0, b.z - a.z))
  local up = vec3(0, 1, 0)
  local psiL = math.atan2(t0.x, t0.z)
  local psiC = psiL + st.a
  local psiB = psiC + math.rad(st.beta)
  local r, wc = st.r, st.wc
  local pos = a + cross3(up, t0) * st.o
  local dir = function(s) return vec3(math.sin(s), 0, math.cos(s)) end
  o.hint, o.yawI, o.yawStepNo, o.landRec, o.yawWas = nil, nil, nil, nil, nil
  o.steerPID:reset(); o.lineSt = nil
  local nd = math.floor(pl.d / DT + 0.5)
  local q = {}
  for n = 1, nd do q[n] = 0 end
  local res = { at = {}, spin = nil, past8 = nil, maxB = 0, maxOff = 0, maxRow = i0, b250 = 0, why = 'reached' }
  local lastRow = i0
  for k = 1, math.floor(20 / DT) do
    local kmh = near(REC.kmh, lastRow)
    local v = kmh / 3.6
    local look = dir(psiB)
    car.position, car.velocity, car.look, car.up, car.side = pos, dir(psiC) * v, look, up, cross3(up, look)
    car.speedKmh = kmh
    car.localAngularVelocity = vec3(0, r, 0)
    Data.gForces = vec3(0, 1, 0)
    o.stepNo = (o.stepNo or 0) + 1
    local i, f, _, lp, tdir = o:profilePlace()
    local steer, disp = o:profileSteer(i, f, lp, tdir, DT)
    lastRow = i
    local col = math.max(-stop, math.min(stop, math.max(-stop, math.min(stop, steer)) + near(REC.d211, i) * stop))
    local cd = col
    if nd > 0 then table.insert(q, col); cd = table.remove(q, 1) end
    r = r + (-(Greg(kmh) * pl.k) * cd - r) * DT / pl.Ty
    local lim = aMax / v
    wc = wc + (math.max(-lim, math.min(lim, r)) - wc) * DT / pl.tc
    psiB, psiC = psiB + r * DT, psiC + wc * DT
    pos = pos + dir(psiC) * (v * DT)
    pos = vec3(pos.x, p.y[i], pos.z)
    local beta = math.deg(math.abs(psiB - psiC))
    if beta > res.maxB then res.maxB = beta end
    if i >= 250 and i <= 300 and beta > res.b250 then res.b250 = beta end
    if i >= 160 and i <= 360 and math.abs(disp) > res.maxOff then res.maxOff, res.maxRow = math.abs(disp), i end
    if res.at[i] == nil then res.at[i] = disp end
    if math.abs(disp) > 8 and not res.past8 then res.past8 = i end
    if beta > 90 then res.spin = i; res.why = 'spun'; break end
    if math.abs(disp) > 12 then res.why = 'past 12 m'; break end
    if i >= 365 then break end
  end
  return res
end
local function rowAt(res, r) for d = 0, 3 do if res.at[r + d] then return res.at[r + d] end end return nil end
local function trace(res)
  local t = {}
  for r = 160, 360, 10 do local x = rowAt(res, r); t[#t + 1] = x and string.format('%+.2f', x) or '-' end
  return table.concat(t, ' ')
end
local FIT = REC.fit
local nom = { k = FIT.k, d = FIT.d, Ty = FIT.Ty, tc = FIT.tc }
put('     the fitted plant (P1): k %.2f, d %.2f s, T_y %.2f s, tau_c %.2f s; start at row %d: 206 %+.2f m, course angle %+.2f deg, slip %+.2f deg',
  nom.k, nom.d, nom.Ty, nom.tc, REC.start.row, REC.start.o, math.deg(REC.start.a), REC.start.beta)
local recT = {}
for r = 160, 360, 10 do recT[#recT + 1] = string.format('%+.2f', near(REC.o, r)) end
put('     the car (median of %d), 206 at rows 160-360 by 10: %s', REC.n, table.concat(recT, ' '))

-- P2: car23b's law, unchanged, on the fitted plant
KAPPA_EXACT = nil
local w2 = runF(o0, nom)
local worst, nIn = 0, 0
for r = 160, 330, 10 do
  local x = rowAt(w2, r)
  local dlt = x and math.abs(x - near(REC.o, r)) or math.huge
  if dlt > worst then worst = dlt end
  if dlt <= 1.0 then nIn = nIn + 1 end
end
local leaves = w2.past8 ~= nil and w2.past8 >= 335 and w2.past8 <= 365
local p2 = worst <= 1.0 and leaves
put('     P2 car23b on the fitted plant, 206 at rows 160-360 by 10: %s', trace(w2))
put('     P2 %s: rows 160-330 within 1.0 m of the car at %d of 18 rows (largest difference %.2f m); past 8 m at row %s (must be 335-365); slip at 250-300 %.1f deg, largest %.1f deg, %s',
  p2 and 'HOLDS' or 'FAILS', nIn, worst, tostring(w2.past8), w2.b250, w2.maxB, w2.why)
P2_HOLDS = p2

-- P3: car23c's feed-forward at tau, on the same plant and start
KAPPA_EXACT = KX
local bestT, bestOff = nil, math.huge
for n = 0, 40 do
  KX_TAU = n * 0.02
  local w = runF(oH, nom)
  local ok = w.spin == nil
  put('     P3 tau %.2f s: largest |206| over rows 160-360 %5.2f m at row %d; at row 350 %s; slip at 250-300 %.1f deg, largest %.1f; past 8 m %s; %s',
    KX_TAU, w.maxOff, w.maxRow, rowAt(w, 350) and string.format('%+.2f', rowAt(w, 350)) or '-', w.b250, w.maxB, tostring(w.past8), w.why)
  if ok and w.maxOff < bestOff then bestT, bestOff = KX_TAU, w.maxOff end
end
put('     P3 the tau built: %.2f s (largest |206| %.2f m)', bestT or -1, bestOff)
if bestT then
  KX_TAU = bestT
  local w = runF(oH, nom)
  put('     P3 at %.2f s, 206 at rows 160-360 by 10: %s', bestT, trace(w))
  local function rd(name, pl)
    local x = runF(oH, pl)
    put('     P3 reading at %.2f s, %-16s: at row 350 %s; largest |206| %.2f m at row %d; slip at 250-300 %.1f deg; %s', bestT, name,
      rowAt(x, 350) and string.format('%+.2f', rowAt(x, 350)) or '-', x.maxOff, x.maxRow, x.b250, x.why)
  end
  rd('k x 0.85', { k = nom.k * 0.85, d = nom.d, Ty = nom.Ty, tc = nom.tc })
  rd('k x 1.15', { k = nom.k * 1.15, d = nom.d, Ty = nom.Ty, tc = nom.tc })
  rd('tau_c - 0.04', { k = nom.k, d = nom.d, Ty = nom.Ty, tc = nom.tc - 0.04 })
  rd('tau_c + 0.04', { k = nom.k, d = nom.d, Ty = nom.Ty, tc = nom.tc + 0.04 })
  rd('d - 0.03', { k = nom.k, d = math.max(0, nom.d - 0.04), Ty = nom.Ty, tc = nom.tc })
  rd('d + 0.04', { k = nom.k, d = nom.d + 0.04, Ty = nom.Ty, tc = nom.tc })
end
KAPPA_EXACT, KX_TAU = nil, nil
return table.concat(OUT, '\n')
