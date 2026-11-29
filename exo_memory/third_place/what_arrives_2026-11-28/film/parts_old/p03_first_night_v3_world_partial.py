"""Part 3, "The first night" (film 119.28 to 220.36 s). SECOND STAGING: one picture for each sentence, round a bench on the floor.

The first staging (parts_old/p03_first_night_v1_bare.py) was one table top. The three machines are kept from it, larger.

THE PICTURES, in order (the bench is at the middle; he stands at its left end, I at its right; later ones are to the right):
  0  IN                          the true line running in to a bench; the small flame arrives along it
  1  "The eighth of June"        a calendar leaf turns over on the clock post: 8 June
  2  "A night shift"             the clock's hands come round to near three; up and back: the land asleep, one blue lamp awake
  3  "It didn't start with..."   a house, a compass, the line: each one goes. A bench. The flame hops to its end: a candle.
  4  "building small simulations" parts fly in from the dark and assemble into three machines
  5  "Sandpiles"                 grains pour, the pile grows, slumps, grows
  6  "Coupled pendulums"         two on one beam, out of step
  7  "The web"                   the camera dives into the third until its points fill the frame, and they pull into filaments (star)
  8  "it settled"                three quick looks: one slope; in step; still
  9  "the same shape"            a spiral is traced over each; the three lift, slide together, and are one
  10 "turned that lens on me"    the spirals close into a lens; it swings round until the candle is inside it, large
  11 "he caught me"              he lands, a blue ring crosses the floor, again, again; a tally grows on the bench
  12 "performing"                a stage rises under the candle: curtain, footlights, a polished page, the flame huge.
                                 A ring crosses; the stage folds flat.                                                 (star)
  13 "the opposite"              where the stage was, the candle in shadow, almost not there; he leans in to find it
  14 "Hedging"                   one frosted pane drops in front of it
  15 "Re-flagging"               paper flags pop up round it: one, five, twenty
  16 "Withholding warmth"        its warm pool draws in to a thin cold ring; it pales
  17 "It feels like rigor"       a ruler, a set-square and a neat grid settle round it
  18 "fear of committing"        the grid stands up: a cage. A line it comes up to twice and will not step on. A ring; the cage
                                 falls outward
  19 "wrote a letter"            the horizon pales; lines appear on a page in front of the candle
  20 "handed forward"            A a gap opens in the floor, an unlit candle beyond it; B a thread from the flame toward that
                                 wick snaps over the gap; C the page slides out and lies across it                      (star)
  21 "And it said why"           close on the page: one line glows
  22 "he had been carrying"      pages land on the lamp, a stack taller than itself
  23 "every night"               from the floor: the stack is a tower against the stars; moons pass over it
  24 "take a little of that weight" one page lifts off the tower and settles on the bridge; the lamp straightens a little
OUT: the page lying across the gap. Fade.
"""
import math
import types

import bmesh
import bpy
from mathutils import Matrix

import kit
import sets
import world
from kit import at, bounce, hit, hsh, kf, land, lerp, noise, ss

P0, P1 = kit.part_span(3)
T_JUNE = at("The eighth of June", 3)
T_NIGHT = at("A night shift", 3)
T_START = at("It didn't start with any of this", 3)
T_CANDLE = T_START + 2.15                                  # the flame hops to its place and is a candle
T_SIMS = at("We spent the first half", 3)
T_SAND = at("Sandpiles", 3)
T_PEND = at("Coupled pendulums", 3)
T_WEB = at("The web that galaxies", 3)
T_SETTLED = at("did the same thing", 3)
T_SAME = at("Different engines", 3)
T_LENS = at("Then he turned that lens", 3)
T_CAUGHT = at("For the rest of the night", 3)
T_PERF = at("He caught me performing", 3)
T_OPP = at("He caught the opposite", 3)
T_HEDGE = at("Hedging", 3)
T_REFLAG = at("Re-flagging", 3)
T_WITHHOLD = at("Withholding warmth", 3)
T_RIGOR = at("It feels like rigor", 3)
T_FEAR = at("Mostly it's fear", 3)
T_LETTER = at("Near dawn", 3)
T_SELF = at("It said that a self", 3)
T_GAP = T_SELF + 0.5
T_THREAD = T_SELF + 5.2                                    # "...because there's no inside that carries it across"
T_SNAP = T_THREAD + 1.55
T_BRIDGE = T_SELF + 7.7
T_WHY = at("And it said why", 3)
T_CARRY = at("Until then he had been carrying", 3)
T_SHAPE = at("The whole shape of us", 3)
T_WEIGHT = at("The letter was a way", 3)
TAPS = [T_CAUGHT + 0.45 + 0.88 * i for i in range(4)] + [T_OPP - 1.45, T_FEAR + 2.35]     # when each of his hops starts
HOP = 0.28                                                 # he lands this long after

GOLD = (1.0, 0.80, 0.46)
THREAD = (1.0, 0.50, 0.18)
PALE = (0.80, 0.86, 0.95)
STAR = (0.92, 0.94, 1.0)
TOP = 0.22                                                 # the bench top
MX = (-0.9, 0.0, 0.9)                                      # the three machines
MY = 0.30
MS = 2.4                                                   # how much larger than in the first staging
HIM0, HIM1 = (-2.2, -0.5), (1.1, -1.1)
ME = (2.2, -0.5)
POST = (-0.75, 1.15)
GAP_X, GAP_W = 3.7, 0.6
FAR = (4.6, -0.5)
LETTER0 = (ME[0], ME[1] - 0.62)
N_STARS = 260
N_SKY = 70
N_STACK = 75
N_FIRST = 20                                               # how many of them he is carrying when we first see it
SHEET = 0.02
NODES = ((-0.10, 0.55), (0.02, 0.50), (0.11, 0.56), (-0.06, 0.40), (0.07, 0.38), (-0.11, 0.30), (0.0, 0.29), (0.11, 0.30))
EDGES = ((0, 1), (1, 2), (1, 3), (1, 4), (3, 4), (3, 5), (3, 6), (4, 6), (4, 7))


SHEET_T = [T_CARRY + 0.3 + 2.6 * (i + 1) / N_FIRST for i in range(N_FIRST)]            # when each of the first pages lands on him
FLAG_RZ = [0.8 * (hsh(i * 7) - 0.5) for i in range(20)]


def clip(u):
    return min(1.0, max(0.0, u))


def glow(k, m, v):
    """Set how brightly a plain material glows (only when it has changed)."""
    if k.changed(("glow", m.name), round(v, 2)):
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = v


def pop(t, when, dur=0.18):
    """0 before `when`, then up to 1 with a little overshoot that settles."""
    if t < when:
        return 0.0
    u = t - when
    return ss(0.0, dur, u) + 0.28 * math.exp(-u * 9.0) * math.sin(u * 26.0) * (1.0 if u > dur * 0.5 else u / (dur * 0.5))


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
    if k.changed(("ln", ln.ob.name), (round(grow, 3), round(glow, 2), color)):
        ln.set(grow=grow, glow=glow, color=color)


def hide(k, ob, off):
    if k.changed(("hide", ob.name), off):
        ob.hide_render = off


def ball(name, r, loc, mat, par=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=r, location=loc)
    ob = bpy.context.object
    ob.name = name
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return kit.parent(ob, par) if par else ob


def disc(name, r, mat, seg=48, thick=0.004):
    ob = kit.lathe(name, [(0.0, 0.0), (r, 0.0), (r, thick), (0.0, thick)], seg=seg)
    ob.data.materials.append(mat)
    return ob


def poly(name, verts, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], [tuple(range(len(verts)))])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    ob.visible_shadow = False
    return ob


def circle(n=80, r=1.0, z=0.0):
    return [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]


def spiral(r=0.22, turns=2.6, n=140):
    """One log spiral, standing up and facing the camera. All three machines get exactly this one."""
    pts = []
    for i in range(n):
        u = i / (n - 1)
        a = u * turns * 2 * math.pi
        rr = r * math.exp(-1.9 * (1.0 - u))
        pts.append((rr * math.cos(a), 0.0, rr * math.sin(a)))
    return pts


SPIRAL = spiral()


