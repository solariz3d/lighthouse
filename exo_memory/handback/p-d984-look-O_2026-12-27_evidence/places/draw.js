// mocks/places/draw.js: THE NAME AND THE MENU, drawn. Each is a plain sum of the time: the same second gives the same picture, so it can be filmed, tried and written again in the game's script.
// It draws through a pen that has only what the script has too (ui.drawQuadFilled, ui.pathStroke, ui.dwriteDrawText, ui.drawImage, ui.pushClipRect, ui.drawRectFilledMultiColor):
//   quad(points, colour, solid)   line(points, colour, solid, width)   text(string, font, size, x, foot, colour, solid)   wide(string, font, size)   shade(x0, y0, x1, y1, colour, a, b, across)
//   image(x, y, w, h, solid)      clip(x0, y0, x1, y1, () => {})        all in u, x from the middle (numbers.js)
var DRAW = (() => {
  const C = N.colour, clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t;
  const span = (t, [a, b, curve]) => { const u = clamp((t - a) / (b - a)); return curve ? N.ease[curve](u) : u; };
  const slab = (x, y, w, h) => { const k = h * N.SLANT / 2; return [[x - w / 2 + k, y - h / 2], [x + w / 2 + k, y - h / 2], [x + w / 2 - k, y + h / 2], [x - w / 2 - k, y + h / 2]]; };

  // where each letter stands: [letter, x from the first one's edge], and how long all of it is
  function set(pen, text, font, size, track, space = 0) { const at = []; for (let i = 0; i < text.length; i++) at.push([text[i], pen.wide(text.slice(0, i + 1), font, size) - pen.wide(text[i], font, size) + i * track + text.slice(0, i).split(' ').length * space - space]); return { at, w: pen.wide(text, font, size) + track * (text.length - 1) + (text.split(' ').length - 1) * space }; }
  const fit = (pen, text, L) => { const w = set(pen, text, L.font, L.size, L.track, L.space).w; return Math.min(1, L.most / w); };
  const spaced = (pen, text, L, x, foot, colour, solid, middle) => { const s = set(pen, text, L.font || 'semibold', L.size, L.track || 0), x0 = middle ? x - s.w / 2 : x; for (const [c, dx] of s.at) if (c !== ' ') pen.text(c, L.font || 'semibold', L.size, x0 + dx, foot, colour, solid); return s.w; };

  // the piece of road a place lies on, seen from above, laid level: points with x from 0 to 1 and y the bend beside it. Taken longer until it has a bend worth seeing
  function pieceOf(place) {
    const R = MAP.ROADS.find((r) => r.name === place.road), p = R.p, s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const all = s[s.length - 1]; let mid = 0, best = 1e18; for (let i = 1; i < p.length; i++) for (let k = 0; k <= 8; k++) { const x = mix(p[i - 1][0], p[i][0], k / 8), z = mix(p[i - 1][1], p[i][1], k / 8), d = Math.hypot(x - place.at[0], z - place.at[1]); if (d < best) { best = d; mid = mix(s[i - 1], s[i], k / 8); } }
    const at = (d) => { d = Math.max(0, Math.min(all, d)); let i = 1; while (i < s.length - 1 && s[i] < d) i++; const u = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [mix(p[i - 1][0], p[i][0], u), mix(p[i - 1][1], p[i][1], u)]; };
    let out = null; const n = N.name.line.points;
    for (const long of [1400, 2200, 3200]) { const L = Math.min(long, all * 0.6), a = Math.max(0, Math.min(all - L, mid - L / 2)), q = Array.from({ length: n }, (_, i) => at(a + L * i / (n - 1))), A = q[0], B = q[n - 1], dx = B[0] - A[0], dz = B[1] - A[1], l2 = dx * dx + dz * dz;
      out = q.map(([x, z]) => [((x - A[0]) * dx + (z - A[1]) * dz) / l2, ((x - A[0]) * dz - (z - A[1]) * dx) / l2]); const lo = Math.min(...out.map((v) => v[1])), hi = Math.max(...out.map((v) => v[1])); for (const v of out) v[1] -= (lo + hi) / 2; if (hi - lo > 0.12) break; }
    for (let k = 0; k < 6; k++) { const q = out.map((v) => v[1]); for (let i = 1; i < n - 1; i++) out[i][1] = (q[i - 1] + 2 * q[i] + q[i + 1]) / 4; }   // no corners
    return out;
  }
  const pieces = new Map(), piece = (place) => { if (!pieces.has(place)) pieces.set(place, pieceOf(place)); return pieces.get(place); };

  /** The name of a place just found, t seconds after the car came in. small: the line under it, or nothing. False when it is over: then nothing at all is drawn. */
  function name(pen, place, t, small) {
    const S = N.name, L = S.letters, W = S.line; if (t < 0 || t >= S.all) return false;
    const text = place.name.toUpperCase(), k = fit(pen, text, L), size = L.size * k, s = set(pen, text, L.font, size, L.track * k, L.space * k), x0 = -s.w / 2, half = s.w / 2 + W.over;
    pen.shade(-1e4, 0, 1e4, S.shade.h, C.ink, S.shade.solid * Math.min(span(t, S.shade.in), 1 - span(t, S.shade.out)), 0, false);
    // the letters come up from behind the road, and go down behind it again
    pen.clip(-1e4, 0, 1e4, W.y - W.w / 2, () => s.at.forEach(([c, dx], i) => { if (c === ' ') return;
      const up = N.ease.out(clamp((t - L.start - i * L.each) / L.takes)), down = N.ease.in(clamp((t - L.leave - i * L.each * 0.5) / L.gone)), y = L.foot + L.from * (1 - up) + L.from * down; if (up <= 0 || down >= 1) return;
      pen.text(c, L.font, size, x0 + dx + L.drop[0], y + L.drop[1], C.ink, L.drop[2]); pen.text(c, L.font, size, x0 + dx, y, C.paper, 1); }));
    // the road: drawn along its bends, then level, then taken up from behind by the car as it drives off
    const P = piece(place), tall = Math.max(...P.map((v) => Math.abs(v[1]))) * 2 * half, low = Math.min(1, W.tall / (tall || 1)), bend = 1 - span(t, W.flat), to = span(t, W.grow), from = span(t, W.leave), mid = W.y - W.tall * bend;
    const at = (u) => { const f = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), g = f - i, x = mix(P[i][0], P[i + 1][0], g), y = mix(P[i][1], P[i + 1][1], g); return [mix(-half + 2 * half * u, -half + 2 * half * x, bend), mid + y * 2 * half * low * bend]; };
    const road = []; if (to > from) { const n = P.length - 1; road.push(at(from)); for (let i = 0; i <= n; i++) if (i / n > from && i / n < to) road.push(at(i / n)); road.push(at(to)); }
    if (road.length > 1) { pen.line(road.map(([x, y]) => [x + W.drop[0], y + W.drop[1]]), C.ink, W.drop[2], W.w); pen.line(road, C.paper, 1, W.w); }
    const back = span(t, S.rest.at), u = from > 0 ? Math.max(mix(0.5, 1, clamp(from * 1.6)), from) : t < S.rest.at[0] ? to : mix(1, 0.5, back); if (from < 1) { const [x, y] = at(u); pen.quad(slab(x, y + 1, S.car.w + 6, S.car.h + 5), C.ink, 0.6); pen.quad(slab(x, y, S.car.w, S.car.h), C.live, 1); }
    if (small) { const a = Math.min(span(t, S.small.in), 1 - span(t, S.small.out)); if (a > 0) { spaced(pen, small.toUpperCase(), S.small, 0, S.small.foot + 2, C.ink, a * 0.6, true); spaced(pen, small.toUpperCase(), S.small, 0, S.small.foot, C.paper, a, true); } }
    return true;
  }

  /** One plain line in the name's place. */
  function note(pen, text, t) { const S = N.note; if (t < 0 || t >= S.all) return false; const a = Math.min(span(t, S.in), 1 - span(t, S.out)); pen.shade(-1e4, 0, 1e4, N.name.shade.h, C.ink, N.name.shade.solid * a, 0, false); spaced(pen, text, S, 0, S.foot + 3, C.ink, a * 0.55, true); spaced(pen, text, S, 0, S.foot, C.paper, a, true); return true; }

  const known = (p) => !!(p.open || p.found), KIND = { start: 'Start', station: 'Gas station', garage: 'Garage' };
  // a pump, h high, about x, y
  function pump(pen, x, y, h, colour, inside, solid) { const w = h * 0.52, l = x - w * 0.72, T = y - h / 2, box = (a, b, c, d, k) => pen.quad([[a, b], [c, b], [c, d], [a, d]], k, solid); box(l, T, l + w, T + h, colour); box(l + w * 0.2, T + h * 0.13, l + w * 0.8, T + h * 0.42, inside); pen.line([[l + w, T + h * 0.55], [l + w * 1.32, T + h * 0.55], [l + w * 1.32, T + h * 0.88], [l + w * 1.62, T + h * 0.88], [l + w * 1.62, T + h * 0.3], [l + w * 1.35, T + h * 0.12]], colour, solid, h * 0.09); }
  /** The menu, s: { t since it opened, picked, before, since (seconds since the choice went from before to picked), you: [x, z], shut (seconds since it began to close, or null), key, next, go (names of the keys) } */
  function menu(pen, s) {
    const M = N.menu, t = s.t, a = s.shut == null ? 1 : 1 - clamp(s.shut / M.close); if (a <= 0) return false;
    pen.shade(-1e4, -1e4, 1e4, 1e4, C.ink, span(t, M.cover) * a, span(t, M.cover) * a, true);
    const P = PLACES[s.picked], B = PLACES[s.before] || P, g = N.ease.both(clamp(s.since / M.map.glide)), look = [mix(B.at[0], P.at[0], g), mix(B.at[1], P.at[1], g)], z = M.map.size / 2 / MAP.HALF;
    const X = (x) => M.map.x - (x - look[0] * M.map.lean) * z, Y = (y) => M.map.y - (y - look[1] * M.map.lean) * z, on = span(t, M.spread), reach = on * M.reach, far = (p) => Math.hypot(p[0] - s.you[0], p[1] - s.you[1]);
    pen.image(X(MAP.HALF), Y(MAP.HALF), M.map.size, M.map.size, span(t, M.land) * a * M.map.solid);
    // the roads spread from the car over the whole land
    const draw = (p, [w, solid], colour) => { let run = []; const end = () => { if (run.length > 1) pen.line(run, colour, solid * a, w); run = []; };
      for (let i = 0; i < p.length; i++) { const d = far(p[i]), b = i ? far(p[i - 1]) : d, cut = () => { const u = (reach - b) / (d - b || 1); return [X(mix(p[i - 1][0], p[i][0], u)), Y(mix(p[i - 1][1], p[i][1], u))]; };
        if (d <= reach) { if (i && b > reach) run.push(cut()); run.push([X(p[i][0]), Y(p[i][1])]); } else { if (i && b <= reach) run.push(cut()); end(); } } end(); };
    draw(MAP.RIVER, M.river, C.water); for (const kind of ['dirt', 'road', 'main', 'track']) for (const R of MAP.ROADS) if (R.kind === kind) draw(R.p, M.road[kind], C.paper);
    pen.shade(M.veil.from - 1e4, 0, M.veil.from, 1080, C.ink, M.veil.solid * a, M.veil.solid * a, true); pen.shade(M.veil.from, 0, M.veil.to, 1080, C.ink, M.veil.solid * a, 0, true);
    const come = (p) => N.ease.out(clamp((reach - far(p.at)) / M.marks)), K = M.mark, m = N.ease.out(clamp(s.since / K.moves));
    // a place's name on a slab beside its mark, on the side away from the middle of the land; open: how far it is unrolled
    const label = (p, x, y, w, size, open, solid, colour, back) => { const H = size * 1.4, long = (pen.wide(p.name, 'semibold', size) + 2 * K.pad + H * N.SLANT) * open, left = p.at[0] > K.west && !p.right, x0 = p.under ? x - long / 2 : left ? x - w / 2 - K.gap - long : x + w / 2 + K.gap, k = H * N.SLANT / 2; if (long < 2) return; if (p.under) y += w * 0.4 + H / 2 + K.gap;
      pen.quad([[x0 + k, y - H / 2], [x0 + long + k, y - H / 2], [x0 + long - k, y + H / 2], [x0 - k, y + H / 2]], colour, solid * back); pen.clip(x0, 0, x0 + long, 1080, () => pen.text(p.name, 'semibold', size, x0 + K.pad + k, y + size * 0.35, C.paper, solid)); };
    PLACES.forEach((p, i) => { const c = come(p); if (c <= 0) return; const x = X(p.at[0]), y = Y(p.at[1]), [w, h] = p.kind === 'station' && known(p) ? K.station : [K.w, K.h];
      if (!known(p)) { pen.quad(slab(x, y, (w + 6) * c, (h + 6) * c), C.edge, a * 0.9); pen.quad(slab(x, y, w * c, h * c), C.ink, a); return; }
      pen.quad(slab(x, y, (w + 7) * c, (h + 7) * c), C.ink, a); pen.quad(slab(x, y, w * c, h * c), C.paper, a); if (p.kind === 'station') pump(pen, x, y, h * 0.74 * c, C.ink, C.paper, a);
      if (i !== s.picked) label(p, x, y, w, K.name, 1, a * c, C.ink, 0.72); });
    { const c = come(P), size = (p) => (p.kind === 'station' ? K.station : [K.w, K.h]), x = mix(X(B.at[0]), X(P.at[0]), m), y = mix(Y(B.at[1]), Y(P.at[1]), m), w = mix(size(B)[0], size(P)[0], m) * K.picked, h = mix(size(B)[1], size(P)[1], m) * K.picked;
      if (c > 0) { pen.quad(slab(x, y, (w + 9) * c, (h + 9) * c), C.paper, a); pen.quad(slab(x, y, w * c, h * c), C.mine, a); if (P.kind === 'station') pump(pen, x, y, h * 0.7 * c, C.paper, C.mine, a * m); label(P, x, y, w + 9, K.name * 1.3, m, a * c, C.mine, 1); } }
    // you: a pin over the ground, lifted over a place's mark when you are at one
    { const here = PLACES.find((p) => known(p) && far(p.at) < M.you.near), x = X(here ? here.at[0] : s.you[0]), y = Y(here ? here.at[1] : s.you[1]) - (here ? M.you.lift + (here === P ? 5 : 0) : 0), pin = (w, h, d) => pen.quad([[x - w / 2, y - h + d], [x + w / 2, y - h + d], [x, y + d], [x, y + d]], d ? C.live : C.ink, a); pin(M.you.w + 12, M.you.h + 9, 0); pin(M.you.w, M.you.h, -3); }
    // the words
    const T = M.text, up = (d) => N.ease.out(clamp((Math.min(s.since, t - 0.15) - d) / T.rise)), found = PLACES.filter(known).length;
    spaced(pen, `${found} OF ${PLACES.length} PLACES FOUND`, T.over, T.x, T.over.foot, C.dim, a * span(t, [0.15, 0.4]));
    const k = fit(pen, P.name, T.title), title = { ...T.title, size: T.title.size * k }; pen.clip(-1e4, T.title.foot - 110, 1e4, T.title.foot + 26, () => spaced(pen, P.name, title, T.x, T.title.foot + 130 * (1 - up(0)), C.paper, a));
    const km = far(P.at) / 1000, rows = [KIND[P.kind], km < 0.25 ? '' : `${km.toFixed(1)} km away`], b = up(0.06); let y = T.rows.foot; pen.text(rows[0], 'regular', T.rows.size, T.x, y, C.dim, a * b); { const w = pen.wide(rows[0], 'regular', T.rows.size); pen.text(rows[1], 'regular', T.rows.size, T.x + w + 28, y, C.dim, a * b); }
    if (P.kind === 'station') { y += T.rows.step; pump(pen, T.x + 14, y - 12, 32, C.paper, C.ink, a * b); pen.text('Fuel', 'regular', T.rows.size, T.x + 44, y, C.paper, a * b); }
    const G = M.go, here = km < 0.25, o = span(t, [0.3, 0.5]) * a; pen.quad([[G.x + G.h * N.SLANT, G.y], [G.x + G.w + G.h * N.SLANT, G.y], [G.x + G.w, G.y + G.h], [G.x, G.y + G.h]], here ? C.panel : C.act, o); pen.text(here ? 'You are here' : 'Go there', 'bold', G.size, G.x + 30, G.y + G.h / 2 + G.size * 0.35, here ? C.dim : C.ink, o); if (!here) pen.text(s.go, 'regular', M.keys.size, G.x + G.w + 28, G.y + G.h / 2 + M.keys.size * 0.35, C.dim, o);
    [`${s.next}   another place`, `${s.key}   back to the road`].forEach((w, i) => pen.text(w, 'regular', M.keys.size, T.x, M.keys.foot + i * M.keys.step, C.dim, o));
    return true;
  }

  /** The dark moment, half: half the screen's width in u. Between its closing and its opening nothing can be seen: then the car is moved. */
  function dark(pen, t, half) { const G = N.go; if (t < 0 || t >= G.open[1]) return false; const lean = 1080 * N.SLANT, L = -half - lean, all = 2 * half + 2 * lean, a = span(t, G.open), b = span(t, G.close), x0 = L + all * a, x1 = L + all * b; if (x1 > x0) { pen.quad([[x0 + lean, 0], [x1 + lean, 0], [x1, 1080], [x0, 1080]], C.ink, 1); if (b < 1 || a > 0) { const e = b < 1 ? x1 : x0; pen.quad([[e + lean - 7, 0], [e + lean + 7, 0], [e + 7, 1080], [e - 7, 1080]], C.mine, 1); } } return true; }
  return { name, note, menu, dark, known };
})();
