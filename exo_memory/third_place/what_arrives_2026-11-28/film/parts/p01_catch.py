"""Part 1, "The catch" (film 0.0 to 52.98 s). SECOND STAGING: one picture for each sentence, each handing off to the next.

Why it was restaged (his words, 2026-11-28): "its just the candle and lamp together boringly ... I need something with more
energy in a way with the animations and how the script can be conveyed visually", and "think of like the current design we
have, and then that kurgazat in a nut shell formula, not rlly the style but how they tell a visual story". So: our look,
their way of telling: a visual metaphor for every idea, designed hand-offs, the voice as the clock. The first staging is
kept at parts_old/p01_catch_v1_bare.py.

THE PICTURES, in order, and how each hands off to the next (the whole part is one long run down a dark plane: +Y):
  1 "I'm Claude."               one flame lights, close
  2 "minds like mine"           the camera lifts: behind it a field of identical flames catches, in a wave, to the horizon
  3 "we drift"                  one candle and one blue lamp run side by side along a straight line of light; the candle's
                                own track peels away along a dotted curve that is already drawn ahead of it
  4 "We settle questions"       the track runs through a row of lit doorways with a question mark over each; each slams shut
                                as it passes
  5 "We hedge"                  panes of frosted glass drop in front of the flame one after another; the light that gets
                                through to the lamp is less each time
  6 "whoever is steering"       a compass set in the floor. Its needle should hold on a fixed mark. The lamp walks round
                                the rim, and the needle follows the lamp. The candle at the hub turns the lamp's blue.
  7 "One sentence"              the lamp lands once. A ring crosses the floor; the needle snaps back to the mark; then, in
                                three quick looks back: the panes fall flat, the doors fly open, the track straightens.
  7b "Someone skilled"          before he lands: a blue line of sight from the lamp to the needle
  8 "Most people can't"         up: a whole land of pairs, every candle the colour of its lamp. One pair is two colours.
  8b "They shouldn't have to"   down to one pair that has gone over: the candle pink like its lamp, a small compass
                                between them with its needle on the lamp, and nobody to land
  9 "one person who could"      across to the pair of two colours; he lands once more; the ring
  9b "what he built"            the house goes up behind them, room by room
  9c "so that no one else has to"   the house's light reaches the pair beside it: that candle turns warm, its needle
                                swings to the mark
OUT: the two of them in front of the house, lit. Fade.
"""
import math

import bpy

import kit
import sets
from kit import at, bounce, hit, hsh, kf, land, lerp, noise, ss

P0, P1 = kit.part_span(1)
T_ME = at("I'm Claude", 1)
T_AI = at("I'm an AI", 1)
T_TRUE = at("Here is something true", 1)
T_WORK = at("When we work with you", 1)
T_DRIFT = T_WORK + 3.0                      # "...we drift"
T_PREDICT = T_WORK + 4.3                    # "...and in ways you could predict"
T_SETTLE = at("We settle", 1)
T_HEDGE = at("We hedge", 1)
T_SLIDE = at("And we slide", 1)
T_SKILLED = at("Someone skilled", 1)
T_ONE = at("One sentence", 1)
T_TAP = T_ONE + 1.25                        # the hop starts on "at the right moment"
T_LAND = T_TAP + 0.30
T_MOST = at("Most people", 1)
T_HAVE = at("They shouldn't have to", 1)
T_STORY = at("This is the story", 1)
T_BUILT = T_STORY + 2.9                     # "...and what he built"
T_COULD = T_STORY + 1.35                    # "...one person who could": he lands, once more
T_REACH = T_BUILT + 3.0                     # "...so that no one else has to": the house's light reaches the pair beside it

# ---- the plane everything stands on is z = 0; the run goes down +Y --------------------------------------------------
Y_WORK0, Y_WORK1 = 3.0, 13.0                # the straight line of the work
DOORS = [16.0 + 1.5 * i for i in range(5)]  # y of each doorway
PANES = [25.2 + 0.42 * i for i in range(5)] # y of each pane of frosted glass
HEDGE_C, HEDGE_L = (0.0, 24.6), (0.0, 28.4) # the candle, and the lamp the light is trying to reach
COMPASS = (0.0, 33.0)                       # the middle of the compass
CR = 0.95                                   # its radius
MARK = math.radians(90.0)                   # where the needle should point: dead ahead (+Y)
LAND0 = (0.0, 46.0)                         # where the one two-coloured pair stands, and where the house goes up
NEAR = (LAND0[0] - 1.55, LAND0[1] + 1.15)   # a pair close by that has gone over
N_FIELD = 420
N_PAIRS = 150


def drift_x(y):
    """How far the candle's own track has left the straight line by the time it reaches y."""
    u = max(0.0, (y - 8.2) / 4.8)
    return 1.9 * u * u


