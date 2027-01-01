"""made.py <folder>: pictures whose right answers are known, for check.test.js"""
import json, sys
import numpy as np
import cv2
out = sys.argv[1] + '/'
rng = np.random.default_rng(3)


def save(name, p):
    cv2.imencode('.png', p)[1].tofile(out + name + '.png')


rough = cv2.GaussianBlur(rng.integers(0, 255, (400, 600, 3), np.uint8), (0, 0), 3)
rough = cv2.normalize(rough, None, 60, 200, cv2.NORM_MINMAX)
save('rough', rough)
lit = rough.copy()
lit[40:120, 60:180] = np.clip(lit[40:120, 60:180].astype(int) + 30, 0, 255)     # "rock": lighter, and nothing else
save('rock_lighter', lit)

car = np.array([[0, 60], [5, 35], [60, 30], [90, 5], [160, 5], [190, 30], [240, 35], [245, 60]], float)
def thing(ground, pts, colour=(40, 40, 190)):
    p = ground.copy()
    cv2.fillPoly(p, [np.round(pts).astype(np.int32)], colour)
    return p
plain = np.full((400, 600, 3), 230, np.uint8)
save('model', thing(plain, car * 1.9 + [70, 120]))
tall = car.copy()
tall[3:5, 1] = -25                                                                # its roof stands too high
save('model_tall', thing(plain, tall * 1.9 + [70, 160]))
save('photo', thing(cv2.GaussianBlur(rough, (0, 0), 6), car * 1.2 + [150, 190]))

white = np.full((400, 600, 3), 255, np.uint8)
draw = white.copy()
cv2.line(draw, (50, 100), (550, 100), (0, 0, 255), 3)
cv2.line(draw, (50, 300), (350, 300), (0, 0, 255), 3)                             # this one was never built
cv2.line(draw, (50, 200), (550, 200), (255, 0, 0), 3)                             # another pen: not asked about
save('drawing', draw)
built = np.zeros((400, 600, 3), np.uint8)
cv2.line(built, (50, 105), (550, 105), (255, 255, 255), 5)
save('built', built)

scene = np.full((400, 600, 3), 90, np.uint8)
for i in range(160):
    x, y = int(rng.integers(0, 560)), int(rng.integers(0, 370))
    cv2.rectangle(scene, (x, y), (x + int(rng.integers(8, 40)), y + int(rng.integers(8, 30))), tuple(int(v) for v in rng.integers(0, 255, 3)), -1)
save('before', scene)
M = np.float64([[1.01, .008, -4], [-.006, 1.008, 3], [0, 0, 1]])
after = cv2.warpPerspective(scene, M, (600, 400), borderMode=cv2.BORDER_REPLICATE)
save('only_shifted', after)
after = after.copy()
cv2.circle(after, (420, 150), 14, (255, 0, 255), -1)
save('shifted_and_changed', after)

save('view', rough)
at = np.array([[0, 0, 0], [4.6, 0, 0], [4.6, 1.4, 0], [0, 1.4, 0], [0, 0, 1.8], [4.6, 0, 1.8], [2, 1.9, .9]])
pos, aim, fov = np.array([9., 2.2, 7.]), np.array([2.2, .7, .9]), 34.
z = (aim - pos) / np.linalg.norm(aim - pos); x = np.cross(z, [0, 1, 0]); x /= np.linalg.norm(x); y = np.cross(z, x)
c = (at - pos) @ np.array([x, y, z]).T
f = 200 / np.tan(np.radians(fov / 2))
uv = np.c_[f * c[:, 0] / c[:, 2] + 300, f * c[:, 1] / c[:, 2] + 200] / [600, 400]
print(json.dumps({'spots': ';'.join('%g,%g,%g>%.5f,%.5f' % (*a, *b) for a, b in zip(at, uv))}))
