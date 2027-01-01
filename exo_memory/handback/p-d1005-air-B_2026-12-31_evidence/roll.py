# roll.py : the body in flight as two equations, yaw and roll, each the sum over time of what can push it; a drive left out in turn. Then both rolled together from the start to the landing
import numpy as np, itertools
Z = np.load('flights.npz', allow_pickle=True); d = np.degrees; F = []
for i, (n, a, b) in enumerate(Z['names']):
    R = Z['f%d' % i][a:b + 1]; gap = (n[:6] == 'e_d903' and 5185 < R[0, 1] < 5195) or 18000 < R[0, 1] < 18010; hop = 825 < R[0, 1] < 836
    if not (gap or hop) or np.abs(R[:, 20]).max() > 1.2: continue
    R = R[R[:, 0] > R[0, 0] + .06]; F.append((n, gap, R, n.rstrip('bg') if n[:10] in ('e_d903_ufa', 'e_d903_kmo') else n))
def cols(R):
    v, nose, yaw, pi, ro, tu, rpm, st = R[:, 6] / 100, R[:, 7], R[:, 8], R[:, 19], R[:, 20], R[:, 21], R[:, 23] / 1e4, R[:, 14]; s = np.sin(nose)
    return dict(roll_v=ro * v, pitch_rpm=pi * rpm, pitch_roll=pi * ro, yaw_v=yaw * v, yaw_pitch=yaw * pi, nose_v2=s * v * v, pitch_v=pi * v, pitch=pi, pitch_turb=pi * tu, turb=tu, turb_nose=tu * s, stick=st, yaw_rpm=yaw * rpm, one=pi * 0 + 1)
def best(col, terms, kmax, must=(), only=None):
    X, Y, W, g = [], [], [], []
    for n, gap, R, f in F:
        if only and not gap: continue
        c = cols(R); dt = np.diff(R[:, 0], prepend=R[0, 0]); k = np.arange(4, len(R), 6); X.append(np.cumsum(np.stack([c[t] for t in terms], 1) * dt[:, None], 0)[k]); Y.append(R[k, col] - R[0, col]); W.append(np.full(len(k), 1 / np.sqrt(len(k)))); g += [f] * len(k)
    X, Y, W, g = np.concatenate(X), np.concatenate(Y), np.concatenate(W), np.array(g); print('   the change itself %.2f' % d(np.sqrt(np.average(Y ** 2, weights=W ** 2)))); o = []
    for k in range(1, kmax + 1):
        for S in itertools.combinations(range(len(terms)), k):
            if not all(terms.index(m) in S for m in must): continue
            S = list(S); e = 0; ws = 0
            for u in np.unique(g): s = g != u; p = X[~s][:, S] @ np.linalg.lstsq(X[s][:, S] * W[s, None], Y[s] * W[s], rcond=None)[0]; e += ((Y[~s] - p) ** 2 * W[~s] ** 2).sum(); ws += (W[~s] ** 2).sum()
            o.append((d(np.sqrt(e / ws)), k, [terms[s] for s in S], np.round(np.linalg.lstsq(X[:, S] * W[:, None], Y * W, rcond=None)[0], 3)))
    for k in range(1, kmax + 1):
        for e, _, s, f in sorted([q for q in o if q[1] == k], key=lambda q: q[0])[:4]: print('   left %.2f  %s %s' % (e, ' + '.join(s), f))
A = list(cols(F[0][2])); print(len(F), 'flights'); print('yaw, all'); best(8, ['roll_v', 'pitch_rpm', 'pitch_roll', 'nose_v2', 'pitch_v', 'turb_nose', 'yaw_v', 'pitch_turb'], 4)
print('roll, all'); best(20, [a for a in A if a not in ('pitch_roll',)], 3); print('roll, gaps only'); best(20, [a for a in A if a not in ('pitch_roll',)], 3, only=True)
