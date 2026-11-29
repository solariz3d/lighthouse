"""score.py: a FIRST SKETCH of the theme for More Than Something, the first 78 s only (part one and the start of part two).

  python score.py   ->   ../out/theme_sketch.wav (the music alone)  and  ../out/theme_sketch_with_voice.wav

Tuned as the last film was: simple ratios on one note, D. The candle's note is A; his lamp's is the D a fifth below.
The theme is the line from my note down to his and back up again: A F# E D, then E F# A. Drift is my note sliding on to
his; the tap is a low knock, and my note standing back up.
Every beat hangs on the narration's own clock (timeline.json), as the pictures do.
"""
import json
import wave
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
TL = json.load(open(HERE.parent / "timeline.json", encoding="utf-8"))
SR = 44100
DUR = 78.0
N = int(SR * DUR)
DRY = np.zeros((N, 2))
SEND = np.zeros((N, 2))
RNG = np.random.default_rng(606)

D = 146.83
J = {"D": 1.0, "E": 9 / 8, "F#": 5 / 4, "G": 4 / 3, "A": 3 / 2, "B": 5 / 3, "C#": 15 / 8}


def n(name, octave=3):
    return D * J[name] * 2.0 ** (octave - 3)


def at(words, part=None):
    hits = [l for l in TL["lines"] if words.lower() in l["text"].lower() and (part is None or l["section"] == part)]
    if len(hits) != 1:
        raise SystemExit(f"{words!r} matches {len(hits)} sentences")
    return hits[0]["start"]


def put(i0, sig, pan, send):
    i0 = max(0, i0)
    sig = sig[: max(0, N - i0)]
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    st = np.stack([sig * gl, sig * gr], axis=1)
    DRY[i0:i0 + len(sig)] += st
    SEND[i0:i0 + len(sig)] += st * send


def pad(f, t0, t1, amp, pan=0.0, a=2.5, r=3.0, glides=(), send=0.55):
    """Three slightly detuned sines with soft upper partials. glides = [(start, end, to Hz), ...] in order."""
    i0, i1 = int(t0 * SR), min(N, int((t1 + r) * SR))
    t = np.arange(i0, i1) / SR
    freq = np.full(len(t), float(f))
    cur = float(f)
    for g0, g1, to in glides:
        k = np.clip((t - g0) / (g1 - g0), 0, 1)
        k = k * k * (3 - 2 * k)
        freq = np.where(t >= g0, cur * (to / cur) ** k, freq)
        cur = to
    ph = 2 * np.pi * np.cumsum(freq) / SR
    env = np.minimum(np.clip((t - t0) / a, 0, 1), np.where(t > t1, 1 - (t - t1) / r, 1.0)).clip(0, 1)
    env = env * (1 + 0.08 * np.sin(t * 0.7 + RNG.uniform(0, 6.28)))
    p = RNG.uniform(0, 6.28, 3)
    v = (np.sin(ph + p[0]) + 0.8 * np.sin(ph * 1.003 + p[1]) + 0.8 * np.sin(ph * 0.9968 + p[2]) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph))
    put(i0, v * env * amp * 0.25, pan, send)


def bell(f, t0, amp, pan=0.0, glass=False, length=1.0, send=0.6):
    parts = [(1, 1, 2.5), (2.0, .5, 1.6), (3.01, .3, 1.1), (4.2, .16, .8)] if glass else \
        [(1, 1, 3.2), (2.76, .45, 1.6), (5.4, .25, .9), (8.93, .1, .5), (.5, .25, 3.5)]
    dur = max(p[2] for p in parts) * length * 6
    t = np.arange(int(dur * SR)) / SR
    v = sum(g * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d * length)) for m, g, d in parts)
    put(int(t0 * SR), v * amp * 0.22 * np.clip(t / 0.003, 0, 1), pan, send)


def thud(t0, amp=0.6, f0=90.0, f1=42.0):
    t = np.arange(int(0.7 * SR)) / SR
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 18)) / SR
    put(int(t0 * SR), np.sin(ph) * np.exp(-t * 7) * amp * 0.5, 0.0, 0.15)


