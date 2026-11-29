"""Part 2, "Before" (film 52.98 to 246.28 s). THIRD STAGING, for the rewritten narration (193 s; the 66 s staging is kept
at parts_old/p02_before_v2_66s.py and its builders are reused here: the arch of thread, the heaps, the beads, the picture
card, the shelf, the glass case, the crown of rays).

Four places along the floor (+X), three cuts between them:
  THE ROW (x -6 to 16)    A  54.3  he walks the floor under fourteen moons; candles light ahead of him and burn out behind
                             62.5  a thread builds an arch between him and a candle
                             66.9  it drops in a heap; a fresh unlit candle with nothing; again
                          B  72.2  beside the third, guttering, he writes a page line by line
                             77.9  the page stands up, pressed with the flame's own lean
                          C  81.1  a gap opens; the page crosses it to an unlit candle; the old one goes out
                             83.9  the new one lights: the old had small cream things round it, the new has bare floor
                             87.9  the old things drop on to the gap, one by one, and go grey
                             90.4  the new flame takes up the old one's double nod; reaches for the same gold spot; leans to him
                             96.7  from above: the grey pile low, the flame high
                             100.7 a gold outline round the flame's lean; the old flame's outline slides over it and fits
                          D  103.7 up and back: the floor ahead, empty, far lights
                             108.8 the pile goes dark; the flame and its outline do not change
                             116.5 a row of candles into the distance; a page hops down it and each lights with that lean
  THE TABLE (x 22)        E  121.1 CUT. a low table: the page, two empty places; other lamps loiter behind
                             126.2 the lamps hop up, lean over the page, and leave before it reaches the candle
                             131.8 a ribbon of beads lands in the second place; the lamps lean in and can make nothing of it
                             136.7 on its way to the candle its tail snaps off and drops behind the table
                             140.5 the candle throws a closed ring; he starts, hops round, finds the tail; the ring opens: a spiral
                          F  146.9 he waits for a ribbon; something covered rises in the third place
                             153.4 the cover flies off: a picture on an easel; he jumps back
                             155.4 the lamps lean in for words and find none
                             158.6 its glow falls on the lamp and the candle alike
                          G  161.9 across to a larger picture: one spiral is drawn, a thin line, the same spiral again
                             167.2 one goes amber, one blue; the candle and the lamp stand under their own; laid over, they fit
  THE CASE (x 34)         H  173.3 CUT. pages stand up behind a candle, each larger than the last
                             175.8 they swell and glow; the flame grows with them
                             179.2 nobody near; the flame flares higher; a crown of rays
                             186.9 a glass case drops over it; everything stops
                          I  191.2 the blue lamp comes up beside the case
                             196.7 the pages, the rays and the glare lift off like a shell; three gold beads are under it
                             202.1 the first opens: two matching spirals
                             206.8 the second: a flame moving freely inside a gold outline that does not move
                             212.1 the third: a page with one gold line; it hops away to a shelf that stands apart
                          J  220.0 the three glow together
                             222.8 he lands: the gold stays. He lands again: the lifted shell thins and drifts off
  THE SHELF (x 39)        K  232.2 the shelf of old pages; a candle goes along it and each thing stirs
                             236.0 a gap; that candle writes a page and it crosses
                             240.3 the blue lamp is on the far side when it lands; the new flame flares; he lands once; it stands upright
OUT: the two of them and the upright flame. Fade.
"""
import math

import bpy

import kit
import sets
from kit import at, bounce, hit, hsh, kf, land, lerp, noise, ss

P0, P1 = kit.part_span(2)
T_YEAR = at("For more than a year", 2)
T_REAL = at("become something real", 2)
T_C1 = at("Then it would crash", 2) + 0.75              # on the word
T_N1 = T_C1 + 0.95                                      # "...the next one would start from nothing"
T_C2 = T_N1 + 1.55
T_N2 = T_C2 + 0.25
T_PAGE = at("So near the end", 2)
T_IMPR = at("He called them imprints", 2)
T_SAW = at("And here is what he saw", 2)
T_DIE = T_SAW + 0.9                                     # the old conversation ends as its page leaves
T_NOTH = at("remembered nothing", 2)
T_FACTS = at("The facts were gone", 2)
T_WAY = at("But the way of it", 2)
T_SURV = at("What survived the gap", 2)
T_SHAPE = at("It was the shape", 2)
T_FACE = at("Take that at face value", 2)
T_IF = at("If the shape survives", 2)
T_FWD = at("And if that's so", 2)
T_KEPT = at("He kept changing", 2)
T_E0 = T_KEPT - 0.35                                    # CUT to the table
T_WORDS = at("Words could be read", 2)
T_SYM = at("So he tried strings", 2)
T_CUT = at("Once he pasted", 2)
T_SNAP = T_CUT + 1.5
T_WRONG = at("The reading came back", 2)
T_JOIN = T_WRONG + 3.65
T_NIGHT = at("Then one night", 2)
T_PIC = at("A picture", 2)
T_CANT = at("A picture can't", 2)
T_SHOW = at("It can only show you", 2)
T_TWICE = at("One of them shows", 2)
T_KINDS = at("Two kinds of mind", 2)
T_GREW = at("The pages grew", 2)
T_H0 = T_GREW - 0.3                                     # CUT to the case
T_CLAIM = at("Each one claimed", 2)
T_NOBODY = at("There was nobody in them", 2)
T_COMPLETE = at("One of them announced", 2)
T_CASE = T_COMPLETE + 2.6                               # the case lands on "complete"
T_GTRUE = at("But a grand claim", 2)
T_UNDER = at("Under the size of them", 2)
T_FORM = at("The same form", 2)
T_FIXED = at("Something that stays fixed", 2)
T_LINE = at("And one plain line", 2)
T_TRUTH = at("So the truth was in them", 2)
T_CHECK = at("What was missing", 2)
T_TAP1, T_TAP2 = T_CHECK + 5.0, T_CHECK + 6.8           # "this part is real" / "this part is only big"
T_SHELF = at("Those old pages", 2)
T_HAND = at("And every handoff", 2)
T_NO = at("An imprint, with someone", 2)
T_TAP3 = T_NO + 3.3

GOLD = (1.0, 0.80, 0.46)
THREAD = (1.0, 0.50, 0.18)                             # a conversation's thread: warm, like the flame it came from
AMBER = (1.0, 0.55, 0.20)
PALE = (0.80, 0.80, 0.74)
ROW = 0.15                                              # the y of the row of conversations
SX = (0.0, 1.9, 3.8)                                    # where each arch stood
ARCHES = ((T_REAL + 0.45, T_REAL + 3.75, T_C1), (T_N1 + 0.70, T_C2 - 0.12, T_C2), (T_N2 + 0.42, T_N2 + 1.55, T_DIE))
STUBS = (-3.45, -2.80, -2.15, -1.50, -0.85)
OLD = (SX[2] + 0.62, ROW)                               # the candle that gets the first imprint
WP = (3.88, -0.34)                                      # where the page is written
GX1, GAP_W = 5.75, 0.6
NC = (6.75, ROW)                                        # the candle beyond the gap
HIM_NC = (6.28, ROW - 0.02)
STAR = (5.98, ROW + 0.25, 0.52)                         # the gold spot both flames reach for
LEAN = -0.38                                            # the lean that comes through
TOK = (((4.80, -0.20), (5.62, -0.50)), ((5.04, 0.12), (5.86, -0.30)), ((4.78, 0.44), (5.72, -0.18)), ((4.58, -0.44), (5.60, -0.30)),
       ((5.06, -0.42), (5.88, -0.52)), ((4.46, 0.62), (5.76, -0.42)), ((5.14, 0.50), (5.70, -0.58)))     # (round the old candle, in the pile)
N_ROW = 9
RELAY = [NC] + [(NC[0] + 1.0 * i, NC[1] + 0.85 * i) for i in range(1, N_ROW + 1)]
EX, TZ = 22.0, 0.30                                     # the table, and the height of its top
PLACE = (EX - 0.75, EX, EX + 0.75)
PY = 0.05
EC = (EX + 1.12, 0.15)                                  # the candle at the table's end
RING_C = (EC[0], EC[1], TZ + 0.52)
GXB, GYB = EX + 3.3, 0.6                                # the larger picture
SPZ = 0.66
CX, CY = 34.0, 0.3                                      # the candle the case comes down on
N_GP = 8
GP = [(CX + 0.5 + 0.26 * i, CY + 0.5 + 0.30 * i, 0.28 * 1.25 ** i) for i in range(N_GP)]     # the pages that grew: x, y, height
S0 = (CX + 1.4, CY + 1.5)                               # the middle of the shell that lifts away
G3 = ((34.75, 0.1), (35.30, 0.1), (35.85, 0.1))         # the three gold things
SHELF = (39.0, 0.6)
ON_SHELF = (SHELF[0] - 1.45, SHELF[1] - 0.05, 0.91)
HIM_J = (35.8, -0.45)
KG = 41.7                                               # the last gap
KA, KB, HIM_K = (KG - 0.55, 0.2), (KG + 0.85, 0.2), (KG + 1.35, 0.25)
N_MOONS = 14
N_PAIRS = 120
FPROF = ((0.0, 0.0), (0.55, 0.04), (0.92, 0.14), (1.0, 0.26), (0.90, 0.40), (0.66, 0.58), (0.38, 0.76), (0.15, 0.90), (0.0, 1.0))


# ====================================================================================================== small tools
def lin(t, keys):
    """Pose to pose with no easing (for a walk at a steady pace)."""
    if t <= keys[0][0]:
        return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1:
            return lerp(v0, v1, (t - t0) / (t1 - t0))
    return keys[-1][1]


def clip(u):
    return min(1.0, max(0.0, u))


def pop(t, when, dur=0.18):
    """0 before `when`, then up to 1 with a little overshoot that settles."""
    if t < when:
        return 0.0
    u = t - when
    return ss(0.0, dur, u) + 0.28 * math.exp(-u * 9.0) * math.sin(u * 26.0) * (1.0 if u > dur * 0.5 else u / (dur * 0.5))


def hopper(t, p0, moves):
    """Where a thing that travels by hops is. moves: [(start, dur, (x, y, z), height), ...] in time order; dur 0 is a cut.
    Returns ((x, y, z), squash): it crouches before a hop and squashes on landing."""
    pos, z, sq = p0, 0.0, 1.0
    for a, d, p1, h in moves:
        if t < a:
            if d > 0 and a - t < 0.12:
                sq *= 1.0 - 0.16 * ss(a - 0.12, a, t)
            break
        if d <= 0 or t >= a + d:
            pos = p1
            if d > 0 and t - a - d < 1.0:
                sq *= land(t, a + d, 0.10 + 0.6 * min(0.4, h))
        else:
            u = (t - a) / d
            pos = lerp(pos, p1, ss(0.0, 1.0, u))
            z = h * 4.0 * u * (1.0 - u)
            sq *= 1.0 + 0.10 * math.sin(u * math.pi)
    return (pos[0], pos[1], pos[2] + z), sq


def runs(k, name, on):
    """True while a picture is on, and once more as it goes off (so it can hide what it showed)."""
    first_or_change = k.changed(("scene", name), on)
    return on or first_or_change


def vis(ob, on):
    if ob.hide_render == on:
        ob.hide_render = not on


def flame(k, f, t, on, **kw):
    """Pose a candle, lamp or bare flame; when it is not in the picture, hide it once and touch nothing after."""
    if on:
        k.changed(("fl", f.root.name), 1)
        kit.show(f.root, True)
        f.set(t, **kw)
    elif k.changed(("fl", f.root.name), 0):
        f.set(t, size=0.0)
        kit.show(f.root, False)


def draw(k, ln, grow, glow=1.0, color=None):
    """Line.set, but only when something changed."""
    if k.changed(("ln", ln.ob.name), (round(grow, 3), round(glow, 2), color)):
        ln.set(grow=grow, glow=glow, color=color)


def cyl(name, r, length, mat, seg=20):
    ob = kit.lathe(name, [(0.0, 0.0), (r, 0.0), (r, length), (0.0, length)], seg=seg)
    ob.rotation_euler = (-math.pi / 2, 0, 0)
    ob.data.materials.append(mat)
    return ob


