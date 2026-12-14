#!/usr/bin/env bash
# Check a final MP4: format, full decode, loudness, true peak.   engine/render/verify_final.sh <file.mp4>
set -uo pipefail
F="$1"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,nb_frames:format=duration,size -of default=nw=1 "$F"
S=$(stat -c %s "$F"); echo "--- size $((S / 1048576)) MiB (limit 400)"; [ "$S" -lt 419430400 ] || echo "TOO BIG: over 400 MiB"
echo "--- full decode"; ffmpeg -v error -i "$F" -f null - && echo "decode OK"
echo "--- loudness"; ffmpeg -nostats -i "$F" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A20 "Summary" | grep -E "I:|LRA:|Peak:"
