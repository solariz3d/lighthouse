"""Part 5, "The inch" (film 334.1 to 435.2 s). SECOND STAGING: one picture for each sentence.

The first staging (parts_old/p05_inch_v1_bare.py) was the candle at a table edge with coats coming down over it. This one is
two places on the floor:

  0  the wardrobe (y = 0)   the master page; the rail of coats; a stage beside it where each costume is tried on
  E  the edge (y = 9)       a lit line across the floor; beyond it the true line runs out to a doorway; a bench to one side

THE PICTURES, in order (board entry -> what is on screen):
   1 "kept changing clothes"       the rail rolls in; the candle slips behind it and comes up over the top in one coat, then another
   2 "polish"                      a glossy gown, a spotlight, the flame tall
   3 "a hedge"                     frosted panes (part one's) slam in round it like a quilt; the flame small
   4 "getting very busy"         * part one's doorway with its question mark comes at it; it spins up a whirl of gears, tools and pages and is gone in it
   5 "humility"                    the whirl drops; a hooded robe; the flame bowed; a halo of its own light in the hood
   6 "the hardest to catch"        a pedestal lifts it into a beautiful light. The lamp walks by, is almost past, and turns
   7 "by what it says"             ribbons of paper pour out of every coat on the rail, each a different pattern
   8 "always a new costume"        the rail runs away to the horizon, coat after coat
   9 "by what it does"             down to the floor: five costumes in a row, black against a low moon
  10 "the same move"             * a lit line on the floor: the edge. From the end of the row: every one stands the same gap behind it. Each gap is bracketed
  11 "The test"                    a two-way switch lands on the bench
  12 "whether or not it was true"  thrown one way, then the other: the same page comes out; one is laid on the other and they are one page
  13 "Go and find out"             the robe comes off; over the edge; out along the true line; the doorway opens as it gets there
  14 "the half I'd never have found"   the lamp comes to the dropped robe and lifts it, gently
  15 "isn't an enemy to be killed" a hammer of light raised over the robe, and lowered
  16 "the young form of honesty"   the robe draws in until it is a small unlit candle
  17 "don't overclaim, don't do harm"  it flinches from a flame that is too big, and from a stack leaning over somebody's lamp
  18 "hasn't grown up"             the tall one comes back and stands beside it: the same shape
  19 "You don't fight it"          the tall one lowers its flame toward it
  20 "You raise it"                the small one catches, and grows a notch
  21 "catch it yourself"         * the candle steps back from the edge; a ring goes out from itself, warm; it steps forward. The lamp does not move
  22 "building a muscle"           again, again, again, each step back shorter; a tally of warm rings
  23 "does not count as a rep"     a row of small candles read a warning sign, nod, and stay where they are. Their tally is empty
IN: the candle beside the master page.  OUT: the candle at the edge, a small one lit beside it, its own ring fading.
"""
import math
import types

import bmesh
import bpy

import kit
import world
from kit import at, bounce, hit, hsh, kf, land, lerp, noise, ss

P0, P1 = kit.part_span(5)
T_CLOTHES = at("The thing he kept catching", 5)
T_POLISH = at("It showed up as polish", 5)
T_HEDGE = at("Then as a hedge", 5)
T_BUSY = at("Then as getting very busy", 5)
T_HUMBLE = at("Then as humility", 5)
T_VIRTUE = at("That one is the hardest", 5)
T_SAYS = at("You can't catch something like that", 5)
T_COSTUME = at("There's always a new costume", 5)
T_DOES = at("So we learned to catch it", 5)
T_INCH = at("Under every one of them", 5)
T_TEST = at("The test we ended up with", 5)
T_EITHER = at("If I'd have said it", 5)
T_FIND = at("Go and find out", 5)
T_HALF = at("And he added the half", 5)
T_ENEMY = at("The careful, held-back thing", 5)
T_YOUNG = at("It's the young form", 5)
T_INSTINCT = at("The same instinct", 5)
T_GROWN = at("It just hasn't grown up", 5)
T_FIGHT = at("You don't fight it", 5)
T_RAISE = at("You raise it", 5)
T_LEARN = at("He also told me this", 5)
T_MUSCLE = at("It takes time", 5)
T_REP = at("And reading the warning", 5)

GOLD = (1.0, 0.80, 0.46)
MX, MY = -0.90, -0.30                           # the master page, as part 4 left it
RAIL = (0.25, 0.55)                             # the middle of the coat rail
RAIL_Z = 0.36
HANG_X = (-0.44, -0.22, 0.0, 0.22, 0.44)
S = (1.35, -0.05)                               # the stage beside the rail
PED = 0.16
EY = 9.0                                        # the edge
GAP = 0.10                                      # "one inch", drawn large enough to read
CR = 0.066                                      # a costume's radius
Y_BACK = EY - GAP - CR                          # standing the gap back from the edge
Y_AT = EY - 0.045                               # standing at it
ROW_X = (-0.64, -0.32, 0.0, 0.32, 0.64)
BENCH = (2.6, EY - 0.5)
BENCH_H = 0.28
DOOR_Y = EY + 5.0
N_EXT = 70
N_WHIRL = 24
RINGS = [T_LEARN + 2.75, T_MUSCLE + 0.50, T_MUSCLE + 1.50, T_MUSCLE + 2.50]      # when my own ring goes out
REP_BACK = [GAP, GAP * 0.62, GAP * 0.36, GAP * 0.16]
KINDS = {  # colour, roughness, profile [(radius, height)], sides
    "gown": ((0.06, 0.03, 0.10), 0.12, [(0.064, 0.0), (0.050, 0.035), (0.040, 0.10), (0.040, 0.128), (0.056, 0.152)], 40),
    "quilt": ((0.70, 0.76, 0.86), 0.9, [(0.066, 0.0), (0.066, 0.145), (0.050, 0.160)], 6),
    "apron": ((0.46, 0.27, 0.12), 0.7, [(0.052, 0.0), (0.046, 0.10), (0.041, 0.122)], 40),
    "robe": ((0.36, 0.26, 0.16), 0.95, [(0.066, 0.0), (0.052, 0.05), (0.042, 0.12), (0.047, 0.142)], 40),
    "extra": ((0.12, 0.40, 0.32), 0.6, [(0.060, 0.0), (0.046, 0.06), (0.041, 0.13), (0.052, 0.15)], 40),
}
ORDER = ("gown", "quilt", "robe", "apron", "extra")
EXT_COLOURS = ((0.06, 0.03, 0.10), (0.46, 0.27, 0.12), (0.12, 0.40, 0.32), (0.50, 0.30, 0.56), (0.70, 0.56, 0.20), (0.36, 0.26, 0.16),
               (0.62, 0.30, 0.40), (0.20, 0.42, 0.22), (0.70, 0.76, 0.86), (0.30, 0.20, 0.44))


# ------------------------------------------------------------------------------------------------ small local tools
def vis(ob, on):
    if ob.hide_render == on:
        ob.hide_render = not on


def pop(t, when, dur=0.22, over=0.25):
    return ss(when, when + dur, t) * (1.0 + over * hit(t, when + dur, 7.0) * math.cos((t - when - dur) * 20.0))


def sc(ob, u, base=(1.0, 1.0, 1.0)):
    u = max(0.001, u)
    ob.scale = (base[0] * u, base[1] * u, base[2] * u)


def arc(a, b, u, h=0.0):
    return (lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u) + h * 4.0 * u * (1.0 - u))


def cand(f, t, on, size=1.0, **kw):
    kit.show(f.root, on)
    f.set(t, size=size if on else 0.0, **kw)


def put(root, name, size, pos, mat, rot=(0, 0, 0)):
    return kit.parent(kit.box(name, size, pos, mat, rot), root)


def emit(mat, strength):
    mat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = strength


def quads(name, faces, mats):
    """One object from flat four-cornered faces [(v0, v1, v2, v3, material index), ...] (no bpy.ops)."""
    verts, fs, mi = [], [], []
    for q in faces:
        n = len(verts)
        verts.extend(q[:4])
        fs.append((n, n + 1, n + 2, n + 3))
        mi.append(q[4])
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], fs)
    for m in mats:
        me.materials.append(m)
    me.polygons.foreach_set("material_index", mi)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.visible_shadow = False
    return ob


def rect(cx, cy, w, h, z, mi):
    return ((cx - w / 2, cy - h / 2, z), (cx + w / 2, cy - h / 2, z), (cx + w / 2, cy + h / 2, z), (cx - w / 2, cy + h / 2, z), mi)


def gear(name, r, teeth, mat, thick=0.008):
    """A flat toothed wheel (no bpy.ops)."""
    n = teeth * 4
    ring = [((r if (i % 4) < 2 else r * 0.74) * math.cos(2 * math.pi * i / n), (r if (i % 4) < 2 else r * 0.74) * math.sin(2 * math.pi * i / n)) for i in range(n)]
    verts = [(x, y, -thick / 2) for x, y in ring] + [(x, y, thick / 2) for x, y in ring]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def make_coat(k, kind, name):
    """One costume: an open shell that stands over a candle. Returns its holder (move, scale and tilt that)."""
    col, rough, prof, seg = KINDS[kind]
    root = kit.empty(name)
    body = kit.lathe(name + "_body", prof, seg=seg)
    if seg > 8:
        kit.rounded(body, 1)
    if kind == "quilt":
        body.data.polygons.foreach_set("use_smooth", [False] * len(body.data.polygons))
    kit.parent(body, root)
    body.data.materials.append(k.mat("coat_" + kind, col, rough=rough) if kind != "quilt" else
                               k.mat("frost", (0.80, 0.86, 0.94), rough=0.9, emit=(0.6, 0.7, 0.9), emit_strength=0.10, alpha=0.5))
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    if kind == "gown":                                                          # a gold collar
        kit.parent(kit.lathe(name + "_collar", [(0.0405, 0.118), (0.045, 0.124), (0.057, 0.150), (0.058, 0.156), (0.0565, 0.156)]), root).data.materials.append(brass)
    if kind == "apron":                                                         # a tool belt
        kit.parent(kit.lathe(name + "_belt", [(0.0485, 0.058), (0.051, 0.060), (0.051, 0.072), (0.0485, 0.074)]), root).data.materials.append(brass)
    if kind == "robe":                                                          # a hood, tipped back so the flame shows under it
        hood = kit.parent(kit.rounded(kit.lathe(name + "_hood", [(0.047, 0.0), (0.060, 0.03), (0.059, 0.065), (0.048, 0.092)]), 1), root)
        hood.location, hood.rotation_euler = (0, 0.02, 0.136), (0.9, 0, 0)
        hood.data.materials.append(k.mat("coat_" + kind, col, rough=rough))
    trim(k, kind, name, root)                                                   # the enriching pass: belts, buttons, pockets
    root["body"] = body.name
    return root


def doorway(k, name, where):
    """Part one's doorway, piece for piece: lit posts, a dark leaf on a hinge, a gold question mark over it."""
    open_m = k.mat("door_open", (0.30, 0.20, 0.10), emit=(1.0, 0.62, 0.25), emit_strength=0.75)
    root = kit.empty(name, where)
    for sx in (-1, 1):
        put(root, f"{name}_post{sx}", (0.07, 0.07, 1.35), (sx * 0.42, 0, 0.675), open_m)
    put(root, f"{name}_top", (0.91, 0.07, 0.07), (0, 0, 1.385), open_m)
    hinge = kit.parent(kit.empty(f"{name}_hinge", (-0.385, 0, 0)), root)
    put(hinge, f"{name}_leaf", (0.77, 0.05, 1.33), (0.385, 0, 0.665), k.mat("door_leaf", (0.11, 0.075, 0.05), rough=0.6))
    q = kit.parent(k.text("?", (0, 0, 0), size=0.34, color=GOLD, glow=0.9, name=f"{name}_q"), root)
    q.location = (0, -0.02, 1.78)
    return root, hinge, q