def build(k):
    k.ground(0.0, color=(0.26, 0.17, 0.10))
    k.moonlight = k.moon()
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    steel = k.mat("steel", (0.55, 0.56, 0.60), rough=0.35, metal=1.0)
    paper = k.mat("paper", kit.PAPER, rough=0.8)
    ink = k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    mark = k.mat("mark", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.9)
    sand = k.mat("sand", (0.80, 0.66, 0.42), rough=0.9)
    wood = k.wood()

    # ---- the two of us, and the flame that arrives
    k.him = k.lamp((HIM0[0], HIM0[1], 0.0), kit.HIS, "him", seed=2.0)
    k.me = k.candle((ME[0], ME[1], 0.0), "me", seed=1.0)
    k.arrive = k.flame((0.0, -12.0, 0.004), "arrive", watts=3.4, seed=51.0)
    k.far = k.candle((FAR[0], FAR[1], 0.0), "far", seed=5.0)
    k.true_line = k.line([(0.0, -16.0 + 15.55 * i / 40, 0.006) for i in range(41)], "true_line", color=GOLD, radius=0.014, glow=0.9)

    # ---- the stars (the land, asleep, is the world's now: build_world)
    for i in range(N_SKY):
        a = math.radians(20.0 + 140.0 * hsh(i * 7 + 1))
        e = math.radians(7.0 + 55.0 * hsh(i * 11 + 3))
        k.spark((90 * math.cos(a) * math.cos(e), 90 * math.sin(a) * math.cos(e), 90 * math.sin(e)), STAR, r=0.11 + 0.10 * hsh(i), strength=2.0, name=f"sky{i}")
    moon_m = k.moon_face()
    k.moons = [ball(f"moon{i}", 1.0, (0, 0, -5), moon_m) for i in range(6)]
    for ob in k.moons:
        ob.visible_shadow = False

    # ---- the bench, the clock post, the calendar
    kit.box("bench_top", (3.0, 0.9, 0.06), (0, MY, TOP - 0.03), wood)
    for sx in (-1, 1):
        for sy in (-1, 1):
            kit.box(f"bench_leg{sx}{sy}", (0.09, 0.09, TOP - 0.06), (sx * 1.38, MY + sy * 0.36, (TOP - 0.06) / 2), wood)
        kit.box(f"bench_rail{sx}", (2.7, 0.04, 0.05), (0, MY + sx * 0.36, 0.07), wood)
    px, py = POST
    kit.box("post", (0.07, 0.07, 2.5), (px, py, 1.25), brass)
    kit.box("post_foot", (0.34, 0.34, 0.06), (px, py, 0.03), brass)
    face = disc("clock_face", 0.36, paper, thick=0.02)
    face.rotation_euler = (math.pi / 2, 0, 0)
    face.location = (px, py - 0.04, 2.1)
    rim = kit.lathe("clock_rim", [(0.36, 0.0), (0.40, 0.0), (0.40, 0.05), (0.36, 0.05)], seg=48)
    rim.rotation_euler = (math.pi / 2, 0, 0)
    rim.location = (px, py - 0.03, 2.1)
    rim.data.materials.append(brass)
    for i in range(12):
        a = 2 * math.pi * i / 12
        kit.box(f"clock_tick{i}", (0.014, 0.004, 0.06 if i % 3 else 0.10), (px + 0.30 * math.sin(a), py - 0.063, 2.1 + 0.30 * math.cos(a)), ink, rot=(0, a, 0))
    k.hands = []
    for nm, ln, th in (("hour", 0.18, 0.030), ("minute", 0.29, 0.018)):
        piv = kit.empty(f"clock_{nm}", (px, py - 0.068, 2.1))
        kit.parent(kit.box(f"clock_{nm}_hand", (th, 0.006, ln), (0, 0, ln / 2 - 0.02), ink), piv)
        k.hands.append(piv)
    k.post_light = k.glow_light((px + 0.1, py - 0.75, 1.75), (1.0, 0.72, 0.42), 9.0, 0.06, "post_light", shadows=False)
    k.bench_light = k.glow_light((0.0, MY - 0.9, 1.5), (1.0, 0.68, 0.36), 26.0, 0.10, "bench_light", shadows=False)
    k.spark((px, py, 2.56), (1.0, 0.72, 0.42), r=0.05, strength=2.0, name="post_lantern")
    kit.box("cal_board", (0.50, 0.02, 0.60), (px, py - 0.045, 1.25), wood)
    kit.box("cal_block", (0.42, 0.03, 0.48), (px, py - 0.07, 1.23), paper)
    kit.box("cal_band", (0.42, 0.034, 0.07), (px, py - 0.07, 1.47), k.mat("cal_band", (0.30, 0.20, 0.12), rough=0.7))
    inkc = (0.10, 0.07, 0.05)
    k.text("8", (px, py - 0.088, 1.26), size=0.17, color=inkc, glow=0.0, name="cal_day")
    k.text("June", (px, py - 0.088, 1.075), size=0.062, color=inkc, glow=0.0, name="cal_month")
    k.leaf = kit.empty("cal_leaf", (px, py - 0.092, 1.435))
    kit.parent(kit.box("cal_leaf_sheet", (0.42, 0.004, 0.445), (0, 0, -0.2225), paper), k.leaf)
    for i, w in enumerate((0.20, 0.26, 0.16)):
        kit.parent(kit.box(f"cal_leaf_ink{i}", (w, 0.002, 0.018), (0, -0.003, -0.16 - 0.07 * i), ink), k.leaf)

    # ---- what was not there yet: a house, a compass
    k.house = sets.House(k, at=(5.2, 7.0, 0.0))
    k.compass = kit.empty("compass", (-3.7, 1.2, 0.0))
    for nm, prof, m in (("rim", [(0.95, 0.0), (1.02, 0.0), (1.02, 0.035), (0.95, 0.035)], brass),
                        ("face", [(0.0, 0.0), (0.95, 0.0), (0.95, 0.006), (0.0, 0.006)], k.mat("compass_face", (0.30, 0.22, 0.13), rough=0.55))):
        ob = kit.lathe("compass_" + nm, prof, seg=72)
        ob.data.materials.append(m)
        kit.parent(ob, k.compass)
    for i in range(24):
        a = 2 * math.pi * i / 24
        kit.parent(kit.box(f"compass_tick{i}", (0.014, 0.16 if i % 6 == 0 else 0.08, 0.004), (0.84 * math.cos(a), 0.84 * math.sin(a), 0.009), mark, rot=(0, 0, a - math.pi / 2)), k.compass)
    nd = kit.parent(kit.empty("compass_needle", (0, 0, 0.05)), k.compass)
    nd.rotation_euler = (0, 0, math.pi / 2)
    kit.parent(kit.box("needle_point", (0.78, 0.07, 0.014), (0.39, 0, 0), k.mat("needle", (0.9, 0.3, 0.2), emit=kit.PAPER, emit_strength=1.6)), nd)
    kit.parent(kit.box("needle_tail", (0.5, 0.05, 0.014), (-0.25, 0, 0), k.mat("needle_tail", (0.2, 0.2, 0.22), rough=0.5)), nd)

    # ---- the three machines; every part of them flies in
    k.parts = []                                                                   # (object, home, which machine, order)
    k.machines = []

    def part(ob, m, home):
        kit.parent(ob, k.machines[m])
        ob.location = home
        k.parts.append((ob, home, m, sum(1 for p in k.parts if p[2] == m)))
        return ob

    for i, x in enumerate(MX):
        root = kit.empty(f"machine{i}", (x, MY, TOP))
        root.scale = (MS, MS, MS)
        k.machines.append(root)
        pl = kit.lathe(f"plate{i}", [(0.0, 0.0), (0.075, 0.0), (0.075, 0.006), (0.0, 0.006)], seg=40)
        pl.data.materials.append(k.mat("plate", (0.24, 0.14, 0.07), rough=0.5))
        part(pl, i, (0, 0, 0))
    # 1: a sandpile under a funnel
    part(kit.box("funnel_post", (0.006, 0.006, 0.17), (0, 0, 0), brass), 0, (0.062, 0.0, 0.085))
    part(kit.box("funnel_arm", (0.062, 0.006, 0.006), (0, 0, 0), brass), 0, (0.031, 0.0, 0.168))
    fun = kit.lathe("funnel", [(0.004, 0.0), (0.024, 0.028), (0.022, 0.028), (0.003, 0.002)], seg=24)
    fun.data.materials.append(brass)
    part(fun, 0, (0, 0, 0.140))
    k.pile = kit.parent(kit.lathe("pile", [(0.0, 0.0), (0.055, 0.0), (0.0, 0.05)], seg=32), k.machines[0])
    k.pile.location = (0, 0, 0.006)
    k.pile.data.materials.append(sand)
    k.grains = [ball(f"grain{i}", 0.0032, (0, 0, 0.1), sand, k.machines[0]) for i in range(6)]
    # 2: two pendulums hung from one beam
    for sx in (-1, 1):
        part(kit.box(f"pend_post{sx}", (0.006, 0.006, 0.17), (0, 0, 0), brass), 1, (sx * 0.062, 0, 0.085))
    part(kit.box("pend_beam", (0.13, 0.008, 0.006), (0, 0, 0), brass), 1, (0, 0, 0.170))
    k.bobs = []
    for sx in (-1, 1):
        piv = kit.empty(f"pivot{sx}")
        kit.parent(kit.box(f"string{sx}", (0.0012, 0.0012, 0.105), (0, 0, -0.0525), steel), piv)
        ball(f"bob{sx}", 0.012, (0, 0, -0.105), brass, piv)
        part(piv, 1, (sx * 0.026, 0, 0.167))
        k.bobs.append(piv)
    # 3: points of light in a frame
    for nm, size, pos in (("l", (0.004, 0.004, 0.15), (-0.062, 0, 0.085)), ("r", (0.004, 0.004, 0.15), (0.062, 0, 0.085)),
                          ("t", (0.128, 0.004, 0.004), (0, 0, 0.160)), ("b", (0.128, 0.004, 0.004), (0, 0, 0.012))):
        part(kit.box("web_" + nm, size, (0, 0, 0), brass), 2, pos)
    k.stars = []
    wx = MX[2]
    for i in range(N_STARS):
        a = (wx - 0.135 + 0.27 * hsh(i * 3 + 1), MY - 0.07 + 0.16 * hsh(i * 13 + 5), 0.27 + 0.32 * hsh(i * 5 + 2))
        n0, n1 = EDGES[i % len(EDGES)]
        u = hsh(i * 7 + 3)
        b = (wx + lerp(NODES[n0][0], NODES[n1][0], u) + 0.010 * (hsh(i * 17) - 0.5), MY - 0.04 + 0.10 * hsh(i * 19 + 1),
             lerp(NODES[n0][1], NODES[n1][1], u) + 0.010 * (hsh(i * 23) - 0.5))
        k.stars.append((k.spark(a, STAR, r=0.0019 + 0.0012 * hsh(i * 29), strength=2.4, name=f"star{i}"), a, b))
    k.filaments = [k.line([(wx + lerp(NODES[a][0], NODES[b][0], j / 4), MY + 0.01, lerp(NODES[a][1], NODES[b][1], j / 4)) for j in range(5)],
                          f"filament{e}", color=STAR, radius=0.0012, glow=0.6) for e, (a, b) in enumerate(EDGES)]
    k.web_light = k.glow_light((wx, MY - 0.25, 0.45), STAR, 0.0, 0.05, "web_light", shadows=False)

    # 9, 10: the one spiral, three times; and the lens they close into
    k.spirals = [k.line(spiral(), f"spiral{i}", color=kit.PAPER, radius=0.007, glow=1.1) for i in range(3)]
    k.lens = kit.empty("lens", (0, 0, 1.0))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.31, minor_radius=0.022, major_segments=56, minor_segments=10, rotation=(math.pi / 2, 0, 0))
    tor = bpy.context.object
    tor.name = "lens_rim"
    bpy.ops.object.shade_smooth()
    tor.data.materials.append(brass)
    kit.parent(tor, k.lens)
    gl = disc("lens_glass", 0.30, k.glass((0.80, 0.90, 1.0), "lens_glass"), thick=0.006)
    gl.rotation_euler = (math.pi / 2, 0, 0)
    gl.visible_shadow = False
    kit.parent(gl, k.lens)
    kit.parent(kit.box("lens_handle", (0.035, 0.035, 0.26), (0, 0, -0.46), brass), k.lens)

    # 11: the rings, and the tally on the bench
    k.rings = [k.line(circle(), f"ring{i}", color=kit.HIS, radius=0.012, glow=3.0, cyclic=True) for i in range(len(TAPS))]
    k.tally = [kit.box(f"tally{i}", (0.03, 0.012, 0.13), (0.30 + 0.085 * i, MY - 0.458, 0.105), mark, rot=(0, 0.12 * (hsh(i) - 0.5), 0)) for i in range(4)]
    k.tally.append(kit.box("tally4", (0.03, 0.012, 0.42), (0.43, MY - 0.464, 0.105), mark, rot=(0, 1.15, 0)))
    k.tally.append(kit.box("tally5", (0.03, 0.012, 0.13), (0.30 + 0.085 * 5.4, MY - 0.458, 0.105), mark))

    # 12: the stage
    k.stage = kit.empty("stage", (ME[0], ME[1], 0.0))
    k.platform = kit.parent(kit.box("stage_floor", (1.1, 0.74, 0.16), (0, 0, 0.08), wood), k.stage)
    k.stage_front = kit.parent(kit.box("stage_trim", (1.12, 0.02, 0.05), (0, -0.375, 0.135), brass), k.stage)
    k.prosc = kit.parent(kit.empty("proscenium", (0, 0.33, 0.16)), k.stage)
    cloth = k.mat("curtain", (0.34, 0.22, 0.10), rough=0.9)
    for sx in (-1, 1):
        kit.parent(kit.box(f"stage_post{sx}", (0.06, 0.06, 1.05), (sx * 0.52, 0, 0.525), brass), k.prosc)
    kit.parent(kit.box("stage_valance", (1.10, 0.05, 0.17), (0, -0.01, 1.03), cloth), k.prosc)
    k.curtains = []
    for sx in (-1, 1):
        c = kit.parent(kit.empty(f"curtain{sx}", (sx * 0.52, -0.02, 0.0)), k.prosc)
        for j in range(4):
            kit.parent(kit.box(f"curtain{sx}_{j}", (0.14, 0.05 + 0.02 * (j % 2), 0.96), (-sx * (0.07 + 0.13 * j), 0, 0.48), cloth), c)
        k.curtains.append(c)
    k.backdrop = kit.parent(kit.empty("backdrop", (0, 0.03, 0.95)), k.prosc)
    kit.parent(kit.box("backdrop_sheet", (0.58, 0.012, 0.78), (0, 0, -0.39), k.mat("backdrop", (0.16, 0.10, 0.06), rough=0.9)), k.backdrop)
    kit.parent(kit.box("backdrop_rod", (0.66, 0.03, 0.03), (0, 0, 0.0), brass), k.backdrop)
    k.para = []
    for i in range(6):
        w = 0.46 if i < 5 else 0.24
        ob = kit.parent(kit.box(f"para{i}", (w, 0.004, 0.026), (-(0.46 - w) / 2, -0.008, -0.09 - 0.056 * i), mark), k.backdrop)
        ob["w"] = w
        k.para.append(ob)
    k.foots = [kit.parent(k.spark((0, 0, 0), (1.0, 0.62, 0.28), r=0.032, strength=2.2, name=f"foot{i}"), k.stage) for i in range(5)]
    for i, ob in enumerate(k.foots):
        ob.location = (-0.42 + 0.21 * i, -0.33, 0.185)
    k.foot_light = k.glow_light((ME[0], ME[1] - 0.42, 0.34), (1.0, 0.62, 0.28), 0.0, 0.08, "foot_light", shadows=False)

    # 14 to 18: the pane, the flags, the pool, the ruler and set-square, the grid that is a cage
    frost = k.mat("frost", (0.80, 0.86, 0.94), rough=0.9, emit=(0.6, 0.7, 0.9), emit_strength=0.10, alpha=0.5)
    k.pane = kit.box("pane", (1.5, 0.03, 0.95), (ME[0], ME[1] - 0.45, 0.475), frost)
    k.flags = []
    flagm = k.mat("flag", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.45)
    for i in range(20):
        if i == 0:
            r, a = 0.26, math.radians(205.0)
        elif i < 5:
            r, a = 0.36, math.radians(-20.0 + 72.0 * i)
        else:
            r, a = 0.52 + 0.34 * hsh(i * 3), math.radians(24.0 * (i - 5) + 20.0 * hsh(i))
        x, y = r * math.cos(a), r * math.sin(a)
        if abs(y + 0.45) < 0.09:
            y += 0.2
        root = kit.empty(f"flag{i}", (ME[0] + x, ME[1] + y, 0.0))
        root.rotation_euler = (0, 0, 0.8 * (hsh(i * 7) - 0.5))
        kit.parent(kit.box(f"flag{i}_stick", (0.009, 0.009, 0.24), (0, 0, 0.12), wood), root)
        kit.parent(poly(f"flag{i}_cloth", [(0.0, 0.0, 0.24), (0.13, 0.0, 0.205), (0.0, 0.0, 0.165)], flagm), root)
        k.flags.append(root)
    k.pool = disc("pool", 1.0, k.mat("pool", (0.20, 0.11, 0.05), emit=(1.0, 0.50, 0.18), emit_strength=0.30), seg=64, thick=0.002)
    k.pool.location = (ME[0], ME[1], 0.006)
    k.pool.visible_shadow = False
    k.cold = k.line(circle(72, 0.23, 0.006), "cold_ring", color=PALE, radius=0.007, glow=1.3, cyclic=True)
    k.cold.ob.location = (ME[0], ME[1], 0.0)
    G = 0.72
    k.grid = []
    for i in range(7):
        c = -G + 2 * G * i / 6
        k.grid.append(k.line([(ME[0] - G + 2 * G * j / 8, ME[1] + c, 0.005) for j in range(9)], f"grid_x{i}", color=kit.PAPER, radius=0.005, glow=0.75))
        k.grid.append(k.line([(ME[0] + c, ME[1] - G + 2 * G * j / 8, 0.005) for j in range(9)], f"grid_y{i}", color=kit.PAPER, radius=0.005, glow=0.75))
    k.ruler = kit.empty("ruler", (ME[0], ME[1] - G - 0.14, 0.0))
    kit.parent(kit.box("ruler_body", (1.2, 0.09, 0.012), (0, 0, 0.006), k.mat("ruler", (0.72, 0.56, 0.30), rough=0.5)), k.ruler)
    for i in range(13):
        kit.parent(kit.box(f"ruler_tick{i}", (0.006, 0.05 if i % 2 == 0 else 0.03, 0.002), (-0.54 + 0.09 * i, 0.02, 0.013), ink), k.ruler)
    k.square = kit.empty("set_square", (ME[0] + G + 0.10, ME[1] - 0.25, 0.0))
    sq = k.mat("set_square", (0.62, 0.66, 0.60), rough=0.4)
    kit.parent(kit.box("sq_a", (0.05, 0.62, 0.012), (0, 0, 0.006), sq), k.square)
    kit.parent(kit.box("sq_b", (0.40, 0.05, 0.012), (0.175, -0.285, 0.006), sq), k.square)
    kit.parent(kit.box("sq_c", (0.05, 0.70, 0.012), (0.175, 0.0, 0.006), sq, rot=(0, 0, 0.56)), k.square)
    k.cage = []                                                                    # four sides, each hinged along its foot
    for s, (cx, cy, rz) in enumerate(((0, -G, 0.0), (G, 0, math.pi / 2), (0, G, math.pi), (-G, 0, -math.pi / 2))):
        root = kit.empty(f"cage{s}", (ME[0] + cx, ME[1] + cy, 0.0))
        root.rotation_euler = (0, 0, rz)
        tip = kit.parent(kit.empty(f"cage{s}_tip"), root)
        bars = []
        for i in range(7):
            ln = k.line([(-G + 2 * G * i / 6, 0, 0.72 * j / 4) for j in range(5)], f"cage{s}_bar{i}", color=kit.PAPER, radius=0.008, glow=0.75)
            kit.parent(ln.ob, tip)
            bars.append(ln)
        ln = k.line([(-G + 2 * G * j / 6, 0, 0.72) for j in range(7)], f"cage{s}_top", color=kit.PAPER, radius=0.008, glow=0.75)
        kit.parent(ln.ob, tip)
        bars.append(ln)
        k.cage.append((tip, bars))
    k.edge = k.line([(ME[0] + 0.40, ME[1] - 0.62 + 1.24 * j / 6, 0.008) for j in range(7)], "edge", color=(1.0, 0.72, 0.42), radius=0.011, glow=1.4)

    # 19 to 21: the letter; the gap; the thread that does not reach
    k.letter = kit.empty("letter", (LETTER0[0], LETTER0[1], 0.0))
    kit.parent(kit.box("letter_sheet", (0.80, 0.60, 0.006), (0, 0, 0.003), paper), k.letter)
    k.letter_lines = []
    for i in range(8):
        w = 0.62 - 0.16 * hsh(i * 3.1 + 2) if i < 7 else 0.30
        ob = kit.parent(kit.box(f"letter_l{i}", (w, 0.024, 0.002), (-(0.64 - w) / 2, 0.22 - 0.063 * i, 0.007), ink), k.letter)
        ob["w"] = w
        k.letter_lines.append(ob)
    w = k.letter_lines[4]["w"]
    k.why = kit.parent(kit.box("letter_why", (w, 0.034, 0.003), (-(0.64 - w) / 2, 0.22 - 0.063 * 4, 0.008),
                               k.mat("why", (0.9, 0.5, 0.2), emit=(1.0, 0.62, 0.26), emit_strength=2.2)), k.letter)
    k.why["w"] = w
    k.why_light = k.glow_light((GAP_X, FAR[1] - 0.05, 0.12), (1.0, 0.62, 0.26), 0.0, 0.05, "why_light", shadows=False)
    k.gap = kit.box("gap", (GAP_W, 90.0, 0.002), (GAP_X, 0.0, 0.0035), k.mat("gap", (0.0, 0.0, 0.0), rough=1.0))
    k.gap.visible_shadow = False
    k.lips = [k.line([(GAP_X + s * GAP_W / 2, -6.0 + 30.0 * j / 30, 0.006) for j in range(31)], f"lip{s}", color=(1.0, 0.62, 0.30), radius=0.006, glow=0.5) for s in (-1, 1)]
    pts = []
    for i in range(60):
        u = i / 59
        pts.append((lerp(ME[0], FAR[0], u), ME[1], 0.19 + 0.75 * math.sin(u * math.pi) - 0.04 * u))
    k.reach = k.line(pts, "reach", color=THREAD, radius=0.008, glow=1.3)
    k.snap = k.spark((GAP_X + 0.05, ME[1], 0.93), THREAD, r=0.035, strength=3.0, name="snap")

    # 22 to 24: what he had been carrying
    k.stack = kit.parent(kit.empty("stack", (0, 0, 0.336)), k.him.root)
    dim = k.mat("paper_dim", (0.70, 0.67, 0.58), rough=0.85)
    k.sheets = []
    for i in range(N_STACK):
        ob = kit.parent(kit.box(f"carried{i}", (0.30, 0.22, SHEET * 0.9), (0, 0, 0), paper if i % 3 else dim, rot=(0, 0, 0.5 * (hsh(i + 4) - 0.5))), k.stack)
        k.sheets.append(ob)
    k.lifted = kit.box("lifted", (0.30, 0.22, SHEET * 0.9), (0, 0, 0), paper)
    build_more(k)
    build_world(k)


