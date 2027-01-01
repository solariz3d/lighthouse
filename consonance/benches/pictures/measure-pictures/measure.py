"""measure.py <ask.json>: two pictures measured against each other. Prints the figures, writes one sheet and the same figures as json.
The pictures are only read. run.js writes the ask and checks the settings."""
import json, sys
import numpy as np
try:
    import cv2
except ImportError:
    sys.exit('OpenCV is not in this Python: python -m pip install opencv-python-headless==5.1.0.95')

ORANGE, TEAL, WHITE, INK = (30, 110, 255), (200, 180, 20), (240, 240, 240), (26, 24, 24)   # blue, green, red


def stop(why):
    sys.exit(why)


def read(file):
    try:
        raw = np.fromfile(file, np.uint8)
    except OSError as e:
        stop(f'{file} could not be read: {e}')
    p = cv2.imdecode(raw, cv2.IMREAD_UNCHANGED) if raw.size else None
    if p is None:
        stop('not a picture: ' + file)
    if p.dtype != np.uint8:
        p = (p / 257).astype(np.uint8) if p.dtype == np.uint16 else stop('not a picture of 8 or 16 bits: ' + file)
    alpha = p[..., 3] if p.ndim == 3 and p.shape[2] == 4 else None
    return (cv2.cvtColor(p, cv2.COLOR_GRAY2BGR) if p.ndim == 2 else p[..., :3].copy()), alpha


def write(file, p):
    ok, raw = cv2.imencode('.' + file.rsplit('.', 1)[-1], p)
    if not ok:
        stop('could not write ' + file)
    raw.tofile(file)


def fit(p, w, h):
    return cv2.resize(p, (max(1, w), max(1, h)), interpolation=cv2.INTER_AREA if w < p.shape[1] else cv2.INTER_LINEAR)


def words(p, at, text, size=.55, colour=WHITE):
    cv2.putText(p, text, at, cv2.FONT_HERSHEY_SIMPLEX, size, INK, 4, cv2.LINE_AA)
    cv2.putText(p, text, at, cv2.FONT_HERSHEY_SIMPLEX, size, colour, 1, cv2.LINE_AA)


def sheet(file, panels, high=620):
    """panels in one row, all equally high, the words above each."""
    row = []
    for text, p in panels:
        q = fit(p, round(p.shape[1] * high / p.shape[0]), high)
        top = np.full((34, q.shape[1], 3), INK, np.uint8)
        words(top, (8, 23), text)
        row += [np.vstack([top, q]), np.full((high + 34, 8, 3), INK, np.uint8)]
    write(file, np.hstack(row[:-1]))


def finer(a, b, M):
    """marks sit a dot off, and worse at the corners: the whole pictures settle the rest. Kept only where it does bring them closer."""
    k = min(1, 1400 / max(*a.shape[:2], *b.shape[:2]))
    ga, gb = (cv2.cvtColor(fit(x, round(x.shape[1] * k), round(x.shape[0] * k)), cv2.COLOR_BGR2GRAY) for x in (a, b))
    S = np.diag([k, k, 1.])
    back = S @ np.linalg.inv(M) @ np.linalg.inv(S)
    try:
        _, W = cv2.findTransformECC(gb, ga, (back / back[2, 2]).astype(np.float32), cv2.MOTION_HOMOGRAPHY, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-6), None, 5)
    except cv2.error as e:
        print('not settled finer than the marks: ' + str(e).strip().splitlines()[-1][:120])
        return M
    N = np.linalg.inv(np.linalg.inv(S) @ W.astype(np.float64) @ S)

    def off(T):
        full = np.full(a.shape[:2], 255, np.uint8)
        size = (b.shape[1], b.shape[0])
        d = np.abs(cv2.warpPerspective(a, T, size).astype(int) - b).max(2)[cv2.warpPerspective(full, T, size) == 255]
        return float(d.mean()) if d.size else 255.
    return N if off(N) < off(M) else M


