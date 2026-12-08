#!/bin/sh
# Encodes the captured frames into the landing-page video and its poster.
#   sh demo/encode.sh   → src/assets/demo.mp4, src/assets/demo-poster.jpg
set -e
cd "$(dirname "$0")"
ffmpeg -v error -y -f concat -safe 0 -i out/frames.txt \
  -vf "fps=30,scale=1920:-2:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf 24 -tune animation -movflags +faststart -an \
  ../src/assets/demo.mp4
# Poster: the Dependency explorer with the pick, once the list has narrowed.
ffmpeg -v error -y -ss 16.6 -i ../src/assets/demo.mp4 -frames:v 1 -q:v 3 ../src/assets/demo-poster.jpg
ls -la ../src/assets/demo.mp4 ../src/assets/demo-poster.jpg