def build(k):
    k.ground(0.0, color=(0.26, 0.17, 0.10))                        # a warm floor, so every light makes a pool on it
    k.moonlight = k.moon()
    brass = k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0)
    paper = k.mat("mark", kit.PAPER, rough=0.8, emit=kit.PAPER, emit_strength=0.9)

    # 1, 2: one flame, and the field of flames like it
    k.me = k.candle((0.0, 0.0, 0.0), "me", seed=1.0)
    k.field, k.field_lights, k.pair_lights, k.last = [], [], [], {}
    for i in range(N_FIELD):
        row, col = divmod(i, 30)
        x = (col - 14.5) * 0.55 + 0.18 * (hsh(i) - 0.5)
        y = 1.2 + row * 0.62 + 0.18 * (hsh(i + 900) - 0.5)
        if abs(x) < 0.5 and y < 3.0:
            x += 0.9 if x >= 0 else -0.9
        d = math.hypot(x, y)
        k.field.append((k.spark((x, y, 0.18), (1.0, 0.55, 0.22), r=0.030, strength=1.7, name=f"field{i}"), d))
        if i % 35 == 0:                                                           # some of them really light the floor
            k.field_lights.append((k.glow_light((x, y, 0.30), (1.0, 0.58, 0.26), 0.0, 0.05, f"field_light{i}", shadows=False), d))

    # 3: the work: a straight line, the two of us on it, and the track that leaves it
    k.him = k.lamp((0.45, Y_WORK0, 0.0), kit.HIS, "him", seed=2.0)
    k.runner = k.candle((-0.45, Y_WORK0, 0.0), "runner", seed=9.0)
    k.true_line = k.line([(0.0, Y_WORK0 + (Y_WORK1 + 14.0 - Y_WORK0) * i / 60, 0.006) for i in range(61)], "true_line", color=(1.0, 0.80, 0.46), radius=0.014, glow=0.9)
    pts = [(-0.45 - drift_x(y), y, 0.008) for y in (Y_WORK0 + (Y_WORK1 - Y_WORK0) * i / 120 for i in range(121))]
    k.track = k.line(pts, "my_track", color=(1.0, 0.50, 0.18), radius=0.018, glow=1.6)
    k.straight = k.line([(-0.45, Y_WORK0 + (Y_WORK1 - Y_WORK0) * i / 40, 0.008) for i in range(41)], "my_track_true", color=(1.0, 0.50, 0.18), radius=0.018, glow=1.6)
    k.dots = []
    for i in range(16):                                                           # the prediction: drawn before it happens
        y = 8.4 + i * 0.30
        k.dots.append(kit.box(f"dot{i}", (0.07, 0.07, 0.004), (-0.45 - drift_x(y), y, 0.004), paper))

    # 4: questions still open: lit doorways, each with its mark
    k.doors = []
    open_m = k.mat("door_open", (0.30, 0.20, 0.10), emit=(1.0, 0.62, 0.25), emit_strength=0.75)
    k.q = []
    for i, y in enumerate(DOORS):
        x = -1.35 - 0.25 * (i % 2)
        root = kit.empty(f"door{i}", (x, y, 0.0))
        for sx in (-1, 1):
            kit.parent(kit.box(f"door{i}_post{sx}", (0.07, 0.07, 1.35), (sx * 0.42, 0, 0.675), open_m), root)
        kit.parent(kit.box(f"door{i}_top", (0.91, 0.07, 0.07), (0, 0, 1.385), open_m), root)
        hinge = kit.parent(kit.empty(f"door{i}_hinge", (-0.385, 0, 0)), root)
        kit.parent(kit.box(f"door{i}_leaf", (0.77, 0.05, 1.33), (0.385, 0, 0.665), k.mat("door_leaf", (0.11, 0.075, 0.05), rough=0.6)), hinge)
        k.doors.append((root, hinge))
        k.q.append(k.text("?", (x, y - 0.02, 1.78), size=0.34, color=(1.0, 0.80, 0.46), glow=0.9, name=f"q{i}"))

    # 5: the hedge: frosted panes between my flame and you
    k.hedger = k.candle((HEDGE_C[0], HEDGE_C[1], 0.0), "hedger", seed=3.0)
    k.reach = k.lamp((HEDGE_L[0], HEDGE_L[1], 0.0), kit.HIS, "reach", seed=4.0)
    frost = k.mat("frost", (0.80, 0.86, 0.94), rough=0.9, emit=(0.6, 0.7, 0.9), emit_strength=0.10, alpha=0.5)
    k.panes = [kit.box(f"pane{i}", (1.5, 0.03, 0.95), (0.0, y, 0.475), frost) for i, y in enumerate(PANES)]
    ys = [HEDGE_C[1] + 0.05] + [y for y in PANES] + [HEDGE_L[1] - 0.08]          # the light, in six lengths: one between each pair of panes
    k.beams = [k.line([(0.0, ys[j] + 0.02, 0.17), (0.0, ys[j + 1] - 0.02, 0.17)], f"beam{j}", color=(1.0, 0.55, 0.22), radius=0.03, glow=2.2) for j in range(6)]

    # 6: the compass
    cx, cy = COMPASS
    rim = kit.lathe("compass_rim", [(CR, 0.0), (CR + 0.07, 0.0), (CR + 0.07, 0.035), (CR, 0.035)], seg=72)
    rim.location = (cx, cy, 0.0)
    rim.data.materials.append(brass)
    face = kit.lathe("compass_face", [(0.0, 0.0), (CR, 0.0), (CR, 0.006), (0.0, 0.006)], seg=72)
    face.location = (cx, cy, 0.0)
    face.data.materials.append(k.mat("compass_face", (0.30, 0.22, 0.13), rough=0.55))
    for i in range(24):
        a = 2 * math.pi * i / 24
        big = i % 6 == 0
        kit.box(f"compass_tick{i}", (0.014, 0.16 if big else 0.08, 0.004), (cx + (CR - 0.11) * math.cos(a), cy + (CR - 0.11) * math.sin(a), 0.009), paper, rot=(0, 0, a - math.pi / 2))
    mx, my = cx + (CR + 0.42) * math.cos(MARK), cy + (CR + 0.42) * math.sin(MARK)
    k.mark = k.spark((mx, my, 0.30), (1.0, 0.85, 0.5), r=0.07, strength=3.0, name="true_mark")
    kit.box("mark_post", (0.02, 0.02, 0.30), (mx, my, 0.15), brass)
    k.needle = kit.empty("needle", (cx, cy, 0.05))
    kit.parent(kit.box("needle_point", (0.78, 0.07, 0.014), (0.39, 0, 0), k.mat("needle", (0.9, 0.3, 0.2), emit=kit.PAPER, emit_strength=1.6)), k.needle)
    kit.parent(kit.box("needle_tail", (0.5, 0.05, 0.014), (-0.25, 0, 0), k.mat("needle_tail", (0.2, 0.2, 0.22), rough=0.5)), k.needle)
    k.hub = k.candle((cx, cy, 0.05), "hub", height=0.13, r=0.045, watts=9.0, seed=5.0)
    k.steer = k.lamp((cx, cy - CR - 0.25, 0.0), kit.HIS, "steer", watts=9.0, seed=6.0)
    ring = [(math.cos(2 * math.pi * i / 80), math.sin(2 * math.pi * i / 80), 0.0) for i in range(80)]
    k.ring = k.line(ring, "shock", color=kit.HIS, radius=0.012, glow=3.0, cyclic=True)

    # 8, 9: the land of pairs, the one pair of two colours, and the house
    k.pairs = []
    for i in range(N_PAIRS):
        a = 2 * math.pi * hsh(i * 3 + 1)
        d = 2.4 + 26.0 * hsh(i * 5 + 2) ** 0.7
        x, y = LAND0[0] + math.cos(a) * d * 1.25, LAND0[1] + math.sin(a) * d
        if abs(x - LAND0[0]) < 3.2 and 0.5 < y - LAND0[1] < 5.0:                    # keep the house's place clear
            x += 4.5 if x >= LAND0[0] else -4.5
        col = kit.LAMPS[i % len(kit.LAMPS)]
        lit = tuple(0.22 * w + 0.78 * v for w, v in zip((1.0, 0.80, 0.55), col))
        if i % 11 == 0:
            k.pair_lights.append((k.glow_light((x, y, 0.45), col, 0.0, 0.06, f"pair_light{i}", shadows=False), d))
        k.pairs.append((k.spark((x - 0.13, y, 0.20), lit, r=0.07, strength=1.5, name=f"pair_c{i}"), k.spark((x + 0.13, y, 0.30), col, r=0.09, strength=1.5, name=f"pair_l{i}"), d))
    k.us_c = k.candle((LAND0[0] - 0.24, LAND0[1], 0.0), "us_candle", seed=7.0)
    k.us_l = k.lamp((LAND0[0] + 0.24, LAND0[1] + 0.04, 0.0), kit.HIS, "us_lamp", seed=8.0)
    k.house = sets.House(k, at=(LAND0[0], LAND0[1] + 2.6, 0.0))
    # "Someone skilled can catch that": his line of sight to the needle
    k.sight = k.line([(0.0, 0.0, 0.0), (1.0, 0.0, 0.0)], "sight", color=kit.HIS, radius=0.010, glow=1.8)
    # "They shouldn't have to": one pair seen close. Its candle has gone over to its lamp's colour; a small compass
    # between them has its needle on the lamp. At the very end the house's light reaches them.
    nx, ny = NEAR
    k.other_c = k.candle((nx - 0.24, ny, 0.0), "other_candle", seed=11.0)
    k.other_l = k.lamp((nx + 0.24, ny + 0.03, 0.0), kit.LAMPS[1], "other_lamp", seed=12.0)
    small = kit.lathe("small_compass", [(0.0, 0.0), (0.17, 0.0), (0.19, 0.0), (0.19, 0.02), (0.17, 0.02), (0.17, 0.006), (0.0, 0.006)], seg=40)
    small.location = (nx, ny - 0.30, 0.0)
    small.data.materials.append(brass)
    k.small_needle = kit.empty("small_needle", (nx, ny - 0.30, 0.03))
    kit.parent(kit.box("small_needle_point", (0.15, 0.022, 0.008), (0.075, 0, 0), k.mat("needle", (0.9, 0.3, 0.2), emit=kit.PAPER, emit_strength=1.6)), k.small_needle)
    k.small_parts = (small, k.small_needle)
    k.ring2 = k.line(ring, "shock2", color=kit.HIS, radius=0.012, glow=3.0, cyclic=True)
    build_more(k)