def line_up(a, b, how, pairs):
    """the first picture laid onto the second -> (the first as the second's camera saw it, where it has anything to show, a word on it)"""
    h, w = b.shape[:2]
    whole = np.full(a.shape[:2], 255, np.uint8)
    if how == 'no':
        if a.shape != b.shape:
            stop(f'the pictures are {a.shape[1]} x {a.shape[0]} and {w} x {h}: one camera gives one size; else line-up itself or points')
        return a, whole, ''
    if how == 'points':
        p = np.array(pairs, np.float64)
        src, dst = p[:, :2] * [a.shape[1], a.shape[0]], p[:, 2:] * [w, h]
        M, kept = cv2.findHomography(src, dst, 0), len(p)
    else:
        orb = cv2.ORB_create(4000)
        (ka, da), (kb, db) = (orb.detectAndCompute(cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), None) for x in (a, b))
        m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db) if da is not None and db is not None else []
        if len(m) < 12:
            stop('the two pictures share too few marks to be lined up by themselves; give points')
        src, dst = np.float64([ka[i.queryIdx].pt for i in m]), np.float64([kb[i.trainIdx].pt for i in m])
        M, ok = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)
        kept = int(ok.sum()) if ok is not None else 0
        if M is None or kept < 12 or kept < .15 * len(m):
            stop(f'the two pictures could not be lined up by themselves ({kept} of {len(m)} marks agree); give points')
        M = finer(a, b, M)
    if M is None:
        stop('points: these do not fix a view; take four or more, no three in one line')
    off = np.linalg.norm(cv2.perspectiveTransform(src[:, None], M)[:, 0] - dst, axis=1)
    off = float(np.median(off if how == 'points' else off[ok.ravel() > 0]))
    return cv2.warpPerspective(a, M, (w, h)), cv2.warpPerspective(whole, M, (w, h)), f'lined up by {kept} marks, {off:.1f} dots off in the middle'


def lab(p):
    """L 0 black to 100 white, a green to red, b blue to yellow"""
    return cv2.cvtColor(p.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)


def tell(d):
    out = [f'{abs(d[0]):.1f} {"lighter" if d[0] > 0 else "darker"}']
    if abs(d[1]) >= 1:
        out.append(f'{abs(d[1]):.1f} {"redder" if d[1] > 0 else "greener"}')
    if abs(d[2]) >= 1:
        out.append(f'{abs(d[2]):.1f} {"yellower" if d[2] > 0 else "bluer"}')
    return ', '.join(out)


def areas(q, A, B, out):
    """mean light and colour, area by area. Shares of each picture, so the two need not be of one size."""
    la, lb = lab(A), lab(B)

    def mean(l, r):
        h, w = l.shape[:2]
        x0, y0 = int(r[0] * w), int(r[1] * h)
        return l[y0:max(y0 + 1, round((r[1] + r[3]) * h)), x0:max(x0 + 1, round((r[0] + r[2]) * w))].mean((0, 1))
    named = q['areas'] or [{'name': f'{"abcdefghijkl"[x]}{y + 1}', 'at': [x / 12, y / 7, 1 / 12, 1 / 7]} for y in range(7) for x in range(12)]
    whole = mean(lb, [0, 0, 1, 1]) - mean(la, [0, 0, 1, 1])
    rows = []
    for n in named:
        d = mean(lb, n['at']) - mean(la, n['at'])
        rows.append({'name': n['name'], 'at': n['at'], 'first': mean(la, n['at']).round(1).tolist(), 'second': mean(lb, n['at']).round(1).tolist(), 'by': d.round(1).tolist(), 'far': round(float(np.linalg.norm(d)), 1)})
    rows.sort(key=lambda r: -r['far'])
    print(f'the whole picture: the second is {tell(whole)}')
    for r in rows[:len(q['areas']) or 8]:
        print(f'{r["name"]}: the second is {tell(r["by"])} (light {r["first"][0]:.0f} to {r["second"][0]:.0f} of 100)')
    drawn = []
    for p in (A, B):
        p = fit(p, round(p.shape[1] * 620 / p.shape[0]), 620)
        for r in rows if q['areas'] else rows[:8]:
            x, y, w, h = (round(v * s) for v, s in zip(r['at'], (p.shape[1], 620) * 2))
            cv2.rectangle(p, (x, y), (x + w, y + h), ORANGE if r['by'][0] > 0 else TEAL, 2)
            words(p, (x + 4, y + 18), r['name'])
        drawn.append(p)
    sheet(out, [('first', drawn[0]), ('second; orange: lighter here, teal: darker', drawn[1])])
    return {'whole': whole.round(1).tolist(), 'areas': rows}