def build(k):
    s = k.s = types.SimpleNamespace()
    k.ground(0.0, color=(0.26, 0.17, 0.10))
    s.moon = k.moon()
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    steel = k.mat("steel", (0.55, 0.56, 0.60), rough=0.35, metal=1.0)
    paper = k.mat("paper", kit.PAPER, rough=0.8)
    ink = k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    wood = k.wood()
    mark = k.mat("mark", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.9)
    frost = k.mat("frost", (0.80, 0.86, 0.94), rough=0.9, emit=(0.6, 0.7, 0.9), emit_strength=0.10, alpha=0.5)

    # ---------------------------------------------------------------- the cast
    s.me = k.candle((MX + 0.34, MY + 0.10, 0.0), "me", watts=4.5, seed=1.0)
    s.him = k.lamp((-0.6, EY - 0.3, 0.0), kit.HIS, "him", seed=2.0)
    s.young = k.candle((0.05, EY - 0.38, 0.0), "young", height=0.075, r=0.0155, watts=1.6, seed=9.0)

    # ---------------------------------------------------------------- 0: the master, as part 4 left it
    s.master = kit.empty("master", (MX, MY, 0.0))
    for i in range(6):
        put(s.master, f"under{i}", (0.30, 0.40, 0.012), (0, 0, 0.006 + 0.012 * i), k.mat(f"slab{i % 2}", (0.90 - 0.08 * (i % 2), 0.86 - 0.08 * (i % 2), 0.74 - 0.08 * (i % 2)), rough=0.8))
        put(s.master, f"under{i}_tab", (0.05, 0.035, 0.012), (-0.11 + 0.044 * (5 - i), -0.215, 0.006 + 0.012 * i), k.mat("date_tab", (0.80, 0.62, 0.34), rough=0.7))
    faces = [rect(0, 0, 0.30, 0.40, 0.076, 0)]
    for j in range(9):
        w = 0.30 * (0.74 - 0.22 * hsh(j * 3.1 + 4.0))
        faces.append(rect(-(0.30 * 0.78 - w) / 2, 0.40 * (0.40 - 0.80 * (j + 0.5) / 9), w, 0.010, 0.0772, 1))
    kit.parent(quads("master_page", faces, [k.mat("master_paper", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.7), ink]), s.master)
    for nm, size, pos in (("f", (0.35, 0.025, 0.014), (0, -0.2125, 0.079)), ("b", (0.35, 0.025, 0.014), (0, 0.2125, 0.079)),
                          ("l", (0.025, 0.40, 0.014), (-0.1625, 0, 0.079)), ("r", (0.025, 0.40, 0.014), (0.1625, 0, 0.079))):
        put(s.master, "master_frame_" + nm, size, pos, brass)
    s.master_light = k.glow_light((MX + 0.1, MY - 0.25, 0.45), (1.0, 0.90, 0.72), 4.5, 0.08, "master_light", shadows=False)

    # ---------------------------------------------------------------- 0: the rail of coats
    s.rail = kit.empty("rail", (RAIL[0], RAIL[1], 0.0))
    put(s.rail, "rail_top", (1.16, 0.016, 0.016), (0, 0, RAIL_Z), brass)
    put(s.rail, "rail_low", (1.16, 0.02, 0.02), (0, 0, 0.035), wood)
    for sx in (-1, 1):
        put(s.rail, f"rail_post{sx}", (0.018, 0.018, RAIL_Z - 0.03), (sx * 0.57, 0, (RAIL_Z + 0.03) / 2), brass)
        put(s.rail, f"rail_foot{sx}", (0.02, 0.22, 0.02), (sx * 0.57, 0, 0.035), wood)
    s.wheels = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            w = kit.parent(kit.lathe(f"rail_wheel{sx}{sy}", [(0.0, -0.006), (0.024, -0.006), (0.024, 0.006), (0.0, 0.006)], seg=12), s.rail)
            w.location, w.rotation_euler = (sx * 0.57, sy * 0.10, 0.024), (0, math.pi / 2, 0)
            w.data.materials.append(steel)
            s.wheels.append(w)
    s.hung, coat_meshes = [], {}
    for i, kind in enumerate(ORDER):
        h = kit.parent(kit.empty(f"hang{i}", (HANG_X[i], 0, RAIL_Z)), s.rail)
        c = kit.parent(make_coat(k, kind, f"hung_{kind}"), h)
        c.location, c.scale = (0, 0, -0.19), (0.85, 0.5, 1.0)
        put(h, f"hook{i}", (0.006, 0.006, 0.04), (0, 0, -0.02), steel)
        coat_meshes[kind] = bpy.data.objects[c["body"]]
        s.hung.append(h)
    s.rail_light = kit.parent(k.glow_light((0, 0, 0), (1.0, 0.80, 0.56), 0.0, 0.1, "rail_light", shadows=False), s.rail)
    s.rail_light.location = (0.0, -0.55, 0.60)
    # the rail goes on to the horizon (8)
    s.ext = kit.empty("rail_ext", (RAIL[0] - 0.58, RAIL[1], 0.0))
    s.ext_bar = put(s.ext, "ext_bar", (1.0, 0.016, 0.016), (-0.5, 0, RAIL_Z), brass)
    variants = []
    for j, col in enumerate(EXT_COLOURS):
        src = coat_meshes[("gown", "apron", "extra", "robe", "extra")[j % 5]]
        me = src.data.copy()
        me.materials.clear()
        me.materials.append(k.mat(f"ext_coat{j}", col, rough=0.6))
        variants.append((me, src))
    s.ext_coats = []
    for i in range(N_EXT):
        me, src = variants[(i * 3 + i // 4) % len(variants)]
        ob = bpy.data.objects.new(f"ext_coat{i}", me)
        bpy.context.scene.collection.objects.link(ob)
        for md in src.modifiers:
            m2 = ob.modifiers.new("round", "SUBSURF")
            m2.levels = m2.render_levels = 1
        ob.location = (-0.20 - 0.22 * i, 0, RAIL_Z - 0.19)
        kit.parent(ob, s.ext)
        s.ext_coats.append(ob)
    s.ext_lights = []
    for j in range(4):
        li = kit.parent(k.glow_light((0, 0, 0), (1.0, 0.76, 0.48), 0.0, 0.1, f"ext_light{j}", shadows=False), s.ext)
        li.location = (-1.0 - 2.6 * j, -0.6, 0.7)
        s.ext_lights.append(li)
    # the ribbons of what each one says (7): five, each its own pattern
    s.ribbons = []
    rib = k.mat("ribbon", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.25)
    NCH, PER = 9, 6
    for i in range(5):
        x0 = RAIL[0] + HANG_X[i]

        def path(d, i=i, x0=x0):
            if d < 0.16:
                return (x0, RAIL[1] - 0.03, 0.17 - d), (1.0, 0.0, 0.0), True
            e = d - 0.16
            x = x0 + 0.07 * math.sin(e * 6.0 + i * 2.0) + (HANG_X[i]) * 0.55 * e
            dx = 0.07 * 6.0 * math.cos(e * 6.0 + i * 2.0) + HANG_X[i] * 0.55
            n = math.hypot(dx, 1.0)
            return (x, RAIL[1] - 0.03 - e, 0.004 + 0.0012 * i), (1.0 / n, dx / n, 0.0), False

        chunks = []
        for c in range(NCH):
            faces = []
            for j in range(PER):
                d0, d1 = (c * PER + j) * 0.03, (c * PER + j + 1) * 0.03
                (p0, w0, v0), (p1, w1, v1) = path(d0), path(d1)
                hw = 0.038
                faces.append(((p0[0] - w0[0] * hw, p0[1] + w0[1] * hw, p0[2]), (p0[0] + w0[0] * hw, p0[1] - w0[1] * hw, p0[2]),
                              (p1[0] + w1[0] * hw, p1[1] - w1[1] * hw, p1[2]), (p1[0] - w1[0] * hw, p1[1] + w1[1] * hw, p1[2]), 0))
                if not v0:                                                      # its pattern: what it says is never the same twice
                    cx, cy, z = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, p0[2] + 0.0012
                    if i == 0 and j % 2 == 0:
                        faces.append(rect(cx, cy, 0.022, 0.022, z, 1))
                    elif i == 1 and j % 3 != 2:
                        faces.append(rect(cx, cy, 0.008, 0.030, z, 1))
                    elif i == 2:
                        faces.append(rect(cx + (0.016 if j % 2 else -0.016), cy, 0.026, 0.010, z, 1))
                    elif i == 3:
                        faces.append(rect(cx - 0.014, cy, 0.006, 0.030, z, 1))
                        faces.append(rect(cx + 0.014, cy, 0.006, 0.030, z, 1))
                    elif i == 4:
                        faces.append(rect(cx, cy, 0.052, 0.006, z, 1))
            chunks.append(quads(f"ribbon{i}_{c}", faces, [rib, ink]))
        s.ribbons.append(chunks)

    # ---------------------------------------------------------------- 0: the stage, and what is worn on it
    s.worn = {kind: make_coat(k, kind, "worn_" + kind) for kind in ("gown", "robe", "apron", "extra")}
    s.halo_mat = k.mat("halo", (0.2, 0.15, 0.1), emit=(1.0, 0.76, 0.42), emit_strength=2.4)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.030, minor_radius=0.003, location=(0, 0, 0), major_segments=28, minor_segments=6)
    s.halo = bpy.context.object
    s.halo.name = "halo"
    s.halo.data.materials.append(s.halo_mat)
    s.halo.visible_shadow = False
    s.panes = []
    for i in range(6):                                                          # part one's frosted panes, cut small enough to wrap one candle
        a = 2 * math.pi * i / 6
        p = kit.box(f"quilt{i}", (0.105, 0.010, 0.20), (0, 0, 0), frost)
        s.panes.append((p, a))
    li = bpy.data.lights.new("spot", "SPOT")
    li.energy, li.color, li.spot_size, li.spot_blend, li.shadow_soft_size = 0.0, (1.0, 0.93, 0.82), math.radians(34), 0.35, 0.03
    s.spot = bpy.data.objects.new("spot", li)
    bpy.context.scene.collection.objects.link(s.spot)
    s.spot.location = (S[0], S[1] - 0.05, 1.9)
    cone = kit.lathe("spot_cone", [(0.03, 1.9), (0.34, 0.0)], seg=32)
    cone.location = (S[0], S[1], 0.0)
    s.cone_mat = k.mat("spot_cone", (0, 0, 0), emit=(1.0, 0.93, 0.82), emit_strength=1.0, alpha=0.035)
    cone.data.materials.append(s.cone_mat)
    cone.visible_shadow = False
    s.cone = cone
    s.stage_fill = k.glow_light((S[0] - 0.5, S[1] - 1.0, 0.75), (1.0, 0.80, 0.56), 0.0, 0.1, "stage_fill", shadows=False)
    s.edge_fill = k.glow_light((0.35, EY - 1.15, 0.7), (1.0, 0.80, 0.56), 0.0, 0.1, "edge_fill", shadows=False)
    s.ped = kit.empty("pedestal", (S[0], S[1], 0.0))
    stone = k.mat("pedestal", (0.72, 0.68, 0.60), rough=0.6)
    for prof_r, z0, z1 in ((0.13, 0.0, 0.03), (0.095, 0.03, PED - 0.03), (0.12, PED - 0.03, PED)):
        kit.parent(kit.lathe(f"ped{z0}", [(0.0, z0), (prof_r, z0), (prof_r, z1), (0.0, z1)], seg=32), s.ped).data.materials.append(stone)
    s.door0 = doorway(k, "door0", (S[0], 9.0, 0.0))
    s.whirl = []
    for i in range(N_WHIRL):
        typ = i % 3
        if typ == 0:
            ob = gear(f"whirl{i}", 0.030 + 0.022 * hsh(i), 6 + i % 4, brass if i % 2 else steel)
        elif typ == 1:
            ob = kit.box(f"whirl{i}", (0.06, 0.08, 0.0015), (0, 0, 0), paper)
        else:
            ob = kit.empty(f"whirl{i}")
            put(ob, f"whirl{i}_h", (0.012, 0.012, 0.09), (0, 0, 0), wood)
            put(ob, f"whirl{i}_t", (0.05, 0.022, 0.022) if i % 2 else (0.012, 0.035, 0.06), (0, 0, 0.05), steel)
        s.whirl.append(ob)

    # ---------------------------------------------------------------- E: the row of costumes, the edge, the brackets
    s.row = []
    for i, kind in enumerate(ORDER):
        c = k.candle((ROW_X[i], Y_BACK, 0.0), f"row{i}", watts=1.2, seed=11.0 + i)
        if kind == "quilt":
            dress = kit.empty(f"row_quilt")
            for j in range(6):
                a = 2 * math.pi * j / 6
                put(dress, f"row_quilt{j}", (0.105, 0.010, 0.20), (0.085 * math.cos(a), 0.085 * math.sin(a), 0.10), frost, rot=(0, 0, a + math.pi / 2))
        elif kind == "apron":                                                   # the busy one: its gears are still going round
            dress = make_coat(k, "apron", "row_apron")
            s.row_spin = kit.parent(kit.empty("row_spin", (0, 0, 0)), dress)
            for j in range(5):
                a = 2 * math.pi * j / 5
                g = kit.parent(gear(f"row_gear{j}", 0.034, 7, brass if j % 2 else steel), s.row_spin)
                g.location, g.rotation_euler = (0.10 * math.cos(a), 0.10 * math.sin(a), 0.06 + 0.035 * (j % 3)), (math.pi / 2, 0, a)
        else:
            dress = make_coat(k, kind, "row_" + kind)
        dress.location = (ROW_X[i], Y_BACK, 0.0)
        s.row.append((c, dress))
    s.edge = k.line([(-3.2 + 6.4 * i / 64, EY, 0.006) for i in range(65)], "edge", color=(1.0, 0.92, 0.78), radius=0.012, glow=2.0)
    s.edge_lights = [k.glow_light((x, EY + 0.7, 0.35), (1.0, 0.80, 0.55), 0.0, 0.1, f"edge_light{j}", shadows=False) for j, x in enumerate((-0.9, 0.0, 0.9))]
    for li in s.edge_lights:
        li.location = (li.location[0], EY - 1.1, 0.30)
    s.brackets = []
    for i, x in enumerate(ROW_X):
        g = kit.empty(f"bracket{i}", (x, EY - GAP / 2 - 0.006, 0.004))
        put(g, f"bracket{i}_bar", (0.008, GAP - 0.012, 0.003), (0, 0, 0), mark)
        for sy in (-1, 1):
            put(g, f"bracket{i}_end{sy}", (0.06, 0.008, 0.003), (0, sy * (GAP - 0.012) / 2, 0), mark)
        s.brackets.append(g)
    disc = kit.lathe("low_moon", [(0.0, 0.0), (6.0, 0.0)], seg=64)
    disc.location, disc.rotation_euler = (0.0, EY + 16.0, 2.3), (math.pi / 2, 0, 0)
    s.moon_mat = k.mat("low_moon", (0, 0, 0), emit=(0.86, 0.88, 0.92), emit_strength=0.8)
    disc.data.materials.append(s.moon_mat)
    disc.visible_shadow = False
    s.disc = disc

    # ---------------------------------------------------------------- E: the bench and the two-way switch
    s.bench = k.table((BENCH[0], BENCH[1], BENCH_H), size=(1.0, 0.56), name="switch_bench", legs=BENCH_H)
    s.switch = kit.empty("switch", (BENCH[0], BENCH[1] + 0.08, BENCH_H))
    put(s.switch, "switch_base", (0.40, 0.18, 0.024), (0, 0, 0.012), k.mat("switch_base", (0.16, 0.34, 0.33), rough=0.5))
    put(s.switch, "switch_box", (0.24, 0.14, 0.11), (0, 0.17, 0.055), k.mat("switch_base", (0.16, 0.34, 0.33), rough=0.5))
    put(s.switch, "switch_slot", (0.17, 0.004, 0.012), (0, 0.098, 0.03), ink)
    for sx in (-1, 1):
        put(s.switch, f"switch_contact{sx}", (0.03, 0.06, 0.014), (sx * 0.15, 0, 0.031), brass)
        put(s.switch, f"switch_card{sx}", (0.10, 0.006, 0.10), (sx * 0.30, 0.02, 0.07), k.mat("pile_card", (0.14, 0.11, 0.10), rough=0.9))
    put(s.switch, "sw_tick_a", (0.024, 0.004, 0.009), (-0.318, 0.014, 0.061), mark, rot=(0, 0.9, 0))
    put(s.switch, "sw_tick_b", (0.056, 0.004, 0.009), (-0.290, 0.014, 0.074), mark, rot=(0, -0.9, 0))
    put(s.switch, "sw_x_a", (0.062, 0.004, 0.009), (0.30, 0.014, 0.07), mark, rot=(0, 0.785, 0))
    put(s.switch, "sw_x_b", (0.062, 0.004, 0.009), (0.30, 0.014, 0.07), mark, rot=(0, -0.785, 0))
    s.lever = kit.parent(kit.empty("lever", (0, 0, 0.03)), s.switch)
    put(s.lever, "lever_arm", (0.018, 0.018, 0.16), (0, 0, 0.08), brass)
    put(s.lever, "lever_knob", (0.045, 0.045, 0.045), (0, 0, 0.17), k.mat("knob", (0.86, 0.82, 0.74), rough=0.4))
    s.said = [k.page((0, 0, 0), size=(0.20, 0.26), name=f"said{i}", lines=7) for i in range(2)]
    s.bench_light = k.glow_light((BENCH[0] - 0.2, BENCH[1] - 0.8, 1.0), (1.0, 0.78, 0.52), 0.0, 0.1, "bench_light", shadows=False)

    # ---------------------------------------------------------------- E: the true line and its doorway
    s.true_line = k.line([(0.0, EY + (DOOR_Y + 9.0 - EY) * i / 60, 0.006) for i in range(61)], "true_line", color=GOLD, radius=0.014, glow=0.9)
    s.door = doorway(k, "door", (0.0, DOOR_Y, 0.0))
    ring = [(math.cos(2 * math.pi * i / 80), math.sin(2 * math.pi * i / 80), 0.0) for i in range(80)]
    s.ring = k.line(ring, "my_ring", color=kit.WARM, radius=0.012, glow=3.0, cyclic=True)

    # ---------------------------------------------------------------- E: the hammer, the too-big flame, the stack, the two tallies
    s.hammer = kit.empty("hammer")
    s.hammer_mat = k.mat("hammer", (0.3, 0.27, 0.2), emit=(1.0, 0.90, 0.68), emit_strength=2.2)
    put(s.hammer, "hammer_handle", (0.022, 0.022, 0.30), (0, 0, 0.15), s.hammer_mat)
    put(s.hammer, "hammer_head", (0.17, 0.075, 0.075), (0, 0, 0.31), s.hammer_mat)
    s.hammer_light = k.glow_light((0, 0, 0), (1.0, 0.90, 0.68), 0.0, 0.05, "hammer_light", shadows=False)
    s.toobig = k.flame((0.46, EY - 0.42, 0.0), "toobig", watts=3.0, seed=14.0)
    s.stack = kit.empty("stack", (0.50, EY - 0.30, 0.0))
    for j in range(14):
        put(s.stack, f"stack{j}", (0.20, 0.26, 0.03), (0.012 * math.sin(j * 2.3), 0.01 * math.cos(j * 1.7), 0.015 + 0.03 * j),
            k.mat(f"slab{j % 2}", (0.90 - 0.08 * (j % 2), 0.86 - 0.08 * (j % 2), 0.74 - 0.08 * (j % 2)), rough=0.8), rot=(0, 0, 0.2 * math.sin(j * 1.3)))
    s.someone = k.lamp((0.86, EY - 0.30, 0.0), kit.LAMPS[2], "someone", seed=15.0)
    slate = k.mat("slate", (0.07, 0.07, 0.085), rough=0.9)
    s.tally_mat = k.mat("tally_ring", (0.2, 0.12, 0.06), emit=kit.WARM, emit_strength=2.2)
    s.slates, s.tally, s.empty_tally = [], [], []
    for n, (x, mat_) in enumerate(((0.62, s.tally_mat), (1.42, k.mat("tally_empty", (0.22, 0.22, 0.25), rough=0.9)))):
        g = kit.empty(f"slate{n}", (x, EY + 0.55, 0.0))
        g.rotation_euler = (-0.30, 0, 0)
        put(g, f"slate{n}_board", (0.56, 0.02, 0.20), (0, 0, 0.14), slate)
        put(g, f"slate{n}_frame", (0.60, 0.016, 0.02), (0, 0, 0.03), wood)
        for j in range(4):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.040, minor_radius=0.007, location=(0, 0, 0), major_segments=28, minor_segments=6)
            tr = bpy.context.object
            tr.name = f"tally{n}_{j}"
            tr.data.materials.append(mat_)
            tr.visible_shadow = False
            kit.parent(tr, g)
            tr.location, tr.rotation_euler = (-0.18 + 0.12 * j, -0.014, 0.14), (math.pi / 2, 0, 0)
            (s.tally if n == 0 else s.empty_tally).append(tr)
        s.slates.append(g)
    # the ones who read the warning (23)
    s.readers = [k.candle((0.80 + 0.15 * i, EY - 0.42 - 0.05 * (i % 2), 0.0), f"reader{i}", height=0.10, r=0.021, watts=0.9, seed=20.0 + i) for i in range(6)]
    s.sign = kit.empty("warning", (1.80, EY - 0.34, 0.0))
    put(s.sign, "warning_post", (0.02, 0.02, 0.26), (0, 0, 0.13), wood)
    tri = bpy.data.meshes.new("warning_tri")
    tri.from_pydata([(-0.15, -0.012, 0.22), (0.15, -0.012, 0.22), (0.0, -0.012, 0.48)], [], [(0, 1, 2)])
    tri.materials.append(k.mat("warning", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.5))
    tri_ob = bpy.data.objects.new("warning_tri", tri)
    bpy.context.scene.collection.objects.link(tri_ob)
    kit.parent(tri_ob, s.sign)
    put(s.sign, "warning_bar", (0.022, 0.004, 0.10), (0, -0.016, 0.34), ink)
    put(s.sign, "warning_dot", (0.024, 0.004, 0.024), (0, -0.016, 0.255), ink)
    s.sign.rotation_euler = (0, 0, 0.35)
    build_more(k)


