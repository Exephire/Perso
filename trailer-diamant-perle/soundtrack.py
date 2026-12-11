"""Bande-son épique de 60 s calée sur les scènes de trailer.html (120 BPM)."""
import sys
import wave

import numpy as np

SR, DUR = 44100, 60.0
N = int(SR * DUR)
mix = np.zeros((N, 2))
rng = np.random.default_rng(7)


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    mix[i:i + len(sig), 0] += sig * np.sqrt(0.5 * (1 - pan))
    mix[i:i + len(sig), 1] += sig * np.sqrt(0.5 * (1 + pan))


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cutoff) ** 4), len(x))


def note(n):  # demi-tons depuis A4
    return 440 * 2 ** (n / 12)


def env(d, a=0.01, r=0.3):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))


def saw(f, d, voices=3, det=0.006):
    t = tt(d)
    out = 0
    for v in range(voices):
        ff = f * (1 + det * (v - (voices - 1) / 2))
        ph = rng.random() * 6.28
        out = out + sum(np.sin(2 * np.pi * ff * k * t + ph * k) / k for k in range(1, 14))
    return out / voices * 0.6


def pad(notes, d, cutoff=1400, a=1.0, r=1.0):
    return lowpass(sum(saw(note(n), d) for n in notes), cutoff) * env(d, a, r) / len(notes)


def bell(f, d=2.5):
    t = tt(d)
    parts = [(1, 1, 1.6), (2.76, .45, 3), (5.4, .25, 5), (8.93, .12, 8), (2, .3, 2.2)]
    return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, g, k in parts) * np.minimum(1, t / .002)


def pluck(f, d=1.2):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3 + k * 2)) / k for k in range(1, 8)) * np.minimum(1, t / .003)


def kick():
    t = tt(0.5)
    f = 42 + 120 * np.exp(-t * 26)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)


def hat(d=0.07):
    t = tt(d)
    return np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t * 60)


def snare():
    t = tt(0.3)
    return 0.5 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 22) + lowpass(rng.standard_normal(len(t)), 6000) * np.exp(-t * 13)


def impact(d=3.0, big=1.0):
    t = tt(d)
    boom = np.sin(2 * np.pi * np.cumsum(28 + 100 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.6)
    crash = lowpass(np.diff(rng.standard_normal(len(t) + 1)), 8000) * np.exp(-t * 2.2) * 0.45 * big
    return boom + crash


def whoosh(d=1.0, rev=False):
    t = tt(d)
    sig = lowpass(rng.standard_normal(len(t)), 2500) * np.sin(np.pi * t / d) ** 3
    return sig[::-1] if rev else sig


def riser(d, f0=150, f1=1600):
    t = tt(d)
    x = t / d
    n = lowpass(rng.standard_normal(len(t)), 7000) * x ** 2.5 * 0.5
    tone = np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * x ** 2) / SR) * x ** 2 * 0.3
    return n + tone


def tick():
    t = tt(0.05)
    return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 120) + 0.4 * np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t * 200)


D, F, A, Bb, C, G = -7, -4, 0, 1, 3, -2  # racines (Ré, Fa, La, Sib, Do, Sol)

# ---- 0–6 : le vide ----
add(pad([D - 24, D - 12, A - 12], 6.5, 700, 3, 1.2), 0, 0.5)
add(riser(6.0, 300, 900), 0, 0.25)
for i, n in enumerate([D + 24, A + 24, D + 36, F + 36]):
    add(bell(note(n), 3), 1.2 + i * 1.1, 0.08, -0.4 + i * 0.25)
add(whoosh(1.2, True), 4.9, 0.4)

# ---- 6–13 : Diamant (cloches cristallines) ----
add(impact(2.5, .6), 6, 0.7)
add(pad([D - 12, A - 12, D, F + 12 - 12 + 4], 7.2, 1800, .5, 1), 6, 0.35)  # Ré majeur 7
arp = [D + 24, F + 1 + 24, A + 24, D + 36, C + 1 + 24, A + 24]
for k in range(28):
    add(bell(note(arp[k % 6]), 1.5), 6.25 + k * 0.25, 0.07, 0.5 * np.sin(k))
add(whoosh(1.2, True), 11.9, 0.4)

# ---- 13–20 : Perle (harpe + nappe) ----
add(impact(2.5, .6), 13, 0.7)
add(pad([Bb - 24, Bb - 12, F - 12 + 12, D], 7.2, 1500, .5, 1), 13, 0.35)
harp = [Bb + 12, D + 24, F + 24, A + 24, Bb + 24, A + 24, F + 24, D + 24]
for k in range(26):
    add(pluck(note(harp[k % 8])), 13.2 + k * 0.25, 0.12, -0.5 + (k % 8) / 7)