def cut_out(p, alpha, box, which):
    """the thing's own shape: from a see-through ground, from a box drawn round it, or from a plain ground"""
    h, w = p.shape[:2]
    if alpha is not None and (alpha < 128).any():
        m = (alpha >= 128).astype(np.uint8)
    elif box:
        k = min(1, 900 / max(h, w))
        s = fit(p, round(w * k), round(h * k))
        r = tuple(int(round(v * n)) for v, n in zip(box, (s.shape[1], s.shape[0]) * 2))
        g = np.zeros(s.shape[:2], np.uint8)
        cv2.setRNGSeed(1)
        cv2.grabCut(s, g, r, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_RECT)
        m = cv2.resize(((g == 1) | (g == 3)).astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST)
    else:
        rim = np.concatenate([p[:4].reshape(-1, 3), p[-4:].reshape(-1, 3), p[:, :4].reshape(-1, 3), p[:, -4:].reshape(-1, 3)]).astype(int)
        ground = np.median(rim, 0)
        if (np.abs(rim - ground).max(1) > 24).mean() > .05:
            stop(f'the {which} picture has no plain ground to cut the thing from: give {which}-box, a box round it')
        m = (np.abs(p.astype(int) - ground).max(2) > 24).astype(np.uint8)
    n, lab_, st, _ = cv2.connectedComponentsWithStats(m)
    if n < 2:
        stop(f'nothing stands out in the {which} picture')
    big = st[1:, 4].max()
    return np.isin(lab_, 1 + np.flatnonzero(st[1:, 4] >= .02 * big)).astype(np.uint8)


def same_part(a, b):
    both = np.logical_or(a, b).sum()
    return float(np.logical_and(a, b).sum() / both) if both else 0.


def put(m, s, dx, dy, w, h, soft=cv2.INTER_NEAREST):
    return cv2.warpAffine(m, np.float64([[s, 0, dx], [0, s, dy]]), (w, h), flags=soft)


