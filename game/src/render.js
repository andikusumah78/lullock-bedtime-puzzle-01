// Everything the player sees, painted on one canvas: the night sky, the sleeping moon, the
// ring of dream tiles and their home slots, and the closing breathing cue. The scene is drawn
// bright and then veiled by a dark overlay that deepens as dreams settle, so the dimming is
// smooth and the words above it stay readable. All art is drawn here, by hand, from code.

import { FIELD, MOON, PALETTE, RING, TILE_COUNT } from './config.js';
import { GLYPHS, PHASE_BREATHING, PHASE_GOODNIGHT } from './puzzle.js';

/** The screens the renderer can paint: turning the ring, breathing, and goodnight. */
export const SCREEN_TURNING = 'turning';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_GOODNIGHT = 'goodnight';

const TAU = Math.PI * 2;

/** Point on the ring at `degrees`, where 0 is the top and degrees run clockwise. */
function ringPoint(degrees, radius) {
  const radians = (degrees * Math.PI) / 180;
  return { x: MOON.x + radius * Math.sin(radians), y: MOON.y - radius * Math.cos(radians) };
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  for (let index = 0; index < 110; index += 1) {
    stars.push({
      x: random.range(20, FIELD.width - 20),
      y: random.range(16, FIELD.height - 16),
      radius: random.range(0.7, 2.1),
      phase: random.range(0, TAU),
      speed: random.range(0.15, 0.5),
    });
  }

  /** Fit the 1280x720 scene into the window, letterboxed, on a crisp device-pixel canvas. */
  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(FIELD.width * scale * ratio);
    canvas.height = Math.round(FIELD.height * scale * ratio);
    canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  /** One dream glyph, drawn by hand at (x, y) inside a circle of `size`, in `color`. */
  function drawGlyph(name, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.09);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const s = size / 2;
    if (name === 'star') {
      ctx.beginPath();
      for (let point = 0; point < 10; point += 1) {
        const radius = point % 2 === 0 ? s : s * 0.45;
        const angle = (point * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (point === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (name === 'crescent') {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.95, Math.PI * 0.35, Math.PI * 1.65);
      ctx.arc(s * 0.45, -s * 0.25, s * 0.8, Math.PI * 1.55, Math.PI * 0.45, true);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'cloud') {
      ctx.beginPath();
      ctx.arc(-s * 0.45, s * 0.15, s * 0.45, 0, TAU);
      ctx.arc(0, -s * 0.25, s * 0.55, 0, TAU);
      ctx.arc(s * 0.5, s * 0.15, s * 0.42, 0, TAU);
      ctx.fill();
      ctx.fillRect(-s * 0.85, -s * 0.1, s * 1.7, s * 0.55);
    } else if (name === 'droplet') {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.1, s * 0.7, s * 0.75, 0, s * 0.85);
      ctx.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.85, -s * 0.1, 0, -s);
      ctx.fill();
    } else if (name === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.42, s * 0.95, -0.5, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.35, -s * 0.8);
      ctx.lineTo(-s * 0.35, s * 0.9);
      ctx.stroke();
    } else if (name === 'sheep') {
      // A sleepy sheep, counted on the way to sleep: a fluffy body, a small dark head, two legs.
      ctx.beginPath();
      ctx.arc(-s * 0.35, -s * 0.1, s * 0.42, 0, TAU);
      ctx.arc(s * 0.05, -s * 0.28, s * 0.45, 0, TAU);
      ctx.arc(s * 0.4, -s * 0.05, s * 0.38, 0, TAU);
      ctx.arc(s * 0.05, s * 0.22, s * 0.42, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s * 0.62, -s * 0.32, s * 0.26, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.25, s * 0.55);
      ctx.lineTo(-s * 0.25, s * 0.85);
      ctx.moveTo(s * 0.25, s * 0.55);
      ctx.lineTo(s * 0.25, s * 0.85);
      ctx.stroke();
    } else if (name === 'key') {
      ctx.beginPath();
      ctx.arc(-s * 0.35, 0, s * 0.42, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.05, 0);
      ctx.lineTo(s * 0.85, 0);
      ctx.moveTo(s * 0.55, 0);
      ctx.lineTo(s * 0.55, s * 0.4);
      ctx.moveTo(s * 0.85, 0);
      ctx.lineTo(s * 0.85, s * 0.4);
      ctx.stroke();
    } else if (name === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, s * 0.7);
      ctx.quadraticCurveTo(-s * 0.7, -s * 0.8, s * 0.8, -s * 0.7);
      ctx.quadraticCurveTo(s * 0.7, s * 0.8, -s * 0.7, s * 0.7);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.6);
      ctx.lineTo(s * 0.6, -s * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The sleeping moon: a soft disc with closed eyes that sink shut as dreams settle. */
  function drawMoon(progress, seconds) {
    const breathe = Math.sin(seconds * 0.5) * 2;
    const glow = ctx.createRadialGradient(MOON.x, MOON.y, MOON.radius * 0.4, MOON.x, MOON.y, MOON.radius * 2.1);
    glow.addColorStop(0, 'rgba(255, 233, 184, 0.28)');
    glow.addColorStop(1, 'rgba(255, 233, 184, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, MOON.radius * 2.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y + breathe, MOON.radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8a7a58';
    ctx.lineWidth = 4;
    const eyeDrop = 8 + progress * 10;
    const eyeY = MOON.y + breathe - 12 + eyeDrop * 0.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(MOON.x + side * 42, eyeY, 20, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y + breathe + 34, 14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  /** The faint home slots on the ring, each showing the glyph that belongs there. */
  function drawSlots(puzzle) {
    ctx.save();
    ctx.setLineDash([2, 7]);
    ctx.strokeStyle = PALETTE.ring;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, RING.radius, 0, TAU);
    ctx.stroke();
    ctx.restore();
    puzzle.state.tiles.forEach((tile, index) => {
      const at = ringPoint(tile.homeDegrees, RING.radius);
      ctx.save();
      ctx.globalAlpha = tile.settled ? 0 : 0.55;
      ctx.strokeStyle = PALETTE.slot;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(at.x, at.y, RING.tileRadius * 0.82, 0, TAU);
      ctx.stroke();
      drawGlyph(GLYPHS[index], at.x, at.y, RING.tileRadius * 0.9, PALETTE.slot);
      ctx.restore();
    });
  }

  /** The dream tiles riding the ring, glowing gold once they have found their place. */
  function drawTiles(puzzle) {
    puzzle.state.tiles.forEach((tile, index) => {
      const at = ringPoint(puzzle.tileAngle(tile), RING.radius);
      ctx.save();
      if (tile.settled && tile.glow > 0) {
        const glow = ctx.createRadialGradient(at.x, at.y, RING.tileRadius * 0.3, at.x, at.y, RING.tileRadius * 1.7);
        glow.addColorStop(0, `rgba(255, 217, 138, ${0.5 * tile.glow})`);
        glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(at.x, at.y, RING.tileRadius * 1.7, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = tile.settled ? '#4a3d24' : PALETTE.tile;
      ctx.strokeStyle = tile.settled ? PALETTE.settledGlow : PALETTE.tileEdge;
      ctx.lineWidth = tile.settled ? 3 : 2;
      ctx.beginPath();
      ctx.arc(at.x, at.y, RING.tileRadius, 0, TAU);
      ctx.fill();
      ctx.stroke();
      drawGlyph(
        GLYPHS[index],
        at.x,
        at.y,
        RING.tileRadius * 1.05,
        tile.settled ? PALETTE.settledGlow : '#dfe4ff',
      );
      ctx.restore();
    });
  }

  /** The row of small moons in the top-left corner: one lit for each dream that has settled. */
  function drawSettledMoons(settledCount) {
    const startX = 30;
    for (let index = 0; index < TILE_COUNT; index += 1) {
      const x = startX + index * 26;
      const y = 44;
      ctx.save();
      ctx.globalAlpha = index < settledCount ? 1 : 0.35;
      ctx.fillStyle = index < settledCount ? PALETTE.settledGlow : PALETTE.muted;
      ctx.beginPath();
      ctx.arc(x, y, 7, Math.PI * 0.35, Math.PI * 1.65);
      ctx.arc(x + 3, y - 2, 6, Math.PI * 1.55, Math.PI * 0.45, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawText(text, x, y, size, color, weight = '500') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${'system-ui, -apple-system, "Segoe UI", sans-serif'}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /** The closing breathing cue: one slow circle that swells and lets go, three breaths long. */
  function drawBreathing(puzzle) {
    const breath = puzzle.breath();
    const radius = 132 + breath.fullness * 68;
    const glow = ctx.createRadialGradient(MOON.x, MOON.y, radius * 0.3, MOON.x, MOON.y, radius * 1.6);
    glow.addColorStop(0, 'rgba(255, 233, 184, 0.22)');
    glow.addColorStop(1, 'rgba(255, 233, 184, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, radius * 1.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.settledGlow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, radius, 0, TAU);
    ctx.stroke();
    drawText(breath.breathingIn ? 'Breathe in…' : 'Breathe out…', FIELD.width / 2, 592, 44, PALETTE.text, '300');
    drawText(`breath ${breath.index + 1} of 3 — slow and easy`, FIELD.width / 2, 640, 20, PALETTE.muted);
  }

  /** Paint one frame. `screen` is turning, breathing or goodnight; `muted` shows the sound state. */
  function draw(puzzle, screen, muted) {
    const seconds = performance.now() / 1000;
    const progress = puzzle.progress();
    const dim = puzzle.dimAmount();
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of stars) {
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(seconds * star.speed + star.phase));
      ctx.save();
      ctx.globalAlpha = twinkle * (1 - dim * 0.7);
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (screen !== SCREEN_GOODNIGHT) drawMoon(progress, seconds);
    if (screen === SCREEN_TURNING) {
      drawSlots(puzzle);
      drawTiles(puzzle);
    } else if (screen === SCREEN_BREATHING) {
      // The ring has done its work: the breathing cue gets a clean sky, just the moon and the circle.
      drawBreathing(puzzle);
    }
    ctx.fillStyle = PALETTE.dimOverlay;
    ctx.globalAlpha = dim;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.globalAlpha = 1;
    if (screen === SCREEN_TURNING) {
      drawText('Lullock', FIELD.width / 2, 52, 46, PALETTE.text, '300');
      drawSettledMoons(puzzle.state.settledCount);
      drawText(
        'Turn the ring slowly — arrow keys or drag — until each dream finds its place.',
        FIELD.width / 2,
        668,
        20,
        PALETTE.muted,
      );
      drawText(muted ? 'sound off · M' : 'sound on · M', FIELD.width - 92, 668, 18, PALETTE.muted);
    } else if (screen === SCREEN_BREATHING) {
      drawText('All dreams have settled.', FIELD.width / 2, 52, 30, PALETTE.text, '300');
      drawText('The night is quiet now. Just breathe.', FIELD.width / 2, 92, 20, PALETTE.muted);
    } else {
      drawText('Goodnight.', FIELD.width / 2, 300, 64, PALETTE.text, '300');
      drawText('The moon will keep your dreams until morning.', FIELD.width / 2, 372, 22, PALETTE.muted);
      drawText('Press any key to dream again', FIELD.width / 2, 440, 20, PALETTE.muted);
    }
  }

  return { draw, drawGlyph };
}
