"""Bande-son ambient-électro synthétisée, calée sur timeline.json (généré par render.js --timeline).
Usage : python3 soundtrack.py [sortie.wav]"""
import json
import os
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, 'timeline.json')))
SR = 44100
DUR = TL['total'] + 1.0
N = int(SR * DUR)
mix = np.zeros((N, 2), dtype=np.float32)
rng = np.random.default_rng(7)
S = [s['start'] for s in TL['scenes']]          # début de chaque scène
CARDS = [s['start'] for s in TL['scenes'] if s['card']]
BPM = 100
BEAT = 60 / BPM
BAR = BEAT * 4


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i] * gain
    mix[i:i + len(sig), 0] += sig * np.sqrt(0.5 * (1 - pan))
    mix[i:i + len(sig), 1] += sig * np.sqrt(0.5 * (1 + pan))


def lowpass(x, cutoff, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cutoff) ** (2 * order)), len(x))


def highpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (f / cutoff) ** 2 / (1 + (f / cutoff) ** 2), len(x))


def note(n):
    return 440 * 2 ** (n / 12)


def saw(freq, d, harm=9, detune=0.0):
    t = tt(d)
    out = np.zeros_like(t)
    for k in range(1, harm + 1):
        out += np.sin(2 * np.pi * freq * (1 + detune) * k * t + k) / k
    return out


# ---------------------------------------------------------------- intensité
def intensity(t):
    pts = [(0, .45), (14, .55), (S[2], .6), (S[20], .7), (S[22], .85), (S[23], .7), (S[32], 1.0), (S[33], .75), (DUR, .5)]
    xs, ys = zip(*pts)
    return np.interp(t, xs, ys)


# ---------------------------------------------------------------- harmonie (Ré mineur : Dm – Bb – F – C)
CHORDS = [(-31, [-7, -4, 0, 5]), (-35, [-11, -7, -4, 1]), (-28, [-4, 0, 3, 8]), (-33, [-9, -5, -2, 3])]
SEG = BAR * 2
nseg = int(DUR / SEG) + 1

# nappe
for k in range(nseg):
    t0 = k * SEG
    root, tones = CHORDS[k % 4]
    d = SEG + 1.2
    pad = sum(saw(note(n), d, 7, dt) for n in tones[:3] for dt in (-0.003, 0.003))
    pad += 0.6 * saw(note(tones[0] - 12), d, 5)
    env = np.minimum(1, tt(d) / 1.0) * np.minimum(1, (d - tt(d)) / 1.2)
    sweep = 900 + 500 * np.sin(k * 0.7)
    sig = lowpass(pad * env, sweep)
    add(sig, t0, 0.018 * intensity(t0 + 1) / .6, -0.15 if k % 2 else 0.15)

# basse pulsée (croches) après l'intro
for k in range(nseg):
    t0 = k * SEG
    if t0 < 13.0:
        continue
    root, _ = CHORDS[k % 4]
    for s in range(16):
        ts = t0 + s * BEAT / 2
        d = BEAT / 2 * 0.9
        t = tt(d)
        b = (np.sin(2 * np.pi * note(root) * t) + 0.35 * np.sin(4 * np.pi * note(root) * t)) * (1 - np.exp(-t * 200)) * np.exp(-t * 6)
        add(b, ts, 0.10 * intensity(ts) * (0.75 if s % 2 else 1.0))

# arpège en pizzicato (doubles croches), discret
for k in range(nseg):
    t0 = k * SEG
    if t0 < 30:
        continue
    _, tones = CHORDS[k % 4]
    seq = [tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[3] + 12, tones[2] + 12, tones[1] + 12, tones[2] + 24, tones[1] + 12]
    for s in range(32):
        ts = t0 + s * BEAT / 4
        if s % 3 == 2:
            continue
        d = 0.35
        t = tt(d)
        p = np.sin(2 * np.pi * note(seq[s % 8]) * t) * np.exp(-t * 14) + 0.3 * np.sin(4 * np.pi * note(seq[s % 8]) * t) * np.exp(-t * 25)
        add(p, ts, 0.022 * intensity(ts), 0.5 if s % 2 else -0.5)

