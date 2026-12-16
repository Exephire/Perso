"""Génère la voix off (Kokoro, voix ff_siwis) et la timeline mot à mot d'un épisode.

Usage : python3 tts.py ep1 [dossier_modeles]
Produit ep1/voice.wav et ep1/timeline.json.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ep = Path(__file__).parent / sys.argv[1]
models = Path(sys.argv[2] if len(sys.argv) > 2 else '.')
SPEED, GAP, LEAD, TAIL = 1.12, 0.22, 0.35, 1.6

k = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))
script = json.loads((ep / 'script.json').read_text())


def trim(s, sr, thr=0.012):
    env = np.convolve(np.abs(s), np.ones(int(sr * 0.01)) / int(sr * 0.01), 'same')
    idx = np.where(env > thr)[0]
    return s[max(0, idx[0] - int(sr * 0.02)):idx[-1] + int(sr * 0.06)]


def weight(word):
    """Poids d'un mot ≈ nombre de groupes de voyelles (syllabes), + pause après ponctuation."""
    core = re.sub(r"[^\wÀ-ÿ']", '', word.lower())
    syl = max(1, len(re.findall(r"[aeiouyàâéèêëîïôûùü]+", core)))
    if re.search(r'\d', word):
        syl = 3 * len(re.findall(r'\d+', word))
    return syl


chunks, lines, t = [], [], LEAD
sr = 24000
PUNCT_GAP = {',': 0.10, ':': 0.16, '…': 0.22, '.': 0.2, '?': 0.2, '!': 0.2, ';': 0.14}


def phrases(text):
    """Découpe en morceaux terminés par une ponctuation (gardée pour l'intonation)."""
    return [p.strip() for p in re.findall(r"[^,:;…?!.]+[,:;…?!.]*", text) if p.strip(' ,:;…?!.')]


for ln in script['lines']:
    shows, says = phrases(ln['show']), phrases(ln.get('say', ln['show']))
    assert len(shows) == len(says), (shows, says)
    parts, wt, cur = [], [], 0.0
    for show, say in zip(shows, says):
        samples, sr = k.create(say, voice='ff_siwis', speed=SPEED, lang='fr-fr')
        s = trim(np.asarray(samples, dtype=np.float32), sr)
        pd = len(s) / sr
        words = [x for x in re.sub(r"\s+([:;?!…])", "\u00a0\\1", show).split(' ') if x]
        w = np.array([weight(x) for x in words], dtype=float)
        unit, c = pd / w.sum(), cur
        for x, wi in zip(words, w):
            wt.append({'w': x, 't0': round(t + c, 3), 't1': round(t + c + wi * unit, 3)})
            c += wi * unit
        gap = PUNCT_GAP.get(say.rstrip()[-1], 0.08)
        parts.append(s); parts.append(np.zeros(int(gap * sr), dtype=np.float32))
        cur += pd + gap
    s = np.concatenate(parts[:-1])
    dur = len(s) / sr
    lines.append({'scene': ln['scene'], 'start': round(t, 3), 'end': round(t + dur, 3), 'words': wt})
    chunks.append((t, s))
    t += dur + GAP

total = t - GAP + TAIL
out = np.zeros(int(total * sr), dtype=np.float32)
for t0, s in chunks:
    i = int(t0 * sr)
    out[i:i + len(s)] += s
out /= np.abs(out).max() / 0.95
sf.write(ep / 'voice.wav', out, sr)
(ep / 'timeline.json').write_text(json.dumps({'duration': round(total, 3), 'lines': lines}, ensure_ascii=False, indent=1))
print(f'durée {total:.1f} s, {len(lines)} lignes')
