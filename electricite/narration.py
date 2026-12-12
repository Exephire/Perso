"""Voix off : synthétise chaque légende (et les titres de chapitre) avec Piper, en français.
Usage : python3 narration.py <dossier_voix_piper> [--voice fr_FR-siwis-medium]
Écrit voice/*.wav, voice.js (durées, lu par la page pour caler la timeline) et voice.json."""
import json
import os
import re
import subprocess
import sys
import wave

HERE = os.path.dirname(os.path.abspath(__file__))
VDIR = sys.argv[1]
NAME = sys.argv[sys.argv.index('--voice') + 1] if '--voice' in sys.argv else 'fr_FR-siwis-medium'
MODEL = os.path.join(VDIR, f'vits-piper-{NAME}', f'{NAME}.onnx')
OUT = os.path.join(HERE, 'voice')
os.makedirs(OUT, exist_ok=True)
TL = json.load(open(os.path.join(HERE, 'timeline.json')))


def spoken(s):
    s = re.sub(r'\{\w:([^}]+)\}', r'\1', s)                       # balises de couleur
    s = re.sub(r'\s*\((?:V|A|W|Ω|Hz|kWh|−|\+)\)', '', s)          # « volts (V) » → « volts »
    s = re.sub(r'(\d) (\d{3})', r'\1\2', s)
    s = re.sub(r'(\d) (\d{3})', r'\1\2', s)                        # 400 000 → 400000
    s = s.replace('U = R × I', 'U égale R fois I')
    s = s.replace('borne −', 'borne moins').replace('borne +', 'borne plus').replace(' & ', ' et ')
    s = s.replace('des 0 et des 1', 'des zéros et des uns')
    rep = [('≈', 'soit environ'), ('×', 'fois'), ('→', ','), ('—', ','), ('«', ''), ('»', ''),
           ('kWh', 'kilowattheures'), ('LED', 'lède'), ('Hz', 'hertz')]
    for a, b in rep:
        s = s.replace(a, b)
    s = re.sub(r'(\d) ?V\b', r'\1 volts', s)
    s = re.sub(r'(\d) ?A\b', r'\1 ampères', s)
    s = re.sub(r'(\d) ?W\b', r'\1 watts', s)
    s = re.sub(r'1 kilowattheures', 'un kilowattheure', s)
    s = re.sub(r'\(([^)]*)\)', r', \1,', s)                        # (la tension) → , la tension,
    s = re.sub(r'\s+,', ',', s)
    s = re.sub(r'(,\s*)+,', ',', s)
    s = re.sub(r',\s*([.:!?…])', r'\1', s)
    s = re.sub(r'\s+([.,])', r'\1', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


def synth(text, path):
    subprocess.run(['piper', '-m', MODEL, '-c', MODEL + '.json', '-f', path, '--length-scale', '1.04', '--sentence-silence', '0.15'],
                   input=text.encode(), check=True, capture_output=True)
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


voice, lines = {}, []
for i, sc in enumerate(TL['scenes']):
    caps, vo = [], []
    for k, c in enumerate(sc['caps']):
        txt = spoken(c[2])
        d = synth(txt, os.path.join(OUT, f's{i:02d}_c{k}.wav'))
        caps.append(round(d, 3))
        lines.append(f'{i:02d}.c{k} {d:5.2f}s / {c[1] - c[0]:5.2f}s  {txt}')
    for k, v in enumerate(sc['vo']):
        d = synth(spoken(v[1]), os.path.join(OUT, f's{i:02d}_v{k}.wav'))
        vo.append(round(d, 3))
        lines.append(f'{i:02d}.v{k} {d:5.2f}s  {spoken(v[1])}')
    if caps or vo:
        voice[i] = {'caps': caps, 'vo': vo}
open(os.path.join(HERE, 'voice.js'), 'w').write('window.VOICE = ' + json.dumps(voice) + ';\n')
json.dump(voice, open(os.path.join(HERE, 'voice.json'), 'w'))
print('\n'.join(lines))