# percussions légères
def hat(d=0.05):
    t = tt(d)
    return highpass(rng.standard_normal(len(t)), 6000) * np.exp(-t * 80)


def kick():
    t = tt(0.4)
    f = 48 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)


nbeats = int(DUR / BEAT)
for b in range(nbeats):
    tb = b * BEAT
    if tb > S[2]:
        add(hat(), tb + BEAT / 2, 0.035 * intensity(tb), 0.3)
    if S[20] <= tb < S[23] or S[32] <= tb < S[33] - BAR:
        add(kick(), tb, 0.22 * intensity(tb))
    if S[32] <= tb < S[33] - BAR and b % 2 == 1:
        add(hat(0.12), tb, 0.03, -0.3)

# ---------------------------------------------------------------- effets sonores
def whoosh(d=0.9, rev=False):
    t = tt(d)
    env = np.sin(np.pi * t / d) ** 3
    sig = lowpass(rng.standard_normal(len(t)), 2500) * env
    return sig[::-1] if rev else sig


def impact(d=1.6, depth=1.0):
    t = tt(d)
    boom = np.sin(2 * np.pi * np.cumsum(32 + 70 * np.exp(-t * 9)) / SR) * np.exp(-t * 3)
    air = lowpass(rng.standard_normal(len(t)), 5000) * np.exp(-t * 5) * 0.3
    return (boom + air) * depth


def chime(n, d=1.2):
    t = tt(d)
    f = note(n)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t) + 0.2 * np.sin(2 * np.pi * f * 3.02 * t)) * np.exp(-t * 4) * (1 - np.exp(-t * 400))


def blip(f=1200, d=0.08):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 45)


def click():
    t = tt(0.06)
    return lowpass(rng.standard_normal(len(t)), 4000) * np.exp(-t * 120) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * .5


def zap(d=0.25):
    t = tt(d)
    sig = np.sign(np.sin(2 * np.pi * (120 + 60 * rng.standard_normal(len(t)).cumsum() / SR * 0) * t)) * rng.random(len(t))
    return lowpass(sig, 6000) * np.exp(-t * 12)


def crackle(d):
    t = tt(d)
    x = np.zeros(len(t))
    idx = rng.integers(0, len(t), int(d * 60))
    x[idx] = rng.standard_normal(len(idx))
    return highpass(lowpass(x, 7000), 1500) * 3


def at(i, lt):  # temps local « visuel » de la scène i → temps réel (timeline étirée par la voix)
    w = np.array(TL['scenes'][i]['warp'])
    return S[i] + float(np.interp(lt, w[:, 0], w[:, 1]))


# intro : montée + éclair
t = tt(1.45)
riser = lowpass(rng.standard_normal(len(t)), 5000) * (t / 1.45) ** 3
add(riser, 0.0, 0.18)
add(impact(3.0, 1.2), 1.42, 0.3)
add(zap(0.5), 1.38, 0.15)
for i, n in enumerate([5, 10, 12, 17]):
    add(chime(n, 2.5), 1.5 + i * 0.05, 0.05, -0.4 + i * 0.25)
add(whoosh(1.6), 2.6, 0.15)

# l'électricité partout : chaque carte s'allume
for i in range(6):
    add(blip(800 + i * 140, 0.12), at(1, 1.6 + i * 0.95), 0.12, -0.6 + i * 0.24)

# cartes de chapitre
for c in CARDS:
    add(whoosh(0.9), c - 0.15, 0.22)
    add(impact(1.4, 0.6), c + 0.65, 0.35)
    add(chime(17, 1.6), c + 0.7, 0.05)

