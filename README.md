# Cosmutts

A colorful 3D space hopping game for phones. Fling a space dog from planet to planet, ride the belts and springs, and land in the hatch. It is the Cosmutts against the Wagstronauts.

The game was called Hopstronauts at first, which is why the web address and the saved-score names still say so.

Play it at https://stonebull1993.github.io/hopstronauts/

- Campaign: you against Félicette the cat, on easy, medium or hard. Eight stops in two chapters; outscore her to open the next
- Multiplayer: 1 to 4 players on one phone, people or computer players (easy, medium, hard), or online with one phone each and a room code
- Eight levels: Marble Belt, Sunny Side, Push and Pull, Lily Lagoon, Light and Heavy, Frostwind, Moonwater, Skyhop City
- Trick Shots: five one-hop puzzles, each harder than the last, with unlimited tries
- Four trial levels: Slingshot Stars (visible gravity), Boomerang Bend (dogleg), Ribbon Reef (double dogleg with an island finish), Mail Route (chase the mail robot)
- Two ways to hop: pull back on the picture, or set Aim, Power, Height and Curve on sliders and tap Hop
- Ten dogs and five kangaroos to play as, with faces that change as you play and voices of their own
- Gravity on or off, on every space level
- Two kinds of match: Classic (reach the hatch) and Points (par shots each, most points wins), as one level or a best of four
- On iPhone: open the link in Safari, then Share > Add to Home Screen

## Files

- `index.html` is the finished game. The website serves this file.
- `database.rules.json` is pasted into Firebase (Realtime Database > Rules). It decides who may read and write a room.
- `src/config.js` holds the Firebase connection details. While it is `null`, online play is hidden.
- `src/roos.js` holds the characters, `src/gear.js` the trial items, `src/tricks.js` the trick-shot puzzles, `src/trickmode.js` how they are played and `src/coach.js` the guided first shots.
- `src/menu.js` holds the menu, the sign-in, the campaign and the gallery, `src/cpu.js` the computer players and `src/voice.js` the barks and the crashes.
- `src/` holds the source files. After changing one, run `./build.sh` to rebuild `index.html`.

An original game. Characters, art, levels and sound were made for it.

Copyright 2026. All rights reserved. The code is public so the website can run; it is not offered for reuse.
