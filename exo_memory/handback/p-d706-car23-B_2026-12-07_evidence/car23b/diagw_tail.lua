
-- ===== diagw (pane B, D706, the chair's 19:13:12Z and 19:15:16Z orders): why car23b's miss stays 4-6 m on the model. =====
-- First the line part's sign (O's read p-d706-readcar0-O section 44-45), then the feed-forward's size against G(v), then the 0.6 s
-- window, one at a time. Hooks are added to the script by exact anchors; with the hooks' globals unset the hooked script must give
-- the as-built numbers (checked first). Not a bench: the sign checks print PASS/FAIL, the rest prints numbers.
local stop = colStop()
local o0 = loadAs(CAR22)
local P0 = o0.profile
local NROW = #P0.x
local aMax = 2 * lineNeed(P0, Y3_KMH / 3.6)
local S = CAR22.script

-- the row spacing: lineAt(p, i, s) takes s in ROWS, and C-I1's chord passes it metres (f + D n / 3)
local function rowLen(a, b)
  local sum = 0
  for i = a, b - 1 do sum = sum + vec3(P0.x[i + 1] - P0.x[i], 0, P0.z[i + 1] - P0.z[i]):length() end
  return sum / (b - a)
end
put('     row spacing: rows 160-330 %.3f m per row; rows 1-%d %.3f m per row', rowLen(160, 330), NROW - 1, rowLen(1, NROW - 1))

-- the hooks
local KL = '  local kappaL = chord * 2 * (sumD / ICPT_KAPPA_POINTS) / (sumD2 / ICPT_KAPPA_POINTS)'
local LW = '  local lineW = -(pTerm + I) * V'
local CL = '  local col = -ask / G'
local H = S
local KLN = "\n  -- the miss in the line's frame, T ahead"   -- yawSteer's kappaL, not C-I1's (the line alone is in both)
H = swap(H, KL .. KLN, KL .. '\n  if KAPPA_EXACT then kappaL = KAPPA_EXACT(p, i, f, V, lineAt, up) end\n  kappaL = kappaL * (FF_K or 1)' .. KLN)
H = H and swap(H, LW, '  local lineW = (LINE_SGN or 1) * -(pTerm + I) * V')
H = H and swap(H, CL, '  local col = -ask / (G * (G_K or 1))')
if not H then put('     an anchor is missing: no hooked runs'); return table.concat(OUT, '\n') end
local oH = loadAs(CAR22, H)

