-- diagd (pane B, D706, p-d706-car23-B section 11, before the arms are built): the model's trace at the three arms' leads, and at 0.48 s
KAPPA_EXACT = KX
for _, tau in ipairs({ 0, 0.10, 0.20, 0.48 }) do
  KX_TAU = tau
  local w = runF(oH, nom)
  put('     D tau %.2f s, 206 at rows 160-360 by 10: %s', tau, trace(w))
  put('     D tau %.2f s: at row 250 %s, at row 350 %s; largest |206| %.2f m at row %d (signed %s); slip at 250-300 %.1f deg; past 8 m %s; %s', tau,
    rowAt(w, 250) and string.format('%+.2f', rowAt(w, 250)) or '-', rowAt(w, 350) and string.format('%+.2f', rowAt(w, 350)) or '-',
    w.maxOff, w.maxRow, rowAt(w, w.maxRow) and string.format('%+.2f', rowAt(w, w.maxRow)) or '-', w.b250, tostring(w.past8), w.why)
end
