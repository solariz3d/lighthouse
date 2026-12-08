
-- ---------- diag21s (pane B, D706, p-d706-car21-B section 7, before the sweep's tree is built): one session against pinned trees ----------
-- A car21 built with a sweep file, as profileInit reads it; its target at each lap (car.lapCount set, profileSweep called) against a
-- fresh car21 pinned at that skill (base = max). The ceiling (W-b) is set once, at the session's first skill, so a later lap's target is
-- built under that first window; a pinned car builds its window at its own skill. Prints rows, speeds and times only.
local function fresh(sweepText)
  useFiles(CAR21)
  FILES['t180_pace_sweep.txt'] = sweepText
  car.lapCount = 0
  local o = Opp21({})
  step(o)
  return o
end
local function own(t) local s = 0; for i = 1, #t do s = s + 1 / math.max(t[i] / 3.6, 1) end return s end
local function pinned(s) return string.format('base=%.2f\nstep=0.05\nmax=%.2f\n', s, s) end
local SK = { 0.70, 0.75, 0.80, 0.85, 0.90 }
local P = {}
for _, s in ipairs(SK) do
  local o = fresh(pinned(s))
  local pp = o.profile
  local capped, free = 0, 0
  for i = 1, pp.n do
    if pp.air[i] ~= 1 then
      local want = pp.speed[i] * s
      if o.target[i] < want - 0.5 then capped = capped + 1 end
    end
  end
  P[s] = o.target
  do local raw, atc, nc = {}, 0, 0; for i = 1, pp.n do raw[i] = pp.speed[i] * s; if pp.air[i] ~= 1 and pp.ceil[i] > 0 then nc = nc + 1; if math.abs(o.target[i] - pp.ceil[i]) < 0.01 then atc = atc + 1 end end end
    put('     pinned %.2f: speed x skill alone %.2f s; rows with a ceiling %d, target at its ceiling %d', s, own(raw), nc, atc) end
  put('     pinned %.2f: skill %.2f; the targets\' own time %.2f s; ground rows held more than 0.5 km/h under speed x skill: %d', s, o.skill, own(o.target), capped)
end
for _, base in ipairs({ 0.70, 0.75 }) do
  local o = fresh(string.format('base=%.2f\nstep=0.05\nmax=0.90\n', base))
  local lap = 0
  while true do
    local s = o.skill
    local pt = P[tonumber(string.format('%.2f', s))]
    local diff, worst, below, above = 0, 0, 0, 0
    for i = 1, #o.target do
      local d = o.target[i] - pt[i]
      if math.abs(d) > 0.01 then diff = diff + 1; if d < 0 then below = below + 1 else above = above + 1 end end
      if math.abs(d) > worst then worst = math.abs(d) end
    end
    put('     session base %.2f, lap %d: skill %.2f; own time %.2f s against the pinned %.2f s; rows differing > 0.01 km/h %d (session lower %d, higher %d), largest %.2f km/h',
      base, lap + 1, s, own(o.target), own(pt), diff, below, above, worst)
    if s >= 0.90 - 1e-9 then break end
    lap = lap + 1
    car.lapCount = lap
    o:profileSweep()
  end
end
car.lapCount = 0
return table.concat(OUT, '\n')
