-- diagf (pane B, D706, p-d706-car23-B section 15, before car23f is built): the model's trace at lead 0, x0.70, with the record's drift
-- part (the control's form) and with none (arm a). The model has no beta* and no body-angle law, so arm b is not modelled.
KX_TAU = 0
local d211 = REC.d211
for _, arm in ipairs({ { 'x0.70 with the drift part', d211 }, { 'x0.70 with no drift part (arm a)', {} } }) do
  KAPPA_EXACT = function(...) return KX(...) * 0.70 end
  REC.d211 = arm[2]
  local w = runF(oH, nom)
  put('     F %s, 206 at rows 160-360 by 10: %s', arm[1], trace(w))
  put('     F %s: at row 250 %s, at row 350 %s; largest |206| %.2f m at row %d; slip at 250-300 %.1f deg; past 8 m %s; %s', arm[1],
    rowAt(w, 250) and string.format('%+.2f', rowAt(w, 250)) or '-', rowAt(w, 350) and string.format('%+.2f', rowAt(w, 350)) or '-',
    w.maxOff, w.maxRow, w.b250, tostring(w.past8), w.why)
end
REC.d211 = d211
KAPPA_EXACT, KX_TAU = nil, nil
return table.concat(OUT, '\n')