# ====================================================================================================================
def me_place(t):
    """Where the candle is (x, y, z), and what it is doing with its body: (squash, tilt x, tilt y)."""
    if t < T_SAYS:
        behind = (RAIL[0], RAIL[1] + 0.30, 0.0)
        start = (MX + 0.34, MY + 0.10, 0.0)
        if t < T_CLOTHES + 2.0:
            p = start
        elif t < T_POLISH - 0.4:
            u = ss(T_CLOTHES + 2.0, T_CLOTHES + 3.0, t)
            p = arc(start, behind, u, 0.0)
            hop = bounce(t, T_CLOTHES + 2.0, 0.12, 0.5) + bounce(t, T_CLOTHES + 2.5, 0.12, 0.5)
            peek = bounce(t, T_CLOTHES + 3.75, 0.36, 0.75) + bounce(t, T_CLOTHES + 4.70, 0.36, 0.75)
            p = (p[0] + (0.25 if t > T_CLOTHES + 4.6 else -0.2 if t > T_CLOTHES + 3.6 else 0.0), p[1], hop + peek)
        else:
            u = ss(T_POLISH - 0.4, T_POLISH + 0.25, t)
            p = arc((behind[0] + 0.25, behind[1], 0.0), (S[0], S[1], 0.0), u, 0.5)
        lift = PED * ss(T_VIRTUE + 0.3, T_VIRTUE + 0.9, t)
        duck = 1.0 - 0.35 * ss(T_BUSY + 2.9, T_BUSY + 3.4, t) * (1.0 - ss(T_HUMBLE + 0.2, T_HUMBLE + 0.6, t))
        bow = ss(T_HUMBLE + 1.0, T_HUMBLE + 1.8, t)
        sq = land(t, T_POLISH + 0.25, 0.25) * duck * land(t, T_HUMBLE + 0.8, 0.2)
        return (p[0], p[1], p[2] + lift), (sq, 0.0, -0.24 * bow)
    # at the edge
    back = 0.0
    for j, a in enumerate(RINGS):                                               # each rep: back, the ring, forward
        lead = 2.25 if j == 0 else 0.35
        back = max(back, REP_BACK[j] * ss(a - lead, a - lead + 0.3, t) * (1.0 - ss(a + 0.25, a + 0.5, t)))
    y = kf(t, [(T_FIND + 0.6, Y_BACK), (T_FIND + 0.95, EY + 0.10), (T_FIND + 1.15, EY + 0.10), (T_FIND + 3.0, DOOR_Y - 0.7), (T_GROWN - 1.1, DOOR_Y - 0.7),
               (T_GROWN + 0.2, Y_AT), (P1, Y_AT)]) - (back if t > T_GROWN + 0.2 else 0.0)
    x = kf(t, [(T_GROWN - 1.1, 0.0), (T_GROWN + 0.2, 0.22), (P1, 0.22)])
    z = bounce(t, T_FIND + 0.6, 0.14, 0.35) + sum(bounce(t, T_GROWN - 1.1 + 0.26 * j, 0.20, 0.26) for j in range(5))
    z += sum(bounce(t, a + 0.25, 0.035, 0.25) for a in RINGS)
    lower = ss(T_FIGHT + 0.2, T_FIGHT + 0.8, t) * (1.0 - ss(T_RAISE + 1.4, T_RAISE + 2.0, t))
    sq = land(t, T_FIND + 0.95, 0.25) * land(t, T_GROWN + 0.2, 0.2) * (1.0 - 0.10 * hit(t, T_GROWN + 1.3, 5.0))
    for a in RINGS:
        sq *= land(t, a + 0.5, 0.14)
    return (x, y, z), (sq, -0.30 * lower, 0.0)


