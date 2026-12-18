import assets from './adult-media.json';
import {STEPS} from './motion.mjs';
import {FRAME_WIDTH, FRAME_HEIGHT} from './gaze-frames.mjs';

// The lid animation was rendered at the same gaze angles as samples 97–101
// and 0–10. It crosses center during the slow drift and never hides the return.
export function blinkFrame(frame) {
  const shifted = frame + 5;
  const cycle = Math.floor(shifted / STEPS);
  const sample = shifted % STEPS;
  // Vary the interval (two, three, four cycles), starting with eyes open.
  return cycle > 0 && [2, 5, 0].includes(cycle % 9) && sample < 16 ? sample : -1;
}

export function loadBlink(mode) {
  const sheet = new Image();
  sheet.src = assets['blink-' + mode + '.webp'];
  // Leave ordinary gaze available even if the optional eyelid frames fail.
  return sheet.decode().then(() => sheet, () => null);
}

export function drawBlink(ctx, sheet, sample) {
  ctx.drawImage(sheet, sample % 2 * FRAME_WIDTH, Math.floor(sample / 2) * FRAME_HEIGHT,
    FRAME_WIDTH, FRAME_HEIGHT, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
}
