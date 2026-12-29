-- a stage of its own for each stop, known by where the eye stands
local T = { { 60, 14.05, 120, false }, { 60, 14.1, 120, 0.1 }, { 60, 14.15, 120, 0.05 }, { 60, 14.2, 120, 0.033 }, { 3300, 60.25, 1200, false }, { 3300, 60.3, 1200, 0.1 }, { 3300, 60.35, 1200, 0.05 }, { 3300, 60.4, 1200, 0.033 }, { -2760, 1000.45, 4248, false }, { -2760, 1000.5, 4248, 0.1 }, { -2760, 1000.55, 4248, 0.05 }, { -2760, 1000.6, 4248, 0.033 }, { 60, 14.65, 120, false }, { 60, 14.7, 120, 0.033 }, { 60, 900.75, 120, false }, { 60, 900.8, 120, false }, { 60, 900.85, 120, false }, { 60, 900.9, 120, false }, { 60, 900.95, 120, false }, { 60, 901, 120, false }, { 60, 901.05, 120, 0.1 }, { 60, 901.1, 120, 0.05 }, { 60, 901.15, 120, 0.033 }, { 60, 901.2, 120, 0.033 }, { 60, 901.25, 120, 0.033 }, { 60, 901.3, 120, false } }
local SEATS = { { 924.12, 5, 1155.48, 93, 0 }, { 924.12, 5, 1156.18, 40, 0 }, { 924.12, 5, 1156.88, 120, 0 }, { 924.12, 5, 1157.58, 93, 1 }, { 924.12, 5, 1158.28, 93, 2 }, { 924.12, 5, 1158.98, 93, 5 } }
local sim, was, lens = ac.getSim(), 'none', nil
function script.update(dt)
  local p, m, n = sim.cameraPosition, nil, 0
  for i, s in ipairs(T) do if math.abs(p.x - s[1]) < 0.02 and math.abs(p.y - s[2]) < 0.02 and math.abs(p.z - s[3]) < 0.02 then m, n = s[4] or nil, i end end
  local c, f = ac.getCar(0).position, nil
  for _, s in ipairs(SEATS) do if math.abs(c.x - s[1]) < 0.3 and math.abs(c.z - s[3]) < 0.3 then f = s end end
  if f ~= lens then lens = f; if f then ac.setCurrentCamera(f[5]); ac.setFirstPersonCameraFOV(f[4]) else ac.resetFirstPersonCameraFOV() end; ac.log('GAPSTAGE seat stage ' .. tostring(f and f[4]) .. ' ' .. tostring(f and f[5])) end
  local now = n .. ' ' .. tostring(m) .. ' ' .. tostring(sim.cameraMode) .. ' ' .. math.floor(sim.cameraFOV + 0.5)
  if now ~= was then was = now; ac.overrideLODMultiplier(m, nil); ac.log('GAPSTAGE stage, multiplier, camera mode, field of view: ' .. now) end
end