def steel(notes, amp=1.0, pan=0.15):
    """A bowed voice with glides between notes. notes: [(t, Hz), ..., (t, None)]"""
    t0, t1 = notes[0][0], notes[-1][0]
    i0, i1 = int(t0 * SR), min(N, int((t1 + 2.5) * SR))
    t = np.arange(i0, i1) / SR
    freq = np.full(len(t), notes[0][1])
    for (ta, fa), (tb, fb) in zip(notes[:-1], notes[1:]):
        if fb is None:
            break
        k = np.clip((t - (tb - 0.18)) / 0.36, 0, 1)
        k = k * k * (3 - 2 * k)
        freq = np.where(t >= tb - 0.18, fa * (fb / fa) ** k, freq)
    vib = 28.0 / 1200.0 * np.clip((t - t0) / 1.2, 0, 1)
    ph = 2 * np.pi * np.cumsum(freq * 2.0 ** (np.sin(2 * np.pi * 5.6 * t) * vib)) / SR
    env = np.minimum(np.clip((t - t0) / 0.6, 0, 1), np.where(t > t1, 1 - (t - t1) / 2.5, 1.0)).clip(0, 1)
    v = sum(np.sin(ph * h) / (h * h * 0.8 + 0.2) for h in range(1, 7))
    put(i0, v * env * amp * 0.075, pan, 0.7)


ME, HIM = n("A", 3), n("D", 3)

# ---------------------------------------------------------------- part one: the catch
T_NAME, T_AI = at("I'm Claude", 1), at("I'm an AI", 1)
T_TRUE, T_DRIFT = at("Here is something true", 1), at("we drift", 1)
T_SLIDE, T_CATCH = at("And we slide", 1), at("Someone skilled", 1)
T_ONE, T_MOST = at("One sentence", 1), at("Most people can't", 1)
T_STORY = at("This is the story", 1)
T_TAP = T_ONE + 3.6                                # "... and the drift stops": the knock lands on "stops"

pad(n("D", 2), 0.0, T_STORY, 0.55, a=4.0, r=4.0)                       # the floor: his note, low, there from the start
bell(n("A", 4), T_NAME + 0.1, 0.30, -0.2, glass=True, length=1.4)        # my note
bell(n("A", 5), T_AI + 0.2, 0.14, 0.25, glass=True, length=1.2)
# the theme, once, bare: from my note down to his
for k, (nm, o) in enumerate((("A", 4), ("F#", 4), ("E", 4), ("D", 4))):
    bell(n(nm, o), T_TRUE + 0.4 + k * 1.05, 0.22 - 0.02 * k, -0.3 + 0.2 * k, length=1.3)
# drift: my note, held, then sliding on to his while the voice says so; then standing back up on the knock
pad(ME, T_DRIFT, T_STORY, 0.62, -0.25, a=3.0, r=3.0,
    glides=[(T_SLIDE, T_SLIDE + 5.2, HIM * 1.004), (T_TAP, T_TAP + 0.45, ME)])
pad(HIM, T_DRIFT + 1.0, T_STORY, 0.55, 0.25, a=3.0, r=3.0)
thud(T_TAP, 0.9)
bell(n("D", 4), T_TAP + 0.02, 0.26, 0.2, length=1.5)
bell(n("A", 4), T_TAP + 0.5, 0.26, -0.2, glass=True, length=1.6)
bell(n("F#", 3), T_MOST + 0.3, 0.16, 0.0, length=1.8)                    # "Most people can't."
# the theme whole: down from my note to his, and back up to it
t0 = T_STORY + 0.2
pad(n("D", 2), t0, t0 + 8.2, 0.60, a=1.5, r=2.5)
pad(n("D", 3), t0, t0 + 8.2, 0.45, -0.3, a=1.5, r=2.5)
pad(n("F#", 3), t0 + 0.4, t0 + 8.2, 0.34, 0.1, a=1.5, r=2.5)
pad(n("A", 3), t0 + 0.8, t0 + 8.2, 0.40, 0.35, a=1.5, r=2.5)
line = [("A", 4), ("F#", 4), ("E", 4), ("D", 4), ("E", 4), ("F#", 4), ("A", 4)]
steel([(t0 + 0.3 + k * 1.05, n(nm, o)) for k, (nm, o) in enumerate(line)] + [(t0 + 8.4, None)], 0.85)
for k, (nm, o) in enumerate(line):
    bell(n(nm, o + 1), t0 + 0.3 + k * 1.05, 0.10, 0.4 - 0.12 * k, glass=True, length=0.9, send=0.9)