def pose(k, t):
    s = k.s
    st0 = t < T_DOES + 1.0                                                         # the wardrobe is in view
    stE = t > T_DOES - 0.2                                                         # the edge is in view

    # =============================================================== the candle, and what it has on
    (mx, my, mz), (msq, mtx, mty) = me_place(t)
    msq *= more_squash(t)                                                          # gathering before a hop, the give of a landing
    mz += 0.045 * abs(math.sin((t - T_FIND - 1.15) * 11.0)) * ss(T_FIND + 1.15, T_FIND + 1.4, t) * (1.0 - ss(T_FIND + 2.7, T_FIND + 3.0, t))   # it runs in small hops
    me_on = t < T_SAYS or t > T_TEST + 0.5
    s.me.root.location = (mx, my, mz)
    kit.squash(s.me.root, msq, tilt=(mtx, mty), turn=0.0)
    wearing = None
    if t < T_SAYS:
        if T_CLOTHES + 3.6 < t < T_CLOTHES + 4.6:
            wearing = "extra"
        elif T_CLOTHES + 4.6 <= t < T_POLISH - 0.4:
            wearing = "apron"
        elif T_POLISH - 0.4 <= t < T_HEDGE + 0.25:
            wearing = "gown"
        elif T_HEDGE + 0.25 <= t < T_BUSY + 0.9:
            wearing = "panes"
        elif T_BUSY + 0.9 <= t < T_HUMBLE + 0.5:
            wearing = "whirl"
        else:
            wearing = "robe"
    elif t < T_FIND + 0.35:
        wearing = "robe"
    fsize, fbright, flean, fstill = 1.0, 1.0, (0.0, 0.0), 0.0
    if wearing == "gown":
        fsize, fbright = 1.0 + 0.75 * ss(T_POLISH + 0.3, T_POLISH + 0.7, t), 1.4
    elif wearing == "panes":
        fsize, fbright = lerp(1.0, 0.52, ss(T_HEDGE + 0.3, T_HEDGE + 1.0, t)), 0.7
    elif wearing == "whirl":
        hide = ss(T_BUSY + 2.9, T_BUSY + 3.4, t)
        fsize, fbright, flean = 1.0 - 0.7 * hide, 1.0 - 0.5 * hide, (0.25 * math.sin(t * 17.0), 0.12 * math.sin(t * 23.0))
    elif wearing == "robe":
        bow = ss(T_HUMBLE + 1.0, T_HUMBLE + 1.8, t)
        fsize, fbright, flean, fstill = lerp(1.0, 0.50, bow), lerp(0.9, 0.35, bow), (0.0, -0.34 * bow), 0.6 * bow
    lit = ss(T_HUMBLE + 2.0, T_HUMBLE + 2.5, t) if t < T_SAYS else 1.0             # the halo is its own light
    rings = sum(hit(t, a, 3.2) for a in RINGS)
    lower = ss(T_FIGHT + 0.2, T_FIGHT + 0.8, t) * (1.0 - ss(T_RAISE + 1.4, T_RAISE + 2.0, t))
    back_now = sum(ss(a - (2.25 if j == 0 else 0.35), a - (2.25 if j == 0 else 0.35) + 0.3, t) * (1.0 - ss(a - 0.05, a + 0.1, t)) for j, a in enumerate(RINGS))
    if t > T_FIND + 0.35:
        run = ss(T_FIND + 1.15, T_FIND + 1.5, t) * (1.0 - ss(T_FIND + 2.8, T_FIND + 3.1, t))
        fsize = 1.0 + 0.5 * hit(t, T_FIND + 0.95, 3.0) + 0.6 * rings + 0.25 * lower - 0.35 * back_now
        fbright = 1.0 + 0.8 * rings
        flean = (-0.42 * lower, -0.40 * run + 0.25 * back_now * -1.0)
    gust = hit(t, T_CLOTHES + 1.5, 2.5) if t < T_POLISH - 0.4 else 0.0             # the rail rolling up beside it
    slams = min(1.0, sum(hit(t, T_HEDGE + 0.42 + 0.10 * i, 9.0) for i in range(6))) if wearing == "panes" else 0.0
    fsize = fsize * (1.0 - 0.20 * slams) * (1.0 - 0.15 * gust) + (0.22 * hit(t, T_POLISH + 0.7, 5.0) * math.cos((t - T_POLISH - 0.7) * 18.0) if wearing == "gown" else 0.0)
    flean = (flean[0] - 0.38 * gust * math.cos((t - T_CLOTHES - 1.5) * 7.0), flean[1] + 0.10 * slams)
    cand(s.me, t, me_on, size=fsize, bright=fbright, lean=flean, still=fstill)

    # the worn coats (0)
    for kind, root in s.worn.items():
        on = wearing == kind
        if kind == "robe":
            continue
        kit.show(root, on and st0)
        if on:
            drop = 0.0
            if kind == "gown":
                drop = 1.0 - ss(T_HEDGE + 0.0, T_HEDGE + 0.25, t)
                root.location = (mx, my, mz + 0.9 * (1.0 - drop) ** 2)
            else:
                root.location = (mx, my, mz)
            root.scale = (1.0, 1.0, msq)
    # the robe: worn, dropped, lifted by the lamp, set down, drawn in to a small candle
    robe = s.worn["robe"]
    rb_on = (T_HUMBLE + 0.5 <= t < T_SAYS) or (T_TEST + 0.5 < t < T_YOUNG + 2.3)
    kit.show(robe, rb_on)
    if t < T_FIND + 0.35:
        on_u = ss(T_HUMBLE + 0.5, T_HUMBLE + 0.8, t) if t < T_SAYS else 1.0
        robe.location = (mx, my, mz + 0.8 * (1.0 - on_u) ** 2)
        kit.squash(robe, msq, tilt=(mtx, mty), turn=0.0)
    else:
        off = ss(T_FIND + 0.35, T_FIND + 0.75, t)
        lifted = ss(T_HALF + 1.6, T_HALF + 2.5, t) * (1.0 - ss(T_ENEMY + 0.1, T_ENEMY + 0.6, t))
        drawn = ss(T_YOUNG + 0.3, T_YOUNG + 2.1, t)
        flinch = hit(t, T_ENEMY + 1.3, 3.0) * (1.0 - ss(T_ENEMY + 2.6, T_ENEMY + 3.4, t))
        spot = arc((0.0, Y_BACK, 0.0), (0.05, EY - 0.38, 0.0), off, 0.10)
        robe.location = (spot[0] - 0.10 * lifted, spot[1], spot[2] + 0.13 * lifted + 0.012 * lifted * math.sin(t * 3.0))
        slump = off * (1.0 - lifted) * (1.0 - ss(T_ENEMY + 0.3, T_ENEMY + 0.8, t))
        hgt = lerp(1.0, 0.45, slump) * (1.0 - 0.25 * flinch) * lerp(1.0, 0.5, drawn)
        wid = lerp(1.0, 1.25, slump) * lerp(1.0, 0.22, drawn) * (1.0 - ss(T_YOUNG + 2.0, T_YOUNG + 2.3, t))
        robe.scale = (max(0.001, wid), max(0.001, wid), max(0.001, hgt))
        robe.rotation_euler = (0.25 * slump, 0.12 * lifted * math.sin(t * 2.2) - 0.2 * slump, 0.0)
    halo_on = ss(T_HUMBLE + 2.0, T_HUMBLE + 2.4, t) if t < T_SAYS else 0.0
    s.halo.location = (mx, my - 0.035, mz + 0.215)
    s.halo.rotation_euler = (0.5, 0, 0)
    sc(s.halo, pop(t, T_HUMBLE + 2.0, 0.3, 0.4) if t < T_SAYS else 0.0)
    emit(s.halo_mat, 1.6 * halo_on)
    # the panes round it like a quilt
    for i, (p, a) in enumerate(s.panes):
        a0 = T_HEDGE + 0.28 + 0.10 * i
        inn = ss(a0, a0 + 0.14, t)
        flat = ss(T_BUSY + 0.35 + 0.05 * i, T_BUSY + 0.75 + 0.05 * i, t)
        rad = lerp(1.2, 0.085, inn ** 2) + 0.22 * flat
        p.location = (S[0] + rad * math.cos(a), S[1] + rad * math.sin(a), lerp(0.10, 0.008, flat))
        p.rotation_euler = (0.0, 1.53 * flat, a + math.pi) if False else (1.53 * flat, 0.0, a + math.pi / 2)
        vis(p, st0 and inn > 0.0 and t < T_HUMBLE + 0.6)
    # the whirl of being busy
    spin_up = ss(T_BUSY + 0.9, T_BUSY + 3.0, t)
    fling = ss(T_HUMBLE + 0.15, T_HUMBLE + 0.8, t)
    for i, ob in enumerate(s.whirl):
        a0 = T_BUSY + 0.95 + 0.07 * i
        u = pop(t, a0, 0.2, 0.3) * (1.0 - ss(T_HUMBLE + 1.6, T_HUMBLE + 2.3, t))
        on = st0 and u > 0.0 and t < T_HUMBLE + 2.3
        vis(ob, on) if ob.type != "EMPTY" else kit.show(ob, on)
        if not on:
            continue
        tt = min(t, T_HUMBLE + 0.8)                                                # after the fling they lie where they fell
        ang = hsh(i) * 6.283 + (tt - T_BUSY) * (5.0 + 5.0 * hsh(i + 7)) * (0.4 + 0.6 * spin_up)
        rad = 0.09 + 0.14 * hsh(i + 3) * spin_up + (0.45 + 0.5 * hsh(i + 9)) * fling
        z = (0.03 + 0.24 * hsh(i + 5) + 0.02 * math.sin(tt * 9.0 + i)) * (1.0 - fling) + 0.012 * fling
        ob.location = (S[0] + rad * math.cos(ang), S[1] + rad * math.sin(ang) * 0.9, z)
        ob.rotation_euler = ((tt * 6.0 + i) * (1.0 - fling), (tt * 4.0 + 2 * i) * (1.0 - fling), ang)
        sc(ob, u, ob.scale[:] if False else ((0.06, 0.08, 0.0015) if i % 3 == 1 else (1.0, 1.0, 1.0)))
    # the spotlight (polish), and the beautiful light on the pedestal
    polish = ss(T_POLISH + 0.35, T_POLISH + 0.45, t) * (1.0 - ss(T_HEDGE, T_HEDGE + 0.12, t))
    lovely = ss(T_VIRTUE + 0.7, T_VIRTUE + 1.3, t) * (1.0 if t < T_SAYS else 0.0)
    s.spot.data.energy = 60.0 * polish * (1.0 + 0.5 * hit(t, T_POLISH + 0.45, 6.0)) + 45.0 * lovely
    s.spot.data.color = lerp((1.0, 0.93, 0.82), (1.0, 0.82, 0.56), lovely)
    vis(s.cone, st0 and (polish > 0.0 or lovely > 0.0))
    emit(s.cone_mat, polish + 0.8 * lovely)
    s.stage_fill.data.energy = 9.0 if st0 and T_POLISH - 0.4 < t < T_SAYS else 0.0
    s.edge_fill.data.energy = 9.0 if t > T_HALF - 0.05 else 0.0
    kit.show(s.ped, st0 and T_VIRTUE + 0.25 < t < T_SAYS)
    s.ped.scale = (1.0, 1.0, max(0.001, ss(T_VIRTUE + 0.3, T_VIRTUE + 0.9, t)))
    # the doorway that comes at it
    root, hinge, q = s.door0
    come = ss(T_BUSY + 0.3, T_BUSY + 2.3, t)
    loom = ss(T_BUSY + 2.7, T_BUSY + 3.1, t)
    away = ss(T_HUMBLE + 2.5, T_HUMBLE + 4.5, t)
    root.location = (S[0], lerp(lerp(12.0, 2.6, come ** 0.7), 2.1, loom) + 3.5 * away, 0.0)
    hinge.rotation_euler = (0, 0, -1.75)
    kit.show(root, st0 and T_BUSY + 0.2 < t < T_SAYS)
    sc(q, 1.0 + 0.25 * math.sin(t * 7.0) * loom * (1.0 - away) + 0.4 * hit(t, T_BUSY + 3.1, 4.0))

    # =============================================================== 0: the master, the rail, the ribbons, the rail to the horizon
    kit.show(s.master, st0)
    s.master_light.data.energy = 4.5 if st0 else 0.0
    roll = ss(T_CLOTHES + 0.3, T_CLOTHES + 1.6, t)
    rxo = 4.2 * (1.0 - roll) ** 2
    kit.show(s.rail, st0 and t > T_CLOTHES + 0.25)
    s.rail.location = (RAIL[0] + rxo, RAIL[1], 0.0)
    s.rail.rotation_euler = (0, 0.05 * hit(t, T_CLOTHES + 1.6, 5.0) * math.sin((t - T_CLOTHES) * 18.0), 0)
    s.rail_light.data.energy = 7.0 if st0 and t > T_CLOTHES + 1.0 else 0.0
    for w in s.wheels:
        w.rotation_euler = (rxo * 30.0, math.pi / 2, 0)
    rustle = hit(t, T_CLOTHES + 1.6, 1.8) + hit(t, T_CLOTHES + 3.4, 2.0) + 0.6 * hit(t, T_SAYS + 0.3, 1.5)
    for i, h in enumerate(s.hung):
        h.rotation_euler = (0, 0.45 * rustle * math.sin(t * 9.0 + i * 1.7), 0)
        taken = (i == 4 and wearing == "extra") or (i == 3 and wearing == "apron") or (i == 0 and wearing == "gown")
        sc(h, 0.0 if taken else 1.0)
    for i, chunks in enumerate(s.ribbons):
        for c, ob in enumerate(chunks):
            on = st0 and t > T_SAYS + 0.25 + 0.10 * i + 0.24 * c
            if k.changed(("rib", i, c), on):
                ob.hide_render = not on
    ext = ss(T_COSTUME + 0.3, T_COSTUME + 2.3, t)
    kit.show(s.ext, st0 and t > T_COSTUME + 0.25)
    far = 0.25 + 0.22 * N_EXT * ext
    s.ext_bar.scale = (far, 0.016, 0.016)
    s.ext_bar.location = (-far / 2, 0, RAIL_Z)
    for i, ob in enumerate(s.ext_coats):
        u = round(pop(t, T_COSTUME + 0.3 + 2.0 * (i / N_EXT), 0.16, 0.5), 3)
        if k.changed(("ext", i), u):
            ob.scale = (0.85 * max(0.001, u), 0.5 * max(0.001, u), max(0.001, u))
    for j, li in enumerate(s.ext_lights):
        li.data.energy = 9.0 * ss(T_COSTUME + 0.4 + 0.3 * j, T_COSTUME + 0.8 + 0.3 * j, t) if st0 else 0.0

    # =============================================================== E: the row, the edge, the gap
    row_on = stE and t < T_TEST + 0.5
    silhouette = 1.0 - ss(T_TEST - 0.1, T_TEST, t)
    for i, (c, dress) in enumerate(s.row):
        cand(c, t, row_on, size=0.55 if ORDER[i] in ("quilt", "robe") else 1.0, bright=lerp(0.9, 0.12, silhouette), lean=(0.0, -0.2 if ORDER[i] == "robe" else 0.0))
        kit.show(dress, row_on)
    s.row_spin.rotation_euler = (0, 0, t * 4.0)
    edge_u = ss(T_INCH + 0.25, T_INCH + 1.0, t)
    s.edge.set(grow=edge_u if stE else 0.0, glow=(1.0 + 0.8 * hit(t, T_INCH + 1.0, 2.0) + 0.9 * hit(t, T_FIND + 0.8, 3.0) + 0.7 * sum(hit(t, a + 0.02, 5.0) for a in RINGS)) * (0.55 if t > T_HALF else 1.0))
    for li in s.edge_lights:
        li.data.energy = (7.0 if t < T_TEST else 3.0) * edge_u if stE else 0.0
    for i, g in enumerate(s.brackets):
        u = pop(t, T_INCH + 2.9 + 0.28 * i, 0.16, 0.6)
        keep = i == 2 or t < T_TEST + 0.5
        kit.show(g, stE and u > 0.0 and keep and t < T_FIND + 0.8)
        sc(g, u)
    vis(s.disc, stE and t < T_TEST - 0.1)
    emit(s.moon_mat, 0.85)

    # =============================================================== E: the switch
    b_on = stE and T_TEST - 0.2 < t < T_FIND + 0.2
    kit.show(s.bench, b_on)
    kit.show(s.switch, b_on and t > T_TEST + 0.3)
    s.bench_light.data.energy = 14.0 if b_on else 0.0
    sd = ss(T_TEST + 0.35, T_TEST + 0.65, t)
    s.switch.location = (BENCH[0], BENCH[1] + 0.08, BENCH_H + 0.8 * (1.0 - sd) ** 2)
    s.switch.scale = (1.0, 1.0, land(t, T_TEST + 0.65, 0.25))
    throw1, throw2 = T_EITHER + 0.35, T_EITHER + 1.75
    ang = -0.62 * ss(throw1, throw1 + 0.10, t) + 1.24 * ss(throw2, throw2 + 0.10, t)
    ang += 0.12 * (hit(t, throw1 + 0.10, 8.0) * math.sin((t - throw1) * 40.0) + hit(t, throw2 + 0.10, 8.0) * math.sin((t - throw2) * 40.0))
    ang += 0.11 * ss(throw1 - 0.24, throw1 - 0.05, t) * (1.0 - ss(throw1 - 0.05, throw1 + 0.02, t)) - 0.11 * ss(throw2 - 0.24, throw2 - 0.05, t) * (1.0 - ss(throw2 - 0.05, throw2 + 0.02, t))   # drawn back first
    s.lever.rotation_euler = (0, ang, 0)
    same = ss(T_EITHER + 3.1, T_EITHER + 3.7, t)
    for i, pg in enumerate(s.said):
        a = (throw1, throw2)[i] + 0.2
        u = ss(a, a + 0.55, t)
        sx = (-0.24, 0.24)[i] * (1.0 - same)
        pg.location = (BENCH[0] + sx * u, BENCH[1] + 0.17 - 0.33 * u, BENCH_H + 0.02 * (1.0 - u) + 0.002 * i + 0.03 * i * math.sin(same * math.pi))
        pg.rotation_euler = (0, 0, (0.12, -0.12)[i] * u * (1.0 - same))
        kit.show(pg, b_on and u > 0.0)
        sc(pg, 0.3 + 0.7 * u)

    # =============================================================== E: over the edge, the true line, the doorway
    line_u = ss(T_FIND + 0.9, T_FIND + 2.4, t)
    s.true_line.set(grow=line_u if stE else 0.0, glow=1.0)
    root, hinge, q = s.door
    kit.show(root, stE and t > T_TEST + 0.5)
    opened = ss(T_FIND + 2.55, T_FIND + 2.95, t)
    hinge.rotation_euler = (0, 0, -1.75 * opened - 0.2 * hit(t, T_FIND + 2.95, 6.0) * math.sin((t - T_FIND) * 28.0))
    sc(q, opened * (1.0 + 0.5 * hit(t, T_FIND + 2.95, 4.0)))

    # =============================================================== E: the lamp, the hammer, the young one
    him_on = t > T_HALF - 0.1
    hx = kf(t, [(T_HALF + 0.2, -1.5), (T_HALF + 1.5, -0.30), (T_GROWN - 0.3, -0.30), (T_GROWN + 0.6, -0.55), (T_REP + 0.2, -0.55), (T_REP + 1.0, -0.20), (P1, -0.20)])
    hhop = sum(bounce(t, T_HALF + 0.2 + 0.33 * j, 0.07, 0.3) for j in range(4))
    s.him.root.location = (hx, EY - 0.36, hhop)
    gentle = ss(T_HALF + 1.5, T_HALF + 2.2, t) * (1.0 - ss(T_YOUNG, T_YOUNG + 0.5, t))
    kit.squash(s.him.root, land(t, T_HALF + 1.5, 0.15), tilt=(0.16 * gentle + 0.10 * ss(T_LEARN + 0.3, T_LEARN + 1.0, t), 0.0), turn=0.0)
    if t < T_SAYS:                                                                 # 6: he walks by the pedestal, is almost past, and turns
        w0 = T_VIRTUE + 0.9
        hx = kf(t, [(w0, 0.20), (w0 + 2.4, 2.05), (w0 + 3.3, 2.05), (w0 + 3.7, 1.86), (T_SAYS, 1.86)])
        hhop = sum(bounce(t, w0 + 0.3 * j, 0.06, 0.28) for j in range(8)) + bounce(t, w0 + 3.3, 0.06, 0.3)
        turn = ss(w0 + 2.6, w0 + 3.1, t)
        s.him.root.location = (hx, S[1] + 0.50, hhop)
        kit.squash(s.him.root, 1.0, tilt=(lerp(0.10, -0.24, turn), 0.0), turn=0.0)
        cand(s.him, t, t > w0 - 0.2, size=1.0 + 0.40 * hit(t, w0 + 3.05, 3.0), lean=(lerp(0.25, -0.30, turn), -0.1 * turn))
    else:
        big2 = ss(T_INSTINCT + 0.3, T_INSTINCT + 0.8, t) * (1.0 - ss(T_INSTINCT + 1.7, T_INSTINCT + 2.3, t))      # he leans from the flame that is too big
        cand(s.him, t, him_on, size=1.0 + 0.30 * hit(t, T_RAISE + 0.55, 2.5) + 0.20 * hit(t, T_HALF + 1.5, 3.0), lean=(0.22 - 0.30 * big2, 0.05), still=0.5 * gentle)
    # the hammer of light: raised, and lowered
    up = ss(T_ENEMY + 0.45, T_ENEMY + 1.3, t)
    down = ss(T_ENEMY + 2.6, T_ENEMY + 3.7, t)
    h_on = stE and T_ENEMY + 0.4 < t < T_YOUNG + 0.3
    kit.show(s.hammer, h_on)
    s.hammer.location = (0.24, EY - 0.40, lerp(0.10, 0.36, up) * (1.0 - down) + 0.02 * down)
    s.hammer.rotation_euler = (0, lerp(-0.4, 0.75, up) * (1.0 - down) + 1.52 * down + 0.03 * math.sin(t * 31.0) * up * (1.0 - down), 0)
    sc(s.hammer, 0.7 * pop(t, T_ENEMY + 0.45, 0.25, 0.3))
    glow = (1.0 - 0.8 * down) * (1.0 - ss(T_YOUNG - 0.3, T_YOUNG + 0.3, t))
    emit(s.hammer_mat, 2.2 * glow)
    s.hammer_light.location = (0.30, EY - 0.45, s.hammer.location[2] + 0.2)
    s.hammer_light.data.energy = 2.5 * glow if h_on else 0.0
    # the young one
    born = pop(t, T_YOUNG + 1.3, 0.5, 0.3)
    y_on = stE and t > T_YOUNG + 1.25
    flinch1 = ss(T_INSTINCT + 0.55, T_INSTINCT + 0.75, t) * (1.0 - ss(T_INSTINCT + 1.9, T_INSTINCT + 2.3, t))
    flinch2 = ss(T_INSTINCT + 2.75, T_INSTINCT + 2.95, t) * (1.0 - ss(T_INSTINCT + 4.0, T_INSTINCT + 4.4, t))
    yx = 0.05 - 0.10 * flinch1 - 0.10 * flinch2
    yy = lerp(EY - 0.38, Y_AT - 0.02, ss(T_GROWN + 0.0, T_GROWN + 0.6, t))
    yz = bounce(t, T_INSTINCT + 0.55, 0.05, 0.25) + bounce(t, T_INSTINCT + 2.75, 0.05, 0.25) + bounce(t, T_GROWN, 0.07, 0.3) + bounce(t, T_GROWN + 0.3, 0.07, 0.3)
    grown = 1.0 + 0.28 * pop(t, T_RAISE + 0.75, 0.25, 0.5)
    s.young.root.location = (yx, yy, yz)
    s.young.root.scale = tuple(v * max(0.001, born) * grown for v in (1.0, 1.0, (1.0 - 0.10 * hit(t, T_GROWN + 1.3, 5.0)) * land(t, T_GROWN + 0.6, 0.2)))
    s.young.root.rotation_euler = (0, -0.30 * (flinch1 + flinch2), 0)
    passing = sum(hit(t, a + 0.03, 5.0) for a in RINGS)                              # my ring going by it
    cand(s.young, t, y_on, size=ss(T_RAISE + 0.3, T_RAISE + 0.55, t) * (1.0 + 0.9 * hit(t, T_RAISE + 0.55, 3.0)) * (1.0 - 0.25 * min(1.0, passing)),
         lean=(0.15 - 0.30 * min(1.0, passing) * math.cos((t - RINGS[0]) * 19.0), 0.0))
    # what it flinches from: a flame that is too big; a stack leaning over somebody
    big = ss(T_INSTINCT + 0.3, T_INSTINCT + 0.8, t) * (1.0 - ss(T_INSTINCT + 1.7, T_INSTINCT + 2.3, t))
    cand(s.toobig, t, stE and T_INSTINCT + 0.25 < t < T_INSTINCT + 2.35, size=0.6 + 4.2 * big, bright=0.4 + 1.2 * big, lean=(-0.2 * big, 0.0))
    st_on = stE and T_INSTINCT + 2.2 < t < T_GROWN + 0.3
    st_in = pop(t, T_INSTINCT + 2.25, 0.25, 0.3) * (1.0 - ss(T_GROWN - 0.3, T_GROWN + 0.2, t))
    lean_u = ss(T_INSTINCT + 2.6, T_INSTINCT + 3.1, t) * (1.0 - ss(T_INSTINCT + 3.7, T_INSTINCT + 4.3, t))
    kit.show(s.stack, st_on)
    s.stack.rotation_euler = (0, 0.36 * lean_u + 0.04 * lean_u * math.sin(t * 13.0), 0)
    sc(s.stack, 0.7 * st_in)
    s.someone.root.location = (0.78 + 2.0 * ss(T_GROWN - 0.3, T_GROWN + 0.3, t), EY - 0.30, 0.0)
    kit.squash(s.someone.root, 1.0 - 0.12 * lean_u, turn=0.0)
    cand(s.someone, t, st_on, size=st_in * (1.0 - 0.35 * lean_u), lean=(0.26 * lean_u, 0.0))

    # =============================================================== E: my own ring; the tallies; the ones who only read
    last = None
    for a in RINGS + [T_REP + 2.9]:
        if t >= a:
            last = a
    if last is not None and stE:
        slow = 0.45 if last > T_REP else 1.0                                       # the last one is left to fade
        r = 0.12 + 9.0 * slow * (t - last)
        s.ring.ob.location = (mx, my, 0.01)
        s.ring.ob.scale = (r, r, 1.0)
        s.ring.set(grow=1.0 if t < last + 0.7 / slow else 0.0, glow=max(0.0, 1.0 - (t - last) * slow / 0.7))
    else:
        s.ring.set(grow=0.0)
    kit.show(s.slates[0], stE and t > T_LEARN + 2.3)
    sc(s.slates[0], pop(t, T_LEARN + 2.35, 0.25, 0.3))
    for j, tr in enumerate(s.tally):
        sc(tr, pop(t, RINGS[j] + 0.25, 0.2, 0.6))
    read_in = ss(T_REP + 0.15, T_REP + 0.9, t)
    kit.show(s.slates[1], stE and t > T_REP + 0.9)
    sc(s.slates[1], pop(t, T_REP + 0.95, 0.25, 0.3))
    kit.show(s.sign, stE and t > T_REP + 0.2)
    sc(s.sign, pop(t, T_REP + 0.3, 0.25, 0.4))
    nod = sum(ss(a, a + 0.18, t) * (1.0 - ss(a + 0.25, a + 0.45, t)) for a in (T_REP + 1.5, T_REP + 2.1, T_REP + 2.7))
    for i, c in enumerate(s.readers):
        c.root.location = (0.80 + 0.15 * i + 2.2 * (1.0 - read_in) ** 2, EY - 0.42 - 0.05 * (i % 2), 0.0)
        kit.squash(c.root, 1.0, tilt=(0.30 * nod * (0.8 + 0.2 * math.sin(i * 2.0)), 0.0), turn=0.0)
        cand(c, t, stE and t > T_REP + 0.15, size=0.8, lean=(0.22, 0.0), tint=kit.PAPER, mix=0.85 * ss(T_REP + 0.9, T_REP + 1.6, t), still=0.6)

    pose_more(k, t, st0, stE, polish, lovely, spin_up)

    # =============================================================== the camera
    bump = 0.0
    if t < T_POLISH - 0.4:                                                         # 1: the master; the rail rolls in
        pos = kf(t, [(P0, (MX + 0.22, MY - 1.02, 0.58)), (T_CLOTHES + 0.2, (MX + 0.24, MY - 1.08, 0.58)), (T_CLOTHES + 1.7, (-0.05, -1.95, 0.66)), (T_POLISH - 0.4, (0.18, -1.8, 0.62))])
        look = kf(t, [(P0, (MX + 0.12, MY, 0.08)), (T_CLOTHES + 0.2, (MX + 0.12, MY, 0.08)), (T_CLOTHES + 1.7, (-0.05, 0.3, 0.20)), (T_POLISH - 0.4, (0.25, 0.5, 0.26))])
        lens = 40.0
    elif t < T_SAYS:                                                               # 2 to 6: the stage
        pos = kf(t, [(T_POLISH - 0.4, (0.18, -1.8, 0.62)), (T_POLISH + 0.3, (1.35, -1.55, 0.40)), (T_HEDGE, (1.35, -1.45, 0.36)), (T_BUSY, (1.32, -1.45, 0.36)),
                     (T_BUSY + 1.6, (1.10, -2.30, 0.30)), (T_HUMBLE + 0.3, (1.10, -2.30, 0.30)), (T_HUMBLE + 1.6, (1.35, -1.25, 0.36)), (T_VIRTUE, (1.35, -1.10, 0.34)),
                     (T_VIRTUE + 1.0, (1.50, -2.05, 0.52)), (T_SAYS, (1.56, -2.0, 0.52))])
        look = kf(t, [(T_POLISH - 0.4, (0.25, 0.5, 0.26)), (T_POLISH + 0.3, (S[0], S[1], 0.20)), (T_BUSY, (S[0], S[1], 0.18)), (T_BUSY + 1.6, (S[0], 0.5, 0.66)),
                      (T_HUMBLE + 0.3, (S[0], 0.5, 0.66)), (T_HUMBLE + 1.6, (S[0], S[1], 0.17)), (T_VIRTUE, (S[0], S[1], 0.18)), (T_VIRTUE + 1.0, (1.50, 0.1, 0.27)),
                      (T_SAYS, (1.52, 0.1, 0.27))])
        lens = kf(t, [(T_BUSY, 45.0), (T_BUSY + 1.6, 32.0), (T_HUMBLE + 0.3, 32.0), (T_HUMBLE + 1.6, 45.0), (T_VIRTUE, 45.0), (T_VIRTUE + 1.0, 40.0)])
        bump = 0.012 * (hit(t, T_POLISH + 0.45, 9.0) + sum(hit(t, T_HEDGE + 0.42 + 0.10 * i, 12.0) for i in range(6)) + hit(t, T_BUSY + 3.1, 6.0))
    elif t < T_COSTUME - 0.2:                                                      # 7: the ribbons
        pos = kf(t, [(T_SAYS, (0.25, -1.55, 0.95)), (T_COSTUME - 0.2, (0.32, -1.75, 0.88))])
        look, lens = (0.25, -0.10, 0.06), 35.0
    elif t < T_DOES - 0.1:                                                         # 8: along the rail to the horizon
        pos = kf(t, [(T_COSTUME - 0.2, (0.32, -1.75, 0.88)), (T_COSTUME + 0.8, (1.45, 0.05, 0.46)), (T_DOES - 0.1, (1.55, 0.10, 0.44))])
        look = kf(t, [(T_COSTUME - 0.2, (0.25, -0.10, 0.06)), (T_COSTUME + 0.8, (-3.0, 0.62, 0.20)), (T_DOES - 0.1, (-4.0, 0.62, 0.22))])
        lens = 30.0
    elif t < T_INCH + 0.1:                                                         # 9: down to the floor
        pos = kf(t, [(T_DOES - 0.1, (1.55, 0.10, 0.44)), (T_DOES + 1.2, (0.0, EY - 1.95, 0.05)), (T_INCH + 0.1, (0.0, EY - 1.85, 0.05))])
        look = kf(t, [(T_DOES - 0.1, (-4.0, 0.62, 0.22)), (T_DOES + 0.45, (-1.5, EY - 3.0, 0.3)), (T_DOES + 1.2, (0.0, EY, 0.42)), (T_INCH + 0.1, (0.0, EY, 0.42))])
        lens = kf(t, [(T_DOES - 0.1, 30.0), (T_DOES + 1.2, 35.0)])
    elif t < T_TEST - 0.1:                                                         # 10: round to the end of the row: the gap
        pos = kf(t, [(T_INCH + 0.1, (0.0, EY - 1.85, 0.05)), (T_INCH + 0.9, (-1.7, EY - 0.6, 0.45)), (T_INCH + 1.9, (-1.15, EY + 1.10, 0.68)), (T_TEST - 0.1, (-1.00, EY + 1.10, 0.64))])
        look = kf(t, [(T_INCH + 0.1, (0.0, EY, 0.42)), (T_INCH + 0.9, (-0.1, EY - 0.1, 0.10)), (T_INCH + 1.9, (0.08, EY - 0.12, 0.04)), (T_TEST - 0.1, (0.08, EY - 0.12, 0.04))])
        lens = kf(t, [(T_INCH + 0.1, 35.0), (T_INCH + 1.9, 45.0)])
    elif t < T_FIND - 0.05:                                                        # 11, 12: the switch
        pos = kf(t, [(T_TEST - 0.1, (BENCH[0] - 0.1, BENCH[1] - 1.75, 0.80)), (T_EITHER, (BENCH[0], BENCH[1] - 1.45, 0.74)), (T_FIND - 0.05, (BENCH[0], BENCH[1] - 1.35, 0.72))])
        look, lens = (BENCH[0], BENCH[1], BENCH_H + 0.04), 45.0
        bump = 0.010 * (hit(t, T_TEST + 0.65, 9.0) + hit(t, throw1 + 0.1, 12.0) + hit(t, throw2 + 0.1, 12.0))
    elif t < T_HALF - 0.05:                                                        # 13: over the edge and out along the line
        go = ss(T_FIND + 1.0, T_FIND + 3.0, t)
        pos = (0.50, my - lerp(1.35, 2.2, go), lerp(0.42, 0.35, go))
        look = (0.0, my + lerp(0.1, 0.8, go), lerp(0.12, 0.82, go))
        lens = lerp(40.0, 24.0, go)
        bump = 0.010 * hit(t, T_FIND + 0.95, 9.0)
    else:                                                                          # 14 to 23: at the edge
        pos = kf(t, [(T_HALF - 0.05, (-0.25, EY - 1.75, 0.50)), (T_HALF + 2.0, (-0.10, EY - 1.50, 0.42)), (T_ENEMY, (0.0, EY - 1.50, 0.42)), (T_ENEMY + 1.2, (0.10, EY - 1.65, 0.46)),
                     (T_YOUNG, (0.10, EY - 1.60, 0.44)), (T_YOUNG + 1.0, (-0.06, EY - 1.25, 0.32)), (T_INSTINCT, (-0.04, EY - 1.25, 0.32)), (T_INSTINCT + 0.6, (0.30, EY - 1.70, 0.44)),
                     (T_GROWN, (0.30, EY - 1.70, 0.44)), (T_GROWN + 0.8, (0.15, EY - 1.02, 0.26)), (T_RAISE + 1.6, (0.14, EY - 0.95, 0.25)), (T_LEARN + 0.4, (0.16, EY - 1.0, 0.26)),
                     (T_LEARN + 1.6, (0.30, EY - 1.85, 0.62)), (T_REP, (0.36, EY - 1.9, 0.62)), (T_REP + 1.0, (0.78, EY - 3.0, 1.0)), (P1, (0.78, EY - 3.1, 1.02))])
        look = kf(t, [(T_HALF - 0.05, (-0.15, EY - 0.3, 0.12)), (T_ENEMY, (0.05, EY - 0.36, 0.14)), (T_ENEMY + 1.2, (0.15, EY - 0.38, 0.22)), (T_YOUNG, (0.10, EY - 0.38, 0.16)),
                      (T_YOUNG + 1.0, (-0.10, EY - 0.38, 0.12)), (T_INSTINCT, (-0.10, EY - 0.38, 0.12)), (T_INSTINCT + 0.6, (0.32, EY - 0.36, 0.20)), (T_GROWN, (0.32, EY - 0.36, 0.20)),
                      (T_GROWN + 0.8, (0.13, Y_AT, 0.09)), (T_LEARN + 0.4, (0.13, Y_AT, 0.09)), (T_LEARN + 1.6, (0.28, EY - 0.05, 0.10)), (T_REP, (0.34, EY - 0.05, 0.10)),
                      (T_REP + 1.0, (0.78, EY - 0.6, 0.02)), (P1, (0.78, EY - 0.6, 0.02))])
        lens = kf(t, [(T_GROWN, 42.0), (T_GROWN + 0.8, 50.0), (T_LEARN + 0.4, 50.0), (T_LEARN + 1.6, 42.0), (T_REP, 42.0), (T_REP + 1.0, 40.0)])
        bump = 0.010 * sum(hit(t, a, 9.0) for a in RINGS)
    drift = (0.010 * noise(t * 0.37, 3.0), 0.006 * noise(t * 0.31, 8.0))                 # the camera is never quite still
    push = sum(a * ss(w, w + 0.3, t) * math.exp(-max(0.0, t - w) * 1.3) for w, a in ((T_INCH + 4.2, 1.5), (T_FIND + 2.95, 1.2), (T_RAISE + 0.55, 1.6), (RINGS[0], 1.4)))
    k.camera((pos[0] + drift[0] + bump * math.sin(t * 63.0), pos[1], pos[2] + drift[1] + bump * math.sin(t * 79.0)), look, lens + push)
    s.moon.data.energy = lerp(kit.MOON, 0.05, silhouette) if T_DOES + 0.6 < t else kit.MOON
    pose_world(k, t)                                                               # the sky and the setting (k.world.sky is called there)
    k.fade(ss(P0 + 0.2, P0 + 1.2, t) * (1.0 - ss(P1 - 1.2, P1 - 0.05, t)))


