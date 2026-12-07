// Boot and the one loop: a staged screenshot paints its frozen frame and
// sets window.__shotReady, live play reads the pointer every frame and the
// world advances in real time. ?shot=cover|door|lamp|ending stages a scene;
// any other load starts a fresh game at the opening line.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGameState, tick } from './state.js';
import { bindInput } from './input.js';
import { renderFrame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const state = createGameState();
bindInput(canvas, state);
// A handle for automated playtests; the game itself never reads it.
window.__game = state;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  // Two painted frames, so every gradient and glow has settled, then ready.
  renderFrame(ctx, state);
  renderFrame(ctx, state);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    tick(state, dt);
    renderFrame(ctx, state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
