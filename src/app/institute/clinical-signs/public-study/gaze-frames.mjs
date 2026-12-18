import assets from './adult-media.json';
import {STEPS} from './motion.mjs';

// The first sample is straight ahead, partway through the slow phase.
// Six two-column sheets hold 17 native Blender renders each, with no repeated endpoint.
const PER_SHEET = 17;
export const FRAME_WIDTH = 704, FRAME_HEIGHT = 160;

export function gazeSheets() {
  return Array.from({length: STEPS / PER_SHEET}, (_, i) => {
    const sheet = new Image();
    sheet.src = assets['gaze-' + i + '.webp'];
    return sheet;
  });
}

// The directory uses both eyes together. The study can also select each half separately.
export function drawGaze(ctx, sheets, index, x = 0, width = FRAME_WIDTH) {
  const tile = index % PER_SHEET;
  ctx.drawImage(sheets[Math.floor(index / PER_SHEET)],
    tile % 2 * FRAME_WIDTH + x, Math.floor(tile / 2) * FRAME_HEIGHT, width, FRAME_HEIGHT,
    x, 0, width, FRAME_HEIGHT);
}