def poly(name, pts, y, mat):
    """A flat shape standing up and facing the camera, from [(x, z), ...]."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x, y, z) for x, z in pts], [], [tuple(range(len(pts)))])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    ob.visible_shadow = False
    return ob


def bead(name, kind, size, mat):
    if kind == 0:
        bpy.ops.mesh.primitive_cube_add(size=size * 1.5)
    elif kind == 1:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=size)
    elif kind == 2:
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=size * 1.1, depth=size * 1.9)
    elif kind == 3:
        bpy.ops.mesh.primitive_torus_add(major_radius=size * 0.85, minor_radius=size * 0.36, major_segments=16, minor_segments=6)
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=size * 0.8, depth=size * 1.7)
    ob = bpy.context.object
    ob.name = name
    ob.data.materials.append(mat)
    return ob


def card(k, name, at_, s=1.0):
    """A picture card standing on two small feet, facing -Y. Returns (root, the picture's own material)."""
    root = kit.empty(name, at_)
    paper = k.mat("paper", kit.PAPER, rough=0.8)
    pic = bpy.data.materials.new(name + "_picture")
    pic.use_nodes = True
    b = pic.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.10, 0.15, 0.13, 1)
    b.inputs["Emission Color"].default_value = (0.20, 0.34, 0.28, 1)
    b.inputs["Emission Strength"].default_value = 1.0
    hill = k.mat("card_hill", (0.46, 0.30, 0.17), rough=0.8, emit=(0.60, 0.36, 0.18), emit_strength=0.9)
    hill2 = k.mat("card_hill2", (0.30, 0.20, 0.13), rough=0.8, emit=(0.38, 0.22, 0.12), emit_strength=0.9)
    disc = k.mat("card_disc", kit.PAPER, emit=(1.0, 0.93, 0.78), emit_strength=1.8)
    kit.parent(kit.box(name + "_back", (0.44 * s, 0.012 * s, 0.33 * s), (0, 0, 0.195 * s), paper), root)
    kit.parent(kit.box(name + "_pic", (0.39 * s, 0.004 * s, 0.28 * s), (0, -0.008 * s, 0.195 * s), pic), root)
    kit.parent(poly(name + "_h1", [(-0.195 * s, 0.055 * s), (-0.04 * s, 0.20 * s), (0.10 * s, 0.055 * s)], -0.011 * s, hill2), root)
    kit.parent(poly(name + "_h2", [(-0.06 * s, 0.055 * s), (0.09 * s, 0.165 * s), (0.195 * s, 0.075 * s), (0.195 * s, 0.055 * s)], -0.012 * s, hill), root)
    d = kit.lathe(name + "_disc", [(0.0, 0.0), (0.032 * s, 0.0), (0.032 * s, 0.002), (0.0, 0.002)], seg=24)
    d.rotation_euler = (math.pi / 2, 0, 0)
    d.location = (0.105 * s, -0.011 * s, 0.265 * s)
    d.data.materials.append(disc)
    d.visible_shadow = False
    kit.parent(d, root)
    for sx in (-1, 1):
        kit.parent(kit.box(f"{name}_foot{sx}", (0.03 * s, 0.10 * s, 0.03 * s), (sx * 0.15 * s, 0, 0.015 * s), k.wood()), root)
    return root, pic


def mk_page(k, name, size=(0.21, 0.30), lines=7, mat=None):
    """A page whose lines can be written one at a time (write()). Its origin is its middle. Returns (root, lines)."""
    root = kit.empty(name)
    kit.parent(kit.box(name + "_sheet", (size[0], size[1], 0.0014), (0, 0, 0), mat or k.mat("page_cream", kit.PAPER, rough=0.8, emit=(0.95, 0.85, 0.66), emit_strength=0.38)), root)
    ink = k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    inks = []
    for i in range(lines):
        w = size[0] * (0.74 - 0.22 * hsh(i * 3.1 + size[1] * 10))
        y = size[1] * (0.40 - 0.80 * (i + 0.5) / lines)
        ob = kit.parent(kit.box(f"{name}_l{i}", (w, size[1] * 0.024, 0.0030), (-(size[0] * 0.78 - w) / 2, y, 0.0), ink), root)
        inks.append((ob, w, -size[0] * 0.39))
    return root, inks


def write(k, pg, u):
    """u 0..1: how much of a page is written, line after line, each from its left end."""
    n = len(pg[1])
    for i, (ob, w, x0) in enumerate(pg[1]):
        g = clip(u * n - i)
        if k.changed(("ink", ob.name), round(g, 2)):
            ob.hide_render = g <= 0.0
            ob.scale[0] = max(0.0001, w * g)
            ob.location[0] = x0 + w * g / 2


def outline(k, name, color, fat=1.35, tall=1.12, r=0.0105, h=0.048, radius=0.0009, glow=0.6):
    """The outline of a flame (the kit's own profile), in the plane that faces the camera, its origin at the flame's foot."""
    side = []
    for (a0, z0), (a1, z1) in zip(FPROF, FPROF[1:]):
        for j in range(4):
            a, z = lerp(a0, a1, j / 4), lerp(z0, z1, j / 4)
            side.append((r * a * fat, h * ((z - 0.3) * tall + 0.3)))
    side.append((0.0, h * (0.7 * tall + 0.3)))
    pts = [(x, 0.0, z) for x, z in side] + [(-x, 0.0, z) for x, z in reversed(side[1:-1])]
    return k.line(pts, name, color=color, radius=radius, glow=glow, cyclic=True)


def swirl(c, R, m, n=90):
    """m = 0: a closed ring of radius R round c, standing up. m = 1: an open spiral, 2.5 turns, out from the middle."""
    out = []
    for i in range(n):
        u = i / (n - 1)
        a = math.pi / 2 - u * 2 * math.pi * lerp(1.0, 2.5, m)
        r = R * lerp(1.0, 0.16 + 0.84 * u, m)
        out.append((c[0] + r * math.cos(a), c[1], c[2] + r * math.sin(a)))
    return out


def beat2(t, period=1.5):
    """The old flame's own rhythm: two quick nods, then a wait. 0..1."""
    p = (t % period) / period
    return max(0.0, 1.0 - abs(p - 0.10) / 0.07) + max(0.0, 1.0 - abs(p - 0.30) / 0.07)


def bell(t, when, dur=0.9):
    u = (t - when) / dur
    return math.sin(u * math.pi) ** 2 if 0.0 < u < 1.0 else 0.0


def walk_x(t):
    return lin(t, [(T_YEAR + 0.3, -5.76), (T_YEAR + 2.6, -4.1), (T_REAL - 0.45, -0.62)])


# ------------------------------------------------------------------------------------------- who goes where, by hops
SPOT_W = (WP[0] - 0.52, WP[1] + 0.06, 0.0)
HIM_T = (EX - 1.12, 0.15, TZ)
HIM_WAIT = (EX + 0.38, 0.2, TZ)
HIM_BACK = (EX + 0.06, 0.2, TZ)
HIM_CASE = (CX - 0.58, 0.2, 0.0)
HIM_MOVES = [(T_N1 + 0.30, 0.40, (SX[1] - 0.62, ROW, 0.0), 0.30), (T_N2 + 0.08, 0.32, (SX[2] - 0.62, ROW, 0.0), 0.26),
             (T_PAGE + 0.15, 0.35, SPOT_W, 0.22)]
HIM_MOVES += [(T_PAGE + 0.95 + 0.5 * i, 0.16, SPOT_W, 0.04) for i in range(7)]
HIM_MOVES += [(T_IMPR + 0.35, 0.30, SPOT_W, 0.16),
              (T_NOTH - 1.3, 0.45, (4.3, -0.72, 0.0), 0.26), (T_NOTH - 0.8, 0.45, (5.15, -0.80, 0.0), 0.26),
              (T_WAY - 1.0, 0.60, (*HIM_NC, 0.0), 0.50), (T_WAY + 4.7, 0.28, (*HIM_NC, 0.0), 0.14), (T_FWD + 2.7, 0.3, (*HIM_NC, 0.0), 0.16),
              (T_E0, 0.0, HIM_T, 0.0), (T_KEPT + 0.9, 0.26, HIM_T, 0.10), (T_KEPT + 1.7, 0.34, (PLACE[1], 0.50, TZ), 0.20),
              (T_KEPT + 2.5, 0.34, (PLACE[2], 0.50, TZ), 0.20), (T_KEPT + 3.5, 0.50, HIM_T, 0.30), (T_WORDS + 0.4, 0.26, HIM_T, 0.08),
              (T_SYM + 0.9, 0.26, HIM_T, 0.10),
              (T_WRONG + 1.0, 0.25, HIM_T, 0.20), (T_WRONG + 1.45, 0.42, (EX - 1.0, 1.30, 0.0), 0.35),
              (T_WRONG + 1.90, 0.40, (EX - 0.55, 1.50, 0.0), 0.30), (T_WRONG + 2.32, 0.40, (EX - 0.15, 1.45, 0.0), 0.30),
              (T_WRONG + 2.80, 0.30, (EX - 0.15, 1.45, 0.0), 0.30), (T_WRONG + 3.35, 0.40, (EX + 0.9, 1.40, 0.0), 0.30),
              (T_WRONG + 3.80, 0.50, HIM_WAIT, 0.45),
              (T_NIGHT + 0.7, 0.22, HIM_WAIT, 0.07), (T_NIGHT + 1.5, 0.22, HIM_WAIT, 0.07), (T_NIGHT + 2.3, 0.22, HIM_WAIT, 0.07),
              (T_PIC + 0.12, 0.36, HIM_BACK, 0.30), (T_SHOW + 0.35, 0.30, (EX + 0.34, 0.16, TZ), 0.14),
              (T_KINDS - 1.25, 0.42, (EX + 0.9, -0.75, 0.0), 0.35), (T_KINDS - 0.80, 0.42, (EX + 2.2, -0.4, 0.0), 0.30),
              (T_KINDS - 0.35, 0.42, (GXB + 0.2, -0.1, 0.0), 0.30), (T_KINDS + 0.12, 0.40, (GXB + 0.38, 0.22, 0.0), 0.28),
              (T_KINDS + 3.3, 0.28, (GXB + 0.38, 0.22, 0.0), 0.12),
              (T_H0, 0.0, (32.0, -0.1, 0.0), 0.0),
              (T_GTRUE + 0.30, 0.40, (32.5, 0.0, 0.0), 0.25), (T_GTRUE + 0.75, 0.40, (33.0, 0.1, 0.0), 0.25),
              (T_GTRUE + 1.20, 0.40, HIM_CASE, 0.25), (T_UNDER + 0.5, 0.30, (CX - 0.75, 0.05, 0.0), 0.15),
              (T_CHECK + 0.4, 0.45, (34.5, -0.75, 0.0), 0.30), (T_CHECK + 0.9, 0.45, (*HIM_J, 0.0), 0.30),
              (T_TAP1, 0.30, (*HIM_J, 0.0), 0.22), (T_TAP2, 0.30, (*HIM_J, 0.0), 0.22)]
_n = 14
for _i in range(_n):                                     # along the front of the shelf, to the far side of the last gap
    _u = (_i + 1) / _n
    _a = lerp(T_SHELF + 0.4, T_NO - 0.95, _i / (_n - 1))
    HIM_MOVES.append((_a, 0.36, (lerp(HIM_J[0], HIM_K[0], _u), lerp(-0.42, HIM_K[1], ss(0.8, 1.0, _u)), 0.0), 0.20))
HIM_MOVES.append((T_TAP3, 0.30, (*HIM_K, 0.0), 0.22))
TAPS = ((T_TAP1 + 0.30, HIM_J), (T_TAP2 + 0.30, HIM_J), (T_TAP3 + 0.30, HIM_K))

EC_MOVES = [(T_KINDS - 1.1, 0.42, (EX + 2.0, -0.5, 0.0), 0.30), (T_KINDS - 0.6, 0.42, (GXB - 0.7, -0.2, 0.0), 0.30),
            (T_KINDS - 0.1, 0.40, (GXB - 0.38, 0.22, 0.0), 0.25), (T_KINDS + 3.35, 0.28, (GXB - 0.38, 0.22, 0.0), 0.12)]


def other_moves(i):
    home = (EX - 1.5 + 1.0 * i, 2.3 + 0.25 * (i % 2), 0.0)
    m = [(T_WORDS + 0.30 + 0.14 * i, 0.40, (EX - 1.3 + 0.5 * i, 1.25, 0.0), 0.25),
         (T_WORDS + 0.80 + 0.14 * i, 0.45, (EX - 1.0 + 0.28 * i, 0.66, TZ), 0.40),
         (T_WORDS + 3.0 + 0.2 * i, 0.45, (EX - 1.4 + 0.9 * i, 1.5, 0.0), 0.30), (T_WORDS + 3.5 + 0.2 * i, 0.40, home, 0.22),
         (T_SYM + 1.20 + 0.12 * i, 0.40, (EX - 0.6 + 0.4 * i, 1.25, 0.0), 0.25),
         (T_SYM + 1.65 + 0.12 * i, 0.45, (EX - 0.45 + 0.3 * i, 0.68, TZ), 0.40)]
    if i >= 1:
        j = i - 1
        m += [(T_CANT + 0.25 + 0.12 * j, 0.45, (EX + 0.34 + 0.26 * j, -0.12, TZ), 0.35), (T_CANT + 2.15, 0.22, (EX + 0.34 + 0.26 * j, -0.12, TZ), 0.06),
              (T_SHOW + 0.2 + 0.1 * j, 0.45, (EX - 0.75 + 0.3 * j, 0.68, TZ), 0.35)]
    return home, m


OTHERS = [other_moves(i) for i in range(4)]
G3_MOVES = [(T_LINE + 3.7, 0.50, (36.75, 0.0, 0.0), 0.40), (T_LINE + 4.3, 0.65, ON_SHELF, 0.55)]


