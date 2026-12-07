// The renderer: one job — paint the state onto the canvas each frame.
// It owns no game logic; state.js decides what happened, art.js paints it.
import { drawScene } from './art.js';

/** Paint the whole current frame. */
export function renderFrame(ctx, state) {
  ctx.save();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawScene(ctx, state);
  ctx.restore();
}