def outline(q, A, alA, B, alB, out):
    """the first is the reference. One size and one place are taken out (never a stretch or a turn), so what is left is shape."""
    ma, mb = cut_out(A, alA, q['firstBox'], 'first'), cut_out(B, alB, q['secondBox'], 'second')
    h, w = mb.shape
    s, dx, dy = 1., 0., 0.
    if q['lineUp'] == 'no':
        if ma.shape != mb.shape:
            stop('the pictures are not of one size: line-up size')
    else:
        k = 300 / max(h, w)
        sb = (cv2.resize(mb, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) > 0).astype(np.uint8)
        (ya, xa), (yb, xb) = np.nonzero(ma), np.nonzero(sb)
        s = float(np.sqrt(len(xb) / len(xa)))
        dx, dy = xb.mean() - s * xa.mean(), yb.mean() - s * ya.mean()
        ca = np.array([xa.mean(), ya.mean()])

        def good(v):
            return same_part(put(ma, *v, sb.shape[1], sb.shape[0]), sb)
        best, step = good((s, dx, dy)), np.array([.06, 6., 6.])
        while step[1] > .2:
            moved = False
            for i in range(3):
                for sign in (1, -1):
                    v = [s, dx, dy]
                    if i == 0:   # larger or smaller about its own middle
                        v[0] = s * (1 + sign * step[0]); v[1] -= (v[0] - s) * ca[0]; v[2] -= (v[0] - s) * ca[1]
                    else:
                        v[i] += sign * step[i]
                    g = good(v)
                    if g > best + 1e-6:
                        (s, dx, dy), best, moved = v, g, True
            if not moved:
                step = step / 2
        s, dx, dy = s / k, dx / k, dy / k
    pa, pic = put(ma, s, dx, dy, w, h), put(A, s, dx, dy, w, h, cv2.INTER_LINEAR)

    def shape(m):
        y, x = np.nonzero(m)
        return (x.max() - x.min() + 1) / (y.max() - y.min() + 1)
    iou, wa, wb = same_part(pa, mb), shape(ma), shape(mb)
    y, x = np.nonzero(pa | mb)
    size = max(np.ptp(x), np.ptp(y)) + 1
    print(f'the two shapes share {100 * iou:.1f} %; wide to high: first {wa:.2f}, second {wb:.2f} ({100 * (wb / wa - 1):+.0f} %)')
    places = []
    r = max(1, round(size / 250))
    for what, m in (('sticks out', mb & ~pa & 1), ('is missing', pa & ~mb & 1)):
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2 * r + 1,) * 2, np.uint8))
        n, _, st, _ = cv2.connectedComponentsWithStats(m)
        deep = cv2.distanceTransform(m, cv2.DIST_L2, 3)
        for i in range(1, n):
            bx, by, bw, bh, area = (int(v) for v in st[i])
            places.append({'the second': what, 'at': [bx, by, bw, bh], 'share': round(100 * area / int(ma.sum() * s * s), 2), 'deep': round(200 * float(deep[by:by + bh, bx:bx + bw].max()) / size, 1)})
    places.sort(key=lambda p: -p['share'])
    places = places[:6]
    over = (B * .35).astype(np.uint8)
    over[(pa & ~mb & 1) > 0], over[(mb & ~pa & 1) > 0] = TEAL, ORANGE
    for i, p in enumerate(places, 1):
        bx, by, bw, bh = p['at']
        say = [('left', 'middle', 'right')[min(2, int(3 * (bx + bw / 2 - x.min()) / (np.ptp(x) + 1)))], ('top', 'middle', 'bottom')[min(2, int(3 * (by + bh / 2 - y.min()) / (np.ptp(y) + 1)))]]
        p['where'] = ' '.join(reversed(say))
        print(f'{i}. {p["where"]}: the second {p["the second"]}, {p["share"]} % of the thing, {p["deep"]} % of its length deep')
        words(over, (max(0, bx), max(18, by - 4)), str(i), max(.6, w / 1600))
    sheet(out, [('first, laid in place', pic), ('second', B), ('orange: the second sticks out, teal: it is missing', over)])
    return {'shared': round(iou, 4), 'wideToHigh': [round(wa, 3), round(wb, 3)], 'places': places}


def pen(p, alpha, colour, near, which):
    """the dots of a drawn line: near the colour that is named, or whatever is not the ground"""
    if colour:
        want = lab(np.uint8([[colour[::-1]]]))[0, 0]
        m = np.linalg.norm(lab(p) - want, axis=2) < near
    elif alpha is not None and (alpha < 128).any():
        m = alpha >= 128
    else:
        m = np.abs(p.astype(int) - np.median(p.reshape(-1, 3), 0)).max(2) > 40
    if not m.any():
        stop(f'no line found in the {which} picture; give {which}-colour')
    return m.astype(np.uint8)