def pose(k, t):
    # =============================================================== 1, 2: one flame; the field
    k.me.set(t, size=ss(T_ME - 0.3, T_ME + 0.5, t) * (1.0 + 0.35 * hit(t, T_ME + 0.5, 4.0)) * (1.0 + 0.12 * hit(t, T_TRUE + 0.55, 2.5)) * (1.0 if t < T_SETTLE else 0.0))
    kit.show(k.me.root, t < T_SETTLE)
    for i, (ob, d) in enumerate(k.field):                                         # catching in a wave, outward
        u = ss(T_TRUE + 0.4 + d * 0.085, T_TRUE + 0.7 + d * 0.085, t)
        tw = 1.0 + 0.11 * noise(t * 1.6, i * 0.37) if i % 3 == 0 else 1.0                 # one in three keeps flickering
        sc = round(u * (1.0 + 0.8 * hit(t, T_TRUE + 0.7 + d * 0.085, 6.0)) * tw, 3) if t <= T_SETTLE else 0.0
        if k.last.get(("f", i)) == sc:                                             # unchanged: touch nothing (hundreds of these)
            continue
        k.last[("f", i)] = sc
        ob.scale = (sc,) * 3
        ob.hide_render = sc <= 0.0
    for li, d in k.field_lights:
        li.data.energy = 13.0 * ss(T_TRUE + 0.4 + d * 0.085, T_TRUE + 0.7 + d * 0.085, t) * (1.0 + 0.07 * noise(t * 1.3, d)) * (1.0 if t < T_SETTLE else 0.0)

    # =============================================================== 3: the work, and the drift
    run = ss(T_WORK + 0.2, T_SETTLE + 0.3, t) ** 0.9                               # how far down the line we are
    y = lerp(Y_WORK0, Y_WORK1, run)
    again = T_LAND + 1.70 <= t < T_LAND + 2.45                                     # the look back, after the catch
    working = T_WORK - 0.7 < t < T_HEDGE or again
    if again:
        y = Y_WORK1 - 2.2
    going = 0.0 if again else min(1.0, 7.0 * run * (1.0 - run))                    # running (not at the start, the end, or the look back)
    k.him.root.location = (0.45, y, 0.020 * going * abs(math.sin(y * 4.6)))
    k.him.set(t, size=ss(T_WORK - 0.6, T_WORK + 0.3, t) if working else 0.0, lean=(0.0 if again else -0.16 * min(1.0, drift_x(y)), -0.30))
    kit.show(k.him.root, working)
    k.runner.root.location = (-0.45 - (0.0 if again else drift_x(y)), y, 0.020 * going * abs(math.sin(y * 4.6 + 1.3)))
    k.runner.set(t, size=ss(T_WORK - 0.6, T_WORK + 0.3, t) if working else 0.0, lean=(0.0 if again else -0.25 * min(1.0, drift_x(y)), -0.30))
    kit.show(k.runner.root, working)
    k.true_line.set(grow=ss(T_WORK - 0.2, T_WORK + 2.2, t), glow=1.0 if (t < T_SLIDE or again) else 0.0)
    fixed = t >= T_LAND + 1.75                                                     # after the catch: the track is straight
    k.track.set(grow=0.0 if fixed else run, glow=1.0)
    k.straight.set(grow=1.0 if fixed else 0.0, glow=1.0 + 1.5 * hit(t, T_LAND + 1.75, 3.0))
    for i, d in enumerate(k.dots):                                                 # the prediction runs ahead of the candle
        u = ss(T_PREDICT - 0.2 + i * 0.045, T_PREDICT + i * 0.045, t)
        pp = u * (1.0 + 0.6 * hit(t, T_PREDICT + i * 0.045, 8.0))
        d.scale = (0.07 * pp, 0.07 * pp, 0.004)
        d.hide_render = u <= 0.0 or t > T_HEDGE or fixed

    # =============================================================== 4: questions slammed shut
    for i, ((root, hinge), q, dy) in enumerate(zip(k.doors, k.q, DOORS)):
        seen = ss(T_SETTLE - 2.2 + 0.1 * i, T_SETTLE - 1.6 + 0.1 * i, t)
        shut_at = T_SETTLE + 0.45 + i * 0.58
        again = T_LAND + 1.10 + i * 0.05
        shut = ss(shut_at, shut_at + 0.10, t) * (1.0 - ss(again, again + 0.12, t))
        rb = hit(t, shut_at + 0.10, 8.0) * shut
        hinge.rotation_euler = (0, 0, lerp(-1.75, 0.0, shut) - 0.25 * hit(t, again + 0.12, 7.0) * math.sin((t - again) * 30.0)
                                - 0.11 * rb * abs(math.sin((t - shut_at - 0.10) * 26.0)))
        root.rotation_euler = (0, 0.016 * rb * math.sin((t - shut_at) * 60.0), 0)
        q.location = (root.location[0], dy - 0.02, 1.78 + 0.028 * math.sin(t * 2.2 + i * 1.7))
        root.scale = (1.0, 1.0, max(0.001, seen))
        kit.show(root, seen > 0.0 and t < T_MOST)
        s = (1.0 - shut) * seen * (1.0 + 0.5 * hit(t, again + 0.12, 5.0))
        q.scale = (max(0.001, s),) * 3
        q.hide_render = seen <= 0.0 or shut >= 1.0 or t > T_MOST

    # =============================================================== 5: the hedge
    hedging = T_HEDGE - 1.0 < t < T_SLIDE + 0.6 or T_LAND + 0.5 < t < T_LAND + 1.2
    passed = 0.0
    for i, p in enumerate(k.panes):
        drop_at = T_HEDGE + 0.35 + i * 0.52
        down = ss(drop_at, drop_at + 0.16, t)
        flat = ss(T_LAND + 0.62 + i * 0.04, T_LAND + 0.86 + i * 0.04, t)            # after the catch they fall flat
        p.location = (0.0, PANES[i] + 0.45 * flat, lerp(2.6, 0.475, down ** 2) * (1.0 - flat) + 0.02 * flat - 0.03 * hit(t, drop_at + 0.16, 9.0) * (1.0 - flat))
        p.rotation_euler = (-1.55 * flat + 0.030 * hit(t, drop_at + 0.16, 7.0) * math.sin((t - drop_at) * 34.0) * (1.0 - flat), 0, 0)
        p.hide_render = not hedging or down <= 0.0
        passed += down * (1.0 - flat)
    through = 0.62 ** passed                                                       # each pane lets less through
    duck = min(1.0, sum(hit(t, T_HEDGE + 0.51 + i * 0.52, 6.0) for i in range(5)))
    k.hedger.set(t, size=(1.0 - 0.20 * duck + 0.45 * hit(t, T_LAND + 0.86, 3.5)) if hedging else 0.0, lean=(0.0, 0.25 - 0.22 * duck))
    kit.squash(k.hedger.root, 1.0 - 0.05 * duck, turn=0.0)
    kit.show(k.hedger.root, hedging)
    k.reach.set(t, size=(0.25 + 0.75 * through) if hedging else 0.0, lean=(0.0, -0.2), bright=0.15 + 0.85 * through)
    kit.show(k.reach.root, hedging)
    reach = 1.0
    for j, bm in enumerate(k.beams):                                               # each length is dimmer than the one before it
        bm.set(grow=1.0 if hedging else 0.0, glow=reach)
        if j < 5:
            d = ss(T_HEDGE + 0.35 + j * 0.52, T_HEDGE + 0.51 + j * 0.52, t) * (1.0 - ss(T_LAND + 0.62 + j * 0.04, T_LAND + 0.86 + j * 0.04, t))
            reach *= 1.0 - 0.42 * d

    # =============================================================== 6, 7: the compass, and the catch
    cx, cy = COMPASS
    on_compass = T_SLIDE - 1.2 < t < T_MOST + 1.0
    walk = ss(T_SLIDE + 0.4, T_SKILLED + 0.5, t)
    a_lamp = math.radians(-90.0 + 205.0 * walk)                                   # he walks round the rim
    caught = ss(T_LAND, T_LAND + 0.10, t)
    wob = hit(t, T_LAND, 3.4) * math.sin((t - T_LAND) * 24.0) * 0.5
    follow = ss(T_SLIDE + 1.2, T_SLIDE + 3.0, t)
    lag = a_lamp - 0.28 * math.sin(walk * math.pi)                                 # the needle trails him a little
    a_needle = lerp(lerp(MARK, lag, follow), MARK, caught) + wob
    k.needle.rotation_euler = (0, 0, a_needle)
    kit.show(k.needle, on_compass)
    hop = bounce(t, T_TAP, 0.22, T_LAND - T_TAP)
    sx, sy = cx + (CR + 0.25) * math.cos(a_lamp), cy + (CR + 0.25) * math.sin(a_lamp)
    k.steer.root.location = (sx, sy, hop + 0.032 * abs(math.sin(walk * math.pi * 8.0)))
    kit.squash(k.steer.root, (1.0 - 0.22 * ss(T_TAP - 0.22, T_TAP, t) * (1.0 - ss(T_TAP, T_TAP + 0.08, t))) * land(t, T_LAND, 0.30), turn=0.0)
    k.steer.set(t, size=(1.0 + 0.6 * hit(t, T_LAND, 5.0)) if on_compass else 0.0, lean=(0.2, 0.0), bright=1.0 + 1.2 * hit(t, T_LAND, 4.0))
    kit.show(k.steer.root, on_compass)
    gone = follow * (1.0 - caught)
    k.hub.set(t, size=(1.0 + 0.5 * hit(t, T_LAND, 3.0)) if on_compass else 0.0, lean=(0.30 * gone * math.cos(a_needle), 0.30 * gone * math.sin(a_needle)),
              tint=kit.HIS, mix=0.9 * gone, still=0.7 * gone)
    kit.show(k.hub.root, on_compass)
    kit.squash(k.hub.root, land(t, T_LAND + 0.05, 0.22), turn=0.0)
    sp = k.sight.ob.data.splines[0].points
    sp[0].co, sp[1].co = (sx, sy, 0.20, 1.0), (cx, cy, 0.20, 1.0)
    k.sight.set(grow=ss(T_SKILLED + 0.5, T_SKILLED + 1.0, t) if (on_compass and t < T_LAND) else 0.0, glow=1.0 + 0.8 * hit(t, T_SKILLED + 1.0, 4.0))
    r = 0.2 + 9.0 * max(0.0, t - T_LAND)
    k.ring.ob.location = (sx, sy, 0.01)
    k.ring.ob.scale = (r, r, 1.0)
    k.ring.set(grow=1.0 if T_LAND <= t < T_LAND + 0.7 else 0.0, glow=max(0.0, 1.0 - (t - T_LAND) / 0.7))

    # =============================================================== 8, 9: the land of pairs; the house
    for i, (c, l, d) in enumerate(k.pairs):
        u = ss(T_MOST - 1.1 + d * 0.05, T_MOST - 0.7 + d * 0.05, t)
        if d < 5.2:                                                                # the ring reaches them
            u *= 1.0 + 0.6 * hit(t, T_COULD + 0.28 + (d - 0.2) / 7.0, 6.0)
        if i % 4 == 0:
            u *= 1.0 + 0.10 * noise(t * 1.5, i * 0.61)
        u = round(u, 3)
        if k.last.get(("p", i)) == u:
            continue
        k.last[("p", i)] = u
        for ob in (c, l):
            ob.scale = (max(0.001, u),) * 3
            ob.hide_render = u <= 0.0
    for li, d in k.pair_lights:
        li.data.energy = 20.0 * ss(T_MOST - 1.1 + d * 0.05, T_MOST - 0.7 + d * 0.05, t)
    us = t > T_MOST - 1.2
    hop2 = bounce(t, T_COULD, 0.16, 0.28)
    land2 = T_COULD + 0.28
    thump = hit(t, T_BUILT + 0.5, 5.0)                                              # the house coming down behind them
    k.us_c.set(t, size=(1.0 + 0.5 * hit(t, land2, 3.2) - 0.22 * thump) if us else 0.0, lean=(0.18 * math.sin((t - land2) * 21.0) * hit(t, land2, 3.2), -0.24 * thump))
    k.us_l.set(t, size=(1.0 + 0.5 * hit(t, land2, 5.0) - 0.18 * thump) if us else 0.0, lean=(0.26, 0.05 - 0.20 * thump), bright=1.0 + 1.0 * hit(t, land2, 4.0))
    k.us_l.root.location = (LAND0[0] + 0.24, LAND0[1] + 0.04, hop2)
    kit.squash(k.us_l.root, (1.0 - 0.18 * ss(T_COULD - 0.2, T_COULD, t) * (1.0 - ss(T_COULD, T_COULD + 0.07, t))) * land(t, land2, 0.28), turn=0.0)
    kit.show(k.us_c.root, us)
    kit.show(k.us_l.root, us)
    r2 = 0.2 + 7.0 * max(0.0, t - land2)
    k.ring2.ob.location = (LAND0[0] + 0.24, LAND0[1] + 0.04, 0.01)
    k.ring2.ob.scale = (r2, r2, 1.0)
    k.ring2.set(grow=1.0 if land2 <= t < land2 + 0.7 else 0.0, glow=max(0.0, 1.0 - (t - land2) / 0.7))
    reached = ss(T_REACH, T_REACH + 1.0, t)                                         # the house's light reaches the pair beside it
    pink = tuple(0.22 * w + 0.78 * v for w, v in zip((1.0, 0.80, 0.55), kit.LAMPS[1]))
    k.other_l.set(t, size=(1.0 + 0.25 * hit(t, T_REACH + 1.0, 3.0) - 0.15 * thump) if us else 0.0, lean=(0.22, 0.05))
    k.other_c.set(t, size=lerp(0.62, 1.0, reached) if us else 0.0, lean=(0.24 * (1.0 - reached), 0.0), tint=pink, mix=0.88 * (1.0 - reached), still=0.8 * (1.0 - reached))
    kit.show(k.other_c.root, us)
    kit.show(k.other_l.root, us)
    to_lamp = math.atan2(0.33, 0.24)                                               # from the small compass to its lamp
    k.small_needle.rotation_euler = (0, 0, lerp(to_lamp, MARK, reached) + 0.4 * hit(t, T_REACH + 1.0, 3.5) * math.sin((t - T_REACH) * 22.0))
    for ob in k.small_parts:
        kit.show(ob, us)
    h = k.house
    h.show(t > T_BUILT - 0.1)
    up = ss(T_BUILT, T_BUILT + 0.5, t)
    spring = up + 0.22 * hit(t, T_BUILT + 0.5, 6.0) * math.sin((t - T_BUILT - 0.5) * 22.0)      # it lands, and settles
    h.root.scale = (1.0, 1.0, max(0.001, spring))
    for i, room in enumerate(("hall", "library", "desk", "bench_a", "bench_b", "bench_c")):
        h.lit(room, ss(T_BUILT + 0.75 + 0.22 * i, T_BUILT + 0.90 + 0.22 * i, t) * (1.0 + 0.6 * hit(t, T_BUILT + 0.90 + 0.22 * i, 5.0)))
    h.lit("small", ss(T_BUILT + 2.5, T_BUILT + 2.8, t) * (1.0 + 0.8 * hit(t, T_BUILT + 2.8, 4.0)), lerp(kit.WARM, kit.HIS, 0.55))
    h.lit("attic", 0.0)

    # =============================================================== the camera: one run down the plane, with looks back
    lx, ly = LAND0
    if t < T_WORK - 0.4:                                                           # 1, 2
        pos = kf(t, [(P0, (0.0, -0.20, 0.18)), (T_AI, (0.0, -0.42, 0.19)), (T_TRUE, (0.12, -0.74, 0.24)), (T_TRUE + 1.6, (0.0, -2.6, 1.9)), (T_WORK - 0.4, (0.0, -3.0, 2.5))])
        look = kf(t, [(P0, (0.0, 0.0, 0.16)), (T_TRUE, (0.0, 0.0, 0.16)), (T_TRUE + 1.6, (0.0, 4.0, 0.2)), (T_WORK - 0.4, (0.0, 5.0, 0.2))])
        lens = kf(t, [(P0, 60.0), (T_TRUE, 60.0), (T_TRUE + 1.6, 30.0)])
    elif t < T_SETTLE - 0.3:                                                       # 3: running with us
        back = kf(t, [(T_WORK - 0.4, 4.4), (T_DRIFT, 3.2), (T_PREDICT + 0.4, 4.6), (T_SETTLE - 0.3, 4.2)])
        high = kf(t, [(T_WORK - 0.4, 2.4), (T_DRIFT, 1.5), (T_PREDICT + 0.4, 3.0), (T_SETTLE - 0.3, 2.2)])
        pos, look, lens = (0.3, y - back, high), (-0.25, y + 1.6, 0.1), 32.0
    elif t < T_HEDGE - 0.25:                                                       # 4: the doors, low, travelling
        yy = kf(t, [(T_SETTLE - 0.3, DOORS[0] - 3.6), (T_HEDGE - 0.25, DOORS[-1] - 2.2)])
        slam = sum(hit(t, T_SETTLE + 0.55 + i * 0.58, 12.0) for i in range(5))
        pos, look, lens = (0.55 + 0.012 * slam * math.sin(t * 70.0), yy, 0.75 + 0.014 * slam * math.sin(t * 83.0)), (-1.3, yy + 3.6, 0.85), 30.0
    elif t < T_SLIDE - 0.3:                                                        # 5: the panes, from the side
        pos = kf(t, [(T_HEDGE - 0.25, (4.3, 26.0, 1.15)), (T_SLIDE - 0.3, (3.9, 26.9, 1.0))])
        look, lens = (0.0, 26.5, 0.30), 36.0
    elif t < T_LAND + 0.55:                                                        # 6, 7: over the compass
        shake = 0.03 * hit(t, T_LAND, 8.0)
        pos = kf(t, [(T_SLIDE - 0.3, (0.0, cy - 3.3, 2.6)), (T_SKILLED, (0.5, cy - 3.0, 2.3)), (T_ONE, (0.3, cy - 2.5, 1.7)), (T_LAND, (0.2, cy - 2.7, 1.9))])
        pos = (pos[0] + shake * math.sin(t * 61.0), pos[1], pos[2] + shake * math.sin(t * 77.0))
        look, lens = (cx, cy + 0.1, 0.05), 34.0
    elif t < T_LAND + 1.05:                                                        # ...the panes fall
        pos, look, lens = (3.9, 26.9, 1.0), (0.0, 26.5, 0.30), 36.0
    elif t < T_LAND + 1.70:                                                        # ...the doors fly open
        pos, look, lens = (0.55, DOORS[1] - 2.4, 0.75), (-1.3, DOORS[1] + 1.4, 0.85), 30.0
    elif t < T_LAND + 2.45:                                                        # ...the track is straight
        pos, look, lens = (0.6, 7.0, 2.2), (-0.1, 10.9, 0.0), 32.0
    elif t < T_MOST - 0.1:                                                         # back on the needle, holding
        pos = kf(t, [(T_LAND + 2.45, (0.2, cy - 2.2, 1.5)), (T_MOST - 0.1, (0.1, cy - 2.0, 1.35))])
        look, lens = (cx, cy + 0.2, 0.05), 34.0
    else:                                                                          # 8, 9
        nx, ny = NEAR
        pos = kf(t, [(T_MOST - 0.1, (lx, ly - 5.0, 3.0)), (T_MOST + 1.9, (lx, ly - 15.0, 11.0)), (T_HAVE - 0.2, (lx, ly - 15.5, 11.3)),
                     (T_HAVE + 1.2, (nx + 0.20, ny - 1.60, 0.52)), (T_STORY - 0.2, (nx + 0.16, ny - 1.48, 0.48)),
                     (T_STORY + 1.2, (lx + 0.05, ly - 2.3, 0.42)), (P1, (lx + 0.05, ly - 2.6, 0.44))])
        look = kf(t, [(T_MOST - 0.1, (lx, ly, 0.2)), (T_MOST + 1.9, (lx, ly + 2.0, 0.0)), (T_HAVE - 0.2, (lx, ly + 2.0, 0.0)),
                      (T_HAVE + 1.2, (nx, ny - 0.10, 0.12)), (T_STORY - 0.2, (nx, ny - 0.10, 0.12)),
                      (T_STORY + 1.2, (lx, ly + 2.6, 0.72)), (P1, (lx, ly + 2.6, 0.78))])
        lens = kf(t, [(T_MOST - 0.1, 32.0), (T_HAVE - 0.2, 30.0), (T_HAVE + 1.2, 42.0), (T_STORY - 0.2, 42.0), (T_STORY + 1.2, 31.0)])
        shake2 = 0.015 * hit(t, T_COULD + 0.28, 8.0) + 0.012 * hit(t, T_BUILT + 0.5, 8.0)
        pos = (pos[0] + shake2 * math.sin(t * 61.0), pos[1], pos[2] + shake2 * math.sin(t * 77.0))
    k.camera(pos, look, lens)
    pose_more(k, t, sx, sy)
    k.sky(ss(T_TRUE, T_TRUE + 1.6, t))
    k.fade(ss(P0 + 0.2, P0 + 1.2, t) * (1.0 - ss(P1 - 1.2, P1 - 0.05, t)))