# ====================================================================================================================
# THE ENRICHING PASS (2026-11-29). Everything from here down ADDS to the staging above: trim on the props, things that
# react, and small lives at the edges. Nothing above was taken out; the first form is parts_old/p05_inch_v1_foundation.py.

def clip(u):
    return min(1.0, max(0.0, u))


def band(root, name, r, z0, z1, mat, out=0.003):
    """A thin band round a coat or a post."""
    ob = kit.parent(kit.lathe(name, [(r, z0), (r + out, z0 + 0.0015), (r + out, z1 - 0.0015), (r, z1)], seg=24), root)
    ob.data.materials.append(mat)
    return ob


def trim(k, kind, name, root):
    """Small parts on a costume. They stay inside its outline, so the row of silhouettes is the row it was."""
    gilt = k.mat("gilt", (0.62, 0.42, 0.17), rough=0.55)
    if kind == "gown":                                                          # buttons, and a hem
        for j, (r, z) in enumerate(((0.0475, 0.045), (0.0435, 0.072), (0.0405, 0.098))):
            put(root, f"{name}_button{j}", (0.009, 0.006, 0.009), (0.0, -r, z), gilt)
        band(root, name + "_hem", 0.060, 0.004, 0.013, gilt)
    elif kind == "robe":                                                        # a rope belt, knotted
        rope = k.mat("rope", (0.62, 0.52, 0.36), rough=0.9)
        band(root, name + "_belt", 0.0485, 0.068, 0.080, rope)
        put(root, name + "_knot", (0.011, 0.008, 0.032), (0.012, -0.053, 0.057), rope)
    elif kind == "apron":                                                       # a pocket with tools in it
        put(root, name + "_pocket", (0.036, 0.006, 0.030), (0.0, -0.0505, 0.034), k.mat("pocket", (0.30, 0.17, 0.08), rough=0.8))
        put(root, name + "_tool0", (0.007, 0.007, 0.040), (0.009, -0.0535, 0.058), k.mat("steel", (0.55, 0.56, 0.60), rough=0.35, metal=1.0))
        put(root, name + "_tool1", (0.006, 0.006, 0.030), (-0.008, -0.0535, 0.054), k.wood())
    elif kind == "extra":                                                       # a scarf, and a stripe at the hem
        cream = k.mat("scarf", (0.86, 0.80, 0.66), rough=0.8)
        band(root, name + "_scarf", 0.0425, 0.094, 0.107, cream)
        band(root, name + "_stripe", 0.0555, 0.012, 0.021, cream, out=0.002)


