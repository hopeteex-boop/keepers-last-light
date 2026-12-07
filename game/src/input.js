// Pointer and keyboard input: hover glows and labels, clicks answer at once,
// Esc closes the dialogue bar, Tab cycles the hotspots and Enter uses one.
// Coordinates are translated from the page into the 1280x720 stage, so the
// canvas can be scaled by CSS without the hit tests drifting.
import { CANVAS_WIDTH, CANVAS_HEIGHT, HOTSPOTS, INVENTORY_SLOTS, REPLAY_BUTTON } from './config.js';
import { activateHotspot, closeDialogue, inventoryContents, resetGame, toggleSelected } from './state.js';

/** The hotspot whose rectangle holds (x, y) on the stage, or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x < spot.x + spot.width && y >= spot.y && y < spot.y + spot.height) {
      return spot;
    }
  }
  return null;
}

/** The inventory slot whose square holds (x, y), or -1. */
function slotAt(x, y) {
  for (let i = 0; i < INVENTORY_SLOTS.length; i += 1) {
    const slot = INVENTORY_SLOTS[i];
    if (x >= slot.x && x < slot.x + slot.size && y >= slot.y && y < slot.y + slot.size) {
      return i;
    }
  }
  return -1;
}

function stagePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

/** Wire the canvas and the keyboard up to a live game state. */
export function bindInput(canvas, state) {
  canvas.addEventListener('pointermove', (event) => {
    const point = stagePoint(canvas, event.clientX, event.clientY);
    const spot = hotspotAt(point.x, point.y);
    state.hovered = spot ? spot.id : null;
    canvas.style.cursor = spot || slotAt(point.x, point.y) !== -1 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.hovered = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = stagePoint(canvas, event.clientX, event.clientY);
    // In the ending the only control is "Play again": the hotspots and the
    // inventory are gone, so the button has to be checked first.
    if (state.ending) {
      const b = REPLAY_BUTTON;
      if (point.x >= b.x && point.x < b.x + b.width && point.y >= b.y && point.y < b.y + b.height) {
        resetGame(state);
      }
      return;
    }
    const slot = slotAt(point.x, point.y);
    if (slot !== -1) {
      const itemId = inventoryContents(state)[slot];
      if (itemId) toggleSelected(state, itemId);
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot) activateHotspot(state, spot.id);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDialogue(state);
      state.focused = -1;
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      state.focused = (state.focused + 1) % HOTSPOTS.length;
      state.hovered = null;
      return;
    }
    if (event.key === 'Enter' && state.focused >= 0) {
      activateHotspot(state, HOTSPOTS[state.focused].id);
    }
  });
}
