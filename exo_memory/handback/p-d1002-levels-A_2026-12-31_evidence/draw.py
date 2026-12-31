# py -3.14 draw.py <folder>: the four lines from above, from ways.json (draw.js): the lap, six bends large, and where across the road each is
import json, sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
W = sys.argv[1]; J = json.load(open(W + '/ways.json')); E = np.array(J['edge']); T = np.array(J['top']); N = len(T); air = np.array(J['air'])
L = E[:, 0] - E[:, 1]; wide = np.linalg.norm(L, axis=1, keepdims=True); L = L / np.maximum(wide, 1e-6); left, right = np.array(J['left']), np.array(J['right'])
C = {'top': '#2a78d6', 'easy': '#eb6834', 'amateur': '#1baf7a', 'fast': '#4a3aa7'}; INK, SOFT = '#191919', '#666666'
plt.rcParams.update({'font.family': 'Segoe UI', 'font.size': 11, 'text.color': INK, 'axes.edgecolor': '#cccccc', 'xtick.color': SOFT, 'ytick.color': SOFT})
D = {c['label']: np.array(c['d'], float) for c in J['cars']}; lap = {c['label']: c['lap'] for c in J['cars']}; pos = {k: T + L * d[:, None] for k, d in D.items()}
spread = np.max(list(D.values()), axis=0) - np.min(list(D.values()), axis=0); spread[air > 0] = 0
# six windows of 420 m: the widest, one after another with 700 m between them, in the order of the lap
S = np.convolve(np.r_[spread, spread[:420]], np.ones(420) / 420, 'valid')[:N]; wins, s = [], S.copy()
for _ in range(6):
    k = int(np.argmax(s)); wins.append(k); q = (np.arange(N) - k + N // 2) % N - N // 2; s[np.abs(q) < 700] = -1
wins.sort(); fig = plt.figure(figsize=(17, 15.5), facecolor='white'); G = fig.add_gridspec(4, 3, height_ratios=[1.25, 1, 1, .62], hspace=.2, wspace=.06, left=.05, right=.985, top=.925, bottom=.05)
def road(a, r, w=1.0):
    e = E[r]; a.fill(np.r_[e[:, 0, 0], e[::-1, 1, 0]], np.r_[e[:, 0, 2], e[::-1, 1, 2]], color='#e9e9e9', lw=0); [a.plot(e[:, i, 0], e[:, i, 2], color='#bdbdbd', lw=w) for i in (0, 1)]
a = fig.add_subplot(G[0, :]); r = np.r_[np.arange(N), 0]; a.plot(T[r, 0], T[r, 2], color='#8c8c8c', lw=2.5); a.set_aspect('equal'); a.invert_yaxis(); a.axis('off'); a.set_title('The whole lap: where the six pictures below are', loc='left', color=SOFT, fontsize=12)
for i, k in enumerate(wins):
    q = np.arange(k, k + 420) % N; a.plot(T[q, 0], T[q, 2], color=INK, lw=5, solid_capstyle='round'); m = q[210]; a.annotate('ABCDEF'[i], (T[m, 0], T[m, 2]), textcoords='offset points', xytext=(11, 9), fontsize=15, fontweight='bold')
for i, k in enumerate(wins):
    a = fig.add_subplot(G[1 + i // 3, i % 3]); q = np.arange(k, k + 420) % N; P = T[q][:, [0, 2]]; c = P.mean(0); ang = np.linalg.svd(P - c)[2][0]; R = np.array([[ang[0], ang[1]], [-ang[1], ang[0]]]); t = lambda X: (np.asarray(X)[:, [0, 2]] - c) @ R.T
    flip = np.sign(t(T[q])[-1, 0] - t(T[q])[0, 0]); e0, e1 = t(E[q, 0]) * flip, t(E[q, 1]) * flip; a.fill(np.r_[e0[:, 0], e1[::-1, 0]], np.r_[e0[:, 1], e1[::-1, 1]], color='#ececec', lw=0); a.plot(*e0.T, color='#bdbdbd', lw=1); a.plot(*e1.T, color='#bdbdbd', lw=1)
    for n in ('top', 'fast', 'amateur', 'easy'):
        a.plot(*(t(pos[n][q]) * flip).T, color=C[n], lw=2, label=f'{n}, {lap[n]:.0f} s')
    a.set_aspect('equal', adjustable='datalim'); a.invert_yaxis(); a.set_xticks([]); a.set_yticks([]); [x.set_visible(False) for x in a.spines.values()]; a.set_title(f"{'ABCDEF'[i]}   row {k} to {(k + 420) % N}, driven left to right; most apart {spread[q].max():.1f} m", loc='left', fontsize=11, color=INK)
    if i == 0: h = a.get_legend_handles_labels()
a = fig.add_subplot(G[3, :]); x = np.arange(N); mid = (right - left) / 2; half = (left + right) / 2; hide = lambda v: np.where(air > 0, np.nan, v); a.fill_between(x, hide(-half), hide(half), color='#ececec', lw=0)
for n in ('top', 'fast', 'amateur', 'easy'): a.plot(x, hide(mid + D[n]), color=C[n], lw=1.6)
a.set_xlim(0, N - 60); a.set_ylim(-17, 17); a.set_title('Metres from the middle of the road, left is up; grey is the road, the gap is the jump', loc='left', fontsize=11, color=INK); a.set_xlabel('row (about a metre each)', color=SOFT); [a.spines[z].set_visible(False) for z in ('top', 'right')]
fig.legend(*h, loc='upper right', ncol=4, frameon=False, fontsize=13, bbox_to_anchor=(.985, .985)); fig.suptitle('Four levels on Thunderhead, driven in the trial outside the game', x=.05, y=.98, ha='left', fontsize=18, fontweight='bold')
fig.savefig(W + '/four_levels.png', dpi=95)
