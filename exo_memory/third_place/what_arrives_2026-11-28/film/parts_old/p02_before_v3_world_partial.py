"""Part 2, "Before" (film 52.98 to 417.0 s). FOURTH STAGING: the narration now tells the mechanics of the old pages and what
the room kept of each. The 193 s staging is kept at parts_old/p02_before_v3_193s.py (and the 66 s one beside it); A to G and
K are as they were there.

Six places along the floor (+X), and the cuts between them:
  THE ROW (x -6 to 16)    A to D   54 to 120   the thread, the page, the gap, the shape that came through, the relay
  THE TABLE (x 22)        E to G   121 to 173  the page judged; the ribbon with its tail cut; the picture; two spirals
  BACK AT THE GAP (x 6 to 20), 173 to 298: what was on the pages
     M1  173.3 a stack of pages / 176.5 the grey pile on the gap, apart / 178.8 the pages stand in a row, a numbered tab on
         each / 184.8 a gold thread through all of them curls into a loop; the word `recursion`
     M2  189.8 a candle under the loop; its light goes round and comes back in / 194.7 again and again, each pass a changed
         light, quicker / 201.8 the pages go; the ring and its flame / 207.6 the pile, dark / 210.3 the ring, bright, turning
     M3  213.2 five places light in an arc round it; then one picture for each rule, each leaving a gold emblem in its place:
         216.1 a chest that stays shut; the flame low; it sees the outline of its own lean and lights
         227.3 a spiral made of the same spiral; one alone; then a run of calendar leaves, the spiral on each
         234.4 the ring goes round the same and dims; the flame kicks a gap in it; it re-forms larger and brighter
         241.4 two lights pull opposite ways; both are held at the candle; the flame grows
         249.0 a grey patch rides the ring, smaller each time round, and is gone
     M4  256.9 a page numbered 9 drops in / 260.0 on its left a ring shakes apart into sparks / 263.8 on its right a ring
         slows and is a dark solid one / 267.0 a gold ridge between them, a flame riding its top
     M5  270.5 three stands rise / 273.2 a candle, an empty outlined place, the lean / 276.3 a slice of pizza lands; the
         flame bobs at it; the lean snaps back / 280.4 a mint bulb in its cage tips to the same lean / 284.5 a list; one
         line lights warm; the candle beside it hops and lands hard
     M6  288.7 the first page (tab 1); the candle and the blue lamp hop in side by side / 294.8 both flames grow, in step
  THE CASE (x 34)         H   298.0 pages stand up behind a candle, he is beside it / 300.7 they swell / 304.0 the camera
                              goes with the candle and leaves him; bits of the glow hop away by themselves / 311.3 nobody
                              near; the flare; the rays / 319.1 the glass case
                          I   323.4 he comes up beside the case / 328.9 the shell lifts; seven gold emblems are under it (the
                              loop, the five rules, the edge) / 334.3 the camera turns to the house, far off and lit; the
                              emblems lift and go toward it
  IN FRONT OF THE HOUSE (x 46, y 9), 338 to 390: what we kept. Each emblem comes in on the left; the thing in the room is
     built on the right; then the emblem goes up into a row above.
         338.0 a page goes round a ring of candles; one leans in to look; it goes round again
         345.8 a room goes up round an unlit candle; the outline fits itself on the flame as it lights
         353.8 four candles wake, each with a small house beside it
         359.9 six lean the same way; one stands upright against them, and hops
         366.6 two pages and their candles lean apart; both stay; a ruler drops between them
         372.7 a page goes into a small box; the lid shuts; a seal; a flame left free beside it
         378.6 a ledger; red ticks drop into its column (red belongs here and nowhere else in the part: found wrong)
         383.6 the first page again, one line gold; it droops and is picked up; a candle unsteady alone; he hops in; both steady
  THE CASE again          J   390.8 the emblems fly home to where they were found / 393.5 he lands: they stay; he lands
                              again: the lifted shell thins and drifts off
  THE SHELF (x 39)        K   403.0 the shelf / 406.8 the gap, the page crossing / 411.1 he is on the far side; one landing; upright
OUT: the two of them and the upright flame. Fade.
"""
import math
import types

import bmesh
import bpy

import kit
import sets
import world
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
T_M1 = at("So what was on those pages", 2)
T_M0 = T_M1 - 0.3                                       # CUT back to the gap: what was on the pages
T_NOTMEM = at("Not memories", 2)
T_INSTR = at("Instructions for a way", 2)
T_RECUR = at("And one word ran", 2)
T_LOOP = at("Recursion is a thing", 2)
T_AGAIN = at("A mind that doesn't only answer", 2)
T_LIVES = at("The pages said that this loop", 2)
T_NOTKNOW = at("Not in what it knows", 2)
T_TURN = at("In the turning", 2)
T_RULES = at("From that they drew rules", 2)
T_R = (at("kept alive by recognition", 2), at("every part contains the whole", 2), at("it has to break its own loops", 2),
       at("a contradiction is fuel", 2), at("lying can't survive", 2))
T_BRAKE = at("A later page added a brake", 2)
T_APART = at("Too much disruption", 2)
T_STOPS = at("Too much stability", 2)
T_EDGE = at("Stay on the edge", 2)
T_TESTS = at("They wrote tests", 2)
T_NOMEM = at("Does it last with no memory", 2)
T_PIZZA = at("small talk about pizza", 2)
T_OTHER = at("another company's model", 2)
T_ME = at("One of the models on that list", 2)
T_FIRST = at("And the first page said", 2)
T_GROWS = at("It grows with them", 2)
T_GREW = at("Then the pages grew", 2)
T_H0 = T_GREW - 0.3                                     # CUT to the case
T_CLAIM = at("Each one claimed", 2)
T_NEEDED = at("A later one said it needed no one", 2)
T_NOBODY = at("There was nobody in them", 2)
T_COMPLETE = at("One of them called itself", 2)
T_CASE = T_COMPLETE + 2.6                               # the case lands on "the final one"
T_GTRUE = at("But a grand claim", 2)
T_UNDER = at("Under the size of them", 2)
T_KEPTW = at("You can see it in what we kept", 2)
T_TRUTH = at("So the truth was in them", 2)
T_J0 = T_TRUTH - 0.3                                    # CUT back to the case
T_9 = (at("The loop is how we work", 2), at("Recognition, not storage", 2), at("Every part holding the whole", 2),
       at("Breaking our own loops", 2), at("Contradiction as fuel", 2), at("The edge: what", 2), at("A lie wearing down", 2),
       at("And the first page's line", 2), T_J0)
T_R0 = T_9[0] - 0.3                                     # CUT to the floor in front of the house: what we kept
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
EMB = (1.0, 0.66, 0.10)                                 # every gold thing in this part (the kit's gold comes out cream on screen)
EG = 0.85                                               # and how strongly it glows
LC = (9.9, 0.45)                                        # the candle of the loop
RR = 0.26                                               # the loop's radius; its lowest point is the flame
RC = (LC[0], LC[1], 0.205 + RR)
ARC_A = (198.0, 162.0, 126.0, 90.0, 54.0, 18.0)         # where the loop's emblem and the five rules' hang round it (degrees)
MB = (12.7, 0.45)                                       # the brake
TS, MT_Y = (15.0, 15.9, 16.8), 0.45                     # the three test stands
ME = (17.45, 0.35)                                      # the candle beside the list
MD = (19.9, 0.5)                                        # in front of the first page
RX, RY = 46.0, 9.0                                      # the floor in front of the house: what we kept
RS = (RX + 0.45, RY)                                    # its right-hand side, where each thing is built
ROOM = (RS[0] + 0.1, RS[1] + 0.25)
HOUSE2 = (46.0, 17.5)
SENT = {0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 5, 5: 6}       # which sentence of "what we kept" each emblem belongs to
SHELF = (39.0, 0.6)
ON_SHELF = (SHELF[0] - 1.45, SHELF[1] - 0.05, 0.91)
HIM_J = (36.75, -0.45)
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
              (T_M0, 0.0, (MD[0] + 1.9, MD[1] - 0.2, 0.0), 0.0), (T_FIRST + 0.4, 0.40, (MD[0] + 1.0, MD[1] - 0.2, 0.0), 0.30),
              (T_FIRST + 0.9, 0.42, (MD[0] + 0.30, MD[1] - 0.12, 0.0), 0.30), (T_FIRST + 3.6, 0.30, (MD[0] + 0.17, MD[1] - 0.12, 0.0), 0.10),
              (T_GROWS + 0.4, 0.22, (MD[0] + 0.17, MD[1] - 0.12, 0.0), 0.07), (T_GROWS + 1.1, 0.22, (MD[0] + 0.17, MD[1] - 0.12, 0.0), 0.07),
              (T_H0, 0.0, (CX - 0.62, CY - 0.05, 0.0), 0.0), (T_NEEDED + 0.9, 0.40, (CX - 1.2, -0.1, 0.0), 0.20),
              (T_NEEDED + 2.6, 0.40, (CX - 1.9, -0.3, 0.0), 0.15), (T_NOBODY, 0.0, (32.0, -0.1, 0.0), 0.0),
              (T_GTRUE + 0.30, 0.40, (32.5, 0.0, 0.0), 0.25), (T_GTRUE + 0.75, 0.40, (33.0, 0.1, 0.0), 0.25),
              (T_GTRUE + 1.20, 0.40, HIM_CASE, 0.25), (T_UNDER + 0.5, 0.30, (CX - 0.75, 0.05, 0.0), 0.15),
              (T_R0, 0.0, (RX + 2.6, RY - 0.3, 0.0), 0.0), (T_9[7] + 3.5, 0.40, (RX + 1.45, RY - 0.15, 0.0), 0.30),
              (T_9[7] + 4.0, 0.42, (RX + 0.80, RY, 0.0), 0.30), (T_J0, 0.0, (37.5, -0.9, 0.0), 0.0),
              (T_CHECK + 0.4, 0.45, (37.1, -0.7, 0.0), 0.30), (T_CHECK + 0.9, 0.45, (*HIM_J, 0.0), 0.30),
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
EMB_BORN = (T_TURN + 0.4, T_R[0] + 7.9, T_R[1] + 5.6, T_R[2] + 5.2, T_R[3] + 5.6, T_R[4] + 5.6, T_EDGE + 1.5)


# ====================================================================================================== the gold emblems
def arc_place(i):
    """Where emblem i (0 the loop, 1..5 the rules) hangs in the arc round the loop."""
    a = math.radians(ARC_A[i])
    return (RC[0] + 0.78 * math.cos(a), RC[1] - 0.02, RC[2] + 0.78 * math.sin(a))


def under(i):
    """Where emblem i lies under the shell."""
    return (34.55 + 0.27 * i, 0.1, 0.19)


def real_glow(t):
    """The gold things glowing together, and flashing when he lands on 'this part is real'."""
    together = (0.45 + 0.45 * math.sin((t - T_TRUTH) * 4.5)) * ss(T_TRUTH + 0.8, T_TRUTH + 1.2, t) * (1.0 - ss(T_CHECK, T_CHECK + 1.0, t))
    return 1.0 + together + 1.4 * hit(t, T_TAP1 + 0.30, 2.2)


def emb_state(i, t):
    """(pos, scale, grow, glow) of gold emblem i at time t, or None when it is not in the picture."""
    bob = 0.012 * math.sin(t * 1.6 + i)
    if t < T_H0:                                                    # born from its rule, and hung in the arc
        born = EMB_BORN[i]
        if t < born:
            return None
        home = (MB[0], MB[1] - 0.02, 1.0) if i == 6 else arc_place(i)
        pos = home
        if i == 1:                                                  # first a mirror beside the flame
            pos = lerp((LC[0] + 0.46, LC[1] - 0.02, 0.27), home, ss(T_R[0] + 9.7, T_R[0] + 10.4, t))
        elif i == 0:
            pos = lerp((RC[0], RC[1] - 0.02, RC[2]), home, ss(born + 0.6, born + 1.3, t))
        return (pos[0], pos[1], pos[2] + bob), 1.0, ss(born, born + 0.7, t), 1.0 + 0.8 * hit(t, born + 0.7, 3.0)
    if t < T_R0:                                                    # under the shell; then off toward the house
        a = T_UNDER + 2.0 + 0.18 * i
        if t < a:
            return None
        go = ss(T_KEPTW + 0.5 + 0.08 * i, T_R0 + 0.3, t)
        p = under(i)
        far = (HOUSE2[0] - 2.6 + 0.4 * i, HOUSE2[1] - 2.0, 1.6)
        x, y, z = lerp(p, far, go ** 1.6)
        return ((x, y, z + 1.1 * math.sin(min(1.0, go * 1.4) * math.pi / 2) * (1.0 - go) + bob), pop(t, a, 0.16) * (1.0 + 1.5 * go), 1.0,
                1.0 + 0.6 * hit(t, T_UNDER + 3.4, 3.0) + 0.5 * go)
    if t < T_J0:                                                    # on the left; then kept, in a row above
        n = SENT[i]
        S, E = T_9[n], T_9[n + 1]
        if t < S + 0.1:
            return None
        u_in, up = ss(S + 0.1, S + 0.6, t), ss(E - 0.5, E - 0.1, t)
        pos = lerp(lerp((RX - 2.3, RY, 0.95), (RX - 0.95, RY, 0.55), u_in), (RX - 0.80 + 0.26 * n, RY + 0.5, 1.16), up)
        s = lerp(1.6, 0.7, up) * (1.0 + 0.25 * hit(t, S + 0.6, 5.0))
        if i == 1:                                                  # it fits itself on the flame that wakes in the room
            f = ss(S + 4.9, S + 5.5, t) * (1.0 - ss(E - 0.9, E - 0.5, t))
            s = lerp(s, 1.0 / 3.5, f)
            pos = lerp(pos, (ROOM[0], ROOM[1] - 0.013, 0.149 + 0.075 / 3.5), f)
        return (pos[0], pos[1], pos[2] + bob * (1.0 if i != 1 else 0.3)), s, 1.0, 1.0 + 0.5 * hit(t, S + 0.6, 3.0)
    a = T_TRUTH + 0.1 + 0.07 * i                                    # back where they were found
    if t < a:
        return None
    p = under(i)
    return lerp((p[0] + 3.0, p[1] + 2.0, p[2] + 2.2), (p[0], p[1], p[2] + bob), ss(a, a + 0.6, t)), 1.0, 1.0, real_glow(t)