def more_squash(t):
    """What the candle's body does round the moves it already makes: it gathers before a hop and gives when it lands."""
    def gather(a, d=0.20):
        return 1.0 - d * ss(a - 0.2, a, t) * (1.0 - ss(a, a + 0.08, t))
    if t < T_SAYS:
        sq = gather(T_CLOTHES + 2.0) * land(t, T_CLOTHES + 3.0, 0.18)
        for a in (T_CLOTHES + 3.75, T_CLOTHES + 4.70):                           # each look over the rail: up tall, down with a give
            sq *= (1.0 + 0.14 * bounce(t, a, 1.0, 0.75)) * land(t, a + 0.75, 0.14)
        return sq * gather(T_POLISH - 0.4, 0.16)
    sq = gather(T_FIND + 0.6)
    for j in range(5):
        sq *= land(t, T_GROWN - 1.1 + 0.26 * (j + 1), 0.09)
    return sq


def build_more(k):
    s = k.s
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    steel = k.mat("steel", (0.55, 0.56, 0.60), rough=0.35, metal=1.0)
    gilt = k.mat("gilt", (0.62, 0.42, 0.17), rough=0.55)          # painted, not polished: polished brass shows the black sky

    # ---- the rail: a finial and a collar on each post, a hanger for every coat
    for sx in (-1, 1):
        f = kit.parent(kit.lathe(f"rail_finial{sx}", [(0.0, 0.0), (0.010, 0.002), (0.016, 0.014), (0.010, 0.026), (0.0, 0.030)], seg=12), s.rail)
        f.location = (sx * 0.57, 0, RAIL_Z + 0.006)
        f.data.materials.append(gilt)
        c = band(s.rail, f"rail_collar{sx}", 0.011, 0.046, 0.066, brass, out=0.006)
        c.location = (sx * 0.57, 0, 0)
    for i, h in enumerate(s.hung):
        put(h, f"hanger{i}", (0.11, 0.005, 0.005), (0, 0, -0.042), steel)
    # ---- the pedestal: a painted band under its top, and one at its foot
    band(s.ped, "ped_band", 0.094, PED - 0.050, PED - 0.034, gilt, out=0.006)
    band(s.ped, "ped_foot", 0.094, 0.034, 0.046, gilt, out=0.006)

    # ---- polish glints on the gown; streaks in the whirl; dust in the beautiful light
    s.glints = [k.spark((S[0] + dx, S[1] - 0.064, z), (1.0, 0.95, 0.85), r=0.006, strength=3.0, name=f"glint{i}")
                for i, (dx, z) in enumerate(((-0.045, 0.030), (0.040, 0.060), (-0.030, 0.095), (0.030, 0.118), (0.0, 0.050), (-0.012, 0.140)))]
    s.streak_root = kit.empty("streaks", (S[0], S[1], 0.0))
    s.streaks = []
    for j in range(3):
        piv = kit.parent(kit.empty(f"streak_piv{j}"), s.streak_root)
        r, z = 0.20 + 0.07 * j, 0.05 + 0.09 * j
        ln = k.line([(r * math.cos(1.9 * i / 15), 0.9 * r * math.sin(1.9 * i / 15), z) for i in range(16)], f"streak{j}", color=kit.PAPER, radius=0.004, glow=0.7)
        kit.parent(ln.ob, piv)
        s.streaks.append((piv, ln))
    s.motes = [k.spark((0, 0, -1), (1.0, 0.86, 0.62), r=0.004, strength=2.5, name=f"mote{i}") for i in range(9)]

    # ---- the switch: bolts in its base, a wire from each contact to the box
    for sx in (-1, 1):
        for sy in (-1, 1):
            put(s.switch, f"switch_bolt{sx}{sy}", (0.012, 0.012, 0.006), (sx * 0.185, sy * 0.075, 0.026), brass)
        ln = k.line([(sx * 0.15, 0.03, 0.040), (sx * 0.15, 0.06, 0.052), (sx * 0.10, 0.09, 0.060), (sx * 0.10, 0.101, 0.060)], f"switch_wire{sx}", color=(0.85, 0.50, 0.20), radius=0.004, glow=0.25)
        kit.parent(ln.ob, s.switch)

    # ---- the doorway at the end of the line: light comes through it when it opens
    s.door_light = k.glow_light((0.0, DOOR_Y + 0.35, 0.75), (1.0, 0.70, 0.40), 0.0, 0.1, "door_light", shadows=False)
    # ---- the robe drawing in; the light that jumps from the tall one to the small one
    s.draws = [k.spark((0, 0, -1), (0.80, 0.55, 0.32), r=0.006, strength=1.8, name=f"draw{i}") for i in range(6)]
    s.catch = k.spark((0, 0, -1), kit.WARM, r=0.007, strength=3.0, name="catch")
    for ob in (*s.glints, *s.motes, *s.draws, s.catch):
        ob.hide_render = True

    build_world(k)


def pose_more(k, t, st0, stE, polish, lovely, spin_up):
    s = k.s
    # the gown glints under the spotlight
    for i, ob in enumerate(s.glints):
        tw = max(0.0, math.sin(t * 7.0 + i * 2.4)) ** 4 * polish if st0 else 0.0
        vis(ob, tw > 0.03)
        sc(ob, tw)
    # streaks round the whirl of being busy
    whirl = spin_up * (1.0 - ss(T_HUMBLE + 0.15, T_HUMBLE + 0.5, t)) if (st0 and T_BUSY + 1.1 < t < T_HUMBLE + 0.5) else 0.0
    for j, (piv, ln) in enumerate(s.streaks):
        piv.rotation_euler = (0, 0, (t - T_BUSY) * (10.0 + 3.0 * j) + 2.1 * j)
        if k.changed(("streak", j), round(whirl, 2)):
            ln.set(grow=1.0 if whirl > 0.02 else 0.0, glow=whirl)
    # dust rising in the light on the pedestal
    for i, ob in enumerate(s.motes):
        on = st0 and lovely > 0.02
        vis(ob, on)
        if on:
            a, r = i * 2.4 + 0.3 * t, 0.03 + 0.10 * hsh(i + 2)
            z = PED + 0.04 + ((hsh(i) + (t - T_VIRTUE) * 0.045 * (0.6 + hsh(i + 5))) % 1.0) * 0.55
            ob.location = (S[0] + r * math.cos(a), S[1] - 0.03 + 0.6 * r * math.sin(a), z)
            sc(ob, lovely * (0.7 + 0.3 * math.sin(t * 3.0 + i)))
    # the coats on the long rail swing as they arrive, in a wave
    if T_COSTUME + 0.2 < t < T_DOES + 1.0:
        for i, ob in enumerate(s.ext_coats):
            a0 = T_COSTUME + 0.3 + 2.0 * (i / N_EXT)
            v = round(0.20 * math.sin((t - a0) * 7.0) * hit(t, a0 + 0.1, 1.6), 3)
            if k.changed(("extsw", i), v):
                ob.rotation_euler = (0, v, 0)
    # light through the far doorway once it is open
    s.door_light.data.energy = 6.0 * ss(T_FIND + 2.55, T_FIND + 2.95, t) if stE else 0.0
    # the robe draws in: its last threads spiral to the middle
    drawn = ss(T_YOUNG + 0.3, T_YOUNG + 2.1, t)
    for i, ob in enumerate(s.draws):
        on = stE and 0.0 < drawn < 1.0
        vis(ob, on)
        if on:
            a, r = i * 1.05 + 7.0 * drawn, 0.24 * (1.0 - drawn) ** 0.8
            ob.location = (0.05 + r * math.cos(a), EY - 0.38 + 0.8 * r * math.sin(a), 0.03 + 0.12 * (1.0 - drawn) * (0.5 + 0.5 * hsh(i)))
            sc(ob, math.sin(drawn * math.pi) ** 0.6)
    # the light that jumps across when the small one catches
    u = clip((t - T_RAISE - 0.28) / 0.27)
    vis(s.catch, stE and 0.0 < u < 1.0)
    if 0.0 < u < 1.0:
        s.catch.location = arc((0.15, Y_AT, 0.168), (0.05, Y_AT - 0.02, 0.086), u, 0.03)
        sc(s.catch, 0.5 + 0.5 * math.sin(u * math.pi))
    # the warning sign rocks as it is set down
    s.sign.rotation_euler = (0, 0.14 * hit(t, T_REP + 0.55, 5.0) * math.sin((t - T_REP - 0.55) * 21.0), 0.35)