-- the closed loop on the model plant, from row r0 at offset off0, for at most tMax s; returns the slip, the largest offset, the
-- row of the largest offset, the last offset, and the offset at each whole second
local function runW(o, opt)
  local p = o.profile
  local v = (opt.kmh or Y3_KMH) / 3.6
  local i0, iTo = opt.from or Y3_FROM, opt.to or Y3_TO
  local a, b = vec3(p.x[i0], p.y[i0], p.z[i0]), vec3(p.x[i0 + 1], p.y[i0 + 1], p.z[i0 + 1])
  local t0 = unit(vec3(b.x - a.x, 0, b.z - a.z))
  local up = vec3(0, 1, 0)
  local psiC = math.atan2(t0.x, t0.z)
  local psiB, r, wc = psiC, 0, 0
  local pos = a + cross3(up, t0) * (opt.off0 or 0.5)
  local dir = function(s) return vec3(math.sin(s), 0, math.cos(s)) end
  o.hint, o.yawI, o.yawStepNo, o.landRec, o.yawWas = nil, nil, nil, nil, nil
  o.steerPID:reset(); o.lineSt = nil
  local mult, tauC, yawLag = opt.mult or 1, opt.tauC or 0.26, opt.yawLag or 0.08
  local maxB, maxOff, maxRow, last, secs = 0, 0, i0, 0, {}
  local why = 'reached'
  for k = 1, math.floor((opt.tMax or 60) / DT) do
    local look = dir(psiB)
    car.position, car.velocity, car.look, car.up, car.side = pos, dir(psiC) * v, look, up, cross3(up, look)
    car.speedKmh = v * 3.6
    car.localAngularVelocity = vec3(0, r, 0)
    Data.gForces = vec3(0, 1, 0)
    o.stepNo = (o.stepNo or 0) + 1
    local i, f, _, lp, tdir = o:profilePlace()
    local steer, disp = o:profileSteer(i, f, lp, tdir, DT)
    local col = math.max(-stop, math.min(stop, steer))
    r = r + (-(Greg(car.speedKmh) * mult) * col - r) * DT / yawLag
    local lim = aMax / v
    wc = wc + (math.max(-lim, math.min(lim, r)) - wc) * DT / tauC
    psiB, psiC = psiB + r * DT, psiC + wc * DT
    pos = pos + dir(psiC) * (v * DT)
    pos = vec3(pos.x, p.y[i], pos.z)
    local beta = math.deg(math.abs(psiB - psiC))
    if beta > maxB then maxB = beta end
    if math.abs(disp) > maxOff then maxOff, maxRow = math.abs(disp), i end
    last = disp
    if k % math.floor(1 / DT + 0.5) == 0 then secs[#secs + 1] = disp end
    if beta > 90 then why = 'spun'; break end
    if math.abs(disp) > 8 then why = 'off 8 m'; break end
    if i >= iTo then break end
  end
  return { b = maxB, off = maxOff, row = maxRow, last = last, secs = secs, why = why }
end
local function clear() KAPPA_EXACT, FF_K, LINE_SGN, G_K, KX_TAU, KX_H = nil, nil, nil, nil, nil, nil end
local function line(name, o, opt)
  local w = runW(o, opt)
  put('     %-34s G x %.2f lag %.2f: slip %5.1f deg, offset %5.2f m (largest at row %d), %s', name, opt.mult or 1, opt.tauC or 0.26, w.b, w.off, w.row, w.why)
  return w
end

-- (0) the hooks, unset, give the as-built numbers
clear()
for _, mult in ipairs({ 0.67, 1, 1.5 }) do
  local a, h = runW(o0, { mult = mult }), runW(oH, { mult = mult })
  put('     (0) hooks unset, G x %.2f: as built %.4f m / %.3f deg, hooked %.4f m / %.3f deg: %s', mult, a.off, a.b, h.off, h.b,
    (math.abs(a.off - h.off) < 1e-9 and math.abs(a.b - h.b) < 1e-9) and 'same' or 'DIFFERENT')
end

-- ===== (S) the line part's sign =====
-- S1, static, on the law's own outputs and no frame of this bench's: the side the line lies on, seen from the car across its travel,
-- must give the same column sign from the line part (the car off the line, on a straight) as from C-I1's proven feed-forward (the
-- car on the line, the line bending to that side ahead). The line part's column is the column less 213 (pubFF).
local function sideOf(pt, pos, vel)
  local up = vec3(0, 1, 0)
  local n = cross3(up, unit(vec3(vel.x, 0, vel.z)))
  local d = pt - pos
  return d:dot(n) > 0 and 1 or -1
end
local function place(o, i, off, kmh)
  o.yawI, o.yawStepNo, o.hint, o.lineSt = nil, nil, nil, nil
  o.steerPID:reset()
  local a, look, up, vel = setState(o, i, off, 0, kmh / 3.6, 1)
  car.localAngularVelocity = vec3()
  o.stepNo = (o.stepNo or 0) + 1
  local ii, f, _, lp, tdir = o:profilePlace()
  local steer, disp = o:profileSteer(ii, f, lp, tdir, DT)
  return steer, o.pubFF or 0, lp, vel
end
-- the feed-forward's map: the side the line ahead (at the law's own D) lies on -> the sign of 213, over rows where it bends
local ffMap, ffN, ffBad = {}, 0, 0
for i = 20, NROW - 400, 7 do
  local kmh = 200
  local steer, ff, lp, vel = place(o0, i, 0, kmh)
  local V = kmh / 3.6
  local j = i + math.floor(math.max(20, V * 0.6) + 0.5)   -- rows ahead as C-I1's chord takes them (rows, see the spacing line)
  if j <= NROW and math.abs(ff) > 0.01 then
    local s = sideOf(vec3(P0.x[j], P0.y[j], P0.z[j]), car.position, vel)
    local sg = ff > 0 and 1 or -1
    if ffMap[s] == nil then ffMap[s] = sg elseif ffMap[s] ~= sg then ffBad = ffBad + 1 end
    ffN = ffN + 1
  end