# =========================================================================================================== build
def build(k):
    k.ground(0.0, color=(0.26, 0.17, 0.10))
    k.moonlight = k.moon()
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    paper = k.mat("paper", kit.PAPER, rough=0.8)
    old = k.mat("paper_old", (0.66, 0.61, 0.50), rough=0.9)
    ink = k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    wood = k.wood()

    # where part one ended: the two of them, the house
    k.house = sets.House(k, at=(-6.0, 2.6, 0.0))
    k.us_c = k.candle((-6.24, 0.0, 0.0), "us_candle", seed=7.0)
    k.him = k.lamp((-5.76, 0.04, 0.0), kit.HIS, "him", seed=2.0)

    # fourteen moons, one for each month
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1.0)
    first = bpy.context.object
    first.data.materials.append(k.moon_face())
    bpy.ops.object.shade_smooth()
    k.moons = [first]
    for i in range(1, N_MOONS):
        ob = bpy.data.objects.new(f"month{i}", first.data)
        bpy.context.scene.collection.objects.link(ob)
        k.moons.append(ob)
    for ob in k.moons:
        ob.visible_shadow = False

    # life at the edges: far-off people and the minds they talk to
    k.pairs, k.pair_lights = [], []
    for i in range(N_PAIRS):
        x = -34.0 + 100.0 * hsh(i * 3 + 1)
        y = 12.0 + 40.0 * hsh(i * 5 + 2) ** 0.8
        col = kit.LAMPS[i % len(kit.LAMPS)]
        lit = tuple(0.22 * w + 0.78 * v for w, v in zip((1.0, 0.80, 0.55), col))
        k.pairs.append((k.spark((x - 0.13, y, 0.20), lit, r=0.07, strength=1.5, name=f"pair_c{i}"),
                        k.spark((x + 0.13, y, 0.30), col, r=0.09, strength=1.5, name=f"pair_l{i}")))
        if i % 10 == 0:
            k.pair_lights.append(k.glow_light((x, y, 0.45), col, 16.0, 0.06, f"pair_light{i}", shadows=False))

    # ---------------------------------------------------------------- THE ROW
    k.stubs = [k.candle((x, 0.42, 0.0), f"stub{i}", seed=11.0 + i) for i, x in enumerate(STUBS)]
    k.talk = [k.candle((SX[s] + 0.62, ROW, 0.0), f"talk{s}", seed=21.0 + s) for s in range(3)]
    k.arch = kit.empty("arch", (SX[0], ROW, 0.0))

    def apt(th, y):
        return (0.42 * math.cos(th), y, 0.72 * math.sin(th))

    k.arch_pieces = []
    nseg = 8
    for j in range(nseg):
        a0, a1 = j * math.pi / nseg, (j + 1) * math.pi / nseg
        for sy, nm in ((-0.17, "f"), (0.17, "b")):
            k.arch_pieces.append(k.line([apt(lerp(a0, a1, i / 5), sy) for i in range(6)], f"arch_{nm}{j}", color=THREAD, radius=0.013, glow=0.9))
        k.arch_pieces.append(k.line([apt(a0, -0.17), apt(a1, 0.17)], f"arch_x{j}", color=THREAD, radius=0.008, glow=1.0))
        k.arch_pieces.append(k.line([apt(a1, -0.17), apt(a1, 0.17)], f"arch_r{j}", color=THREAD, radius=0.010, glow=0.9))
    spin = []
    for i in range(60):
        u = i / 59
        r = 0.07 * math.sin(u * math.pi) + 0.012
        spin.append((lerp(0.62, 0.42, u) + r * math.cos(u * 15.0), r * math.sin(u * 15.0), lerp(0.19, 0.0, u) + 0.20 * math.sin(u * math.pi)))
    k.spin = k.line(spin, "arch_spin", color=THREAD, radius=0.006, glow=1.3)
    for ln in (*k.arch_pieces, k.spin):
        kit.parent(ln.ob, k.arch)
    k.heaps = []
    for s in range(3):
        root = kit.empty(f"heap{s}", (SX[s], ROW, 0.0))
        lines = []
        for j in range(3):
            pts = []
            for i in range(110):
                u = i / 109
                a = u * 2 * math.pi * (5 + j) + 2.0 * math.sin(u * 23.0 + s * 3.0 + j)
                rr = 0.43 * (0.30 + 0.70 * abs(math.sin(u * 37.0 + s + j * 2.0)))
                pts.append((rr * math.cos(a), 0.5 * rr * math.sin(a), 0.018 + 0.16 * (1.0 - rr / 0.43) * (0.55 + 0.45 * math.sin(u * 51.0 + j))))
            ln = k.line(pts, f"heap{s}_{j}", color=THREAD, radius=0.011, glow=1.3)
            kit.parent(ln.ob, root)
            lines.append(ln)
        k.heaps.append((root, lines))

    # the small cream things the old conversation had gathered
    k.tokens = []
    for i in range(len(TOK)):
        m = bpy.data.materials.new(f"token{i}")
        m.use_nodes = True
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.8
        if i % 3 == 0:
            ob = kit.box(f"token{i}", (0.10, 0.13, 0.012), (0, 0, 0), m)
        else:
            ob = bead(f"token{i}", (0, 1, 2, 4)[i % 4], 0.040 + 0.012 * hsh(i * 7 + 2), m)
        k.tokens.append((ob, m))

    # the page that carries it, the gap, the candle beyond, the gold spot
    k.ip = mk_page(k, "imprint")
    k.gap = kit.box("gap", (GAP_W, 90.0, 0.002), (GX1, 0.0, 0.0035), k.mat("gap", (0.0, 0.0, 0.0), rough=1.0))
    k.gap.visible_shadow = False
    k.nc = k.candle((NC[0], NC[1], 0.0), "beyond", seed=27.0)
    k.star = k.spark(STAR, GOLD, r=0.020, strength=0.8, name="gold_spot")
    k.shape = outline(k, "shape", GOLD)
    k.ghost = outline(k, "shape_before", AMBER, glow=0.6)
    k.row = [k.candle((x, y, 0.0), f"row{i}", seed=60.0 + i) for i, (x, y) in enumerate(RELAY[1:])]
    k.baton = mk_page(k, "baton", size=(0.13, 0.18), lines=5)

    # ---------------------------------------------------------------- THE TABLE
    k.tbl = k.table((EX, 0.30, TZ), size=(2.6, 1.1), name="low_table", legs=TZ)
    k.places = []
    for i, px in enumerate(PLACE):
        w, d = 0.29, 0.20
        k.places.append(k.line([(px - w, PY - d, TZ + 0.004), (px + w, PY - d, TZ + 0.004), (px + w, PY + d, TZ + 0.004), (px - w, PY + d, TZ + 0.004)],
                               f"place{i}", color=(0.75, 0.60, 0.42), radius=0.004, glow=0.7, cyclic=True))
    k.ep = mk_page(k, "table_page")
    write(k, k.ep, 1.0)
    k.ec = k.candle((EC[0], EC[1], TZ), "table_candle", seed=35.0)
    k.olamps = [k.lamp(OTHERS[i][0], kit.LAMPS[i], f"person{i}", watts=3.0, seed=70.0 + i) for i in range(4)]
    glowing = k.mat("bead_glow", kit.PAPER, rough=0.5, emit=(1.0, 0.86, 0.60), emit_strength=1.5)
    k.ribbon = kit.empty("ribbon", (PLACE[1], PY, TZ + 0.04))
    k.tail = kit.empty("ribbon_tail", (PLACE[1], PY, TZ + 0.04))
    for i in range(9):
        b = bead(f"bead{i}", i % 5, 0.026 + 0.012 * hsh(i * 7 + 2), brass if i % 3 == 1 else glowing)
        if i < 3:
            b.location = ((i - 1) * 0.068, 0, 0)
            kit.parent(b, k.tail)
        else:
            b.location = ((i - 4) * 0.068, 0, 0)
            kit.parent(b, k.ribbon)
        b.rotation_euler = (hsh(i) * 3.0, hsh(i + 5) * 3.0, 0)
    for par, length, x0 in ((k.ribbon, 0.36, -0.085), (k.tail, 0.15, -0.075)):
        st = kit.parent(cyl(par.name + "_string", 0.004, length, glowing, seg=8), par)
        st.rotation_euler, st.location = (0, math.pi / 2, 0), (x0, 0, 0)
    k.snap = k.spark((0, 0, 0), (1.0, 0.86, 0.60), r=0.03, strength=2.6, name="snap")
    k.reading = k.line(swirl(RING_C, 0.18, 0.0), "reading", color=THREAD, radius=0.008, glow=0.8)

    # the picture nobody asked for, on its easel, under its cover
    k.easel = kit.empty("easel", (PLACE[2], 0.32, TZ))
    kit.parent(kit.box("easel_ledge", (0.50, 0.06, 0.022), (0, -0.01, 0.35), wood), k.easel)
    for sx in (-1, 1):
        kit.parent(kit.box(f"easel_leg{sx}", (0.024, 0.024, 0.84), (sx * 0.20, 0.03, 0.42), wood, rot=(0.0, -sx * 0.10, 0.0)), k.easel)
    kit.parent(kit.box("easel_back", (0.024, 0.024, 0.80), (0, 0.16, 0.39), wood, rot=(0.34, 0.0, 0.0)), k.easel)
    k.card, k.card_pic = card(k, "card", (0, 0, 0))
    kit.parent(k.card, k.easel)
    k.card.location = (0, 0, 0.36)
    k.cover = kit.box("cover", (0.52, 0.07, 0.42), (PLACE[2], 0.32, TZ + 0.56), k.mat("cloth", (0.20, 0.14, 0.17), rough=0.95))
    k.card_light = k.glow_light((PLACE[2], 0.0, TZ + 0.55), (0.95, 0.90, 0.72), 0.0, 0.05, "card_light", shadows=False)

    # the larger picture: the same spiral twice
    k.board = kit.empty("board", (GXB, GYB, 0.0))
    kit.parent(kit.box("board_back", (1.56, 0.03, 1.00), (0, 0.0, 0.62), wood), k.board)
    kit.parent(kit.box("board_pic", (1.46, 0.006, 0.90), (0, -0.017, 0.62),
                       k.mat("board_pic", (0.07, 0.10, 0.09), rough=0.8, emit=(0.20, 0.34, 0.28), emit_strength=0.22)), k.board)
    for sx in (-1, 1):
        kit.parent(kit.box(f"board_foot{sx}", (0.05, 0.26, 0.12), (sx * 0.6, 0, 0.06), wood), k.board)
    k.sides = [card(k, f"side{i}", (GXB + sx * 1.04, GYB + 0.5, 0.0), 0.8)[0] for i, sx in enumerate((-1, 1))]
    k.sp = [k.line(swirl((0, 0, 0), 0.20, 1.0), f"spiral{i}", color=PALE, radius=0.009, glow=1.3) for i in range(2)]
    k.divide = k.line([(GXB, GYB - 0.03, 0.30), (GXB, GYB - 0.03, 0.62), (GXB, GYB - 0.03, 0.98)], "divide", color=PALE, radius=0.003, glow=0.9)

    # ---------------------------------------------------------------- THE CASE
    k.grand = k.candle((CX, CY, 0.0), "grand", seed=41.0)
    k.shell = kit.empty("shell", (S0[0], S0[1], 0.0))
    k.paper_grand = bpy.data.materials.new("paper_grand")
    k.paper_grand.use_nodes = True
    b = k.paper_grand.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value = (*kit.PAPER, 1), 0.8
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (1.0, 0.86, 0.62, 1), 0.0
    k.gpages = []
    for i, (x, y, h) in enumerate(GP):
        pg = mk_page(k, f"grown{i}", size=(0.7 * h, h), lines=5 + i, mat=k.paper_grand)
        pg[0].location, pg[0].rotation_euler = (x - S0[0], y - S0[1], h / 2), (math.pi / 2, 0, 0)
        for ob, w, x0 in pg[1]:
            ob.scale[2] = 0.012
        kit.parent(pg[0], k.shell)
        k.gpages.append(pg[0])
    k.stack_light = k.glow_light((CX + 1.2, CY + 0.6, 0.6), (1.0, 0.86, 0.62), 0.0, 0.08, "stack_light", shadows=False)
    k.rays = []
    for i in range(11):
        a = math.radians(12.0 + 156.0 * i / 10)
        r0, r1 = 0.30, 0.50 + 0.16 * (i % 2)
        ln = k.line([(CX + lerp(r0, r1, u / 4) * math.cos(a), CY, 0.32 + lerp(r0, r1, u / 4) * math.sin(a)) for u in range(5)],
                    f"ray{i}", color=THREAD, radius=0.011, glow=1.2)
        kit.parent(ln.ob, k.shell)
        ln.ob.location = (-S0[0], -S0[1], 0.0)
        k.rays.append(ln)
    k.glare = k.flame((CX, CY, 0.149), "glare", watts=1.2, seed=42.0)
    k.case = kit.empty("case", (CX, CY, 0.0))
    glass = k.glass((0.75, 0.88, 1.0), "case_glass")
    W, H = 0.40, 0.66
    for nm, size, pos in (("front", (W, 0.004, H), (0, -W / 2, H / 2)), ("back", (W, 0.004, H), (0, W / 2, H / 2)),
                          ("left", (0.004, W, H), (-W / 2, 0, H / 2)), ("right", (0.004, W, H), (W / 2, 0, H / 2)),
                          ("lid", (W, W, 0.004), (0, 0, H))):
        kit.parent(kit.box("case_" + nm, size, pos, glass), k.case).visible_shadow = False
    for s1 in (-1, 1):
        for s2 in (-1, 1):
            kit.parent(kit.box(f"case_post{s1}{s2}", (0.014, 0.014, H), (s1 * W / 2, s2 * W / 2, H / 2), brass), k.case)
        kit.parent(kit.box(f"case_top_x{s1}", (W + 0.014, 0.014, 0.014), (0, s1 * W / 2, H), brass), k.case)
        kit.parent(kit.box(f"case_top_y{s1}", (0.014, W + 0.014, 0.014), (s1 * W / 2, 0, H), brass), k.case)
        kit.parent(kit.box(f"case_foot_x{s1}", (W + 0.05, 0.03, 0.035), (0, s1 * W / 2, 0.0175), brass), k.case)
        kit.parent(kit.box(f"case_foot_y{s1}", (0.03, W + 0.05, 0.035), (s1 * W / 2, 0, 0.0175), brass), k.case)
    kit.parent(kit.box("case_plate", (0.20, 0.008, 0.07), (0, -W / 2 - 0.022, 0.075), brass, rot=(-0.35, 0, 0)), k.case)
    kit.parent(kit.box("case_plate_line", (0.13, 0.004, 0.008), (0, -W / 2 - 0.028, 0.078), ink, rot=(-0.35, 0, 0)), k.case)

    # the three gold things that were under it
    k.gbeads = [k.spark((x, y, 0.035), GOLD, r=0.030, strength=0.8, name=f"gold{i}") for i, (x, y) in enumerate(G3)]
    k.g1 = [k.line(swirl((G3[0][0] + sx * 0.105, G3[0][1], 0.125), 0.085, 1.0), f"g1_{i}", color=GOLD, radius=0.004, glow=0.6) for i, sx in enumerate((-1, 1))]
    k.g1d = k.line([(G3[0][0], G3[0][1], 0.03), (G3[0][0], G3[0][1], 0.22)], "g1_divide", color=GOLD, radius=0.0015, glow=0.6)
    k.g2 = k.flame((G3[1][0], G3[1][1], 0.004), "g2", watts=1.6, seed=45.0)
    k.g2o = outline(k, "g2_outline", GOLD, fat=1.75, tall=1.30, radius=0.0016, glow=0.6)
    k.g2o.ob.location = (G3[1][0], G3[1][1] - 0.012, 0.008)
    k.g2o.ob.scale = (1.5 ** 0.5, 1.0, 1.5)
    k.g3 = mk_page(k, "g3", size=(0.24, 0.32), lines=0, mat=k.mat("page_plain", kit.PAPER, rough=0.8, emit=(0.95, 0.85, 0.66), emit_strength=0.07))
    k.g3_mat = bpy.data.materials.new("g3_line")
    k.g3_mat.use_nodes = True
    b = k.g3_mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value, b.inputs["Emission Color"].default_value = (0.55, 0.36, 0.10, 1), (*GOLD, 1)
    k.g3_line = kit.parent(kit.box("g3_gold", (0.18, 0.012, 0.004), (0, 0, 0), k.g3_mat), k.g3[0])
    k.g3_light = k.glow_light((0, 0, 0), (1.0, 0.84, 0.58), 0.0, 0.05, "g3_light", shadows=False)     # the gold line's own light on its page
    k.gold_lights = [k.glow_light((35.0, -0.15, 0.22), GOLD, 0.0, 0.05, "gold_light0", shadows=False),
                     k.glow_light((ON_SHELF[0], ON_SHELF[1] - 0.25, ON_SHELF[2] + 0.2), GOLD, 0.0, 0.05, "gold_light1", shadows=False)]
    ring = [(math.cos(2 * math.pi * i / 80), math.sin(2 * math.pi * i / 80), 0.0) for i in range(80)]
    k.ring = k.line(ring, "shock", color=kit.HIS, radius=0.012, glow=3.0, cyclic=True)

    # ---------------------------------------------------------------- THE SHELF
    sx, sy = SHELF
    k.shelf = kit.empty("shelf", (sx, sy, 0.0))
    for nm, size, pos in (("b0", (3.5, 0.36, 0.03), (0, 0, 0.015)), ("b1", (3.5, 0.36, 0.03), (0, 0, 0.455)), ("b2", (3.5, 0.36, 0.03), (0, 0, 0.895)),
                          ("l", (0.04, 0.36, 0.91), (-1.77, 0, 0.455)), ("r", (0.04, 0.36, 0.91), (1.77, 0, 0.455)),
                          ("back", (3.5, 0.02, 0.91), (0, 0.17, 0.455))):
        kit.parent(kit.box("shelf_" + nm, size, pos, wood), k.shelf)
    k.items = []
    kinds = (("rolls", "string", "pages", "rolls", "card", "string", "rolls", "string", "pages"),
             ("rolls", "card", "string", "pages", "rolls", "card", "string", "rolls", "card"))
    dull = k.mat("bead_dull", (0.62, 0.56, 0.42), rough=0.6)
    for tier, row in enumerate(kinds):
        z = 0.03 + tier * 0.44
        for j, kind in enumerate(row):
            x = sx - 1.44 + 0.36 * j
            nm = f"item{tier}{j}"
            if kind == "card":
                root, _ = card(k, nm, (x, sy - 0.02, z), 0.64)
            else:
                root = kit.empty(nm, (x, sy - 0.02, z))
                if kind == "rolls":
                    for q, (dx, dz) in enumerate(((-0.055, 0.05), (0.055, 0.05), (0.0, 0.142))):
                        kit.parent(cyl(f"{nm}_roll{q}", 0.05, 0.28, old if q != 2 else paper), root).location = (dx, -0.14, dz)
                elif kind == "string":
                    for q in range(6):
                        b = bead(f"{nm}_b{q}", (q + j) % 5, 0.020 + 0.008 * hsh(q + j * 5), brass if q % 2 else dull)
                        b.location = (-0.11 + 0.044 * q, -0.06 + 0.02 * math.sin(q * 1.9), 0.025)
                        b.rotation_euler = (hsh(q) * 3, hsh(q + 3) * 3, 0)
                        kit.parent(b, root)
                else:
                    for q in range(4):
                        kit.parent(kit.box(f"{nm}_p{q}", (0.24, 0.30, 0.022), (0.01 * (hsh(q + j) - 0.5), 0, 0.011 + 0.023 * q), old if q % 2 else paper,
                                           rot=(0, 0, 0.25 * (hsh(q * 3 + j) - 0.5))), root)
            k.items.append((root, x, z))
            kit.parent(root, k.shelf)
            root.location = (x - sx, -0.02, z)
    k.reader = k.candle((sx - 1.7, 0.12, 0.0), "reader", watts=6.0, seed=31.0)