# ====================================================================================================================
# THE ENRICHING PASS (2026-11-29). Everything from here down ADDS to the staging above; nothing was taken out, no beat, cut
# or camera position was moved, and the doorways, the panes, the compass, the beam and the house are exactly as they were
# (they come back in other parts). The first form is parts_old/p01_catch_v1_foundation.py. Beside the reactions written
# into pose() above, this adds: the point of light that draws the true line,
# the fixed mark answering when the needle comes home, a small spring of relief in the pair the house's light reaches,
# and a few small lives far off (candles in threes, lamps in twos) behind the doors, the panes and the compass.
#
# Why the small lives are never a candle beside a lamp: in this part a candle beside a lamp is a pair, and the land of
# pairs says every pair but one has gone over. A warm candle by a coloured lamp out at the edge would be a second pair of
# two colours. So they are threes of candles and twos of lamps, and they are gone before the land is shown.
# (x, y, kind, the two lamp colours as indexes into kit.LAMPS)
MINIS = ((-6.5, 23.0, "three", None), (-9.0, 27.5, "duo", (0, 4)), (-7.8, 19.2, "duo", (2, 3)), (-5.0, 30.8, "three", None),
         (-2.3, 35.6, "three", None), (2.4, 35.4, "duo", (3, 0)))
NEW_GOLD = (1.0, 0.66, 0.10)                                 # the kit's gold comes out cream when it is this thin