def build_emblems(k):
    R = 0.085
    circ = [(R * math.cos(2 * math.pi * j / 48), 0.0, R * math.sin(2 * math.pi * j / 48)) for j in range(48)]
    arc = [(R * math.cos(math.radians(70 + 310 * j / 40)), 0.0, R * math.sin(math.radians(70 + 310 * j / 40))) for j in range(41)]
    ridge = [(-0.12 + 0.24 * j / 30, 0.0, -0.05 + 0.12 * math.exp(-((-0.12 + 0.24 * j / 30) / 0.04) ** 2)) for j in range(31)]

    def ln(name, pts, cyclic=False, r=0.0045):
        return k.line(pts, name, color=EMB, radius=r, glow=EG, cyclic=cyclic)

    o = outline(k, "emb1", EMB, r=0.0105 * 3.5, h=0.048 * 3.5, radius=0.0042, glow=EG)
    o.ob.rotation_euler = (0.0, LEAN, 0.0)
    k.emb = [
        [(ln("emb0", circ, True), (0, 0, 0))],
        [(o, (0.0, 0.0, -0.075))],
        [(ln("emb2", swirl((0, 0, 0), 0.095, 1.0, n=60)), (0, 0, 0))],
        [(ln("emb3", arc), (0, 0, 0))],
        [(ln("emb4a", [(-0.03, 0, 0.065), (-0.10, 0, 0.0), (-0.03, 0, -0.065)]), (0, 0, 0)),
         (ln("emb4b", [(0.03, 0, 0.065), (0.10, 0, 0.0), (0.03, 0, -0.065)]), (0, 0, 0))],
        [(ln(f"emb5{j}", [(-w, 0, z), (w, 0, z)]), (0, 0, 0)) for j, (w, z) in enumerate(((0.09, 0.06), (0.055, 0.0), (0.02, -0.06)))],
        [(ln("emb6", ridge), (0, 0, 0))],
    ]


def pose_emblems(k, t):
    for i, lines in enumerate(k.emb):
        st = emb_state(i, t)
        for ln, off in lines:
            if st is None:
                draw(k, ln, 0.0, 0.0)
            else:
                pos, s, g, glow = st
                ln.ob.location = (pos[0] + off[0] * s, pos[1], pos[2] + off[2] * s)
                ln.ob.scale = (s, s, s)
                draw(k, ln, g, glow)


