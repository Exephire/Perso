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
SPEED, GAP, LEAD, TAIL = 1.0, 0.3, 0.35, 1.6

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
def pauses_in(s, sr):
    """Silences internes (> 80 ms) détectés avec un seuil relatif au niveau de la phrase."""
    env = np.convolve(np.abs(s), np.ones(int(sr * 0.02)) / int(sr * 0.02), 'same')
    quiet = env < 0.08 * np.percentile(env, 95)
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if (j - i) / sr > 0.08 and i > sr * 0.15 and j < len(s) - sr * 0.15:
                out.append((i / sr, j / sr))
            i = j
        else:
            i += 1
    return out


for ln in script['lines']:
    # une seule génération par phrase entière : intonation naturelle
    say = ln.get('say', ln['show'])
    samples, sr = k.create(say, voice='ff_siwis', speed=SPEED, lang='fr-fr')
    s = trim(np.asarray(samples, dtype=np.float32), sr)
    dur = len(s) / sr
    split = lambda txt: [x for x in re.sub(r"\s+([:;?!…])", "\u00a0\\1", txt).split(' ') if x]
    words, swords = split(ln['show']), split(say)
    assert len(words) == len(swords), (words, swords)
    # poids = nombre de phonèmes réellement prononcés pour chaque mot
    w = np.array([max(1, len(re.sub(r"[ˈˌ ]", '', k.tokenizer.phonemize(re.sub(r"[^\w'À-ÿ-]", '', x) or x, 'fr-fr')))) for x in swords], float)
    punct = [n for n, x in enumerate(words[:-1]) if re.search(r'[,:;…?!.]$', x)]
    anchors, free = {}, pauses_in(s, sr)
    speech = dur - sum(b - a for a, b in free)
    for n in punct:  # la pause la plus proche de l'endroit attendu
        if not free:
            break
        exp = w[:n + 1].sum() / w.sum() * speech
        p = min(free, key=lambda p: abs(p[0] - exp))
        if abs(p[0] - exp) < 0.6:
            anchors[n] = p
            free = [q for q in free if q[0] > p[0]]
    wt, seg_start, a = [], 0.0, 0
    for b in sorted(anchors) + [len(words) - 1]:
        idx = list(range(a, b + 1))
        seg_end = anchors[b][0] if b in anchors else dur
        unit, cur = (seg_end - seg_start) / w[idx].sum(), seg_start
        for n in idx:
            wt.append({'w': words[n], 't0': round(t + cur, 3), 't1': round(t + cur + w[n] * unit, 3)})
            cur += w[n] * unit
        seg_start = anchors[b][1] if b in anchors else dur
        a = b + 1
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
