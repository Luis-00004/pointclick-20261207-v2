# pointclick-20261207

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Luis-00004/pointclick-20261207-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Luis-00004/pointclick-20261207-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

make.fun entry by [@luis-00004](https://make.fun) — **Mara & the Tide Clock**, an
original point-and-click adventure in one lamp room. The supply ship comes in on
the high tide, the great lamp is dry, and Mara is the keeper tonight.

## The game

One painted room, one storm, one lamp. Click a hotspot and Mara walks to it and
uses it; click an item in your pocket, then a hotspot, to use it there. The
puzzle is solved from the story, not by combining everything with everything:
the logbook says it, Tomas says it, and the lamp enforces it — **oil first,
then flame**.

- **The Great Lamp** — dry as a bone. It needs oil, then a match.
- **The Old Chest** — locked. Your brass key fits it; inside, the oil can.
- **The Tide Clock** — stopped at 7:40. Wind it and it tells the tide: 8:55.
- **Old Tomas** — the keeper. He remembers what you did; his lines change after
  the oil, after the light, after the clock.
- **The Keeper's Logbook** — "Oil first, then flame. The clock tells the tide;
  the lamp tells the ship."
- **The Storm Window** — rain, sea, and a ship fighting the swell toward the
  rocks. Light the lamp and she turns toward the point.

Win by lighting the lamp. Fewest moves is kept between visits.

## Play

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Open `game/index.html` in a desktop browser. No build step, no network request:
every script, image and sound is a file under `game/` or synthesized live.
Keyboard: Space/Enter advances dialogue, P or Esc pauses.

## Files

- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `game/` — the playable game as static files (`index.html` + ES modules).
- `game/src/` — one job per file: `config` (tuning), `random` (seeded RNG),
  `art` (the painted room), `world` (puzzle rules and dialogue), `input`,
  `render` (scene + dialogue box + inventory), `audio` (synthesized sound),
  `shots` (screenshot scenes), `main` (boot and loop).
- `screenshots/` — 4 real renders of the game's own code (start, play, puzzle,
  end). The first by name is the cover.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

## License

MIT — see `LICENSE`.
