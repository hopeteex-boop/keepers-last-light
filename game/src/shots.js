// The screenshot scenes behind ?shot=cover|door|lamp|ending. Each one sets
// the real game state to one exact moment of the puzzle chain — the same
// flags a player reaches by clicking — then freezes the clock so the frame
// is identical every time it is taken.
//
// The four shots tell one coherent timeline, in order:
//   cover  — key + oil in the pack, door closed, key selected, door lit up.
//   door   — the key JUST used: door open, key marked USED, oil still fresh,
//            Maren caught mid-gesture as the door swings.
//   lamp   — the lamp lit: oil marked USED too, nothing selected, no hint
//            left that asks for the oil again.
//   ending — night has fallen; the beam is the light now, a ship comes home.
import { DIALOGUE } from './dialogue.js';
import { say } from './state.js';

/** The frozen clock time each shot renders at, so gulls and waves sit still. */
const SHOT_TIME = 6.0;

/** Put `state` into the named scene; any other name is the opening. */
export function stageShot(name, state) {
  state.shot = name;
  state.time = SHOT_TIME;
  state.selected = null;
  state.hovered = null;
  state.focused = -1;
  switch (name) {
    case 'door': {
      // The key just turned: hinges oiled, door swung open, key spent.
      // The oil can is still full in the pack — the lamp is next.
      state.hasKey = true;
      state.keyTried = true;
      state.hingesOiled = true;
      state.doorOpen = true;
      state.keyUsed = true;
      state.hasOil = true;
      say(state, DIALOGUE.doorOpened);
      break;
    }
    case 'lamp': {
      // The wick catches: both tools spent, no selection, no use-hint —
      // only the success line and the beam sweeping out to sea.
      state.hasKey = true;
      state.keyTried = true;
      state.hingesOiled = true;
      state.doorOpen = true;
      state.keyUsed = true;
      state.hasOil = true;
      state.oilUsed = true;
      state.lampLit = true;
      state.beamAngle = 0.3;
      say(state, DIALOGUE.lanternLit);
      break;
    }
    case 'ending': {
      // Night: the sun is gone, the beam is the main light, and a small
      // homebound ship rides it in. No hotspots, no hints — banner, the
      // waving keeper, and a way to play again.
      state.hasKey = true;
      state.keyTried = true;
      state.hingesOiled = true;
      state.doorOpen = true;
      state.keyUsed = true;
      state.hasOil = true;
      state.oilUsed = true;
      state.lampLit = true;
      state.ending = true;
      state.beamAngle = 0.5;
      say(state, DIALOGUE.ending);
      break;
    }
    case 'cover':
    default: {
      // Mid-game: both objects in the pack, the door still locked, Maren
      // waiting — the most complete single frame of the game.
      state.hasKey = true;
      state.hasOil = true;
      state.selected = 'brass-key';
      state.hovered = 'door';
      say(state, DIALOGUE.cover);
      break;
    }
  }
  return name;
}
