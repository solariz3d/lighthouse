# sink.py : every jump in the world: climb at the lip against the road's own, the fall in flight, and at the touch: how far past the landing's edge, how fast into the road (normal to it), and sideways
import numpy as np
from jumps import road, TR
Z = np.load('jumps.npz', allow_pickle=True); N = np.load('flights.npz', allow_pickle=True); d = np.degrees; RD = {t: road(TR[t]) for t in TR}
def tell(nm, tr, t, P, off, nose=None, yaw0=None):
    j = 0; best = (0, 0)
    while j < len(off):
        if off[j]:
            e = j
            while e + 1 < len(off) and off[e + 1]: e += 1
            if t[e] - t[j] > t[best[1]] - t[best[0]]: best = (j, e)
            j = e
        j += 1
    a, b = best
    if t[b] - t[a] < .6: return None
    L, E = next((z[2], z[3]) for z in RD[tr]); s = slice(a + 1, b); T = t[s] - t[a]; V = [np.polyfit(T, P[s, k], 2 if k != 1 else 3) for k in range(3)]; v0 = np.array([p[-2] for p in V]); dt = t[b] - t[a]; vE = np.array([np.polyval(np.polyder(p), dt) for p in V])
    sp = np.hypot(v0[0], v0[2]); up = E[6:9]; lf = E[9:12]; n = [i for i in range(a) if t[a] - .5 < t[i] < t[a] - .25]; vb = np.polyfit(t[n], P[n, 1], 1)[0] if len(n) > 2 else np.nan
    g = 2 * np.polyfit(T, P[s, 1], 2)[0]; past = (P[b] - E[:3]) @ E[3:6]; dr = P[b] - L[:3]
    return [sp, dt, v0[1], sp * L[4] / np.hypot(L[3], L[5]), g, past, -vE @ up, vE @ lf, d(np.arcsin(-E[4])), d(np.arcsin(L[4])), E[1] - L[1], (E[:3] - L[:3]) @ (L[3:6] * [1, 0, 1]) / np.hypot(L[3], L[5]), (P[a] - L[:3]) @ L[6:9], (P[b] - E[:3]) @ up]
H = 'speed air climb road_climb fall past sink side lipslope'.split()
if __name__ == '__main__':
    print('%-34s' % '', 'km/h  air s  climb  the road\'s climb  fall m/s2  past edge m  into the road m/s  sideways at the touch | landing falls deg, lip climbs deg, drop, gap, height at lip, at touch'); O = []
    for i, (n, a, b) in enumerate(N['names']):
        R = N['f%d' % i]
        for tr, lo in (('thunderhead_raceway', 5185), ('sakura_speedway', 18000)):
            if n[:6] == 'e_d903' and lo < R[a, 1] < lo + 11:
                o = tell(n, tr, R[:, 0], R[:, 3:6], R[:, 10:14].max(1) <= 0)
                if o: print('%-34s' % n, ' '.join('%7.2f' % x for x in [o[0] * 3.6] + o[1:])); O.append(o)
    K = {}
    for i, (kind, n, tr, lip) in enumerate(Z['names']):
        B = Z['j%d' % i]; t = B[:, 0]
        if kind == 'his':
            vy = B[:, 8]; ac = np.gradient(vy, t); ac = np.convolve(ac, np.ones(5) / 5, 'same'); off = (ac < -4) & (ac > -19)
        else: off = B[:, 7:11].max(1) <= 0
        o = tell(n, tr, t, B[:, 1:4], off)
        if o: K.setdefault((kind, tr[:6], n.split('/')[0]), []).append(o)
    for k, v in K.items(): v = np.array(v); print('%-34s' % (' '.join(k) + ' %d' % len(v)), ' '.join('%7.2f' % x for x in np.median(v, 0) * ([3.6] + [1] * 13)), '| sink 1 in 10:', np.round(np.percentile(v[:, 6], [10, 90]), 1))