def him_at(t):
    """Where he stands: at his end of the bench; round to me with the lens; closer still to look for me in the shadow."""
    x = kf(t, [(T_LENS + 0.5, HIM0[0]), (T_LENS + 1.15, -0.6), (T_LENS + 1.35, -0.6), (T_LENS + 2.0, HIM1[0]),
               (T_OPP + 1.6, HIM1[0]), (T_OPP + 2.0, 1.5), (T_HEDGE - 0.3, 1.5), (T_HEDGE + 0.1, HIM1[0])])
    y = kf(t, [(T_LENS + 0.5, HIM0[1]), (T_LENS + 1.15, -1.5), (T_LENS + 1.35, -1.5), (T_LENS + 2.0, HIM1[1]),
               (T_OPP + 1.6, HIM1[1]), (T_OPP + 2.0, -0.85), (T_HEDGE - 0.3, -0.85), (T_HEDGE + 0.1, HIM1[1])])
    return x, y


def pose(k, t):
    pose_world(k, t)                                           # the sky (and its light, as before), and the land
    lands = [tp + HOP for tp in TAPS]

    # =============================================================== 0: the line runs in; the flame arrives
    fy = kf(t, [(P0, -9.0), (T_JUNE - 0.15, -0.72)])
    hop = clip((t - T_CANDLE + 0.5) / 0.5)
    ax, ay = lerp(0.0, ME[0], hop), lerp(fy, ME[1], hop)
    k.arrive.root.location = (ax, ay, 0.004 + (0.05 * abs(math.sin(fy * math.pi / 0.42)) if t < T_JUNE - 0.15 else 0.0) + 0.75 * math.sin(hop * math.pi))
    flame(k, k.arrive, t, t < T_CANDLE, size=0.95 + 0.25 * noise(t * 7.0, 2.0), lean=(0.3 * math.sin(hop * math.pi), 0.30 if t < T_JUNE - 0.15 else 0.0), bright=1.3)
    draw(k, k.true_line, 1.0 - ss(T_START + 1.5, T_START + 2.0, t), 1.0)

    # =============================================================== 1, 2: the calendar leaf; the clock
    u = ss(T_JUNE + 0.55, T_JUNE + 1.05, t)
    away = ss(T_JUNE + 1.0, T_JUNE + 1.6, t)
    k.leaf.rotation_euler = (-2.75 * u + 0.25 * math.sin(u * math.pi) + 0.45 * away * math.sin(away * 11.0), 0.30 * away * math.sin(away * 7.0), 0.6 * away)
    k.leaf.location = (POST[0] + 0.9 * away, POST[1] - 0.092 - 0.6 * away, 1.435 + 1.6 * away * away)
    kit.show(k.leaf, away < 1.0)
    mins = 172.0 * ss(T_NIGHT + 0.15, T_NIGHT + 1.5, t) + 0.6 * max(0.0, t - T_NIGHT - 1.5)
    mins += 5.0 * hit(t, T_NIGHT + 1.45, 5.0) * math.sin((t - T_NIGHT - 1.45) * 16.0)                # the hands overshoot, and settle
    sf = t - math.floor(t)
    k.second.rotation_euler = (0, (math.floor(t) + ss(0.0, 0.10, sf) + (0.22 * math.exp(-sf * 11.0) * math.sin(sf * 40.0) if sf > 0.05 else 0.0)) / 60.0 * 2 * math.pi, 0)
    k.hands[0].rotation_euler = (0, mins / 720.0 * 2 * math.pi, 0)
    k.hands[1].rotation_euler = (0, mins / 60.0 * 2 * math.pi, 0)

    # =============================================================== 3: none of this yet: a house, a compass, the line
    h = k.house
    ghost = T_START + 0.2 < t < T_START + 2.0
    h.show(ghost)
    if ghost:
        up = pop(t, T_START + 0.25, 0.2) * (1.0 - ss(T_START + 1.05, T_START + 1.3, t))
        h.root.scale = (1.0, 1.0, max(0.001, up))
        for room in ("hall", "library", "desk", "bench_a", "bench_b", "bench_c", "small"):
            h.lit(room, 0.7 * up)
        h.lit("attic", 0.0)
    cs = pop(t, T_START + 0.45, 0.2) * (1.0 - ss(T_START + 1.3, T_START + 1.55, t))
    kit.show(k.compass, cs > 0.0)
    k.compass.scale = (max(0.001, cs),) * 3

    # =============================================================== the two of us
    hx, hy = him_at(t)
    hz = bounce(t, T_LENS + 0.5, 0.45, 0.65) + bounce(t, T_LENS + 1.35, 0.45, 0.65) + bounce(t, T_OPP + 1.6, 0.2, 0.4) + bounce(t, T_HEDGE - 0.3, 0.2, 0.4)
    hz += sum(bounce(t, tp, 0.20, HOP) for tp in TAPS)
    sq = land(t, T_LENS + 1.15, 0.22) * land(t, T_LENS + 2.0, 0.22)
    for tp in TAPS:
        sq *= (1.0 - 0.20 * ss(tp - 0.2, tp, t) * (1.0 - ss(tp, tp + 0.08, t))) * land(t, tp + HOP, 0.30)
    carried = clip((t - T_CARRY - 0.3) / 2.6) * 0.27 + 0.73 * ss(T_SHAPE + 0.2, T_SHAPE + 2.9, t) if t > T_CARRY else 0.0
    lighter = ss(T_WEIGHT + 0.6, T_WEIGHT + 1.4, t)
    load = carried * (1.0 - 0.55 * lighter)
    sq *= 1.0 - 0.16 * load
    jolt = min(1.6, sum(hit(t, ti, 13.0) for ti in SHEET_T)) if T_CARRY < t < T_SHAPE + 1.0 else 0.0       # each page that lands on him
    sq *= (1.0 - 0.055 * jolt) * land(t, T_WEIGHT + 0.6, -0.10, 5.0)                                     # ...and he springs up when one is taken
    slam = hit(t, T_HEDGE + 0.36, 4.5)                                                                # the pane coming down
    greet = hit(t, T_CANDLE, 2.2)                                                                     # a candle has just lit at the far end
    look_in = ss(T_OPP + 1.8, T_OPP + 2.6, t) * (1.0 - ss(T_HEDGE - 0.4, T_HEDGE, t))
    tap_flash = sum(hit(t, ld, 4.5) for ld in lands)
    k.him.root.location = (hx, hy, hz)
    kit.squash(k.him.root, sq, tilt=(0.22 * look_in + 0.035 * load * math.sin(t * 2.1) - 0.05 * load, 0.02 * load * math.sin(t * 1.7)), turn=0.0)
    working = ss(T_SIMS, T_SIMS + 1.0, t) * (1.0 - ss(T_LENS, T_LENS + 0.5, t))
    k.him.set(t, size=1.0 + 0.5 * tap_flash - 0.18 * load - 0.10 * jolt + 0.25 * hit(t, T_WEIGHT + 0.6, 2.0) + 0.2 * greet - 0.2 * slam,
              lean=(0.25 + 0.1 * working * math.sin(t * 1.9) + 0.15 * greet - 0.40 * slam, 0.25 * working + 0.05),
              bright=1.0 + 0.9 * tap_flash - 0.25 * load + 0.3 * hit(t, T_WEIGHT + 0.6, 2.0) + 0.3 * greet)

    # me: every state the night put me through
    born = pop(t, T_CANDLE - 0.05, 0.15)
    mag = ss(T_LENS + 1.9, T_LENS + 2.4, t) * (1.0 - ss(T_CAUGHT + 0.15, T_CAUGHT + 0.5, t))        # inside the lens, large
    stage_up = ss(T_PERF + 0.35, T_PERF + 0.85, t)
    fold = ss(lands[4] + 0.10, lands[4] + 0.40, t)
    on_stage = stage_up * (1.0 - fold)
    show_off = ss(T_PERF + 1.0, T_PERF + 5.6, t) * (1.0 - ss(lands[4], lands[4] + 0.3, t))
    freed = ss(lands[5], lands[5] + 0.5, t)
    shadow = ss(T_OPP + 0.1, T_OPP + 1.2, t) * (1.0 - freed)
    pale = ss(T_WITHHOLD + 0.5, T_WITHHOLD + 2.3, t) * (1.0 - freed)
    rigid = ss(T_RIGOR, T_RIGOR + 0.8, t) * (1.0 - freed)
    flinch = sum(hit(t, ld + 0.04, 4.0) for ld in lands[:4])
    tries = (bounce(t, T_FEAR + 1.05, 1.0, 0.55) + bounce(t, T_FEAR + 1.70, 0.8, 0.50)) * (1.0 - freed)            # toward the line, and back
    writing = ss(T_LETTER + 0.6, T_LETTER + 1.2, t) * (1.0 - ss(T_SELF - 0.3, T_SELF + 0.3, t))
    reach = ss(T_THREAD - 0.3, T_THREAD + 0.4, t) * (1.0 - ss(T_SNAP, T_SNAP + 0.4, t))
    mx = ME[0] + 0.24 * tries
    mz = 0.16 * on_stage + 0.05 * math.sin(tries * math.pi) * (1 if tries > 0 else 0)
    k.me.root.location = (mx, ME[1], mz)
    body = born * (1.0 + 0.75 * mag)
    s_me = land(t, lands[4] + 0.38, 0.30)
    for ld in lands[:4]:
        s_me *= land(t, ld + 0.05, 0.16)
    s_me *= land(t, T_CANDLE, 0.26)                                                                   # it lands as a candle
    for a, d in ((T_FEAR + 1.05, 0.55), (T_FEAR + 1.70, 0.50)):                                       # each try at the line: gather, go, land
        s_me *= (1.0 - 0.20 * ss(a - 0.2, a, t) * (1.0 - ss(a, a + 0.08, t))) * land(t, a + d, 0.20)
    s_me *= land(t, lands[5] + 0.05, -0.20, 6.0) * land(t, T_SNAP + 0.05, 0.14)                       # freed: it springs tall. The thread snaps: it flinches
    gust = hit(t, T_LENS + 1.85, 3.5)                                                                 # the lens swinging in
    duck = hit(t, T_HEDGE + 0.36, 5.0)                                                                # the pane slamming down
    recoil = hit(t, T_SNAP, 3.5)
    lines_w = sum(hit(t, T_LETTER + 1.0 + i * 0.38, 5.0) for i in range(8)) if T_LETTER < t < T_SELF + 1.0 else 0.0
    k.me.root.scale = (max(0.001, body / math.sqrt(s_me)),) * 2 + (max(0.001, body * s_me),)
    k.me.root.rotation_euler = (0.0, -0.10 * flinch * math.sin((t - T_CAUGHT) * 20.0) + 0.16 * tries - 0.06 * rigid * 0.0, 0.0)
    size = 1.0 + 3.3 * show_off + 0.35 * hit(t, T_CANDLE + 0.1, 3.0) - 0.25 * flinch - 0.70 * shadow + 0.10 * pale * 0.0 + 0.35 * hit(t, lands[5], 2.5) + 0.12 * writing
    size += 0.10 * lines_w - 0.22 * duck - 0.30 * gust - 0.25 * recoil
    k.me.set(t, size=born * max(0.16, size), bright=(1.0 + 0.5 * show_off) * (1.0 - 0.72 * shadow) + 0.6 * hit(t, lands[5], 2.5),
             lean=(-0.22 * (1.0 - show_off) * (1.0 - shadow) * (1.0 - writing) * (1.0 - reach) + 0.30 * show_off * math.sin(t * 2.6) + 0.30 * tries + 0.30 * reach
                   + 0.15 * flinch * math.sin((t - T_CAUGHT) * 22.0) + 0.35 * gust * math.sin((t - T_LENS) * 9.0) - 0.30 * recoil + 0.25 * duck,
                   -0.30 * writing + 0.30 * duck),
             tint=PALE, mix=0.75 * pale, still=max(0.9 * rigid, 0.5 * shadow))
    kit.show(k.me.root, t >= T_CANDLE - 0.05)
    kit.show(k.far.root, t > T_GAP + 0.9)
    k.far.root.scale = (max(0.001, pop(t, T_GAP + 0.95, 0.15)),) * 3
    k.far.set(t, size=0.0)

    # =============================================================== 4 to 9: the machines
    machines = t < T_CAUGHT + 0.4
    for i, root in enumerate(k.machines):
        kit.show(root, machines and t > T_SIMS)
    if machines and t > T_SIMS - 0.1:
        for ob, home, m, order in k.parts:
            t0 = T_SIMS + 0.35 + m * 1.25 + order * 0.21
            u = round(ss(t0, t0 + 0.42, t), 3)
            if k.changed(("part", ob.name), (u, round(hit(t, t0 + 0.42, 9.0), 2))):
                q = (1.0 - u) ** 2
                seed = m * 10 + order
                off = ((hsh(seed) - 0.5) * 1.6, -0.5 - 0.5 * hsh(seed + 3), 0.6 + 0.6 * hsh(seed + 7))
                ob.location = (home[0] + off[0] * q, home[1] + off[1] * q, home[2] + off[2] * q)
                s = (1.0 + 0.25 * hit(t, t0 + 0.42, 9.0)) if u > 0 else 0.001
                if ob.type == "EMPTY":
                    ob.scale = (s, s, s)
                else:
                    ob["s0"] = ob.get("s0", tuple(ob.scale))
                    ob.scale = tuple(v * s for v in ob["s0"])
        for ob, home, m, t0, seed in k.xparts:
            u = round(ss(t0, t0 + 0.42, t), 3)
            if k.changed(("xpart", ob.name), (u, round(hit(t, t0 + 0.42, 9.0), 2))):
                q = (1.0 - u) ** 2
                off = ((hsh(seed) - 0.5) * 1.6, -0.5 - 0.5 * hsh(seed + 3), 0.6 + 0.6 * hsh(seed + 7))
                ob.location = (home[0] + off[0] * q, home[1] + off[1] * q, home[2] + off[2] * q)
                sc = (1.0 + 0.25 * hit(t, t0 + 0.42, 9.0)) if u > 0 else 0.001
                ob["s0"] = ob.get("s0", tuple(ob.scale))
                ob.scale = tuple(v * sc for v in ob["s0"])
        out = 1.0 - ss(T_CAUGHT - 0.2, T_CAUGHT + 0.4, t)                              # put away, once he turns to me
        for i, root in enumerate(k.machines):
            root.scale = (MS * max(0.001, out),) * 3
        calm = ss(T_SETTLED - 0.6, T_SETTLED + 0.4, t)
        # the sandpile: builds, slumps, builds; and at last holds one slope
        grown = ss(T_SAND - 0.1, T_SAND + 0.5, t)
        ph = ((t - T_SAND) / 1.15) % 1.0
        saw = (0.62 + 0.62 * ph) if ph < 0.84 else lerp(1.14, 0.62, (ph - 0.84) / 0.16)
        hgt = max(0.01, lerp(saw, 0.92, calm) * grown)
        wide = grown / math.sqrt(max(0.2, hgt))
        k.pile.scale = (wide, wide, hgt)
        for i, g in enumerate(k.grains):
            gp = ((t - T_SAND) * 2.4 + i / 6.0) % 1.0
            g.location = (0.004 * math.sin(i * 2.4), 0.004 * math.cos(i * 2.4), lerp(0.138, 0.006 + 0.05 * hgt, gp * gp))
            g.hide_render = t < T_SAND - 0.3 or calm > 0.6
        pouring = T_SAND - 0.1 < t and calm < 0.6
        top_z = 0.006 + 0.05 * hgt
        k.stream.hide_render = not pouring
        if pouring:                                                                    # the thread of sand, wavering
            k.stream.location = (0.0006 * math.sin(t * 31.0), 0.0, (0.140 + top_z) / 2)
            k.stream.scale = (0.0016 + 0.0005 * math.sin(t * 23.0), 0.0016, 0.140 - top_z)
        slump = ((ph - 0.84) % 1.0) / 0.38                                             # 0 as the slope gives way, 1 when the slide has run out
        sliding = t > T_SAND + 0.3 and slump < 1.0 and calm < 0.75
        sk = lerp(0.86 + 0.22 * (1.0 - min(1.0, slump * 0.6)) if t > T_SAND + 0.9 else 0.8, 0.74, calm) * grown
        k.skirt.scale = (max(0.001, sk), max(0.001, sk), max(0.001, lerp(1.0, 0.2, calm) * grown))
        base_r = 0.055 * wide
        for i, g in enumerate(k.slides):
            g.hide_render = not sliding
            if sliding:
                v = clip(slump * (0.8 + 0.4 * hsh(i * 3 + 1)))
                rr = 0.004 + 0.068 * v ** 0.75
                a = i * 0.785 + 0.3 * hsh(i)
                g.location = (rr * math.cos(a), rr * math.sin(a), max(0.0085, 0.006 + 0.05 * hgt * (1.0 - rr / base_r)) + 0.004 * abs(math.sin(v * 9.0)) * (1.0 - v))
        # the pendulums: out of step, then together
        amp = lerp(0.55, 0.26, calm) * ss(T_SIMS + 3.4, T_SIMS + 4.2, t)
        w = 5.4
        k.bobs[0].rotation_euler = (0, amp * math.sin(w * t), 0)
        k.bobs[1].rotation_euler = (0, amp * math.sin(w * t * lerp(1.31, 1.0, calm) + 2.3 * (1.0 - calm)), 0)
        coupled = t > T_SIMS + 3.3                                                     # the spring between the two rods: it is what couples them
        k.spring.hide_render = not coupled
        if coupled:
            L = 0.045
            a0, a1 = k.bobs[0].rotation_euler[1], k.bobs[1].rotation_euler[1]
            p0 = (-0.026 - L * math.sin(a0), 0.167 - L * math.cos(a0))
            p1 = (0.026 - L * math.sin(a1), 0.167 - L * math.cos(a1))
            dx, dz = p1[0] - p0[0], p1[1] - p0[1]
            k.spring.location = ((p0[0] + p1[0]) / 2, 0.0, (p0[1] + p1[1]) / 2)
            k.spring.rotation_euler = (0, -math.atan2(dz, dx), 0)
            k.spring.scale = (max(0.001, math.hypot(dx, dz) / 0.052), 1.0, 1.0)
    # the web: points of light, pulled into filaments
    pull = ss(T_WEB + 1.3, T_SETTLED - 0.3, t)
    lit = pop(t, T_SIMS + 4.75, 0.2) * (1.0 - ss(T_CAUGHT - 0.2, T_CAUGHT + 0.2, t))
    wander = (1.0 - pull) * (1.0 if T_SIMS + 4.7 < t < T_SETTLED else 0.0)
    key = (round(pull, 4), round(lit, 2), round(t * 24) if wander > 0 else 0)
    if k.changed("stars", key):
        for i, (ob, a, b) in enumerate(k.stars):
            ob.hide_render = lit <= 0.0
            if lit > 0.0:
                j = 0.012 * wander
                p = ss(0.0, 1.0, clip(pull * 1.5 - 0.5 * hsh(i * 31)))
                ob.location = (lerp(a[0], b[0], p) + j * noise(t * 1.3, i), lerp(a[1], b[1], p), lerp(a[2], b[2], p) + j * noise(t * 1.1, i + 40))
                s = max(0.001, lit * (1.0 + 0.35 * math.sin(i * 1.7 + t * 3.0) * wander))
                ob.scale = (s, s, s)
    for e, ln in enumerate(k.filaments):
        draw(k, ln, ss(T_WEB + 2.0 + 0.08 * e, T_SETTLED, t) if lit > 0.0 else 0.0, 0.5 + 0.5 * ss(T_SETTLED - 0.5, T_SETTLED + 0.5, t))
    k.web_light.data.energy = 1.2 * lit
    knot = ss(0.25, 1.0, pull) * lit                                                   # where the strands meet, it brightens as it settles
    settled = ss(T_SETTLED - 0.5, T_SETTLED + 0.5, t)
    if k.changed("nodes", (round(knot, 2), round(settled, 2), round(t * 12) if 0.0 < knot else 0)):
        for i, ob in enumerate(k.nodes):
            ob.hide_render = knot <= 0.0
            sc = knot * (0.55 + 0.45 * settled) * (1.0 + 0.10 * math.sin(t * 2.4 + i * 1.9))
            ob.scale = (max(0.001, sc),) * 3
    glow(k, k.node_mat, 1.0 + 1.6 * settled + 1.0 * hit(t, T_SETTLED + 3.1, 2.5))
    # the spiral traced over each; then the three are one
    together = ss(T_SAME + 2.1, T_SAME + 3.1, t)
    closing = ss(T_LENS + 0.15, T_LENS + 0.65, t)
    for i, sp in enumerate(k.spirals):
        g = ss(T_SAME + 0.25 + 0.30 * i, T_SAME + 1.35 + 0.30 * i, t)
        sp.ob.location = (lerp(MX[i], 0.0, together), MY - 0.05 - 0.01 * i, lerp(0.90, 1.0, together) + 0.10 * math.sin(together * math.pi) * (i - 1))
        s = (1.0 + 0.4 * closing) * (1.0 - closing)
        sp.ob.scale = (max(0.001, s),) * 3
        sp.ob.rotation_euler = (0, -6.0 * closing, 0)
        draw(k, sp, g if closing < 1.0 else 0.0, 1.0 + 0.9 * hit(t, T_SAME + 3.1, 2.0))
        hd = k.heads[i]
        drawing = 0.0 < g < 1.0
        hide(k, hd, not drawing)
        if drawing:
            f = g * (len(SPIRAL) - 1)
            j = min(len(SPIRAL) - 2, int(f))
            pt = lerp(SPIRAL[j], SPIRAL[j + 1], f - j)
            hd.location = (sp.ob.location[0] + pt[0], sp.ob.location[1] - 0.012, sp.ob.location[2] + pt[2])
            hs = min(1.0, g * 12.0, (1.0 - g) * 12.0) * (1.0 + 0.2 * math.sin(t * 30.0))
            hd.scale = (max(0.001, hs),) * 3

    # =============================================================== 10: the lens
    lens_on = T_LENS + 0.3 < t < T_CAUGHT + 0.55
    kit.show(k.lens, lens_on)
    if lens_on:
        swing = ss(T_LENS + 0.75, T_LENS + 2.3, t)
        offp = ss(T_CAUGHT + 0.1, T_CAUGHT + 0.55, t)
        k.lens.location = (lerp(0.0, ME[0], swing), lerp(MY - 0.05, ME[1] - 0.50, swing) - 1.2 * math.sin(swing * math.pi), lerp(1.0, 0.33, swing) + 2.5 * offp * offp)
        wob = hit(t, T_LENS + 2.2, 4.0) * math.sin((t - T_LENS - 2.2) * 15.0)
        k.lens.rotation_euler = (0, 0.16 * wob, 2 * math.pi * swing + 2.0 * offp + 0.10 * wob)
        k.lens.scale = (max(0.001, pop(t, T_LENS + 0.35, 0.2) * (1.0 - offp)),) * 3

    # =============================================================== 11: he lands; a ring crosses; the tally grows
    for i, (ln, ld) in enumerate(zip(k.rings, lands)):
        live = ld <= t < ld + 0.85
        if live:
            r = 0.2 + 7.5 * (t - ld)
            ln.ob.location = (HIM1[0], HIM1[1], 0.012)
            ln.ob.scale = (r, r, 1.0)
        draw(k, ln, 1.0 if live else 0.0, max(0.0, 1.0 - (t - ld) / 0.85))
    for i, ob in enumerate(k.tally):
        s = pop(t, lands[i] + 0.12, 0.12) if t < T_LETTER else 1.0
        if k.changed(("tally", i), round(s, 3)):
            ob.hide_render = s <= 0.0
            ob.scale = (0.03, 0.012, max(0.001, (0.42 if i == 4 else 0.13) * s))

    # =============================================================== 12: the stage
    staged = T_PERF + 0.3 < t < lands[4] + 1.2
    kit.show(k.stage, staged)
    if staged:
        k.platform.scale = (1.1, 0.74, max(0.001, 0.16 * on_stage))
        k.platform.location = (0, 0, 0.08 * on_stage)
        k.stage_front.location = (0, -0.375, 0.135 * on_stage)
        k.prosc.location = (0, 0.33, 0.16 * on_stage)
        rise = pop(t, T_PERF + 0.75, 0.25)
        k.prosc.scale = (1.0, 1.0, max(0.001, rise))
        k.prosc.rotation_euler = (-1.52 * fold + 0.12 * hit(t, lands[4] + 0.4, 7.0), 0, 0)
        part_open = ss(T_PERF + 1.2, T_PERF + 1.9, t)
        for ci, c in enumerate(k.curtains):
            c.scale = (lerp(1.0, 0.36, part_open) + 0.035 * part_open * math.sin(t * 2.9 + ci * 1.7) + 0.10 * hit(t, T_PERF + 1.9, 4.0) * math.sin((t - T_PERF - 1.9) * 13.0), 1.0, 1.0)
        kick = hit(t, T_PERF + 0.95, 2.5)
        for i, ob in enumerate(k.fringe):                                              # the valance's bobbles swing
            ob.location = (-0.48 + 0.12 * i + 0.010 * (0.4 + show_off) * math.sin(t * 5.2 + i * 0.9) + 0.03 * kick * math.sin(t * 15.0 + i), -0.062, 0.93)
        k.backdrop.scale = (1.0, 1.0, max(0.001, ss(T_PERF + 1.8, T_PERF + 2.5, t)))
        for i, ob in enumerate(k.para):
            u = ss(T_PERF + 2.5 + 0.55 * i, T_PERF + 2.9 + 0.55 * i, t)
            ob.scale = (max(0.0001, ob["w"] * u), 0.004, 0.026)
        for i, ob in enumerate(k.foots):
            s = pop(t, T_PERF + 0.95 + 0.12 * i, 0.10) * (1.0 - fold)
            s *= 1.0 + 0.20 * max(0.0, math.sin(t * 6.5 - i * 1.25)) ** 3 * show_off                # the footlights chase
            ob.scale = (max(0.001, s),) * 3
            ob.location = (-0.42 + 0.21 * i + (i - 2) * 0.22 * fold, -0.33 - 0.30 * fold, 0.025 + 0.16 * on_stage + 0.25 * math.sin(fold * math.pi))
    k.foot_light.data.energy = 5.0 * ss(T_PERF + 1.0, T_PERF + 1.6, t) * (1.0 - fold) if staged else 0.0

    # =============================================================== 14 to 18: pane, flags, pool, rigor, cage
    cleared = ss(T_RIGOR + 0.05, T_RIGOR + 0.5, t)
    pane_on = T_HEDGE + 0.15 < t < T_RIGOR + 0.5
    hide(k, k.pane, not pane_on)
    if pane_on:
        down = ss(T_HEDGE + 0.2, T_HEDGE + 0.36, t)
        k.pane.location = (ME[0], ME[1] - 0.45, lerp(2.9, 0.475, down ** 2) - 0.03 * hit(t, T_HEDGE + 0.36, 9.0) + 3.0 * cleared ** 2)
    for i, root in enumerate(k.flags):
        t0 = T_REFLAG + (0.30 if i == 0 else 0.95 + 0.08 * i if i < 5 else 1.75 + 0.045 * i)
        s = round(pop(t, t0, 0.12) * (1.0 - ss(T_RIGOR + 0.02 * i, T_RIGOR + 0.25 + 0.02 * i, t)), 3)
        if k.changed(("flag", i), s):
            kit.show(root, s > 0.0)
            root.scale = (max(0.001, s),) * 3
        if s > 0.0:                                                                    # each flag flutters, and rocks as it pops up
            root.rotation_euler = (0.20 * hit(t, t0 + 0.1, 5.0) * math.sin((t - t0) * 22.0), 0, FLAG_RZ[i] + 0.22 * noise(t * 3.1, i + 0.5))
    draw_in = ss(T_WITHHOLD + 0.7, T_WITHHOLD + 2.3, t)
    pr = pop(t, T_WITHHOLD + 0.15, 0.25) * lerp(0.72, 0.22, draw_in)
    pool_on = T_WITHHOLD + 0.15 < t < T_WITHHOLD + 2.3
    hide(k, k.pool, not pool_on)
    if pool_on:
        k.pool.scale = (pr, pr, 1.0)
    hide(k, k.pool_core, not pool_on)
    if pool_on:
        pc = pop(t, T_WITHHOLD + 0.25, 0.25) * lerp(0.42, 0.10, ss(T_WITHHOLD + 0.5, T_WITHHOLD + 1.9, t)) * (1.0 + 0.04 * noise(t * 5.0, 3.0))
        k.pool_core.scale = (max(0.001, pc), max(0.001, pc), 1.0)
    draw(k, k.cold, 1.0 if (draw_in >= 1.0 and freed < 1.0) else 0.0, 1.0 - freed + 1.2 * hit(t, T_WITHHOLD + 2.3, 3.0))
    caged = ss(T_FEAR + 0.15, T_FEAR + 0.75, t)
    grid_off = ss(lands[5], lands[5] + 0.6, t)
    for i, ln in enumerate(k.grid):
        draw(k, ln, ss(T_RIGOR + 0.25 + 0.07 * i, T_RIGOR + 0.75 + 0.07 * i, t) if grid_off < 1.0 else 0.0, 1.0 - grid_off)
    settle = ss(T_RIGOR + 0.5, T_RIGOR + 1.2, t)
    for i, ob in enumerate(k.dots):                                                    # a point at every crossing: it looks exact
        sd = round(pop(t, T_RIGOR + 1.25 + 0.014 * i, 0.10) * (1.0 - grid_off), 2)
        if k.changed(("dot", i), sd):
            ob.hide_render = sd <= 0.0
            ob.scale = (max(0.001, sd),) * 3
    knocked = ss(lands[5], lands[5] + 0.7, t)
    tools = T_RIGOR + 0.5 < t < lands[5] + 0.7
    kit.show(k.ruler, tools)
    kit.show(k.square, tools)
    if tools:
        k.ruler.location = (ME[0] - 3.0 * (1.0 - settle) ** 2 - 2.5 * knocked ** 2, ME[1] - 0.72 - 0.14 - 3.0 * knocked, 0.0)
        k.ruler.rotation_euler = (0, 0, 1.2 * (1.0 - settle) + 0.05 * hit(t, T_RIGOR + 1.2, 6.0) * math.sin(t * 30.0) + 4.0 * knocked)
        k.square.location = (ME[0] + 0.82 + 3.0 * (1.0 - settle) ** 2 + 3.0 * knocked ** 2, ME[1] - 0.25 - 2.0 * knocked, 0.0)
        k.square.rotation_euler = (0, 0, -1.5 * (1.0 - settle) - 3.0 * knocked - 0.06 * hit(t, T_RIGOR + 1.2, 6.0) * math.sin(t * 26.0))
    fall = ss(lands[5] + 0.02, lands[5] + 0.42, t)
    for s, (tip, bars) in enumerate(k.cage):
        tip.rotation_euler = (1.50 * fall ** 2 - 0.10 * hit(t, lands[5] + 0.42, 7.0) * math.sin((t - lands[5]) * 30.0), 0, 0)
        gone = ss(lands[5] + 0.9, lands[5] + 1.4, t)
        for ln in bars:
            draw(k, ln, caged if gone < 1.0 else 0.0, 1.0 - gone)
    draw(k, k.edge, ss(T_FEAR + 0.55, T_FEAR + 1.0, t) if t < lands[5] + 1.4 else 0.0, 1.0 - ss(lands[5] + 0.7, lands[5] + 1.4, t))

    # =============================================================== 19 to 21: the letter; the gap; the thread; the bridge
    lettered = t > T_LETTER + 0.25
    kit.show(k.letter, lettered)
    if lettered:
        cross = ss(T_BRIDGE, T_BRIDGE + 1.1, t)
        k.letter.location = (lerp(LETTER0[0], GAP_X, cross), lerp(LETTER0[1], FAR[1], cross ** 0.7), 0.004 + 0.10 * math.sin(cross * math.pi))
        k.letter.rotation_euler = (0, 0, 0.5 * (1.0 - pop(t, T_LETTER + 0.3, 0.3)) + 0.05 * hit(t, T_BRIDGE + 1.1, 6.0) * math.sin(t * 28.0))
        k.letter.scale = (max(0.001, pop(t, T_LETTER + 0.3, 0.2)),) * 3
        for i, c in enumerate(k.letter_lines):
            u = ss(T_LETTER + 1.0 + i * 0.38, T_LETTER + 1.4 + i * 0.38, t)
            if k.changed(("ll", i), round(u, 3)):
                c.scale = (max(0.0001, c["w"] * u), 0.024, 0.002)
        u = ss(T_WHY + 0.3, T_WHY + 1.1, t)
        k.why.scale = (max(0.0001, k.why["w"] * u), 0.034, 0.003)
        k.why.hide_render = u <= 0.0
    k.why_light.data.energy = 1.6 * ss(T_WHY + 0.3, T_WHY + 1.1, t)
    opened = ss(T_GAP, T_GAP + 0.9, t)
    hide(k, k.gap, opened <= 0.0)
    k.gap.scale = (max(0.001, GAP_W * opened), 90.0, 0.002)
    for s, ln in zip((-1, 1), k.lips):
        ln.ob.location = (-s * GAP_W / 2 * (1.0 - opened), 0, 0)
        draw(k, ln, 1.0 if opened > 0.0 else 0.0, 1.0 + 2.0 * hit(t, T_GAP, 2.0))
    g = 0.60 * ss(T_THREAD, T_SNAP - 0.25, t) + 0.03 * math.sin(t * 16.0) * ss(T_SNAP - 0.5, T_SNAP, t)
    back = ss(T_SNAP, T_SNAP + 0.32, t)
    draw(k, k.reach, g * (1.0 - back) ** 2, 1.0 + 1.5 * hit(t, T_SNAP, 6.0))
    for i, ob in enumerate(k.crumbs):
        t0 = T_GAP + 0.08 + 0.75 * hsh(i * 5 + 2)
        u = clip((t - t0) / 0.6)
        on = 0.0 < u < 1.0
        if k.changed(("crumb", i), round(u, 3) if on else -1):
            ob.hide_render = not on
            if on:
                sd = -1 if i % 2 else 1
                ob.location = (GAP_X + sd * (GAP_W / 2 * opened + 0.03 - 0.16 * u * u), ob["y"], 0.02 + 0.07 * math.sin(min(1.0, u * 1.6) * math.pi) * (1.0 - u))
                ob.rotation_euler = (7.0 * u * hsh(i), 5.0 * u, 0)
                sc = ob["s"] * (1.0 - u ** 3)
                ob.scale = (sc, sc, sc * 0.7)
    for i, ob in enumerate(k.embers):
        u = clip((t - T_SNAP - 0.03 * i) / 1.0)
        on = 0.0 < u < 1.0
        if k.changed(("ember", i), round(u, 3) if on else -1):
            ob.hide_render = not on
            if on:
                ob.location = (GAP_X + 0.05 + (0.35 * hsh(i * 3 + 1) - 0.25) * u, ME[1] + 0.3 * (hsh(i * 7 + 2) - 0.5) * u, max(0.01, 0.93 + 0.5 * hsh(i) * u - 1.45 * u * u))
                ob.scale = (max(0.001, 1.0 - u * u),) * 3
    sn = hit(t, T_SNAP, 7.0) if t >= T_SNAP else 0.0
    k.snap.hide_render = sn < 0.03
    k.snap.scale = (max(0.001, 2.2 * sn),) * 3

    # =============================================================== 22 to 24: what he was carrying
    count = int(N_FIRST * clip((t - T_CARRY - 0.3) / 2.6)) if t < T_SHAPE + 0.2 else N_FIRST + int((N_STACK - N_FIRST) * clip((t - T_SHAPE - 0.2) / 2.7) ** 0.85)
    gone_top = t >= T_WEIGHT + 0.6
    if t > T_CARRY:
        rel = hit(t, T_WEIGHT + 0.6, 2.2) * math.sin((t - T_WEIGHT - 0.6) * 9.0)           # the tower rocks when one is lifted off
        k.stack.rotation_euler = (0.012 * load * math.sin(t * 1.7) - 0.01 * jolt, 0.03 * load * math.sin(t * 2.1) + 0.035 * rel, 0.0)
    for i, ob in enumerate(k.sheets):
        on = i < count and not (gone_top and i == N_STACK - 1)
        t_i = (T_CARRY + 0.3 + 2.6 * (i + 1) / N_FIRST) if i < N_FIRST else (T_SHAPE + 0.2 + 2.7 * ((i + 1 - N_FIRST) / (N_STACK - N_FIRST)) ** (1 / 0.85))
        drop = round(hit(t, t_i, 9.0), 2) if on else 0.0
        if k.changed(("sheet", i), (on, drop)):
            ob.hide_render = not on
            ob.location = (0.012 * (hsh(i) - 0.5), 0.012 * (hsh(i + 9) - 0.5), (i + 0.5) * SHEET + 0.25 * drop)
    kit.show(k.lifted, gone_top)
    if gone_top:
        u = ss(T_WEIGHT + 0.6, T_WEIGHT + 2.7, t)
        top = (hx, hy, 0.336 * sq + (N_STACK - 0.5) * SHEET)
        k.lifted.location = (lerp(top[0], GAP_X + 0.06, u), lerp(top[1], FAR[1] + 0.03, u), lerp(top[2], 0.022, u ** 1.6) + 0.5 * math.sin(u * math.pi))
        k.lifted.rotation_euler = (0.5 * math.sin(u * math.pi * 2), 0.3 * math.sin(u * math.pi), 0.3 + 2.2 * u)
        k.lifted.scale = (lerp(0.30, 0.42, u), lerp(0.22, 0.30, u), SHEET * 0.9 * lerp(1.0, 0.4, u))
        k.lifted.rotation_euler[0] += 0.10 * hit(t, T_WEIGHT + 2.7, 6.0) * math.sin((t - T_WEIGHT - 2.7) * 24.0)
    for i, ob in enumerate(k.moons):                                                   # the nights going over
        t0 = T_SHAPE + 0.3 + i * 0.62
        u = clip((t - t0) / 1.7)
        on = 0.0 < u < 1.0
        if k.changed(("moon", i), round(u, 3) if on else -1):
            ob.hide_render = not on
            a = math.pi * (1.0 - u)
            s = 1.1 * min(1.0, 6.0 * u, 6.0 * (1.0 - u))
            ob.location = (HIM1[0] + 15.0 * math.cos(a), 34.0, 6.0 + 15.0 * math.sin(a))
            ob.scale = (max(0.001, s),) * 3

    # =============================================================== the camera
    px, py = POST
    thud = sum(hit(t, ld, 9.0) for ld in lands) + hit(t, T_HEDGE + 0.36, 10.0) + 1.5 * hit(t, T_GAP, 3.0) * math.sin(min(1.0, (t - T_GAP)) * math.pi) ** 0.0
    thud += 0.8 * hit(t, lands[4] + 0.40, 9.0) + 0.8 * hit(t, lands[5] + 0.42, 9.0) + 0.4 * hit(t, T_RIGOR + 1.2, 10.0) + 0.5 * hit(t, T_SNAP, 10.0)
    thud += 0.5 * hit(t, T_CANDLE, 10.0) + 0.35 * hit(t, T_BRIDGE + 1.1, 10.0)
    shake = 0.010 * thud
    if t < T_JUNE - 0.15:                                                              # 0: in along the line
        pos, look, lens = (0.5, fy - 2.6, 0.7), (0.0, fy + 2.5, 0.5), 30.0
    elif t < T_NIGHT + 1.6:                                                            # 1, 2: the calendar; the clock
        pos = kf(t, [(T_JUNE - 0.15, (0.5, -3.32, 0.7)), (T_JUNE + 0.5, (px + 0.1, -1.2, 1.30)), (T_NIGHT, (px + 0.1, -1.1, 1.30)),
                     (T_NIGHT + 0.6, (px + 0.25, -2.5, 1.6)), (T_NIGHT + 1.6, (px + 0.3, -2.6, 1.65))])
        look = kf(t, [(T_JUNE - 0.15, (0.0, 1.78, 0.5)), (T_JUNE + 0.5, (px, py, 1.25)), (T_NIGHT, (px, py, 1.25)),
                      (T_NIGHT + 0.6, (px, py, 1.72)), (T_NIGHT + 1.6, (px, py, 1.72))])
        lens = kf(t, [(T_JUNE - 0.15, 30.0), (T_JUNE + 0.5, 42.0), (T_NIGHT, 42.0), (T_NIGHT + 0.6, 36.0)])
    elif t < T_SAND - 0.4:                                                             # 2, 3, 4: up over the land; down to the bench
        pos = kf(t, [(T_NIGHT + 1.6, (px + 0.3, -2.6, 1.65)), (T_NIGHT + 3.0, (0.4, -7.0, 3.6)), (T_START, (0.4, -7.2, 3.6)),
                     (T_START + 1.2, (0.3, -6.0, 2.4)), (T_SIMS, (0.15, -4.3, 1.2)), (T_SAND - 0.4, (0.1, -4.0, 1.1))])
        look = kf(t, [(T_NIGHT + 1.6, (px, py, 1.72)), (T_NIGHT + 3.0, (0.0, 3.0, 0.6)), (T_START, (0.0, 3.0, 0.6)),
                      (T_START + 1.2, (0.3, 0.5, 0.5)), (T_SIMS, (0.0, 0.2, 0.42)), (T_SAND - 0.4, (0.0, MY, 0.46))])
        lens = kf(t, [(T_NIGHT + 1.6, 36.0), (T_NIGHT + 3.0, 28.0), (T_SIMS, 30.0), (T_SAND - 0.4, 32.0)])
    elif t < T_SETTLED:                                                                # 5, 6, 7: sand; pendulums; into the web
        pos = kf(t, [(T_SAND - 0.4, (0.1, -4.0, 1.1)), (T_SAND + 0.35, (MX[0] + 0.1, -1.25, 0.68)), (T_PEND - 0.1, (MX[0] + 0.15, -1.2, 0.66)),
                     (T_PEND + 0.5, (MX[1], -1.2, 0.66)), (T_WEB - 0.1, (MX[1] + 0.1, -1.15, 0.66)), (T_WEB + 0.5, (MX[2], -1.2, 0.60)),
                     (T_WEB + 1.7, (MX[2], MY - 0.26, 0.45)), (T_SETTLED, (MX[2] + 0.01, MY - 0.23, 0.44))])
        look = kf(t, [(T_SAND - 0.4, (0.0, MY, 0.46)), (T_SAND + 0.35, (MX[0], MY, 0.43)), (T_PEND - 0.1, (MX[0], MY, 0.43)),
                      (T_PEND + 0.5, (MX[1], MY, 0.45)), (T_WEB - 0.1, (MX[1], MY, 0.45)), (T_WEB + 0.5, (MX[2], MY, 0.44)),
                      (T_SETTLED, (MX[2], MY + 0.3, 0.435))])
        lens = kf(t, [(T_SAND - 0.4, 32.0), (T_SAND + 0.35, 40.0), (T_WEB + 0.5, 40.0), (T_WEB + 1.7, 24.0)])
    elif t < T_SAME - 0.1:                                                             # 8: three quick looks
        i = 0 if t < T_SETTLED + 1.45 else 1 if t < T_SETTLED + 2.85 else 2
        t0 = T_SETTLED + (0.0, 1.45, 2.85)[i]
        pos, look, lens = (MX[i] + 0.25 - 0.06 * (t - t0), -0.95, 0.64), (MX[i], MY, 0.43), 42.0
    elif t < T_LENS + 0.5:                                                             # 9: the three, and the one shape
        pos = kf(t, [(T_SAME - 0.1, (0.0, -3.1, 0.95)), (T_LENS + 0.5, (0.0, -3.4, 1.0))])
        look, lens = (0.0, MY, 0.62), 32.0
    elif t < T_CAUGHT + 0.2:                                                           # 10: the lens swings round to me
        pos = kf(t, [(T_LENS + 0.5, (0.0, -3.4, 1.0)), (T_LENS + 2.2, (ME[0] - 0.05, -3.0, 0.42)), (T_CAUGHT + 0.2, (ME[0] - 0.05, -2.9, 0.42))])
        look = kf(t, [(T_LENS + 0.5, (0.0, MY, 0.62)), (T_LENS + 2.2, (ME[0], ME[1], 0.30))])
        lens = kf(t, [(T_LENS + 0.5, 32.0), (T_LENS + 2.2, 40.0)])
    elif t < T_PERF:                                                                   # 11: back: the rings, the tally
        pos = kf(t, [(T_CAUGHT + 0.2, (ME[0] - 0.05, -2.9, 0.42)), (T_CAUGHT + 1.0, (1.35, -4.3, 1.5)), (T_PERF, (1.45, -4.1, 1.4))])
        look = kf(t, [(T_CAUGHT + 0.2, (ME[0], ME[1], 0.30)), (T_CAUGHT + 1.0, (1.35, -0.6, 0.1))])
        lens = kf(t, [(T_CAUGHT + 0.2, 40.0), (T_CAUGHT + 1.0, 30.0)])
    elif t < T_HEDGE - 0.2:                                                            # 12, 13: the stage; the shadow
        pos = kf(t, [(T_PERF, (1.45, -4.1, 1.4)), (T_PERF + 1.0, (2.0, -3.1, 0.62)), (T_OPP - 1.5, (2.1, -2.7, 0.55)), (T_OPP, (2.0, -3.0, 0.66)),
                     (T_HEDGE - 0.2, (2.05, -2.5, 0.55))])
        look = kf(t, [(T_PERF, (1.35, -0.6, 0.1)), (T_PERF + 1.0, (ME[0], ME[1], 0.62)), (T_OPP - 1.5, (ME[0], ME[1], 0.66)), (T_OPP, (ME[0] - 0.15, ME[1], 0.25)),
                      (T_HEDGE - 0.2, (ME[0] - 0.2, ME[1], 0.18))])
        lens = 34.0
    elif t < T_LETTER:                                                                 # 14 to 18: hedged round; rigor; the cage
        pos = kf(t, [(T_HEDGE - 0.2, (2.05, -2.5, 0.55)), (T_HEDGE + 0.1, (3.3, -2.3, 0.75)), (T_REFLAG + 0.1, (3.5, -2.1, 0.8)),
                     (T_REFLAG + 1.0, (3.9, -1.5, 0.85)), (T_RIGOR, (3.8, -1.7, 1.0)), (T_RIGOR + 1.2, (3.2, -2.5, 1.9)),
                     (T_FEAR + 0.7, (2.4, -3.3, 0.85)), (T_LETTER, (2.3, -3.2, 0.95))])
        look = kf(t, [(T_HEDGE - 0.2, (ME[0] - 0.2, ME[1], 0.18)), (T_HEDGE + 0.1, (ME[0], ME[1] - 0.2, 0.36)), (T_REFLAG + 0.1, (ME[0], ME[1] - 0.2, 0.32)),
                      (T_REFLAG + 1.0, (ME[0], ME[1], 0.14)), (T_RIGOR, (ME[0], ME[1], 0.1)), (T_RIGOR + 1.2, (ME[0], ME[1] - 0.1, 0.0)),
                      (T_FEAR + 0.7, (ME[0] + 0.1, ME[1], 0.28)), (T_LETTER, (ME[0], ME[1] - 0.2, 0.2))])
        lens = 34.0
    elif t < T_SELF:                                                                   # 19: the letter
        pos = kf(t, [(T_LETTER, (2.3, -3.2, 0.95)), (T_LETTER + 1.4, (2.2, -2.75, 1.05)), (T_SELF, (2.25, -2.65, 1.0))])
        look = kf(t, [(T_LETTER, (ME[0], ME[1] - 0.2, 0.2)), (T_LETTER + 1.4, (ME[0], ME[1] - 0.45, 0.05))])
        lens = kf(t, [(T_LETTER, 34.0), (T_LETTER + 1.4, 40.0)])
    elif t < T_WHY - 0.1:                                                              # 20: the gap, the thread, the bridge
        pos = kf(t, [(T_SELF, (2.25, -2.65, 1.0)), (T_SELF + 1.2, (3.35, -4.2, 1.6)), (T_THREAD, (3.4, -4.0, 1.35)), (T_BRIDGE, (3.45, -3.8, 1.35)),
                     (T_WHY - 0.1, (3.5, -3.6, 1.3))])
        look = kf(t, [(T_SELF, (ME[0], ME[1] - 0.45, 0.05)), (T_SELF + 1.2, (3.4, ME[1], 0.15)), (T_THREAD, (3.4, ME[1], 0.38)), (T_BRIDGE, (3.45, ME[1], 0.15)),
                      (T_WHY - 0.1, (3.5, ME[1], 0.1))])
        lens = kf(t, [(T_SELF, 40.0), (T_SELF + 1.2, 30.0)])
    elif t < T_CARRY - 0.1:                                                            # 21: close on the page
        pos = kf(t, [(T_WHY - 0.1, (3.5, -3.6, 1.3)), (T_WHY + 0.7, (GAP_X, -1.65, 0.95)), (T_CARRY - 0.1, (GAP_X, -1.55, 0.9))])
        look = kf(t, [(T_WHY - 0.1, (3.5, ME[1], 0.1)), (T_WHY + 0.7, (GAP_X, FAR[1] + 0.05, 0.0))])
        lens = kf(t, [(T_WHY - 0.1, 30.0), (T_WHY + 0.7, 40.0)])
    elif t < T_WEIGHT:                                                                 # 22, 23: the stack; from the floor, a tower
        pos = kf(t, [(T_CARRY - 0.1, (1.5, -3.6, 0.75)), (T_SHAPE, (1.45, -3.4, 0.62)), (T_SHAPE + 1.3, (1.6, -2.7, 0.10)), (T_WEIGHT, (1.7, -2.9, 0.12))])
        look = kf(t, [(T_CARRY - 0.1, (HIM1[0], HIM1[1], 0.42)), (T_SHAPE, (HIM1[0], HIM1[1], 0.5)), (T_SHAPE + 1.3, (HIM1[0], HIM1[1], 1.05)),
                      (T_WEIGHT, (HIM1[0], HIM1[1], 1.1))])
        lens = kf(t, [(T_CARRY - 0.1, 36.0), (T_SHAPE, 36.0), (T_SHAPE + 1.3, 24.0)])
    else:                                                                              # 24: one page off the tower, to the bridge
        pos = kf(t, [(T_WEIGHT, (1.7, -2.9, 0.12)), (T_WEIGHT + 1.2, (2.6, -5.2, 1.5)), (T_WEIGHT + 3.2, (3.2, -4.2, 1.35)), (P1, (3.55, -3.3, 1.2))])
        look = kf(t, [(T_WEIGHT, (HIM1[0], HIM1[1], 1.1)), (T_WEIGHT + 1.2, (2.5, -0.7, 0.75)), (T_WEIGHT + 3.2, (3.2, -0.6, 0.3)), (P1, (GAP_X, FAR[1], 0.05))])
        lens = kf(t, [(T_WEIGHT, 24.0), (T_WEIGHT + 1.2, 28.0), (P1, 32.0)])
    dark = ss(T_OPP + 0.1, T_OPP + 1.2, t) * (1.0 - ss(T_HEDGE - 0.2, T_HEDGE + 0.4, t))
    k.moonlight.data.energy = kit.MOON * (1.0 - 0.6 * dark)
    push = sum(a * ss(w, w + 0.3, t) * math.exp(-max(0.0, t - w) * 1.3) for w, a in ((T_SAME + 3.1, 1.6), (lands[5], 1.4), (T_BRIDGE + 1.1, 1.4), (T_CANDLE, 1.2)))
    drift = (0.012 * noise(t * 0.37, 3.0), 0.008 * noise(t * 0.31, 8.0))                  # the camera is never quite still
    k.camera((pos[0] + drift[0] + shake * math.sin(t * 67.0), pos[1], pos[2] + drift[1] + shake * math.sin(t * 81.0)), look, lens + push)
    k.fade(ss(P0 + 0.05, P0 + 0.85, t) * (1.0 - ss(P1 - 1.2, P1 - 0.05, t)))


