// The game's memory: what the player has found, what stands open, and what
// Maren is saying. Nothing here draws anything; render.js reads this state
// and art.js paints it. Every puzzle step mutates exactly one flag, so the
// dialogue can always tell where the player is in the chain.
import { DIALOGUE } from './dialogue.js';

/** A fresh game: nothing found, the door locked, the lamp dark. */
export function createGameState() {
  return {
    // Puzzle flags, in chain order: key -> hinges -> door -> oil -> lamp.
    // The key alone cannot turn: the hinges are rusted, so the oil can must
    // free them first. The can keeps enough oil for the lamp afterwards.
    hasKey: false,
    keyTried: false,
    hingesOiled: false,
    doorOpen: false,
    keyUsed: false,
    hasOil: false,
    oilUsed: false,
    lampLit: false,
    // The ending plays once the lamp is lit.
    ending: false,
    // What Maren is saying right now; null hides the dialogue bar.
    dialogue: { speaker: 'MAREN', text: DIALOGUE.intro },
    // The inventory item the player has picked up to use, or null.
    selected: null,
    // Which hotspot the pointer is over, or null; Tab moves `focused` (-1: none).
    hovered: null,
    focused: -1,
    // Which of Maren's idle lines comes next when the player talks to her.
    keeperLine: 0,
    // Seconds since the game started; drives the gulls, the sea and the beam.
    time: 0,
    // The beam's sweep angle in radians, measured down from horizontal.
    beamAngle: 0.34,
    // A staged screenshot (cover, door, lamp, ending) or null for live play.
    shot: null,
  };
}

/** The two inventory objects, in slot order; missing ones are empty slots. */
export function inventoryContents(state) {
  return [
    state.hasKey ? 'brass-key' : null,
    state.hasOil ? 'oil-can' : null,
  ];
}

export function hasItem(state, itemId) {
  return inventoryContents(state).includes(itemId);
}

/** True once an item has done its job; used items stay in the pack, greyed. */
export function isUsed(state, itemId) {
  if (itemId === 'brass-key') return state.keyUsed;
  if (itemId === 'oil-can') return state.oilUsed;
  return false;
}

/** Back to the opening, for the ending's "Play again" button. */
export function resetGame(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

/**
 * Answer a click on a hotspot. The chain is forgiving on purpose: when the
 * player already carries the thing a hotspot needs, clicking the hotspot uses
 * it at once — no silent dead ends, and every click gets a Maren line back.
 * The one hard step is the door: the key alone sticks in the rusted hinges
 * until the oil can has freed them.
 */
export function activateHotspot(state, hotspotId) {
  switch (hotspotId) {
    case 'crate': {
      if (!state.hasKey) {
        state.hasKey = true;
        state.selected = 'brass-key';
        say(state, DIALOGUE.crateFound);
      } else {
        say(state, DIALOGUE.crateAgain);
      }
      break;
    }
    case 'door': {
      if (state.doorOpen) {
        say(state, DIALOGUE.doorAlreadyOpen);
      } else if (!state.hingesOiled) {
        if (state.selected === 'oil-can' && state.hasOil) {
          // Oil on the hinges: the can keeps enough for the lamp afterwards.
          state.hingesOiled = true;
          say(state, DIALOGUE.doorOiled);
        } else if (state.hasKey) {
          state.keyTried = true;
          say(state, DIALOGUE.doorKeyStuck);
        } else {
          say(state, DIALOGUE.doorLocked);
        }
      } else if (state.hasKey) {
        state.doorOpen = true;
        state.keyUsed = true;
        state.selected = null;
        say(state, DIALOGUE.doorOpened);
      } else {
        say(state, DIALOGUE.doorLocked);
      }
      break;
    }
    case 'boat': {
      if (!state.hasOil) {
        state.hasOil = true;
        state.selected = 'oil-can';
        say(state, DIALOGUE.boatFound);
      } else {
        say(state, DIALOGUE.boatAgain);
      }
      break;
    }
    case 'lantern': {
      if (state.lampLit) {
        say(state, DIALOGUE.lanternAlreadyLit);
      } else if (!state.doorOpen) {
        say(state, DIALOGUE.lanternLocked);
      } else if (!state.hasOil) {
        say(state, DIALOGUE.lanternDry);
      } else {
        // The oil is spent, the lamp catches, the selection is gone: the
        // game must never again hint at using the oil after this success.
        state.lampLit = true;
        state.oilUsed = true;
        state.selected = null;
        state.ending = true;
        say(state, DIALOGUE.lanternLit);
      }
      break;
    }
    case 'keeper': {
      const lines = DIALOGUE.keeperChat;
      say(state, lines[state.keeperLine % lines.length]);
      state.keeperLine += 1;
      break;
    }
    default:
      break;
  }
}

/** Pick an inventory item up to use it, or put it back down. */
export function toggleSelected(state, itemId) {
  if (!hasItem(state, itemId)) return;
  if (isUsed(state, itemId)) {
    say(state, DIALOGUE.alreadyUsed);
    return;
  }
  if (state.selected === itemId) {
    state.selected = null;
    say(state, DIALOGUE.putAway);
  } else {
    state.selected = itemId;
    say(state, itemId === 'brass-key' ? DIALOGUE.selectKey : DIALOGUE.selectOil);
  }
}

/** Maren speaks; the dialogue bar shows the line until the next one. */
export function say(state, text) {
  state.dialogue = { speaker: 'MAREN', text };
}

/** Esc closes the dialogue bar; the next click brings a line back. */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** Advance the living parts of the scene by `dt` seconds. */
export function tick(state, dt) {
  state.time += dt;
  if (state.lampLit) {
    // The beam sweeps the sea slowly, back and forth, once lit. Positive
    // angles point down across the water; the beam never climbs into the sky.
    state.beamAngle = 0.34 + 0.2 * Math.sin(state.time * 0.22);
  }
}
