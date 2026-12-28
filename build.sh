#!/bin/bash
# Joins the files in src/ into index.html, the one page the website serves.
set -e
cd "$(dirname "$0")"
( cat src/page.html src/config.js src/levels.js src/tricks.js; echo
  cat src/kit.js src/render.js src/place.js src/items.js src/roos.js src/props.js src/sound.js src/voice.js src/cpu.js src/logic.js \
      src/feats.js src/iface.js src/modes.js src/gestures.js src/coach.js src/gear.js src/trickmode.js src/menu.js src/music.js src/build_world.js src/online.js src/drawing.js ) > index.html
echo "Built index.html ($(wc -c < index.html) bytes)"