end
put('     S1 the feed-forward: %d bend placements; line ahead to the travel\'s cross(up) side -> 213 sign %s, other side -> %s; %d disagree',
  ffN, tostring(ffMap[1]), tostring(ffMap[-1]), ffBad)
-- the line part on straights (|213| < 0.002), offsets each way
local function lineSign(o)
  local n, agree, opp = 0, 0, 0
  for i = 20, NROW - 400, 11 do
    for _, off in ipairs({ -3, -1.5, -0.8, 0.8, 1.5, 3 }) do
      local steer, ff, lp, vel = place(o, i, off, 200)
      if math.abs(ff) < 0.002 then
        local lc = steer - ff
        if math.abs(lc) > 1e-6 then
          local s = sideOf(lp, car.position, vel)
          local want = ffMap[s]
          n = n + 1
          if want and (lc > 0 and 1 or -1) == want then agree = agree + 1 else opp = opp + 1 end
        end
      end
    end
  end
  return n, agree, opp
end
clear()
local n1, ag1, op1 = lineSign(o0)
local okS1 = ffMap[1] ~= nil and ffMap[-1] ~= nil and ffMap[1] ~= ffMap[-1] and ffBad == 0 and n1 > 0 and ag1 == n1
put('     S1 %s the line part as built: %d straight placements off the line, %d turn toward the line\'s side as the feed-forward does, %d away',
  okS1 and 'PASS' or 'FAIL', n1, ag1, op1)
LINE_SGN = -1
local n1r, ag1r, op1r = lineSign(oH)
clear()
put('     S1 red %s the line part\'s sign flipped (hooked): %d placements, %d toward, %d away (must be all away)',
  (n1r > 0 and op1r == n1r) and 'PASS' or 'FAIL', n1r, ag1r, op1r)

