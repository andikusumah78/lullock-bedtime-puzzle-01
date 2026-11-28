// The player's hands: arrow keys or A and D to turn the ring, a tap of either key to nudge
// it, dragging sideways to turn it by hand, M to hush the sound, and any key to begin again
// after goodnight. Every gesture also wakes the sound, which browsers ask for.

import { TURN } from './config.js';

/** The actions the loop reads each frame, cleared after it takes them. */
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_NUDGE_LEFT = 4;
export const ACTION_NUDGE_RIGHT = 8;

export function createInput(canvas) {
  let heldLeft = false;
  let heldRight = false;
  let queued = 0;
  let dragging = false;
  let dragX = 0;
  /** Degrees the ring still owes the player's drags, spent a little each frame. */
  let dragOwed = 0;

  function pressKey(event) {
    if (event.repeat) {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') heldLeft = true;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') heldRight = true;
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      heldLeft = true;
      queued |= ACTION_NUDGE_LEFT;
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      heldRight = true;
      queued |= ACTION_NUDGE_RIGHT;
    } else if (event.key === 'm' || event.key === 'M') {
      queued |= ACTION_MUTE;
    } else if (event.key === ' ' || event.key === 'Enter') {
      queued |= ACTION_CONFIRM;
    }
    if (event.key.startsWith('Arrow')) event.preventDefault();
  }

  function releaseKey(event) {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') heldLeft = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') heldRight = false;
  }

  function pressPointer(event) {
    dragging = true;
    dragX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  }

  function movePointer(event) {
    if (!dragging) return;
    const moved = event.clientX - dragX;
    dragX = event.clientX;
    dragOwed += moved * 0.12;
  }

  function releasePointer() {
    dragging = false;
  }

  window.addEventListener('keydown', pressKey);
  window.addEventListener('keyup', releaseKey);
  canvas.addEventListener('pointerdown', pressPointer);
  canvas.addEventListener('pointermove', movePointer);
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);

  /** -1, 0 or 1: which way the held keys are turning the ring right now. */
  function direction() {
    if (heldLeft && !heldRight) return -1;
    if (heldRight && !heldLeft) return 1;
    return 0;
  }

  /** Spend the drag's owed turn, a gentle slice per frame, and return it in degrees. */
  function takeDragDegrees() {
    const spent = dragOwed * 0.25;
    dragOwed -= spent;
    if (Math.abs(dragOwed) < 0.01) dragOwed = 0;
    return spent;
  }

  /** Take the queued one-off actions (confirm, mute, nudges) and clear them. */
  function takeActions() {
    const actions = queued;
    queued = 0;
    return actions;
  }

  /** A nudge is one small turn, in degrees, in the tapped direction. */
  function nudgeDegrees(actions) {
    let nudge = 0;
    if (actions & ACTION_NUDGE_LEFT) nudge -= TURN.nudgeDegrees;
    if (actions & ACTION_NUDGE_RIGHT) nudge += TURN.nudgeDegrees;
    return nudge;
  }

  return { direction, takeDragDegrees, takeActions, nudgeDegrees };
}
