"""Bande-son d'un épisode : musique « curieuse » (pluck + kick doux + shaker) ducké sous la voix,
bruitages calés sur ep/events.json, puis mixage avec ep/voice.wav.

Usage : python3 sound.py ep1  ->  ep1/mix.wav
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ep = Path(__file__).parent / sys.argv[1]
SR = 44100
voice, vsr = sf.read(ep / 'voice.wav')
if vsr != SR:
    voice = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
N = len(voice)
DUR = N / SR
music = np.zeros((N, 2))
sfx = np.zeros((N, 2))
rng = np.random.default_rng(4)


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(buf, sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: N - i] * gain
    buf[i:i + len(sig), 0] += sig * np.sqrt(0.5 * (1 - pan))
    buf[i:i + len(sig), 1] += sig * np.sqrt(0.5 * (1 + pan))


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cutoff) ** 4), len(x))


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def note(n):  # demi-tons depuis A4
    return 440 * 2 ** (n / 12)


def pluck(f, d=0.5):  # marimba / pluck boisé
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)) * np.exp(-t * 9)


def kick():
    t = tt(0.3)
    return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 12)


def shaker():
    t = tt(0.07)
    return highpass(rng.standard_normal(len(t)), 5000) * np.exp(-t * 60)


# ---------- musique : 104 BPM, progression Dm Bb F C ----------
BPM = 104
beat = 60 / BPM
prog = [(-7, [0, 3, 7]), (-11, [0, 4, 7]), (-4, [0, 4, 7]), (-9, [0, 4, 7])]  # D, Bb, F, C (relatif à A4)
pattern = [0, 2, 1, 2, 0, 2, 1, 3]  # arpège en croches
nb = int(DUR / beat) + 1
for b in range(nb):
    t0 = b * beat
    root, iv = prog[(b // 4) % 4]
    add(music, kick(), t0, 0.55 if b % 2 == 0 else 0.3)
    add(music, shaker(), t0 + beat / 2, 0.05, 0.4)
    add(music, shaker(), t0 + beat / 4, 0.02, -0.4)
    for h in range(2):
        k = pattern[(b * 2 + h) % 8]
        n = root + 12 + (iv + [12])[k]
        add(music, pluck(note(n), 0.45), t0 + h * beat / 2, 0.16, -0.3 if h else 0.3)
    if b % 4 == 0:  # basse ronde
        bt = tt(beat * 4)
        bass = np.sin(2 * np.pi * note(root - 12) * bt) * np.exp(-bt * 1.2)
        add(music, lowpass(bass, 400), t0, 0.32)

# ---------- ducking sous la voix ----------
env = np.convolve(np.abs(voice), np.ones(int(SR * 0.08)) / int(SR * 0.08), 'same')
duck = 1 - 0.55 * np.clip(env / 0.05, 0, 1)
duck = np.convolve(duck, np.ones(int(SR * 0.15)) / int(SR * 0.15), 'same')
music *= duck[:, None]
fade = np.minimum(1, np.arange(N) / (SR * 0.4)) * np.minimum(1, (N - np.arange(N)) / (SR * 1.2))
music *= fade[:, None]


# ---------- bruitages ----------
def whoosh(d=0.35):
    t = tt(d)
    e = np.sin(np.pi * t / d) ** 2
    n = highpass(rng.standard_normal(len(t)), 600)
    return (lowpass(n, 2000) * (1 - t / d) + lowpass(n, 6000) * t / d) * e


def pop():
    t = tt(0.12)
    f = 500 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35)


def stat():
    t = tt(0.6)
    boom = np.sin(2 * np.pi * np.cumsum(45 + 80 * np.exp(-t * 18)) / SR) * np.exp(-t * 6)
    return boom + 0.6 * np.concatenate([pop(), np.zeros(len(t) - len(pop()))])


def ding():
    t = tt(0.9)
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1568, 1), (2349, .5), (3136, .25))) * np.exp(-t * 5)


def thud():
    t = tt(0.35)
    low = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t * 25)) / SR) * np.exp(-t * 14)
    grit = lowpass(rng.standard_normal(len(t)), 1800) * np.exp(-t * 18) * 0.5
    return low + grit


def block():
    t = tt(0.12)
    return lowpass(rng.standard_normal(len(t)), 1200) * np.exp(-t * 45) + 0.6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 40)


def pour(d=1.8):
    t = tt(d)
    return lowpass(rng.standard_normal(len(t)), 500) * np.sin(np.pi * t / d) ** 0.5 * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))


def rain_noise(d):
    t = tt(d)
    e = np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)
    drops = np.zeros(len(t))
    for _ in range(int(d * 60)):
        i = rng.integers(0, len(t) - 400)
        drops[i:i + 400] += rng.uniform(.2, 1) * np.exp(-np.arange(400) / 40) * rng.choice([-1, 1])
    return (highpass(rng.standard_normal(len(t)), 2500) * 0.25 + highpass(drops, 1500)) * e


def alarm():
    t = tt(0.5)
    f = np.where(t < 0.25, 880, 660)
    return np.sign(np.sin(2 * np.pi * f * t)) * 0.3 * np.exp(-((t % 0.25) * 6))


def jingle():
    out = np.zeros(int(SR * 1.4))
    for i, n in enumerate([5, 8, 12, 17]):
        s = pluck(note(n), 0.6)
        j = int(i * 0.11 * SR)
        out[j:j + len(s)] += s[: len(out) - j]
    return out


def knock(hollow):
    t = tt(0.5 if hollow else 0.18)
    f0 = 140 if hollow else 220
    body = np.sin(2 * np.pi * f0 * t) * np.exp(-t * (9 if hollow else 40))
    click = lowpass(rng.standard_normal(len(t)), 3000) * np.exp(-t * 120)
    return body + 0.5 * click


def drill_sound(d):
    t = tt(d)
    f = 180 + 40 * np.sin(2 * np.pi * 3 * t)
    motor = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25
    e = np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.12)
    return lowpass(motor + 0.3 * rng.standard_normal(len(t)), 2500) * e


events = json.loads((ep / 'events.json').read_text())
for e in events:
    t, ty = e['t'], e['type']
    if ty == 'transition':
        add(sfx, whoosh(0.45), t - 0.25, 0.18)
    elif ty == 'pop':
        add(sfx, pop(), t, 0.16)
    elif ty == 'stat':
        add(sfx, stat(), t, 0.3)
    elif ty == 'ding':
        add(sfx, ding(), t, 0.12)
    elif ty == 'dig':
        add(sfx, thud(), t, 0.3)
    elif ty == 'pour':
        add(sfx, pour(), t, 0.15)
    elif ty == 'rain':
        add(sfx, rain_noise(e['d']), t, 0.08)
    elif ty == 'knock':
        add(sfx, knock(e.get('hollow')), t, 0.6)
    elif ty == 'drill':
        add(sfx, drill_sound(max(0.2, e['d'])), t, 0.07)
    elif ty == 'jingle':
        add(sfx, jingle(), t, 0.25)

mix = music * 0.55 + sfx * 0.8
mix[:, 0] += voice * 1.0
mix[:, 1] += voice * 1.0
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix /= np.abs(mix).max() / 0.92
sf.write(ep / 'mix.wav', mix, SR)
print('ok', ep / 'mix.wav', f'{DUR:.1f} s')
