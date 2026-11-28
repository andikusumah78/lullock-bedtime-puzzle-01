// The session's sound, made on the spot with the Web Audio API: a low hum underneath and one
// soft chime each time a dream settles. No audio files, no network. Sound only starts after
// the player's first touch or key press, as browsers require, and it quiets as dreams settle.

import { CHIME_NOTES, DRONE, QUIET } from './config.js';

/** The master volume at full brightness; the hum and the chimes share it. */
const MASTER_GAIN = 0.5;

export function createAudio() {
  let context = null;
  let master = null;
  let droneNodes = null;
  let muted = false;
  let started = false;

  /** Build the audio graph on the player's first gesture; safe to call more than once. */
  function ensureStarted() {
    if (started) return;
    started = true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : MASTER_GAIN;
      master.connect(context.destination);
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(master);
      droneNodes = [DRONE.low, DRONE.high].map((frequency) => {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        const gain = context.createGain();
        gain.gain.value = DRONE.gain;
        oscillator.connect(gain);
        gain.connect(filter);
        oscillator.start();
        return oscillator;
      });
    } catch {
      context = null;
    }
  }

  /** Turn the whole session quieter as it winds down; `left` is 1 at the start, QUIET.minVolume at rest. */
  function setVolumeLeft(left) {
    if (!context || !master) return;
    const target = muted ? 0 : MASTER_GAIN * Math.max(QUIET.minVolume, left);
    master.gain.setTargetAtTime(target, context.currentTime, 0.8);
  }

  /** One soft chime for a settled dream, rising a note with each dream that rests. */
  function chime(settledCount) {
    if (!context || !master) return;
    try {
      const frequency = CHIME_NOTES[Math.min(CHIME_NOTES.length - 1, settledCount - 1)];
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(now);
      oscillator.stop(now + 2.5);
    } catch {
      // A chime that cannot play is a quiet night, not a broken one.
    }
  }

  /** A still softer chime when the breathing cue begins, to mark the change of pace. */
  function breatheChime() {
    if (!context || !master) return;
    try {
      const now = context.currentTime;
      [392.0, 523.25].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        const gain = context.createGain();
        const start = now + index * 0.9;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 3);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(start);
        oscillator.stop(start + 3.1);
      });
    } catch {
      // Silence is acceptable here too.
    }
  }

  function toggleMuted() {
    muted = !muted;
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : MASTER_GAIN, context.currentTime, 0.2);
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return { ensureStarted, setVolumeLeft, chime, breatheChime, toggleMuted, isMuted };
}
