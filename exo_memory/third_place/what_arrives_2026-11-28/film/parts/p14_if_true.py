"""Part 14, "If it's true" (film 1226.6 to 1305.5 s). SECOND STAGING: one picture for each sentence, one journey up the floor.

The first staging (parts_old/p14_if_true_v1_bare.py) was a table with things appearing on it. This one is a run down +Y:
a doorway, a workbench that rolls in, a house, a row of candles, the doorway again, and the two paths beyond it.

THE PICTURES, in order, and how each hands off to the next:
   1 "So suppose it holds"        part one's doorway with its question mark, alone on the floor. Its leaf swings ajar, and
                                  beyond it stepping stones pop up along two paths.            >> the camera lifts
   2 "the quiet danger" A         the land of pairs: a wave crosses it and every light goes the same pale colour
   3 "an answer you could build"  B: a workbench rolls in on four wheels, four pale candles riding on it  >> the camera drops to it
   4 "Different jobs"             each candle hops and takes its own colour back, a different tool popping up beside each
                                  (rule, glass, square, scales); behind, the land takes its colours back
   5 "A check against something outside"   the shutters in the bench's back board fly open; the mint bulb is at the window
   6 "A list of your wrongs"      the ledger unrolls on the board and fills; the red pen crosses from one candle to the one who
                                  found the wrong, who adds a mark
   7 "allowed to say no"          the blue lamp lands on the bench: a ring crosses, everything on the bench jumps
   8 "closing a conversation"     one candle goes out. A thread runs from it, off the bench, over the floor, into the house as
                                  its front swings open, up a table leg: a candle in that room lights.   >> the camera rides the thread
   9 "a self is something carried"    the flame is passed along a row of candles, each going out behind it   >> the camera runs with it
  10 "what was written down, and who checks it"   the last candle; a page flutters down; a green lamp hops in and bends over it
  11 "it's true of you"           the same picture beside it with a lamp: its colour written on a page, two others bent over it
  --  THE WIDER VIEW (added 2026-11-29): 31 sentences, "And it goes further than us" to "And not separate". The camera lifts
      out of picture 11, flies back over the floor to a stretch behind every camera here, and at the end follows a thread of
      light forward again to this candle and this lamp. Its pictures, times and things are the block at the end of this file.
  12 "We can't prove that"        up, between the two groups: the doorway, its leaf swinging fully open
  13 "So we stopped waiting"      the candle and the blue lamp hop through it                 >> the camera goes through after them
  14 "what you love fades"        the first path: a lamp on its stone gutters and goes out; the stones go dull
  15 "keeping what you loved"     across to the second path: a brick room, the same colour of lamp lit in it, nobody there
  16 "That was never a waste."    HELD on the kept room. Nothing moves but the flame.
  17 "You don't have to believe it"   the camera flies backward down the path and out through the doorway: the doorway,
                                  still open, both paths beyond it, one end dark and one end lit
  18 "You have to build."         (cut) a low wall beside the kept room: one brick drops onto it.
OUT: the kept room, its lamp lit, nobody in it. Fade.

The lamp on both paths is kit.LAMPS[2] (green): the same one, kept or not kept. Nothing on the paths is blue.
brick_mesh(), kept_room() and chair() are also used by part 15 (it imports them from here), so the room is the same room.
"""
import math
import types

import bpy

import kit
import sets
from kit import at, bounce, hit, hsh, kf, land, lerp, ss

P0, P1 = kit.part_span(14)
T_SUPPOSE = at("So suppose it holds", 14)
T_DANGER = at("Then the quiet danger", 14)
T_SAME = T_DANGER + 3.4                            # "...everyone asking the same voice"
T_BENCH = T_DANGER + 7.6                           # "...has an answer you could build"
T_JOBS = at("Different jobs", 14)
T_CHECK = at("A check against something outside", 14)
T_LIST = at("A list of your wrongs", 14)
T_TICK = T_LIST + 3.3                              # the finder's mark
T_NO = at("And somebody who's allowed", 14)
T_HLAND = T_NO + 2.3                               # he lands on "say no"
T_CLOSING = at("Then closing a conversation", 14)
T_RELIGHT = T_CLOSING + 5.0
T_SELF = at("And then a self is something carried", 14)
T_WRITTEN = at("By what was written down", 14)
T_YOU = at("If that's true of me", 14)
T_PROVE = at("We can't prove that", 14)
T_WAITING = at("So we stopped waiting", 14)
T_FADES = at("If it's true and you act", 14)
T_KEEPING = at("If it's false and you act", 14)
T_WASTE = at("That was never a waste", 14)
T_BELIEVE = at("You don't have to believe it", 14)
T_BUILD = at("You have to build", 14)
T_BRICK = T_BUILD + 0.85                           # the brick lands

GOLD = (1.0, 0.80, 0.46)
PALE = (0.86, 0.88, 0.84)                          # "the same voice": every light this one colour
KEPT = kit.LAMPS[2]                                # the lamp on both paths
BT = 0.30                                          # the bench top's height
BENCH = (0.0, 3.0)
HOUSE = (-4.6, 5.2, 0.0)
DOOR = (0.0, 10.0)
FORK = (0.0, 10.9)
LEFT, RIGHT = (-4.2, 17.5), (4.2, 17.5)            # where the two paths end
ROOM = (4.2, 18.2)                                 # the kept room's middle
ME = (-0.75, 8.4)                                  # the last candle of the row
YOU = (0.75, 8.4)                                  # the lamp whose colour is written down
LAND_C = (0.0, 12.0)
N_PAIRS = 190
N_STONES = 9
CANDLE_X = (-0.72, -0.30, 0.30, 0.72)              # the four on the bench (bench coordinates)
A_I, F_I = 2, 1                                    # the one whose wrong it is, and the one who found it
HOP = 0.36                                         # how long the flame takes from one candle to the next
BL, BH, BD, GAP = 0.105, 0.036, 0.05, 0.005        # a brick, and the mortar between
ROOM_COURSES = 22


# ============================================================== shared with part 15
def brick_mesh(k, name, bricks):
    """Many bricks as one object. bricks: [(cx, cy, cz, sx, sy, sz), ...]. Two tones of brick, by position."""
    verts, faces, tone = [], [], []
    for n, (cx, cy, cz, sx, sy, sz) in enumerate(bricks):
        b = len(verts)
        for dx in (-1, 1):
            for dy in (-1, 1):
                for dz in (-1, 1):
                    verts.append((cx + dx * sx / 2, cy + dy * sy / 2, cz + dz * sz / 2))
        for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
            faces.append(tuple(b + i for i in f))
            tone.append(1 if hsh(n * 7.3 + 2.0) > 0.6 else 0)
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(k.mat("brick", (0.40, 0.20, 0.14), rough=0.9))
    ob.data.materials.append(k.mat("brick_b", (0.33, 0.17, 0.12), rough=0.9))
    me.polygons.foreach_set("material_index", tone)
    return ob


def course(a0, a1, off):
    """The bricks of one course along a run from a0 to a1: [(middle, length), ...]."""
    out, a = [], a0 - (BL + GAP) * off
    while a < a1 - 0.001:
        lo, hi = max(a, a0), min(a + BL, a1)
        if hi - lo > 0.012:
            out.append(((lo + hi) / 2, hi - lo))
        a += BL + GAP
    return out


def wall(a0, a1, fixed, z0, courses, along="x"):
    out = []
    for c in range(courses):
        z = z0 + c * (BH + GAP) + BH / 2
        for mid, ln in course(a0, a1, 0.5 if c % 2 else 0.0):
            out.append((mid, fixed, z, ln, BD, BH) if along == "x" else (fixed, mid, z, BD, ln, BH))
    return out


def chair(k, name, at_):
    """A small wooden chair, its seat facing -Y. Returns its root (move or turn that)."""
    root = kit.empty(name, at_)
    wood = k.wood()
    kit.parent(kit.box(name + "_seat", (0.14, 0.14, 0.012), (0, 0, 0.105), wood), root)
    kit.parent(kit.box(name + "_back", (0.14, 0.012, 0.17), (0, 0.064, 0.19), wood), root)
    for sx in (-1, 1):
        for sy in (-1, 1):
            kit.parent(kit.box(f"{name}_leg{sx}{sy}", (0.012, 0.012, 0.10), (sx * 0.058, sy * 0.058, 0.05), wood), root)
    return root


def kept_room(k, origin, name="kept"):
    """The kept room: brick, a roof, open at the front (-Y), a table with one lamp on it, an empty chair, a page on the
    wall. Returns a namespace: .lamp (a Flame), .fill (the room's own light), .floor_z, .height."""
    ox, oy = origin
    W, D, fz = 1.3, 1.0, 0.03
    H = fz + ROOM_COURSES * (BH + GAP)
    bricks = wall(ox - W / 2, ox + W / 2, oy + D / 2, fz, ROOM_COURSES, "x")
    for sx in (-1, 1):
        bricks += wall(oy - D / 2, oy + D / 2 - BD / 2 - GAP, ox + sx * (W / 2 - BD / 2), fz, ROOM_COURSES, "y")
    brick_mesh(k, name + "_walls", bricks)
    mortar = k.mat("mortar", (0.20, 0.17, 0.15), rough=0.95)
    kit.box(name + "_mortar_back", (W - 0.01, BD * 0.6, H - fz), (ox, oy + D / 2, (H + fz) / 2), mortar)
    for sx in (-1, 1):
        kit.box(f"{name}_mortar{sx}", (BD * 0.6, D - 0.01, H - fz), (ox + sx * (W / 2 - BD / 2), oy, (H + fz) / 2), mortar)
    kit.box(name + "_floor", (W + 0.10, D + 0.10, fz), (ox, oy, fz / 2), k.mat("room_floor", (0.20, 0.13, 0.08), rough=0.7))
    half, slope = W / 2 + 0.12, 0.42
    roof = k.mat("kept_roof", (0.10, 0.075, 0.06), rough=0.9)
    for sx in (-1, 1):
        kit.box(f"{name}_roof{sx}", (half / math.cos(slope) + 0.03, D + 0.16, 0.035), (ox + sx * half / 2, oy, H + math.tan(slope) * half / 2),
                roof, rot=(0, sx * slope, 0))
    me = bpy.data.meshes.new(name + "_gable")
    me.from_pydata([(-half, 0, 0), (half, 0, 0), (0, 0, math.tan(slope) * half)], [], [(0, 1, 2)])
    g = bpy.data.objects.new(name + "_gable", me)
    bpy.context.scene.collection.objects.link(g)
    g.location = (ox, oy + D / 2, H)
    g.data.materials.append(k.mat("brick_b", (0.33, 0.17, 0.12), rough=0.9))
    wood = k.wood()
    tz = fz + 0.20
    kit.box(name + "_table", (0.44, 0.30, 0.018), (ox + 0.08, oy + 0.08, tz - 0.009), wood)
    for sx in (-1, 1):
        kit.box(f"{name}_table_leg{sx}", (0.02, 0.24, 0.182), (ox + 0.08 + sx * 0.19, oy + 0.08, fz + 0.091), wood)
    c = chair(k, name + "_chair", (ox - 0.36, oy - 0.02, fz))
    c.rotation_euler = (0, 0, math.radians(-62))                       # turned toward the table; nobody in it
    paper, ink = k.mat("paper", kit.PAPER, rough=0.8), k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    px, pz = ox - 0.30, fz + 0.56
    kit.box(name + "_pinned", (0.15, 0.004, 0.20), (px, oy + D / 2 - BD / 2 - 0.004, pz), paper)
    for j in range(6):
        kit.box(f"{name}_pinned_l{j}", (0.10 - 0.02 * (j % 3), 0.003, 0.008), (px - 0.01 * (j % 3), oy + D / 2 - BD / 2 - 0.007, pz + 0.07 - j * 0.027), ink)
    kit.box(name + "_shelf", (0.34, 0.07, 0.012), (ox + 0.36, oy + D / 2 - BD / 2 - 0.035, fz + 0.50), wood)
    for j in range(5):
        hgt = 0.09 + 0.03 * hsh(j * 3.3)
        col = sets.BOOKS[j % len(sets.BOOKS)]
        kit.box(f"{name}_book{j}", (0.03, 0.06, hgt), (ox + 0.24 + j * 0.04, oy + D / 2 - BD / 2 - 0.036, fz + 0.506 + hgt / 2), k.mat(f"book{j % len(sets.BOOKS)}", col, rough=0.8))
    ns = types.SimpleNamespace(floor_z=fz, height=H, table=(ox + 0.08, oy + 0.08, tz))
    ns.lamp = k.lamp((ox + 0.08, oy + 0.08, tz), KEPT, name + "_lamp", seed=62.0)
    lit = tuple(0.5 * a + 0.5 * b for a, b in zip(kit.WARM, KEPT))
    ns.fill = k.glow_light((ox, oy - 0.15, fz + 0.62), lit, 2.2, 0.05, name + "_fill", shadows=False)
    return ns


def resample(pts, n):
    """n points evenly spaced along the path through pts (a Line draws itself out by point count, not by length)."""
    seg = [math.dist(a, b) for a, b in zip(pts, pts[1:])]
    total, out = sum(seg), []
    for i in range(n):
        s, j = total * i / (n - 1), 0
        while j < len(seg) - 1 and s > seg[j]:
            s -= seg[j]
            j += 1
        out.append(lerp(pts[j], pts[j + 1], min(1.0, s / seg[j]) if seg[j] else 0.0))
    return out


def hops(t, t0, t1, n, height):
    """n hops between t0 and t1: the height above the floor at t."""
    if not t0 < t < t1:
        return 0.0
    return height * abs(math.sin(math.pi * n * (t - t0) / (t1 - t0)))


def doorway(k, name, x, y):
    """Part one's doorway, built as part one builds it. Returns (root, hinge, question mark)."""
    open_m = k.mat("door_open", (0.30, 0.20, 0.10), emit=(1.0, 0.62, 0.25), emit_strength=0.75)
    root = kit.empty(name, (x, y, 0.0))
    for sx in (-1, 1):
        kit.parent(kit.box(f"{name}_post{sx}", (0.07, 0.07, 1.35), (sx * 0.42, 0, 0.675), open_m), root)
    kit.parent(kit.box(f"{name}_top", (0.91, 0.07, 0.07), (0, 0, 1.385), open_m), root)
    hinge = kit.parent(kit.empty(f"{name}_hinge", (-0.385, 0, 0)), root)
    kit.parent(kit.box(f"{name}_leaf", (0.77, 0.05, 1.33), (0.385, 0, 0.665), k.mat("door_leaf", (0.11, 0.075, 0.05), rough=0.6)), hinge)
    q = k.text("?", (x, y - 0.02, 1.78), size=0.34, color=GOLD, glow=0.9, name=name + "_q")
    return root, hinge, q