# apparitions d'unités (cartes symbole)
for i, lt in [(5, 11.8), (8, 13), (12, 0.4), (16, 0.4)]:
    add(chime(12, 1.4), at(i, lt), 0.07)
    add(chime(19, 1.4), at(i, lt + 0.06), 0.04)
# formule loi d'Ohm / récap
for i, lt in [(12, 16.2), (16, 5.9)]:
    for k in range(5):
        add(blip(900 + k * 180, 0.09), at(i, lt + k * 0.1), 0.09)
# zoom vers l'atome
t = tt(3.5)
add(lowpass(rng.standard_normal(len(t)), 3000) * (t / 3.5) ** 2, at(3, 5.6), 0.25)
add(impact(1.2, 0.5), at(3, 9.2), 0.3)
# étincelles dans la résistance
add(crackle(16), at(11, 5.8), 0.05)
# interrupteur du circuit
for lt in (12.6, 19.0):
    add(click(), at(14, lt), 0.35)
# compteur
add(chime(24, 0.8), at(17, 9), 0.06)
# bourdonnement 50 Hz (discret) dans la scène alternatif
t = tt(S[20] - at(19, 12.4))
hum = (np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 200 * t)) * np.minimum(1, t / 1.5) * np.minimum(1, (t[-1] - t) / 1)
add(hum, at(19, 12.4), 0.02)
# disjoncteur et différentiel : CLAC
for lt in (6.5, 20.6):
    add(click(), at(25, lt), 0.3)
    add(impact(0.8, 0.6), at(25, lt), 0.18)
# sécurité : grésillement
add(crackle(TL['scenes'][31]['dur']), S[31], 0.06)
# récap : cartes
for lt in (5.4, 10.4, 14.9, 19.4):
    add(chime(12, 1.2), at(32, lt), 0.06)
# outro : clic, lumière
add(click(), at(33, 6.3), 0.35)
add(impact(3.5, 1.3), at(33, 6.3), 0.3)
for i, n in enumerate([5, 9, 12, 17, 21]):
    add(chime(n, 4.0), at(33, 6.35 + i * 0.07), 0.06, -0.5 + i * 0.25)
add(whoosh(2.0, True), at(33, 4.3), 0.15)

# ---------------------------------------------------------------- voix off + ducking
vox = np.zeros(N, dtype=np.float32)
duck = np.zeros(N, dtype=np.float32)
VD = os.path.join(HERE, 'voice')
def place(path, t0):
    if not os.path.exists(path):
        return
    with wave.open(path) as w:
        sr, x = w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    i = int(t0 * SR); x = x[: N - i]
    vox[i:i + len(x)] += x
    a, b = max(0, i - int(.25 * SR)), min(N, i + len(x) + int(.35 * SR))
    duck[a:b] = 1
for i, sc in enumerate(TL['scenes']):
    for k, c in enumerate(sc['caps']):
        place(os.path.join(VD, f's{i:02d}_c{k}.wav'), at(i, c[0]) + 0.15)
    for k, v in enumerate(sc['vo']):
        place(os.path.join(VD, f's{i:02d}_v{k}.wav'), at(i, v[0]))
# enveloppe lissée (≈ 200 ms)
kern = np.ones(int(.2 * SR), dtype=np.float32); kern /= kern.sum()
duck = np.convolve(duck, kern, mode='same')
mix *= (1 - 0.5 * duck)[:, None]
vox = highpass(vox, 90)
vox /= np.abs(vox).max() / 0.9
mix /= np.percentile(np.abs(mix), 99.9) / 0.55
mix = np.tanh(mix) * 0.42
mix += (vox * 1.0)[:, None]

# ---------------------------------------------------------------- master
fade = np.ones(N, dtype=np.float32)
fade[-int(2.5 * SR):] = np.linspace(1, 0, int(2.5 * SR))
fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
mix *= fade[:, None]
mix /= np.abs(mix).max() / 0.89

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'soundtrack.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', out, f'{DUR:.1f}s')