def lines(q, A, alA, B, alB, out):
    """a drawing (first) over what is built (second): which stretches of the drawing have nothing built near them"""
    if alA is not None:
        A[alA < 128] = 255
    a, seen, said = line_up(A, B, q['lineUp'], q['points'])
    if said:
        print(said)
    ma, mb = pen(a, alA if q['lineUp'] == 'no' else None, q['firstColour'], 30, 'first') & (seen > 127), pen(B, alB, q['secondColour'], 30, 'second')
    far = cv2.distanceTransform(1 - mb, cv2.DIST_L2, 5)
    lone = ma & (far > q['near'])
    share = 100 * float(lone.sum() / max(1, ma.sum()))
    k = 2 * max(2, round(q['near'] / 2)) + 1
    n, _, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(lone, np.ones((k, k), np.uint8)))
    places = []
    for i in range(1, n):
        x, y, w, h = (int(v) for v in st[i][:4])
        box = lone[y:y + h, x:x + w] > 0
        places.append({'at': [x, y, w, h], 'dots': int(box.sum()), 'off': round(float(far[y:y + h, x:x + w][box].max()), 1)})
    places = sorted((p for p in places if p['dots'] >= max(8, q['near'])), key=lambda p: -p['dots'])
    print(f'{share:.1f} % of the drawing has nothing built within {q["near"]:g} dots, in {len(places)} places; the middle of it lies {float(np.median(far[ma > 0])):.1f} dots off')
    over = (B * .45).astype(np.uint8)
    over[ma > 0] = TEAL
    over[lone > 0] = ORANGE
    for i, p in enumerate(places[:12], 1):
        x, y, w, h = p['at']
        print(f'{i}. nothing near it at {x + w // 2}, {y + h // 2}, {w} x {h} dots, up to {p["off"]} off')
        cv2.rectangle(over, (x, y), (x + w, y + h), ORANGE, 1)
        words(over, (x, max(18, y - 4)), str(i))
    sheet(out, [('the drawing', a), ('what is built', B), ('teal: built, orange: nothing near it', over)], 900)
    return {'lone': round(share, 2), 'places': places}


def changed(q, A, B, out):
    """before and after, the camera's own shift taken out first: where is anything else"""
    a, seen, said = line_up(A, B, q['lineUp'], q['points'])
    if said:
        print(said)
    fa, fb = (cv2.GaussianBlur(x, (0, 0), 1.2).astype(int) for x in (a, B))
    # an edge that fell a dot to the side is no change: each dot may find its like among its neighbours
    k = np.ones((5, 5), np.uint8)
    lo, hi = cv2.erode(fa.astype(np.uint8), k).astype(int), cv2.dilate(fa.astype(np.uint8), k).astype(int)
    d = np.maximum(np.maximum(lo - fb, fb - hi), 0).max(2)
    d[cv2.erode(seen, np.ones((9, 9), np.uint8), borderValue=255) < 255] = 0   # the rim the first never saw
    m = (d > 10).astype(np.uint8)
    n, _, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((25, 25), np.uint8)))
    places = []
    for i in range(1, n):
        x, y, w, h = (int(v) for v in st[i][:4])
        dots = int(m[y:y + h, x:x + w].sum())
        if dots >= 12:
            places.append({'at': [x, y, w, h], 'dots': dots, 'most': int(d[y:y + h, x:x + w].max())})
    places.sort(key=lambda p: -p['dots'])
    print(f'{100 * float(m.mean()):.2f} % of the picture changed, in {len(places)} places')
    over = (B * .4).astype(np.uint8)
    over[m > 0] = ORANGE
    for i, p in enumerate(places[:10], 1):
        x, y, w, h = p['at']
        print(f'{i}. at {x + w // 2}, {y + h // 2}: {w} x {h} dots, by up to {p["most"]} of 255')
        cv2.rectangle(over, (x, y), (x + w, y + h), WHITE, 1)
        words(over, (x, max(18, y - 4)), str(i))
    sheet(out, [('first', a), ('second', B), ('orange: changed', over)])
    return {'share': round(100 * float(m.mean()), 3), 'places': places}