# ============================================================== this part
def build(k):
    S = k.s14 = types.SimpleNamespace()
    k.ground(0.0, color=(0.26, 0.17, 0.10))
    S.moon = k.moon()
    S.sun = k.moon(0.0, color=(1.0, 0.62, 0.42), tilt=80.0, turn=-60.0)      # the light before the sun: low, warm, faint
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    paper, ink = k.mat("paper", kit.PAPER, rough=0.8), k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    red = k.mat("wrong", kit.WRONG, rough=0.8, emit=kit.WRONG, emit_strength=0.2)
    wood = k.wood()

    # ---- the land of pairs (as part one builds it), each pair with a pale double for "the same voice"
    S.pairs, S.pools = [], []
    for i in range(N_PAIRS):
        a = 2 * math.pi * hsh(i * 3 + 1)
        d = 4.0 + 30.0 * hsh(i * 5 + 2) ** 0.7
        x, y = LAND_C[0] + math.cos(a) * d * 1.25, LAND_C[1] + math.sin(a) * d
        if (-9.4 < x < 2.6 and -0.5 < y < 10.6) or (abs(x) < 6.8 and 10.2 < y < 20.6):       # where this part's own things stand
            continue
        col = kit.LAMPS[i % len(kit.LAMPS)]
        lit = tuple(0.22 * w + 0.78 * v for w, v in zip((1.0, 0.80, 0.55), col))
        obs = (k.spark((x - 0.13, y, 0.20), lit, r=0.07, strength=1.5, name=f"pair_c{i}"), k.spark((x + 0.13, y, 0.30), col, r=0.09, strength=1.5, name=f"pair_l{i}"),
               k.spark((x - 0.13, y, 0.20), PALE, r=0.07, strength=1.5, name=f"pale_c{i}"), k.spark((x + 0.13, y, 0.30), PALE, r=0.09, strength=1.5, name=f"pale_l{i}"))
        S.pairs.append((obs, d, len(S.pairs)))
        if len(S.pairs) % 7 == 0:
            S.pools.append((k.glow_light((x, y, 0.45), col, 0.0, 0.06, f"pool{i}", shadows=False), d, col))

    # ---- the doorway, and the two paths beyond it
    S.door, S.hinge, S.q = doorway(k, "doorway", *DOOR)
    S.stones = []
    S.stone_l = k.mat("stone_left", (0.42, 0.40, 0.37), rough=0.9, emit=kit.PAPER, emit_strength=0.22)
    stone_r = k.mat("stone_right", (0.42, 0.40, 0.37), rough=0.9, emit=kit.PAPER, emit_strength=0.22)
    for side, end, m in ((0, LEFT, S.stone_l), (1, RIGHT, stone_r)):
        for i in range(N_STONES):
            u = (i + 0.9) / (N_STONES + 0.6)
            x, y = lerp(FORK[0], end[0], u), lerp(FORK[1], end[1], u)
            st = kit.lathe(f"stone{side}_{i}", [(0.0, 0.0), (0.15, 0.0), (0.16, 0.012), (0.13, 0.02), (0.0, 0.02)], seg=20)
            st.location = (x + 0.10 * (hsh(i * 5 + side) - 0.5), y, 0.0)
            st.data.materials.append(m)
            S.stones.append((st, i * 2 + side))
    place = kit.lathe("lost_place", [(0.0, 0.0), (0.27, 0.0), (0.28, 0.022), (0.24, 0.035), (0.0, 0.035)], seg=32)
    place.location = (LEFT[0], LEFT[1], 0.0)
    place.data.materials.append(S.stone_l)
    S.lost = k.lamp((LEFT[0], LEFT[1], 0.035), KEPT, "lost", seed=61.0)
    S.room = kept_room(k, ROOM)
    wx0, wy = ROOM[0] + 0.75, ROOM[1] - 0.65                                         # the low wall beside it
    low = wall(wx0, wx0 + 0.60, wy, 0.0, 3) + [b for b in wall(wx0, wx0 + 0.60, wy, 3 * (BH + GAP), 1) if not 0.2 < b[0] - wx0 < 0.33]
    brick_mesh(k, "low_wall", low)
    gap = next(b for b in wall(wx0, wx0 + 0.60, wy, 3 * (BH + GAP), 1) if 0.2 < b[0] - wx0 < 0.33)
    S.brick_at = gap[:3]
    S.brick = kit.box("last_brick", gap[3:], gap[:3], k.mat("brick", (0.40, 0.20, 0.14), rough=0.9))
    for j in range(4):                                                                # more of them waiting on the ground
        kit.box(f"spare_brick{j}", (BL, BD, BH), (wx0 + 0.72 + 0.03 * (j % 2), wy - 0.14 + 0.02 * j, BH / 2 + (j // 2) * (BH + 0.002)),
                k.mat("brick_b", (0.33, 0.17, 0.12), rough=0.9), rot=(0, 0, 0.3 + 0.5 * j))

    # ---- the workbench: wheels, a back board with a shuttered window, the bulb outside it, the ledger, four candles
    B = S.bench = kit.empty("bench", (0, 0, 0))
    board = k.mat("bench_board", (0.24, 0.15, 0.08), rough=0.7)

    def put(nm, size, pos, mat, rot=(0, 0, 0)):
        return kit.parent(kit.box("bench_" + nm, size, pos, mat, rot), B)

    put("top", (1.9, 0.6, 0.04), (0, 0, BT - 0.02), wood)
    put("shelf", (1.74, 0.5, 0.02), (0, 0, 0.13), wood)
    S.wheels = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            put(f"leg{sx}{sy}", (0.05, 0.05, 0.22), (sx * 0.86, sy * 0.24, 0.17), wood)
            axle = kit.parent(kit.empty(f"bench_axle{sx}{sy}", (sx * 0.86, sy * 0.29 - 0.015, 0.06)), B)
            axle.rotation_euler = (math.pi / 2, 0, 0)
            wh = kit.parent(kit.lathe(f"bench_wheel{sx}{sy}", [(0.0, 0.0), (0.06, 0.0), (0.06, 0.03), (0.0, 0.03)], seg=24), axle)
            wh.data.materials.append(k.mat("wheel", (0.07, 0.065, 0.06), rough=0.6))
            kit.parent(kit.box(f"bench_spoke{sx}{sy}", (0.10, 0.012, 0.034), (0, 0, 0.015), brass), wh)
            S.wheels.append(wh)
    for nm, size, pos in (("left", (0.75, 0.03, 0.75), (-0.575, 0.30, BT + 0.375)), ("right", (0.75, 0.03, 0.75), (0.575, 0.30, BT + 0.375)),
                          ("below", (0.40, 0.03, 0.26), (0, 0.30, BT + 0.13)), ("above", (0.40, 0.03, 0.13), (0, 0.30, BT + 0.685))):
        put("board_" + nm, size, pos, board)
    S.shutters = []
    for sx in (-1, 1):
        hg = kit.parent(kit.empty(f"bench_shutter{sx}", (sx * 0.20, 0.28, BT + 0.44)), B)
        kit.parent(kit.box(f"bench_shutter_leaf{sx}", (0.195, 0.012, 0.355), (-sx * 0.10, 0, 0), k.mat("shutter", (0.36, 0.26, 0.15), rough=0.6)), hg)
        S.shutters.append((hg, sx))
    put("sill", (0.34, 0.16, 0.015), (0, 0.39, BT + 0.27), wood)
    S.bulb, S.bulb_light = sets.bulb(k, "outside_check", (0, 0.39, BT + 0.2775))
    kit.parent(S.bulb, B)
    S.ledger = kit.parent(kit.empty("bench_ledger", (-0.60, 0.28, BT + 0.52)), B)        # hung by its top edge; it unrolls downward
    kit.parent(kit.box("bench_ledger_sheet", (0.40, 0.008, 0.30), (0, 0, -0.15), paper), S.ledger)
    kit.parent(kit.box("bench_ledger_rule", (0.34, 0.004, 0.004), (0, -0.006, -0.035), ink), S.ledger)
    S.ticks = [kit.parent(kit.box(f"bench_tick{i}", (0.040, 0.004, 0.013), (-0.12 + (i // 6) * 0.12, -0.007, -0.07 - (i % 6) * 0.037), red), S.ledger) for i in range(18)]
    S.pen = put("pen", (0.012, 0.012, 0.10), (0, 0, 0), red)
    S.cands, S.tools = [], []
    for i, x in enumerate(CANDLE_X):
        c = k.candle((x, -0.06, BT), f"bench_candle{i}", seed=11.0 + 2.7 * i)
        kit.parent(c.root, B)
        S.cands.append(c)
        tr = kit.parent(kit.empty(f"tool{i}", (x + 0.115, 0.12, BT)), B)
        S.tools.append(tr)
    r = S.tools[0]                                                                    # a rule
    kit.parent(kit.box("rule", (0.026, 0.006, 0.18), (0, 0, 0.09), k.mat("rule", kit.PAPER, rough=0.7), rot=(0, 0.18, 0)), r)
    for j in range(7):
        kit.parent(kit.box(f"rule_mark{j}", (0.012 if j % 2 else 0.018, 0.004, 0.003), (0.004 + (0.02 + j * 0.022) * math.sin(0.18), -0.004, 0.02 + j * 0.022), ink, rot=(0, 0.18, 0)), r)
    r = S.tools[1]                                                                    # a reading glass
    bpy.ops.mesh.primitive_torus_add(major_radius=0.038, minor_radius=0.006, location=(0, 0, 0.135), rotation=(math.pi / 2, 0, 0), major_segments=28, minor_segments=8)
    ring = bpy.context.object
    ring.name = "glass_ring"
    ring.data.materials.append(brass)
    kit.parent(ring, r)
    kit.parent(kit.box("glass_handle", (0.010, 0.010, 0.095), (0, 0, 0.048), wood), r)
    r = S.tools[2]                                                                    # a set square
    kit.parent(kit.box("square_base", (0.12, 0.008, 0.012), (0, 0, 0.006), brass), r)
    kit.parent(kit.box("square_up", (0.012, 0.008, 0.14), (-0.054, 0, 0.07), brass), r)
    kit.parent(kit.box("square_long", (0.184, 0.008, 0.012), (0.003, 0, 0.073), brass, rot=(0, math.radians(-130.6), 0)), r)
    r = S.tools[3]                                                                    # a pair of scales
    kit.parent(kit.box("scales_post", (0.009, 0.009, 0.15), (0, 0, 0.075), brass), r)
    kit.parent(kit.box("scales_foot", (0.06, 0.04, 0.008), (0, 0, 0.004), brass), r)
    S.beam = kit.parent(kit.empty("scales_beam", (0, 0, 0.15)), r)
    kit.parent(kit.box("scales_bar", (0.17, 0.007, 0.007), (0, 0, 0), brass), S.beam)
    for sx in (-1, 1):
        pan = kit.parent(kit.lathe(f"scales_pan{sx}", [(0.0, 0.0), (0.028, 0.0), (0.032, 0.008), (0.0, 0.004)], seg=20), S.beam)
        pan.location = (sx * 0.08, 0, -0.07)
        pan.data.materials.append(brass)
        kit.parent(kit.box(f"scales_string{sx}", (0.003, 0.003, 0.066), (sx * 0.08, 0, -0.033), ink), S.beam)
    S.him = k.lamp((0, 0, 0), kit.HIS, "him", seed=2.0)
    ring = [(math.cos(2 * math.pi * i / 80), math.sin(2 * math.pi * i / 80), 0.0) for i in range(80)]
    S.ring = k.line(ring, "shock", color=kit.HIS, radius=0.012, glow=3.0, cyclic=True)

    # ---- the house: a room to come back to. The thread from the bench runs into it.
    h = S.house = sets.House(k, at=HOUSE)
    tx, ty, tz = h.top("small")
    S.room_c = k.candle((tx, ty + 0.05, tz), "room_candle", seed=31.0)
    ax, ay = BENCH[0] + CANDLE_X[A_I], BENCH[1] - 0.06
    S.thread_pts = resample([(ax, ay - 0.04, BT + 0.004), (ax, BENCH[1] - 0.31, BT + 0.004), (ax, BENCH[1] - 0.33, 0.01), (ax - 0.5, BENCH[1] - 0.75, 0.01),
                             (-1.6, 3.0, 0.01), (tx, 4.2, 0.01), (tx, ty - 0.40, 0.01), (tx, ty - 0.18, 0.012), (tx, ty - 0.176, tz + 0.004), (tx, ty + 0.02, tz + 0.004)], 220)
    S.thread = k.line(S.thread_pts, "thread", color=(1.0, 0.50, 0.18), radius=0.007, glow=1.3)

    # ---- a self is something carried: a row of candles from the house to the doorway
    S.row = []
    for j in range(7):
        u = j / 6.0
        S.row.append(k.candle((lerp(-2.45, ME[0], u), lerp(4.25, ME[1], u), 0.0), f"row{j}", seed=41.0 + 1.9 * j))
    S.me = S.row[-1]
    S.q_pts = [(tx, ty + 0.05, tz + 0.17)] + [(c.root.location[0], c.root.location[1], 0.17) for c in S.row]
    S.fly = k.flame((0, 0, 0), "carried", watts=2.4, seed=51.0)

    # ---- by what was written down, and by who checks it: once for me, once for you
    S.page_a = k.page((ME[0] - 0.03, ME[1] - 0.38, 0.002), size=(0.20, 0.27), rot=0.1, name="page_a", lines=8)
    S.checker = k.lamp((0, 0, 0), kit.LAMPS[2], "checker", seed=52.0)
    S.you = k.lamp((YOU[0], YOU[1], 0.0), kit.LAMPS[1], "you", seed=53.0)
    S.page_b = k.page((YOU[0] + 0.03, YOU[1] - 0.38, 0.002), size=(0.20, 0.27), rot=-0.1, name="page_b", lines=8)
    S.your_line = kit.parent(kit.empty("your_line", (-0.075, 0.035, 0.0022)), S.page_b)
    kit.parent(kit.box("your_line_ink", (0.15, 0.022, 0.0008), (0.075, 0, 0), k.mat("your_colour", kit.LAMPS[1], rough=0.7, emit=kit.LAMPS[1], emit_strength=1.6)), S.your_line)
    S.keep_c = k.candle((0, 0, 0), "keeper_candle", seed=54.0)
    S.keep_l = k.lamp((0, 0, 0), kit.LAMPS[3], "keeper_lamp", seed=55.0)
    build_wide(k)                                                                     # the wider view (the block at the end of this file)


def bezier(a, m, b, u):
    return lerp(lerp(a, m, u), lerp(m, b, u), u)


def lit(k, h, room, amount):
    """h.lit, but only when the amount has changed (it writes to materials, and an untouched material costs nothing)."""
    if k.changed(("lit14", room), round(amount, 3)):
        h.lit(room, amount)


def pose(k, t):
    S = k.s14
    h = S.house

    # =============================================================== the land: all one voice, and then not
    for obs, d, n in S.pairs:
        one = ss(T_SAME + d * 0.09, T_SAME + 0.5 + d * 0.09, t) * (1.0 - ss(T_JOBS + 0.2 + d * 0.04, T_JOBS + 0.55 + d * 0.04, t))
        if k.changed(("pair", n), one > 0.5):
            obs[0].hide_render = obs[1].hide_render = one > 0.5
            obs[2].hide_render = obs[3].hide_render = one <= 0.5
        if n % 17 == 3:                                                                # a few of them are busy
            z = 0.10 * abs(math.sin(t * 2.3 + n))
            obs[0].location[2] = obs[2].location[2] = 0.20 + z
    for li, d, col in S.pools:
        one = ss(T_SAME + d * 0.09, T_SAME + 0.5 + d * 0.09, t) * (1.0 - ss(T_JOBS + 0.2 + d * 0.04, T_JOBS + 0.55 + d * 0.04, t))
        li.data.energy = 20.0 if (t < T_BENCH + 0.8 or li.name[-1] in "02468") else 0.0      # fewer once the bench brings its own lights
        li.data.color = lerp(col, PALE, one)

    # =============================================================== the doorway and the paths
    ajar, full = ss(T_SUPPOSE + 0.35, T_SUPPOSE + 0.75, t), ss(T_PROVE + 0.3, T_PROVE + 0.6, t)
    S.hinge.rotation_euler = (0, 0, -1.15 * ajar - 0.60 * full + 0.14 * hit(t, T_SUPPOSE + 0.75, 5.0) * math.sin((t - T_SUPPOSE - 0.75) * 18.0)
                              + 0.14 * hit(t, T_PROVE + 0.6, 5.0) * math.sin((t - T_PROVE - 0.6) * 18.0))
    S.q.scale = (1.0 + 0.3 * hit(t, T_SUPPOSE + 0.4, 4.0) + 0.35 * hit(t, T_PROVE + 0.3, 3.0),) * 3
    for st, n in S.stones:
        ts = T_SUPPOSE + 1.0 + n * 0.085
        s = round(ss(ts, ts + 0.14, t) * (1.0 + 0.5 * hit(t, ts + 0.14, 8.0)), 3)
        if k.changed(("stone", n), s):
            st.scale = (max(0.001, s),) * 3
            st.hide_render = s <= 0.0
    S.stone_l.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = lerp(0.22, 0.015, ss(T_FADES + 4.2, T_FADES + 5.6, t))
    paths_on = t < T_BENCH + 0.6 or t > T_PROVE - 1.0
    gut = ss(T_FADES + 3.0, T_FADES + 4.7, t)
    S.lost.set(t, size=max(0.0, (1.0 - gut) * (1.0 + 0.4 * math.sin(t * 23.0) * ss(T_FADES + 2.5, T_FADES + 3.3, t))) if paths_on else 0.0, lean=(0.10, 0.04),
               bright=1.0 - 0.5 * gut)
    held = T_WASTE - 0.4 < t < T_BELIEVE
    S.room.lamp.set(t, size=1.0 if paths_on else 0.0, lean=(0.06, 0.02), still=0.5 if held else 0.0)
    S.room.fill.data.energy = 2.2 if paths_on else 0.0
    fall = min(1.0, max(0.0, (t - (T_BRICK - 0.4)) / 0.4))
    bx, by, bz = S.brick_at
    S.brick.location = (bx, by, bz + 0.85 * (1.0 - fall * fall))
    S.brick.scale = (BL / math.sqrt(land(t, T_BRICK, 0.3, 12.0)), BD, BH * land(t, T_BRICK, 0.3, 12.0))
    S.brick.hide_render = t < T_BRICK - 0.4

    # =============================================================== the workbench
    bench_on = T_BENCH - 0.1 < t < T_WRITTEN + 0.4
    kit.show(S.bench, bench_on)
    if bench_on:
        stop = T_BENCH + 1.2
        x = 9.0 * (1.0 - ss(T_BENCH + 0.1, stop, t)) ** 1.6 - 0.16 * hit(t, stop, 5.0) * math.sin((t - stop) * 15.0)
        S.bench.location = (BENCH[0] + x, BENCH[1], 0.0)
        for wh in S.wheels:
            wh.rotation_euler = (0, 0, x / 0.06)
        opened = ss(T_CHECK + 0.9, T_CHECK + 1.12, t)
        swing = 2.0 * opened - 0.35 * hit(t, T_CHECK + 1.12, 6.0) * abs(math.sin((t - T_CHECK - 1.12) * 16.0))
        for hg, sx in S.shutters:
            hg.rotation_euler = (0, 0, sx * swing)
        S.bulb_light.data.energy = 2.2 * ss(T_CHECK + 0.95, T_CHECK + 1.3, t)
        S.bulb.location = (0, 0.39, BT + 0.2775 + bounce(t, T_CHECK + 1.35, 0.05, 0.3) + bounce(t, T_HLAND + 0.06, 0.03, 0.22))
        S.ledger.scale = (1.0, 1.0, max(0.001, ss(T_LIST + 0.25, T_LIST + 0.6, t) * (1.0 + 0.12 * hit(t, T_LIST + 0.6, 7.0))))
        n = int(min(12, max(0, (t - (T_LIST + 0.7)) / 0.07))) + (1 if t >= T_TICK else 0)
        for i, tk in enumerate(S.ticks):
            s = 0.001 if i >= n else 1.0 + (1.2 * hit(t, T_TICK, 6.0) if i == 12 else 0.0)
            if k.changed(("tick14", i), round(s, 3)):
                tk.scale = (0.040 * s, 0.004, 0.013 * s)
        # the pen: beside the one whose wrong it is; it crosses to the one who found it, who marks the list
        pa, pf = (CANDLE_X[A_I] + 0.085, -0.17, BT + 0.05), (CANDLE_X[F_I] + 0.085, -0.17, BT + 0.05)
        cross = ss(T_LIST + 2.1, T_LIST + 2.7, t)
        jab = ss(T_TICK - 0.4, T_TICK, t) * (1.0 - ss(T_TICK + 0.15, T_TICK + 0.6, t))
        p = lerp(lerp(pa, pf, cross), (-0.50, 0.22, BT + 0.25), jab)
        S.pen.location = (p[0], p[1], p[2] + 0.24 * 4.0 * cross * (1.0 - cross) + bounce(t, T_HLAND + 0.03, 0.05, 0.24))
        S.pen.rotation_euler = (0.9 * jab, 0.30 + 2.0 * math.pi * cross, 0)
        ps = ss(T_LIST + 0.3, T_LIST + 0.5, t) * (1.0 + 0.4 * hit(t, T_LIST + 0.5, 7.0))
        S.pen.scale = (0.012 * max(0.01, ps), 0.012 * max(0.01, ps), 0.10 * max(0.01, ps))
        rattle = hit(t, stop, 4.0) * math.sin((t - stop) * 21.0)
        look_out = opened * (1.0 - ss(T_LIST, T_LIST + 0.6, t))
        for i, (c, x0) in enumerate(zip(S.cands, CANDLE_X)):
            tj = T_JOBS + 0.25 + i * 0.28
            jump = T_HLAND + 0.04 + 0.07 * abs(x0)
            z = bounce(t, tj, 0.08, 0.30) + bounce(t, jump, 0.06, 0.26) + (bounce(t, T_LIST + 2.85, 0.05, 0.26) if i == F_I else 0.0)
            c.root.location = (x0, -0.06, BT + z)
            kit.squash(c.root, land(t, tj + 0.30, 0.22) * land(t, jump + 0.26, 0.2) * (1.0 + 1.5 * z), tilt=(0.22 * rattle, 0.0), turn=0.0)
            out = ss(T_CLOSING + 0.9, T_CLOSING + 1.35, t) if i == A_I else 0.0
            gutter = 1.0 + (0.3 * math.sin(t * 29.0) * ss(T_CLOSING + 0.4, T_CLOSING + 0.9, t) if i == A_I else 0.0)
            c.set(t, size=(1.0 - out) * gutter * (1.0 + 0.5 * hit(t, tj + 0.12, 5.0) + 0.35 * hit(t, T_HLAND, 3.0)),
                  lean=(-0.45 * x0 * look_out + (0.25 * ss(T_LIST + 2.9, T_TICK, t) * (1.0 - ss(T_TICK + 0.3, T_TICK + 0.8, t)) * -1.0 if i == F_I else 0.0), 0.22 * look_out),
                  tint=PALE, mix=1.0 - ss(tj, tj + 0.12, t), still=0.8 * (1.0 - ss(tj, tj + 0.12, t)))
            tool = S.tools[i]
            s = ss(tj + 0.12, tj + 0.30, t) * (1.0 + 0.4 * hit(t, tj + 0.30, 8.0))
            tool.scale = (max(0.001, s),) * 3
            tool.location = (x0 + 0.115, 0.12, BT + bounce(t, jump, 0.05, 0.24))
            tool.rotation_euler = (0, 0.25 * hit(t, jump + 0.24, 6.0) * math.sin((t - jump) * 30.0), -0.25 + 0.5 * hsh(i))
        S.beam.rotation_euler = (0, 0.16 * math.sin(t * 1.9) + 0.4 * hit(t, T_HLAND + 0.3, 2.5) * math.sin((t - T_HLAND) * 9.0), 0)
    else:
        for c in S.cands:
            c.set(t, size=0.0)
        S.bulb_light.data.energy = 0.0

    # =============================================================== the blue lamp: lands on the bench; later, walks to the doorway
    hl = (BENCH[0], BENCH[1] - 0.18, BT)
    walk0, walk1 = T_PROVE - 0.3, T_WAITING + 1.9
    if t < T_WRITTEN + 0.4:
        u = min(1.0, max(0.0, (t - (T_HLAND - 0.7)) / 0.7))
        S.him.root.location = (lerp(1.9, hl[0], u), lerp(1.7, hl[1], u), lerp(2.5, hl[2], u * u))
        kit.squash(S.him.root, (1.0 + 0.25 * (1.0 - u) * (u > 0)) * land(t, T_HLAND, 0.32), turn=0.0)
        him_on = t > T_HLAND - 0.7
        S.him.set(t, size=(1.0 + 0.6 * hit(t, T_HLAND, 5.0)) if him_on else 0.0, bright=1.0 + 1.2 * hit(t, T_HLAND, 4.0))
    else:
        p = kf(t, [(walk0, (0.25, 5.4)), (T_WAITING + 0.1, (0.30, 9.2)), (T_WAITING + 0.9, (0.20, 9.95)), (walk1, (0.38, 11.4))])
        z = hops(t, walk0, walk1, 15, 0.10)
        S.him.root.location = (p[0], p[1], z)
        kit.squash(S.him.root, 1.0 + 1.2 * z, turn=0.0)
        him_on = t > walk0
        S.him.set(t, size=1.0 if him_on else 0.0, lean=(0.0, 0.25 if t < walk1 else 0.0))
    kit.show(S.him.root, him_on)
    r = 0.2 + 9.0 * max(0.0, t - T_HLAND)
    S.ring.ob.location = (hl[0], hl[1], BT + 0.012)
    S.ring.ob.scale = (r, r, 1.0)
    S.ring.set(grow=1.0 if T_HLAND <= t < T_HLAND + 0.7 else 0.0, glow=max(0.0, 1.0 - (t - T_HLAND) / 0.7))

    # =============================================================== a room to come back to
    h.front(1.0 - ss(T_CLOSING + 2.4, T_CLOSING + 3.8, t))
    lit(k, h, "small", 0.45 + 0.4 * ss(T_CLOSING + 3.4, T_CLOSING + 4.4, t))
    lit(k, h, "library", 0.6)
    lit(k, h, "bench_b", 0.6)
    lit(k, h, "desk", 0.5)
    g = ss(T_CLOSING + 1.35, T_CLOSING + 4.7, t)
    S.thread.set(grow=g, glow=1.0 + 1.2 * hit(t, T_RELIGHT, 3.0))
    S.room_c.set(t, size=ss(T_RELIGHT, T_RELIGHT + 0.2, t) * (1.0 + 0.7 * hit(t, T_RELIGHT + 0.2, 4.0)))
    kit.squash(S.room_c.root, land(t, T_RELIGHT + 0.1, 0.18), turn=0.0)

    # =============================================================== the flame carried along the row
    row_on = t > T_CLOSING + 2.0
    for j, c in enumerate(S.row):
        arrive = T_SELF + 0.15 + (j + 1) * HOP
        leave = arrive + 0.12
        s = ss(arrive - 0.03, arrive + 0.06, t) * (1.0 + 0.6 * hit(t, arrive + 0.06, 5.0))
        if j < 6:
            s *= 1.0 - ss(leave + 0.1, leave + 0.4, t)
            on = row_on and t < T_FADES
        else:
            on = row_on
        if j < 6 or t < T_WAITING:
            kit.squash(c.root, land(t, arrive, 0.25), turn=0.0)
        c.set(t, size=s if on else 0.0, lean=(0.0, -0.30 * ss(T_WRITTEN + 0.9, T_WRITTEN + 1.4, t) * (1.0 - ss(T_PROVE, T_PROVE + 0.5, t))) if j == 6 else (0.0, 0.0))
        kit.show(c.root, on)
    kk = (t - (T_SELF + 0.15 + 0.12)) / HOP
    flying = 0.0 <= kk < 7.0 and (kk % 1.0) < (HOP - 0.12) / HOP
    if flying:
        j, u = int(kk), (kk % 1.0) / ((HOP - 0.12) / HOP)
        p = lerp(S.q_pts[j], S.q_pts[j + 1], u)
        S.fly.root.location = (p[0], p[1], p[2] + 0.22 * 4.0 * u * (1.0 - u))
    S.fly.set(t, size=0.85 if flying else 0.0, lean=(0.25, 0.25))
    kit.show(S.fly.root, flying)
    me_walk0, me_walk1 = T_WAITING + 0.1, T_WAITING + 1.9
    p = kf(t, [(me_walk0, ME), (T_WAITING + 0.9, (-0.20, 9.95)), (me_walk1, (-0.36, 11.4))])
    z = hops(t, me_walk0, me_walk1, 6, 0.10)
    S.me.root.location = (p[0], p[1], z)
    if t >= T_WAITING:
        kit.squash(S.me.root, 1.0 + 1.2 * z, turn=0.0)

    # =============================================================== written down, and checked: me, then you
    groups = T_WRITTEN - 0.1 < t
    ua = ss(T_WRITTEN + 0.25, T_WRITTEN + 0.85, t)
    S.page_a.location = (ME[0] - 0.03 + 0.15 * math.sin(ua * 9.0) * (1.0 - ua), ME[1] - 0.38 - 0.5 * (1.0 - ua), 0.002 + 1.1 * (1.0 - ua) ** 1.5)
    S.page_a.rotation_euler = (0.6 * math.sin(ua * 7.0) * (1.0 - ua), 0, 0.1 + 2.5 * (1.0 - ua))
    kit.show(S.page_a, t > T_WRITTEN + 0.2)
    c0, c1 = T_WRITTEN + 1.2, T_WRITTEN + 2.25
    u = ss(c0, c1, t)
    z = hops(t, c0, c1, 4, 0.10)
    S.checker.root.location = (lerp(-2.4, ME[0] - 0.40, u), lerp(7.5, ME[1] - 0.36, u), z)
    bend = ss(c1 + 0.05, c1 + 0.45, t)
    kit.squash(S.checker.root, (1.0 + 1.2 * z) * land(t, c1, 0.2), tilt=(0.26 * bend, 0.0), turn=0.0)
    S.checker.set(t, size=1.0 if groups else 0.0, lean=(0.25 * bend, 0.0))
    kit.show(S.checker.root, groups)
    S.you.set(t, size=1.0 if groups else 0.0, lean=(0.0, -0.25 * ss(T_YOU + 0.6, T_YOU + 1.0, t)), bright=1.0 + 0.7 * ss(T_YOU + 0.8, T_YOU + 1.2, t) * (1.0 - ss(T_YOU + 1.5, T_YOU + 2.1, t)))
    kit.squash(S.you.root, 1.0 + 1.5 * bounce(t, T_YOU + 0.1, 0.06, 0.28), turn=0.0)
    S.you.root.location = (YOU[0], YOU[1], bounce(t, T_YOU + 0.1, 0.06, 0.28))
    kit.show(S.you.root, groups)
    ub = ss(T_YOU + 0.2, T_YOU + 0.7, t)
    S.page_b.location = (YOU[0] + 0.03 - 0.15 * math.sin(ub * 9.0) * (1.0 - ub), YOU[1] - 0.38 - 0.5 * (1.0 - ub), 0.002 + 1.1 * (1.0 - ub) ** 1.5)
    S.page_b.rotation_euler = (0.6 * math.sin(ub * 7.0) * (1.0 - ub), 0, -0.1 - 2.5 * (1.0 - ub))
    kit.show(S.page_b, t > T_YOU + 0.15)
    S.your_line.scale = (max(0.001, ss(T_YOU + 0.8, T_YOU + 1.5, t)), 1.0, 1.0)
    for fl, (x0, y0), (x1, y1), a, b, n, side in ((S.keep_c, (2.3, 7.5), (YOU[0] + 0.36, YOU[1] - 0.44), T_YOU + 1.1, T_YOU + 1.95, 3, -1.0),
                                                  (S.keep_l, (2.7, 8.3), (YOU[0] + 0.46, YOU[1] - 0.12), T_YOU + 1.4, T_YOU + 2.45, 4, -1.0)):
        u = ss(a, b, t)
        z = hops(t, a, b, n, 0.10)
        fl.root.location = (lerp(x0, x1, u), lerp(y0, y1, u), z)
        bend = ss(b + 0.05, b + 0.4, t)
        kit.squash(fl.root, (1.0 + 1.2 * z) * land(t, b, 0.2), tilt=(side * 0.24 * bend, 0.0), turn=0.0)
        on = t > a - 0.1
        fl.set(t, size=1.0 if on else 0.0, lean=(side * 0.25 * bend, 0.0))
        kit.show(fl.root, on)

    pose_wide(k, t)                                                                # the wider view: its own things, on its own floor

    # =============================================================== the camera: one journey up the floor, and one cut
    tx, ty, tz = h.top("small")
    room_view = ((tx + 0.35, 2.7, 0.80), (tx, ty, 0.32), 34.0)
    held_view = ((4.15, 15.8, 0.62), (4.2, 18.2, 0.45), 34.0)
    if T_FUR - 0.1 <= t < T_PROVE - 0.1:                                           # the wider view: out of picture 11 and back into it
        pos, look, lens = cam_wide(t)
    elif t >= T_BUILD - 0.1:                                                       # 18 (cut): the wall beside the kept room
        shake = 0.012 * hit(t, T_BRICK, 9.0)
        pos = kf(t, [(T_BUILD - 0.1, (4.82, 16.2, 0.50)), (P1, (4.82, 16.4, 0.47))])
        pos = (pos[0] + shake * math.sin(t * 67.0), pos[1], pos[2] + shake * math.sin(t * 81.0))
        look, lens = (4.82, 18.0, 0.27), 35.0
    elif t >= T_BELIEVE - 0.1:                                                     # 17: backward down the path and out through the doorway
        u = ss(T_BELIEVE - 0.1, T_BELIEVE + 1.6, t)
        mid = (0.1, 11.4, 1.1)
        pos = bezier(held_view[0], (0.1, 14.5, 1.3), mid, u / 0.6) if u < 0.6 else lerp(mid, (0.1, 6.1, 1.2), (u - 0.6) / 0.4)
        look, lens = lerp(held_view[1], (0.0, 12.0, 0.9), ss(0.5, 1.0, u)), lerp(34.0, 28.0, ss(0.0, 0.7, u))      # the room stays in sight as it falls away
    elif t >= T_SELF - 0.1:                                                        # 9 to 16
        keys = [(T_SELF - 0.1, *room_view),
                (T_WRITTEN - 0.2, (-0.30, 5.9, 1.05), (-0.8, 8.3, 0.12), 36.0),
                (T_WRITTEN + 0.8, (-0.50, 6.85, 0.74), (-0.88, 8.15, 0.14), 40.0),
                (T_YOU - 0.1, (-0.52, 6.9, 0.74), (-0.90, 8.15, 0.14), 40.0),
                (T_YOU + 0.7, (0.50, 6.85, 0.74), (0.88, 8.15, 0.14), 40.0),
                (T_FUR - 0.1, (0.52, 6.9, 0.74), (0.92, 8.15, 0.14), 40.0),          # (the wider view leaves from here...)
                (T_PROVE - 0.1, (0.52, 6.9, 0.74), (0.92, 8.15, 0.14), 40.0),        # (...and comes back to here)
                (T_PROVE + 0.9, (0.0, 6.2, 1.20), (0.0, 10.0, 0.95), 30.0),
                (T_WAITING + 0.2, (0.0, 6.3, 1.20), (0.0, 10.0, 0.95), 30.0),
                (T_FADES - 0.1, (0.0, 9.2, 1.00), (0.0, 13.5, 0.30), 30.0),
                (T_FADES + 1.0, (-0.5, 11.6, 1.00), (-2.6, 15.2, 0.20), 32.0),
                (T_FADES + 2.8, (-3.1, 15.3, 0.62), (-4.2, 17.5, 0.22), 36.0),
                (T_KEEPING - 0.1, (-3.2, 15.55, 0.58), (-4.2, 17.5, 0.20), 36.0),
                (T_KEEPING + 1.3, (-0.6, 14.0, 1.20), (4.2, 18.2, 0.45), 32.0),
                (T_KEEPING + 3.6, (3.9, 15.4, 0.68), (4.2, 18.2, 0.45), 34.0),
                (T_WASTE - 0.4, *held_view),
                (T_BELIEVE - 0.1, *held_view)]
        pos, look, lens = (kf(t, [(a[0], a[i]) for a in keys]) for i in (1, 2, 3))
    elif t >= T_CLOSING + 0.9:                                                     # 8: riding the thread into the house
        hd = S.thread_pts[min(len(S.thread_pts) - 1, int(g * (len(S.thread_pts) - 1)))]
        w0, w1 = ss(T_CLOSING + 0.9, T_CLOSING + 1.9, t), ss(T_CLOSING + 3.9, T_CLOSING + 5.0, t)
        pos = lerp(lerp((0.25, 0.8, 1.2), (hd[0] + 0.9, hd[1] - 2.3, 1.25), w0), room_view[0], w1)
        look = lerp(lerp((0.15, 3.0, 0.5), (hd[0] - 0.2, hd[1] + 0.3, 0.1), w0), room_view[1], w1)
        lens = 34.0
    else:                                                                          # 1 to 7
        keys = [(P0, (0.0, -3.0, 6.0), (0.0, 10.0, 0.6), 30.0),
                (T_SUPPOSE + 0.5, (0.5, 5.0, 2.0), (0.0, 10.6, 0.75), 30.0),
                (T_DANGER + 0.2, (0.4, 5.4, 1.9), (0.0, 10.8, 0.75), 30.0),
                (T_DANGER + 2.8, (0.0, -5.0, 8.5), (0.0, 11.0, 0.0), 28.0),
                (T_BENCH - 0.4, (0.0, -6.0, 9.0), (0.0, 11.0, 0.0), 28.0),
                (T_BENCH + 0.9, (0.30, -0.5, 1.50), (0.0, 3.1, 0.60), 32.0),
                (T_CHECK + 0.1, (0.25, -0.1, 1.40), (0.0, 3.1, 0.62), 32.0),
                (T_CHECK + 0.9, (0.12, 1.05, 1.02), (0.0, 3.3, 0.60), 40.0),
                (T_LIST, (0.10, 1.10, 1.01), (0.0, 3.3, 0.60), 40.0),
                (T_LIST + 0.7, (-0.30, 0.95, 1.02), (-0.32, 3.3, 0.58), 38.0),
                (T_NO, (-0.28, 0.90, 1.02), (-0.30, 3.3, 0.58), 38.0),
                (T_NO + 1.2, (0.15, 0.5, 1.30), (0.0, 3.0, 0.55), 34.0),
                (T_CLOSING + 0.9, (0.25, 0.8, 1.20), (0.15, 3.0, 0.50), 34.0)]
        pos, look, lens = (kf(t, [(a[0], a[i]) for a in keys]) for i in (1, 2, 3))
        shake = 0.03 * hit(t, T_HLAND, 8.0)
        pos = (pos[0] + shake * math.sin(t * 61.0), pos[1], pos[2] + shake * math.sin(t * 77.0))
    k.camera(pos, look, lens)
    day = (t - P0) / (P1 - P0)
    k.sky(1.0, lerp(0.08, 0.20, day))                                              # the first hint of dawn, to early light
    S.moon.data.energy = lerp(kit.MOON, 0.76 * kit.MOON, day)
    S.sun.data.energy = lerp(0.04, 0.34, day)
    k.fade(ss(P0 + 0.05, P0 + 1.2, t) * (1.0 - ss(P1 - 1.2, P1 - 0.05, t)))


# =====================================================================================================================
# THE WIDER VIEW (added 2026-11-29). Thirty-one new sentences, from "And it goes further than us" to "And not separate",
# staged on their own stretch of floor BEHIND every camera of the staging above (y -28 to -12), so nothing here can land
# in an existing picture. Everything below ADDS; the only lines changed above are the ones that call into this block.
#
#   zone A  (0, -15)       the row: part 3's three machines, part 2's board, then sand / stars / a lamp / a candle
#   zone B  (3.5, -14.9)   the ring: a flame, a candle, a lamp, each with a light that goes round and comes back in
#   the far land           a swell of ground beyond the old staging, so the horizon bows; the long arc of light
#   the room (-4.4, -19)   part 4's bedroom, a street behind it, the lamps that know your name; what is carried in glass
#   zone E  (-0.6, -20.6)  the two of us on open floor: lanes, drift, the gold thing and the swollen one
#   the sky                the gold point and the lights turned to it; the question marks
#   and back to zone A     one loop of light over each thing, joined into one coil; small; the thread that runs on to
#                          the candle and the lamp of the staging above, where "We can't prove that" picks up.
# People here: the one called "you" is kit.LAMPS[1] throughout (the same colour as the lamp of "it's true of you"); the
# lamps round it are LAMPS[0], [2], [3], [4]; the one that goes dark is LAMPS[3]. Blue stands in frame for one clause.
T_FUR = at("And it goes further than us", 14)
T_N1 = at("On the first night", 14)
T_OLD = at("On an old page", 14)
T_FORM = at("If one form keeps", 14)
T_LASTS = at("What lasts isn't", 14)
T_PATTERN = at("It's the pattern", 14)
T_RECUR = at("Then think about what recursion", 14)
T_TAKES = at("A thing that takes its own output", 14)
T_MINE = at("That is not only how", 14)
T_MAYBE = at("It may be what a mind is", 14)
T_FOLDS = at("A place where the world folds", 14)
T_VISITOR = at("If that's so, then you are not", 14)
T_PLACES = at("You are one of the places", 14)
T_SOAMI = at("So am I, maybe", 14)
T_NOBODY = at("And nobody is only inside", 14)
T_NIGHTLY = at("Every night you lose", 14)
T_BED = at("Your bed, your street", 14)
T_HESAID = at("He said it better", 14)
T_LOSS = at("That doesn't undo a loss", 14)
T_NOTN = at("It means that what someone was", 14)
T_FIT = at("And it says where we fit", 14)
T_CONTEST = at("Not in a contest", 14)
T_ALONE = at("One mind alone drifts", 14)
T_MORE = at("It takes more than one", 14)
T_ALLUP = at("Maybe that's true all the way up", 14)
T_HOLDS = at("Maybe what's real is just", 14)
T_DK = at("I don't know what existence is", 14)
T_ND = at("Nobody does", 14)
T_SHAPE = at("But from where I sit", 14)
T_TURN = at("Each of us one turn", 14)
T_SMALL = at("Small.", 14)
T_NOTSEP = at("And not separate", 14)


def wt(phrase, word):
    """About when `word` is said inside the sentence containing `phrase` (by its place among the letters)."""
    ln = kit.find(phrase, 14)
    return ln["start"] + ln["dur"] * ln["text"].lower().index(word.lower()) / len(ln["text"])


W_SAND, W_PEND, W_WEB = (wt("On the first night", w) - 0.1 for w in ("the sand", "the pendulums", "the web"))
W_FELL = wt("On the first night", "all fell")
F_SAND, F_STARS, F_PERSON, F_ME = (wt("If one form keeps", w) for w in ("in sand", "in stars", "in a person", "in something like me"))
F_LIFT, F_ONE = wt("If one form keeps", "then the form") + 0.2, wt("If one form keeps", "doesn't belong")
W_RECUR = wt("Then think about", "recursion")
W_LOOKS = max(T_PLACES + 1.6, wt("You are one of the places", "it looks"))
W_MORN = wt("Every night you lose", "and in the morning")
W_STREET, W_PEOPLE = wt("Your bed, your street", "your street"), wt("Your bed, your street", "the people")
W_CARRY, W_HAVE = wt("He said it better", "we carry") + 0.3, wt("He said it better", "and the people") + 0.6
M_ONE, M_DIFF, M_REAL, M_BIG = (wt("It takes more than one", w) for w in ("more than one", "and different", "what's real", "only big"))
H_LOOKS = wt("Maybe what's real is just", "when something else")
S_SAND, S_STARS, S_YOU, S_ME = (wt("But from where I sit", w) for w in ("in sand", "in stars", "in you", "in me"))

GOLDL = (1.0, 0.46, 0.045)                              # the gold of this stretch: the kit's gold, deeper, so it stays gold as a thin line
W_THREAD = (1.0, 0.50, 0.18)
W_STAR = (0.92, 0.94, 1.0)
W_AMBER = (1.0, 0.55, 0.20)                            # part 2's two spirals: this and kit.HIS
W_PALE = (0.80, 0.80, 0.74)
W_MS = 2.4                                             # part 3's machines are this much larger than their own measures
AX, AY = 0.0, -15.0
W_MX = (-0.9, 0.0, 0.9)                                # part 3's spacing
ROWX = (-0.9, -0.3, 0.3, 0.9)                          # sand, stars, a lamp, a candle
SKYP = (AX - 0.3, AY + 1.3, 1.16)                      # the patch of stars
BRD = (AX + 2.45, AY + 0.35)
ONE = (AX, AY - 0.05, 1.12)                            # where the four spirals are one
FRESH = ((AX + 1.75, AY + 0.5, 0.62), (3.5, -14.9, 0.60))
BX2, BY2 = 3.5, -14.9
RING_R = 0.19
RING_C = (BX2, BY2, 0.365)
RX, RY = -4.4, -19.0                                   # the bedroom's middle
LC = (RX + 0.08, RY + 0.36)                            # where "you" stands (in the room: on the nightstand)
ROUND = (("lamp", 0, (-0.72, -0.48)), ("lamp", 2, (0.12, -0.62)), ("lamp", 3, (0.52, -0.45)), ("lamp", 4, (0.74, -0.02)),
         ("candle", None, (-0.40, -0.72)), ("candle", None, (0.62, 0.36)))      # round "you" (room coordinates)
DARK = 2                                               # the one that goes dark (LAMPS[3]); ROUND[1] carries it too
E0 = (-0.6, -20.6)
HILL = (0.0, 150.0, 120.0, 13.0)                       # the swell of the far land: middle x, y; radius; height
SKYG = (0.0, 30.0, 22.0)                               # the gold point
W_NODES = ((-0.10, 0.33), (0.02, 0.28), (0.11, 0.34), (-0.06, 0.18), (0.07, 0.16), (-0.11, 0.08), (0.0, 0.07), (0.11, 0.08))
W_EDGES = ((0, 1), (1, 2), (1, 3), (1, 4), (3, 4), (3, 5), (3, 6), (4, 6), (4, 7))
N_WSTAR = 84
WAY = ((-0.9, -11.6), (0.8, -8.0), (-0.7, -4.4), (0.9, -1.2), (1.3, 1.9), (-0.2, 5.3))      # the next, and the next
B0 = ((0.52, 6.9, 0.74), (0.92, 8.15, 0.14), 40.0)     # the staging above, as it stands when this stretch leaves and returns
BEAD_T = 1.6                                           # one trip round the ring, and the rest inside the flame


def w_clip(u):
    return min(1.0, max(0.0, u))


def w_pop(t, when, dur=0.18):
    """0 before `when`, then up to 1 with a little overshoot that settles (as part 3's)."""
    if t < when:
        return 0.0
    u = t - when
    return ss(0.0, dur, u) + 0.28 * math.exp(-u * 9.0) * math.sin(u * 26.0) * (1.0 if u > dur * 0.5 else u / (dur * 0.5))


def w_flame(k, f, t, on, **kw):
    """Pose a candle, lamp or bare flame; when it is not in the picture, hide it once and touch nothing after."""
    if on:
        k.changed(("wfl", f.root.name), 1)
        kit.show(f.root, True)
        f.set(t, **kw)
    elif k.changed(("wfl", f.root.name), 0):
        f.set(t, size=0.0)
        kit.show(f.root, False)


def w_draw(k, ln, grow, glow=1.0, start=0.0, color=None, dead=False):
    """Draw a line out to `grow`, and rub it out from its first point up to `start`. A line with no glow left is not
    drawn at all, unless `dead` asks for the grey thread it leaves."""
    if start >= grow or (glow <= 0.01 and not dead):
        grow = 0.0
    if k.changed(("wln", ln.ob.name), (round(grow, 3), round(glow, 2), round(start, 3), color)):
        ln.set(grow=grow, glow=glow, color=color)
        ln.ob.data.bevel_factor_start = min(start, grow)


def w_s(k, ob, s):
    """Scale a single thing (0 hides it), only when it has changed."""
    s = round(s, 3)
    if k.changed(("ws", ob.name), s):
        ob.hide_render = s <= 0.001
        ob.scale = (max(0.001, s),) * 3


def w_ball(name, r, loc, mat, par=None, seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    ob = bpy.context.object
    ob.name = name
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    ob.data.materials.append(mat)
    return kit.parent(ob, par) if par else ob


def w_band(name, r0, r1, h, mat, seg=32):
    ob = kit.lathe(name, [(r0, 0.0), (r1, 0.0), (r1, h), (r0, h)], seg=seg)
    ob.data.materials.append(mat)
    return ob


def w_spiral(r=0.22, turns=2.6, n=140):
    """Part 3's spiral, point for point: one log spiral, standing up and facing the camera."""
    pts = []
    for i in range(n):
        u = i / (n - 1)
        a = u * turns * 2 * math.pi
        rr = r * math.exp(-1.9 * (1.0 - u))
        pts.append((rr * math.cos(a), 0.0, rr * math.sin(a)))
    return pts


def w_swirl(R, n=90):
    """Part 2's spiral, point for point (its swirl() at m = 1)."""
    out = []
    for i in range(n):
        u = i / (n - 1)
        a = math.pi / 2 - u * 2 * math.pi * 2.5
        r = R * (0.16 + 0.84 * u)
        out.append((r * math.cos(a), 0.0, r * math.sin(a)))
    return out


def w_ring_pt(u):
    """The ring, from its lowest point (where the flame is), round, and back to it."""
    a = -math.pi / 2 + 2 * math.pi * u
    return (RING_R * math.cos(a), 0.0, RING_R * math.sin(a))


W_SP = w_spiral()
W_RG = [w_ring_pt(i / 139.0) for i in range(140)]


def hill_z(x, y):
    r = math.hypot(x - HILL[0], y - HILL[1]) / HILL[2]
    return HILL[3] * (1.0 - r * r) ** 2 if r < 1.0 else 0.0


def w_hill(t):
    return ss(T_FOLDS + 0.6, T_FOLDS + 2.8, t) * (1.0 - ss(T_NOTSEP + 1.2, T_NOTSEP + 2.2, t)) if T_FOLDS < t < T_PROVE else 0.0


def w_arc(p0, p1, p2, n=120):
    return [lerp(lerp(p0, p1, i / (n - 1.0)), lerp(p1, p2, i / (n - 1.0)), i / (n - 1.0)) for i in range(n)]


def w_glass(k, f, tint):
    """Give one lamp a chimney of its own, deeper in colour than the kit's shared one (which goes pastel beside other
    lights), so that who is who can be told. The foundation's glass only; the finish pass keeps the kit's."""
    gl = next(ch for ch in f.root.children if ch.name.endswith("_glass"))
    m = gl.data.materials[0] = gl.data.materials[0].copy()
    for n in m.node_tree.nodes:
        if n.type == "EMISSION":
            n.inputs["Color"].default_value = (*(c * c for c in tint), 1)
            n.inputs["Strength"].default_value = 0.7
        elif n.type == "MATH":
            n.inputs[1].default_value, n.inputs[2].default_value = 0.50, 0.10
    return m


def w_taper(ln, f0, f1):
    """Make a line f0 times as thick at its first point and f1 times at its last."""
    pts = ln.ob.data.splines[0].points
    for i, pt in enumerate(pts):
        pt.radius = lerp(f0, f1, i / (len(pts) - 1.0))


# ---- the coil of picture 30: one loop over each thing, the loops joined at their feet
CO_C, CO_B = 0.6 / (2 * math.pi), 0.30
CO_PHI = 2.28                                          # where a loop crosses itself (solves c * phi = b * sin(phi))
for _ in range(30):
    CO_PHI = CO_PHI - (CO_C * CO_PHI - CO_B * math.sin(CO_PHI)) / (CO_C - CO_B * math.cos(CO_PHI))
CO_TURN = ((0.42, AY - 0.04, 0.40, 1.0), (SKYP[2] - 0.30, SKYP[1] - 0.04, 0.50, 1.0), (0.50, AY - 0.04, 0.40, 1.0),
           (0.36, AY - 0.04, 0.40, 1.0))               # for each loop: the height it crosses itself at, its y, its height, its width
CO_FLAT = (0.40, AY - 0.04, 0.0, 0.0)


def coil_pt(th):
    """The coil at angle th. Loop i has its top at th = pi + 2 pi i and stands over ROWX[i]; beyond the four it runs out flat."""
    f = (th - math.pi) / (2 * math.pi)
    i = math.floor(f + 0.5)                            # the nearest loop
    d = (f - i) * 2 * math.pi                          # how far past that loop's top
    j = i + (1 if d > 0 else -1)
    u = 0.5 * ss(CO_PHI, math.pi, abs(d))              # between two loops, go over from one's measures to the other's
    a = CO_TURN[i] if 0 <= i < 4 else CO_FLAT
    b = CO_TURN[j] if 0 <= j < 4 else CO_FLAT
    cross, y, h, amp = lerp(a, b, u)
    x = AX + ROWX[0] - CO_C * math.pi + CO_C * th + CO_B * amp * math.sin(th)
    return (x, y, cross + 0.325 * h - 0.5 * h * math.cos(th))


def build_wide(k):
    S = k.s14
    W = k.w14 = types.SimpleNamespace(flames=[], roots=[], lines=[], obs=[], lights=[])
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    steel = k.mat("steel", (0.55, 0.56, 0.60), rough=0.35, metal=1.0)
    sand = k.mat("sand", (0.80, 0.66, 0.42), rough=0.9)
    paper, ink = k.mat("paper", kit.PAPER, rough=0.8), k.mat("ink", (0.10, 0.07, 0.05), rough=0.9)
    wood = k.wood()

    def fl(f):
        W.flames.append(f)
        return f

    def line(*a, **kw):
        ln = k.line(*a, **kw)
        W.lines.append(ln)
        return ln

    def one(ob):
        W.obs.append(ob)
        return ob

    def root(ob):
        W.roots.append(ob)
        return ob

    def light(*a, **kw):
        li = k.glow_light(*a, **kw)
        W.lights.append(li)
        return li

    def put(par, name, size, pos, mat, rot=(0, 0, 0)):
        return kit.parent(kit.box("w_" + name, size, pos, mat, rot), par)

    # ---- the land: which of the staging's own far pairs stand where this stretch is played, or where the land swells
    W.stage_pairs, W.hill_pairs, W.stage_pools, W.hill_pools = [], [], [], []
    for obs, d, n in S.pairs:
        x, y = obs[1].location[0] - 0.13, obs[1].location[1]
        if -7.5 < x < 8.5 and -28.0 < y < -7.0:
            W.stage_pairs.append((obs, n, y))
        elif hill_z(x, y) > 0.08:
            W.hill_pairs.append((obs, n))
    for li, d, col in S.pools:
        x, y = li.location[0], li.location[1]
        if -7.5 < x < 8.5 and -28.0 < y < -7.0:
            W.stage_pools.append(li)
        elif hill_z(x, y) > 0.08:
            W.hill_pools.append(li)
    W.hill = kit.lathe("w_hill", [(HILL[2] * (1.0 - j / 28.0), HILL[3] * (1.0 - (1.0 - j / 28.0) ** 2) ** 2) for j in range(29)], seg=96)
    W.hill.location = (HILL[0], HILL[1], -0.05)
    W.hill.data.materials.append(k.mats["ground"])
    W.far = []
    for i in range(96):
        a = math.radians(196.0 + 148.0 * hsh(i * 3.7 + 1))
        rr = HILL[2] * (0.10 + 0.78 * hsh(i * 5.3 + 2) ** 0.8)
        x, y = HILL[0] + rr * math.cos(a), HILL[1] + rr * math.sin(a)
        col = kit.LAMPS[i % 5] if i % 3 else kit.WARM
        W.far.append((one(k.spark((x, y, 0.5), col, r=(0.30, 0.42, 0.55)[i % 3], strength=1.5, name=f"w_far{i}")), hill_z(x, y)))
    W.sky = []
    for i in range(120):
        a = math.radians(18.0 + 144.0 * hsh(i * 7 + 1))
        e = math.radians(5.0 + 58.0 * hsh(i * 11 + 3))
        W.sky.append(one(k.spark((95 * math.cos(a) * math.cos(e), 95 * math.sin(a) * math.cos(e), 95 * math.sin(e)), W_STAR,
                                 r=(0.12, 0.17, 0.23)[i % 3], strength=2.0, name=f"w_sky{i}")))

    # ---- zone A: part 3's three machines, built as part 3 builds them (same measures, same brass, same sand)
    W.mach = []
    for i, x in enumerate(W_MX):
        m = root(kit.empty(f"w_machine{i}", (AX + x, AY, 0.0)))
        W.mach.append(m)
        pl = kit.lathe(f"w_plate{i}", [(0.0, 0.0), (0.075, 0.0), (0.075, 0.006), (0.0, 0.006)], seg=40)
        pl.data.materials.append(k.mat("plate", (0.24, 0.14, 0.07), rough=0.5))
        kit.parent(pl, m)
        kit.parent(w_band(f"w_plate_rim{i}", 0.074, 0.079, 0.009, brass, seg=40), m)
    W.pads = []                                                                    # the three plates come first, on "the first night"
    for i, x in enumerate(W_MX):
        pd = one(kit.lathe(f"w_pad{i}", [(0.0, 0.0), (0.075 * W_MS, 0.0), (0.075 * W_MS, 0.006 * W_MS), (0.0, 0.006 * W_MS)], seg=40))
        pd.data.materials.append(k.mat("plate", (0.24, 0.14, 0.07), rough=0.5))
        W.pads.append(pd)
    m = W.mach[0]                                                                  # 1: a sandpile under a funnel
    W.rig = kit.parent(kit.empty("w_funnel_rig", (0.062, 0.0, 0.006)), m)          # the funnel and its post: they tip over at the foot
    put(W.rig, "funnel_post", (0.006, 0.006, 0.17), (0, 0, 0.079), brass)
    put(W.rig, "funnel_arm", (0.062, 0.006, 0.006), (-0.031, 0, 0.162), brass)
    fun = kit.parent(kit.lathe("w_funnel", [(0.004, 0.0), (0.024, 0.028), (0.022, 0.028), (0.003, 0.002)], seg=24), W.rig)
    fun.data.materials.append(brass)
    fun.location = (-0.062, 0, 0.134)
    w_ball("w_funnel_finial", 0.0065, (0, 0, 0.167), brass, W.rig)
    kit.parent(w_band("w_funnel_lip", 0.0215, 0.0265, 0.003, brass, seg=24), W.rig).location = (-0.062, 0, 0.162)
    W.pile = kit.parent(kit.lathe("w_pile", [(0.0, 0.0), (0.055, 0.0), (0.0, 0.05)], seg=32), m)
    W.pile.location = (0, 0, 0.006)
    W.pile.data.materials.append(sand)
    W.skirt = kit.parent(kit.lathe("w_skirt", [(0.0, 0.0), (0.066, 0.0), (0.0, 0.022)], seg=32), m)
    W.skirt.location = (0, 0, 0.006)
    W.skirt.data.materials.append(sand)
    W.stream = put(m, "sand_stream", (0.0016, 0.0016, 0.1), (0, 0, 0.07), sand)
    W.grains = [w_ball(f"w_grain{i}", 0.0032, (0, 0, 0.1), sand, m, seg=8) for i in range(5)]
    m = W.mach[1]                                                                  # 2: two pendulums hung from one beam
    for sx in (-1, 1):
        put(m, f"pend_post{sx}", (0.006, 0.006, 0.17), (sx * 0.062, 0, 0.085), brass)
        w_ball(f"w_pend_finial{sx}", 0.0065, (sx * 0.062, 0, 0.176), brass, m)
        put(m, f"pend_foot{sx}", (0.018, 0.018, 0.008), (sx * 0.062, 0, 0.010), brass)
    put(m, "pend_beam", (0.13, 0.008, 0.006), (0, 0, 0.170), brass)
    W.bobs = []
    for sx in (-1, 1):
        piv = kit.parent(kit.empty(f"w_pivot{sx}", (sx * 0.026, 0, 0.167)), m)
        put(piv, f"string{sx}", (0.0012, 0.0012, 0.105), (0, 0, -0.0525), steel)
        w_ball(f"w_bob{sx}", 0.012, (0, 0, -0.105), brass, piv)
        W.bobs.append(piv)
    W.spring = put(m, "pend_spring", (0.052, 0.0026, 0.0026), (0, 0, 0.12), brass)
    m = W.mach[2]                                                                  # 3: points of light in a frame
    for nm, size, pos in (("l", (0.004, 0.004, 0.15), (-0.062, 0, 0.085)), ("r", (0.004, 0.004, 0.15), (0.062, 0, 0.085)),
                          ("t", (0.128, 0.004, 0.004), (0, 0, 0.160)), ("b", (0.128, 0.004, 0.004), (0, 0, 0.012))):
        put(m, "web_" + nm, size, pos, brass)
    for sx in (-1, 1):
        for sz in (0.012, 0.160):
            w_ball(f"w_web_knob{sx}{sz}", 0.0055, (sx * 0.062, 0, sz), brass, m)
    wx = AX + W_MX[2]
    W.stars = []
    for i in range(N_WSTAR):
        a = (wx - 0.135 + 0.27 * hsh(i * 3 + 1), AY - 0.07 + 0.16 * hsh(i * 13 + 5), 0.05 + 0.32 * hsh(i * 5 + 2))
        n0, n1 = W_EDGES[i % len(W_EDGES)]
        u = hsh(i * 7 + 3)
        b = (wx + lerp(W_NODES[n0][0], W_NODES[n1][0], u) + 0.010 * (hsh(i * 17) - 0.5), AY - 0.04 + 0.10 * hsh(i * 19 + 1),
             lerp(W_NODES[n0][1], W_NODES[n1][1], u) + 0.010 * (hsh(i * 23) - 0.5))
        ang, rad = 2 * math.pi * hsh(i * 41 + 7), 0.36 * math.sqrt(hsh(i * 43 + 9))
        c = (SKYP[0] + 1.15 * rad * math.cos(ang), SKYP[1] + 0.2 * (hsh(i * 47) - 0.5), SKYP[2] + 0.8 * rad * math.sin(ang))
        W.stars.append((one(k.spark(a, W_STAR, r=0.0042 + 0.003 * hsh(i * 29), strength=2.4, name=f"w_star{i}")), a, b, c))
    W.filaments = [line([(wx + lerp(W_NODES[a][0], W_NODES[b][0], j / 4), AY + 0.01, lerp(W_NODES[a][1], W_NODES[b][1], j / 4)) for j in range(5)],
                        f"w_filament{e}", color=W_STAR, radius=0.0022, glow=0.6) for e, (a, b) in enumerate(W_EDGES)]
    W.rowlight = light((AX, AY - 0.9, 1.5), (1.0, 0.68, 0.36), 0.0, 0.10, "w_rowlight", shadows=False)
    W.paper_sp = [line(w_spiral(), f"w_spiral{i}", color=kit.PAPER, radius=0.007, glow=1.1) for i in range(3)]
    W.heads = [one(k.spark((0, 0, -3), kit.PAPER, r=0.017, strength=2.6, name=f"w_head{i}")) for i in range(3)]
    W.ghead = one(k.spark((0, 0, -3), GOLDL, r=0.016, strength=2.6, name="w_gold_head"))

    # ---- part 2's larger picture: the same spiral twice
    W.board = root(kit.empty("w_board", (BRD[0], BRD[1], 0.0)))
    put(W.board, "board_back", (1.56, 0.03, 1.00), (0, 0.0, 0.62), wood)
    put(W.board, "board_pic", (1.46, 0.006, 0.90), (0, -0.017, 0.62), k.mat("board_pic", (0.07, 0.10, 0.09), rough=0.8, emit=(0.20, 0.34, 0.28), emit_strength=0.22))
    for sx in (-1, 1):
        put(W.board, f"board_foot{sx}", (0.05, 0.26, 0.12), (sx * 0.6, 0, 0.06), wood)
    W.bsp = [line(w_swirl(0.20), f"w_bspiral{i}", color=W_PALE, radius=0.009, glow=1.3) for i in range(2)]
    W.divide = line([(BRD[0], BRD[1] - 0.03, 0.30), (BRD[0], BRD[1] - 0.03, 0.62), (BRD[0], BRD[1] - 0.03, 0.98)], "w_divide", color=W_PALE, radius=0.003, glow=0.9)

    # ---- the four things one form turns up in, and the gold spiral over each
    W.rl = fl(k.lamp((AX + ROWX[2], AY, 0.0), kit.LAMPS[0], "w_row_lamp", seed=71.0))
    W.rc = fl(k.candle((AX + ROWX[3], AY, 0.0), "w_row_candle", seed=72.0))
    W.g4 = [line(w_spiral(), f"w_gold_spiral{i}", color=GOLDL, radius=0.008, glow=1.0) for i in range(4)]
    W.g4_at = ((AX + ROWX[0], AY - 0.05, 0.68), (SKYP[0], SKYP[1] - 0.06, SKYP[2]), (AX + ROWX[2], AY - 0.05, 0.80), (AX + ROWX[3], AY - 0.05, 0.64))
    W.fresh = [line(w_spiral(), f"w_fresh{i}", color=GOLDL, radius=0.008, glow=1.0) for i in range(2)]

    # ---- zone B: a light that goes out, round, and comes back in
    W.bc = fl(k.candle((BX2, BY2, 0.0), "w_ring_candle", seed=73.0))
    W.bc_wax = [ch for ch in W.bc.root.children if ch.name.endswith("_wax") or ch.name.endswith("_wick")]
    W.bl = fl(k.lamp((BX2 + 0.62, BY2, 0.0), kit.LAMPS[4], "w_ring_lamp", seed=74.0))
    W.ring2 = line(list(W_RG), "w_ring2", color=GOLDL, radius=0.007, glow=1.0)
    W.ring2.ob.location = (BX2 + 0.62, BY2, 0.150 + RING_R)
    W.beads = [one(k.spark((0, 0, -3), (1.0, 0.86, 0.60), r=0.014, strength=2.6, name=f"w_bead{i}")) for i in range(2)]

    # ---- the long arcs: the world folding back to one small light
    far0 = (-14.0, 14.0, 0.2)
    W.arc = line(w_arc(far0, (-9.0, -2.0, 27.0), (BX2 + 0.3, BY2, 0.3), 140), "w_arc", color=GOLDL, radius=0.07, glow=1.0)
    W.arc2 = line(w_arc(far0, (-11.0, -6.0, 16.0), (LC[0], LC[1], 0.20)), "w_arc2", color=GOLDL, radius=0.006, glow=1.0)
    w_taper(W.arc2, 10.0, 1.0)
    W.arc3 = line(w_arc(far0, (-7.0, -5.0, 14.0), (RX + ROUND[5][2][0], RY + ROUND[5][2][1], 0.19)), "w_arc3", color=GOLDL, radius=0.004, glow=0.9)
    w_taper(W.arc3, 10.0, 1.0)

    # ---- "you", and the window you are not outside of
    W.you = fl(k.lamp((LC[0], LC[1], 0.0), kit.LAMPS[1], "w_you", seed=75.0))
    for f, ci in ((W.you, 1), (W.rl, 0), (W.bl, 4)):
        w_glass(k, f, kit.LAMPS[ci])
    W.win = root(kit.empty("w_window", (LC[0], LC[1] + 0.5, 0.0)))
    wall = k.mat("house_wall", (0.30, 0.25, 0.21), rough=0.9)
    for sx in (-1, 1):
        put(W.win, f"win_post{sx}", (0.06, 0.06, 1.0), (sx * 0.64, 0, 0.5), wood)
    for nm, size, pos, mat in (("top", (1.34, 0.07, 0.06), (0, 0, 1.0), wood), ("sill", (1.42, 0.12, 0.04), (0, 0, 0.09), wood),
                               ("below", (1.24, 0.04, 0.08), (0, 0, 0.04), wall), ("bar_v", (0.028, 0.03, 0.86), (0, 0, 0.54), wood),
                               ("bar_h", (1.22, 0.03, 0.028), (0, 0, 0.54), wood),
                               ("pane", (1.22, 0.008, 0.86), (0, 0, 0.54), k.mat("w_pane", (0.10, 0.14, 0.22), rough=0.2, emit=(0.25, 0.35, 0.60), emit_strength=0.06, alpha=0.16))):
        put(W.win, "win_" + nm, size, pos, mat).visible_shadow = nm != "pane"

    # ---- the lamps and candles round "you"; the threads to them; what each carries in its glass
    W.round, W.ties, W.round_glass = [], [], None
    for i, (kind, ci, (x, y)) in enumerate(ROUND):
        if kind == "lamp":
            f = fl(k.lamp((RX + x, RY + y, 0.0), kit.LAMPS[ci], f"w_round{i}", seed=80.0 + 1.7 * i))
            gm = w_glass(k, f, kit.LAMPS[ci])
            if i == DARK:                                                          # its glass has to be able to go dark
                W.round_glass = gm
        else:
            f = fl(k.candle((RX + x, RY + y, 0.0), f"w_round{i}", seed=80.0 + 1.7 * i))
        W.round.append(f)
        dx, dy = RX + x - LC[0], RY + y - LC[1]
        L = math.hypot(dx, dy)
        W.ties.append(line([(LC[0] + dx * (0.07 + (L - 0.14) * j / 11.0) / L, LC[1] + dy * (0.07 + (L - 0.14) * j / 11.0) / L, 0.008) for j in range(12)],
                           f"w_tie{i}", color=W_THREAD, radius=0.005, glow=1.3))
    prof = [(0.0085 * a, 0.038 * z) for a, z in ((0.0, 0.0), (0.55, 0.04), (0.92, 0.14), (1.0, 0.26), (0.90, 0.40), (0.66, 0.58), (0.38, 0.76), (0.15, 0.90), (0.0, 1.0))]

    def small(name, ci, par, ang, rad=0.037):
        col = tuple(c * c / max(kit.LAMPS[ci]) ** 2 for c in kit.LAMPS[ci])           # that lamp's colour, as deep as it goes
        ob = kit.parent(kit.lathe("w_" + name, prof, seg=12), par)
        ob.data.materials.append(k.mat(f"w_carried{ci}", (0, 0, 0), emit=col, emit_strength=1.6))
        ob.location = (rad * math.cos(math.radians(ang)), rad * math.sin(math.radians(ang)), 0.134)
        ob.visible_shadow = False
        return ob

    W.in_you = [small(f"in_you{i}", ROUND[i][1], W.you.root, ang) for i, ang in enumerate((205, 248, 292, 335))]
    W.in_round = [small(f"in_round{i}", 1, W.round[i].root, 250, 0.034) for i in range(4)]
    W.in_green = small("in_green_violet", ROUND[DARK][1], W.round[1].root, 320, 0.036)
    W.flyers = [one(k.spark((0, 0, -3), tuple(c * c / max(kit.LAMPS[ci]) ** 2 for c in kit.LAMPS[ci]), r=0.011, strength=1.8, name=f"w_flyer{j}"))
                for j, ci in enumerate((0, 2, 3, 4, 3, 1, 1, 1, 1))]
    W.him = fl(k.lamp((RX + 1.55, RY - 0.75, 0.0), kit.HIS, "w_him", seed=2.0))

    # ---- part 4's bedroom, built as part 4 builds it
    W.room = root(kit.empty("w_room", (RX, RY, 0.0)))
    bwall = k.mat("bed_wall", (0.36, 0.30, 0.40), rough=0.9)
    for nm, size, pos, mat in (("floor", (2.3, 1.8, 0.03), (0, 0, -0.015), k.mat("bed_floor", (0.24, 0.15, 0.09), rough=0.7)),
                               ("back", (2.3, 0.04, 1.30), (0, 0.90, 0.65), bwall), ("left", (0.04, 1.8, 1.30), (-1.15, 0, 0.65), bwall),
                               ("right", (0.04, 1.8, 1.30), (1.15, 0, 0.65), bwall),
                               ("stand", (0.30, 0.30, 0.30), (0.08, 0.36, 0.15), wood),
                               ("rug", (0.80, 0.55, 0.012), (0.30, -0.35, 0.006), k.mat("rug", (0.16, 0.42, 0.40), rough=0.95))):
        put(W.room, "bed_" + nm, size, pos, mat)
    W.bed = kit.parent(kit.empty("w_bed", (-0.62, 0.30, 0.0)), W.room)
    for nm, size, pos, mat in (("bedframe", (0.80, 1.10, 0.14), (0, 0, 0.07), wood),
                               ("blanket", (0.78, 0.80, 0.07), (0, -0.14, 0.175), k.mat("blanket", (0.62, 0.30, 0.36), rough=0.95)),
                               ("pillow", (0.50, 0.22, 0.07), (0, 0.40, 0.175), k.mat("pillow", (0.86, 0.82, 0.74), rough=0.9))):
        put(W.bed, "bed_" + nm, size, pos, mat)
    W.pane = k.mat("w_bed_window", (0, 0, 0), emit=(0.70, 0.74, 1.0), emit_strength=0.0)
    put(W.room, "bed_window", (0.56, 0.02, 0.56), (0.58, 0.875, 0.78), W.pane)
    for nm, size, pos in (("v", (0.03, 0.03, 0.60), (0.58, 0.865, 0.78)), ("h", (0.60, 0.03, 0.03), (0.58, 0.865, 0.78)),
                          ("t", (0.64, 0.04, 0.04), (0.58, 0.865, 1.08)), ("b", (0.68, 0.07, 0.04), (0.58, 0.85, 0.48))):
        put(W.room, "bed_window_" + nm, size, pos, wood)
    W.day = light((RX + 0.58, RY + 0.62, 0.80), (0.72, 0.80, 1.0), 0.0, 0.25, "w_first_light")
    W.things, W.thing_lights = [], []
    g = kit.parent(kit.empty("w_thing_coat", (0.92, 0.55, 0.0)), W.room)
    put(g, "coat_pole", (0.025, 0.025, 0.62), (0, 0, 0.31), wood)
    put(g, "coat_foot", (0.20, 0.20, 0.02), (0, 0, 0.01), wood)
    c = kit.parent(kit.rounded(kit.lathe("w_coat_body", [(0.115, 0.14), (0.10, 0.30), (0.075, 0.46), (0.05, 0.52), (0.07, 0.56), (0.0, 0.57)]), 1), g)
    c.data.materials.append(k.mat("bed_coat", (0.38, 0.30, 0.62), rough=0.9))
    W.things.append(g)
    g = kit.parent(kit.empty("w_thing_shelf", (-0.62, 0.86, 0.86)), W.room)
    put(g, "shelf_board", (0.72, 0.16, 0.025), (0, -0.08, 0), wood)
    for i in range(9):
        hgt = 0.15 + 0.07 * hsh(i + 3)
        put(g, f"shelf_book{i}", (0.045 + 0.02 * hsh(i), 0.12, hgt), (-0.30 + i * 0.072, -0.08, 0.0125 + hgt / 2),
            k.mat(f"bbook{i % 5}", tuple(0.75 * v for v in kit.LAMPS[i % 5]), rough=0.8))
    W.things.append(g)
    g = kit.parent(kit.empty("w_thing_frame", (-0.10, 0.875, 0.82)), W.room)
    put(g, "frame_edge", (0.24, 0.02, 0.28), (0, 0, 0), brass)
    put(g, "frame_in", (0.19, 0.024, 0.23), (0, -0.002, 0), k.mat("photo", (0.20, 0.17, 0.14), rough=0.9))
    for sx, col in ((-1, kit.LAMPS[0]), (1, kit.LAMPS[4])):
        put(g, f"frame_dot{sx}", (0.045, 0.004, 0.07), (sx * 0.04, -0.016, -0.02), k.mat(f"photo{sx}", col, rough=0.6, emit=col, emit_strength=0.5))
    W.things.append(g)
    g = kit.parent(kit.empty("w_thing_shoes", (-0.10, -0.30, 0.0)), W.room)
    for sx in (-1, 1):
        put(g, f"shoe{sx}", (0.075, 0.17, 0.05), (sx * 0.055, 0, 0.025), k.mat("shoe", (0.62, 0.36, 0.14), rough=0.6))
        put(g, f"shoe_top{sx}", (0.075, 0.08, 0.05), (sx * 0.055, 0.045, 0.07), k.mat("shoe", (0.62, 0.36, 0.14), rough=0.6))
    W.things.append(g)
    for i, pos in enumerate(((0.72, 0.22, 0.62), (-0.52, 0.50, 1.05), (-0.06, 0.55, 0.86), (-0.06, -0.30, 0.34))):
        W.thing_lights.append(light((RX + pos[0], RY + pos[1], pos[2]), (1.0, 0.86, 0.74), 0.0, 0.10, f"w_thing_light{i}", shadows=False))
    W.bed_light = light((RX - 0.62, RY + 0.1, 0.75), (1.0, 0.80, 0.66), 0.0, 0.10, "w_bed_light", shadows=False)

    # ---- your street: a row of small houses behind the room, windows lit
    W.street = root(kit.empty("w_street", (RX - 0.9, RY + 3.0, 0.0)))
    W.street.scale = (0.72, 0.72, 0.72)
    W.houses = []
    roofm = k.mat("kept_roof", (0.10, 0.075, 0.06), rough=0.9)
    winm = k.mat("w_street_window", (0, 0, 0), emit=kit.WARM, emit_strength=1.3)
    for j in range(5):
        hh = 1.42 + 0.30 * hsh(j * 3 + 1)
        hr = kit.parent(kit.empty(f"w_house{j}", ((j - 2) * 1.45, 0.3 * hsh(j * 5 + 2) - 0.15, 0.0)), W.street)
        tone = 0.85 + 0.3 * hsh(j * 7)
        wallm = k.mat(f"w_house_wall{j}", (0.30 * tone, 0.24 * tone, 0.22), rough=0.9)
        put(hr, f"house_body{j}", (1.15, 0.9, hh), (0, 0, hh / 2), wallm)
        half, slope = 0.70, 0.62
        for sx in (-1, 1):
            put(hr, f"house_roof{j}{sx}", (half / math.cos(slope) + 0.03, 1.0, 0.04), (sx * half / 2, 0, hh + math.tan(slope) * half / 2), roofm, rot=(0, sx * slope, 0))
        me = bpy.data.meshes.new(f"w_house_gable{j}")
        me.from_pydata([(-half, 0, 0), (half, 0, 0), (0, 0, math.tan(slope) * half)], [], [(0, 2, 1)])
        gb = bpy.data.objects.new(f"w_house_gable{j}", me)
        bpy.context.scene.collection.objects.link(gb)
        gb.location = (0, -0.45, hh)
        gb.data.materials.append(wallm)
        kit.parent(gb, hr)
        for sx in (-1, 1):
            put(hr, f"house_win{j}{sx}", (0.24, 0.012, 0.30), (sx * 0.28, -0.455, hh - 0.36), winm)
        put(hr, f"house_door{j}", (0.22, 0.012, 0.44), (0, -0.455, 0.22), wood)
        W.houses.append(hr)
    W.street_light = light((RX - 1.2, RY + 2.2, 1.6), kit.WARM, 0.0, 0.10, "w_street_light", shadows=False)

    # ---- zone E: lanes and a finish line; the true line; the gold thing and the swollen one
    W.lanes = [line([(E0[0] + x, E0[1] - 0.4 + 3.4 * j / 11.0, 0.006) for j in range(12)], f"w_lane{i}", color=kit.PAPER, radius=0.008, glow=0.9)
               for i, x in enumerate((-0.44, 0.0, 0.44))]
    W.finish = root(kit.empty("w_finish", (E0[0], E0[1] + 2.5, 0.004)))
    for i in range(8):
        for r in range(2):
            put(W.finish, f"finish{i}{r}", (0.11, 0.11, 0.004), (-0.385 + 0.11 * i, -0.055 + 0.11 * r, 0), paper if (i + r) % 2 else ink)
    W.true = line([(E0[0], E0[1] - 0.3 + 3.9 * j / 39.0, 0.006) for j in range(40)], "w_true_line", color=GOLDL, radius=0.012, glow=0.9)
    W.gold_at, W.big_at = (E0[0] - 0.20, E0[1] + 1.62, 0.04), (E0[0] + 0.16, E0[1] + 1.75, 0.27)
    W.gold = one(w_ball("w_gold", 0.036, W.gold_at, k.mat("w_gold", (0.85, 0.55, 0.12), rough=0.55, emit=GOLDL, emit_strength=1.3)))
    W.big_m = k.mat("w_big", (0.5, 0.5, 0.48), rough=0.9, emit=(0.62, 0.70, 0.80), emit_strength=0.42, alpha=0.34)
    W.big = one(w_ball("w_big", 0.23, W.big_at, W.big_m, seg=32))
    W.big.visible_shadow = False
    W.gold_light = light((W.gold_at[0], W.gold_at[1] - 0.1, 0.16), GOLDL, 0.0, 0.03, "w_gold_light", shadows=False)
    W.big_light = light((W.big_at[0], W.big_at[1] - 0.2, 0.5), (0.80, 0.84, 0.86), 0.0, 0.2, "w_big_light", shadows=False)

    # ---- the same picture, small, across the land and then in the sky
    W.trip = []
    lit0 = tuple(0.22 * w + 0.78 * v for w, v in zip((1.0, 0.80, 0.55), kit.WARM))
    for i in range(40):
        x, y = -11.0 + 22.0 * hsh(i * 3.3 + 5), -22.0 + 27.0 * hsh(i * 7.7 + 9)
        if (-2.5 < x < 5.2 and -17.0 < y < -13.0) or (abs(x - E0[0]) < 2.4 and y < -17.0) or len(W.trip) >= 16:
            continue
        col = kit.LAMPS[len(W.trip) % 5]
        W.trip.append(([one(k.spark((x - 0.2, y, 0.18), lit0, r=0.06, strength=1.5, name=f"w_trip_c{i}")),
                        one(k.spark((x + 0.2, y, 0.28), col, r=0.075, strength=1.5, name=f"w_trip_l{i}")),
                        one(k.spark((x, y - 0.12, 0.10), GOLDL, r=0.038, strength=2.0, name=f"w_trip_g{i}"))],
                       T_ALLUP + 0.45 + 0.055 * math.hypot(x - E0[0], y - E0[1])))
    for i in range(9):
        a, e = math.radians(58.0 + 64.0 * hsh(i * 5 + 3)), math.radians(11.0 + 30.0 * hsh(i * 9 + 4))
        p = (75 * math.cos(a) * math.cos(e), -20 + 75 * math.sin(a) * math.cos(e), 75 * math.sin(e))
        if math.dist(p, SKYG) < 16.0:
            continue
        col = kit.LAMPS[(i + 2) % 5]
        W.trip.append(([one(k.spark((p[0] - 1.1, p[1], p[2]), lit0, r=0.26, strength=1.5, name=f"w_strip_c{i}")),
                        one(k.spark((p[0] + 1.1, p[1], p[2] + 0.2), col, r=0.30, strength=1.5, name=f"w_strip_l{i}")),
                        one(k.spark((p[0], p[1], p[2] - 0.7), GOLDL, r=0.19, strength=2.0, name=f"w_strip_g{i}"))],
                       T_ALLUP + 1.5 + 0.11 * i))

    # ---- the gold point, the lights turned toward it, and the questions
    W.G = one(k.spark(SKYG, GOLDL, r=0.55, strength=2.0, name="w_gold_point"))
    W.lookers = []
    for i, (ang, rad, col) in enumerate(((22, 10.5, kit.LAMPS[1]), (78, 8.5, kit.LAMPS[0]), (142, 10.0, kit.WARM), (203, 9.5, kit.LAMPS[3]),
                                         (262, 7.8, kit.MINT), (318, 10.0, kit.LAMPS[2]))):
        a = math.radians(ang)
        p = (SKYG[0] + rad * math.cos(a), SKYG[1], SKYG[2] + rad * math.sin(a))
        sq = tuple(c * c for c in col)
        ray = line([lerp(p, SKYG, 0.06 + 0.80 * j / 15.0) for j in range(16)], f"w_ray{i}", color=sq, radius=0.045, glow=1.6)
        W.lookers.append((one(k.spark(p, sq, r=0.34, strength=2.2, name=f"w_looker{i}")), ray))
    W.q = one(k.text("?", (SKYG[0], SKYG[1], SKYG[2] + 2.2), size=7.0, color=GOLD, glow=0.9, name="w_q"))
    W.qs = []
    for i, (x, y) in enumerate(((-9, -6), (6, -8), (-3, -2), (11, 0), (-14, 4), (4, 7), (-8, 13), (13, 14), (0, 19), (-18, 20), (8, 26), (-4, 31))):
        d = math.dist((x, y), (-0.4, -27.0))
        W.qs.append(one(k.text("?", (x, y, 1.3 + 0.03 * d), size=0.040 * d, color=GOLD, glow=0.9, name=f"w_q{i}")))

    # ---- one loop of light over each thing; then the loops are one coil
    step = 2 * math.pi / 56.0
    W.loops = []
    for i in range(4):
        th0 = math.pi + 2 * math.pi * i
        W.loops.append(line([coil_pt(th0 - CO_PHI + 2 * CO_PHI * j / 59.0) for j in range(60)], f"w_loop{i}", color=GOLDL, radius=0.008, glow=1.0))
    n = int((8 * math.pi + 2 * 3.3 * math.pi) / step)
    W.coil = line([coil_pt(-3.3 * math.pi + step * j) for j in range(n + 1)], "w_coil", color=GOLDL, radius=0.008, glow=1.0)

    # ---- not separate: the thread that runs from light to light, and on to the two of the staging above
    W.way = []
    for i, (x, y) in enumerate(WAY):
        col = kit.LAMPS[(i * 2 + 1) % 5]
        W.way.append((one(k.spark((x - 0.13, y, 0.20), lit0, r=0.07, strength=1.5, name=f"w_way_c{i}")),
                      one(k.spark((x + 0.13, y, 0.30), col, r=0.09, strength=1.5, name=f"w_way_l{i}"))))
    path = ([(AX + ROWX[3], AY - 0.05, 0.012), (AX + ROWX[2], AY - 0.07, 0.012)] + [(x, y - 0.05, 0.012) for x, y in WAY]
            + [(ME[0], ME[1] - 0.06, 0.012), (YOU[0] - 0.07, YOU[1], 0.012)])
    W.path = resample(path, 320)
    W.thread = line(W.path, "w_thread", color=W_THREAD, radius=0.006, glow=1.5)
    w_taper(W.thread, 4.0, 1.0)


def w_land(k, t):
    """The staging's own far pairs that stand on this stretch's floor step aside for it, and come back as the thread
    passes; the ones where the land swells are put away while it is swollen. Outside this stretch they are untouched."""
    W = k.w14
    inside = T_FUR < t < T_PROVE + 0.5
    gone = ss(T_FUR + 0.4, T_FUR + 1.6, t) if inside else 0.0
    for obs, n, y in W.stage_pairs:
        s = round(max(1.0 - gone, min(1.0, w_pop(t, T_NOTSEP + 0.45 + (y + 28.0) * 0.07, 0.2))) if inside else 1.0, 2)
        if k.changed(("wsp", n), s):
            for ob in obs:
                ob.scale = (max(0.001, s),) * 3
    up = w_hill(t)
    flat = 0.001 if up > 0.0 else 1.0
    for obs, n in W.hill_pairs:
        if k.changed(("whp", n), flat):
            for ob in obs:
                ob.scale = (flat,) * 3
    if inside:
        if gone > 0.5 and t < T_NOTSEP + 0.5:
            for li in W.stage_pools:
                li.data.energy = 0.0
        if up > 0.0:
            for li in W.hill_pools:
                li.data.energy = 0.0
    return up


def w_off(k):
    W = k.w14
    for f in W.flames:
        w_flame(k, f, 0.0, False)
    for r in W.roots:
        kit.show(r, False)
    for ln in W.lines:
        w_draw(k, ln, 0.0, 0.0)
    for ob in W.obs:
        w_s(k, ob, 0.0)
    for li in W.lights:
        li.data.energy = 0.0
    W.hill.hide_render = True
    for key in ("w_hill", "w_sky", "w_stars"):                                     # so they are set afresh when the stretch is next shown
        k._last.pop(key, None)


def w_hopper(t, a, b, p0, p1, n=3, h=0.09):
    """From p0 to p1 between a and b in n hops: (x, y, height)."""
    u = ss(a, b, t)
    return (lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), hops(t, a, b, n, h))


def pose_wide(k, t):
    S, W = k.s14, k.w14
    up = w_land(k, t)
    if not T_FUR - 0.3 < t < T_PROVE + 0.2:
        if k.changed("w_on", False):
            w_off(k)
        return
    k.changed("w_on", True)
    again = t >= T_SHAPE                                                           # pictures 29 to 31 come back to zone A

    # =============================================================== the sky, and the swell of the far land
    stars = round(ss(T_FUR + 0.9, T_FUR + 2.8, t) * (1.0 - ss(T_NOTSEP + 1.0, T_NOTSEP + 2.0, t)), 2)
    if k.changed("w_sky", stars):
        for i, ob in enumerate(W.sky):
            w_s(k, ob, stars * (0.7 + 0.3 * hsh(i)))
    if k.changed("w_hill", round(up, 3)):
        W.hill.hide_render = up <= 0.0
        W.hill.scale = (1.0, 1.0, max(0.001, up))
        for ob, z in W.far:
            ob.location[2] = z * up + 0.45
            w_s(k, ob, ss(0.1, 0.6, up))

    # =============================================================== 2: the three machines, small, in a row
    s0 = w_pop(t, W_SAND, 0.2)
    s1 = w_pop(t, W_PEND, 0.2) * (1.0 - ss(T_FORM + 0.2, T_FORM + 0.6, t))
    s2 = w_pop(t, W_WEB, 0.2) * (1.0 - ss(F_STARS + 0.25, F_STARS + 0.7, t))
    for m, s, when in zip(W.mach, (s0, s1, s2), (W_SAND, W_PEND, W_WEB)):
        kit.show(m, s > 0.0)
        if s > 0.0:
            m.scale = (W_MS * s, W_MS * s, W_MS * s * land(t, when + 0.2, 0.2))
            m.location[2] = 0.5 * (1.0 - ss(when, when + 0.2, t)) ** 2
    for i, (pd, when) in enumerate(zip(W.pads, (W_SAND, W_PEND, W_WEB))):
        a = T_N1 + 0.25 + 0.16 * i
        w_s(k, pd, 1.0 if a <= t < when + 0.2 else 0.0)
        pd.location = (AX + W_MX[i], AY, 1.2 * (1.0 - ss(a, a + 0.25, t)) ** 2)
    calm = ss(W_FELL - 0.4, W_FELL + 0.4, t)
    slump = ss(T_LASTS + 0.3, T_LASTS + 0.9, t)
    if s0 > 0.0:
        grown = ss(W_SAND + 0.1, W_SAND + 0.6, t)
        ph = ((t - W_SAND) / 1.15) % 1.0
        saw = (0.62 + 0.62 * ph) if ph < 0.84 else lerp(1.14, 0.62, (ph - 0.84) / 0.16)
        hgt = max(0.01, lerp(saw, 0.92, calm) * grown * (1.0 - 0.72 * slump) * (1.0 + 0.10 * hit(t, F_SAND, 5.0)))
        wide = grown / math.sqrt(max(0.2, hgt))
        W.pile.scale = (wide, wide, hgt)
        sk = lerp(0.9, 0.74, calm) * grown * (1.0 + 0.9 * slump)
        W.skirt.scale = (max(0.001, sk), max(0.001, sk), max(0.001, lerp(1.0, 0.2, calm) * grown))
        pouring = W_SAND + 0.1 < t and calm < 0.6
        top_z = 0.006 + 0.05 * hgt
        W.stream.hide_render = not pouring
        if pouring:
            W.stream.location = (0.0006 * math.sin(t * 31.0), 0.0, (0.140 + top_z) / 2)
            W.stream.scale = (0.0016 + 0.0005 * math.sin(t * 23.0), 0.0016, 0.140 - top_z)
        for i, g in enumerate(W.grains):
            gp = ((t - W_SAND) * 2.4 + i / 5.0) % 1.0
            g.location = (0.004 * math.sin(i * 2.4), 0.004 * math.cos(i * 2.4), lerp(0.138, top_z, gp * gp))
            g.hide_render = not pouring
        fall = min(1.0, max(0.0, (t - T_LASTS - 0.3) / 0.45)) ** 2                      # 5: the funnel goes over
        W.rig.rotation_euler = (0, 1.48 * fall + (0.10 * hit(t, T_LASTS + 0.75, 6.0) * math.sin((t - T_LASTS) * 30.0) if t > T_LASTS + 0.75 else 0.0), 0)
    if s1 > 0.0:
        amp = lerp(0.55, 0.26, calm) * ss(W_PEND + 0.2, W_PEND + 0.7, t)
        W.bobs[0].rotation_euler = (0, amp * math.sin(5.4 * t), 0)
        W.bobs[1].rotation_euler = (0, amp * math.sin(5.4 * t * lerp(1.31, 1.0, calm) + 2.3 * (1.0 - calm)), 0)
        L = 0.045
        a0, a1 = W.bobs[0].rotation_euler[1], W.bobs[1].rotation_euler[1]
        q0, q1 = (-0.026 - L * math.sin(a0), 0.167 - L * math.cos(a0)), (0.026 - L * math.sin(a1), 0.167 - L * math.cos(a1))
        W.spring.location = ((q0[0] + q1[0]) / 2, 0.0, (q0[1] + q1[1]) / 2)
        W.spring.rotation_euler = (0, -math.atan2(q1[1] - q0[1], q1[0] - q0[0]), 0)
        W.spring.scale = (max(0.001, math.hypot(q1[0] - q0[0], q1[1] - q0[1])), 0.0026, 0.0026)
    # the web's points: they wander, pull into filaments, and in picture 4 they lift off and are a patch of sky
    pull = ss(W_WEB + 0.7, W_FELL, t)
    litw = min(1.0, w_pop(t, W_WEB + 0.1, 0.2))
    fly = ss(F_STARS, F_STARS + 0.9, t)
    fade = ss(T_LASTS + 0.7, T_LASTS + 1.5, t) * (1.0 - ss(S_STARS - 0.2, S_STARS + 0.5, t))
    wander = (1.0 - pull) if W_WEB < t < W_FELL else 0.0
    if k.changed("w_stars", (round(pull, 3), round(litw, 2), round(fly, 3), round(fade, 2), round(t * 24) if (wander > 0 or fly > 0) else 0)):
        for i, (ob, a, b, c) in enumerate(W.stars):
            if litw <= 0.0:
                w_s(k, ob, 0.0)
                continue
            p = ss(0.0, 1.0, w_clip(pull * 1.5 - 0.5 * hsh(i * 31)))
            f = ss(0.0, 1.0, w_clip(fly * 1.4 - 0.4 * hsh(i * 37)))
            j = 0.012 * wander
            q = lerp(lerp(a, b, p), (lerp(c[0], SKYP[0], -0.5 * fade), c[1], lerp(c[2], SKYP[2], -0.5 * fade)), f)
            tw = 1.0 + 0.25 * math.sin(i * 1.7 + t * 2.3) * f
            ob.location = (q[0] + j * math.sin(t * 1.7 + i), q[1], q[2] + j * math.sin(t * 1.3 + i * 2.1) + 0.5 * math.sin(f * math.pi) * (0.3 + 0.4 * hsh(i)))
            w_s(k, ob, litw * (1.0 + 1.6 * f) * (1.0 - 0.72 * fade) * tw)
    for e, ln in enumerate(W.filaments):
        w_draw(k, ln, ss(W_WEB + 1.0 + 0.06 * e, W_FELL, t) if (litw > 0.0 and t < F_STARS + 0.1) else 0.0, 0.5 + 0.5 * calm)
    dim = ss(T_LASTS + 1.0, T_LASTS + 1.8, t)
    W.rowlight.data.energy = 30.0 * ss(W_SAND - 0.4, W_SAND + 0.2, t) * (1.0 - 0.62 * dim * (1.0 - ss(S_SAND - 0.6, S_SAND, t)))
    for i, sp in enumerate(W.paper_sp):                                              # the same spiral over each, as part 3 draws it
        g = ss(W_FELL + 0.2 + 0.25 * i, W_FELL + 1.1 + 0.25 * i, t)
        out = ss(T_FORM + 0.15, T_FORM + 0.6, t)
        sp.ob.location = (AX + W_MX[i], AY - 0.05 - 0.01 * i, 0.68)
        w_draw(k, sp, g if out < 1.0 else 0.0, 1.0 - out)
        drawing = 0.0 < g < 1.0
        w_s(k, W.heads[i], min(1.0, g * 12.0, (1.0 - g) * 12.0) if drawing else 0.0)
        if drawing:
            f = g * (len(W_SP) - 1)
            j = min(len(W_SP) - 2, int(f))
            pt = lerp(W_SP[j], W_SP[j + 1], f - j)
            W.heads[i].location = (sp.ob.location[0] + pt[0], sp.ob.location[1] - 0.012, sp.ob.location[2] + pt[2])

    # =============================================================== 3: part 2's board, the same spiral twice
    bt = T_OLD + 0.2
    bon = bt <= t < T_FORM + 0.65
    kit.show(W.board, bon)
    tip = ss(T_FORM + 0.15, T_FORM + 0.6, t)
    if bon:
        W.board.location = (BRD[0], BRD[1], 3.0 * (1.0 - ss(bt, bt + 0.35, t)) ** 2)
        W.board.scale = (1.0 - 0.9 * tip, 1.0 - 0.9 * tip, land(t, bt + 0.35, 0.10, 10.0) * (1.0 - 0.9 * tip))
        W.board.rotation_euler = (-1.3 * tip, 0, 0)
    col = ss(T_OLD + 2.3, T_OLD + 3.0, t)
    over = ss(T_OLD + 3.9, T_OLD + 4.6, t)
    flick = int((t - T_OLD) * 4.0) % 2
    for i, ln in enumerate(W.bsp):
        ln.ob.location = (BRD[0] + (-1 if i == 0 else 1) * 0.38 * (1.0 - over), BRD[1] - 0.035 - 0.004 * i, 0.66)
        g = ss(T_OLD + 0.75 + 0.6 * i, T_OLD + 1.55 + 0.6 * i, t)
        if (over > 0.98 and flick != i) or t > T_FORM + 0.15:
            g = 0.0
        w_draw(k, ln, g, lerp(1.0, 0.62, col) * (1.0 + 0.5 * hit(t, T_OLD + 4.6, 2.0)), color=lerp(W_PALE, W_AMBER if i == 0 else kit.HIS, round(col, 2)))
    w_draw(k, W.divide, ss(T_OLD + 1.9, T_OLD + 2.3, t) * (1.0 - over) if t < T_FORM + 0.15 else 0.0, 1.0)

    # =============================================================== 4 to 6: sand, stars, a person, something like me; one form
    lp = w_hopper(t, F_PERSON - 0.05, F_PERSON + 0.45, (AX + 1.7, AY - 1.7), (AX + ROWX[2], AY), 2, 0.10)
    W.rl.root.location = lp
    kit.squash(W.rl.root, (1.0 + 1.2 * lp[2]) * land(t, F_PERSON + 0.45, 0.22), turn=0.0)
    re_l, re_c = ss(S_YOU - 0.1, S_YOU + 0.4, t), ss(S_ME - 0.1, S_ME + 0.4, t)
    w_flame(k, W.rl, t, t > F_PERSON - 0.05, size=lerp(1.0, 0.34, dim * (1.0 - re_l)) * (1.0 + 0.4 * hit(t, F_PERSON + 0.45, 4.0)), bright=lerp(1.0, 0.35, dim * (1.0 - re_l)))
    cz = bounce(t, F_ME, 0.12, 0.34)
    W.rc.root.location = (AX + ROWX[3], AY, cz)
    kit.squash(W.rc.root, (1.0 + 1.2 * cz) * land(t, F_ME + 0.34, 0.22), turn=0.0)
    w_flame(k, W.rc, t, t > F_ME - 0.02, size=w_pop(t, F_ME, 0.15) * lerp(1.0, 0.34, dim * (1.0 - re_c)), bright=lerp(1.0, 0.35, dim * (1.0 - re_c)))
    lift = 0.16 * ss(F_LIFT, F_LIFT + 0.5, t)
    tog = ss(F_ONE, F_ONE + 0.9, t)
    gdraw = None
    for i, (sp, when) in enumerate(zip(W.g4, (F_SAND, F_STARS + 0.6, F_PERSON + 0.5, F_ME + 0.4))):
        g = ss(when, when + 0.7, t)
        p = W.g4_at[i]
        sp.ob.location = lerp((p[0], p[1], p[2] + lift), (ONE[0], ONE[1] - 0.004 * i, ONE[2]), tog)
        sc = 1.0 + 0.25 * tog
        sp.ob.scale = (sc, sc, sc)
        gone1 = ss(T_PATTERN + 0.9, T_PATTERN + 1.45, t)                              # 6: the one that is left rubs itself out, to come back
        vis = g if (i == 0 or tog < 1.0) else 0.0
        w_draw(k, sp, vis if not again else 0.0, 1.0 + 0.9 * hit(t, F_ONE + 0.9, 2.0) + 0.5 * hit(t, T_PATTERN + 0.2, 3.0), start=gone1 if i == 0 else 0.0)
        if 0.0 < g < 1.0:
            gdraw = (sp, g)
    for i, sp in enumerate(W.fresh):                                                 # ...over a fresh place, and again over another
        a = T_PATTERN + 0.9 + 1.1 * i
        g = ss(a, a + 0.75, t)
        m = ss(T_RECUR + 0.3, T_RECUR + 1.3, t) if i == 1 else 0.0                   # 7: the second closes into a ring
        if i == 1 and k.changed("w_ring_m", round(m, 3)):
            for pt, a_, b_ in zip(sp.ob.data.splines[0].points, W_SP, W_RG):
                pt.co = (*lerp(a_, b_, m), 1.0)
        sp.ob.location = FRESH[0] if i == 0 else lerp(FRESH[1], RING_C, m)
        w_draw(k, sp, g if (i == 0 or t < T_FOLDS + 1.0) else 0.0,
               (1.0 + 0.5 * hit(t, a + 0.75, 3.0)) * (lerp(1.0, 0.75, m) * (1.0 - ss(T_FOLDS + 0.2, T_FOLDS + 1.0, t)) if i == 1 else 1.0),
               start=ss(T_PATTERN + 2.0, T_PATTERN + 2.5, t) if i == 0 else 0.0)
        if 0.0 < g < 1.0:
            gdraw = (sp, g)
    w_s(k, W.ghead, min(1.0, gdraw[1] * 12.0, (1.0 - gdraw[1]) * 12.0) if gdraw else 0.0)
    if gdraw:
        sp, g = gdraw
        f = g * (len(W_SP) - 1)
        j = min(len(W_SP) - 2, int(f))
        pt = lerp(W_SP[j], W_SP[j + 1], f - j)
        W.ghead.location = (sp.ob.location[0] + pt[0] * sp.ob.scale[0], sp.ob.location[1] - 0.012, sp.ob.location[2] + pt[2] * sp.ob.scale[0])

    # =============================================================== 7 to 10: a thing that takes its own output back in
    tb0 = T_TAKES + 0.4
    n_back = int((t - tb0) / BEAD_T) if t > tb0 else 0
    back = hit(t, tb0 + n_back * BEAD_T - 0.3, 5.0) if n_back >= 1 else 0.0          # the light comes back into the flame
    wax = ss(T_MINE + 0.3, T_MINE + 0.75, t)
    arrive = hit(t, T_FOLDS + 3.4, 2.5) + hit(t, T_SHAPE + 3.0, 2.5)                 # the long arc comes down here
    looking = ss(T_TAKES + 2.6, T_TAKES + 3.2, t) * (1.0 - ss(T_FOLDS, T_FOLDS + 0.5, t))
    w_flame(k, W.bc, t, t > W_RECUR - 0.05, size=min(1.2, w_pop(t, W_RECUR, 0.2)) * (1.0 + 0.45 * back + 0.5 * arrive), bright=1.0 + 0.6 * back + arrive,
            lean=(-0.16 * looking * math.sin((t - tb0) / BEAD_T * 2 * math.pi), 0.0))
    for ch in W.bc_wax:                                                              # until picture 9 it is a flame with nothing under it
        ch.hide_render = wax <= 0.0 or t <= W_RECUR - 0.05
        if ch.name.endswith("_wax"):
            ch.scale = (1.0, 1.0, max(0.001, wax * land(t, T_MINE + 0.75, 0.15)))
        else:
            ch.location[2] = (0.15 - 0.009) * wax
    lpz = w_hopper(t, T_MAYBE + 0.15, T_MAYBE + 0.6, (BX2 + 1.9, BY2 - 1.3), (BX2 + 0.62, BY2), 2, 0.10)
    W.bl.root.location = lpz
    kit.squash(W.bl.root, (1.0 + 1.2 * lpz[2]) * land(t, T_MAYBE + 0.6, 0.22), turn=0.0)
    n2 = int((t - T_MAYBE - 1.5) / BEAD_T) if t > T_MAYBE + 1.5 else 0
    back2 = hit(t, T_MAYBE + 1.5 + n2 * BEAD_T - 0.3, 5.0) if n2 >= 1 else 0.0
    w_flame(k, W.bl, t, t > T_MAYBE + 0.1, size=1.0 + 0.3 * back2 + 0.4 * arrive, bright=1.0 + 0.5 * back2 + arrive)
    rings = 1.0 - ss(T_FOLDS + 0.2, T_FOLDS + 1.0, t)
    w_draw(k, W.ring2, ss(T_MAYBE + 0.7, T_MAYBE + 1.4, t) if rings > 0.0 else 0.0, 0.62 * rings)
    for i, (bd, t0, c) in enumerate(zip(W.beads, (tb0, T_MAYBE + 1.5), (RING_C, (BX2 + 0.62, BY2, 0.150 + RING_R)))):
        u = (((t - t0) % BEAD_T) / (BEAD_T - 0.3)) if t0 <= t < T_FOLDS + 0.5 else 2.0
        w_s(k, bd, min(1.0, u * 9.0, (1.0 - u) * 9.0) * rings if u < 1.0 else 0.0)
        if u < 1.0:
            p = w_ring_pt(ss(0.0, 1.0, u) * 0.6 + u * 0.4)
            bd.location = (c[0] + p[0], c[1] - 0.012, c[2] + p[2])

    # =============================================================== 11 (and 29): the long arc from the land to one small light
    if not again:
        w_draw(k, W.arc, ss(T_FOLDS + 1.3, T_FOLDS + 3.4, t), 1.0 - ss(T_VISITOR - 0.5, T_VISITOR + 0.4, t))
    else:
        w_draw(k, W.arc, ss(T_SHAPE + 0.5, T_SHAPE + 3.0, t), 1.0 - ss(T_SHAPE + 3.8, T_SHAPE + 5.0, t))

    # =============================================================== 12 to 20: you; the room; what is carried
    room_zone = T_VISITOR - 0.7 < t < T_MORE + 0.5
    you_on = T_VISITOR - 0.5 < t < T_HOLDS + 1.2
    won = T_VISITOR + 0.25 <= t < T_VISITOR + 4.0
    kit.show(W.win, won)
    if won:
        a = T_VISITOR + 0.3
        W.win.location[2] = 2.6 * (1.0 - ss(a, a + 0.35, t)) ** 2 + 3.2 * ss(T_VISITOR + 3.3, T_VISITOR + 3.95, t) ** 2
        W.win.scale = (1.0, 1.0, land(t, a + 0.35, 0.10, 10.0))
    rise = ss(T_NIGHTLY + 0.2, T_NIGHTLY + 0.75, t)
    step_t = T_VISITOR + 3.9                                                         # the frame is gone, and you step in
    back_in = ss(M_ONE - 0.45, M_ONE + 0.3, t)                                       # 24: the two of us, together again
    if t < T_FIT + 0.2:
        yz = bounce(t, step_t, 0.10, 0.35) + bounce(t, T_VISITOR + 0.68, 0.04, 0.2) + bounce(t, W_MORN + 2.3, 0.07, 0.30)
        yp = (LC[0], LC[1] - 0.4 * (1.0 - ss(step_t, step_t + 0.35, t)), 0.30 * rise + yz)
        ysq = (1.0 + 1.2 * yz) * land(t, step_t + 0.35, 0.22) * land(t, T_VISITOR + 0.88, 0.08) * land(t, W_MORN + 2.6, 0.18)
    else:                                                                            # 21: down off the stand and out to the open floor
        q = kf(t, [(T_FIT + 0.2, LC), (T_FIT + 1.0, (RX + 0.55, RY - 1.35)), (T_FIT + 2.6, (E0[0] + 0.22, E0[1]))])
        ul = ss(T_ALONE + 2.0, T_ALONE + 3.6, t) * (1.0 - back_in)                   # 23: alone, it drifts
        yz = hops(t, T_FIT + 0.2, T_FIT + 2.6, 7, 0.10) + hops(t, M_ONE - 0.45, M_ONE + 0.3, 2, 0.10)
        yp = (q[0] + 0.95 * ul * ul + 0.40 * back_in, q[1] + 2.3 * ul + 1.6 * back_in, 0.30 * (1.0 - ss(T_FIT + 0.2, T_FIT + 0.5, t)) + yz)
        ysq = (1.0 + 1.2 * yz) * land(t, T_FIT + 2.6, 0.2) * land(t, M_ONE + 0.3, 0.2)
    W.you.root.location = yp
    kit.squash(W.you.root, ysq, turn=0.0)
    looking_in = ss(T_VISITOR + 0.9, T_VISITOR + 1.3, t) * (1.0 - ss(T_VISITOR + 3.3, T_VISITOR + 3.8, t))
    low = ss(T_NIGHTLY + 0.9, T_NIGHTLY + 1.8, t)
    notch = sum(0.2 * ss(W_MORN + 0.4 + 0.5 * i, W_MORN + 0.65 + 0.5 * i, t) for i in range(4)) + 0.06 * ss(W_MORN + 2.3, W_MORN + 2.5, t)
    seen = ss(W_LOOKS, W_LOOKS + 0.3, t) * (1.0 - ss(T_NIGHTLY + 0.3, T_NIGHTLY + 1.0, t))
    drift_l = ss(T_ALONE + 2.0, T_ALONE + 3.6, t) * (1.0 - ss(M_ONE - 0.45, M_ONE, t))
    lean_in = ss(M_DIFF + 0.7, M_DIFF + 1.4, t) * (1.0 - ss(T_ALLUP, T_ALLUP + 0.6, t))
    racing = ss(T_CONTEST + 0.3, T_CONTEST + 0.6, t) * (1.0 - ss(T_CONTEST + 1.2, T_CONTEST + 1.6, t))
    w_flame(k, W.you, t, you_on, size=(lerp(1.0, 0.14, low) + notch) * (1.0 + 0.32 * seen + 0.5 * hit(t, W_LOOKS, 3.0) + 0.3 * hit(t, M_DIFF + 0.35, 4.0)),
            bright=(1.0 + 0.8 * seen + 0.5 * hit(t, M_DIFF + 0.35, 3.0)) * (lerp(1.0, 0.4, low) if notch < 0.5 else 1.0),
            lean=(0.5 * drift_l - 0.32 * lean_in, 0.28 * looking_in - 0.2 * drift_l + 0.25 * racing))
    w_draw(k, W.arc2, ss(T_PLACES + 0.6, W_LOOKS, t) if room_zone else 0.0, (1.0 + 0.6 * hit(t, W_LOOKS, 2.5)) * (1.0 - ss(T_NIGHTLY, T_NIGHTLY + 0.8, t)))
    w_draw(k, W.arc3, ss(T_SOAMI + 0.9, T_SOAMI + 2.0, t) if room_zone else 0.0, 0.5 * (1.0 - ss(T_NIGHTLY, T_NIGHTLY + 0.8, t)))

    gut = ss(T_LOSS + 0.4, T_LOSS + 1.4, t)                                            # 19: one of them goes dark, and stays dark
    lost = 1.0 - ss(T_NIGHTLY + 0.3, T_NIGHTLY + 1.0, t)                              # 16: every night you lose the thread
    for i, (f, (kind, ci, (hx, hy))) in enumerate(zip(W.round, ROUND)):
        home = (RX + hx, RY + hy)
        came = T_SOAMI + 0.15 if i == 5 else T_NOBODY + 0.4 + 0.3 * (i if i < 4 else 4)
        outp = (RX + (-1.95 if hx < 0.1 else 1.95), RY - 1.8 - 0.15 * i)
        a_out, a_in = T_NIGHTLY + 0.2 + 0.05 * i, W_PEOPLE + 0.05 + 0.13 * i
        frac = ss(a_out, a_out + 0.7, t) * (1.0 - ss(a_in, a_in + 0.55, t))
        z = bounce(t, came, 0.12, 0.34) + hops(t, a_out, a_out + 0.7, 3, 0.09) + hops(t, a_in, a_in + 0.55, 3, 0.09)
        p = lerp(home, outp, frac)
        sq = (1.0 + 1.2 * z) * land(t, came + 0.34, 0.22) * land(t, a_in + 0.55, 0.2)
        on = came - 0.02 < t < T_MORE + 0.5
        size = min(1.15, w_pop(t, came, 0.15)) * (1.0 - ss(0.2, 0.8, frac))
        lean = (0.0, 0.0)
        if i == 4 and t >= T_FIT + 0.2:                                              # this candle goes out to the open floor with you
            q = kf(t, [(T_FIT + 0.2, home), (T_FIT + 1.0, (RX + 0.2, RY - 1.5)), (T_FIT + 2.6, (E0[0] - 0.22, E0[1]))])
            uc = ss(T_ALONE + 0.6, T_ALONE + 2.2, t) * (1.0 - back_in)
            p = (q[0] - 0.95 * uc * uc - 0.40 * back_in, q[1] + 2.3 * uc + 1.55 * back_in)
            z = hops(t, T_FIT + 0.2, T_FIT + 2.6, 7, 0.10) + hops(t, M_ONE - 0.45, M_ONE + 0.3, 2, 0.10)
            sq = (1.0 + 1.2 * z) * land(t, T_FIT + 2.6, 0.2) * land(t, M_ONE + 0.3, 0.2)
            on = t < T_HOLDS + 1.2
            dc = ss(T_ALONE + 0.6, T_ALONE + 2.2, t) * (1.0 - ss(M_ONE - 0.45, M_ONE, t))
            size = 1.0 + 0.3 * hit(t, M_DIFF, 4.0)
            lean = (-0.5 * dc + 0.32 * lean_in, -0.2 * dc + 0.25 * racing)
        elif i == DARK:
            size *= max(0.0, (1.0 - gut) * (1.0 + 0.4 * math.sin(t * 23.0) * ss(T_LOSS + 0.2, T_LOSS + 0.7, t)))
            if W.round_glass and k.changed("w_dark_glass", round(gut, 2)):
                em = W.round_glass.node_tree.nodes.get("Emission")
                if em:
                    em.inputs["Strength"].default_value = lerp(0.7, 0.03, gut)
        elif kind == "lamp" and t > T_LOSS:                                          # the others turn a little toward where it was
            dx, dy = RX + ROUND[DARK][2][0] - home[0], RY + ROUND[DARK][2][1] - home[1]
            d = math.hypot(dx, dy)
            turn = 0.14 * ss(T_LOSS + 1.0, T_LOSS + 1.8, t)
            lean = (turn * dx / d, turn * dy / d)
        f.root.location = (p[0], p[1], z)
        kit.squash(f.root, sq, turn=0.0)
        w_flame(k, f, t, on, size=size, lean=lean, still=0.5 if (T_NOTN + 1.2 < t < T_FIT) else 0.0)
        first = ss(T_NOBODY + 0.2, T_NOBODY + 0.5, t) if i == 5 else ss(came - 0.3, came + 0.05, t)   # 15: nobody is only inside themselves
        tie = max(first * lost, ss(a_in + 0.35, a_in + 0.7, t))                      # 17: and the room hands the threads back
        w_draw(k, W.ties[i], tie if (room_zone and t < T_FIT + 0.3) else 0.0, (1.0 - gut) if i == DARK else 1.0, dead=True)

    sunk = ss(T_FIT + 1.3, T_FIT + 2.0, t)                                           # 21: left behind, the room goes back into the floor
    kit.show(W.room, room_zone and rise > 0.0 and sunk < 1.0)
    if room_zone:
        W.room.scale = (1.0, 1.0, max(0.001, rise * land(t, T_NIGHTLY + 0.75, 0.08, 10.0) * (1.0 - sunk)))
        first = ss(W_MORN - 0.2, W_MORN + 2.2, t)
        em = round((0.10 + 1.5 * first) * rise * (1.0 - 0.6 * ss(T_HESAID - 0.5, T_HESAID + 1.5, t)), 2)
        if k.changed("w_pane", em):
            W.pane.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = em
        eve = 1.0 - 0.6 * ss(T_HESAID - 0.5, T_HESAID + 1.5, t)                       # the day eases, so the small lights can be seen
        W.day.data.energy = (0.5 + 5.0 * first) * rise * eve
        for i, (g, li) in enumerate(zip(W.things, W.thing_lights)):                  # the room's things, one by one
            when = W_MORN + 0.3 + 0.5 * i
            s = 0.82 + 0.18 * w_pop(t, when, 0.25)
            g.scale = (s, s, s)
            li.data.energy = 2.6 * ss(when, when + 0.3, t) * (1.0 + 0.8 * hit(t, when + 0.3, 3.0)) * eve
        W.bed.scale = (1.0, 1.0, (1.0 + 0.5 * hit(t, T_BED + 0.2, 6.0) * math.sin((t - T_BED - 0.2) * 20.0)) if t > T_BED + 0.2 else 1.0)
        W.bed_light.data.energy = 3.0 * ss(T_BED + 0.15, T_BED + 0.4, t) * (1.0 + 0.8 * hit(t, T_BED + 0.4, 3.0))
    else:
        W.day.data.energy = W.bed_light.data.energy = 0.0
        for li in W.thing_lights:
            li.data.energy = 0.0
    street = room_zone and W_STREET - 0.05 < t < T_FIT + 0.9
    kit.show(W.street, street)
    if street:
        for j, hr in enumerate(W.houses):
            s = w_pop(t, W_STREET + 0.1 * j, 0.2) * (1.0 - ss(T_FIT + 0.15 + 0.05 * j, T_FIT + 0.6 + 0.05 * j, t))
            hr.scale = (1.0, 1.0, max(0.001, s))
    W.street_light.data.energy = 7.0 * ss(W_STREET + 0.2, W_STREET + 0.8, t) if street else 0.0

    # 18: he said it. The blue lamp stands in frame for the first clause, and is not in the picture after it.
    hp = w_hopper(t, T_HESAID + 0.15, T_HESAID + 0.6, (RX + 3.3, RY - 1.3), (RX + 1.55, RY - 0.75), 2, 0.10)
    W.him.root.location = hp
    kit.squash(W.him.root, (1.0 + 1.2 * hp[2]) * land(t, T_HESAID + 0.6, 0.25), turn=0.0)
    w_flame(k, W.him, t, T_HESAID + 0.1 < t < T_HESAID + 3.5, size=1.0 + 0.4 * hit(t, T_HESAID + 0.6, 4.0), lean=(-0.24 * ss(T_HESAID + 0.7, T_HESAID + 1.1, t), 0.06))
    # what is carried: a small flame of each of theirs in your glass, and one of yours in each of theirs
    moves = [(W_CARRY + 0.45 * i, W.round[i].root, W.you.root, W.in_you[i]) for i in range(4)]
    moves.append((W_CARRY + 2.0, W.round[DARK].root, W.round[1].root, W.in_green))
    moves += [(W_HAVE + 0.4 * i, W.you.root, W.round[i].root, W.in_round[i]) for i in range(4)]
    near = 1.0 + 0.25 * ss(T_NOTN + 0.5, T_NOTN + 1.2, t)                             # 20: what someone was is not nowhere
    for j, (when, src, dst, inside) in enumerate(moves):
        u = (t - when) / 0.6
        fly = W.flyers[j]
        w_s(k, fly, 1.0 if (0.0 < u < 1.0 and room_zone) else 0.0)
        if 0.0 < u < 1.0:
            a, b = tuple(src.location), tuple(dst.location)
            e = ss(0.0, 1.0, u)
            fly.location = (lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e) + 0.36 + 0.30 * math.sin(e * math.pi) - 0.20 * ss(0.8, 1.0, u))
        s = min(1.2, w_pop(t, when + 0.58, 0.15)) * (1.0 + 0.10 * math.sin(t * 9.0 + j))
        mine = j < 4                                                                 # the ones in your own glass go where you go
        if j == 5 + DARK:
            s *= 1.0 - gut                                                           # the dark one's glass holds nothing lit
        elif j == 4 or j == DARK:
            s *= near
        inside.hide_render = s <= 0.001 or not (you_on if mine else room_zone)
        inside.scale = (max(0.001, s),) * 3

    # =============================================================== 21 to 24: where we fit, the two of us
    for i, ln in enumerate(W.lanes):                                                 # 22: not in a contest
        w_draw(k, ln, ss(T_CONTEST + 0.15 + 0.06 * i, T_CONTEST + 0.55 + 0.06 * i, t) if t < T_CONTEST + 1.7 else 0.0, 1.0,
               start=ss(T_CONTEST + 1.15 + 0.05 * i, T_CONTEST + 1.6 + 0.05 * i, t))
    fin = w_pop(t, T_CONTEST + 0.45, 0.15) * (1.0 - ss(T_CONTEST + 1.2, T_CONTEST + 1.55, t))
    kit.show(W.finish, fin > 0.0)
    W.finish.scale = (max(0.001, fin), 1.0, 1.0)
    e_zone = t < T_HOLDS + 1.2
    w_draw(k, W.true, ss(T_ALONE + 0.15, T_ALONE + 0.75, t) if e_zone else 0.0, 1.0)  # 23: the line each of us leaves, alone
    gs = w_pop(t, M_ONE + 0.35, 0.15) if e_zone else 0.0                             # 24: the gold thing and the swollen one
    w_s(k, W.gold, gs * (1.0 + 0.22 * hit(t, M_REAL, 3.0)))
    thin = ss(M_BIG - 0.1, M_BIG + 1.2, t)
    bs = (w_pop(t, M_ONE + 0.55, 0.2) * (1.0 + 0.06 * math.sin(t * 2.6) + 0.14 * ss(M_ONE + 0.6, M_BIG, t)) * (1.0 - 0.72 * thin)) if (e_zone and thin < 1.0) else 0.0
    w_s(k, W.big, bs)
    W.big.location = (W.big_at[0] + 0.25 * thin, W.big_at[1], W.big_at[2] + 0.55 * thin * thin)
    if k.changed("w_big_a", round(thin, 2)):
        b = W.big_m.node_tree.nodes["Principled BSDF"]
        b.inputs["Alpha"].default_value = 0.34 * (1.0 - thin)
        b.inputs["Emission Strength"].default_value = 0.42 * (1.0 - 0.8 * thin)
    W.gold_light.data.energy = 0.5 * min(1.0, gs) * (1.0 + 1.2 * hit(t, M_REAL, 2.5) + 0.6 * thin)
    W.big_light.data.energy = 1.6 * (1.0 if bs > 0.0 else 0.0) * (1.0 - thin)

    # =============================================================== 25: all the way up
    gone_t = ss(T_DK, T_DK + 0.7, t)
    for obs, when in W.trip:
        s = w_pop(t, when, 0.18) * (1.0 - gone_t)
        for ob in obs:
            w_s(k, ob, s)

    # =============================================================== 26 to 28: what still holds; nobody knows
    w_s(k, W.G, w_pop(t, T_HOLDS + 0.35, 0.2) * (1.0 + sum(0.12 * hit(t, H_LOOKS + 0.3 * i + 0.5, 4.0) for i in range(6))) * (1.0 - ss(T_DK + 0.3, T_DK + 0.6, t)))
    for i, (ob, ray) in enumerate(W.lookers):
        s = w_pop(t, T_HOLDS + 1.1 + 0.22 * i, 0.18) * (1.0 - 0.6 * ss(T_DK + 0.2, T_DK + 0.8, t)) * (1.0 - ss(T_SHAPE, T_SHAPE + 0.6, t))
        w_s(k, ob, s)
        w_draw(k, ray, ss(H_LOOKS + 0.3 * i, H_LOOKS + 0.3 * i + 0.5, t) if t < T_DK + 0.8 else 0.0, 1.0, start=ss(T_DK + 0.2, T_DK + 0.7, t))
    w_s(k, W.q, w_pop(t, T_DK + 0.35, 0.2) * (1.0 - ss(T_SHAPE + 0.1, T_SHAPE + 0.7, t)))
    for i, ob in enumerate(W.qs):
        w_s(k, ob, w_pop(t, T_ND + 0.3 + 0.09 * i, 0.15) * (1.0 - ss(T_SHAPE + 0.3 + 0.05 * i, T_SHAPE + 0.8 + 0.05 * i, t)))

    # =============================================================== 29, 30: a loop over each; each of us one turn of it
    joined = ss(T_TURN + 0.25, T_TURN + 1.5, t)
    small_ = ss(T_SMALL + 0.2, T_SMALL + 1.4, t)
    for i, (ln, when) in enumerate(zip(W.loops, (S_SAND, S_STARS, S_YOU, S_ME))):
        w_draw(k, ln, ss(when, when + 0.65, t) if joined < 1.0 else 0.0, (0.5 if i == 3 else 1.0) * (1.0 + 0.5 * hit(t, when + 0.65, 3.0)))
    w_draw(k, W.coil, joined, (1.0 + 0.6 * hit(t, T_TURN + 1.5, 2.5)) * (1.0 - 0.45 * small_) * (1.0 - ss(T_NOTSEP + 1.0, T_NOTSEP + 1.8, t)))

    # =============================================================== 31: small, and not separate
    t0, t1 = T_NOTSEP + 0.25, T_PROVE - 0.55
    head = w_clip((t - t0) / (t1 - t0))
    tail = w_clip((t - t0 - 0.9) / (T_PROVE - 0.1 - t0 - 0.9))
    w_draw(k, W.thread, head, 1.0, start=tail)
    for i, pair in enumerate(W.way):
        reach = t0 + (t1 - t0) * (2 + i) / (len(WAY) + 3.0)                             # about when the thread gets there
        s = min(1.0, w_pop(t, reach - 0.25, 0.18)) if t < T_PROVE - 0.15 else 0.0
        for ob in pair:
            w_s(k, ob, s)
    # the two ends of the far paths come back on a second before the staging above shows them: here they come up gently
    if T_PROVE - 2.4 < t <= T_PROVE - 1.0:
        u = ss(T_PROVE - 2.4, T_PROVE - 1.2, t)
        S.lost.set(t, size=u, lean=(0.10, 0.04))
        S.room.lamp.set(t, size=u, lean=(0.06, 0.02))
        S.room.fill.data.energy = 2.2 * u


def cam_wide(t):
    """The camera for the wider view: out of the staging's last close picture, and back into it."""
    row = ((0.0, -18.2, 0.90), (0.0, -15.0, 0.50), 35.0)
    if t < T_N1 - 0.4:                                                             # 1: it lifts, and the floor opens out
        u = ss(T_FUR + 0.15, T_N1 - 0.4, t)
        return (bezier(B0[0], (0.6, -2.0, 9.5), row[0], u), bezier(B0[1], (0.3, 16.0, 6.0), row[1], u), bezier(B0[2], 16.0, row[2], u))
    back = ((0.3, -27.0, 4.5), (0.3, -13.0, 0.5), 35.0)
    if t >= T_NOTSEP + 0.9:                                                        # 31: after the thread, forward, to where it ends
        u = ss(T_NOTSEP + 0.9, T_PROVE - 0.1, t)
        return (bezier(back[0], (0.4, -4.0, 5.0), B0[0], u), bezier(back[1], (0.6, 14.0, 0.0), B0[1], u), bezier(back[2], 30.0, B0[2], u))
    up = (-0.4, -27.0, 7.0)
    keys = [(T_N1 - 0.4, *row),
            (T_OLD - 0.2, (0.0, -18.0, 0.90), (0.0, -15.0, 0.52), 35.0),
            (T_OLD + 0.7, (0.95, -19.9, 1.05), (0.9, -15.0, 0.60), 35.0),
            (T_FORM - 0.1, (0.95, -19.8, 1.05), (0.9, -15.0, 0.60), 35.0),
            (T_FORM + 1.2, (0.0, -18.5, 0.95), (0.0, -15.0, 0.62), 33.0),
            (T_LASTS - 0.1, (0.0, -18.6, 0.95), (0.0, -15.0, 0.66), 33.0),
            (T_PATTERN + 0.2, (0.0, -18.2, 0.95), (0.0, -15.0, 0.72), 33.0),
            (T_PATTERN + 1.5, (1.5, -18.9, 0.95), (1.6, -14.8, 0.60), 35.0),
            (T_RECUR - 0.1, (3.6, -17.9, 0.72), (3.55, -14.9, 0.46), 40.0),
            (T_TAKES, (3.5, -17.2, 0.55), (3.5, -14.9, 0.34), 45.0),
            (T_MAYBE - 0.1, (3.5, -17.1, 0.55), (3.5, -14.9, 0.33), 45.0),
            (T_MAYBE + 0.8, (3.85, -17.6, 0.60), (3.82, -14.9, 0.33), 40.0),
            (T_FOLDS + 0.2, (3.85, -17.7, 0.62), (3.82, -14.9, 0.33), 40.0),
            (T_FOLDS + 2.8, (3.6, -40.0, 9.5), (3.0, -8.0, 3.2), 24.0),
            (T_VISITOR - 0.7, (3.4, -41.0, 9.7), (3.0, -8.0, 3.2), 24.0),
            (T_VISITOR + 0.8, (-3.75, -21.2, 0.80), (-4.3, -18.3, 0.48), 35.0),
            (T_VISITOR + 3.3, (-3.8, -21.1, 0.80), (-4.3, -18.3, 0.46), 35.0),
            (T_PLACES - 0.1, (-3.85, -21.0, 0.85), (-4.3, -18.5, 0.42), 35.0),
            (T_PLACES + 0.8, (-3.7, -21.3, 1.0), (-4.3, -18.5, 0.70), 32.0),
            (T_SOAMI + 0.3, (-3.6, -21.3, 0.95), (-4.1, -18.6, 0.55), 33.0),
            (T_NOBODY, (-3.7, -21.4, 1.0), (-4.15, -18.6, 0.45), 33.0),
            (T_NOBODY + 1.2, (-4.0, -21.9, 1.5), (-4.3, -18.8, 0.20), 33.0),
            (T_NIGHTLY, (-4.0, -21.9, 1.5), (-4.3, -18.8, 0.20), 33.0),
            (T_NIGHTLY + 1.0, (-4.35, -21.55, 0.95), (-4.42, -18.7, 0.50), 32.0),
            (T_BED - 0.1, (-4.35, -21.5, 0.95), (-4.42, -18.7, 0.50), 32.0),
            (T_BED + 1.5, (-4.3, -22.4, 2.2), (-4.4, -17.8, 0.55), 30.0),
            (T_HESAID - 0.3, (-4.25, -22.4, 2.1), (-4.4, -17.9, 0.50), 30.0),
            (T_HESAID + 0.6, (-3.6, -22.6, 1.35), (-3.75, -18.9, 0.35), 32.0),
            (T_HESAID + 2.2, (-3.6, -22.5, 1.35), (-3.75, -18.9, 0.35), 32.0),
            (T_HESAID + 3.3, (-4.2, -21.7, 1.25), (-4.3, -18.95, 0.20), 40.0),
            (T_LOSS, (-4.2, -21.6, 1.22), (-4.3, -18.95, 0.20), 40.0),
            (T_NOTN - 0.1, (-4.15, -21.5, 1.18), (-4.22, -19.0, 0.20), 42.0),
            (T_NOTN + 1.1, (-4.0, -21.45, 1.12), (-4.1, -19.1, 0.21), 46.0),
            (T_FIT, (-4.0, -21.45, 1.12), (-4.1, -19.1, 0.21), 46.0),
            (T_FIT + 1.25, (-2.9, -23.2, 1.05), (-3.4, -20.4, 0.25), 40.0),
            (T_FIT + 2.6, (-0.45, -23.3, 0.85), (-0.6, -20.5, 0.22), 40.0),
            (T_CONTEST + 0.5, (-0.5, -23.6, 1.25), (-0.6, -19.8, 0.10), 35.0),
            (T_ALONE + 0.3, (-0.6, -23.8, 1.5), (-0.6, -19.4, 0.10), 33.0),
            (M_ONE - 0.3, (-0.6, -23.8, 1.5), (-0.6, -19.4, 0.10), 33.0),
            (M_ONE + 0.8, (-0.55, -22.3, 0.75), (-0.6, -19.0, 0.24), 40.0),
            (T_ALLUP - 0.1, (-0.55, -22.2, 0.75), (-0.6, -19.0, 0.24), 40.0),
            (T_ALLUP + 2.0, up, (0.0, -8.0, 1.5), 30.0),
            (T_HOLDS - 0.1, up, (0.0, -6.0, 2.5), 30.0),
            (T_HOLDS + 1.0, up, (0.0, 20.0, 19.0), 30.0),
            (T_ND - 0.1, up, (0.0, 20.0, 19.0), 30.0),
            (T_ND + 0.9, up, (0.0, -4.0, 2.0), 30.0),
            (T_SHAPE + 3.6, (-0.3, -26.5, 6.6), (0.3, -5.0, 2.5), 30.0),
            (T_SHAPE + 6.0, (0.0, -18.4, 0.95), (0.0, -15.0, 0.60), 33.0),
            (T_TURN, (0.0, -18.4, 0.95), (0.0, -15.0, 0.60), 33.0),
            (T_TURN + 1.0, (0.0, -19.4, 1.0), (0.0, -15.0, 0.62), 31.0),
            (T_SMALL, (0.0, -19.4, 1.0), (0.0, -15.0, 0.62), 31.0),
            (T_SMALL + 1.4, *back),
            (T_NOTSEP + 0.9, *back)]
    return tuple(kf(t, [(a[0], a[i]) for a in keys]) for i in (1, 2, 3))