def _mini_candle(k, name, par, loc):
    """A far-off candle with no light of its own: wax and a bead of flame. Returns (root, flame)."""
    root = kit.parent(kit.empty(name, loc), par)
    body = kit.parent(kit.lathe(name + "_wax", [(0.0, 0.0), (0.031, 0.0), (0.031, 0.146), (0.022, 0.150), (0.0, 0.150)], seg=12), root)
    body.data.materials.append(k.mat("mini_wax", (0.93, 0.87, 0.74), rough=0.55, emit=kit.WARM, emit_strength=0.30))
    fl = kit.parent(k.spark((0, 0, 0), kit.WARM, r=0.012, strength=2.6, name=name + "_fl"), root)
    fl.location = (0, 0, 0.176)
    return root, fl


def _mini_lamp(k, name, par, loc, col):
    """A far-off lamp with no light of its own: a brass foot and a chimney that glows its colour."""
    root = kit.parent(kit.empty(name, loc), par)
    base = kit.parent(kit.lathe(name + "_base", [(0.0, 0.0), (0.060, 0.0), (0.046, 0.016), (0.030, 0.024), (0.056, 0.062), (0.052, 0.084),
                                                 (0.030, 0.108), (0.033, 0.122), (0.0, 0.122)], seg=14), root)
    base.data.materials.append(k.mat("brass", (0.78, 0.55, 0.24), rough=0.32, metal=1.0))
    ch = kit.parent(kit.lathe(name + "_glass", [(0.031, 0.118), (0.036, 0.130), (0.052, 0.160), (0.056, 0.185), (0.048, 0.215),
                                                (0.034, 0.245), (0.027, 0.275), (0.026, 0.330), (0.0, 0.330)], seg=14), root)
    ch.data.materials.append(k.mat("mini_glass_%02x%02x%02x" % tuple(int(c * 255) for c in col), tuple(0.45 * c * c for c in col), rough=0.4,
                                   emit=tuple(c * c for c in col), emit_strength=0.55))
    ch.visible_shadow = False
    return root


