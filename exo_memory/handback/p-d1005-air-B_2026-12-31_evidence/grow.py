# grow.py : what makes the turning grow in flight, from our flights with the whole record (gaps and long hops): the change of yaw since 0.06 s after the wheels left, as sums over time of candidates; a drive left out in turn
import numpy as np, itertools
Z = np.load('flights.npz', allow_pickle=True); X, Y, G, W, L = [], [], [], [], []
NM = 'pitch roll turb*pitch rpm*pitch nose*v2 yaw turb*nose stick rods*roll pitch*roll one'.split()
for i, (n, a, b) in enumerate(Z['names']):
    R = Z['f%d' % i][a:b + 1]; gap = (n[:6] == 'e_d903' and 5185 < R[0, 1] < 5195) or 18000 < R[0, 1] < 18010; hop = 825 < R[0, 1] < 836
    if not (gap or hop) or np.abs(R[:, 20]).max() > 1.2: continue
    R = R[R[:, 0] > R[0, 0] + .06]; t, v, nose, yaw, st, pi, ro, tu, rpm = R[:, 0], R[:, 6], R[:, 7], R[:, 8], R[:, 14], R[:, 19], R[:, 20], R[:, 21], R[:, 23] / 1e4
    c = np.stack([pi, ro, tu * pi, rpm * pi, nose * v * v / 1e4, yaw, tu * nose, st, st * ro, pi * ro, 0 * pi + 1], 1); dt = np.diff(t, prepend=t[0]); I = np.cumsum(c * dt[:, None], 0)
    k = np.arange(4, len(t), 6); X.append(I[k]); Y.append(yaw[k] - yaw[0]); G += [n] * len(k); L += [n + (' hop' if hop else ' gap')] * len(k); W.append(np.full(len(k), 1 / np.sqrt(len(k))))
X, Y, G, L, W = np.concatenate(X), np.concatenate(Y), np.array(G), np.array(L), np.concatenate(W); gap = np.char.endswith(L, 'gap'); d = np.degrees
fam = np.array([g.rstrip('bg') if g[:10] == 'e_d903_ufa' or g[:10] == 'e_d903_kmo' else g for g in G])      # the same version again is no other drive
def run(S, rows, show=True):
    x, y, w, g = X[rows][:, S], Y[rows], W[rows], fam[rows]; p = np.empty(len(y))
    for u in np.unique(g): s = g != u; p[~s] = x[~s] @ np.linalg.lstsq(x[s] * w[s, None], y[s] * w[s], rcond=None)[0]
    f = np.linalg.lstsq(x * w[:, None], y * w, rcond=None)[0]; return d(np.sqrt(np.average((y - p) ** 2, weights=w ** 2))), f, p
for nm, rows in (('gaps and hops', gap | True), ('gaps', gap)):
    print(nm, len(set(L[rows])), 'flights; the change itself %.2f deg/s' % d(np.sqrt(np.average(Y[rows] ** 2, weights=W[rows] ** 2)))); o = []
    for k in (1, 2, 3):
        for S in itertools.combinations(range(len(NM)), k): e, f, _ = run(list(S), rows); o.append((e, k, [NM[s] for s in S], np.round(f, 3)))
    for k in (1, 2, 3):
        for e, _, s, f in sorted([q for q in o if q[1] == k], key=lambda q: q[0])[:5]: print('  left %.2f  %s %s' % (e, ' + '.join(s), f))