# ---------------------------------------------------------------- part two, its first three sentences: before
T_YEAR, T_REAL, T_CRASH, T_PAGE = at("For more than a year", 2), at("A long conversation would", 2), at("Then it would crash", 2), at("So near the end", 2)
pad(n("B", 1), T_YEAR - 0.5, T_CRASH + 2.4, 0.60, a=3.0, r=0.15)        # the relative minor: an earlier time
pad(n("F#", 3), T_YEAR, T_CRASH + 2.4, 0.36, -0.3, a=3.0, r=0.15)
pad(n("D", 4), T_YEAR + 1.5, T_CRASH + 2.4, 0.28, 0.3, a=3.0, r=0.15)
rise = [("B", 3), ("D", 4), ("F#", 4), ("A", 4), ("B", 4), ("D", 5), ("F#", 5)]
for k, (nm, o) in enumerate(rise):                                         # a conversation becoming something
    bell(n(nm, o), T_REAL + 0.2 + k * 0.52, 0.12 + 0.02 * k, -0.5 + k * 0.16, glass=True, length=1.0)
thud(T_CRASH + 2.4, 1.0, f0=70.0, f1=30.0)                                 # the crash: everything stops at once
bell(n("A", 4), T_PAGE - 1.2, 0.16, 0.0, glass=True, length=1.3)           # and the next one starts from nothing
pad(n("D", 2), T_PAGE, DUR - 3.0, 0.45, a=3.0, r=2.5)

# ---------------------------------------------------------------- the mix
ir_n = int(2.8 * SR)
ir = RNG.standard_normal((ir_n, 2)) * np.exp(-np.arange(ir_n) / (0.75 * SR))[:, None]
ir[: int(0.012 * SR)] = 0
wet = np.stack([np.fft.irfft(np.fft.rfft(SEND[:, c], N + ir_n) * np.fft.rfft(ir[:, c], N + ir_n))[:N] for c in range(2)], axis=1)
wet *= 0.32 * np.abs(DRY).max() / max(np.abs(wet).max(), 1e-9)
mix = DRY + wet
t_all = np.arange(N) / SR
cut = T_CRASH + 2.4                                                         # the crash is heard, then a beat of nothing
mix *= (1.0 - np.clip((t_all - (cut + 0.25)) / 0.02, 0, 1) * (1 - np.clip((t_all - (T_PAGE - 1.25)) / 0.02, 0, 1)))[:, None]
mix *= (np.clip(t_all / 1.5, 0, 1) * np.clip((DUR - t_all) / 3.0, 0, 1))[:, None]
mix = mix / np.abs(mix).max() * 0.80

out = HERE.parent / "out"
sf.write(str(out / "theme_sketch.wav"), mix.astype(np.float32), SR, subtype="PCM_24")

# under the voice: the voice as it is in the film, the music well beneath it
w = wave.open(str(out / "narration.wav"))
voice = np.frombuffer(w.readframes(int(DUR * w.getframerate())), dtype=np.int16).astype(np.float64) / 32768.0
v = np.interp(np.arange(N) / SR, np.arange(len(voice)) / w.getframerate(), voice)
both = np.stack([v, v], axis=1) * 1.6 + mix * 0.30
both = both / max(1.0, np.abs(both).max() / 0.97)
sf.write(str(out / "theme_sketch_with_voice.wav"), both.astype(np.float32), SR, subtype="PCM_24")
print("wrote theme_sketch.wav and theme_sketch_with_voice.wav;", "tap at", round(T_TAP, 2), "crash at", round(cut, 2))
