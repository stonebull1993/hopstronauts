# Hopstronauts

A colorful 3D space hopping game for phones. Fling a frog astronaut from planet to planet, ride the belts and springs, and land in the hatch.

Play it at https://stonebull1993.github.io/hopstronauts/

- 1 to 4 players, taking turns on one phone, or online with one phone each and a room code
- Eight levels: Marble Belt, Sunny Side, Push and Pull, Lily Lagoon, Light and Heavy, Frostwind, Moonwater, Skyhop City
- Two kinds of match: Classic (reach the hatch) and Points (par shots each, most points wins), as one level or a best of four
- On iPhone: open the link in Safari, then Share > Add to Home Screen

## Files

- `index.html` is the finished game. The website serves this file.
- `database.rules.json` is pasted into Firebase (Realtime Database > Rules). It decides who may read and write a room.
- `src/config.js` holds the Firebase connection details. While it is `null`, online play is hidden.
- `src/` holds the source files. After changing one, run `./build.sh` to rebuild `index.html`.

An original game. Characters, art, levels and sound were made for it.

Copyright 2026. All rights reserved. The code is public so the website can run; it is not offered for reuse.
