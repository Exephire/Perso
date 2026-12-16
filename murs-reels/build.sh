#!/usr/bin/env bash
# Construit un épisode : voix -> timeline -> animation -> bande-son -> MP4 final.
# Usage : ./build.sh ep1 /chemin/vers/modeles_kokoro
set -euo pipefail
cd "$(dirname "$0")"
EP=${1:-ep1}; MODELS=${2:-.}; PAGE=${3:-reel.html}
python3 tts.py "$EP" "$MODELS"
node render.js "$EP" --page "$PAGE"            # écrit aussi $EP/events.json pour les bruitages
python3 sound.py "$EP"
OUT="$EP/reel-$EP.mp4"
ffmpeg -loglevel error -y -i "$EP/video_only.mp4" -i "$EP/mix.wav" \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$OUT"
echo "ok $OUT"