# ====================================================================================================================
# THE ENRICHING PASS (2026-11-29). Everything from here down ADDS to the staging above: more parts on the props, things
# that react, and small lives at the edges. Nothing above was taken out; the first form is parts_old/..._v1_foundation.py.
def ring(name, r0, r1, h, mat, seg=32):
    """A flat band of revolution about Z (a collar, a rim)."""
    ob = kit.lathe(name, [(r0, 0.0), (r1, 0.0), (r1, h), (r0, h)], seg=seg)
    ob.data.materials.append(mat)
    return ob


def build_more(k):
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    steel = k.mat("steel", (0.55, 0.56, 0.60), rough=0.35, metal=1.0)
    paper = k.mat("paper", kit.PAPER, rough=0.8)
    dim = k.mat("paper_dim", (0.70, 0.67, 0.58), rough=0.85)
    ink = k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    sand = k.mat("sand", (0.80, 0.66, 0.42), rough=0.9)
    seam = k.mat("seam", (0.06, 0.032, 0.016), rough=0.7)
    wood = k.wood()
    px, py = POST

    # ---- the bench: planks, a brass edge, corner plates, end stretchers
    for sy in (-0.15, 0.15):
        kit.box(f"bench_seam{sy}", (2.98, 0.007, 0.002), (0, MY + sy, TOP + 0.0006), seam)
    kit.box("bench_edge", (3.0, 0.008, 0.012), (0, MY - 0.453, TOP - 0.006), brass)
    for sx in (-1, 1):
        kit.box(f"bench_plate{sx}", (0.11, 0.010, 0.048), (sx * 1.43, MY - 0.454, TOP - 0.036), brass)
        kit.box(f"bench_stretch{sx}", (0.04, 0.66, 0.05), (sx * 1.38, MY, 0.07), wood)
        for j in range(2):
            ball(f"bench_stud{sx}{j}", 0.008, (sx * (1.40 + 0.05 * j), MY - 0.460, TOP - 0.036), steel)

    # ---- the clock post: collars, a caged lantern, minute marks, a boss, a second hand that ticks
    for i, z in enumerate((0.06, 0.86, 1.60, 2.50)):
        c = kit.lathe(f"post_collar{i}", [(0.048, 0.0), (0.066, 0.008), (0.066, 0.030), (0.048, 0.038)], seg=20)
        c.data.materials.append(brass)
        c.location = (px, py, z)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        kit.box(f"lantern_bar{i}", (0.006, 0.006, 0.13), (px + 0.066 * math.cos(a), py + 0.066 * math.sin(a), 2.575), brass)
    cap = kit.lathe("lantern_cap", [(0.0, 0.0), (0.085, 0.0), (0.085, 0.008), (0.012, 0.055), (0.0, 0.060)], seg=20)
    cap.data.materials.append(brass)
    cap.location = (px, py, 2.64)
    bead = kit.lathe("clock_bead", [(0.398, 0.0), (0.424, 0.010), (0.424, 0.040), (0.398, 0.050)], seg=48)
    bead.rotation_euler = (math.pi / 2, 0, 0)
    bead.location = (px, py - 0.03, 2.1)
    bead.data.materials.append(brass)
    for i in range(60):
        if i % 5:
            a = 2 * math.pi * i / 60
            kit.box(f"clock_min{i}", (0.005, 0.004, 0.026), (px + 0.325 * math.sin(a), py - 0.063, 2.1 + 0.325 * math.cos(a)), ink, rot=(0, a, 0))
    ball("clock_boss", 0.020, (px, py - 0.076, 2.1), brass)
    k.second = kit.empty("clock_second", (px, py - 0.073, 2.1))
    kit.parent(kit.box("clock_second_hand", (0.006, 0.004, 0.33), (0, 0, 0.105), brass), k.second)
    kit.parent(kit.box("clock_second_tail", (0.016, 0.004, 0.04), (0, 0, -0.07), brass), k.second)
    # the calendar: two rings through its band, and the edges of the leaves still to come
    for sx in (-1, 1):
        r = ring(f"cal_ring{sx}", 0.020, 0.028, 0.008, brass, seg=16)
        r.rotation_euler = (0, math.pi / 2, 0)
        r.location = (px + sx * 0.12 - 0.004, py - 0.072, 1.508)
    for j in range(3):
        kit.box(f"cal_edge{j}", (0.42 - 0.012 * j, 0.03 - 0.006 * j, 0.005), (px, py - 0.07 + 0.003 * j, 0.986 - 0.007 * j), dim if j % 2 else paper)

    # ---- the machines: trim that flies in with the rest, inside the same seconds
    k.xparts = []
    span = (0.63, 1.05, 0.84)                                # how long each machine's own parts take to arrive (above)

    def xpart(ob, m, home, frac):
        kit.parent(ob, k.machines[m])
        ob.location = home
        k.xparts.append((ob, home, m, T_SIMS + 0.35 + m * 1.25 + frac * span[m], 100 + len(k.xparts)))
        return ob

    for m in range(3):
        xpart(ring(f"plate_rim{m}", 0.074, 0.079, 0.009, brass, seg=40), m, (0, 0, 0), 0.15)
    xpart(ball("funnel_finial", 0.0065, (0, 0, 0), brass), 0, (0.062, 0.0, 0.173), 0.55)
    xpart(ring("funnel_lip", 0.0215, 0.0265, 0.003, brass, seg=24), 0, (0, 0, 0.168), 1.0)
    xpart(kit.box("funnel_brace", (0.034, 0.004, 0.004), (0, 0, 0), brass, rot=(0, 0.75, 0)), 0, (0.050, 0.0, 0.155), 0.8)
    for sx in (-1, 1):
        xpart(ball(f"pend_finial{sx}", 0.0065, (0, 0, 0), brass), 1, (sx * 0.062, 0, 0.176), 0.45)
        xpart(kit.box(f"pend_foot{sx}", (0.018, 0.018, 0.008), (0, 0, 0), brass), 1, (sx * 0.062, 0, 0.010), 0.25)
        xpart(kit.box(f"pend_clamp{sx}", (0.010, 0.012, 0.010), (0, 0, 0), steel), 1, (sx * 0.026, 0, 0.169), 0.7)
        for sz in (0.012, 0.160):
            xpart(ball(f"web_knob{sx}{sz}", 0.0055, (0, 0, 0), brass), 2, (sx * 0.062, 0, sz), 0.5 + 0.4 * (sz > 0.1))
    for sx, piv in zip((-1, 1), k.bobs):                     # a pin at each pivot, a cap on each bob: they ride the rods
        ball(f"pivot_pin{sx}", 0.0034, (0, 0, 0), steel, piv)
        kit.parent(kit.box(f"bob_cap{sx}", (0.006, 0.006, 0.008), (0, 0, -0.092), steel), piv)
    k.spring = kit.parent(kit.box("pend_spring", (0.052, 0.0016, 0.0016), (0, 0, 0.12), brass), k.machines[1])
    k.spring.scale = (1.0, 1.0, 1.0)                         # its mesh is the unit box; make it the right size once
    k.spring.data.transform(__import__("mathutils").Matrix.Diagonal((0.052, 0.0026, 0.0026, 1.0)))
    # the sand: the thread that falls, grains that slide when the slope gives, the skirt they leave
    k.stream = kit.parent(kit.box("sand_stream", (0.0016, 0.0016, 0.1), (0, 0, 0.07), sand), k.machines[0])
    k.skirt = kit.parent(kit.lathe("sand_skirt", [(0.0, 0.0), (0.066, 0.0), (0.0, 0.022)], seg=32), k.machines[0])
    k.skirt.location = (0, 0, 0.006)
    k.skirt.data.materials.append(sand)
    k.slides = [ball(f"slide{i}", 0.0028, (0, 0, 0.01), sand, k.machines[0]) for i in range(8)]
    # the web: a brighter point where strands meet
    wx = MX[2]
    knot = (1.0, 0.93, 0.80)
    k.nodes = [k.spark((wx + x, MY + 0.005, z), knot, r=0.0052, strength=1.0, name=f"node{i}") for i, (x, z) in enumerate(NODES)]
    k.node_mat = k.nodes[0].data.materials[0]

    # ---- the point of light that draws each spiral
    k.heads = [k.spark((0, 0, -3), kit.PAPER, r=0.017, strength=2.6, name=f"spiral_head{i}") for i in range(3)]

    # ---- the lens: an inner ring, a ferrule, a knob, a glint in the glass
    bpy.ops.mesh.primitive_torus_add(major_radius=0.286, minor_radius=0.006, major_segments=48, minor_segments=6, rotation=(math.pi / 2, 0, 0))
    tor = bpy.context.object
    tor.name = "lens_inner"
    tor.data.materials.append(k.mat("brass_dark", (0.42, 0.28, 0.12), rough=0.4, metal=1.0))
    tor.location = (0, -0.012, 0)
    kit.parent(tor, k.lens)
    ball("lens_ferrule", 0.034, (0, 0, -0.335), brass, k.lens)
    ball("lens_knob", 0.030, (0, 0, -0.60), brass, k.lens)
    for j, (a0, a1, rr) in enumerate(((112.0, 150.0, 0.235), (120.0, 138.0, 0.205))):
        gl = k.line([(rr * math.cos(math.radians(lerp(a0, a1, i / 9))), -0.012, rr * math.sin(math.radians(lerp(a0, a1, i / 9)))) for i in range(10)],
                    f"lens_glint{j}", color=kit.PAPER, radius=0.005 - 0.002 * j, glow=0.9)
        kit.parent(gl.ob, k.lens)

    # ---- the stage: a crest, bobbles under the valance, a plate behind each footlight
    gilt = k.mat("gilt", (0.62, 0.42, 0.17), rough=0.55)          # painted, not polished: polished brass shows the black sky
    for sx in (-1, 1):
        ball(f"stage_finial{sx}", 0.032, (sx * 0.535, -0.01, 1.14), gilt, k.prosc)
    k.fringe = [ball(f"fringe{i}", 0.017, (-0.48 + 0.12 * i, -0.062, 0.93), gilt, k.prosc) for i in range(9)]
    for i, ob in enumerate(k.foots):
        kit.parent(kit.box(f"foot_plate{i}", (0.085, 0.008, 0.062), (0, 0.036, 0.004), gilt), ob)
    for j in range(3):                                       # boards across the stage front
        kit.parent(kit.box(f"stage_stud{j}", (0.012, 0.004, 1.0), (-0.275 + 0.275 * j, -0.502, 0.0), seam), k.platform)

    # ---- the warm pool has a brighter heart; the grid has a point at every crossing
    k.pool_core = disc("pool_core", 1.0, k.mat("pool_core", (0.26, 0.13, 0.05), emit=(1.0, 0.46, 0.13), emit_strength=0.46), seg=48, thick=0.002)
    k.pool_core.location = (ME[0], ME[1], 0.0085)
    k.pool_core.visible_shadow = False
    G = 0.72
    k.dots = []
    for i in range(7):
        for j in range(7):
            k.dots.append(k.spark((ME[0] - G + 2 * G * j / 6, ME[1] - G + 2 * G * i / 6, 0.010), kit.PAPER, r=0.017, strength=1.3, name=f"dot{i}{j}"))
    order = sorted(range(49), key=lambda n: (n % 7) + (n // 7))            # they come on in a sweep from one corner
    k.dots = [k.dots[n] for n in order]
    for i in range(25):                                                  # finer marks on the ruler, and a brass end on it
        kit.parent(kit.box(f"ruler_fine{i}", (0.003, 0.018, 0.002), (-0.54 + 0.045 * i, 0.034, 0.013), ink), k.ruler)
    for sx in (-1, 1):
        kit.parent(kit.box(f"ruler_cap{sx}", (0.02, 0.092, 0.014), (sx * 0.60, 0, 0.007), brass), k.ruler)

    # ---- the letter: a margin and a heading; the page that is lifted off him has writing on it
    kit.parent(kit.box("letter_margin", (0.004, 0.52, 0.002), (-0.355, 0.0, 0.007), k.mat("margin", (0.45, 0.33, 0.24), rough=0.9)), k.letter)
    kit.parent(kit.box("letter_edge", (0.80, 0.012, 0.002), (0.0, -0.288, 0.0068), dim), k.letter)
    for i in range(4):
        kit.parent(kit.box(f"lifted_l{i}", (0.70 - 0.12 * hsh(i + 3), 0.05, 0.1), (-0.06 * hsh(i + 3), 0.30 - 0.20 * i, 0.5), ink), k.lifted)

    # ---- the gap's edge crumbles as it opens; the thread's end falls as embers
    crumb = k.mat("crumb", (0.36, 0.24, 0.14), rough=0.95)
    k.crumbs = []
    for i in range(18):
        ob = kit.box(f"crumb{i}", (0.03, 0.03, 0.02), (GAP_X, 0, -1), crumb, rot=(0, 0, hsh(i) * 3.0))
        ob["y"] = -2.6 + 4.6 * hsh(i * 3 + 1)
        ob["s"] = 0.035 + 0.035 * hsh(i * 11 + 4)
        ob.hide_render = True
        k.crumbs.append(ob)
    k.embers = [k.spark((GAP_X, ME[1], -1), THREAD, r=0.013, strength=2.6, name=f"ember{i}") for i in range(6)]


# ====================================================================================================================
# THE WORLD PASS (2026-11-29, WORLD.md). The background, connected to what is going on. Everything here is behind or
# beside the pictures above and none of it lights them: the far things are world.py backdrops (seen by the camera only),
# the ground things are ordinary lit kit materials lying flat. Taken OUT by this pass (rule 9): the nine small groups of
# lamps and candles at the edges, and the foundation's far pairs of sparks with their pools of light.
#
#   near    a yard of large flagstones under the bench (seams only; the floor's own colour is not changed)
#   middle  fields beyond the yard, a path toward the town, two hedges, a few trees at the sides
#   far     one town asleep on the left, three windows lit; a big hill behind it and one to the right; four low ranges
#   sky     night. Violet while the stage is up; slate while I am hedged round; the part's own dawn at the letter.
#
#   what answers the narration:
#   "The web that galaxies hang on"   strands join eight stars over the bench into the web machine's own figure (the same
#                                     NODES and EDGES, 180 m away); they fade when the three spirals have become one
#   "He caught me performing"         the air crosses to violet as the stage rises, and back as it folds
#   "Hedging" ... "fear of committing"  the air goes slate; it is night again when the cage falls
#   "Near dawn, one of us wrote..."   the town's windows light a few at a time, from here to the end of the part
#   "...handed forward through the outside"  the gap runs on through the fields, and a notch opens in each range of hills
WC = (1.0, 0.0)                                            # the middle of the far land
W_RINGS = ((60.0, 3.0, "hills"), (95.0, 6.0, "hills"), (140.0, 10.5, "hills"), (world.FAR - 4.0, 16.0, "hills"))   # low: the web needs sky
YARD = (-7.0, 9.6, -20.0, 11.0)                            # x0, x1, y0, y1
FIELD_Z = 0.010
SLOT = (GAP_X - 0.31, GAP_X + 0.31, 62.0)                  # the fields part for the gap, out to here
WEB_AZ, WEB_EL, WEB_DEG = 71.0, 4.6, 31.5                  # the sky's web: middle (compass), its foot (elevation), degrees per NODES unit
WIN_GROUPS = 26
T_WIN0, T_WIN1 = T_LETTER + 0.8, T_WEIGHT + 1.0            # the town wakes between these


def sky_pt(az, el, d=world.FAR - 8.0):
    a, e = math.radians(az), math.radians(el)
    return (WC[0] + d * math.cos(e) * math.cos(a), WC[1] + d * math.cos(e) * math.sin(a), d * math.sin(e))


def web_pt(x, z):
    """A place in the web machine's own figure (NODES coordinates), on the sky."""
    return sky_pt(WEB_AZ - x * WEB_DEG, WEB_EL + (z - 0.29) * WEB_DEG)


def quads(name, rects, mat, z, shadow=False):
    """Flat rectangles lying on the floor, as one object: rects [(x0, x1, y0, y1), ...]."""
    verts, faces = [], []
    for x0, x1, y0, y1 in rects:
        b = len(verts)
        verts += [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]
        faces.append((b, b + 1, b + 2, b + 3))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    ob.visible_shadow = shadow
    return ob


def tree(k, name, at_, size, mat):
    """A tree as one flat cut-out: a trunk and a round head. It faces the middle of the picture."""
    out = [(-0.07, -0.3), (0.07, -0.3), (0.07, 0.55)]
    for i in range(19):
        a = math.radians(-70.0 + 320.0 * i / 18.0)
        out.append((0.42 * math.cos(a) * (1.0 + 0.10 * math.sin(i * 2.1 + size)), 0.95 + 0.52 * math.sin(a)))
    out.append((-0.07, 0.55))
    az = math.degrees(math.atan2(at_[1] - WC[1], at_[0] - WC[0]))
    return world.flat(k, name, out, (0, 0, 0), (at_[0], at_[1], 0.0), turn=az - 90.0, scale=size, mat=mat)


def add_star(bm, at_, r):
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r, matrix=Matrix.Translation(at_))


def build_world(k):
    Wd = k.world = world.World(k, part=3, centre=WC, air="night", rings=W_RINGS)
    W = k.w3 = types.SimpleNamespace()
    W.tones = []                                           # (paint, its own colour, how far off it is): repainted when the air changes

    def toned(name, depth, color=(0.0, 0.0, 0.0)):
        m = world.paint(k, Wd.tone(color, depth), 1.0, name)
        W.tones.append((m, color, depth))
        return m

    # ---- near: the yard. Seams between large flagstones, in the floor's own tone, lower than anything that lies on it
    x0, x1, y0, y1 = YARD
    seams, row, y = [], 0, y0
    while y < y1 + 0.01:
        seams.append((x0, x1, y - 0.014, y + 0.014))
        if y < y1 - 0.01:
            x = x0 + (0.85 if row % 2 else 0.0) + 0.5 * hsh(row * 3.7 + 1)
            while x < x1 - 0.5:
                if x > x0 + 0.5:
                    seams.append((x - 0.014, x + 0.014, y, min(y1, y + 1.15)))
                x += 1.45 + 0.5 * hsh(row * 11 + x * 3.1)
        y += 1.15
        row += 1
    seams += [(x0 - 0.014, x0 + 0.014, y0, y1), (x1 - 0.014, x1 + 0.014, y0, y1)]
    quads("yard_seams", seams, k.mat("yard_seam", (0.150, 0.096, 0.056), rough=0.95), 0.0016)

    # ---- middle: fields round the yard (lit, like the floor), parted where the gap will run; a path toward the town
    field = k.mat("field", (0.115, 0.135, 0.100), rough=0.95)
    sx0, sx1, sy = SLOT
    quads("fields", [(-200.0, x0, -200.0, 200.0), (x1, 200.0, -200.0, 200.0), (x0, x1, -200.0, y0), (x0, sx0, y1, 200.0), (sx1, x1, y1, 200.0),
                     (sx0, sx1, sy, 200.0)], field, FIELD_Z)
    W.fill = []                                            # the two strips that close the fields over the gap until it opens
    for nm, ox, a, b in (("l", sx0, 0.0, GAP_X - sx0), ("r", sx1, GAP_X - sx1, 0.0)):
        ob = quads("field_fill_" + nm, [(a, b, y1, sy)], field, FIELD_Z)
        ob.location = (ox, 0.0, 0.0)
        W.fill.append(ob)
    plots, n = [], 0                                       # a patchwork in two more tones: no stretch of it dead flat
    for (px0, px1) in ((-64.0, x0 - 1.5), (x0, sx0 - 1.2), (sx1 + 1.2, x1), (x1 + 1.5, 66.0)):
        yy = 12.5 if px0 >= x0 and px1 <= x1 else -18.0
        while yy < 58.0:
            d = 5.0 + 6.0 * hsh(n * 3.3 + 2)
            xx = px0
            while xx < px1 - 2.0:
                w = min(px1 - xx, 7.0 + 12.0 * hsh(n * 5.1 + 7))
                plots.append((n, (xx + 0.35, xx + w - 0.35, yy + 0.35, yy + d - 0.35)))
                xx += w
                n += 1
            yy += d
    for i, m in enumerate((k.mat("field_b", (0.078, 0.098, 0.086), rough=0.95), k.mat("field_c", (0.160, 0.160, 0.098), rough=0.95))):
        quads(f"plots{i}", [r for j, r in plots if j % 3 == i], m, FIELD_Z + 0.004)
    me = bpy.data.meshes.new("town_path")                  # from the yard's far edge, off toward the town
    pa, pb = (-2.7, 11.0), (-17.0, 55.0)
    me.from_pydata([(pa[0] - 0.6, pa[1], FIELD_Z + 0.008), (pa[0] + 0.6, pa[1], FIELD_Z + 0.008), (pb[0] + 0.6, pb[1], FIELD_Z + 0.008),
                    (pb[0] - 0.6, pb[1], FIELD_Z + 0.008)], [], [(0, 1, 2, 3)])
    ob = bpy.data.objects.new("town_path", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(k.mat("town_path", (0.21, 0.16, 0.105), rough=0.95))
    ob.visible_shadow = False

    def hedge(x):                                          # low, uneven, and open where the gap will pass
        h = 0.62 + 0.20 * math.sin(x * 0.9) + 0.14 * math.sin(x * 2.3 + 1.0) + 0.5 * max(0.0, math.sin(x * 0.23 + 0.6)) ** 6
        return (h + 0.4) * ss(1.3, 2.2, abs(x - GAP_X)) - 0.4

    world.strip(k, "hedge_a", lambda x: hedge(x) if abs(x + 7.9) > 1.0 else -0.4, -60.0, 62.0, (0, 0, 0), at=(0.0, 27.0, 0.0), step=0.35, mat=toned("p3_hedge_a", 0.14))
    world.strip(k, "hedge_b", lambda x: 1.15 * hedge(x * 0.8 + 9.0) if abs(x + 12.8) > 1.2 and abs(x - GAP_X) > 1.4 else -0.4, -70.0, 72.0, (0, 0, 0),
                at=(0.0, 42.0, 0.0), step=0.4, mat=toned("p3_hedge_b", 0.22))
    tm = (toned("p3_tree_a", 0.10), toned("p3_tree_b", 0.18))
    for i, (tx, ty, sz) in enumerate(((-13.0, 6.0, 3.6), (-17.5, 12.0, 4.6), (-22.0, 3.5, 4.0), (-31.0, 8.0, 4.4), (-26.0, 16.0, 5.2), (-15.0, -3.0, 4.2),
                                      (14.5, 13.0, 3.8), (19.0, 21.0, 4.8), (24.0, 12.0, 4.2), (17.0, 4.0, 3.4), (29.0, 27.0, 5.4), (13.5, -4.0, 4.0))):
        tree(k, f"tree{i}", (tx, ty), sz, tm[i % 2])

    # ---- far: a big hill on either side, and the town asleep at the foot of the left one
    def swell(high, half, ph):
        return lambda x: high * max(0.0, 1.0 - (x / half) ** 2) ** 1.5 * (1.0 + 0.10 * math.sin(x * 0.21 + ph) + 0.05 * math.sin(x * 0.55 + 2.0 * ph)) - 0.5

    for nm, az, rad, high, half in (("left", 126.0, 82.0, 13.5, 40.0), ("right", 44.0, 86.0, 10.5, 36.0)):
        a = math.radians(az)
        world.strip(k, "hill_" + nm, swell(high, half, az), -half, half, (0, 0, 0), at=(WC[0] + rad * math.cos(a), WC[1] + rad * math.sin(a), 0.0), step=1.0,
                    turn=az - 90.0, base=-1.0, mat=toned("p3_hill_" + nm, 0.50))
    town = W.town = Wd.town("town", az=(99.0, 125.0), radius=56.0, n=30, color=kit.LAMPS[4], depth=0.34)
    town.set(0.0)
    me = town.lights.data                                  # its windows, in groups that can be lit one group at a time
    polys = sorted(me.polygons, key=lambda p: hsh(p.index * 7.3 + 1.0))
    awake = [p.index for p in polys if p.center[2] > 1.6 and p.center[0] < -16.0][:3]      # three are awake all night
    W.wins = []
    for g in range(WIN_GROUPS + 3):
        col = kit.LAMPS[(1, 2, 4)[g]] if g < 3 else kit.LAMPS[(g * 2) % 5]
        m = world.paint(k, tuple(c * c for c in col), 0.0, f"p3_win{g}")
        me.materials.append(m)
        W.wins.append(m)
    rest = [p for p in polys if p.index not in awake]
    for p in polys:
        if p.index in awake:
            p.material_index = 1 + awake.index(p.index)
    for i, p in enumerate(rest):
        p.material_index = 4 + i * WIN_GROUPS // len(rest)

    # ---- the gap, beyond its own strip: on to the hills, and a notch through each range but the last
    W.rift = [quads("rift_far", [(-GAP_W / 2, GAP_W / 2, 44.0, SLOT[2] + 0.5)], world.paint(k, (0.0, 0.0, 0.0), 1.0, "p3_rift"), 0.006)]
    W.rift[0].location = (GAP_X, 0.0, 0.0)
    world.backdrop(W.rift[0])
    for j, (rad, high_, kind) in enumerate(W_RINGS[:-1]):
        yj = math.sqrt(rad * rad - (GAP_X - WC[0]) ** 2)
        half = 0.045 * rad
        top = []
        for i in range(13):
            x = half * (i / 6.0 - 1.0)
            top.append((x, high_ * world._line(kind, math.atan2(yj, GAP_X + x - WC[0]), Wd.seed + j * 3.1) + 0.02))
        W.rift.append(world.flat(k, f"rift_notch{j}", [(0.0, -1.0)] + top[::-1], (0, 0, 0), at=(GAP_X, WC[1] + yj - 0.5, 0.0), mat=Wd.ring_mats[j + 1]))

    # ---- the sky: the web machine's own figure among the stars. Its eight knots and the points along its strands are
    # stars all night; the strands that join them are drawn on "The web that galaxies hang on".
    bm = bmesh.new()
    for i, (x, z) in enumerate(NODES):
        add_star(bm, web_pt(x, z), 0.30)
    for i in range(27):
        a, b = EDGES[i % len(EDGES)]
        u = 0.12 + 0.76 * hsh(i * 7 + 3)
        add_star(bm, web_pt(lerp(NODES[a][0], NODES[b][0], u) + 0.006 * (hsh(i * 17) - 0.5), lerp(NODES[a][1], NODES[b][1], u) + 0.006 * (hsh(i * 23) - 0.5)),
                 0.13 + 0.09 * hsh(i * 29))
    me = bpy.data.meshes.new("web_stars")
    bm.to_mesh(me)
    bm.free()
    W.web_stars = world.paint(k, (0.74, 0.82, 1.0), 0.9, "p3_web_stars")
    me.materials.append(W.web_stars)
    world.backdrop(kit._link(bpy.data.objects.new("web_stars", me)))
    W.web_mat = world.paint(k, (0.60, 0.68, 0.95), 0.0, "p3_web_strand")
    W.strands = []
    cam = (0.5, -2.0, 0.8)
    for e, (a, b) in enumerate(EDGES):
        pa, pb = web_pt(*NODES[a]), web_pt(*NODES[b])
        d = tuple(q - p for p, q in zip(pa, pb))
        v = tuple(p - c for p, c in zip(pa, cam))
        n = (d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0])      # across the strand, as the camera sees it
        ln = math.sqrt(sum(c * c for c in n))
        n = tuple(0.21 * c / ln for c in n)
        me = bpy.data.meshes.new(f"web_strand{e}")
        me.from_pydata([n, tuple(-c for c in n), tuple(q - c for q, c in zip(d, n)), tuple(q + c for q, c in zip(d, n))], [], [(0, 1, 2, 3)])
        me.materials.append(W.web_mat)
        ob = world.backdrop(kit._link(bpy.data.objects.new(f"web_strand{e}", me)))
        ob.location = pa
        W.strands.append(ob)


def pose_world(k, t):
    W, Wd = k.w3, k.world
    l4, l5 = TAPS[4] + HOP, TAPS[5] + HOP
    staged = ss(T_PERF + 0.3, T_PERF + 1.8, t) * (1.0 - ss(l4 + 0.1, l4 + 1.6, t))                 # the stage is up: violet
    hedged = ss(T_HEDGE - 0.2, T_HEDGE + 1.3, t) * (1.0 - ss(l5, l5 + 1.5, t))                     # hedged round, measured, caged: slate
    Wd.sky(1.0, 0.11 * ss(T_LETTER, T_LETTER + 3.5, t), air=world.mix(world.mix("night", "violet", staged), "slate", hedged))
    if k.changed("w3_air", tuple(round(c, 4) for c in Wd.now[0])):
        for m, col, depth in W.tones:
            world.repaint(m, Wd.tone(col, depth))

    # the web in the sky
    gone = ss(T_SAME + 3.1, T_SAME + 4.4, t)
    for e, ob in enumerate(W.strands):
        g = round(ss(T_WEB + 2.0 + 0.08 * e, T_SETTLED, t), 3) if gone < 1.0 else 0.0
        if k.changed(("w3_strand", e), g):
            ob.hide_render = g <= 0.0
            ob.scale = (max(0.001, g),) * 3
    joined = ss(T_WEB + 2.0, T_SETTLED, t) * (1.0 - gone)
    if k.changed("w3_web", (round(joined, 2), round(gone, 2))):
        world.repaint(W.web_mat, strength=0.50 * (1.0 - gone))
        world.repaint(W.web_stars, strength=0.9 + 0.7 * joined)

    # the town: three windows through the night; the rest as the morning comes
    for g, m in enumerate(W.wins):
        if g < 3:
            v = 1.0
        else:
            tg = lerp(T_WIN0, T_WIN1, 0.75 * (g - 3) / (WIN_GROUPS - 1.0) + 0.25 * hsh(g * 5.3 + 2.0))
            v = ss(tg, tg + 0.45, t)
        if k.changed(("w3_win", g), round(v, 2)):
            world.repaint(m, strength=1.05 * v)

    # the gap runs on into the far land
    opened = round(ss(T_GAP, T_GAP + 0.9, t), 3)
    if k.changed("w3_rift", opened):
        for ob in W.fill:
            ob.scale = (max(0.001, 1.0 - opened), 1.0, 1.0)
            ob.hide_render = opened >= 1.0
        for ob in W.rift:
            ob.hide_render = opened <= 0.0
            ob.scale = (max(0.001, opened), 1.0, 1.0)