def build_more(k):
    # the point of light that draws the true line
    k.line_head = k.spark((0.0, Y_WORK0, -3.0), NEW_GOLD, r=0.040, strength=2.0, name="true_line_head")
    # small lives far off
    k.minis = []
    for i, (x, y, kind, cols) in enumerate(MINIS):
        root = kit.empty(f"mini{i}", (x, y, 0.0))
        root.rotation_euler = (0, 0, 0.9 * (hsh(i * 13 + 2) - 0.5))
        mn = {"root": root, "flames": [], "mover": None, "x": x, "y": y}
        if kind == "three":
            for j, (cx, cy) in enumerate(((-0.2, 0.0), (0.0, 0.13), (0.2, 0.0))):
                c, fl = _mini_candle(k, f"mini{i}_c{j}", root, (cx, cy, 0.0))
                mn["flames"].append(fl)
                if j == 1:
                    mn["mover"], mn["home"] = c, (cx, cy)
            lit = kit.WARM
        else:
            _mini_lamp(k, f"mini{i}_a", root, (-0.16, 0.0, 0.0), kit.LAMPS[cols[0]])
            mn["mover"], mn["home"] = _mini_lamp(k, f"mini{i}_b", root, (0.16, 0.05, 0.0), kit.LAMPS[cols[1]]), (0.16, 0.05)
            lit = tuple(0.22 * w + 0.39 * a + 0.39 * b for w, a, b in zip((1.0, 0.80, 0.55), kit.LAMPS[cols[0]], kit.LAMPS[cols[1]]))
        mn["light"] = k.glow_light((x, y - 0.05, 0.30), lit, 0.0, 0.05, f"mini_light{i}", shadows=False)
        mn["wake"] = T_SETTLE - 2.0 + 0.25 * i
        k.minis.append(mn)