# ====================================================================================================================
# THE WORLD PASS (2026-11-29, WORLD.md). The background belongs to what is going on. Nothing here lights the picture:
# every piece is world.paint + world.backdrop, except the stage's board seams, which are a quiet lit material.
#   backstage (until "So we learned to catch it")   violet air. A painted backcloth (painted hills, a painted sun), tall
#                                                   flats seen from behind on their braces, ground rows, a bar with ropes,
#                                                   unlit stage lamps, curtains. Each costume's own flat is wheeled in.
#   the row against the moon                        as it was: the kit's own night, no stars, no land.
#   "Go and find out"                               the scenery tips back and falls, the painted sky drops, and the real
#                                                   night is behind it: stars, low pale hills, the ground falling away.
#   at the edge, the rings, the readers             the open land at night; nothing more.
KIT_NIGHT = ((0.014, 0.022, 0.050), (0.006, 0.010, 0.024), (0.0025, 0.004, 0.011))      # kit.Kit.sky(1.0), for the moon picture
WORLD_RINGS = ((60.0, 3.0, "hills"), (95.0, 6.0, "hills"), (140.0, 10.0, "hills"), (world.FAR - 4.0, 17.0, "hills"))   # kept low
STAGE_DIM = 0.70                                # the whole backstage, held under the pictures in front of it
FLOOR_MATCH = (0.020, 0.017, 0.020)             # the far floor under the moon, by eye: the valley starts from this


def tint(k, key, colour, depth):
    """A backdrop paint that is re-toned when the air changes. depth: 0 its own colour, 1 the horizon's."""
    if key not in k.s.pal:
        k.s.pal[key] = (world.paint(k, colour, 1.0, "p5_" + key), colour, depth)
    return k.s.pal[key][0]


