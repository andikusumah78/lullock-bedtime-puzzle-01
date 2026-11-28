// The puzzle itself: one slow ring of eight dream tiles turning around a sleeping moon.
// Each tile starts scrambled away from its home slot; turning the ring brings one tile at a
// time past its slot, where it settles with a soft glow. When every dream has settled, the
// session closes on a short breathing cue, then a goodnight. No score, no timer, no fail state.

import { BREATH, DIM, SETTLE_WINDOW_DEGREES, TILE_COUNT, TURN } from './config.js';
import { shuffled } from './random.js';

/** Step events, as a bitmask: a tile settled, the last tile settled, the breathing cue ended. */
export const EVENT_SETTLED = 1;
export const EVENT_ALL_SETTLED = 2;
export const EVENT_BREATH_DONE = 4;

/** The session's phases: turning the ring, the closing breathing cue, the goodnight. */
export const PHASE_TURNING = 'turning';
export const PHASE_BREATHING = 'breathing';
export const PHASE_GOODNIGHT = 'goodnight';

/** The eight dream glyphs, one per tile, in the order their home slots run around the ring. */
export const GLYPHS = ['star', 'crescent', 'cloud', 'droplet', 'feather', 'sheep', 'key', 'leaf'];

/** Where each tile starts, in degrees away from its home slot: spread wide, never two alike. */
const SCRAMBLE_OFFSETS = [28, 73, 118, 163, 208, 253, 298, 343];

/** The smallest distance between two angles on a circle, in degrees. */
function angleDistance(a, b) {
  const diff = (a - b) % 360;
  return Math.abs(diff > 180 ? diff - 360 : diff < -180 ? diff + 360 : diff);
}

export function createPuzzle(random) {
  const offsets = shuffled(random, SCRAMBLE_OFFSETS);
  const tiles = GLYPHS.map((glyph, index) => ({
    glyph,
    homeDegrees: index * (360 / TILE_COUNT),
    scrambleDegrees: offsets[index],
    settled: false,
    /** The glow a settled tile eases into, 0 while it still turns, 1 once it rests. */
    glow: 0,
  }));
  const state = {
    phase: PHASE_TURNING,
    /** How far the ring has turned from its start, in degrees. */
    ringDegrees: 0,
    /** How fast the ring is turning now, in degrees per second. */
    velocity: 0,
    tiles,
    settledCount: 0,
    /** Seconds into the breathing cue, once it has begun. */
    breathSeconds: 0,
  };

  /** The angle a tile sits at now, in degrees around the moon. */
  function tileAngle(tile) {
    if (tile.settled) return tile.homeDegrees;
    return tile.homeDegrees + tile.scrambleDegrees + state.ringDegrees;
  }

  /** How far the session has wound down, 0 at the first turn, 1 when every dream rests. */
  function progress() {
    return state.settledCount / TILE_COUNT;
  }

  /** How dark the scene has grown, 0 at the start, DIM.max once every dream has settled. */
  function dimAmount() {
    return Math.min(DIM.max, state.settledCount * DIM.perSettled);
  }

  /** How much of the session's sound is left, 1 at the start, fading as dreams settle. */
  function volumeLeft() {
    return 1 - progress() * (1 - 0.22);
  }

  /** Which breath of the closing cue the player is on, 0-based, and how far through it. */
  function breath() {
    const cycle = BREATH.inSeconds + BREATH.outSeconds;
    const index = Math.min(BREATH.count - 1, Math.floor(state.breathSeconds / cycle));
    const within = state.breathSeconds - index * cycle;
    return {
      index,
      breathingIn: within < BREATH.inSeconds,
      /** 0 at the start of a breath, 1 at its fullest, back toward 0 as it lets go. */
      fullness: within < BREATH.inSeconds
        ? within / BREATH.inSeconds
        : 1 - (within - BREATH.inSeconds) / BREATH.outSeconds,
    };
  }

  function settle(tile) {
    tile.settled = true;
    tile.glow = 0.001;
    state.settledCount += 1;
  }

  /**
   * Advance the session by `dt` seconds. `turn` is -1, 0 or 1 from the player's hands, and the
   * ring also drifts on its own, barely, so the night never stands still. Returns step events.
   */
  function step(dt, turn) {
    let events = 0;
    for (const tile of state.tiles) {
      if (tile.settled && tile.glow < 1) tile.glow = Math.min(1, tile.glow + dt * 1.5);
    }
    if (state.phase === PHASE_TURNING) {
      const target = turn * TURN.maxDegreesPerSecond + TURN.driftDegreesPerSecond;
      state.velocity += (target - state.velocity) * Math.min(1, TURN.easePerSecond * dt);
      state.ringDegrees = (state.ringDegrees + state.velocity * dt) % 360;
      for (const tile of state.tiles) {
        if (tile.settled) continue;
        const away = angleDistance(tileAngle(tile), tile.homeDegrees);
        if (away <= SETTLE_WINDOW_DEGREES) {
          settle(tile);
          events |= EVENT_SETTLED;
          if (state.settledCount === TILE_COUNT) {
            state.phase = PHASE_BREATHING;
            state.breathSeconds = 0;
            events |= EVENT_ALL_SETTLED;
          }
        }
      }
    } else if (state.phase === PHASE_BREATHING) {
      state.breathSeconds += dt;
      if (state.breathSeconds >= BREATH.count * (BREATH.inSeconds + BREATH.outSeconds)) {
        state.phase = PHASE_GOODNIGHT;
        events |= EVENT_BREATH_DONE;
      }
    }
    return events;
  }

  /** Start the night over: a fresh scramble, the moon awake again, the room bright. */
  function reset(nextRandom) {
    const fresh = shuffled(nextRandom, SCRAMBLE_OFFSETS);
    state.phase = PHASE_TURNING;
    state.ringDegrees = 0;
    state.velocity = 0;
    state.settledCount = 0;
    state.breathSeconds = 0;
    state.tiles.forEach((tile, index) => {
      tile.scrambleDegrees = fresh[index];
      tile.settled = false;
      tile.glow = 0;
    });
  }

  return { state, tileAngle, progress, dimAmount, volumeLeft, breath, step, reset };
}
