#!/usr/bin/env bash
# Render a whole episode in parallel chunks, join them, and mux the mastered mix.
#   engine/render/render_all.sh <ep> [jobs]      -> episodes/<ep>/build/<ep>_final.mp4
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; EP="$1"; JOBS="${2:-$(nproc)}"; FPS="${FPS:-60}"
B="$ROOT/episodes/$EP/build"; mkdir -p "$B/chunks"; rm -f "$B"/chunks/*.mp4
DUR=$(python3 -c "import re,json;s=open('$ROOT/episodes/$EP/web/timeline.js').read();print(json.loads(s[s.index('{'):s.rindex('}')+1])['duration'])")
N=$(python3 -c "import math;print(math.ceil($DUR*$FPS))")
STEP=$(( (N + JOBS - 1) / JOBS ))
pids=()
for ((i=0; i<JOBS; i++)); do
  F0=$((i*STEP)); F1=$(( (i+1)*STEP )); (( F0 >= N )) && break
  node "$ROOT/engine/render/render.cjs" "$EP" $F0 $F1 "$B/chunks/c$(printf %03d $i).mp4" > "$B/chunks/c$i.log" 2>&1 & pids+=($!)
done
for p in "${pids[@]}"; do wait $p || { echo "chunk failed"; cat "$B"/chunks/*.log; exit 1; }; done
ls "$B"/chunks/c*.mp4 | sed "s/.*/file '&'/" > "$B/chunks/list.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$B/chunks/list.txt" -c copy "$B/video.mp4"
ffmpeg -loglevel error -y -i "$B/video.mp4" -i "$B/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$B/${EP}_final.mp4"
echo "$B/${EP}_final.mp4"
