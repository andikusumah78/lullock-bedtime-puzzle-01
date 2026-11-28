// Boot and the one loop: input is read every frame, the puzzle advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is there.
// The session moves between three screens: turning the ring, the breathing cue, goodnight.
//
// ?seed=N fixes the night sky and the scramble. ?shot=start|dim|breathe|goodnight (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, EVENT_ALL_SETTLED, EVENT_SETTLED, PHASE_BREATHING, PHASE_GOODNIGHT, PHASE_TURNING } from './puzzle.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_TURNING } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const puzzle = createPuzzle(createRandom(seed + 7));
const renderer = createRenderer(canvas, random);
const audio = createAudio();

function screenForPhase(phase) {
  if (phase === PHASE_BREATHING) return SCREEN_BREATHING;
  if (phase === PHASE_GOODNIGHT) return SCREEN_GOODNIGHT;
  return SCREEN_TURNING;
}

function runShot(name) {
  const scene = stageShot(name, puzzle);
  audio.setVolumeLeft(puzzle.volumeLeft());
  let painted = 0;
  function paint() {
    renderer.draw(puzzle, scene.screen, audio.isMuted());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TURNING;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each dream.
  function announce(message) {
    status.textContent = message;
  }

  function handleEvents(events) {
    if (events & EVENT_SETTLED) {
      audio.chime(puzzle.state.settledCount);
      audio.setVolumeLeft(puzzle.volumeLeft());
      announce(
        puzzle.state.settledCount === 8
          ? 'All dreams have settled. Breathe in, breathe out.'
          : `A dream has settled. ${8 - puzzle.state.settledCount} still turning.`,
      );
    }
    if (events & EVENT_ALL_SETTLED) {
      audio.breatheChime();
      audio.setVolumeLeft(puzzle.volumeLeft());
    }
  }

  function startAgain() {
    puzzle.reset(createRandom(Math.floor(Math.random() * 4294967296) + 7));
    screen = SCREEN_TURNING;
    audio.setVolumeLeft(1);
    announce('Lullock. Turn the ring slowly until each dream finds its place.');
  }

  function step() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMuted();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (screen === SCREEN_GOODNIGHT) {
      // Any key but M starts a new night; M alone only hushes the sound.
      if (actions !== 0 && actions !== ACTION_MUTE) startAgain();
      return;
    }
    audio.ensureStarted();
    const extra = input.takeDragDegrees() + input.nudgeDegrees(actions);
    if (extra !== 0) puzzle.state.ringDegrees = (puzzle.state.ringDegrees + extra) % 360;
    const events = puzzle.step(STEP, screen === SCREEN_TURNING ? input.direction() : 0);
    handleEvents(events);
    screen = screenForPhase(puzzle.state.phase);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(puzzle, screen, audio.isMuted());
  }

  // Leaving the tab hushes the hum rather than letting it play to an empty room.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.setVolumeLeft(0.22);
    else audio.setVolumeLeft(puzzle.volumeLeft());
  });

  announce('Lullock. Turn the ring slowly until each dream finds its place.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