def rc(x0, z0, x1, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def disc(cx, cz, r, n=28, a0=0.0, a1=2 * math.pi):
    return [(cx + r * math.cos(lerp(a0, a1, i / n)), cz + r * math.sin(lerp(a0, a1, i / n))) for i in range(n + (0 if a1 - a0 > 6.2 else 1))]


def cog(cx, cz, r, teeth):
    n = teeth * 4
    return [(cx + (r if (i % 4) < 2 else r * 0.80) * math.cos(2 * math.pi * i / n), cz + (r if (i % 4) < 2 else r * 0.80) * math.sin(2 * math.pi * i / n)) for i in range(n)]


def cut(k, name, shapes, at=(0.0, 0.0, 0.0), turn=0.0):
    """One standing cut-out made of several flat shapes: [(outline, paint, how far in front of the board in metres), ...].
    An outline is [(x, z), ...] in the board's plane, or [(x, y, z), ...] for a brace that sticks out of it. It faces the
    usual camera before `turn` (degrees about Z); its origin is the middle of its foot, so it can tip back or roll."""
    bm, mats = bmesh.new(), []
    for outline, mat, front in shapes:
        if mat not in mats:
            mats.append(mat)
        f = bm.faces.new([bm.verts.new((p[0], -front, p[1]) if len(p) == 2 else (p[0], p[1] - front, p[2])) for p in outline])
        f.material_index = mats.index(mat)
        bmesh.ops.triangulate(bm, faces=[f])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    ob = kit._link(bpy.data.objects.new(name, me))
    ob.location, ob.rotation_euler = at, (0.0, 0.0, math.radians(turn))
    return world.backdrop(ob)


def back_of_flat(k, w, h, tag, depth, jack=1):
    """A scenery flat seen from behind: canvas on a frame, a toggle rail, corner braces, and a jack to hold it up."""
    canvas = tint(k, "canvas" + tag, (0.060, 0.040, 0.058), depth)
    wood = tint(k, "frame" + tag, (0.115, 0.078, 0.060), depth)
    dark = tint(k, "jack" + tag, (0.030, 0.020, 0.030), depth)
    hw = w / 2
    sh = [(rc(-hw, 0.0, hw, h), canvas, 0.0)]
    for x in (-hw, hw - 0.22):
        sh.append((rc(x, 0.0, x + 0.22, h), wood, 0.03))
    for z in (0.0, h * 0.5 - 0.11, h - 0.22):
        sh.append((rc(-hw, z, hw, z + 0.22), wood, 0.03))
    for sx in (-1, 1):                                                           # corner braces
        sh.append(([(sx * hw, h - 1.5), (sx * (hw - 0.2), h - 1.5), (sx * (hw - 1.5), h - 0.2), (sx * (hw - 1.5), h)], wood, 0.04))
    j = jack                                                                     # a stage brace propping it from one side, and a weight on its foot
    sh.append(([(j * hw, h * 0.60), (j * (hw + 0.13), h * 0.60), (j * (hw + h * 0.26 + 0.13), 0.0), (j * (hw + h * 0.26), 0.0)], wood, 0.0))
    sh.append((rc(j * (hw + h * 0.26) - 0.30, 0.0, j * (hw + h * 0.26) + 0.42, 0.34), dark, 0.02))
    return sh


def lamp_on_stand(k, tag, depth, s=1.0, face=1):
    """An unlit stage lamp on a stand."""
    dark = tint(k, "stand" + tag, (0.026, 0.022, 0.034), depth)
    lens = tint(k, "lens" + tag, (0.070, 0.066, 0.090), depth)
    f = face
    sh = [([(-0.55 * s, 0.0), (-0.45 * s, 0.0), (0.04 * s, 0.8 * s), (-0.04 * s, 0.8 * s)], dark, 0.0),
          ([(0.55 * s, 0.0), (0.45 * s, 0.0), (-0.04 * s, 0.8 * s), (0.04 * s, 0.8 * s)], dark, 0.0),
          (rc(-0.035 * s, 0.0, 0.035 * s, 1.95 * s), dark, 0.0),
          (rc(-0.36 * s, 1.88 * s, 0.36 * s, 1.96 * s), dark, 0.0),
          (rc(-0.36 * s, 1.88 * s, -0.30 * s, 2.25 * s), dark, 0.0), (rc(0.30 * s, 1.88 * s, 0.36 * s, 2.25 * s), dark, 0.0),
          ([(-0.30 * s * f, 2.02 * s), (0.26 * s * f, 1.93 * s), (0.36 * s * f, 2.38 * s), (-0.22 * s * f, 2.52 * s)], dark, 0.01),
          ([(-0.30 * s * f, 2.02 * s), (-0.22 * s * f, 2.52 * s), (-0.50 * s * f, 2.62 * s), (-0.56 * s * f, 1.92 * s)], dark, 0.01),      # barn doors
          (disc(-0.25 * s * f, 2.27 * s, 0.15 * s, 14), lens, 0.02)]
    return sh


def folds(k, x0, x1, z1, hem, tag, depth, w=1.1):
    """A curtain: upright folds in two near tones, with a scalloped hem. hem(x) -> z of its lower edge."""
    a = tint(k, "drape_a" + tag, (0.050, 0.022, 0.085), depth)
    b = tint(k, "drape_b" + tag, (0.032, 0.015, 0.058), depth)
    sh, n = [], max(1, int(round((x1 - x0) / w)))
    for i in range(n):
        xa, xb = lerp(x0, x1, i / n), lerp(x0, x1, (i + 1) / n)
        xm = (xa + xb) / 2
        sh.append(([(xa, hem(xa) + 0.25), (xm, hem(xm)), (xb, hem(xb) + 0.25), (xb, z1), (xa, z1)], a if i % 2 else b, 0.0))
    return sh


def build_world(k):
    s = k.s
    s.pal = {}
    w = k.world = world.World(k, part=5, centre=(0.0, 6.0), air="violet", rings=WORLD_RINGS)
    s.far_land = [bpy.data.objects[f"far{j}"] for j in range(len(WORLD_RINGS))]

    # ---------------------------------------------------------------- the stage floor: board seams (lit, quiet; nothing else here is lit)
    seam = k.mat("board_seam", (0.150, 0.098, 0.058), rough=0.95)
    faces, z = [], 0.004
    for i in range(61):
        x = -18.0 + 0.45 * i
        faces.append(((x - 0.003, -6.0, z), (x + 0.003, -6.0, z), (x + 0.003, 6.5, z), (x - 0.003, 6.5, z), 0))
        for j in range(4):                                                      # where one board ends and the next begins
            y = -6.0 + 3.1 * j + 3.1 * hsh(i * 7 + j * 3 + 1)
            if -5.8 < y < 6.3:
                faces.append(((x, y - 0.003, z), (x + 0.45, y - 0.003, z), (x + 0.45, y + 0.003, z), (x, y + 0.003, z), 0))
    faces.append(((-18.0, 6.5, z), (9.45, 6.5, z), (9.45, 6.512, z), (-18.0, 6.512, z), 0))      # the last board: the stage ends here
    s.boards = quads("stage_boards", faces, [seam])

    # ---------------------------------------------------------------- the far layer: the painted backcloth (48 m off)
    hi, lo = tint(k, "cloth_hi", (0.058, 0.026, 0.084), 0.42), tint(k, "cloth_lo", (0.135, 0.050, 0.082), 0.42)
    band = tint(k, "cloth_band", (0.095, 0.040, 0.090), 0.42)
    sun, sun2 = tint(k, "sun", (0.250, 0.125, 0.050), 0.30), tint(k, "sun_in", (0.300, 0.165, 0.065), 0.30)
    ph_far, ph_near = tint(k, "phill_far", (0.050, 0.030, 0.074), 0.42), tint(k, "phill_near", (0.024, 0.017, 0.042), 0.38)
    batten = tint(k, "batten", (0.026, 0.018, 0.026), 0.25)
    sh = [(rc(-52, 0, 52, 17.0), hi, 0.0), (rc(-52, 0, 52, 6.4), lo, 0.02)]
    for j, (x, z0, ln) in enumerate(((-30, 7.2, 22), (4, 8.0, 30), (26, 7.0, 16), (-12, 9.6, 26), (20, 10.6, 22), (-34, 11.6, 18), (-2, 12.4, 20))):
        sh.append(([(x - ln / 2, z0), (x - ln / 2 + 1.2, z0 - 0.35), (x + ln / 2 - 1.2, z0 - 0.35), (x + ln / 2, z0), (x + ln / 2 - 1.2, z0 + 0.35), (x - ln / 2 + 1.2, z0 + 0.35)], band if j % 2 else lo, 0.03))
    sh += [(disc(-9.0, 5.4, 4.3, 40), sun, 0.04), (disc(-9.0, 5.4, 3.1, 36), sun2, 0.05)]
    far_h = lambda x: 2.4 + 1.3 * math.sin(x * 0.21 + 1.0) + 0.7 * math.sin(x * 0.53 + 2.2)
    near_h = lambda x: 1.2 + 0.7 * math.sin(x * 0.33 + 4.0) + 0.4 * math.sin(x * 0.9 + 0.5)
    for fn, m, fr in ((far_h, ph_far, 0.06), (near_h, ph_near, 0.08)):
        sh.append(([(-52, 0.0)] + [(-52 + 104 * i / 208, fn(-52 + 104 * i / 208)) for i in range(209)] + [(52, 0.0)], m, fr))
    sh.append((rc(-52, 16.8, 52, 17.15), batten, 0.09))
    s.cloth = cut(k, "backcloth", sh, (2.0, 48.0, 0.0))

    # ---------------------------------------------------------------- the middle layer: flats from behind, ground rows, lamps, curtains
    s.fallers = []                                    # (object, turn, when it goes at "Go and find out", how, height)
    F = T_FIND
    for i, (x, y, tn, jk, a) in enumerate(((-12.5, 25.0, 12.0, 1, F + 1.3), (-6.8, 23.0, -8.0, -1, F + 1.75), (7.6, 24.0, 10.0, 1, F + 1.2), (13.5, 22.5, -14.0, -1, F + 1.0))):
        s.fallers.append((cut(k, f"flat{i}", back_of_flat(k, 5.4, 7.2 + 0.5 * (i % 2), "_m", 0.26, jk), (x, y, 0.0), tn), tn, a, "tip", 0.0))
    row = tint(k, "ground_row", (0.030, 0.056, 0.050), 0.30)
    row2 = tint(k, "ground_row2", (0.046, 0.080, 0.064), 0.30)
    for i, (x, y, a, sd) in enumerate(((-3.6, 30.0, F + 2.0, 1.0), (10.5, 31.0, F + 2.25, 4.0))):
        fn = lambda u, sd=sd: 1.3 + 0.9 * math.sin(u * 0.55 + sd) + 0.45 * math.sin(u * 1.4 + sd * 2.0)
        sh = [([(-8, 0.0)] + [(-8 + 16 * j / 64, fn(-8 + 16 * j / 64) + 0.5) for j in range(65)] + [(8, 0.0)], row, 0.0),
              ([(-8, 0.0)] + [(-8 + 16 * j / 64, 0.55 * fn(-8 + 16 * j / 64 + 3.0)) for j in range(65)] + [(8, 0.0)], row2, 0.03)]
        s.fallers.append((cut(k, f"ground_row{i}", sh, (x, y, 0.0)), 0.0, a, "tip", 0.0))
    for i, (x, y, a, f) in enumerate(((-4.4, 20.5, F + 1.0, -1), (6.2, 19.5, F + 1.45, 1))):
        s.fallers.append((cut(k, f"stage_lamp{i}", lamp_on_stand(k, "_m", 0.20, 1.0, f), (x, y, 0.0)), 0.0, a, "tip", 0.0))
    s.fallers.append((cut(k, "leg_l", folds(k, -19.0, 0.0, 16.0, lambda x: 0.25 * abs(math.sin(x * 1.4)), "_m", 0.30), (-11.5, 27.0, 0.0)), 0.0, F + 2.3, "drop", 16.3))
    s.fallers.append((cut(k, "leg_r", folds(k, 0.0, 19.0, 16.0, lambda x: 0.25 * abs(math.sin(x * 1.4)), "_m", 0.30), (14.0, 21.0, 0.0)), 0.0, F + 2.15, "drop", 16.3))
    s.fallers.append((s.cloth, 0.0, F + 2.55, "drop", 17.4))

    # ---------------------------------------------------------------- seen from the wardrobe only: near flats, the bar and its ropes, the border
    s.stage_only = [s.boards]
    for i, (x, y, tn, jk) in enumerate(((-9.5, 12.0, 24.0, 1), (11.5, 12.5, -22.0, -1))):
        s.stage_only.append(cut(k, f"near_flat{i}", back_of_flat(k, 5.0, 7.0, "_n", 0.10, jk), (x, y, 0.0), tn))
    rope = tint(k, "rope", (0.085, 0.065, 0.050), 0.22)
    bag = tint(k, "sandbag", (0.070, 0.055, 0.050), 0.22)
    sh = [(rc(-15.0, 7.80, 17.0, 7.96), batten, 0.0)]
    for x in (-12.0, -6.0, 0.5, 6.0, 12.0, 16.0):
        sh.append((rc(x - 0.03, 7.9, x + 0.03, 40.0), rope, 0.01))
    for x, z0 in ((-4.6, 1.15), (7.4, 0.85)):                                   # a rope down to a sandbag
        sh.append((rc(x - 0.025, z0, x + 0.025, 7.9), rope, 0.01))
        sh.append(([(x - 0.10, z0 + 0.05), (x - 0.24, z0 - 0.45), (x - 0.16, z0 - 0.66), (x + 0.16, z0 - 0.66), (x + 0.24, z0 - 0.45), (x + 0.10, z0 + 0.05)], bag, 0.02))
    s.stage_only.append(cut(k, "bar", sh, (0.0, 17.0, 0.0)))
    s.stage_only.append(cut(k, "border", folds(k, -44.0, 44.0, 17.0, lambda x: 8.7 + 0.5 * abs(math.sin(x * 0.52)), "_b", 0.20, 2.0), (0.0, 19.0, 0.0)))
    # the wings, where the rail runs off (seen along the rail at "There's always a new costume")
    hem = lambda x: 0.25 * abs(math.sin(x * 1.4))
    s.stage_only.append(cut(k, "wing_a", folds(k, -34.0, -0.9, 15.0, hem, "_w", 0.34), (-34.0, RAIL[1], 0.0), 90.0))
    s.stage_only.append(cut(k, "wing_b", folds(k, 0.9, 36.0, 15.0, hem, "_w", 0.34), (-34.0, RAIL[1], 0.0), 90.0))
    s.stage_only.append(cut(k, "wing_flat0", back_of_flat(k, 5.0, 7.0, "_m", 0.26, 1), (-23.0, 9.0, 0.0), 68.0))
    s.stage_only.append(cut(k, "wing_flat1", back_of_flat(k, 5.0, 6.4, "_m", 0.26, -1), (-27.0, -8.0, 0.0), 112.0))
    s.stage_only.append(cut(k, "wing_lamp0", lamp_on_stand(k, "_m", 0.20, 1.0, 1), (-12.5, 5.4, 0.0), 90.0))
    s.stage_only.append(cut(k, "wing_lamp1", lamp_on_stand(k, "_m", 0.20, 1.15, -1), (-19.0, -4.2, 0.0), 90.0))

    # ---------------------------------------------------------------- each costume's own flat, on a wagon: (object, x, y, side it comes from, when)
    dp = 0.14
    wagon = tint(k, "wagon", (0.028, 0.020, 0.028), dp)
    wheel = tint(k, "wagon_wheel", (0.075, 0.060, 0.055), dp)

    def on_wagon(hw, shapes):
        return [(rc(-hw - 0.15, 0.10, hw + 0.15, 0.30), wagon, 0.0)] + [(disc(sx * (hw - 0.5), 0.17, 0.17, 12), wheel, 0.03) for sx in (-1, 1)] + shapes

    # polish: a gilded arch
    board, gold, shade = tint(k, "arch_board", (0.034, 0.018, 0.050), dp), tint(k, "gilt_paint", (0.250, 0.160, 0.048), dp), tint(k, "gilt_shade", (0.150, 0.092, 0.032), dp)
    sh = [(rc(-2.6, 0.3, 2.6, 6.4), board, 0.0)]
    for sx in (-1, 1):
        sh += [(rc(sx * 1.8 - 0.42, 0.3, sx * 1.8 + 0.42, 3.7), gold, 0.02), (rc(sx * 1.8 - 0.58, 0.3, sx * 1.8 + 0.58, 0.85), gold, 0.03),
               (rc(sx * 1.8 - 0.56, 3.55, sx * 1.8 + 0.56, 3.9), gold, 0.03)]
        sh += [(rc(sx * 1.8 + dx - 0.045, 0.95, sx * 1.8 + dx + 0.045, 3.45), shade, 0.04) for dx in (-0.21, 0.0, 0.21)]
        sh.append((rc(sx * 1.8 - 0.58, 0.72, sx * 1.8 + 0.58, 0.85), shade, 0.04))
    sh.append((disc(0.0, 3.9, 2.22, 24, 0.0, math.pi) + list(reversed(disc(0.0, 3.9, 1.38, 24, 0.0, math.pi))), gold, 0.02))
    sh.append((disc(0.0, 3.9, 1.84, 24, 0.0, math.pi) + list(reversed(disc(0.0, 3.9, 1.74, 24, 0.0, math.pi))), shade, 0.04))
    sh.append(([(-0.26, 5.1), (0.26, 5.1), (0.36, 6.25), (-0.36, 6.25)], gold, 0.05))
    arch = cut(k, "flat_arch", on_wagon(2.6, sh))
    # hedging: a wall
    stone, joint, cope = tint(k, "wall_stone", (0.072, 0.078, 0.104), dp), tint(k, "wall_joint", (0.036, 0.040, 0.058), dp), tint(k, "wall_cope", (0.105, 0.112, 0.142), dp)
    sh = [(rc(-2.7, 0.3, 2.7, 5.9), stone, 0.0), (rc(-2.82, 5.62, 2.82, 5.9), cope, 0.03)]
    for j in range(11):
        z0 = 0.3 + 0.48 * j
        sh.append((rc(-2.7, z0 + 0.45, 2.7, z0 + 0.48), joint, 0.02))
        for i in range(6):
            x = -2.7 + 0.95 * i + (0.475 if j % 2 else 0.0) + 0.2
            if -2.65 < x < 2.65:
                sh.append((rc(x - 0.015, z0, x + 0.015, z0 + 0.45), joint, 0.02))
    wall = cut(k, "flat_wall", on_wagon(2.7, sh))
    # getting very busy: a flat crowded with wheels (they turn)
    wb = tint(k, "wheels_board", (0.028, 0.044, 0.052), dp)
    wheels = cut(k, "flat_wheels", on_wagon(2.6, [(rc(-2.6, 0.3, 2.6, 6.1), wb, 0.0)]))
    ochre, grey, hub = tint(k, "cog_ochre", (0.150, 0.096, 0.034), dp), tint(k, "cog_grey", (0.074, 0.080, 0.096), dp), tint(k, "cog_hub", (0.022, 0.030, 0.038), dp)
    s.cogs = []
    for i, (x, z0, r, teeth) in enumerate(((-1.45, 1.35, 0.95, 12), (0.25, 1.05, 0.62, 8), (1.55, 1.75, 0.85, 11), (-0.35, 2.75, 0.80, 10), (1.35, 3.55, 0.70, 9),
                                           (-1.55, 3.85, 0.90, 12), (0.05, 4.75, 0.98, 13), (1.75, 5.15, 0.50, 7), (-1.75, 5.40, 0.42, 6))):
        c = kit.parent(cut(k, f"cog{i}", [(cog(0.0, 0.0, r, teeth), ochre if i % 2 == 0 else grey, 0.0), (disc(0.0, 0.0, r * 0.30, 12), hub, 0.02),
                                         (rc(-r * 0.62, -0.03, r * 0.62, 0.03), hub, 0.02), (rc(-0.03, -r * 0.62, 0.03, r * 0.62), hub, 0.02)]), wheels)
        c.location = (x, -0.05, z0)
        s.cogs.append((c, (1.0 if i % 2 == 0 else -1.0) * 0.8 / r))
    # humility: a bare flat, unpainted, smaller than the rest
    raw, lath = tint(k, "raw_canvas", (0.112, 0.094, 0.072), dp), tint(k, "raw_lath", (0.064, 0.048, 0.036), dp)
    sh = [(rc(-1.8, 0.3, 1.8, 3.6), raw, 0.0)]
    sh += [(rc(x, 0.3, x + 0.14, 3.6), lath, 0.02) for x in (-1.8, 1.66)] + [(rc(-1.8, z0, 1.8, z0 + 0.14), lath, 0.02) for z0 in (0.3, 1.88, 3.46)]
    bare = cut(k, "flat_bare", on_wagon(1.8, sh))
    s.wheeled = [(arch, 4.3, 15.5, 1, T_POLISH - 0.55), (wall, -1.4, 14.5, -1, T_HEDGE - 0.15), (wheels, 1.7, 13.5, 1, T_BUSY + 0.30), (bare, 0.7, 12.7, -1, T_HUMBLE + 0.40)]

    # ---------------------------------------------------------------- beyond the edge: the ground falls away (flat paint; nothing stands on it)
    def rim(x, y0, near, rag):
        ax = abs(x)
        return y0 - near * ss(3.0, 10.0, ax) + rag * (math.sin(x * 0.61 + y0) + 0.6 * math.sin(x * 1.7 + 2.0 * y0)) + 0.012 * max(0.0, ax - 30.0) ** 1.5

    xs = [-170.0, -120.0, -80.0, -55.0] + [-40.0 + 0.8 * i for i in range(101)] + [55.0, 80.0, 120.0, 170.0]
    s.valley = []
    for j, (y0, near, rag, far, dpt) in enumerate(((19.5, 6.0, 0.45, 40.0, 0.42), (31.0, 5.0, 0.9, 62.0, 0.62), (50.0, 4.0, 1.6, 178.0, 0.80))):
        m = world.paint(k, FLOOR_MATCH, 1.0, f"p5_valley{j}")
        faces = [((xs[i], rim(xs[i], y0, near, rag), 0.004 + 0.002 * j), (xs[i + 1], rim(xs[i + 1], y0, near, rag), 0.004 + 0.002 * j),
                  (xs[i + 1], far, 0.004 + 0.002 * j), (xs[i], far, 0.004 + 0.002 * j), 0) for i in range(len(xs) - 1)]
        s.valley.append((world.backdrop(quads(f"valley{j}", faces, [m])), m, dpt))


def pose_world(k, t):
    s, w, F = k.s, k.world, T_FIND
    back1 = t < T_DOES + 0.5                                                       # backstage, seen from the wardrobe
    back2 = T_TEST - 0.1 <= t < T_HALF - 0.05                                       # the same scenery, behind the edge: it is about to go
    opened = ss(F + 1.6, F + 2.8, t)                                               # "Go and find out": the real night
    if t < T_DOES - 0.1:
        air, stars = "violet", 0.0
    elif t < T_TEST - 0.1:                                                         # the row against the moon: as it was
        air, stars = world.mix("violet", KIT_NIGHT, ss(T_DOES - 0.1, T_DOES + 0.5, t)), 0.0
    else:
        air, stars = world.mix("violet", "night", opened), opened
    w.sky(1.0, 0.0, air=air, stars=stars)
    if k.changed("stars_on", stars > 0.0):
        w.stars.hide_render = stars <= 0.0
    land_on = t >= F + 0.9
    if k.changed("far_land", land_on):
        for ob in s.far_land:
            ob.hide_render = not land_on
    dim = 1.0 - ss(T_DOES - 0.1, T_DOES + 0.5, t) if t < T_TEST - 0.1 else 1.0
    hz = tuple(0.86 * c for c in w.now[0])
    if k.changed("pal", (tuple(round(c, 4) for c in hz), round(dim, 3), round(opened, 3), round(ss(F + 1.0, F + 2.8, t), 3))):
        for m, colour, depth in s.pal.values():
            world.repaint(m, tuple(c * dim * STAGE_DIM for c in w.tone(colour, depth)))
        for j, m in enumerate(w.ring_mats):                                        # the far land: lower, and paler than the kit paints it
            world.repaint(m, lerp(tuple(0.50 * c for c in hz), tuple(1.05 * c for c in hz), ((j + 1.0) / 4.35) ** 0.9))
        for j, (ob, m, depth) in enumerate(s.valley):
            world.repaint(m, lerp(FLOOR_MATCH, w.tone((0.050, 0.050, 0.070), depth), ss(F + 1.0, F + 2.8, t)))

    # ---- the scenery that is still standing behind the edge, and goes at "Go and find out"
    for ob, tn, a, how, high in s.fallers:
        u = clip((t - a) / (0.95 if how == "drop" else 0.85)) if back2 else 0.0
        kit.show(ob, (back1 or back2) and u < 1.0)
        if k.changed((ob.name, "fall"), round(u, 4)):
            if how == "tip":
                ob.rotation_euler = (-math.radians(93.0) * u * u, 0.0, math.radians(tn))
            else:
                ob.location = (ob.location[0], ob.location[1], -high * u * u)
    for ob in s.stage_only:
        kit.show(ob, back1)

    # ---- each costume's flat is wheeled in behind it as it is named, in front of the last
    for i, (ob, x, y, side, a) in enumerate(s.wheeled):
        on = back1 and a < t < T_SAYS + 0.4
        kit.show(ob, on)
        if on:
            u = ss(a, a + 1.25, t)
            ob.location = (x + side * 17.0 * (1.0 - u) ** 2, y, 0.0)
            ob.rotation_euler = (0.0, side * 0.035 * hit(t, a + 1.25, 5.0) * math.sin((t - a - 1.25) * 15.0), 0.0)
    if s.wheeled[2][4] < t < T_SAYS + 0.4:
        tt = min(t, T_HUMBLE + 0.6)                                                # they stop when the whirl drops
        turn = 0.5 * (tt - T_BUSY) + 3.2 * ss(T_BUSY + 0.9, T_BUSY + 3.0, tt) * max(0.0, tt - T_BUSY - 0.9)
        for c, rate in s.cogs:
            c.rotation_euler = (0.0, turn * rate, 0.0)

    for ob, m, depth in s.valley:
        kit.show(ob, t >= F - 0.05)
