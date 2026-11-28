// The screenshot scenes behind ?shot=start|dim|breathe. Each one stages the real session at a
// chosen moment — the bright opening, the dimmed late session, the closing breathing cue — by
// settling dreams through the puzzle's own rules, so every frame is what the game really looks
// like and the same seed always gives the same frame.

import { STEP } from './config.js';
import { PHASE_BREATHING } from './puzzle.js';
import { SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_TURNING } from './render.js';

/** Settle the first `count` dreams by turning the ring until each finds its place. */
function settleDreams(puzzle, count) {
  const limit = 7200;
  for (let step = 0; step < limit && puzzle.state.settledCount < count; step += 1) {
    puzzle.step(STEP, 1);
  }
}

/**
 * Stage the named scene (start, dim or breathe; any other name is start) and return the screen
 * to paint over it.
 */
export function stageShot(name, puzzle) {
  if (name === 'dim') {
    settleDreams(puzzle, 6);
    return { screen: SCREEN_TURNING };
  }
  if (name === 'breathe') {
    settleDreams(puzzle, 8);
    puzzle.state.phase = PHASE_BREATHING;
    puzzle.state.breathSeconds = 2.2;
    return { screen: SCREEN_BREATHING };
  }
  if (name === 'goodnight') {
    settleDreams(puzzle, 8);
    puzzle.state.phase = PHASE_BREATHING;
    puzzle.state.breathSeconds = 30;
    puzzle.step(STEP, 0);
    return { screen: SCREEN_GOODNIGHT };
  }
  return { screen: SCREEN_TURNING };
}