def camera(q, A, out):
    """where a photograph was taken from: spots of the model (x,y,z, y up) and where each is seen -> a camera to draw the model with"""
    h, w = A.shape[:2]
    p = np.array(q['spots'], np.float64)
    at, seen = p[:, :3].copy(), p[:, 3:] * [w, h]   # OpenCV takes no slices
    best = None

    def try_(fov):
        f = h / 2 / np.tan(np.radians(fov) / 2)
        K = np.float64([[f, 0, w / 2], [0, f, h / 2], [0, 0, 1]])
        ok, r, t = cv2.solvePnP(at, seen, K, None, flags=cv2.SOLVEPNP_SQPNP)
        if not ok:
            return None
        r, t = cv2.solvePnPRefineLM(at, seen, K, None, r, t)
        got = cv2.projectPoints(at, r, t, K, None)[0][:, 0]
        R = cv2.Rodrigues(r)[0]
        if ((R @ at.T + t)[2] <= 0).any():
            return None
        return float(np.sqrt(((got - seen) ** 2).sum(1).mean())), fov, R, t, got
    for grid in (np.geomspace(4, 110, 70), None, None):
        if grid is None:
            grid = np.linspace(best[1] * .95, best[1] * 1.05, 41) if best else []
        for fov in grid:
            g = try_(float(fov))
            if g and (best is None or g[0] < best[0]):
                best = g
    if best is None:
        stop('no camera sees these spots so; is y up, and is each pair the same spot?')
    off, fov, R, t, got = best
    pos, look, up = (-R.T @ t).ravel(), R[2], -R[1]
    dist = float(np.linalg.norm(at.mean(0) - pos))
    print(f'the camera stands at {", ".join(f"{v:.3f}" for v in pos)}, looks at {", ".join(f"{v:.3f}" for v in pos + look * dist)}, up {", ".join(f"{v:.3f}" for v in up)}, {fov:.1f} degrees high; the spots fall {off:.1f} dots off of {w} x {h}')
    if off > .01 * max(w, h):
        print('NOT TO BE TRUSTED: more than 1 % of the picture off. A spot is paired wrongly, or the model is not of this shape')
    pic = A.copy()
    for s, g in zip(seen, got):
        cv2.circle(pic, tuple(int(round(v)) for v in s), max(4, w // 200), TEAL, 2)
        cv2.drawMarker(pic, tuple(int(round(v)) for v in g), ORANGE, cv2.MARKER_CROSS, max(8, w // 100), 2)
    sheet(out, [('teal: where the spot is seen, orange: where this camera puts it', pic)], 900)
    return {'position': pos.tolist(), 'target': (pos + look * dist).tolist(), 'up': up.tolist(), 'fov': fov, 'off': off}


def main():
    with open(sys.argv[1], encoding='utf-8') as f:
        q = json.load(f)
    A, alA = read(q['first'])
    B, alB = read(q['second']) if q['second'] else (None, None)
    if q['part']:   # the same part of both
        def part(p):
            x, y, w, h = (round(v * n) for v, n in zip(q['part'], (p.shape[1], p.shape[0]) * 2))
            return p[y:y + max(1, h), x:x + max(1, w)].copy()
        A, B = part(A), part(B)
        alA, alB = (part(v) if v is not None else None for v in (alA, alB))
    way = q['way']
    got = (areas(q, A, B, q['sheet']) if way == 'areas' else outline(q, A, alA, B, alB, q['sheet']) if way == 'outline' else lines(q, A, alA, B, alB, q['sheet'])
           if way == 'lines' else changed(q, A, B, q['sheet']) if way == 'changed' else camera(q, A, q['sheet']))
    with open(q['figures'], 'w', encoding='utf-8') as f:
        json.dump({'way': way, 'first': q['first'], 'second': q['second'], **got}, f, indent=1)


main()