-- S2, dynamic, on the model plant (its sign is the feed-forward's: the as-built car follows rows 160-330 on it): from a step offset
-- each way on the straightest 400 rows, the offset must fall to half within 3 s and stay under the start; red: the sign flipped
local bestI, bestK = nil, math.huge
local function maxKappa(a, b)
  local best = 0
  for i = a, b do
    local A, B, C = vec3(P0.x[i - 5], 0, P0.z[i - 5]), vec3(P0.x[i], 0, P0.z[i]), vec3(P0.x[i + 5], 0, P0.z[i + 5])
    local ab, bc, ca = (B - A):length(), (C - B):length(), (A - C):length()
    local cr = (B - A).x * (C - A).z - (B - A).z * (C - A).x
    local k = 2 * math.abs(cr) / math.max(1e-9, ab * bc * ca)
    if k > best then best = k end
  end
  return best
end
for i = 10, NROW - 420, 10 do
  local k = maxKappa(i, i + 400)
  if k < bestK then bestI, bestK = i, k end
end
put('     S2 the straightest 400 rows: from row %d, largest curvature %.5f 1/m (V^2 k at 200 km/h %.2f m/s2)', bestI, bestK, bestK * (200 / 3.6) ^ 2)
local function stepRun(o, off0)
  return runW(o, { from = bestI, to = bestI + 400, kmh = 200, off0 = off0, tMax = 5 })
end
local okS2 = true
for _, off0 in ipairs({ -3, 3 }) do
  local w = stepRun(o0, off0)
  local half = w.secs[3] and math.abs(w.secs[3]) <= 0.5 * math.abs(off0)
  local ok = half and w.off <= math.abs(off0) + 1e-6 and w.why == 'reached'
  okS2 = okS2 and ok
  put('     S2 %s as built, step %+.0f m: offset at 1/2/3/4 s %s; largest %.2f m; %s', ok and 'PASS' or 'FAIL', off0,
    table.concat((function() local t = {} for n = 1, 4 do t[n] = w.secs[n] and string.format('%+.2f', w.secs[n]) or '-' end return t end)(), ' / '), w.off, w.why)
end
LINE_SGN = -1
for _, off0 in ipairs({ -3, 3 }) do
  local w = stepRun(oH, off0)
  local grew = w.off > math.abs(off0) + 0.5
  put('     S2 red %s sign flipped, step %+.0f m: largest %.2f m, %s (must grow)', grew and 'PASS' or 'FAIL', off0, w.off, w.why)
end
clear()
put('     S the line part\'s sign: %s', (okS1 and okS2) and 'RIGHT (ruled out as the width\'s cause)' or 'NOT SHOWN RIGHT')

-- ===== (F) the feed-forward's size against G(v) =====
put('     (F1) the law told the plant\'s true G (|G| x the plant\'s multiplier): is the past-8 m at 0.67x and 1.5x the feed-forward\'s size?')
for _, mult in ipairs({ 0.67, 1.5 }) do
  for _, tauC in ipairs({ 0.24, 0.26, 0.28 }) do
    clear(); line('as built', o0, { mult = mult, tauC = tauC })
    G_K = mult; line('|G| told the truth', oH, { mult = mult, tauC = tauC }); clear()
  end
end
put('     (F2) the nominal plant, the feed-forward x k (k != 1: the feed-forward sized off G on purpose)')
for _, k in ipairs({ 0.8, 0.9, 0.95, 1.0, 1.05, 1.1, 1.2 }) do
  FF_K = k; line(string.format('feed-forward x %.2f', k), oH, { mult = 1 }); clear()
end

-- ===== (W) the window =====
-- W1, the chord in rows: C-I1 passes metres to lineAt, which takes rows; moot here, the spacing line reads about 1 m per row
-- W2: the exact curvature of the line, tau s ahead of the car (a 3-point circle over +-KX_H m), in place of the chord
put('     (W2) the line\'s own curvature tau s ahead, in place of the chord (no window): the lead the lags want is about 0.08 + 0.26 s')
function KAPPA_EXACT(p, i, f, V, lineAtF, up)
  local sp = ROW_SP
  local s0 = f + V * (KX_TAU or 0) / sp
  local h = (KX_H or 10) / sp
  local A, B, C = lineAtF(p, i, s0 - h), lineAtF(p, i, s0), lineAtF(p, i, s0 + h)
  A, B, C = A - up * A:dot(up), B - up * B:dot(up), C - up * C:dot(up)
  local ab, bc, ca = (B - A):length(), (C - B):length(), (A - C):length()
  return 2 * cross3(B - A, C - A):dot(up) / math.max(1e-9, ab * bc * ca)
end
ROW_SP = rowLen(160, 330)
local KXF = KAPPA_EXACT
for _, tau in ipairs({ 0, 0.1, 0.2, 0.3, 0.34, 0.4, 0.5 }) do
  for _, mult in ipairs({ 0.67, 1, 1.5 }) do
    KAPPA_EXACT, KX_TAU = KXF, tau
    line(string.format('exact curvature at %.2f s', tau), oH, { mult = mult })
  end
end
clear()
-- W2's sign: the exact curvature and the chord must agree in sign where both are sizeable (else W2's lines are void)
do
  local agree, n = 0, 0
  for i = 170, 320, 3 do
    place(o0, i, 0, Y3_KMH)
    local ffC = o0.pubFF or 0
    KAPPA_EXACT, KX_TAU = KXF, 0.2
    place(oH, i, 0, Y3_KMH)
    local ffE = oH.pubFF or 0
    clear()
    if math.abs(ffC) > 0.02 and math.abs(ffE) > 0.02 then n = n + 1; if (ffC > 0) == (ffE > 0) then agree = agree + 1 end end
  end
  put('     W2 sign check: the exact curvature (0.2 s) and the chord agree in sign on %d of %d rows in 170-320', agree, n)
end
return table.concat(OUT, '\n')