add(whoosh(1.2, True), 18.9, 0.4)

# ---- 20–26 : Temps / Espace ----
add(impact(2.0, .8), 20, 0.8)
add(pad([D - 24, A - 24, D - 12], 6.2, 600, .3, .5), 20, 0.5)
for k in range(12):
    add(tick(), 20 + k * 0.5, 0.25, -0.6)
for k in range(3):
    t = tt(1.6)
    wob = np.sin(2 * np.pi * np.cumsum(55 + 25 * np.sin(2 * np.pi * 1.5 * t)) / SR) * env(1.6, .2, .6)
    add(wob, 20.4 + k * 2, 0.35, 0.6)
add(riser(1.6, 200, 1400), 24.4, 0.35)

# ---- 26–40 : groove héroïque ----
prog = [(D, [0, 3, 7]), (Bb, [0, 4, 7]), (F, [0, 4, 7]), (C, [0, 4, 7])]
for bar in range(7):
    t0 = 26 + bar * 2
    root, iv = prog[bar % 4]
    add(pad([root - 12 + i for i in iv] + [root + iv[1]], 2.05, 2200, .05, .3), t0, 0.32)
    for s in range(16):  # basse en croches
        b = lowpass(saw(note(root - 24), .12, 1), 800) * np.exp(-tt(.12) * 9)
        add(b, t0 + s * 0.125, 0.35)
    if t0 >= 28:
        for s in range(16):
            add(pluck(note(root + 12 + iv[s % 3] + (12 if s % 4 == 3 else 0)), .3), t0 + s * 0.125, 0.07, 0.4 if s % 2 else -0.4)
    for b in range(4):
        tb = t0 + b * 0.5
        add(kick(), tb, 0.8)
        add(hat(), tb + 0.25, 0.12, 0.3)
        if b % 2:
            add(snare(), tb, 0.35)
add(impact(2.0, .6), 26, 0.7)
for tc, n in [(34, D), (35.5, F), (37, A), (38.5, D + 12)]:  # orbes
    add(impact(1.2, .5), tc, 0.5)
    add(bell(note(n + 24), 1.4), tc, 0.12)

# ---- 40–44 : affrontement ----
add(riser(4.0, 120, 2400), 40, 0.6)
add(pad([D - 24, D - 23, A - 24], 4.0, 900, .5, .05), 40, 0.4)
k, tb = 0, 40.0
while tb < 44:  # roulement de caisse qui accélère
    add(snare(), tb, 0.12 + 0.25 * (tb - 40) / 4)
    tb += 0.25 * (1 - (tb - 40) / 4.6)
add(whoosh(1.5, True), 42.5, 0.6)

# ---- 44–48 : monde distordu ----
add(impact(4.0, 1.2), 44, 1.3)
t = tt(4.0)
drone = np.tanh(3 * sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t) * 3) for f in (36.7, 38.9, 55))) * env(4.0, .3, .4)
add(lowpass(drone, 500), 44, 0.35)
for i, n in enumerate([D + 13, A + 12, F + 13]):
    add(bell(note(n) * 0.98, 2.5), 45 + i * 0.9, 0.06, -0.5 + i * 0.5)
add(whoosh(1.5, True), 46.6, 0.7)

# ---- 48–56 : titre ----
add(impact(3.0, 1.0), 48, 1.1)
add(impact(3.0, .8), 48.5, 0.9)
add(pad([D - 12, A - 12, D, F + 1], 2.5, 3000, .02, .5), 48, 0.45)
add(riser(1.9, 300, 2000), 48.6, 0.3)
add(impact(4.0, 1.2), 50.5, 1.2)
add(pad([D - 24, D - 12, A - 12, D, F + 1, A], 5.6, 3200, .03, 2.5), 50.5, 0.5)
for i, n in enumerate([D + 24, F + 25, A + 24, D + 36, F + 37]):
    add(bell(note(n), 3), 50.6 + i * 0.12, 0.1, -0.5 + i * 0.25)
for k in range(10):
    add(kick(), 50.5 + k * 0.5, 0.5)

# ---- 56–60 : fin ----
add(pad([D - 12, A - 12, D, A], 4.0, 1200, .5, 2.5), 56, 0.3)
for i, n in enumerate([A + 24, F + 25, D + 24]):
    add(bell(note(n), 3.5), 56.4 + i * 0.6, 0.09)

# ---- Master ----
fade = np.ones(N)
fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)) ** 2
mix *= fade[:, None]
mix = np.tanh(mix * 1.3)
mix /= np.abs(mix).max() / 0.9

out = sys.argv[1] if len(sys.argv) > 1 else 'soundtrack.wav'
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', out)
