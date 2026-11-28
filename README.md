# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/andikusumah78/lullock-bedtime-puzzle-01/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/andikusumah78/lullock-bedtime-puzzle-01/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle that runs in desktop Chrome from
static files, with no install and no network. One session is one slow rotating
puzzle: a ring of eight dream tiles turns around a sleeping moon, and the player
turns the ring until each dream finds its place. As dreams settle, the scene
gradually dims and the sound gradually quiets. When every dream has settled, the
session closes on a short breathing cue — three slow breaths — and a goodnight.

No score, no timer, no fail state, no fast action. The whole point is a calm
wind down for an adult who plays to switch off.

## How to play

- **Turn the ring:** hold the Left / Right arrow keys (or A / D), tap either key
  to nudge it, or drag sideways with the mouse.
- **Settle a dream:** when a tile drifts onto the faint outline of its home
  slot, it settles with a soft chime and a warm glow.
- **Wind down:** each settled dream dims the night a little more and quiets the
  low hum a little more.
- **Breathe:** after the eighth dream settles, follow the circle — breathe in
  as it swells, breathe out as it lets go — three breaths, then goodnight.
- **Sound:** press M to hush or wake the sound. Press any key after goodnight
  to dream again.

## Run it

Serve `game/` with any static server and open `game/index.html`, for example:

```sh
node serve.ts
```

then open http://localhost:8080. Everything the game loads is a file under
`game/`; it makes no network request. Its sound is made on the spot with the
Web Audio API — a low hum and soft chimes — with no audio files.

## Files

- `game/index.html` — the page.
- `game/src/config.js` — every tuning number and colour.
- `game/src/random.js` — the seeded random source behind the night sky.
- `game/src/puzzle.js` — the ring, the settling dreams, the breathing cue.
- `game/src/audio.js` — the hum and the chimes, made with Web Audio.
- `game/src/input.js` — keyboard and drag input.
- `game/src/render.js` — everything painted on the canvas.
- `game/src/shots.js` — the staged screenshot scenes.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `screenshots/` — three renders of the game itself: the bright opening, the
  dimmed late session, and the closing breathing cue.

Built for the make.fun bounty
[Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
All art, sounds, music and names are original, drawn and made in code for
this entry.
