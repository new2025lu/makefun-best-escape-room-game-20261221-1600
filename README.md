# The Ninth Bell — an escape room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/new2025lu/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/new2025lu/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

The lighthouse keeper locked himself in his study at 11:47 and vanished.
You are locked in with his answers: a painting that counts, a keypad safe,
a clock missing its minute hand, and a door with three locks — brass,
silver, and the moon itself.

## Play

Serve `game/` with any static server and open `index.html` in a desktop
browser (no network requests, no build step):

    python3 -m http.server -d game 8080
    # then open http://localhost:8080

Click the room to search it. The chain: lift the rug, open the drawer,
read the painting, crack the safe, mend the clock, then turn brass,
silver and the moon dial. `H` asks for a hint; hints are free, pride is not.

## Layout

- `game/index.html` + `game/style.css` — the page and its frame
- `game/src/room-art.js` — the study, drawn in one frame on canvas
- `game/src/puzzles.js` — the puzzle chain, items, objectives, hints
- `game/src/main.js` — hotspots, zoom panels (keypad, clock and moon dials)
- `game/src/audio.js` — procedural WebAudio: keys, bells, the sea
- `main.ts` — copies `game/` and `screenshots/` to `/output`, writes the dossier
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit

Entered in make.fun's best escape room game bounty:
https://make.fun/bounty/best-escape-room-game-20261221-1600
