// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The eight dream tiles on the ring, one per home slot. */
export const TILE_COUNT = 8;

/** Centre of the sleeping moon and the ring around it. */
export const MOON = { x: 640, y: 365, radius: 118 };
export const RING = { radius: 235, tileRadius: 46 };

/** How close, in degrees, a tile must drift to its home slot before it settles. */
export const SETTLE_WINDOW_DEGREES = 7;

/** Ring turning: the fastest the ring ever turns, and how gently it speeds up and slows down. */
export const TURN = {
  maxDegreesPerSecond: 26,
  easePerSecond: 2.2,
  driftDegreesPerSecond: 1.1,
  nudgeDegrees: 3,
};

/** How dark the scene gets when every dream has settled (0 is full daylight, 1 is black). */
export const DIM = { perSettled: 0.062, max: 0.5 };

/** How quiet the sound gets when every dream has settled (a fraction of full volume). */
export const QUIET = { minVolume: 0.22 };

/** The closing breathing cue: seconds breathing in, seconds breathing out, breaths in a row. */
export const BREATH = { inSeconds: 4, outSeconds: 6, count: 3 };

/** The soft chime each settled dream plays, rising one note per dream, in hertz. */
export const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** The low hum underneath the session, two detuned sines in hertz. */
export const DRONE = { low: 110, high: 164.81, gain: 0.035 };

export const PALETTE = {
  skyTop: '#2c3560',
  skyBottom: '#141830',
  star: '#e8ecff',
  moon: '#f6ead0',
  moonGlow: '#ffe9b8',
  ring: '#6f7bb0',
  slot: '#8d97c4',
  tile: '#3a4470',
  tileEdge: '#9aa5d6',
  settledGlow: '#ffd98a',
  text: '#f2f0e6',
  muted: '#b9bdd6',
  dimOverlay: '#070a1c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
