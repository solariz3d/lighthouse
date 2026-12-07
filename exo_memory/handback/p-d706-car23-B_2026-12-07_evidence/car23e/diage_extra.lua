-- diage (pane B, D706, p-d706-car23-B section 13, before the size arms are built): the model's trace at lead 0 with the feed-forward scaled
KX_TAU = 0
for _, sc in ipairs({ 0.55, 0.70, 0.85, 1.00 }) do
  KAPPA_EXACT = function(...) return KX(...) * sc end
  local w = runF(oH, nom)
  put('     E scale %.2f, 206 at rows 160-360 by 10: %s', sc, trace(w))
  put('     E scale %.2f: at row 250 %s, at row 350 %s; largest |206| %.2f m at row %d (signed %s); slip at 250-300 %.1f deg; past 8 m %s; %s', sc,
    rowAt(w, 250) and string.format('%+.2f', rowAt(w, 250)) or '-', rowAt(w, 350) and string.format('%+.2f', rowAt(w, 350)) or '-',
    w.maxOff, w.maxRow, rowAt(w, w.maxRow) and string.format('%+.2f', rowAt(w, w.maxRow)) or '-', w.b250, tostring(w.past8), w.why)
end