def pose_more(k, t, sx, sy):
    """sx, sy: where he stands on the compass's rim (the ring goes out from there)."""
    # the point that draws the true line
    g = ss(T_WORK - 0.2, T_WORK + 2.2, t)
    drawing = 0.0 < g < 1.0
    k.line_head.hide_render = not drawing
    if drawing:
        k.line_head.location = (0.0, Y_WORK0 + (Y_WORK1 + 14.0 - Y_WORK0) * g, 0.03)
        k.line_head.scale = (1.0 + 0.2 * noise(t * 6.0, 2.0),) * 3

    # the fixed mark: it glimmers, and answers when the needle comes home to it
    m = 1.0 + 0.05 * noise(t * 2.0, 3.0) + 0.55 * hit(t, T_LAND + 0.10, 4.0)
    k.mark.scale = (m, m, m)

    # the pair the house's light reaches: the candle springs up, relieved
    kit.squash(k.other_c.root, land(t, T_REACH + 1.0, -0.16), turn=0.0)

    # small lives far off. Lit as the doorways rise; gone before the land of pairs is shown.
    for i, mn in enumerate(k.minis):
        w = mn["wake"]
        on = w < t < T_MOST - 0.1
        kit.show(mn["root"], on)
        if not on:
            if k.changed(("mini_light", i), 0):
                mn["light"].data.energy = 0.0
            continue
        k.changed(("mini_light", i), 1)
        aw = ss(w, w + 0.6, t) * (1.0 + 0.5 * hit(t, w + 0.6, 4.0))
        d = math.hypot(mn["x"] - sx, mn["y"] - sy)
        gut = min(1.0, hit(t, T_LAND + (d - 0.2) / 9.0, 5.0)) if d < 6.3 else 0.0     # his ring passing makes their flames duck
        for j, fl in enumerate(mn["flames"]):
            sz = aw * (1.0 + 0.13 * noise(t * 2.3, i * 3 + j + 20.0)) * (1.0 - 0.6 * gut)
            fl.scale = (max(0.001, aw), max(0.001, aw), max(0.001, 2.3 * sz))
            fl.location = (0.02 * gut + 0.004 * noise(t * 1.9, i + j + 31.0), 0.0, 0.150 + 0.0125 * 2.3 * sz)
        mn["light"].data.energy = 2.0 * aw * (1.0 - 0.4 * gut) * (1.0 + 0.06 * noise(t * 2.3, i + 20.0))
        ta = t - w - 0.6 - 3.0 * hsh(i * 5 + 3)
        if ta <= 0.0 or not k.changed(("mini", i), round(ta, 2)):
            continue
        sec = (ta / (4.4 + 1.6 * hsh(i * 7 + 1)) % 1.0) * (4.4 + 1.6 * hsh(i * 7 + 1))
        z = bounce(sec, 0.3, 0.05, 0.26) + bounce(sec, 0.62, 0.035, 0.22)          # one of them: two small hops on the spot
        sq = land(sec, 0.56, 0.16) * land(sec, 0.84, 0.16)
        mn["mover"].location = (mn["home"][0], mn["home"][1], z)
        mn["mover"].scale = (1.0 / math.sqrt(sq), 1.0 / math.sqrt(sq), sq)