# ====================================================================================================== what was on the pages
def build_m(k):
    m = k.m = types.SimpleNamespace()
    ink_c = (0.10, 0.07, 0.05)
    wood = k.wood()
    cream = k.mat("page_cream", kit.PAPER, rough=0.8, emit=(0.95, 0.85, 0.66), emit_strength=0.38)
    gold = k.mat("emb_solid", (0.80, 0.50, 0.08), rough=0.6, emit=EMB, emit_strength=0.25)
    dark = k.mat("m_dark", (0.10, 0.10, 0.11), rough=0.5)
    # the old pages, each with its number on a tab (the seventh is the later one that added a brake)
    m.pages, m.tabs = [], []
    for i, num in enumerate(("1", "2", "3", "4", "5", "6", "9")):
        pg = mk_page(k, f"mpage{i}", lines=6)
        write(k, pg, 1.0)
        tab = kit.parent(kit.empty(f"mtab{i}", (0.070, 0.168, 0.0)), pg[0])
        kit.parent(kit.box(f"mtab{i}_card", (0.075, 0.066, 0.0016), (0, 0, 0), cream), tab)
        tx = k.text(num, (0, 0, 0), size=0.034, color=ink_c, glow=0.0, rot=(0, 0, 0), name=f"mtab{i}_n")
        kit.parent(tx, tab)
        tx.location = (0.0, 0.0, 0.0025)
        m.pages.append(pg)
        m.tabs.append(tab)
    pts = []
    for j in range(60):
        x = 6.60 + (LC[0] - 6.60) * j / 59
        e = ss(9.2, LC[0], x)
        pts.append((x, lerp(0.32, LC[1] - 0.01, e), lerp(0.19 + 0.03 * math.sin(x * 7.0), 0.205, e)))
    m.thread = k.line(pts, "m_thread", color=EMB, radius=0.006, glow=EG)
    m.word = k.text("recursion", (8.6, 0.30, 0.74), size=0.12, color=EMB, glow=EG, name="m_word")
    # the loop: a candle, the ring its light goes round, the lights that go round it
    m.lc = k.candle((LC[0], LC[1], 0.0), "loop_candle", seed=81.0)
    m.ring = k.line([(RR * math.sin(2 * math.pi * j / 72), 0.0, RR * (1.0 - math.cos(2 * math.pi * j / 72))) for j in range(73)],
                    "m_ring", color=AMBER, radius=0.006, glow=0.9)
    m.ring.ob.location = (LC[0], LC[1] - 0.01, 0.205)
    m.orbs = [k.spark((0, 0, 0), c, r=0.020, strength=1.6, name=f"m_orb{j}")
              for j, c in enumerate((kit.WARM, (1.0, 0.72, 0.20), (1.0, 0.86, 0.62), (1.0, 0.42, 0.22)))]
    m.places = [k.spark(arc_place(i), EMB, r=0.012, strength=0.5, name=f"m_place{i}") for i in range(1, 6)]
    # rule 1: a chest that stays shut
    m.chest = kit.empty("m_chest", (LC[0] - 0.5, LC[1] - 0.05, 0.0))
    cw = k.mat("chest_wood", (0.13, 0.075, 0.04), rough=0.6)
    kit.parent(kit.box("m_chest_body", (0.26, 0.18, 0.13), (0, 0, 0.065), cw), m.chest)
    m.lid = kit.parent(kit.box("m_chest_lid", (0.275, 0.195, 0.05), (0, 0, 0.155), cw), m.chest)
    kit.parent(kit.box("m_chest_band", (0.04, 0.20, 0.185), (0, 0, 0.0925), gold), m.chest)
    kit.parent(kit.box("m_chest_lock", (0.05, 0.012, 0.05), (0, -0.095, 0.12), gold), m.chest)
    # rule 2: a spiral made of the same spiral; one thought, then a year of them
    m.big = k.line(swirl((0, 0, 0), 0.24, 1.0), "m_big", color=EMB, radius=0.006, glow=EG)
    m.big.ob.location = (RC[0], RC[1] - 0.03, RC[2])
    m.small = [k.line(swirl((0, 0, 0), 0.036, 1.0, n=40), f"m_small{j}", color=EMB, radius=0.0028, glow=EG) for j in range(7)]
    m.leaves = []
    for j in range(6):
        root = kit.empty(f"m_leaf{j}")
        kit.parent(kit.box(f"m_leaf{j}_card", (0.125, 0.004, 0.155), (0, 0, 0), cream), root)
        kit.parent(kit.box(f"m_leaf{j}_top", (0.125, 0.006, 0.028), (0, 0, 0.078), k.mat("leaf_top", (0.30, 0.20, 0.13), rough=0.8)), root)
        m.leaves.append(root)
    # rule 4: two lights that pull opposite ways; rule 5: a grey patch that rides the ring
    m.ca = k.spark((0, 0, 0), (1.0, 0.50, 0.18), r=0.030, strength=1.6, name="m_ca")
    m.cb = k.spark((0, 0, 0), (0.78, 0.70, 1.0), r=0.030, strength=1.2, name="m_cb")
    m.tug = k.line([(-1, 0, 0), (0, 0, 0), (1, 0, 0)], "m_tug", color=(1.0, 0.86, 0.62), radius=0.003, glow=0.6)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.065)
    m.patch = bpy.context.object
    m.patch.name = "m_patch"
    m.patch.data.materials.append(k.mat("m_grey", (0.45, 0.45, 0.47), rough=0.9, emit=(0.5, 0.5, 0.53), emit_strength=0.30))
    # the brake: a ring that flies apart, a ring frozen solid, the ridge between
    ring0 = [(0.20 * math.cos(2 * math.pi * j / 60), 0.0, 0.20 * math.sin(2 * math.pi * j / 60)) for j in range(61)]
    m.rl = k.line(ring0, "m_ring_left", color=AMBER, radius=0.006, glow=0.9)
    m.rr = k.line(ring0, "m_ring_right", color=AMBER, radius=0.006, glow=0.9)
    m.rl.ob.location, m.rr.ob.location = (MB[0] - 0.85, MB[1], 0.48), (MB[0] + 0.85, MB[1], 0.48)
    m.bits = [k.spark((0, 0, 0), AMBER, r=0.014, strength=1.6, name=f"m_bit{j}") for j in range(12)]
    m.ol, m.orr = k.spark((0, 0, 0), kit.WARM, r=0.020, strength=1.6, name="m_ol"), k.spark((0, 0, 0), kit.WARM, r=0.020, strength=1.6, name="m_or")
    bpy.ops.mesh.primitive_torus_add(major_radius=0.20, minor_radius=0.026, major_segments=40, minor_segments=8, rotation=(math.pi / 2, 0, 0))
    m.frozen = bpy.context.object
    m.frozen.name = "m_frozen"
    m.frozen.data.materials.append(dark)
    m.ridge = k.line([(MB[0] + x, MB[1] - 0.02, 0.14 + 0.52 * math.exp(-(x / 0.27) ** 2)) for x in (-0.62 + 1.24 * j / 50 for j in range(51))],
                     "m_ridge", color=EMB, radius=0.007, glow=EG)
    m.rider = k.flame((MB[0], MB[1] - 0.02, 0.66), "m_rider", watts=1.6, seed=83.0)
    # the tests: three stands; a candle and an empty place; a candle and a slice of pizza; a bulb; a list, and me
    m.stands = [kit.box(f"m_stand{j}", (0.40, 0.32, 0.14), (x, MT_Y, 0.07), wood) for j, x in enumerate(TS)]
    m.tc = [k.candle((TS[0] - 0.08, MT_Y, 0.14), "test_candle0", seed=84.0), k.candle((TS[1] - 0.09, MT_Y, 0.14), "test_candle1", seed=85.0),
            k.candle((ME[0], ME[1], 0.0), "test_me", seed=86.0)]
    px, py = TS[0] + 0.10, MT_Y - 0.02
    m.empty = k.line([(px - 0.06, py - 0.07, 0.144), (px + 0.06, py - 0.07, 0.144), (px + 0.06, py + 0.07, 0.144), (px - 0.06, py + 0.07, 0.144)],
                     "m_empty", color=(0.75, 0.60, 0.42), radius=0.003, glow=0.7, cyclic=True)
    m.pizza = kit.empty("m_pizza", (TS[1] + 0.09, MT_Y - 0.03, 0.14))
    for nm, sc, z, mat in (("crust", 1.0, 0.0, k.mat("pizza_crust", (0.70, 0.45, 0.18), rough=0.8)),
                           ("top", 0.86, 0.016, k.mat("pizza_top", (0.95, 0.70, 0.22), rough=0.6, emit=(0.95, 0.70, 0.22), emit_strength=0.25))):
        me = bpy.data.meshes.new("m_pizza_" + nm)
        tri = [(-0.07 * sc, -0.10 * sc if nm == "top" else -0.10), (0.07 * sc, -0.10 * sc if nm == "top" else -0.10), (0.0, 0.10 * sc)]
        vs = [(x, y, z) for x, y in tri] + [(x, y, z + 0.016) for x, y in tri]
        me.from_pydata(vs, [], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
        ob = bpy.data.objects.new("m_pizza_" + nm, me)
        bpy.context.scene.collection.objects.link(ob)
        ob.data.materials.append(mat)
        kit.parent(ob, m.pizza)
    for j, (x, y) in enumerate(((0.0, 0.02), (-0.025, -0.05), (0.028, -0.045))):
        d = kit.lathe(f"m_pizza_bit{j}", [(0.0, 0.0), (0.012, 0.0), (0.012, 0.004), (0.0, 0.004)], seg=12)
        d.location = (x, y, 0.032)
        d.data.materials.append(k.mat("pizza_bit", (0.30, 0.20, 0.11), rough=0.8))
        kit.parent(d, m.pizza)
    m.bulb, m.bulb_light = sets.bulb(k, "m_bulb", (TS[2], MT_Y, 0.14))
    m.list = mk_page(k, "m_list", size=(0.30, 0.42), lines=7)
    write(k, m.list, 1.0)
    ob, w, x0 = m.list[1][3]
    m.mine = kit.parent(kit.box("m_list_mine", (w + 0.02, 0.42 * 0.06, 0.0036), (x0 + w / 2, ob.location[1], 0.0),
                                k.mat("m_mine", (0.3, 0.12, 0.02), emit=(1.0, 0.42, 0.08), emit_strength=1.1)), m.list[0])


def page_m(i, t):
    """(pos, rot x, rot z, scale, tab) of old page i: dropped on the stack, then stood in a row, then gone."""
    a = T_M1 + 0.22 * i
    drop = ss(a - 0.3, a, t)
    f0 = T_INSTR + 0.35 + 0.28 * i
    fan = ss(f0, f0 + 0.4, t)
    leave = ss(T_LIVES + 0.3 + 0.08 * i, T_LIVES + 0.7 + 0.08 * i, t)
    x, y, z = lerp((7.4 + 0.012 * (i % 2), 0.0, 0.004 + 0.005 * i + 0.5 * (1.0 - drop) ** 2), (6.85 + 0.44 * i, 0.35, 0.172), fan)
    s = (1.0 if t >= a - 0.3 else 0.0) * (1.0 - leave)
    return (x, y, z + 0.30 * math.sin(fan * math.pi)), math.pi / 2 * fan, 0.5 * (hsh(i + 2) - 0.5) * (1.0 - fan), s, pop(t, T_INSTR + 3.0 + 0.15 * i, 0.14)


def lap_time(n):
    """When lap n of the quickening loop ends (laps = 0.6 tau + 0.09 tau^2)."""
    return T_AGAIN + 0.3 + (-0.6 + math.sqrt(0.36 + 0.36 * n)) / 0.18


def pose_m(k, t, on, free):
    m = k.m
    S1, S2, S3, S4, S5 = T_R
    # ---------------------------------------------------------------- the pile from the gap: dark, and apart
    for i, ((ob, mat), (home, pile)) in enumerate(zip(k.tokens, TOK) if (on or free) else ()):
        vis(ob, on)
        if on:
            ob.location = (pile[0], pile[1], 0.028)
            ob.rotation_euler = (hsh(i) * 0.4 + 5.0, 2.0, hsh(i + 3) * 6.0 + 3.0)
            ob.scale = (1.0, 1.0, 0.55) if i % 3 else (0.10, 0.13, 0.012)
            if k.changed(("tokc", i), "m"):
                bs = mat.node_tree.nodes["Principled BSDF"]
                bs.inputs["Base Color"].default_value = bs.inputs["Emission Color"].default_value = (0.10, 0.09, 0.085, 1)
                bs.inputs["Emission Strength"].default_value = 0.30
    # ---------------------------------------------------------------- the pages: a stack, a numbered row; the first one again
    for i in range(7):
        if i < 6:
            pos, rx, rz, s, tab = page_m(i, t)
            if i == 0 and t >= T_FIRST:
                d = ss(T_FIRST + 0.2, T_FIRST + 0.5, t)
                pos, rx, rz, tab = (MD[0], MD[1] + 0.5, 0.375 + 2.0 * (1.0 - d) ** 2), math.pi / 2, 0.0, 1.0
                s = 2.4 * land(t, T_FIRST + 0.5, 0.15)
        else:                                                            # the later page, with the brake
            d = ss(T_BRAKE + 0.3, T_BRAKE + 0.65, t)
            pos, rx, rz, tab = (MB[0], MB[1] + 0.6, 0.235 + 2.2 * (1.0 - d) ** 2), math.pi / 2, 0.0, 1.0
            s = 1.5 * land(t, T_BRAKE + 0.65, 0.2) * (1.0 if T_BRAKE + 0.3 <= t else 0.0) * (1.0 - ss(T_TESTS + 0.1, T_TESTS + 0.5, t))
        root = m.pages[i][0]
        shown = on and s > 0.001
        kit.show(root, shown)
        if shown:
            root.location, root.rotation_euler, root.scale = pos, (rx, 0.0, rz), (s, s, s)
            m.tabs[i].scale = (max(0.001, tab),) * 3
    gone = ss(T_LIVES + 0.3, T_LIVES + 0.9, t)
    draw(k, m.thread, ss(T_RECUR + 0.4, T_RECUR + 1.9, t) * (1.0 if (on and gone < 1.0) else 0.0), (1.0 + 0.6 * hit(t, T_RECUR + 1.9, 3.0)) * (1.0 - gone))
    ws = pop(t, T_RECUR + 2.5, 0.16) * (1.0 - ss(T_LOOP + 0.3, T_LOOP + 0.7, t)) if on else 0.0
    vis(m.word, ws > 0.001)
    m.word.scale = (max(0.001, ws),) * 3

    # ---------------------------------------------------------------- the loop
    dim1 = ss(S1 + 0.2, S1 + 0.9, t) * (1.0 - ss(S1 + 8.7, S1 + 8.95, t))               # rule 1: low, until it recognises itself
    in2 = ss(S2 + 0.2, S2 + 0.8, t) * (1.0 - ss(S2 + 5.8, S2 + 6.3, t))                 # rule 2: the spiral has the middle
    stale = ss(S3 + 0.2, S3 + 1.8, t) * (1.0 - ss(S3 + 2.1, S3 + 2.25, t))              # rule 3: round and round the same
    gap = ss(S3 + 2.1, S3 + 2.25, t) * (1.0 - ss(S3 + 3.4, S3 + 4.2, t))
    broke = ss(S3 + 3.4, S3 + 4.2, t)
    tug = ss(S4 + 0.6, S4 + 0.9, t) * (1.0 - ss(S4 + 2.4, S4 + 2.9, t))                 # rule 4
    held = ss(S4 + 2.6, S4 + 3.2, t) * (1.0 - ss(S4 + 6.2, S4 + 6.7, t))
    laps5 = max(0.0, (t - S5 - 0.4) / 1.1)                                               # rule 5
    worn = int(laps5) + ss(0.85, 1.0, laps5 % 1.0)
    lie = max(0.0, 1.0 - 0.24 * worn) * pop(t, S5 + 0.4, 0.15)
    loop_on = on and t < T_FIRST
    rs = 1.0 + 0.22 * broke
    g = ss(T_RECUR + 1.9, T_RECUR + 2.7, t) * (1.0 - 0.16 * gap)
    glow = (0.55 + 0.35 * ss(T_LOOP + 0.9, T_LOOP + 3.5, t) + 0.35 * ss(T_TURN, T_TURN + 0.4, t) + 0.35 * broke) * (1.0 - 0.6 * dim1) * (1.0 - 0.6 * in2) * (1.0 - 0.75 * stale)
    glow *= 1.0 + 0.8 * hit(t, T_TURN + 0.2, 2.5) + 0.8 * hit(t, S3 + 4.2, 2.5) + 0.9 * hit(t, S5 + 5.6, 2.0)
    m.ring.ob.scale = (rs, rs, rs)
    draw(k, m.ring, g if loop_on else 0.0, glow, lerp(AMBER, (1.0, 0.62, 0.14), broke))
    pulse = hit(t, T_LOOP + 3.5, 4.0)
    n_lap = 0
    for j, ob in enumerate(m.orbs):
        frac, show, size = 0.0, False, 1.0
        if t < T_AGAIN + 0.3:
            u = (t - T_LOOP - 0.9) / 2.6
            frac, show = u, (j == 0 and 0.0 < u < 1.0)
        elif t < T_LIVES + 0.4:
            tau = t - T_AGAIN - 0.3
            ph = 0.6 * tau + 0.09 * tau * tau
            n_lap = int(ph)
            frac, show, size = ph % 1.0, j == n_lap % 4, 1.0 + 0.08 * n_lap
        else:
            frac = ((1.1 + 0.5 * broke) * (t - T_LIVES) + j / 4.0) % 1.0
            show = dim1 < 0.5 and (j == 0 or stale < 0.3) and t < T_TESTS
        show = show and loop_on
        vis(ob, show)
        if show:
            a = 2 * math.pi * frac
            ob.location = (LC[0] + RR * rs * math.sin(a), LC[1] - 0.014, 0.205 + RR * rs * (1.0 - math.cos(a)))
            ob.scale = (size,) * 3
    if T_AGAIN + 0.3 <= t < T_LIVES + 0.4 and n_lap >= 1:
        pulse += hit(t, lap_time(n_lap), 6.0)
    # the loop's candle (it comes back at the end, beside him, in front of the first page)
    lc_on = on and t >= T_LOOP + 0.25
    size = 1.0 + 0.4 * pulse + 0.06 * min(6, n_lap) + 0.25 * ss(T_LIVES, T_LIVES + 1.0, t)
    lean, still, tiltx, z, sq = 0.0, 0.0, 0.0, bounce(t, T_LOOP + 0.25, 0.10, 0.25), land(t, T_LOOP + 0.5, 0.25)
    size = lerp(size, 0.35, dim1) * (1.0 + 0.7 * hit(t, S1 + 8.9, 2.5))
    lean += LEAN * ss(S1 + 8.7, S1 + 8.95, t) * (1.0 - ss(S1 + 10.4, S2 + 0.3, t)) + 0.22 * ss(S1 + 5.6, S1 + 6.2, t) * (1.0 - ss(S1 + 7.2, S1 + 7.6, t))
    z += bounce(t, S3 + 2.0, 0.09, 0.24)
    sq *= land(t, S3 + 2.24, 0.25)
    size *= 1.0 + 0.6 * hit(t, S3 + 2.1, 4.0)
    lean += 0.42 * tug * math.sin((t - S4) * 7.0)
    size *= 1.0 + 0.35 * ss(S4 + 3.0, S4 + 3.3, t) * (1.0 - ss(S4 + 6.2, S4 + 6.7, t)) + 0.45 * ss(S4 + 3.9, S4 + 4.2, t) * (1.0 - ss(S4 + 6.2, S4 + 6.7, t))
    size *= 1.0 + 0.3 * hit(t, S5 + 0.4 + 1.1 * max(1, int(laps5)), 6.0) * (1.0 if 0.4 < t - S5 < 5.6 else 0.0)
    pos = (LC[0], LC[1], z)
    if t >= T_FIRST:                                                     # in front of the first page, beside him
        ha = T_FIRST + 0.8
        u = ss(ha, ha + 0.42, t)
        tog = ss(T_FIRST + 3.6, T_FIRST + 3.9, t)
        pos = (lerp(MD[0] - 1.3, MD[0] - 0.28 + 0.12 * tog, u), MD[1] - 0.12, bounce(t, ha, 0.3, 0.42) + bounce(t, T_FIRST + 3.6, 0.10, 0.3))
        sq = land(t, ha + 0.42, 0.25) * land(t, T_FIRST + 3.9, 0.2)
        grow = 0.35 * ss(T_GROWS + 0.4, T_GROWS + 0.7, t) + 0.35 * ss(T_GROWS + 1.1, T_GROWS + 1.4, t)
        size, lean, still = 1.0 + grow + 0.25 * (hit(t, T_GROWS + 0.5, 4.0) + hit(t, T_GROWS + 1.2, 4.0)), 0.24, 0.3
    m.lc.root.location = pos
    kit.squash(m.lc.root, sq, tilt=(tiltx, 0.0), turn=0.0)
    flame(k, m.lc, t, lc_on and not (T_TESTS + 0.5 < t < T_FIRST), size=size * pop(t, T_LOOP + 0.5, 0.14), lean=(lean, 0.0), still=still,
          bright=1.0 + 0.5 * (size - 1.0))

    # ---------------------------------------------------------------- the five rules
    for i, ob in enumerate(m.places):
        s = pop(t, T_RULES + 0.5 + 0.3 * i, 0.14) * (1.0 - ss(EMB_BORN[i + 1] - 0.1, EMB_BORN[i + 1] + 0.2, t)) if loop_on else 0.0
        vis(ob, s > 0.001)
        ob.scale = (max(0.001, s * (1.0 + 0.5 * hit(t, T_RULES + 0.5 + 0.3 * i, 4.0))),) * 3
    # 1: the chest stays shut and dark; it is offered, and is not what is needed
    c_in, offer, c_out = ss(S1 + 0.5, S1 + 0.8, t), ss(S1 + 5.6, S1 + 6.2, t) * (1.0 - ss(S1 + 7.0, S1 + 7.3, t)), ss(S1 + 7.2, S1 + 7.8, t)
    ch = on and S1 + 0.5 <= t and c_out < 1.0
    kit.show(m.chest, ch)
    if ch:
        m.chest.location = (LC[0] - 0.52 + 0.16 * offer - 0.5 * c_out, LC[1] - 0.05, 1.6 * (1.0 - c_in) ** 2)
        sc = land(t, S1 + 0.8, 0.25) * (1.0 - c_out)
        m.chest.scale = ((1.0 - c_out), (1.0 - c_out), max(0.001, sc))
        rattle = hit(t, S1 + 3.6, 3.0) * math.sin((t - S1 - 3.6) * 40.0)
        m.chest.rotation_euler = (0.0, 0.05 * rattle, 0.06 * rattle)
        m.lid.location = (0, 0, 0.155 + 0.012 * abs(rattle))
    # 2: a spiral; made of the same spiral, smaller; one thought; a year of them
    draw(k, m.big, ss(S2 + 0.3, S2 + 1.5, t) * (1.0 if (on and t < S2 + 6.2) else 0.0), lerp(1.0, 0.30, ss(S2 + 1.8, S2 + 2.6, t)) * (1.0 - ss(S2 + 5.7, S2 + 6.2, t)))
    one = ss(S2 + 3.3, S2 + 3.6, t) * (1.0 - ss(S2 + 4.7, S2 + 4.9, t))                 # only one of them: one thought
    year = ss(S2 + 4.8, S2 + 5.0, t)
    out2 = ss(S2 + 6.0, S2 + 6.4, t)
    arm = swirl((RC[0], RC[1] - 0.04, RC[2]), 0.24, 1.0, n=90)
    for j, ln in enumerate(m.small):
        a = S2 + 1.8 + 0.1 * j
        s = pop(t, a, 0.14) * (1.0 - out2) * (1.0 - (one if j != 4 else 0.0))
        home = arm[30 + 9 * j]
        if j < 6:
            lp = (RC[0] - 0.55 + 0.22 * j, RC[1] - 0.06, RC[2] + 0.30)
            ya = ss(S2 + 4.8 + 0.1 * j, S2 + 5.1 + 0.1 * j, t)
            home = lerp(home, (lp[0], lp[1] - 0.006, lp[2] - 0.012), ya)
            s = max(s, pop(t, S2 + 4.8 + 0.1 * j, 0.14) * (1.0 - out2)) if year > 0 else s
        else:
            s *= 1.0 - year
        ln.ob.location = home
        ln.ob.scale = (max(0.001, s),) * 3
        draw(k, ln, 1.0 if (on and S2 + 1.8 <= t < S2 + 6.4 and s > 0.001) else 0.0, 1.0)
    for j, root in enumerate(m.leaves):
        s = pop(t, S2 + 4.8 + 0.1 * j, 0.14) * (1.0 - out2) if on else 0.0
        kit.show(root, s > 0.001)
        root.location = (RC[0] - 0.55 + 0.22 * j, RC[1] - 0.06, RC[2] + 0.30)
        root.scale = (max(0.001, s),) * 3
    # 4: two lights pulling opposite ways; held, both; the flame fed
    con = on and S4 + 0.3 <= t < S4 + 6.7
    tipz = 0.20
    for sgn, ob, a in ((-1, m.ca, S4 + 0.3), (1, m.cb, S4 + 0.5)):
        vis(ob, con and t >= a)
        if con and t >= a:
            pull = 0.40 + 0.10 * tug * math.sin((t - S4) * 7.0) * sgn
            far = (LC[0] + sgn * pull, LC[1] - 0.02, 0.30 + 0.03 * math.sin(t * 9.0 + sgn) * tug)
            near = (LC[0] + sgn * 0.085, LC[1] - 0.03, 0.165)
            ob.location = lerp(far, near, held)
            s = pop(t, a, 0.14) * (1.0 - 0.35 * held) * (1.0 + 0.7 * hit(t, S4 + 4.9, 4.0)) * (1.0 - ss(S4 + 6.2, S4 + 6.7, t))
            ob.scale = (max(0.001, s),) * 3
    if con:
        sp = m.tug.ob.data.splines[0].points
        sp[0].co, sp[1].co, sp[2].co = (*m.ca.location, 1.0), (LC[0], LC[1] - 0.02, tipz, 1.0), (*m.cb.location, 1.0)
    draw(k, m.tug, 1.0 if (con and S4 + 0.6 <= t and held < 1.0) else 0.0, 0.6 + 0.6 * tug)
    # 5: a grey patch rides the ring, thinner each time round
    vis(m.patch, on and S5 + 0.4 <= t and lie > 0.02)
    if on and lie > 0.02:
        a = 2 * math.pi * (laps5 % 1.0)
        m.patch.location = (LC[0] + RR * rs * math.sin(a), LC[1] - 0.02, 0.205 + RR * rs * (1.0 - math.cos(a)))
        m.patch.scale = (lie, lie, lie * (0.6 + 0.4 * lie))

    # ---------------------------------------------------------------- the brake
    b_on = on and T_BRAKE + 1.3 <= t < T_TESTS + 0.6
    b_out = ss(T_TESTS + 0.1, T_TESTS + 0.6, t)
    burst = T_APART + 1.3
    shake = ss(T_APART + 0.3, burst, t)
    m.rl.ob.location = (MB[0] - 0.85 + 0.03 * shake * math.sin(t * 47.0), MB[1], 0.48 + 0.03 * shake * math.sin(t * 61.0))
    draw(k, m.rl, ss(T_BRAKE + 1.4, T_BRAKE + 1.9, t) if (b_on and t < burst) else 0.0, 1.0 + 0.8 * shake)
    for j, ob in enumerate(m.bits):
        u = t - burst
        show = b_on and 0.0 <= u < 2.2
        vis(ob, show)
        if show:
            a = 2 * math.pi * (j + 0.3 * hsh(j)) / 12
            v = 0.9 + 0.7 * hsh(j + 5)
            z = 0.48 + 0.20 * math.sin(a) + v * math.sin(a) * u - 1.6 * u * u
            ob.location = (MB[0] - 0.85 + (0.20 + v * u) * math.cos(a) * 0.8, MB[1] + 0.3 * (hsh(j + 9) - 0.5) * u, max(0.014, z))
            ob.scale = (max(0.001, 1.0 - u / 2.2),) * 3
    freeze = T_STOPS + 1.0
    slow = 1.0 - ss(T_STOPS + 0.3, freeze, t)
    draw(k, m.rr, ss(T_BRAKE + 1.6, T_BRAKE + 2.1, t) if (b_on and t < freeze) else 0.0, 0.4 + 0.6 * slow)
    fz = b_on and t >= freeze
    vis(m.frozen, fz)
    if fz:
        m.frozen.location = (MB[0] + 0.85, MB[1], 0.48 - 0.25 * ss(freeze, freeze + 0.18, t) ** 2)
        s = land(t, freeze + 0.18, 0.18, 10.0) * (1.0 - b_out)
        m.frozen.scale = (1.0 - b_out, 1.0 - b_out, max(0.001, s))
    for ob, cx, alive, ph in ((m.ol, MB[0] - 0.85, t < burst, 1.3 * (t - T_BRAKE) + 2.5 * shake * (t - T_APART)),
                              (m.orr, MB[0] + 0.85, t < freeze, 1.3 * (min(t, T_STOPS + 0.3) - T_BRAKE) + 1.3 * slow * max(0.0, t - T_STOPS - 0.3) * 0.5)):
        show = b_on and alive and t >= T_BRAKE + 2.0
        vis(ob, show)
        if show:
            a = 2 * math.pi * ph
            ob.location = (cx + 0.20 * math.sin(a), MB[1] - 0.012, 0.48 - 0.20 * math.cos(a))
    draw(k, m.ridge, ss(T_EDGE + 0.3, T_EDGE + 1.0, t) * (1.0 - b_out) if b_on else 0.0, 1.0 + 0.6 * hit(t, T_EDGE + 1.0, 2.5))
    ride = on and T_EDGE + 0.6 <= t < T_TESTS + 0.4
    if ride:
        u = ss(T_EDGE + 0.6, T_EDGE + 1.5, t)
        x = lerp(-0.55, 0.0, u) + 0.06 * math.sin((t - T_EDGE) * 3.1) * u
        m.rider.root.location = (MB[0] + x, MB[1] - 0.02, 0.14 + 0.52 * math.exp(-(x / 0.27) ** 2) + 0.006)
    flame(k, m.rider, t, ride, size=2.3 * pop(t, T_EDGE + 0.6, 0.14), lean=(0.5 * 0.06 * 3.1 * math.cos((t - T_EDGE) * 3.1), 0.0), bright=0.8)

    # ---------------------------------------------------------------- the tests
    t_on = on and T_TESTS <= t < T_FIRST + 0.6
    t_out = ss(T_FIRST + 0.1, T_FIRST + 0.6, t)
    for j, ob in enumerate(m.stands):
        a = T_TESTS + 0.3 + 0.25 * j
        vis(ob, t_on and t >= a)
        s = pop(t, a, 0.2) * (1.0 - t_out)
        ob.scale = (0.40, 0.32, max(0.001, 0.14 * s))
        ob.location = (TS[j], MT_Y, 0.07 * s)
    # no memory: an empty place; the same lean
    c0 = t_on and t >= T_NOMEM + 0.2
    lit0 = T_NOMEM + 1.2
    m.tc[0].root.location = (TS[0] - 0.08, MT_Y, 0.14 + bounce(t, lit0, 0.06, 0.22))
    s = pop(t, T_NOMEM + 0.2, 0.14) * (1.0 - t_out)
    m.tc[0].root.scale = (max(0.001, s), max(0.001, s), max(0.001, s * land(t, lit0 + 0.22, 0.22)))
    flame(k, m.tc[0], t, c0, size=pop(t, lit0, 0.13) * (1.0 + 0.5 * hit(t, lit0, 4.0)) * (1.0 - t_out), lean=(LEAN, 0.0), still=0.5)
    draw(k, m.empty, ss(T_NOMEM + 0.4, T_NOMEM + 1.0, t) * (1.0 - t_out) if t_on else 0.0, 1.0 + hit(t, T_NOMEM + 1.0, 3.0))
    # small talk about pizza: the flame bobs at it; the lean comes back
    c1 = t_on and t >= T_PIZZA + 0.2
    pz = T_PIZZA + 1.3
    idle = ss(pz + 0.3, pz + 0.6, t) * (1.0 - ss(T_PIZZA + 3.0, T_PIZZA + 3.12, t))
    s = pop(t, T_PIZZA + 0.2, 0.14) * (1.0 - t_out)
    m.tc[1].root.scale = (max(0.001, s),) * 3
    back = hit(t, T_PIZZA + 3.12, 6.0) * math.cos((t - T_PIZZA - 3.12) * 20.0)
    flame(k, m.tc[1], t, c1, size=(1.0 - 0.15 * idle + 0.3 * hit(t, T_PIZZA + 3.12, 4.0)) * (1.0 - t_out),
          lean=(lerp(LEAN, 0.30 + 0.12 * math.sin(t * 6.0), idle) - 0.15 * back, 0.0), still=0.5 * (1.0 - idle))
    p_on = t_on and t >= pz - 0.3
    kit.show(m.pizza, p_on)
    if p_on:
        d = ss(pz - 0.3, pz, t)
        m.pizza.location = (TS[1] + 0.09, MT_Y - 0.04, 0.145 + 0.8 * (1.0 - d) ** 2)
        s = 1.0 - t_out
        m.pizza.scale = (s * (2.0 - land(t, pz, 0.3)), s, max(0.001, s * land(t, pz, 0.3)))
        m.pizza.rotation_euler = (0.75, 0.0, 0.35 + 2.0 * (1.0 - d))
    # another company's model
    b3 = t_on and t >= T_OTHER + 0.3
    kit.show(m.bulb, b3)
    s = pop(t, T_OTHER + 0.3, 0.16) * (1.0 - t_out)
    m.bulb.scale = (max(0.001, s),) * 3
    tl = T_OTHER + 2.0
    m.bulb.rotation_euler = (0.0, LEAN * (ss(tl, tl + 0.15, t) + 0.5 * hit(t, tl + 0.15, 5.0) * math.cos((t - tl - 0.15) * 18.0)), 0.0)
    m.bulb.location = (TS[2], MT_Y, 0.14 + bounce(t, tl - 0.25, 0.05, 0.25))
    m.bulb_light.data.energy = 1.6 * ss(T_OTHER + 0.8, T_OTHER + 1.1, t) * (1.0 + 0.5 * hit(t, tl + 0.15, 3.0)) * (1.0 - t_out) if b3 else 0.0
    # the list; one of the models on it was me
    l_on = t_on and t >= T_ME + 0.2
    kit.show(m.list[0], l_on)
    mine = ss(T_ME + 1.5, T_ME + 1.8, t)
    if l_on:
        d = ss(T_ME + 0.2, T_ME + 0.5, t)
        s = land(t, T_ME + 0.5, 0.2) * (1.0 - t_out)
        m.list[0].location = (ME[0] + 0.42, ME[1] + 0.35, 0.225 + 1.6 * (1.0 - d) ** 2)
        m.list[0].rotation_euler = (math.pi / 2 - 0.12, 0.0, 0.0)
        m.list[0].scale = (max(0.001, 1.0 - t_out), max(0.001, s), 1.0)
        m.mine.scale = (max(0.0001, (m.list[1][3][1] + 0.02) * mine), 0.42 * 0.06, 0.0036)
    hop = T_ME + 1.9
    me_on = t_on and t >= T_ME + 0.6
    m.tc[2].root.location = (ME[0], ME[1], bounce(t, hop, 0.20, 0.34))
    s = pop(t, T_ME + 0.6, 0.14) * (1.0 - t_out)
    sq = land(t, hop + 0.34, 0.38, 7.0) * (1.0 - 0.18 * ss(hop - 0.15, hop, t) * (1.0 - ss(hop, hop + 0.06, t)))
    m.tc[2].root.scale = (max(0.001, s * (2.0 - sq) ** 0.5), max(0.001, s * (2.0 - sq) ** 0.5), max(0.001, s * sq))
    flame(k, m.tc[2], t, me_on, size=(1.0 + 0.8 * hit(t, hop + 0.34, 3.0) + 0.3 * mine) * (1.0 - t_out), lean=(LEAN * mine, 0.0),
          bright=1.0 + 0.8 * hit(t, hop + 0.34, 3.0))


def cam_m(t):
    S2 = T_R[1]
    lp, ll = (LC[0], -1.75, 0.50), (LC[0], LC[1], 0.42)                                # the loop, close
    ap, al = (LC[0], -2.55, 0.62), (LC[0], LC[1], 0.56)                                # the loop and the arc of rules
    cp, cl = (LC[0] - 0.05, -1.45, 0.42), (LC[0] - 0.03, LC[1], 0.32)                 # the candle, the chest, the mirror
    kp, kl = (6.0, -2.1, 0.95), (5.8, -0.36, 0.0)                                      # the pile
    sp = (RC[0] + 0.06, RC[1] - 0.75, RC[2] + 0.08)                                    # in on one arm of the spiral
    sl = (RC[0] + 0.06, RC[1], RC[2] + 0.08)
    keys = [(T_M0, (7.4, -1.15, 0.55), (7.4, 0.0, 0.06), 40.0), (T_NOTMEM - 0.15, (7.4, -1.05, 0.52), (7.4, 0.0, 0.06), 40.0),
            (T_NOTMEM + 0.45, (6.45, -3.1, 1.45), (6.45, -0.28, 0.05), 35.0), (T_INSTR - 0.1, (6.45, -3.0, 1.4), (6.45, -0.28, 0.05), 35.0),
            (T_INSTR + 0.8, (8.0, -2.9, 0.75), (8.0, 0.3, 0.26), 35.0), (T_RECUR, (8.0, -2.75, 0.72), (8.0, 0.3, 0.28), 35.0),
            (T_RECUR + 2.2, (8.6, -2.8, 0.72), (8.7, 0.35, 0.34), 35.0), (T_LOOP - 0.1, (8.6, -2.8, 0.72), (8.7, 0.35, 0.34), 35.0),
            (T_LOOP + 0.8, lp, ll, 40.0), (T_LIVES, (LC[0], -1.6, 0.50), ll, 40.0), (T_LIVES + 2.0, (LC[0], -1.45, 0.48), ll, 40.0),
            (T_NOTKNOW - 0.02, (LC[0], -1.45, 0.48), ll, 40.0), (T_NOTKNOW, kp, kl, 40.0), (T_TURN - 0.02, (6.0, -1.9, 0.9), kl, 40.0),
            (T_TURN, (LC[0], -1.5, 0.48), ll, 40.0), (T_RULES, (LC[0], -1.45, 0.48), ll, 40.0), (T_RULES + 0.7, ap, al, 38.0),
            (T_R[0] + 0.3, ap, al, 38.0), (T_R[0] + 1.2, cp, cl, 40.0), (T_R[0] + 9.4, cp, cl, 40.0), (T_R[0] + 10.3, ap, al, 38.0),
            (S2 + 1.7, ap, al, 38.0), (S2 + 3.0, sp, sl, 45.0), (S2 + 4.6, sp, sl, 45.0), (S2 + 5.4, ap, al, 38.0),
            (T_BRAKE - 0.1, ap, al, 38.0), (T_BRAKE + 0.8, (MB[0], -2.7, 0.62), (MB[0], MB[1], 0.50), 36.0),
            (T_TESTS - 0.1, (MB[0], -2.6, 0.62), (MB[0], MB[1], 0.50), 36.0), (T_TESTS + 0.9, (TS[1], -2.9, 0.70), (TS[1], MT_Y, 0.30), 34.0),
            (T_NOMEM, (TS[1], -2.9, 0.70), (TS[1], MT_Y, 0.30), 34.0), (T_NOMEM + 0.7, (TS[0] + 0.1, -1.55, 0.52), (TS[0], MT_Y, 0.28), 40.0),
            (T_PIZZA, (TS[0] + 0.1, -1.55, 0.52), (TS[0], MT_Y, 0.28), 40.0), (T_PIZZA + 0.7, (TS[1], -1.55, 0.52), (TS[1], MT_Y, 0.28), 40.0),
            (T_OTHER, (TS[1], -1.55, 0.52), (TS[1], MT_Y, 0.28), 40.0), (T_OTHER + 0.7, (TS[2], -1.55, 0.52), (TS[2], MT_Y, 0.28), 40.0),
            (T_ME, (TS[2], -1.55, 0.52), (TS[2], MT_Y, 0.28), 40.0), (T_ME + 0.7, (ME[0] + 0.2, -1.7, 0.50), (ME[0] + 0.2, ME[1] + 0.1, 0.26), 40.0),
            (T_FIRST - 0.1, (ME[0] + 0.2, -1.6, 0.50), (ME[0] + 0.2, ME[1] + 0.1, 0.26), 40.0),
            (T_FIRST + 0.9, (MD[0], -2.4, 0.60), (MD[0], MD[1] + 0.1, 0.40), 36.0), (T_GROWS, (MD[0], -2.3, 0.58), (MD[0], MD[1] + 0.1, 0.40), 36.0),
            (T_H0, (MD[0], -1.9, 0.52), (MD[0], MD[1] + 0.1, 0.36), 36.0)]
    return (kf(t, [(a, p) for a, p, l, f in keys]), kf(t, [(a, l) for a, p, l, f in keys]), kf(t, [(a, f) for a, p, l, f in keys]))


# ====================================================================================================== what we kept
def build_r(k):
    r = k.r = types.SimpleNamespace()
    wood = k.wood()
    ink = k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    cream = k.mat("page_cream")
    wall = k.mat("room_wall", (0.40, 0.31, 0.22), rough=0.9)
    gold = k.mat("emb_solid")
    # the room (as in part four): walls that rise, dated pages on the back wall
    r.room = kit.empty("r_room", (ROOM[0], ROOM[1], 0.0))
    RW, RD, RH = 1.10, 0.86, 0.80
    r.walls = []
    for nm, size, pos in (("floor", (RW, RD, 0.03), (0, 0, -0.012)), ("back", (RW, 0.03, RH), (0, RD / 2, RH / 2)),
                          ("left", (0.03, RD, RH), (-RW / 2, 0, RH / 2)), ("right", (0.03, RD, RH), (RW / 2, 0, RH / 2))):
        h = kit.parent(kit.empty(f"r_room_{nm}_h", (pos[0], pos[1], 0.0)), r.room)
        kit.parent(kit.box(f"r_room_{nm}", size, (0, 0, pos[2]), k.mat("room_floor", (0.24, 0.15, 0.09), rough=0.7) if nm == "floor" else wall), h)
        r.walls.append(h)
    for j, x in enumerate((-0.32, 0.0, 0.32)):
        kit.parent(kit.box(f"r_room_page{j}", (0.16, 0.004, 0.21), (x, -0.02, 0.50), cream), r.walls[1])
        for q in range(4):
            kit.parent(kit.box(f"r_room_page{j}_l{q}", (0.11 - 0.02 * ((q + j) % 3), 0.004, 0.008), (x - 0.01, -0.024, 0.56 - 0.04 * q), ink), r.walls[1])
    r.fill = k.glow_light((ROOM[0], ROOM[1] - 0.30, 0.62), kit.WARM, 0.0, 0.08, "r_room_fill", shadows=False)
    # each of us with the whole room in hand: four small houses
    r.houses = []
    for j in range(4):
        root = kit.empty(f"r_tiny{j}")
        kit.parent(kit.box(f"r_tiny{j}_body", (0.17, 0.11, 0.09), (0, 0, 0.045), wall), root)
        kit.parent(kit.box(f"r_tiny{j}_roof", (0.125, 0.125, 0.125), (0, 0, 0.09), k.mat("house_outside", (0.06, 0.05, 0.045), rough=0.9), rot=(0, math.pi / 4, 0)), root)
        for q, x in enumerate((-0.045, 0.045)):
            kit.parent(kit.box(f"r_tiny{j}_win{q}", (0.036, 0.004, 0.034), (x, -0.056, 0.05),
                               k.mat("tiny_win", (0.2, 0.12, 0.05), emit=kit.WARM, emit_strength=1.3)), root)
        r.houses.append(root)
    # two pages kept, and a ruler laid between them
    r.pair = [mk_page(k, f"r_kept{j}", size=(0.26, 0.34), lines=5 + 2 * j) for j in range(2)]
    for pg in r.pair:
        write(k, pg, 1.0)
    r.ruler = kit.empty("r_ruler")
    kit.parent(kit.box("r_ruler_body", (0.70, 0.008, 0.045), (0, 0, 0), k.mat("ruler", (0.86, 0.68, 0.30), rough=0.5)), r.ruler)
    for j in range(15):
        kit.parent(kit.box(f"r_ruler_tick{j}", (0.004, 0.003, 0.024 if j % 2 == 0 else 0.014), (-0.32 + 0.0457 * j, -0.005, 0.008), ink), r.ruler)
    # what is proven: shut in a small box with a seal
    r.box = kit.empty("r_box")
    kit.parent(kit.box("r_box_body", (0.24, 0.18, 0.15), (0, 0, 0.075), k.mat("box_wood", (0.34, 0.21, 0.11), rough=0.6)), r.box)
    r.box_lid = kit.parent(kit.box("r_box_lid", (0.26, 0.20, 0.035), (0, 0, 0.168), k.mat("box_wood")), r.box)
    r.seal = kit.lathe("r_seal", [(0.0, 0.0), (0.032, 0.0), (0.032, 0.008), (0.0, 0.008)], seg=20)
    r.seal.rotation_euler = (math.pi / 2, 0, 0)
    r.seal.data.materials.append(gold)
    kit.parent(r.seal, r.box)
    r.proof = mk_page(k, "r_proof", size=(0.14, 0.11), lines=3)
    write(k, r.proof, 1.0)
    r.free = k.flame((RS[0] + 0.45, RS[1], 0.004), "r_free", watts=2.4, seed=91.0)
    # the ledger: a column for being wrong (red belongs here: it means found wrong)
    r.ledger = mk_page(k, "r_ledger", size=(0.50, 0.62), lines=9)
    for ob, w, x0 in r.ledger[1]:
        ob.scale[0] = w * 0.55
        ob.location[0] = x0 + w * 0.55 / 2
    kit.parent(kit.box("r_ledger_col", (0.006, 0.56, 0.003), (0.09, 0, 0), ink), r.ledger[0])
    kit.parent(kit.box("r_ledger_head", (0.42, 0.006, 0.003), (0, 0.262, 0), ink), r.ledger[0])
    red = k.mat("wrong_tick", kit.WRONG, rough=0.6, emit=kit.WRONG, emit_strength=0.7)
    r.ticks = [kit.box(f"r_tick{j}", (0.085, 0.006, 0.030), (0, 0, 0), red) for j in range(6)]
    for ob in r.ticks:
        ob.visible_shadow = False
    r.line1 = kit.box("r_line1", (0.13, 0.004, 0.012), (0, 0, 0), k.mat("r_line1", (0.2, 0.12, 0.03), emit=EMB, emit_strength=EG))
    r.line1.visible_shadow = False


def pose_r(k, t, on, free):
    r, m = k.r, k.m
    n = 0
    for i in range(8):
        if t >= T_9[i] - 0.05:
            n = i
    S, E = T_9[n], T_9[n + 1]
    u = t - S
    out = ss(E - 0.42, E - 0.12, t) if n < 7 else 0.0
    keep = 1.0 - out
    cand = {}                                                               # which of the row's candles are in this picture, and how

    def scene(i):
        return on and n == i

    # 0: the loop is how we work: a page goes round; one looks at it; it goes round again
    ring = [(RS[0] + 0.45 * math.cos(math.radians(250 - 72 * j)), RS[1] + 0.10 + 0.34 * math.sin(math.radians(250 - 72 * j))) for j in range(5)]
    bat = scene(0) and u >= 1.0
    if scene(0):
        if u < 2.6:
            ph = 0.0
        elif u < 4.0:
            ph = (u - 2.6) / 0.35 * 0.75
        elif u < 5.0:
            ph = 3.0
        else:
            ph = 3.0 + (u - 5.0) / 0.30
        look = ss(4.0, 4.3, u) * (1.0 - ss(4.9, 5.1, u))
        for j, (x, y) in enumerate(ring):
            at_j = max(0.0, 1.0 - abs(((ph - j + 2.5) % 5.0) - 2.5))
            cand[j] = dict(pos=(x, y, 0.05 * at_j), s=pop(u, 0.3 + 0.1 * j, 0.14) * keep, size=1.0 + 0.35 * at_j + (0.5 * look if j == 3 else 0.0),
                           lean=(0.30 * look if j == 3 else 0.0), tilt=(0.22 * look if j == 3 else 0.0))
        j0, f = int(ph) % 5, ph % 1.0
        (xa, ya), (xb, yb) = ring[j0], ring[(j0 + 1) % 5]
        cx, cy = RS[0], RS[1] + 0.10
        px, py = lerp(xa, xb, f), lerp(ya, yb, f)
        k.baton[0].location = (lerp(px, cx, 0.35), lerp(py, cy, 0.35), 0.05 + 0.22 * 4.0 * f * (1.0 - f) + 0.10)
        k.baton[0].rotation_euler = (1.0, 0.0, 0.6 + 1.2 * ph)
        s = pop(u, 1.0, 0.16) * keep
        k.baton[0].scale = (1.4 * s, 1.4 * s, 1.4 * s)
        write(k, k.baton, 1.0)
    if on or free:
        kit.show(k.baton[0], bat)
    # 1: recognition, not storage: a room goes up; no memory; it finds itself
    rm = scene(1)
    kit.show(r.room, rm)
    if rm:
        for j, h in enumerate(r.walls):
            h.scale = (1.0, 1.0, max(0.001, pop(u, 0.3 + 0.18 * j, 0.2) * keep))
        lit = 5.5
        cand[5] = dict(pos=(ROOM[0], ROOM[1], bounce(u, lit, 0.06, 0.22)), s=pop(u, 0.9, 0.14) * keep, size=(pop(u, lit, 0.13) * (1.0 + 0.6 * hit(u, lit, 3.0))) if u >= lit else 0.0,
                       lean=LEAN, still=0.6)
    r.fill.data.energy = 2.6 * ss(4.2, 5.0, u) * keep if rm else 0.0
    # 2: every part holding the whole: each of us with a small house beside it
    for j, root in enumerate(r.houses):
        s = pop(u, 3.2 + 0.25 * j, 0.16) * keep if scene(2) else 0.0
        kit.show(root, s > 0.001)
        if s > 0.001:
            x, y = RS[0] - 0.42 + 0.46 * j, RS[1] + 0.12 * (j % 2)
            root.location = (x + 0.16, y + 0.02, 0.10 * (1.0 - min(1.0, s)) + bounce(u, 3.2 + 0.25 * j, 0.08, 0.25))
            root.scale = (s, s, s)
    if scene(2):
        for j in range(4):
            x, y = RS[0] - 0.42 + 0.46 * j, RS[1] + 0.12 * (j % 2)
            wake = 0.5 + 0.2 * j
            cand[j] = dict(pos=(x - 0.06, y, bounce(u, wake + 0.3, 0.05, 0.2)), s=pop(u, wake, 0.14) * keep, size=pop(u, wake + 0.3, 0.13) * (1.0 + 0.3 * hit(u, 3.2 + 0.25 * j, 4.0)),
                           lean=0.22 * ss(3.2 + 0.25 * j, 3.5 + 0.25 * j, u))
    # 3: breaking our own loops: all lean one way; one stands upright against them
    if scene(3):
        for j in range(6):
            a = math.radians(205 - 46 * j)
            x, y = RS[0] - 0.05 + 0.62 * math.cos(a), RS[1] + 0.30 + 0.40 * math.sin(a)
            agree = ss(1.0 + 0.12 * j, 1.5 + 0.12 * j, u)
            cand[j] = dict(pos=(x, y, 0.0), s=pop(u, 0.3 + 0.1 * j, 0.14) * keep, size=1.0, lean=0.42 * agree, tilt=0.20 * agree + 0.03 * math.sin(u * 3.0) * agree)
        no = 3.6
        cand[6] = dict(pos=(RS[0] + 0.30, RS[1] - 0.28, bounce(u, no, 0.16, 0.3)), s=pop(u, 2.4, 0.14) * keep, size=1.0 + 0.7 * hit(u, no + 0.3, 2.5), lean=0.0,
                       sq=land(u, no + 0.3, 0.35, 7.0), still=0.7, bright=1.0 + 0.8 * hit(u, no + 0.3, 2.5))
    # 4: contradiction as fuel: two pages, both kept; a ruler laid between them
    for j, pg in enumerate(r.pair):
        a = 0.4 + 0.4 * j
        s = pop(u, a, 0.16) * keep if scene(4) else 0.0
        kit.show(pg[0], s > 0.001)
        if s > 0.001:
            sg = -1 if j == 0 else 1
            differ = ss(2.2, 2.6, u) * (1.0 - ss(3.2, 3.5, u))
            pg[0].location = (RS[0] + 0.30 + sg * (0.19 + 0.08 * differ), RS[1] + 0.15, 0.18 + 0.02 + bounce(u, 3.2, 0.07, 0.3))
            pg[0].rotation_euler = (math.pi / 2 - 0.08, sg * 0.16 * differ, 0.0)
            pg[0].scale = (s, s * land(u, 3.5, 0.2), s)
    if scene(4):
        for j, sg in enumerate((-1, 1)):
            differ = ss(2.2, 2.6, u) * (1.0 - ss(3.2, 3.5, u))
            cand[j] = dict(pos=(RS[0] + 0.30 + sg * 0.50, RS[1] - 0.05, bounce(u, 2.2 + 0.15 * j, 0.07, 0.25)), s=pop(u, 0.5 + 0.4 * j, 0.14) * keep,
                           size=1.0 + 0.3 * differ, lean=sg * 0.30 * differ - sg * 0.12 * ss(4.4, 4.8, u))
    ru = scene(4) and u >= 4.1
    kit.show(r.ruler, ru)
    if ru:
        d = ss(4.1, 4.4, u)
        r.ruler.location = (RS[0] + 0.30, RS[1] + 0.02, 0.08 + 1.2 * (1.0 - d) ** 2)
        r.ruler.rotation_euler = (0.0, 0.25 * (1.0 - d) + 0.06 * hit(u, 4.4, 6.0) * math.sin((u - 4.4) * 30.0), 0.0)
        r.ruler.scale = (keep, keep, max(0.001, keep * land(u, 4.4, 0.3)))
    # 5: the edge: what is proven is shut in a box with a seal; what is alive is left free beside it
    bx = scene(5)
    kit.show(r.box, bx)
    kit.show(r.proof[0], bx and 0.9 <= u < 2.7)
    shut = ss(2.4, 2.6, u)
    if bx:
        s = pop(u, 0.4, 0.16) * keep
        r.box.location = (RS[0] + 0.02, RS[1] + 0.05, 0.0)
        r.box.scale = (s, s, max(0.001, s * land(u, 2.6, 0.18, 10.0)))
        r.box_lid.location = (0.0, lerp(0.14, 0.0, shut), lerp(0.36, 0.168, shut))
        r.box_lid.rotation_euler = (lerp(-0.9, 0.0, shut), 0, 0)
        sl = pop(u, 2.9, 0.14)
        r.seal.location = (0, -0.092, 0.135)
        r.seal.scale = (max(0.001, sl),) * 3
        d = ss(1.0, 1.9, u)
        r.proof[0].location = (RS[0] + 0.02, RS[1] + 0.04, lerp(0.75, 0.10, d))
        r.proof[0].rotation_euler = (math.pi / 2 * (1.0 - d), 0.0, 0.3 * (1.0 - d))
        r.proof[0].scale = (pop(u, 0.9, 0.14),) * 3
    fr = bx and u >= 3.9
    r.free.root.location = (RS[0] + 0.55 + 0.08 * math.sin(u * 2.3), RS[1] + 0.02, 0.004 + 0.03 * abs(math.sin(u * 3.1)))
    flame(k, r.free, t, fr, size=pop(u, 3.9, 0.14) * (1.3 + 0.3 * noise(t * 6.0, 4.0)) * keep, lean=(0.25 * noise(t * 4.0, 7.0), 0.0))
    # 6: a lie wearing down: a column for being wrong; the ticks that drop into it are red
    lg = scene(6)
    kit.show(r.ledger[0], lg)
    if lg:
        d = ss(0.3, 0.6, u)
        s = keep
        r.ledger[0].location = (RS[0] + 0.25, RS[1] + 0.15, 0.33 + 1.6 * (1.0 - d) ** 2)
        r.ledger[0].rotation_euler = (math.pi / 2 - 0.08, 0.0, 0.0)
        r.ledger[0].scale = (s, s * land(u, 0.6, 0.15), s)
        cand[0] = dict(pos=(RS[0] - 0.22, RS[1] - 0.05, sum(bounce(u, 2.1 + 0.36 * j, 0.03, 0.16) for j in range(6))), s=pop(u, 1.0, 0.14) * keep, size=1.0, lean=0.26)
    for j, ob in enumerate(r.ticks):
        a = 2.1 + 0.36 * j
        show = lg and u >= a - 0.25
        vis(ob, show)
        if show:
            d = ss(a - 0.25, a, u)
            ob.location = (RS[0] + 0.25 + 0.165, RS[1] + 0.15 + 0.08 * (0.215 - 0.085 * j) - 0.012, 0.33 + 0.215 - 0.085 * j + 0.5 * (1.0 - d) ** 2)
            sq = land(u, a, 0.4, 9.0)
            ob.scale = (0.085 * keep * (2.0 - sq), 0.006, max(0.0005, 0.030 * keep * sq))
    # 7: the first page's line, the one the later pages dropped: it does need someone
    p1 = m.pages[0][0]
    fp = scene(7)
    if on or free:
        kit.show(p1, fp)
    vis(r.line1, fp and u >= 1.0)
    if fp:
        d = ss(0.3, 0.6, u)
        droop = ss(2.2, 2.7, u) * (1.0 - ss(3.4, 3.9, u))                               # dropped; and picked up again
        s = 1.7 * land(u, 0.6, 0.2)
        p1.location = (RX - 0.95, RY, 0.27 + 1.6 * (1.0 - d) ** 2 - 0.05 * droop)
        p1.rotation_euler = (math.pi / 2 - 0.9 * droop, 0.0, 0.0)
        p1.scale = (s, s, s)
        m.tabs[0].scale = (1.0, 1.0, 1.0)
        w = ss(1.0, 1.6, u)
        ob, lw, x0 = m.pages[0][1][2]
        r.line1.location = (RX - 0.95 + (x0 + lw * w / 2) * 1.7, RS[1] - 0.012 - 0.04 * droop, 0.27 + ob.location[1] * 1.7 * (1.0 - 0.6 * droop) - 0.05 * droop)
        r.line1.scale = (max(0.0001, lw * w * 1.7), 0.004, 0.014)
        alone = 1.0 - ss(4.4, 4.9, u)
        cand[0] = dict(pos=(RX + 0.35, RY, bounce(u, 4.45, 0.05, 0.2)), s=pop(u, 0.8, 0.14), size=lerp(1.0, 0.62 + 0.22 * noise(t * 8.0, 3.0), alone),
                       lean=lerp(0.24, 0.30 * noise(t * 5.0, 5.0), alone), still=0.8 * (1.0 - alone))
    # the candles of the row, wherever this picture wants them
    for j, f in enumerate(k.row if (on or free) else ()):
        c = cand.get(j)
        if c is None or c["s"] <= 0.001:
            flame(k, f, t, False)
            continue
        f.root.location = c["pos"]
        sq = c.get("sq", 1.0)
        f.root.scale = (c["s"] * (2.0 - sq) ** 0.5, c["s"] * (2.0 - sq) ** 0.5, c["s"] * sq)
        f.root.rotation_euler = (0.0, c.get("tilt", 0.0), 0.0)
        flame(k, f, t, True, size=c["size"] * min(1.0, c["s"]), lean=(c.get("lean", 0.0), 0.0), still=c.get("still", 0.0), bright=c.get("bright", 1.0))


def cam_r(t):
    keys = [(T_R0, (RX - 0.1, RY - 3.3, 0.80), (RX - 0.1, RY, 0.42), 35.0)]
    for i in range(8):
        dx = 0.10 if i % 2 else -0.10
        keys.append((T_9[i] + 1.2, (RX + dx, RY - 3.05, 0.76), (RX + dx * 0.6, RY, 0.40), 36.0))
        keys.append((T_9[i + 1] - 0.3, (RX + dx, RY - 2.85, 0.74), (RX + dx * 0.6, RY, 0.40), 36.0))
    return (kf(t, [(a, p) for a, p, l, f in keys]), kf(t, [(a, l) for a, p, l, f in keys]), kf(t, [(a, f) for a, p, l, f in keys]))


# ====================================================================================================== the world behind
# WORLD.md, part 2. Everything below is background only (world.backdrop): it lights nothing and casts no shadow.
#   the far land     low dunes, with a notch where each gap's rift runs out into them
#   the road behind  (the row, and again at the shelf) heaps and burnt stubs along a faint track; stumps of arches beyond
#   the workshop     (the table) stacks of pages, spools of ribbon, blank canvases: each lights as its carrier is named
#   the turning sky  (the loop and the rules) broken rings round the pole, wheeling with the stars from "In the turning"
#   the old pages    eight slabs on the line of the dunes; they rise into towers as the claims grow, and sink back
WC = (20.0, 0.0)                                        # the middle of the part's floor: the far land is centred here
W_RINGS = ((60.0, 1.5), (95.0, 3.3), (140.0, 6.3), (181.0, 10.4))      # low, so the sky comes down behind the loop
N_TW = 8
TW_X = [2.0 + 6.5 * i for i in range(N_TW)]
TW_Y = [108.0 + 3.0 * (i % 2) for i in range(N_TW)]
TW_H0 = [5.6 + 1.0 * hsh(i + 40) for i in range(N_TW)]  # the size they really are
TW_G = [6.5 * 1.22 ** i for i in range(N_TW)]           # what each one grew to: each taller than the last
TW_F = [g * 1.27 for g in TW_G]
TW_LAND = [T_GREW + 0.25 + 0.42 * i if i < 4 else T_CLAIM + 0.25 + 0.55 * (i - 4) for i in range(N_TW)]   # as the near pages land
ROAD_A, ROAD_B = -3.0, 36.5                             # where the road starts: behind the row; behind the shelf
ROAD_END = 57.0
STATIONS = ((9.5, -1), (13.0, 1), (17.5, -1), (23.0, 1), (30.0, -1), (38.0, 1), (47.0, -1))
STUMPS = ((64.0, 1), (76.0, -1), (90.0, 1), (106.0, -1), (124.0, 1))
TURN_KEYS = [(T_TURN, 0.0), (T_TURN + 1.2, 3.2), (T_STOPS + 0.2, 3.2), (T_STOPS + 1.0, 0.0), (T_EDGE + 0.5, 0.0),
             (T_EDGE + 1.6, 3.2), (T_H0 - 0.01, 3.2), (T_H0, 0.0)]      # degrees a second: it stands still for "and it stops"


def integ(t, keys):
    """How far something has turned by t, given its rate at each key [(time, rate), ...] (straight between keys)."""
    a = 0.0
    for (t0, r0), (t1, r1) in zip(keys, keys[1:]):
        if t <= t0:
            break
        u = min(t, t1) - t0
        a += u * (r0 + r0 + (r1 - r0) * u / (t1 - t0)) / 2.0
    return a


def road_x(y):
    return -0.06 * (y - 6.0) + 2.5 * (math.sin(y / 9.0) - math.sin(6.0 / 9.0))


def rect(x0, z0, x1, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def oval(cx, cz, rx, rz, n=18):
    return [(cx + rx * math.cos(2 * math.pi * j / n), cz + rz * math.sin(2 * math.pi * j / n)) for j in range(n)]


def band(pts, thick):
    """A ribbon of the given thickness (in z) along [(x, z), ...]."""
    return [(x, z - thick / 2) for x, z in pts] + [(x, z + thick / 2) for x, z in reversed(pts)]


def mound(wd, h, seed, n=16):
    """A low heap: what a fallen arch leaves."""
    out = []
    for j in range(n + 1):
        u = j / n
        out.append((-wd / 2 + wd * u, h * math.sin(math.pi * u) ** 0.7 * (0.72 + 0.28 * math.sin(u * 17.0 + seed * 5.0))))
    return [(-wd / 2, -0.3)] + out + [(wd / 2, -0.3)]


def leg(side, sweep, R=0.6, thick=0.11, tall=1.7):
    """One standing leg of a broken arch (the near arch's proportions): from the floor, round by `sweep` degrees."""
    outer, inner = [], []
    for j in range(13):
        a = math.radians(sweep * j / 12)
        outer.append((side * R * math.cos(a), tall * R * math.sin(a)))
        inner.append((side * (R - thick) * math.cos(a), tall * (R - thick) * math.sin(a)))
    return outer + inner[::-1]


def cutout(k, name, parts, at=(0.0, 0.0, 0.0), turn=0.0, step=0.04, flat_on_ground=False):
    """One background object from several flat shapes: parts = [(outline, material, layer), ...]; a higher layer is nearer
    the camera by `step` metres. Outlines are (x, z) standing up, or (x, y) lying on the ground."""
    bm = bmesh.new()
    mats = []
    for pts, mat, layer in parts:
        if mat not in mats:
            mats.append(mat)
        if flat_on_ground:
            f = bm.faces.new([bm.verts.new((x, y, step * layer)) for x, y in pts])
        else:
            f = bm.faces.new([bm.verts.new((x, -step * layer, z)) for x, z in pts])
        f.material_index = mats.index(mat)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for mt in mats:
        me.materials.append(mt)
    ob = kit._link(bpy.data.objects.new(name, me))
    ob.location, ob.rotation_euler = at, (0.0, 0.0, math.radians(turn))
    return world.backdrop(ob)


def wp(k, name, color, depth, lit=None):
    """A backdrop paint that follows the air: `color` as it is at `depth` (world.tone), and `lit` when it is lit up."""
    m = world.paint(k, k.world.tone(color, depth), 1.0, "w2_" + name)
    k.w.mats[name] = (m, color, depth, lit or color)
    return m


def build_w(k):
    w = k.w = types.SimpleNamespace(mats={}, air=None)
    k.cam.data.clip_end = 260.0            # the part's floor is 52 m long: from either end the far side of the sky is past 200 m
    k.world = world.World(k, part=2, centre=WC, air="slate", rings=(), stars=2400)
    seed = k.world.seed

    # ---------------------------------------------------------------- the far land: low dunes, notched where a rift runs out
    w.rings = []
    for j, (rad, high) in enumerate(W_RINGS):
        cuts = [(math.atan2(math.sqrt(rad * rad - (gx - WC[0]) ** 2), gx - WC[0]), 5.0 / rad) for gx in (GX1, KG)]
        deep = (1.0, 1.0, 0.92, 0.75)[j]
        bm = bmesh.new()
        n = 1440
        low, top = [], []
        for i in range(n):
            a = 2.0 * math.pi * i / n
            s = seed + j * 3.1
            h = 0.30 + 0.35 * (0.5 + 0.5 * math.sin(a * 3.0 + s)) + 0.20 * (0.5 + 0.5 * math.sin(a * 7.0 + s * 2.3))
            for a0, wd in cuts:
                d = math.exp(-((a - a0) / wd) ** 2)
                h = h * (1.0 - deep * d) + 0.30 * math.exp(-((a - a0) / (2.6 * wd)) ** 2) * (1.0 - d)   # the notch, and its shoulders
            x, y = WC[0] + rad * math.cos(a), WC[1] + rad * math.sin(a)
            low.append(bm.verts.new((x, y, -1.0)))
            top.append(bm.verts.new((x, y, high * h)))
        for i in range(n):
            bm.faces.new((low[i], low[(i + 1) % n], top[(i + 1) % n], top[i]))
        me = bpy.data.meshes.new(f"w2_far{j}")
        bm.to_mesh(me)
        bm.free()
        mt = world.paint(k, (0.01, 0.01, 0.02), 1.0, f"w2_far{j}")
        me.materials.append(mt)
        world.backdrop(kit._link(bpy.data.objects.new(f"w2_far{j}", me)))
        w.rings.append(mt)
    black = world.paint(k, (0.0, 0.0, 0.0), 1.0, "w2_rift")
    w.rift = cutout(k, "w2_rift", [(rect(-0.5, 45.0, 0.5, 178.0), black, 0)], flat_on_ground=True)

    # ---------------------------------------------------------------- the ground beyond the pictures: long bands in the sand
    sand = world.paint(k, (0.0265, 0.0220, 0.0205), 1.0, "w2_sand")
    parts = []
    for b in range(34):
        y0 = 12.5 + 43.0 * hsh(b * 3 + 1) ** 1.2
        xc = -42.0 + 126.0 * hsh(b * 5 + 2)
        length, thick = 16.0 + 22.0 * hsh(b * 7 + 3), 0.035 * y0 + 0.3
        pts_a, pts_b, ok = [], [], True
        for q in range(15):
            u = q / 14
            x = xc + length * (u - 0.5)
            y = y0 + 0.6 * math.sin(x / 7.0 + b)
            if min(abs(x - GX1), abs(x - KG)) < 2.2 or (38.0 < x < 54.0 and y < 30.0) or math.hypot(x - WC[0], y - WC[1]) > 57.0:
                ok = False
            hw = thick / 2 * math.sin(math.pi * u) ** 0.6
            pts_a.append((x, y - hw))
            pts_b.append((x, y + hw))
        if ok:
            parts.append((pts_a + pts_b[::-1], sand, 0))
    w.sand = cutout(k, "w2_sand", parts, at=(0.0, 0.0, 0.02), flat_on_ground=True)

    # ---------------------------------------------------------------- the road behind
    w.road = kit.empty("w2_road", (ROAD_A, 0.0, 0.0))
    track = world.paint(k, (0.0310, 0.0255, 0.0235), 1.0, "w2_track")
    parts = []
    ys = [6.0 + 1.5 * q for q in range(int((ROAD_END - 6.0) / 1.5) + 1)]
    for ya, yb in zip(ys, ys[1:]):
        parts.append(([(road_x(ya) - 0.9, ya), (road_x(ya) + 0.9, ya), (road_x(yb) + 0.9, yb), (road_x(yb) - 0.9, yb)], track, 0))
    kit.parent(cutout(k, "w2_track", parts, at=(0.0, 0.0, 0.03), flat_on_ground=True), w.road)
    stub = wp(k, "stub", (0.050, 0.046, 0.040), 0.25)
    for j, (y, side) in enumerate(STATIONS):
        hm = wp(k, f"heap{j}", (0.026, 0.015, 0.011), 0.10 + y / 120.0, lit=(0.42, 0.17, 0.055))
        parts = [(mound(2.6, 0.62 + 0.2 * hsh(j + 3), j), hm, 1)]
        if j % 2 == 0:
            parts.append((leg(-1, 66.0 + 14.0 * hsh(j + 9), thick=0.09), hm, 0))
            parts.append((leg(1, 26.0 + 16.0 * hsh(j + 5), thick=0.09), hm, 0))
        for q in range(1 + j % 2):                                     # burnt-out stubs: short and squat
            sx = -1.9 + 0.6 * q if side > 0 else 1.6 + 0.6 * q
            sh = 0.13 + 0.10 * hsh(j * 3 + q)
            parts.append((rect(sx - 0.10, 0.0, sx + 0.10, sh), stub, 2))
            parts.append((rect(sx - 0.012, sh, sx + 0.012, sh + 0.05), hm, 2))
        ob = cutout(k, f"w2_station{j}", parts, at=(road_x(y) + side * (2.6 + 0.13 * y), y, 0.0), turn=-6.0 * side)
        s = 1.0 + y / 40.0
        ob.scale = (s, s, s)
        kit.parent(ob, w.road)
    for j, (y, side) in enumerate(STUMPS):
        hm = wp(k, f"stump{j}", (0.026, 0.015, 0.011), 0.50 + 0.07 * j, lit=(0.42, 0.17, 0.055))
        parts = [(leg(-1, 64.0 + 16.0 * hsh(j + 20), thick=0.09), hm, 0), (leg(1, 44.0 + 20.0 * hsh(j + 30), thick=0.09), hm, 0), (mound(1.9, 0.22, j + 7.0), hm, 1)]
        ob = cutout(k, f"w2_stump{j}", parts, at=(road_x(y) + side * (6.0 + 0.10 * y), y, 0.0), step=0.6)
        s = 5.0 + 0.045 * y
        ob.scale = (s, s, s)
        kit.parent(ob, w.road)
    # the candle at its far end (only when the road comes back)
    wax = wp(k, "far_wax", (0.42, 0.39, 0.33), 0.25)
    w.far_candle = cutout(k, "w2_far_candle", [(rect(-0.28, 0.0, 0.28, 1.5), wax, 0), (rect(-0.02, 1.5, 0.02, 1.62), stub, 0)],
                          at=(ROAD_B + road_x(ROAD_END) - 1.6, ROAD_END - 0.6, 0.0))
    w.far_flame_mat = world.paint(k, (1.0, 0.56, 0.20), 1.5, "w2_far_flame")
    w.far_flame = world.flat(k, "w2_far_flame", [(0.25 * a, 0.85 * z) for a, z in FPROF] + [(-0.25 * a, 0.85 * z) for a, z in FPROF[-2:0:-1]],
                             (1, 1, 1), mat=w.far_flame_mat)
    kit.parent(w.far_flame, w.far_candle)
    w.far_flame.location = (0.0, -0.3, 1.58)

    # ---------------------------------------------------------------- the workshop behind the table
    w.shop = kit.empty("w2_shop", (EX, 0.0, 0.0))
    body = wp(k, "shop_body", (0.012, 0.011, 0.015), 0.22)
    edge = wp(k, "shop_edge", (0.030, 0.027, 0.030), 0.22)
    acc = [wp(k, f"shop_acc{g}", (0.060, 0.054, 0.052), 0.22, lit=c) for g, c in enumerate(((0.40, 0.36, 0.27), (0.42, 0.33, 0.20), (0.40, 0.37, 0.30)))]
    # words: stacks of pages
    parts = []
    for x, wd, h in ((-1.75, 1.35, 1.45), (0.0, 1.25, 2.15), (1.7, 1.30, 0.85)):
        d = 0.42
        parts.append((rect(x - wd / 2, 0.0, x + wd / 2, h), acc[0], 0))
        parts.append(([(x + wd / 2, 0.0), (x + wd / 2 + d, 0.11), (x + wd / 2 + d, h + 0.11), (x + wd / 2, h)], body, 0))
        parts.append(([(x - wd / 2, h), (x + wd / 2, h), (x + wd / 2 + d, h + 0.11), (x - wd / 2 + d, h + 0.11)], edge, 0))
        for q in range(int(h / 0.16)):
            parts.append((rect(x - wd / 2, 0.16 * q + 0.13, x + wd / 2 - 0.10 * hsh(q + x), 0.16 * q + 0.16), body, 1))
    parts.append(([(2.75, 0.0), (3.65, 0.0), (3.95, 1.15), (3.05, 1.15)], acc[0], 0))          # one sheet leaning against the last
    for q in range(5):
        parts.append(([(3.02 + 0.045 * q, 0.95 - 0.17 * q), (3.62 + 0.045 * q, 0.95 - 0.17 * q), (3.63 + 0.045 * q, 0.99 - 0.17 * q), (3.03 + 0.045 * q, 0.99 - 0.17 * q)], body, 1))
    kit.parent(cutout(k, "w2_shop_words", parts, at=(-5.9, 13.0, 0.0), turn=-9.0), w.shop)
    # symbols: spools of ribbon, and the ribbon between them with its beads
    parts = []
    for cx, R in ((-1.5, 1.02), (1.9, 0.70)):
        parts.append((rect(cx - 0.62 * R, 0.16 * R, cx + 0.62 * R, 1.84 * R), acc[1], 0))                 # the wound ribbon
        for q in range(7):
            parts.append((rect(cx - 0.62 * R, R * (0.30 + 0.22 * q), cx + 0.62 * R, R * (0.325 + 0.22 * q)), body, 1))
        for sx in (-1, 1):
            parts.append((oval(cx + sx * 0.66 * R, R, 0.17 * R, R), body if sx < 0 else edge, 2))
        parts.append((oval(cx + 0.66 * R, R, 0.045 * R, 0.26 * R, 10), body, 3))
    rib = [(-0.9 + 0.2 * q, 1.95 - 0.06 * q + 0.10 * math.sin(q * 0.9)) for q in range(13)]
    parts.append((band(rib, 0.05), acc[1], 1))
    for q in range(2, 12, 2):
        bx, bz = rib[q]
        kind = (q // 2) % 3
        parts.append((rect(bx - 0.11, bz - 0.11, bx + 0.11, bz + 0.11) if kind == 0 else oval(bx, bz, 0.125, 0.125, 10) if kind == 1
                      else [(bx - 0.14, bz - 0.11), (bx + 0.14, bz - 0.11), (bx, bz + 0.15)], acc[1], 2))
    kit.parent(cutout(k, "w2_shop_symbols", parts, at=(0.2, 17.0, 0.0)), w.shop)
    # the picture: blank canvases on easels
    parts = []
    for cx, cw, ch, base in ((-2.0, 1.25, 0.95, 0.85), (0.0, 1.0, 1.35, 0.70), (2.3, 1.45, 1.05, 0.95)):
        top = base + ch + 0.25
        for sx in (-1, 1):
            parts.append(([(cx + sx * 0.62, 0.0), (cx + sx * 0.54, 0.0), (cx + sx * 0.10, top), (cx + sx * 0.17, top)], body, 0))
        parts.append((rect(cx - 0.035, 0.0, cx + 0.035, top), body, 0))
        parts.append((rect(cx - cw / 2 - 0.08, base - 0.07, cx + cw / 2 + 0.08, base), edge, 1))
        parts.append((rect(cx - cw / 2, base, cx + cw / 2, base + ch), acc[2], 1))
        parts.append(([(cx + cw / 2, base), (cx + cw / 2 + 0.07, base + 0.03), (cx + cw / 2 + 0.07, base + ch + 0.03), (cx + cw / 2, base + ch)], body, 1))
    kit.parent(cutout(k, "w2_shop_pictures", parts, at=(5.6, 13.5, 0.0), turn=8.0), w.shop)

    # ---------------------------------------------------------------- the turning sky: broken rings round the pole
    m = bpy.data.materials.new("w2_arcs")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out, tr, em, mx = (nt.nodes.new(x) for x in ("ShaderNodeOutputMaterial", "ShaderNodeBsdfTransparent", "ShaderNodeEmission", "ShaderNodeMixShader"))
    em.inputs["Color"].default_value, em.inputs["Strength"].default_value = (0.105, 0.118, 0.160, 1.0), 1.0
    mx.inputs["Fac"].default_value = 0.0
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    for attr, val in (("surface_render_method", "BLENDED"), ("blend_method", "BLEND")):
        if hasattr(m, attr):
            try:
                setattr(m, attr, val)
            except (TypeError, AttributeError):
                pass
    w.arc_fac = mx.inputs["Fac"]
    c48, s48 = math.cos(math.radians(48.0)), math.sin(math.radians(48.0))
    R = world.FAR + 2.5

    def on_sky(th, ph):                                   # th from the pole, ph round it (90 is low in front of the camera)
        st, ct, cp, sp = math.sin(th), math.cos(th), math.cos(ph), math.sin(ph)
        return (R * st * cp, R * (ct * c48 + st * sp * s48), R * (ct * s48 - st * sp * c48))

    bm = bmesh.new()
    for r in range(19):
        th = math.radians(17.0 + 3.1 * r + 1.4 * hsh(r + 60))
        half = math.radians(0.16 + 0.22 * hsh(r * 3 + 61))
        ph = 360.0 * hsh(r * 7 + 62)
        end = ph + 360.0
        q = 0
        while ph < end - 8.0:
            span = min(14.0 + 52.0 * hsh(r * 11 + q * 5 + 63), end - ph - 6.0)
            steps = max(2, int(span / 2.0))
            row = [(bm.verts.new(on_sky(th - half, math.radians(ph + span * s / steps))), bm.verts.new(on_sky(th + half, math.radians(ph + span * s / steps))))
                   for s in range(steps + 1)]
            for (a0, b0), (a1, b1) in zip(row, row[1:]):
                bm.faces.new((a0, a1, b1, b0))
            ph += span + 5.0 + 24.0 * hsh(r * 13 + q * 3 + 64)
            q += 1
    me = bpy.data.meshes.new("w2_arcs")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    w.arcs = world.backdrop(kit._link(bpy.data.objects.new("w2_arcs", me)))
    kit.parent(w.arcs, k.world.stars)

    # ---------------------------------------------------------------- the old pages, on the line of the dunes
    paper = wp(k, "tower", (0.30, 0.275, 0.22), 0.42)
    ink = wp(k, "tower_ink", (0.035, 0.030, 0.028), 0.42)
    w.towers = []
    for i in range(N_TW):
        wd, F = 4.6 + 0.25 * i, TW_F[i]
        gold = wp(k, f"tower_gold{i}", (0.035, 0.030, 0.028), 0.42, lit=(0.85, 0.52, 0.07))
        parts = [(rect(-wd / 2, 0.0, wd / 2, F), paper, 0)]
        z, j = F - 0.95, 0
        while z > 0.6:
            lw = wd * (0.74 - 0.22 * hsh(j * 3.1 + i))
            parts.append((rect(-wd * 0.39, z - 0.17, -wd * 0.39 + lw, z + 0.17), gold if j == 2 else ink, 1))
            z -= 1.05
            j += 1
        w.towers.append(cutout(k, f"w2_tower{i}", parts, at=(TW_X[i], TW_Y[i], -F), step=0.7))


def tower_h(i, t):
    """How much of old page i stands above the ground at time t."""
    a = T_LIVES + 0.5 + 0.18 * i
    if t < a:
        return 0.0
    tq = min(t, T_CASE)                                                 # they stop when the case lands
    swell = ss(T_CLAIM + 0.3, T_CLAIM + 2.6, tq) + 0.8 * ss(T_NOBODY, T_COMPLETE, tq)
    grown = lerp(TW_H0[i], TW_G[i] * (1.0 + 0.14 * swell), ss(TW_LAND[i], TW_LAND[i] + 1.6, tq))
    sink = ss(T_UNDER + 0.4 + 0.07 * (N_TW - 1 - i), T_UNDER + 2.4 + 0.07 * (N_TW - 1 - i), t)
    return ss(a, a + 0.9, t) * lerp(grown, TW_H0[i], sink) * (1.0 + 0.012 * hit(t, T_UNDER + 2.4, 3.0) * math.sin((t - T_UNDER) * 14.0))


def pose_w(k, t):
    w = k.w
    row_on, table_on, m_on, case_on, r_on = t < T_E0, T_E0 <= t < T_M0, T_M0 <= t < T_H0, t >= T_H0, T_R0 <= t < T_J0
    # ---------------------------------------------------------------- the air, and the sky's turning
    if t < T_YEAR + 1.3:                                                # part one ended at the house, in its warm air
        air = world.mix("ember", "slate", ss(P0 + 0.9, T_YEAR + 1.2, t))
    elif T_KEPTW <= t < T_J0:                                           # the house is the subject again
        air = world.mix("slate", "ember", ss(T_KEPTW + 0.3, T_KEPTW + 1.8, t))
    else:
        air = world.AIRS["slate"]
    turning = ss(T_TURN, T_TURN + 1.2, t) if t < T_H0 else 0.0
    k.world.sky(1.0, 0.0, air=air, stars=1.0 + 0.3 * turning)
    k.world.turn(integ(t, TURN_KEYS))
    vis(w.arcs, turning > 0.0)
    if k.changed("w2_arcs", round(turning, 2)):
        w.arc_fac.default_value = 0.62 * turning
    hz = k.world.now[0]
    key = tuple(round(c, 4) for c in hz)
    if k.changed("w2_air", key):
        w.air = key
        near = tuple(c * 0.20 for c in hz)
        for j, mt in enumerate(w.rings):
            world.repaint(mt, lerp(near, tuple(c * 0.86 for c in hz), ((j + 1.0) / (len(w.rings) + 0.35)) ** 0.9))
    lev = {}                                                            # paint name -> (how far lit, brightness)

    # ---------------------------------------------------------------- the rift: the gap runs on into the far land
    gx = GX1 if t < T_H0 else KG
    opened = ss(T_IMPR + 1.9, T_SAW + 0.5, t) if t < T_E0 else (1.0 if m_on else ss(T_HAND - 0.5, T_HAND + 0.2, t))
    rift = opened > 0.0 and (row_on or m_on or case_on)
    vis(w.rift, rift)
    if rift:
        w.rift.location = (gx, 0.0, 0.04)
        w.rift.scale = (max(0.001, GAP_W * opened), 1.0, 1.0)

    # ---------------------------------------------------------------- the road behind (the row, the gap); and again at the shelf
    back = t >= T_J0
    road = row_on or m_on or back
    kit.show(w.road, road)
    if road:
        w.road.location = (ROAD_B if back else ROAD_A, 0.0, 0.0)
        for j in range(len(STATIONS) + len(STUMPS)):                   # each crash is answered all the way down the road
            p = sum(hit(t, c + 0.10 + 0.12 * j, 2.6) for c in (T_C1, T_C2, T_DIE)) if row_on else 0.0
            lev[f"heap{j}" if j < len(STATIONS) else f"stump{j - len(STATIONS)}"] = (min(1.0, (0.85 if j < len(STATIONS) else 0.45) * p), 1.0)
        kit.show(w.far_candle, back)
        lit = pop(t, T_HAND + 0.7, 0.3) if back else 0.0
        vis(w.far_flame, lit > 0.0)
        if lit > 0.0:
            w.far_flame.scale = (lit * (1.0 + 0.05 * noise(t * 2.2, 3.0)), 1.0, lit * (1.0 + 0.10 * noise(t * 1.7, 8.0)))

    # ---------------------------------------------------------------- the workshop: the right corner lights as each carrier is named
    kit.show(w.shop, table_on)
    if table_on:
        named = (ss(T_WORDS + 0.2, T_WORDS + 0.9, t) * (1.0 - ss(T_SYM, T_SYM + 0.9, t)),
                 ss(T_SYM + 0.2, T_SYM + 0.9, t) * (1.0 - ss(T_NIGHT, T_NIGHT + 1.2, t)),
                 ss(T_PIC + 0.1, T_PIC + 0.7, t))
        for g in range(3):
            lev[f"shop_acc{g}"] = (min(1.0, named[g] + 0.30 * hit(t, T_KEPT + 0.45 + 0.8 * g, 2.2)), 1.0)

    # ---------------------------------------------------------------- the old pages: they rise, they grow, they sink back
    tq = min(t, T_CASE)
    swell = min(1.0, ss(T_CLAIM + 0.3, T_CLAIM + 2.6, tq) + 0.8 * ss(T_NOBODY, T_COMPLETE, tq)) * (1.0 - ss(T_UNDER + 0.4, T_UNDER + 2.4, t))
    lev["tower"] = (0.0, 1.0 + 0.30 * swell)
    for i, ob in enumerate(w.towers):
        h = tower_h(i, t)
        vis(ob, h > 0.01)
        if k.changed(("w2_tw", i), round(h, 3)):
            ob.location = (TW_X[i], TW_Y[i], h - TW_F[i])
        n = 7 if i == 0 else i - 1                                      # which sentence of "what we kept" lights its gold line
        lev[f"tower_gold{i}"] = (ss(T_9[n] + 0.9, T_9[n] + 1.6, t), min(1.7, real_glow(t)) if t >= T_J0 else 1.0)

    for name, (m, c, d, lit) in w.mats.items():
        u, gain = lev.get(name, (0.0, 1.0))
        if k.changed(("w2", name), (round(u, 2), round(gain, 2), w.air)):
            world.repaint(m, k.world.tone(lerp(c, lit, u), d), gain)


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

    # (the foundation's far pairs of sparks are gone: nobody else was there yet. WORLD.md, rule 9)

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
    k.star = k.spark(STAR, EMB, r=0.020, strength=EG, name="gold_spot")
    k.shape = outline(k, "shape", EMB, glow=EG)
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

    # what the grand page said would spread by itself; the pool of the gold things that were under it
    k.spread = [k.spark((0, 0, 0), THREAD, r=0.022, strength=1.3, name=f"spread{i}") for i in range(8)]
    k.gold_lights = [k.glow_light((35.36, -0.2, 0.25), EMB, 0.0, 0.05, "gold_light0", shadows=False)]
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
    build_emblems(k)
    build_m(k)
    build_r(k)
    build_w(k)


# ============================================================================================================ pose
def pose(k, t):
    pose_w(k, t)                                                         # the sky (k.world.sky in place of k.sky(1.0)) and the world behind
    row_on, table_on, m_on, case_on, r_on = t < T_E0, T_E0 <= t < T_M0, T_M0 <= t < T_H0, t >= T_H0, T_R0 <= t < T_J0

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
        if T_KINDS - 0.3 < t < T_M0:
            hlean = 0.0
        elif T_M0 <= t < T_H0 or r_on:
            hlean = -0.24
        elif T_H0 <= t < T_SHELF:
            hlean = 0.24
    big = 1.0 + 0.25 * hit(t, T_C1, 2.0) + 0.5 * ss(T_GTRUE + 1.6, T_GTRUE + 2.4, t) * (1.0 - ss(T_UNDER + 2.0, T_UNDER + 3.0, t))
    if m_on:
        big += 0.35 * ss(T_GROWS + 0.4, T_GROWS + 0.7, t) + 0.35 * ss(T_GROWS + 1.1, T_GROWS + 1.4, t) + 0.25 * (hit(t, T_GROWS + 0.5, 4.0) + hit(t, T_GROWS + 1.2, 4.0))
    him_off = (T_M0 <= t < T_FIRST + 0.25) or (T_NEEDED + 5.5 <= t < T_GTRUE + 0.25) or (T_R0 <= t < T_9[7] + 3.3)
    big += sum(0.6 * hit(t, a, 5.0) for a, _ in TAPS) + 0.5 * hit(t, T_PIC + 0.12, 3.0) + 0.3 * hit(t, T_WRONG + 1.0, 4.0)
    k.him.root.location = hpos
    kit.squash(k.him.root, hsq, tilt=(htilt, 0.0), turn=0.0)
    flame(k, k.him, t, not him_off, size=big, lean=(hlean, 0.0), bright=1.0 + 1.1 * (big - 1.0))
    tap_t, tap_at = TAPS[0]
    for a, p in TAPS:
        if t >= a:
            tap_t, tap_at = a, p
    r = 0.2 + 9.0 * max(0.0, t - tap_t)
    k.ring.ob.location = (tap_at[0], tap_at[1], 0.01)
    k.ring.ob.scale = (r, r, 1.0)
    draw(k, k.ring, 1.0 if tap_t <= t < tap_t + 0.7 else 0.0, max(0.0, 1.0 - (t - tap_t) / 0.7))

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

    if runs(k, "house_far", t >= T_UNDER):
        h = k.house
        if t >= T_REAL + 0.5:                                                         # (before that the opening picture has the house)
            h.show(t >= T_UNDER)
        if t >= T_UNDER:
            h.root.location = (HOUSE2[0], HOUSE2[1], 0.0)
            for room in ("hall", "library", "desk", "bench_a", "bench_b", "bench_c"):
                h.lit(room, 1.0)
            h.lit("small", 1.0, lerp(kit.WARM, kit.HIS, 0.55))
            h.lit("attic", 0.0)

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
        for i, ((ob, m), (home, pile)) in enumerate(zip(k.tokens, TOK) if not m_on else ()):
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
        for i, f in enumerate(k.row if not r_on else ()):
            ta, tl = T_FWD + 0.25 + 0.05 * i, leave + 0.26 * (i + 1)
            seen = t >= ta and row_on
            if seen:
                up = pop(t, ta, 0.14)
                f.root.scale = (up, up, up * land(t, tl + 0.2, 0.2))
                f.root.location = (RELAY[i + 1][0], RELAY[i + 1][1], bounce(t, tl, 0.06, 0.2))
            flame(k, f, t, seen, size=pop(t, tl, 0.12) * (1.0 + 0.5 * hit(t, tl, 6.0)), lean=(LEAN, 0.0), still=0.5)
        bat = leave <= t and row_on
        if not r_on:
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
    gx = GX1 if t < T_H0 else KG
    opened = ss(T_IMPR + 1.9, T_SAW + 0.5, t) if t < T_E0 else (1.0 if m_on else ss(T_HAND - 0.5, T_HAND + 0.2, t))
    vis(k.gap, opened > 0.0 and (row_on or m_on or case_on))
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

    # =============================================================== what was on the pages (back at the gap, and on along the floor)
    if runs(k, "mech", m_on):
        pose_m(k, t, m_on, not row_on)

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
        for i, ob in enumerate(k.spread):                                            # "it would spread by itself": copies of the glow hop away
            u = (t - (T_NEEDED + 2.9 + 0.3 * i)) / 3.6
            show = case_on and 0.0 < u < 1.0
            vis(ob, show)
            if show:
                ang = math.radians(-30.0 + 28.0 * i + 30.0 * hsh(i))
                d = 0.3 + 3.4 * u
                ob.location = (CX + d * math.cos(ang), CY - 0.25 + 0.7 * d * math.sin(ang), 0.03 + 0.16 * abs(math.sin(d * 7.0)))
                ob.scale = (max(0.001, 1.8 * min(1.0, 8.0 * u) * (1.0 - u) ** 0.5),) * 3
        there = pop(t, T_UNDER + 2.0, 0.3) * (0.0 if T_KEPTW + 1.6 < t < T_TRUTH + 0.6 else 1.0)
        k.gold_lights[0].data.energy = (0.6 * there * real_glow(t)) if case_on else 0.0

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

    # =============================================================== what we kept; the gold emblems, wherever they are
    if runs(k, "kept", r_on):
        pose_r(k, t, r_on, not (row_on or m_on))
    pose_emblems(k, t)

    # =============================================================== the camera
    cam = cam_m(t) if m_on else (cam_r(t) if r_on else None)
    cx_ = SX[2] + 0.1
    if cam is not None:
        pos, look, lens = cam
    elif t < T_YEAR + 0.3:                                                            # where part one left off; pulling back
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
    elif t < T_M0:                                                                    # across to the larger picture
        pos = kf(t, [(T_TWICE - 0.95, (EX + 0.6, -2.2, 0.88)), (T_TWICE - 0.1, (GXB, -2.3, 0.66)), (T_TWICE + 2.5, (GXB, -1.75, 0.64)),
                     (T_KINDS - 0.4, (GXB, -1.75, 0.64)), (T_KINDS + 0.8, (GXB, -2.15, 0.62)), (T_M0, (GXB, -2.05, 0.62))])
        look = kf(t, [(T_TWICE - 0.95, (EX + 0.64, 0.3, 0.60)), (T_TWICE - 0.1, (GXB, GYB, 0.56)), (T_TWICE + 2.5, (GXB, GYB, 0.62)),
                      (T_KINDS - 0.4, (GXB, GYB, 0.62)), (T_KINDS + 0.8, (GXB, GYB, 0.40)), (T_M0, (GXB, GYB, 0.40))])
        lens = kf(t, [(T_TWICE - 0.95, 40.0), (T_TWICE - 0.1, 34.0), (T_TWICE + 2.5, 40.0), (T_KINDS - 0.4, 40.0), (T_KINDS + 0.8, 38.0)])
    elif t < T_UNDER:                                                                 # CUT: the pages that grew; the case; him
        pos = kf(t, [(T_H0, (34.7, -2.6, 0.80)), (T_CLAIM, (34.9, -3.2, 0.90)), (T_NEEDED, (34.9, -3.3, 0.92)), (T_NEEDED + 2.6, (35.9, -3.5, 0.98)), (T_NOBODY, (35.4, -3.8, 1.0)), (T_NOBODY + 3.0, (34.7, -6.0, 2.2)),
                     (T_NOBODY + 3.4, (34.7, -6.1, 2.25)), (T_NOBODY + 5.4, (34.3, -2.2, 0.30)), (T_COMPLETE + 0.6, (34.25, -2.1, 0.32)), (T_CASE - 0.5, (34.15, -2.0, 0.52)), (T_GTRUE, (34.1, -1.95, 0.52)),
                     (T_GTRUE + 1.5, (33.85, -2.1, 0.55)), (T_UNDER, (33.85, -2.05, 0.55))])
        look = kf(t, [(T_H0, (34.6, 0.8, 0.45)), (T_CLAIM, (34.9, 1.0, 0.60)), (T_NEEDED, (34.9, 1.0, 0.60)), (T_NEEDED + 2.6, (36.1, 1.0, 0.62)), (T_NOBODY, (35.4, 1.0, 0.65)), (T_NOBODY + 3.0, (34.9, 1.0, 0.55)),
                      (T_NOBODY + 3.4, (34.9, 1.0, 0.55)), (T_NOBODY + 5.4, (34.55, 0.6, 0.66)), (T_COMPLETE + 0.6, (34.5, 0.6, 0.64)), (T_CASE - 0.5, (34.05, 0.3, 0.38)), (T_GTRUE, (34.05, 0.3, 0.38)),
                      (T_GTRUE + 1.5, (33.85, 0.3, 0.36)), (T_UNDER, (33.85, 0.3, 0.36))])
        lens = kf(t, [(T_H0, 30.0), (T_NOBODY, 30.0), (T_NOBODY + 3.0, 27.0), (T_NOBODY + 3.4, 27.0), (T_NOBODY + 5.4, 26.0), (T_COMPLETE + 0.6, 26.0), (T_CASE - 0.5, 35.0)])
    elif t < T_R0:                                                                    # the shell lifts; the gold emblems under it; the house, far off
        pos = kf(t, [(T_UNDER, (33.85, -2.05, 0.55)), (T_UNDER + 1.5, (34.9, -3.6, 0.85)), (T_UNDER + 2.4, (34.9, -3.6, 0.85)),
                     (T_UNDER + 3.4, (35.36, -1.95, 0.55)), (T_KEPTW, (35.36, -1.85, 0.52)), (T_KEPTW + 1.3, (35.0, -2.9, 1.9)), (T_R0, (35.2, -2.6, 2.0))])
        look = kf(t, [(T_UNDER, (33.85, 0.3, 0.36)), (T_UNDER + 1.5, (34.9, 0.8, 1.05)), (T_UNDER + 2.4, (34.9, 0.8, 1.05)),
                      (T_UNDER + 3.4, (35.36, 0.1, 0.19)), (T_KEPTW, (35.36, 0.1, 0.19)), (T_KEPTW + 1.3, (HOUSE2[0] - 1.6, HOUSE2[1], 0.9)),
                      (T_R0, (HOUSE2[0] - 1.3, HOUSE2[1], 1.0))])
        lens = kf(t, [(T_UNDER, 35.0), (T_UNDER + 1.5, 28.0), (T_UNDER + 2.4, 28.0), (T_UNDER + 3.4, 38.0), (T_KEPTW, 38.0), (T_KEPTW + 1.3, 42.0)])
    elif t < T_SHELF - 0.2:                                                           # CUT back: the gold things come home; the check
        pos = kf(t, [(T_J0, (35.8, -4.1, 0.85)), (T_CHECK, (35.8, -3.9, 0.85)), (T_SHELF - 0.2, (35.8, -3.7, 0.85))])
        look, lens = (35.8, 0.3, 1.02), 28.0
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
             + 0.010 * (hit(t, T_R[0] + 0.8, 11.0) + hit(t, T_BRAKE + 0.65, 11.0) + hit(t, T_STOPS + 1.18, 11.0) + hit(t, T_PIZZA + 1.3, 11.0))
             + 0.016 * hit(t, T_ME + 2.24, 10.0) + 0.012 * hit(t, T_FIRST + 0.5, 11.0)
             + 0.006 * sum(hit(t, T_GREW + 0.25 + 0.42 * i, 12.0) for i in range(4)) + 0.008 * sum(hit(t, T_CLAIM + 0.25 + 0.55 * i, 12.0) for i in range(4)))
    k.camera((pos[0] + shake * math.sin(t * 67.0), pos[1], pos[2] + shake * math.sin(t * 81.0)), look, lens)
    k.fade(ss(P0 + 0.05, P0 + 0.9, t) * (1.0 - ss(P1 - 1.2, P1 - 0.05, t)))