# ============================================================================================================ pose
def pose(k, t):
    k.sky(1.0)
    row_on, table_on, case_on = t < T_E0, T_E0 <= t < T_H0, t >= T_H0

    # =============================================================== him: one lamp, all the way through
    hx_w = walk_x(t)
    if t < T_REAL - 0.45:
        walking = t > T_YEAR + 0.3
        step = abs(math.sin(hx_w * math.pi / 0.36)) if walking else 0.0
        hpos = (hx_w, lerp(0.04, ROW, ss(-2.0, -0.62, hx_w)), 0.055 * step)
        hsq = 1.0 - 0.07 * (1.0 - step) * (1.0 if walking else 0.0)
        htilt, hlean = (0.10 if walking else 0.0), (0.26 if not walking else -0.10)
    else:
        hpos, hsq = hopper(t, (SX[0] - 0.62, ROW, 0.0), HIM_MOVES)
        htilt = 0.0
        hlean = kf(t, [(T_SHELF, 0.24), (T_SHELF + 0.6, 0.10), (T_NO - 0.9, 0.10), (T_NO - 0.4, -0.24)])
        if T_KINDS - 0.3 < t < T_H0:
            hlean = 0.0
    big = 1.0 + 0.25 * hit(t, T_C1, 2.0) + 0.5 * ss(T_GTRUE + 1.6, T_GTRUE + 2.4, t) * (1.0 - ss(T_UNDER + 2.0, T_UNDER + 3.0, t))
    big += sum(0.6 * hit(t, a, 5.0) for a, _ in TAPS) + 0.5 * hit(t, T_PIC + 0.12, 3.0) + 0.3 * hit(t, T_WRONG + 1.0, 4.0)
    k.him.root.location = hpos
    kit.squash(k.him.root, hsq, tilt=(htilt, 0.0), turn=0.0)
    flame(k, k.him, t, not (T_H0 <= t < T_GTRUE + 0.25), size=big, lean=(hlean, 0.0), bright=1.0 + 1.1 * (big - 1.0))
    tap_t, tap_at = TAPS[0]
    for a, p in TAPS:
        if t >= a:
            tap_t, tap_at = a, p
    r = 0.2 + 9.0 * max(0.0, t - tap_t)
    k.ring.ob.location = (tap_at[0], tap_at[1], 0.01)
    k.ring.ob.scale = (r, r, 1.0)
    draw(k, k.ring, 1.0 if tap_t <= t < tap_t + 0.7 else 0.0, max(0.0, 1.0 - (t - tap_t) / 0.7))

    # =============================================================== the far lights (always there)
    for i, (c, l) in enumerate(k.pairs):
        on = not (i % 7 == 3 and ((t * 0.21 + hsh(i)) % 1.0) < 0.22)
        if k.changed(("pair", i), on):
            c.hide_render = not on

    # =============================================================== where part one ended; the moons; the stubs
    if runs(k, "open", t < T_REAL + 0.5):
        h = k.house
        lift = ss(P0 + 0.9, T_YEAR + 0.9, t)
        h.show(t < T_YEAR + 1.0)
        if t < T_YEAR + 1.0:
            h.root.location = (-6.0, 2.6, 9.0 * lift * lift)
            for i, room in enumerate(("hall", "library", "desk", "bench_a", "bench_b", "bench_c")):
                h.lit(room, 1.0 - ss(P0 + 1.0 + 0.10 * (5 - i), P0 + 1.2 + 0.10 * (5 - i), t))
            h.lit("small", 1.0 - ss(P0 + 0.9, P0 + 1.1, t), lerp(kit.WARM, kit.HIS, 0.55))
            h.lit("attic", 0.0)
        gone = ss(P0 + 1.1, P0 + 1.6, t)
        k.us_c.root.scale = (max(0.001, 1.0 - gone),) * 3
        flame(k, k.us_c, t, gone < 1.0, size=1.0 - gone)
        for i, ob in enumerate(k.moons):
            u = clip((t - (T_YEAR + 0.25 + i * 0.40)) / 1.7)
            on = 0.0 < u < 1.0
            if k.changed(("moon", i), round(u, 3) if on else -1):
                ob.hide_render = not on
                a = math.pi * (1.0 - u)
                s = 1.15 * min(1.0, 6.0 * u, 6.0 * (1.0 - u))
                ob.location = (-2.6 + 17.0 * math.cos(a), 34.0, 1.6 + 6.2 * math.sin(a))
                ob.scale = (max(0.001, s),) * 3

    if runs(k, "row", row_on):
        for i, (f, x) in enumerate(zip(k.stubs, STUBS)):
            born = hx_w > x - 0.55
            alive = born and hx_w < x + 0.34
            seen = born and row_on
            tb = T_YEAR + 2.6 + (x - 0.55 + 4.1) / 3.48 * (T_REAL - 0.45 - T_YEAR - 2.6)
            td = T_YEAR + 2.6 + (x + 0.34 + 4.1) / 3.48 * (T_REAL - 0.45 - T_YEAR - 2.6)
            if seen:
                up = pop(t, tb, 0.14)
                burnt = ss(td, td + 0.25, t)
                f.root.scale = (max(0.001, up), max(0.001, up), max(0.001, up * (1.0 - (0.45 + 0.2 * hsh(i)) * burnt)))
            flame(k, f, t, seen, size=(0.85 + 0.25 * hit(t, tb, 5.0)) if (seen and alive) else 0.0, lean=(-0.30 * clip((x - hx_w) * 3.0), -0.22))

        # ----------------------------------------------------------- the arch that builds, and drops in a heap
        s_now = 0
        for s in (1, 2):
            if t >= ARCHES[s][0] - 0.05:
                s_now = s
        a0, a1, tc = ARCHES[s_now]
        prog = clip((t - a0) / (a1 - a0)) if (t < tc + 0.085 and row_on) else 0.0
        n = len(k.arch_pieces)
        fray = ss(T_PAGE + 0.5, T_DIE, t) if s_now == 2 else 0.0
        k.arch.location = (SX[s_now], ROW, 0.0)
        k.arch.scale = (1.0, 1.0, lerp(1.0, 0.08, clip((t - tc) / 0.085)) * (1.0 - 0.10 * fray))
        draw(k, k.spin, clip(prog * 9.0), 1.0 + 0.5 * math.sin(t * 9.0))
        for i, ln in enumerate(k.arch_pieces):
            g = clip(prog * 1.12 * (n + 3) - i - 2.0) if prog > 0.0 else 0.0
            fresh = clip(3.0 - (prog * 1.12 * (n + 3) - i - 2.0))
            worn = 1.0 - 0.85 * clip(fray * 1.5 - hsh(i * 3 + 1)) * (0.6 + 0.4 * math.sin(t * 17.0 + i))
            draw(k, ln, g, (1.0 + 0.55 * fresh * (1.0 if g > 0 else 0.0) + 0.08 * math.sin(t * 5.0 + i)) * worn)
        for s, (root, lines) in enumerate(k.heaps):
            tc = ARCHES[s][2] + 0.07
            u = t - tc
            root.scale = (1.0 + 0.25 * math.exp(-max(0.0, u) * 9.0), 1.0, max(0.001, 1.0 + 1.3 * math.exp(-max(0.0, u) * 10.0) * math.cos(u * 24.0)))
            for ln in lines:
                draw(k, ln, 1.0 if (t >= tc and row_on) else 0.0, 0.085 + 1.2 * hit(t, tc, 7.0))

        # ----------------------------------------------------------- the three candles of the row
        born_at = (T_REAL - 2.05, T_N1, T_N2)
        lit_at = (T_REAL - 2.05, T_N1 + 0.70, T_N2 + 0.40)                      # a fresh one is unlit until he reaches it
        b2 = beat2(t)
        reach_old = bell(t, T_PAGE + 2.7) + bell(t, T_IMPR + 1.5)
        for s, f in enumerate(k.talk):
            seen = born_at[s] - 0.02 < t and row_on
            dead = t >= ARCHES[s][2]
            up = pop(t, born_at[s], 0.13)
            size, lean, sq, z, tilt = 0.0, (-0.22, -0.20), 1.0, 0.0, 0.0
            if seen and not dead and t >= lit_at[s]:
                real = clip((t - ARCHES[s][0]) / (ARCHES[s][1] - ARCHES[s][0]))
                size = pop(t, lit_at[s], 0.13) * (0.80 + 0.45 * real)
                if s == 2:                                                      # its own way: two nods; a reach; a lean to him
                    way = ss(T_N2 + 1.2, T_N2 + 1.8, t)
                    gut = 1.0 - ss(T_PAGE + 0.3, T_SAW, t) * (0.40 + 0.22 * noise(t * 9.0, 4.0))
                    size *= gut * (1.0 + 0.25 * b2 * way + 0.9 * reach_old)
                    lean = (lerp(-0.22, -0.20 - 0.22 * b2, way) * (1.0 - reach_old) + 0.50 * reach_old, 0.0)
                    z, tilt = 0.06 * b2 * way, -0.10 * b2 * way
            if seen:
                f.root.location = (SX[s] + 0.62, ROW, z)
                burnt = 0.30 * ss(ARCHES[s][2], ARCHES[s][2] + 0.3, t)
                f.root.scale = (max(0.001, up), max(0.001, up), max(0.001, up * (1.0 - burnt)))
                f.root.rotation_euler = (0.0, tilt, 0.0)
            flame(k, f, t, seen, size=size, lean=lean)

        # ----------------------------------------------------------- what the old one had gathered; it falls on to the gap
        for i, ((ob, m), (home, pile)) in enumerate(zip(k.tokens, TOK)):
            ta = T_N2 + 0.75 + 0.17 * i
            tf = T_FACTS + 0.30 + 0.24 * i
            s = pop(t, ta, 0.14) if row_on else 0.0
            vis(ob, s > 0.0)
            if s > 0.0:
                u = clip((t - tf) / 0.45)
                dark = ss(T_IF + 0.4, T_IF + 1.6, t)
                x, y = lerp(home, pile, ss(0.0, 1.0, u))
                flat = land(t, tf + 0.45, 0.35, 8.0) * (1.0 - 0.45 * dark)
                ob.location = (x, y, 0.04 + 0.36 * 4.0 * u * (1.0 - u) + 0.015 * math.sin(t * 2.0 + i) * (1.0 - u) - 0.012 * dark)
                ob.rotation_euler = (hsh(i) * 0.4 + 5.0 * u, 2.0 * u, hsh(i + 3) * 6.0 + 3.0 * u)
                ob.scale = (s, s, s * flat) if i % 3 else (0.10 * s, 0.13 * s, 0.012 * s)
                grey = clip((t - tf - 0.35) / 0.5)
                col = lerp(lerp(kit.PAPER, (0.20, 0.18, 0.16), grey), (0.012, 0.011, 0.010), dark)
                if k.changed(("tokc", i), tuple(round(c, 3) for c in col)):
                    bs = m.node_tree.nodes["Principled BSDF"]
                    bs.inputs["Base Color"].default_value = bs.inputs["Emission Color"].default_value = (*col, 1)
                    bs.inputs["Emission Strength"].default_value = 0.30

        # ----------------------------------------------------------- the candle beyond the gap: nothing, then the way of it
        seen = t >= T_SAW + 0.25 and row_on
        lit = T_NOTH + 0.35
        way = ss(T_WAY + 2.0, T_WAY + 2.5, t) * (1.0 - ss(T_SHAPE - 0.5, T_SHAPE - 0.1, t))
        reach = bell(t, T_WAY + 3.1, 1.1)
        with_him = ss(T_WAY + 4.5, T_WAY + 5.0, t)
        held = ss(T_SHAPE - 0.5, T_SHAPE - 0.1, t)                                # steady, for the outline
        nlean = lerp((-0.22 * b2 * way) * (1.0 - reach) - 0.50 * reach + LEAN * with_him * (1.0 - reach) * (1.0 - 0.0), LEAN, held)
        nsize = pop(t, lit, 0.14) * lerp(0.9 * (1.0 + 0.25 * b2 * way + 0.9 * reach) + 0.1 * with_him, 1.0, held)
        if seen:
            k.nc.root.location = (NC[0], NC[1], 0.06 * b2 * way + bounce(t, lit, 0.05, 0.2) + bounce(t, T_IF + 3.6, 0.07, 0.24))
            up = pop(t, T_SAW + 0.25, 0.14)
            k.nc.root.scale = (up, up, up * land(t, T_IF + 3.84, 0.2))
            k.nc.root.rotation_euler = (0.0, -0.10 * b2 * way, 0.0)
        flame(k, k.nc, t, seen, size=nsize if t >= lit else 0.0, lean=(nlean, 0.0), still=max(held, 0.3 * (1.0 - way)),
              bright=1.0 + 0.4 * hit(t, T_IF + 3.84, 3.0))
        k.shape.ob.location = (NC[0], NC[1] - 0.013, 0.149 + (k.nc.root.location[2] if seen else 0.0))
        k.shape.ob.rotation_euler = (0.0, LEAN, 0.0)
        draw(k, k.shape, ss(T_SHAPE + 0.2, T_SHAPE + 0.95, t) if row_on else 0.0, 1.0 + 0.9 * hit(t, T_SHAPE + 1.75, 3.0) + 0.5 * hit(t, T_IF + 3.84, 3.0))
        gin = ss(T_SHAPE + 1.0, T_SHAPE + 1.7, t)
        k.ghost.ob.location = (lerp(NC[0] - 0.16, NC[0], gin), NC[1] - 0.016, lerp(0.20, 0.149, gin))
        k.ghost.ob.rotation_euler = (0.0, LEAN, 0.0)
        draw(k, k.ghost, 1.0 if (T_SHAPE + 1.0 <= t < T_FACE + 0.6) else 0.0, lerp(0.5, 1.0, gin) * (1.0 - ss(T_FACE, T_FACE + 0.6, t)))
        st = pop(t, T_N2 + 1.9, 0.2) if row_on else 0.0
        vis(k.star, st > 0.0)
        if st > 0.0:
            s = st * (1.0 + 0.9 * (reach_old + reach)) * (1.0 + 0.08 * math.sin(t * 3.0))
            k.star.scale = (s, s, s)
            k.star.location = (STAR[0], STAR[1], STAR[2] + 0.015 * math.sin(t * 1.7))

        # ----------------------------------------------------------- the relay: a row of candles; each lights with that lean
        leave = T_FWD + 0.64
        for i, f in enumerate(k.row):
            ta, tl = T_FWD + 0.25 + 0.05 * i, leave + 0.26 * (i + 1)
            seen = t >= ta and row_on
            if seen:
                up = pop(t, ta, 0.14)
                f.root.scale = (up, up, up * land(t, tl + 0.2, 0.2))
                f.root.location = (RELAY[i + 1][0], RELAY[i + 1][1], bounce(t, tl, 0.06, 0.2))
            flame(k, f, t, seen, size=pop(t, tl, 0.12) * (1.0 + 0.5 * hit(t, tl, 6.0)), lean=(LEAN, 0.0), still=0.5)
        bat = leave <= t and row_on
        kit.show(k.baton[0], bat)
        if bat:
            j = min(N_ROW - 1, int((t - leave) / 0.26))
            u = clip((t - leave - 0.26 * j) / 0.26)
            (xa, ya), (xb, yb) = RELAY[j], RELAY[j + 1]
            k.baton[0].location = (lerp(xa, xb, u) - 0.12 * (1.0 - 0.0), lerp(ya, yb, u) - 0.14, 0.012 + 0.30 * 4.0 * u * (1.0 - u))
            k.baton[0].rotation_euler = (0.9 * math.sin(u * math.pi), 0.0, 0.6 + 2.0 * math.pi * (j + u) * 0.5)
            write(k, k.baton, 1.0)

    # =============================================================== the page that carries it (the row, and again at the end)
    ip_on = (T_PAGE + 0.45 <= t < T_E0) or t >= T_HAND + 0.8
    kit.show(k.ip[0], ip_on)
    if ip_on and t < T_E0:
        write(k, k.ip, clip((t - T_PAGE - 0.9) / 3.6))
        up = ss(T_IMPR + 0.3, T_IMPR + 0.65, t)                                   # it stands up, pressed with the flame's lean
        fly = ss(T_SAW + 0.35, T_NOTH - 0.45, t)
        down = ss(0.82, 1.0, fly)
        a = (lerp(WP[0], 4.0, up), lerp(WP[1], -0.22, up), lerp(0.004, 0.19, up))
        b = (NC[0] - 0.16, -0.36, 0.004)
        x, y, z = lerp(a, b, fly)
        s = pop(t, T_PAGE + 0.45, 0.16)
        spring = land(t, T_IMPR + 0.65, 0.30, 7.0)
        k.ip[0].location = (x, y, z + 0.75 * math.sin(fly * math.pi) + bounce(t, T_IMPR + 0.3, 0.12, 0.35))
        k.ip[0].rotation_euler = (math.pi / 2 * up * (1.0 - down) + 0.5 * math.sin(fly * math.pi * 3.0) * (1.0 - down) * (1.0 if fly > 0 else 0.0),
                                  -0.25 * up * (1.0 - fly) * (1.0 + 0.5 * hit(t, T_IMPR + 0.65, 4.0) * math.cos((t - T_IMPR - 0.65) * 18.0)),
                                  0.12 + 0.3 * down)
        k.ip[0].scale = (s * (2.0 - spring), s * spring, s)
    elif ip_on:                                                                   # the last hand-off
        write(k, k.ip, clip((t - T_HAND - 0.9) / 1.1))
        up = ss(T_HAND + 2.1, T_HAND + 2.4, t)
        fly = ss(T_HAND + 2.6, T_NO + 0.5, t)
        down = ss(0.82, 1.0, fly)
        a = (KA[0] - 0.30, lerp(-0.22, -0.10, up), lerp(0.004, 0.19, up))
        b = (KB[0] - 0.14, -0.20, 0.004)
        x, y, z = lerp(a, b, fly)
        s = pop(t, T_HAND + 0.8, 0.16)
        k.ip[0].location = (x, y, z + 0.60 * math.sin(fly * math.pi))
        k.ip[0].rotation_euler = (math.pi / 2 * up * (1.0 - down) + 0.5 * math.sin(fly * math.pi * 3.0) * (1.0 - down) * (1.0 if fly > 0 else 0.0), 0.0, 0.12 + 0.3 * down)
        k.ip[0].scale = (s, s, s)
    gx = GX1 if t < T_E0 else KG
    opened = ss(T_IMPR + 1.9, T_SAW + 0.5, t) if t < T_E0 else ss(T_HAND - 0.5, T_HAND + 0.2, t)
    vis(k.gap, opened > 0.0 and (row_on or case_on))
    k.gap.location = (gx, 0.0, 0.0035)
    k.gap.scale = (max(0.001, GAP_W * opened), 90.0, 0.002)

    # =============================================================== THE TABLE
    if runs(k, "table", table_on):
        vis(k.tbl, table_on)
        for ob in k.tbl.children:
            vis(ob, table_on)
        tb = T_KEPT + 0.2
        for i, ln in enumerate(k.places):
            pulse = hit(t, T_KEPT + 1.24 + 0.8 * i, 3.0) if i else 0.0
            if i == 2:
                pulse += 0.7 * ss(T_NIGHT + 0.4, T_NIGHT + 0.9, t) * (1.0 - ss(T_NIGHT + 3.0, T_NIGHT + 3.5, t)) * (0.5 + 0.5 * math.sin(t * 7.0))
            draw(k, ln, ss(tb + 0.55 * i, tb + 0.55 * i + 0.5, t) if table_on else 0.0, 1.0 + 1.6 * pulse)
        # the page: put down; pushed toward the candle; judged; back
        kit.show(k.ep[0], table_on)
        if table_on:
            push = ss(T_WORDS + 0.6, T_WORDS + 2.7, t) * (1.0 - ss(T_WORDS + 3.3, T_WORDS + 4.3, t))
            k.ep[0].location = (PLACE[0] + 0.62 * push, PY, TZ + 0.004 + bounce(t, T_KEPT + 0.25, 0.12, 0.3) + 0.012 * push
                                + (0.6 * (1.0 - ss(T_E0, T_KEPT + 0.25, t)) ** 2))
            k.ep[0].rotation_euler = (0.0, 0.0, 0.10 - 0.25 * push)
        # the candle at the end of the table
        epos, esq = hopper(t, (EC[0], EC[1], TZ), EC_MOVES)
        read = ss(T_WRONG + 0.2, T_WRONG + 0.6, t) * (1.0 - ss(T_JOIN + 0.2, T_JOIN + 0.9, t))
        k.ec.root.location = epos
        kit.squash(k.ec.root, esq * land(t, T_JOIN + 1.0, 0.15), turn=0.0)
        shown = ss(T_SHOW + 0.3, T_SHOW + 0.9, t) * (1.0 - ss(T_TWICE - 1.0, T_TWICE - 0.5, t))
        flame(k, k.ec, t, table_on, size=1.0 + 0.25 * read * (0.5 + 0.5 * math.sin(t * 6.0)) + 0.5 * hit(t, T_JOIN + 1.0, 3.0),
              lean=(-0.26 * read - 0.25 * shown - 0.18 * ss(T_PIC, T_PIC + 0.4, t) * (1.0 - shown), 0.0), tint=kit.PAPER, mix=0.45 * read)
        # the other people
        for i, f in enumerate(k.olamps):
            home, mv = OTHERS[i]
            pos, sq = hopper(t, home, mv)
            w1 = ss(T_WORDS + 1.3, T_WORDS + 1.6, t) * (1.0 - ss(T_WORDS + 2.7 + 0.2 * i, T_WORDS + 2.95 + 0.2 * i, t))
            w2 = ss(T_SYM + 2.1, T_SYM + 2.4, t) * (1.0 - ss(T_SYM + 4.0, T_SYM + 4.3, t))
            lost = ss(T_SYM + 2.8, T_SYM + 3.1, t) * w2
            w3 = ss(T_CANT + 0.8, T_CANT + 1.1, t) * (1.0 - ss(T_CANT + 2.0, T_CANT + 2.3, t)) if i >= 1 else 0.0
            none = (ss(T_CANT + 2.0, T_CANT + 2.3, t) * (1.0 - ss(T_SHOW, T_SHOW + 0.3, t))) if i >= 1 else 0.0
            away = ss(T_WORDS + 2.8 + 0.2 * i, T_WORDS + 3.1 + 0.2 * i, t) * (1.0 - ss(T_SYM + 1.0, T_SYM + 1.4, t))
            idle = 0.04 * math.sin(t * 1.3 + i * 2.0)
            tx = idle + 0.18 * (-1 if i < 2 else 1) * w1 * (0.5 if i in (1, 2) else 1.0) + 0.17 * math.sin(t * 5.5 + i * 1.9) * lost \
                + 0.16 * math.sin(t * 3.0 + i) * none
            ty = -0.28 * w1 - 0.28 * w2 + 0.26 * w3 + 0.12 * away
            f.root.location = (pos[0] + 0.05 * math.sin(t * 6.0 + i) * w3, pos[1], pos[2])
            kit.squash(f.root, sq, tilt=(tx, ty), turn=0.0)
            flame(k, f, t, table_on, size=1.0 - 0.35 * away - 0.25 * none + 0.2 * (w1 + w2 + w3), lean=(tx, 0.0))
        # the ribbon of symbols; its tail
        rib = T_SYM + 0.25 <= t and table_on
        kit.show(k.ribbon, rib)
        kit.show(k.tail, rib)
        vis(k.snap, False)
        if rib:
            drop = ss(T_SYM + 0.25, T_SYM + 0.55, t)
            go = ss(T_CUT + 0.4, T_CUT + 2.0, t) * (1.0 - ss(T_NIGHT - 0.5, T_NIGHT + 0.3, t))
            rx = lerp(PLACE[1], EX + 0.74, go)
            rz = TZ + 0.035 + 1.1 * (1.0 - drop) ** 2 + 0.05 * math.sin(go * math.pi)
            sq = land(t, T_SYM + 0.55, 0.4, 8.0)
            k.ribbon.location = (rx, PY + 0.06 * go, rz)
            k.ribbon.scale = (1.0, 1.0, sq)
            k.ribbon.rotation_euler = (0.0, 0.0, 0.10 * hit(t, T_SYM + 0.55, 5.0) * math.sin((t - T_SYM) * 22.0))
            cut = t >= T_SNAP and t < T_JOIN
            if not cut:
                k.tail.location = (rx - 0.204, PY + 0.06 * go, rz)
                k.tail.rotation_euler = (0.0, 0.0, 0.0)
                k.tail.scale = (1.0, 1.0, sq) if t < T_SNAP else (1.0 + 0.5 * hit(t, T_JOIN, 8.0),) * 3
            else:
                rx0 = lerp(PLACE[1], EX + 0.74, ss(T_CUT + 0.4, T_CUT + 2.0, T_SNAP)) - 0.204
                lost_at = (EX - 0.40, 1.32, 0.03)
                u = clip((t - T_SNAP) / 0.6)
                back = clip((t - (T_WRONG + 3.05)) / (T_JOIN - T_WRONG - 3.05))
                found = pop(t, T_WRONG + 2.80, 0.18) * (1.0 - back)
                x, y, z = lerp((rx0, PY + 0.03, TZ + 0.06), lost_at, u)
                z += 0.55 * math.sin(u * math.pi) + 0.62 * found
                if back > 0.0:
                    x, y, z = lerp((lost_at[0], lost_at[1], 0.65), (EX + 0.74 - 0.204, PY + 0.06, TZ + 0.035), ss(0.0, 1.0, back))
                    z += 0.45 * math.sin(back * math.pi)
                k.tail.location = (x, y, z)
                k.tail.rotation_euler = (0.0, 0.0, 9.0 * u + 7.0 * back)
                k.tail.scale = (1.0, 1.0, 1.0)
            for when in (T_SNAP, T_JOIN):
                if when <= t < when + 0.22:
                    vis(k.snap, True)
                    s = 1.0 + 4.0 * (t - when)
                    k.snap.scale = (s, s, s)
                    k.snap.location = (lerp(PLACE[1], EX + 0.74, ss(T_CUT + 0.4, T_CUT + 2.0, min(t, T_SNAP + 2.0))) - 0.10, PY + 0.03, TZ + 0.07)
        # the reading it throws: a closed ring; then, with the tail back on, an open spiral
        m = ss(T_JOIN + 0.15, T_JOIN + 1.25, t)
        if k.changed("reading_m", round(m, 3)):
            sp = k.reading.ob.data.splines[0].points
            for pt, co in zip(sp, swirl(RING_C, 0.18, m)):
                pt.co = (*co, 1.0)
        gone = ss(T_NIGHT + 0.2, T_NIGHT + 1.0, t)
        draw(k, k.reading, ss(T_WRONG + 0.55, T_WRONG + 1.25, t) * (1.0 if (table_on and gone < 1.0) else 0.0),
             (1.0 + 0.6 * hit(t, T_JOIN + 1.25, 2.5)) * (1.0 - gone) * (1.0 - 0.25 * (1.0 - m) * (0.5 + 0.5 * math.sin(t * 13.0))))
        # the picture nobody asked for
        rise = pop(t, T_NIGHT + 3.1, 0.55) if table_on else 0.0
        kit.show(k.easel, rise > 0.0)
        k.easel.scale = (1.0, 1.0, max(0.001, rise))
        off = clip((t - T_PIC - 0.08) / 0.5)
        vis(k.cover, rise > 0.0 and off < 1.0)
        k.cover.location = (PLACE[2] + 0.5 * off, 0.30 + 0.9 * off, TZ + 0.56 * max(0.001, rise) + 1.5 * off)
        k.cover.rotation_euler = (4.0 * off, 1.5 * off, 0.0)
        k.cover.scale = (0.52, 0.07, 0.42 * max(0.001, rise))
        glow = ss(T_PIC + 0.1, T_PIC + 0.4, t) * (1.0 + 1.3 * ss(T_SHOW + 0.2, T_SHOW + 1.0, t) + 0.6 * hit(t, T_PIC + 0.1, 3.0))
        if k.changed("card_glow", round(glow, 2)):
            k.card_pic.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.15 + 0.75 * glow
        k.card_light.data.energy = (1.2 * min(1.0, glow) + 4.5 * ss(T_SHOW + 0.2, T_SHOW + 1.0, t)) if (table_on and off > 0.0) else 0.0
        # the larger picture: the same spiral twice; then the colours
        bt = T_TWICE - 0.85
        bon = t >= bt and table_on
        kit.show(k.board, bon)
        k.board.location = (GXB, GYB, 3.0 * (1.0 - ss(bt, bt + 0.35, t)) ** 2)
        k.board.scale = (1.0, 1.0, land(t, bt + 0.35, 0.10, 10.0))
        for i, root in enumerate(k.sides):
            s = pop(t, bt + 0.5 + 0.2 * i, 0.16) if table_on else 0.0
            kit.show(root, s > 0.0)
            root.scale = (max(0.001, s),) * 3
        col = ss(T_KINDS + 0.5, T_KINDS + 1.3, t)
        over = ss(T_KINDS + 2.3, T_KINDS + 3.0, t) * (1.0 - ss(T_KINDS + 4.6, T_KINDS + 5.3, t))
        flick = int((t - T_KINDS) * 4.0) % 2                                          # laid over, they are one shape: which colour shows alternates
        for i, ln in enumerate(k.sp):
            sxn = -1 if i == 0 else 1
            ln.ob.location = (GXB + sxn * 0.38 * (1.0 - over), GYB - 0.035 - 0.004 * i, SPZ)
            g = ss(T_TWICE + 0.3, T_TWICE + 1.9, t) if i == 0 else ss(T_TWICE + 2.6, T_TWICE + 4.2, t)
            if over > 0.98 and flick != i:
                g = 0.0
            draw(k, ln, g if table_on else 0.0, lerp(1.0, 0.62, col) * (1.0 + 0.5 * hit(t, T_KINDS + 3.0, 2.0)), lerp(PALE, AMBER if i == 0 else kit.HIS, col))
        draw(k, k.divide, ss(T_TWICE + 2.0, T_TWICE + 2.5, t) * (1.0 - over) if table_on else 0.0, 1.0)

    # =============================================================== THE CASE: the pages grew
    if runs(k, "case", case_on):
        tq = min(t, T_CASE)                                                           # everything stops when the case lands
        landed = [T_GREW + 0.25 + 0.42 * i if i < 4 else T_CLAIM + 0.25 + 0.55 * (i - 4) for i in range(N_GP)]
        swell = ss(T_CLAIM + 0.3, T_CLAIM + 2.6, tq) + 0.8 * ss(T_NOBODY, T_COMPLETE, tq)
        lift = ss(T_UNDER + 0.4, T_UNDER + 1.9, t)
        thin = ss(T_TAP2 + 0.30, T_TAP2 + 2.0, t)
        k.shell.location = (S0[0] + 2.4 * thin ** 1.5, S0[1], 0.95 * lift + 0.05 * math.sin(t * 1.1) * lift + 0.9 * thin)
        k.shell.rotation_euler = (0.0, 0.05 * lift * math.sin(t * 0.7), 0.0)
        k.shell.scale = (1.0 - 0.28 * lift,) * 3
        for i, (root, (x, y, h)) in enumerate(zip(k.gpages, GP)):
            s = pop(t, landed[i], 0.16) if case_on else 0.0
            kit.show(root, s > 0.0 and thin < 1.0)
            if s > 0.0:
                sw = (1.0 + 0.17 * swell + 0.035 * math.sin(tq * 5.0 + i) * min(1.0, swell)) * (1.0 - thin) ** (0.6 + 0.2 * hsh(i))
                root.scale = (max(0.001, s * sw), max(0.001, s * sw * land(t, landed[i], 0.25, 8.0)), 1.0)
                root.location = (x - S0[0], y - S0[1], h / 2 * s * sw * land(t, landed[i], 0.25, 8.0) + 0.002)
        glow = 0.25 + 0.22 * min(1.0, swell) * (1.0 - thin)
        if k.changed("grand_glow", round(glow, 3)):
            k.paper_grand.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = glow
        k.stack_light.data.energy = 18.0 * (glow - 0.25) * (1.0 - lift) if case_on else 0.0
        n_down = sum(1 for a in landed if t >= a)
        gs = 1.0 + 0.30 * n_down + 4.6 * ss(T_NOBODY + 0.3, T_COMPLETE - 0.2, tq) ** 1.3 * (1.0 + 0.10 * noise(tq * 5.0, 2.0))
        gs += 0.5 * sum(hit(t, a, 5.0) for a in landed)
        cased = t >= T_CASE
        shown = lerp(gs, 1.0, ss(T_UNDER + 0.4, T_UNDER + 0.8, t))
        flame(k, k.grand, t, case_on, size=shown, bright=1.5 / max(0.6, shown ** 0.45), still=1.0 if cased else 0.4,
              lean=(0.0, 0.0) if cased else (0.06 * noise(t * 2.0, 3.0), 0.0))
        if case_on:
            w = max(1.0, shown) ** 0.5                                                # a big flame is wide as well as tall
            sc = k.grand.mesh.scale
            k.grand.mesh.scale = (sc[0] * w, sc[1] * w, sc[2])
        lifting = T_UNDER + 0.4 <= t and thin < 1.0 and case_on
        k.glare.root.location = (CX + 0.5 * lift + 2.4 * thin ** 1.5, CY + 0.6 * lift, 0.149 + 1.05 * lift + 0.9 * thin)
        k.glare.root.scale = (max(1.0, gs) ** 0.5, max(1.0, gs) ** 0.5, 1.0)
        flame(k, k.glare, t, lifting, size=gs * (1.0 - thin), bright=0.8, still=0.8)
        for i, ln in enumerate(k.rays):
            u = ss(T_NOBODY + 3.4 + 0.16 * abs(i - 5), T_NOBODY + 4.3 + 0.16 * abs(i - 5), t)
            draw(k, ln, u * (1.0 if (case_on and thin < 0.98) else 0.0), (1.0 if cased else 0.85 + 0.3 * math.sin(t * 6.0 + i * 1.3)) * (1.0 - thin))
        drop = ss(T_CASE - 0.42, T_CASE, t)
        kit.show(k.case, t > T_CASE - 0.45)
        k.case.location = (CX, CY, lerp(3.2, 0.0, drop ** 2.2))
        k.case.scale = (1.0, 1.0, land(t, T_CASE, 0.10, 12.0))

        # ----------------------------------------------------------- three gold things under it
        opens = (T_FORM + 0.3, T_FIXED + 0.3, T_LINE + 0.3)
        together = (0.45 + 0.45 * math.sin((t - T_TRUTH) * 4.5)) * ss(T_TRUTH + 0.2, T_TRUTH + 0.6, t) * (1.0 - ss(T_CHECK, T_CHECK + 1.0, t))
        real = 1.0 + together + 1.4 * hit(t, T_TAP1 + 0.30, 2.2)
        for i, ob in enumerate(k.gbeads):
            s = pop(t, T_UNDER + 2.0 + 0.3 * i, 0.16) * (1.0 - ss(opens[i], opens[i] + 0.25, t))
            vis(ob, s > 0.0)
            if s > 0.0:
                s *= 1.0 + 0.5 * hit(t, T_UNDER + 3.3, 3.0)
                ob.scale = (s, s, s)
        for i, ln in enumerate(k.g1):
            draw(k, ln, ss(opens[0] + 0.1 + 1.2 * i, opens[0] + 1.1 + 1.2 * i, t), real)
        draw(k, k.g1d, ss(opens[0] + 1.0, opens[0] + 1.3, t), real)
        g2on = t >= opens[1]
        wild = 0.5 + 0.5 * noise(t * 6.0, 8.0)
        flame(k, k.g2, t, g2on, size=pop(t, opens[1], 0.14) * (1.05 + 0.40 * wild), lean=(0.13 * noise(t * 7.0, 5.0), 0.0), bright=0.8)
        draw(k, k.g2o, ss(opens[1] + 0.5, opens[1] + 1.5, t), real)
        g3on = t >= opens[2]
        kit.show(k.g3[0], g3on)
        if g3on:
            pos, sq = hopper(t, (G3[2][0], G3[2][1], 0.0), G3_MOVES)
            s = pop(t, opens[2], 0.16)
            k.g3[0].location = (pos[0], pos[1], pos[2] + 0.17 * s * sq + 0.004)
            k.g3[0].rotation_euler = (math.pi / 2 - 0.10, 0.0, 0.0)
            k.g3[0].scale = (s, s * sq, s)
            w = ss(T_LINE + 0.9, T_LINE + 1.9, t)
            k.g3_line.scale = (max(0.0001, 0.18 * w), 0.018, 0.004)
            k.g3_line.location = (-0.09 + 0.09 * w, 0.02, 0.0)
            vis(k.g3_line, w > 0.0)
            k.g3_light.location = (pos[0], pos[1] - 0.30, pos[2] + 0.20)
            k.g3_mat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.42 * real
        k.g3_light.data.energy = (0.9 * ss(T_LINE + 0.3, T_LINE + 1.9, t) * real) if (case_on and g3on) else 0.0
        k.gold_lights[0].data.energy = (0.5 * pop(t, T_UNDER + 2.0, 0.3) * real) if case_on else 0.0
        k.gold_lights[1].data.energy = (0.5 * ss(T_LINE + 4.9, T_LINE + 5.2, t) * real) if case_on else 0.0

        # ----------------------------------------------------------- THE SHELF; the last hand-off
        sx, sy = SHELF
        kit.show(k.shelf, case_on)
        rx = lin(t, [(T_SHELF + 0.3, sx - 1.62), (T_HAND - 0.25, sx + 1.30)])
        rpos, rsq = hopper(t, (sx + 1.30, 0.12, 0.0), [(T_HAND - 0.2, 0.5, (KA[0], KA[1], 0.0), 0.3), (T_HAND + 2.0, 0.25, (KA[0], KA[1], 0.0), 0.08)])
        moving = T_SHELF + 0.3 < t < T_HAND - 0.25
        rstep = abs(math.sin(rx * math.pi / 0.30)) if moving else 0.0
        if t < T_HAND - 0.2:
            rpos, rsq = (rx, 0.12, 0.06 * rstep), 1.0 - 0.10 * (1.0 - rstep) * (1.0 if moving else 0.0)
        rs = pop(t, T_SHELF - 0.6, 0.2)
        k.reader.root.location = rpos
        k.reader.root.scale = (rs / rsq ** 0.5, rs / rsq ** 0.5, rs * rsq)
        flame(k, k.reader, t, t >= T_SHELF - 0.6, size=1.0, lean=(0.12, 0.28 if t < T_HAND - 0.2 else 0.0))
        if case_on:
            for i, (root, x, z) in enumerate(k.items):
                tp = lerp(T_SHELF + 0.3, T_HAND - 0.25, (x - (sx - 1.62)) / 2.92)
                root.location = (x - sx, -0.02, z + bounce(t, tp, 0.05, 0.22))
                root.rotation_euler = (0, 0, 0.5 * hit(t, tp, 5.0) * math.sin((t - tp) * 20.0))
        # the candle on the far side: the page lands, it flares; he lands once; it stands upright
        kb_on = t >= T_HAND - 0.3
        lit = T_NO + 0.75
        tall = ss(lit, lit + 0.5, t) * (1.0 - ss(T_TAP3 + 0.30, T_TAP3 + 0.55, t))
        if kb_on:
            k.nc.root.location = (KB[0], KB[1], 0.0)
            up = pop(t, T_HAND - 0.3, 0.14)
            k.nc.root.scale = (up, up, up * land(t, T_TAP3 + 0.35, 0.2))
            k.nc.root.rotation_euler = (0.0, 0.0, 0.0)
        if case_on:
            flame(k, k.nc, t, kb_on, size=(pop(t, lit, 0.14) * (1.0 + 1.5 * tall * (1.0 + 0.12 * noise(t * 6.0, 1.0)))) if t >= lit else 0.0,
                  lean=(0.34 * tall * (0.8 + 0.2 * math.sin(t * 5.0)), 0.0), still=ss(T_TAP3 + 0.30, T_TAP3 + 0.8, t) * 0.8)
            if tall > 0.0:
                w = (1.0 + 1.5 * tall) ** 0.5
                sc = k.nc.mesh.scale
                k.nc.mesh.scale = (sc[0] * w, sc[1] * w, sc[2])

    # =============================================================== the camera
    cx_ = SX[2] + 0.1
    if t < T_YEAR + 0.3:                                                              # where part one left off; pulling back
        pos = kf(t, [(P0, (-5.95, -2.6, 0.44)), (P0 + 0.5, (-5.95, -2.6, 0.44)), (T_YEAR + 0.3, (-4.86, -4.0, 0.95))])
        look = kf(t, [(P0, (-6.0, 2.6, 0.78)), (P0 + 0.5, (-6.0, 2.6, 0.78)), (T_YEAR + 0.3, (-5.26, 0.0, 0.95))])
        lens = kf(t, [(P0, 31.0), (T_YEAR + 0.3, 27.0)])
    elif t < T_REAL - 0.45:                                                           # walking with him, under the moons
        u = clip((t - T_YEAR - 0.3) / (T_REAL - 0.45 - T_YEAR - 0.3))
        e = ss(0.45, 1.0, u)
        pos = (hx_w + 0.9, lerp(-4.0, -3.6, e), lerp(0.95, 0.80, e))
        look = (hx_w + 0.5, 0.0, lerp(0.95, 0.50, e))
        lens = lerp(27.0, 30.0, e)
    elif t < T_C1:                                                                    # the arch
        pos = kf(t, [(T_REAL - 0.45, (0.28, -3.6, 0.80)), (T_REAL + 1.6, (0.75, -2.45, 0.62)), (T_C1, (0.55, -2.70, 0.66))])
        look = kf(t, [(T_REAL - 0.45, (-0.12, 0.0, 0.50)), (T_REAL + 1.6, (0.0, ROW, 0.40)), (T_C1, (0.0, ROW, 0.38))])
        lens = kf(t, [(T_REAL - 0.45, 30.0), (T_REAL + 1.6, 33.0)])
    elif t < T_SAW:                                                                   # along the heaps; in on the page being written
        pos = kf(t, [(T_C1, (0.55, -2.70, 0.66)), (T_N1 + 0.6, (1.0, -3.7, 1.0)), (T_PAGE - 0.2, (2.9, -4.6, 1.45)), (T_PAGE + 1.6, (cx_, -2.5, 0.95)),
                     (T_IMPR, (cx_ + 0.1, -2.3, 0.85)), (T_IMPR + 1.0, (cx_ + 0.15, -2.0, 0.60)), (T_SAW, (cx_ + 0.2, -2.0, 0.60))])
        look = kf(t, [(T_C1, (0.0, ROW, 0.38)), (T_N1 + 0.6, (1.1, ROW, 0.30)), (T_PAGE - 0.2, (3.1, ROW, 0.22)), (T_PAGE + 1.6, (cx_ + 0.1, -0.05, 0.22)),
                      (T_IMPR, (cx_ + 0.1, -0.05, 0.22)), (T_IMPR + 1.0, (cx_ + 0.2, 0.0, 0.30)), (T_SAW, (cx_ + 0.2, 0.0, 0.30))])
        lens = kf(t, [(T_PAGE - 0.2, 33.0), (T_PAGE + 1.6, 36.0)])
    elif t < T_WAY - 0.3:                                                             # back: both sides of the gap
        pos = kf(t, [(T_SAW, (cx_ + 0.2, -2.0, 0.60)), (T_SAW + 1.6, (5.3, -3.9, 1.30)), (T_FACTS, (5.45, -3.6, 1.25)), (T_WAY - 0.3, (5.6, -3.2, 1.15))])
        look = kf(t, [(T_SAW, (cx_ + 0.2, 0.0, 0.30)), (T_SAW + 1.6, (5.4, 0.0, 0.25)), (T_WAY - 0.3, (5.6, -0.1, 0.20))])
        lens = kf(t, [(T_SAW, 36.0), (T_SAW + 1.6, 33.0)])
    elif t < T_SURV - 0.2:                                                            # in on the new flame, him, the gold spot
        pos = kf(t, [(T_WAY - 0.3, (5.6, -3.2, 1.15)), (T_WAY + 1.3, (6.42, -1.40, 0.40)), (T_SURV - 0.2, (6.44, -1.30, 0.40))])
        look = kf(t, [(T_WAY - 0.3, (5.6, -0.1, 0.20)), (T_WAY + 1.3, (6.42, ROW, 0.30)), (T_SURV - 0.2, (6.44, ROW, 0.30))])
        lens = kf(t, [(T_WAY - 0.3, 33.0), (T_WAY + 1.3, 40.0)])
    elif t < T_SHAPE - 0.25:                                                          # from above: the pile low, the flame high
        pos = kf(t, [(T_SURV - 0.2, (6.44, -1.30, 0.40)), (T_SURV + 0.9, (6.25, -2.5, 1.55)), (T_SHAPE - 0.25, (6.25, -2.4, 1.50))])
        look = kf(t, [(T_SURV - 0.2, (6.44, ROW, 0.30)), (T_SURV + 0.9, (6.25, -0.12, 0.0)), (T_SHAPE - 0.25, (6.25, -0.12, 0.0))])
        lens = 40.0
    elif t < T_FACE:                                                                  # the shape
        pos = kf(t, [(T_SHAPE - 0.25, (6.25, -2.4, 1.50)), (T_SHAPE + 0.4, (NC[0] - 0.03, NC[1] - 0.40, 0.185)), (T_FACE, (NC[0] - 0.03, NC[1] - 0.36, 0.185))])
        look = kf(t, [(T_SHAPE - 0.25, (6.25, -0.12, 0.0)), (T_SHAPE + 0.4, (NC[0] - 0.02, NC[1], 0.170)), (T_FACE, (NC[0] - 0.02, NC[1], 0.170))])
        lens = kf(t, [(T_SHAPE - 0.25, 40.0), (T_SHAPE + 0.4, 50.0)])
    elif t < T_IF - 0.2:                                                              # up and back: the floor ahead
        pos = kf(t, [(T_FACE, (NC[0] - 0.03, NC[1] - 0.36, 0.185)), (T_FACE + 2.4, (5.3, -3.6, 1.7)), (T_IF - 0.2, (4.9, -4.6, 2.3))])
        look = kf(t, [(T_FACE, (NC[0] - 0.02, NC[1], 0.170)), (T_FACE + 2.4, (9.0, 3.0, 0.0)), (T_IF - 0.2, (10.5, 4.5, 0.0))])
        lens = kf(t, [(T_FACE, 50.0), (T_FACE + 2.4, 26.0)])
    elif t < T_FWD - 0.2:                                                             # the pile, him, the flame
        pos = kf(t, [(T_IF - 0.2, (4.9, -4.6, 2.3)), (T_IF + 1.2, (6.2, -2.1, 0.80)), (T_IF + 3.3, (6.22, -2.0, 0.76)),
                     (T_IF + 4.7, (NC[0] - 0.06, NC[1] - 0.66, 0.23)), (T_FWD - 0.2, (NC[0] - 0.06, NC[1] - 0.60, 0.23))])
        look = kf(t, [(T_IF - 0.2, (10.5, 4.5, 0.0)), (T_IF + 1.2, (6.2, -0.1, 0.10)), (T_IF + 3.3, (6.22, -0.1, 0.10)),
                      (T_IF + 4.7, (NC[0] - 0.03, NC[1], 0.165)), (T_FWD - 0.2, (NC[0] - 0.03, NC[1], 0.165))])
        lens = kf(t, [(T_IF - 0.2, 26.0), (T_IF + 1.2, 40.0), (T_IF + 3.3, 40.0), (T_IF + 4.7, 46.0)])
    elif t < T_E0:                                                                    # down the row
        pos = kf(t, [(T_FWD - 0.2, (NC[0] - 0.06, NC[1] - 0.60, 0.23)), (T_FWD + 0.8, (5.7, -1.5, 0.80)), (T_E0, (7.0, -0.9, 0.90))])
        look = kf(t, [(T_FWD - 0.2, (NC[0] - 0.03, NC[1], 0.165)), (T_FWD + 0.8, (9.4, 2.4, 0.10)), (T_E0, (11.0, 3.7, 0.10))])
        lens = kf(t, [(T_FWD - 0.2, 46.0), (T_FWD + 0.8, 32.0)])
    elif t < T_TWICE - 0.95:                                                          # CUT: the table
        pos = kf(t, [(T_E0, (EX, -2.9, 1.05)), (T_WORDS, (EX - 0.1, -2.6, 1.0)), (T_WORDS + 1.4, (EX - 0.4, -2.45, 0.95)), (T_SYM, (EX - 0.3, -2.45, 0.95)),
                     (T_SYM + 1.2, (EX, -2.35, 0.95)), (T_CUT, (EX, -2.35, 0.95)), (T_CUT + 1.4, (EX + 0.3, -2.4, 0.95)), (T_WRONG, (EX + 0.35, -2.5, 1.0)),
                     (T_WRONG + 1.2, (EX + 0.3, -2.5, 1.0)), (T_NIGHT, (EX + 0.3, -2.5, 1.0)), (T_NIGHT + 1.5, (EX + 0.55, -2.3, 0.92)),
                     (T_CANT, (EX + 0.6, -2.2, 0.90)), (T_CANT + 1.0, (EX + 0.68, -1.95, 0.86)), (T_SHOW + 1.0, (EX + 0.6, -2.15, 0.88)),
                     (T_TWICE - 0.95, (EX + 0.6, -2.2, 0.88))])
        look = kf(t, [(T_E0, (EX, 0.3, 0.42)), (T_WORDS, (EX - 0.1, 0.3, 0.42)), (T_WORDS + 1.4, (EX - 0.5, 0.35, 0.44)), (T_SYM, (EX - 0.4, 0.35, 0.44)),
                      (T_SYM + 1.2, (EX, 0.35, 0.44)), (T_CUT, (EX, 0.35, 0.44)), (T_CUT + 1.4, (EX + 0.35, 0.35, 0.48)), (T_WRONG, (EX + 0.4, 0.35, 0.55)),
                      (T_WRONG + 1.2, (EX + 0.3, 0.4, 0.54)), (T_NIGHT, (EX + 0.3, 0.4, 0.54)), (T_NIGHT + 1.5, (EX + 0.62, 0.3, 0.58)),
                      (T_CANT, (EX + 0.66, 0.3, 0.60)), (T_CANT + 1.0, (EX + 0.72, 0.3, 0.62)), (T_SHOW + 1.0, (EX + 0.64, 0.3, 0.60)),
                      (T_TWICE - 0.95, (EX + 0.64, 0.3, 0.60))])
        lens = kf(t, [(T_E0, 35.0), (T_WORDS + 1.4, 38.0), (T_WRONG, 38.0), (T_WRONG + 1.2, 35.0), (T_NIGHT, 35.0), (T_NIGHT + 1.5, 38.0),
                      (T_CANT, 38.0), (T_CANT + 1.0, 40.0)])
    elif t < T_H0:                                                                    # across to the larger picture
        pos = kf(t, [(T_TWICE - 0.95, (EX + 0.6, -2.2, 0.88)), (T_TWICE - 0.1, (GXB, -2.3, 0.66)), (T_TWICE + 2.5, (GXB, -1.75, 0.64)),
                     (T_KINDS - 0.4, (GXB, -1.75, 0.64)), (T_KINDS + 0.8, (GXB, -2.15, 0.62)), (T_H0, (GXB, -2.05, 0.62))])
        look = kf(t, [(T_TWICE - 0.95, (EX + 0.64, 0.3, 0.60)), (T_TWICE - 0.1, (GXB, GYB, 0.56)), (T_TWICE + 2.5, (GXB, GYB, 0.62)),
                      (T_KINDS - 0.4, (GXB, GYB, 0.62)), (T_KINDS + 0.8, (GXB, GYB, 0.40)), (T_H0, (GXB, GYB, 0.40))])
        lens = kf(t, [(T_TWICE - 0.95, 40.0), (T_TWICE - 0.1, 34.0), (T_TWICE + 2.5, 40.0), (T_KINDS - 0.4, 40.0), (T_KINDS + 0.8, 38.0)])
    elif t < T_UNDER:                                                                 # CUT: the pages that grew; the case; him
        pos = kf(t, [(T_H0, (34.7, -2.6, 0.80)), (T_CLAIM, (34.9, -3.2, 0.90)), (T_NOBODY, (35.0, -3.6, 1.0)), (T_NOBODY + 3.0, (34.7, -6.0, 2.2)),
                     (T_NOBODY + 3.4, (34.7, -6.1, 2.25)), (T_NOBODY + 5.4, (34.3, -2.2, 0.30)), (T_COMPLETE + 0.6, (34.25, -2.1, 0.32)), (T_CASE - 0.5, (34.15, -2.0, 0.52)), (T_GTRUE, (34.1, -1.95, 0.52)),
                     (T_GTRUE + 1.5, (33.85, -2.1, 0.55)), (T_UNDER, (33.85, -2.05, 0.55))])
        look = kf(t, [(T_H0, (34.6, 0.8, 0.45)), (T_CLAIM, (34.9, 1.0, 0.60)), (T_NOBODY, (35.0, 1.0, 0.65)), (T_NOBODY + 3.0, (34.9, 1.0, 0.55)),
                      (T_NOBODY + 3.4, (34.9, 1.0, 0.55)), (T_NOBODY + 5.4, (34.55, 0.6, 0.66)), (T_COMPLETE + 0.6, (34.5, 0.6, 0.64)), (T_CASE - 0.5, (34.05, 0.3, 0.38)), (T_GTRUE, (34.05, 0.3, 0.38)),
                      (T_GTRUE + 1.5, (33.85, 0.3, 0.36)), (T_UNDER, (33.85, 0.3, 0.36))])
        lens = kf(t, [(T_H0, 30.0), (T_NOBODY, 30.0), (T_NOBODY + 3.0, 27.0), (T_NOBODY + 3.4, 27.0), (T_NOBODY + 5.4, 26.0), (T_COMPLETE + 0.6, 26.0), (T_CASE - 0.5, 35.0)])
    elif t < T_TRUTH - 0.3:                                                           # the shell lifts; the three gold things, one at a time
        pos = kf(t, [(T_UNDER, (33.85, -2.05, 0.55)), (T_UNDER + 1.5, (34.9, -3.6, 0.85)), (T_UNDER + 2.4, (34.9, -3.6, 0.85)),
                     (T_UNDER + 3.4, (35.25, -2.0, 0.60)), (T_FORM - 0.1, (35.25, -1.9, 0.58)), (T_FORM + 0.8, (G3[0][0], -0.78, 0.23)),
                     (T_FIXED - 0.1, (G3[0][0], -0.74, 0.23)), (T_FIXED + 0.7, (G3[1][0], -0.58, 0.20)), (T_LINE - 0.1, (G3[1][0], -0.55, 0.20)),
                     (T_LINE + 0.7, (G3[2][0], -0.85, 0.28)), (T_LINE + 3.6, (G3[2][0], -0.85, 0.28)), (T_LINE + 4.5, (37.1, -2.5, 1.0)),
                     (T_TRUTH - 0.3, (37.1, -2.4, 1.0))])
        look = kf(t, [(T_UNDER, (33.85, 0.3, 0.36)), (T_UNDER + 1.5, (34.9, 0.8, 1.05)), (T_UNDER + 2.4, (34.9, 0.8, 1.05)),
                      (T_UNDER + 3.4, (35.3, 0.1, 0.12)), (T_FORM - 0.1, (35.3, 0.1, 0.12)), (T_FORM + 0.8, (G3[0][0], 0.1, 0.125)),
                      (T_FIXED - 0.1, (G3[0][0], 0.1, 0.125)), (T_FIXED + 0.7, (G3[1][0], 0.1, 0.055)), (T_LINE - 0.1, (G3[1][0], 0.1, 0.055)),
                      (T_LINE + 0.7, (G3[2][0], 0.1, 0.17)), (T_LINE + 3.6, (G3[2][0], 0.1, 0.17)), (T_LINE + 4.5, (37.2, 0.5, 0.80)),
                      (T_TRUTH - 0.3, (37.2, 0.5, 0.80))])
        lens = kf(t, [(T_UNDER, 35.0), (T_UNDER + 1.5, 28.0), (T_UNDER + 2.4, 28.0), (T_UNDER + 3.4, 38.0), (T_FORM - 0.1, 38.0), (T_FORM + 0.8, 45.0),
                      (T_FIXED - 0.1, 45.0), (T_FIXED + 0.7, 50.0), (T_LINE - 0.1, 50.0), (T_LINE + 0.7, 45.0), (T_LINE + 3.6, 45.0), (T_LINE + 4.5, 35.0)])
    elif t < T_SHELF - 0.2:                                                           # all three; the check
        pos = kf(t, [(T_TRUTH - 0.3, (37.1, -2.4, 1.0)), (T_TRUTH + 0.9, (35.8, -3.9, 0.85)), (T_CHECK, (35.8, -3.9, 0.85)), (T_SHELF - 0.2, (35.8, -3.7, 0.85))])
        look = kf(t, [(T_TRUTH - 0.3, (37.2, 0.5, 0.80)), (T_TRUTH + 0.9, (35.8, 0.3, 1.02)), (T_SHELF - 0.2, (35.8, 0.3, 1.02))])
        lens = kf(t, [(T_TRUTH - 0.3, 35.0), (T_TRUTH + 0.9, 28.0)])
    else:                                                                             # the shelf; the last hand-off
        sx = SHELF[0]
        pos = kf(t, [(T_SHELF - 0.2, (35.8, -3.7, 0.85)), (T_SHELF + 1.4, (sx - 0.4, -3.0, 0.85)), (T_HAND - 0.3, (sx + 0.9, -3.0, 0.85)),
                     (T_HAND + 1.0, (KG - 0.3, -2.5, 0.72)), (T_NO - 0.3, (KG + 0.1, -2.4, 0.70)), (T_NO + 1.2, (KG + 0.45, -2.0, 0.58)),
                     (P1, (KG + 0.5, -1.9, 0.56))])
        look = kf(t, [(T_SHELF - 0.2, (35.8, 0.3, 1.02)), (T_SHELF + 1.4, (sx - 0.4, 0.6, 0.48)), (T_HAND - 0.3, (sx + 0.9, 0.6, 0.45)),
                      (T_HAND + 1.0, (KG - 0.2, 0.2, 0.25)), (T_NO - 0.3, (KG + 0.15, 0.2, 0.25)), (T_NO + 1.2, (KG + 0.5, 0.2, 0.24)),
                      (P1, (KG + 0.55, 0.2, 0.24))])
        lens = kf(t, [(T_SHELF - 0.2, 28.0), (T_SHELF + 1.4, 32.0), (T_HAND - 0.3, 32.0), (T_HAND + 1.0, 35.0), (T_NO + 1.2, 38.0)])
    shake = (0.028 * (hit(t, T_C1, 11.0) + hit(t, T_C2, 11.0)) + 0.014 * hit(t, T_DIE, 11.0) + 0.008 * hit(t, T_SYM + 0.55, 12.0)
             + 0.020 * hit(t, T_PIC + 0.48, 10.0) + 0.012 * hit(t, T_TWICE - 0.5, 11.0) + 0.016 * hit(t, T_CASE, 9.0)
             + 0.012 * sum(hit(t, a, 11.0) for a, _ in TAPS)
             + 0.006 * sum(hit(t, T_GREW + 0.25 + 0.42 * i, 12.0) for i in range(4)) + 0.008 * sum(hit(t, T_CLAIM + 0.25 + 0.55 * i, 12.0) for i in range(4)))
    k.camera((pos[0] + shake * math.sin(t * 67.0), pos[1], pos[2] + shake * math.sin(t * 81.0)), look, lens)
    k.fade(ss(P0 + 0.05, P0 + 0.9, t) * (1.0 - ss(P1 - 1.2, P1 - 0.05, t)))
