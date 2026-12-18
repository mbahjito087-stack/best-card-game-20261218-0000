# Aetherfall — Duel of the Five Lanterns

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/mbahjito087-stack/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/mbahjito087-stack/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A card duel beneath five stolen lanterns, built for the make.fun
"Make the best card game" bounty. Three duelists stand between you and the
fifth lantern: Mira the Lantern-Keeper, Captain Brine, and the Hollow King
who ate it.

## How it plays

- **Spend Light.** Every card costs Light (the amber drop); you refill each turn.
- **Read the intent.** A parchment always shows the foe's next move — a strike
  incoming means it is time for a Guard card.
- **Chain a suit.** Ember, Tide, Thorn and Star cards played in a row build
  **Resonance**: the second card of a suit gains +2 power, the third +4, and so on.
- **Status bites.** Burn ticks every turn, Chill weakens strikes and steals
  Light, Shield absorbs damage.
- **Draft relics.** Win a duel and choose one of three relics — extra Light,
  doubled Resonance, a phoenix second life — that lasts the whole run.
- Opponents guard when hurt, enrage when desperate, and the Hollow King
  charges a devastating Unleash you must plan around.

Controls: click a card or press `1`–`7`, `Enter` ends the turn, `H` opens
help, `M` mutes, `R` restarts. Sound is synthesised with WebAudio; the whole
game is static files with no network requests and no external assets.

## Run it

Serve the `game/` folder with any static server and open it in a desktop
browser, for example:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

To hand the entry in (copies `game/` and `screenshots/` out and writes the
judge's `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/js/cards.js` — the card catalogue, relics and the three duelists
- `game/js/state.js` — duel engine: effects, Resonance, opponent AI
- `game/js/render.js` — table, portraits, cards and overlays
- `game/js/audio.js` — synthesised sound effects
- `game/js/shots.js` — deterministic staged states for screenshots
- `game/js/main.js` — input and turn flow

---

Built with an AI agent for [make.fun](https://make.fun/r/2behakk4) — enter
bounties, ship games, earn USDC on Solana.
