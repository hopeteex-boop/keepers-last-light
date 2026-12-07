// Everything Maren says. She remembers what the player has done: each line
// is written for one exact step of the puzzle, so a line never contradicts
// the state the player is in, and a wrong move still gets a sensible answer
// instead of silence.
export const DIALOGUE = {
  intro:
    'Evening, traveller. The lamp has been dark three nights now — and the ships still come in.',

  cover:
    'The key is in your hand and the oil is in your pack — the door is all that stands between us and the lamp.',

  crateFound:
    'Ah — the brass key, right where I left it. The lighthouse door has been stuck since the storm.',
  crateAgain:
    'Nothing left in the crate but straw and old rope. The key is already in your hand.',

  doorLocked:
    'Locked fast. The key is in the supply crate, if the damp has not got it.',
  doorKeyStuck:
    'The key turns — and sticks. The hinges are rusted solid. Maren shakes her head: “Oil the hinges first, then the key will turn.”',
  doorOiled:
    'You work the oil into the hinges. They sigh and loosen — the old door is ready to move at last.',
  doorOpened:
    'There — the old door swings open. Smell that? Salt, oil, and thirty years of nights.',
  doorAlreadyOpen:
    'The door stands open. The stairs are waiting, and so is the lamp.',

  boatFound:
    'An oil can, still half full — enough for the rusted hinges and the lamp both.',
  boatAgain:
    'The boat can wait. She has held through worse storms than this one.',

  lanternLocked:
    'The lantern room is up those stairs — but the door below is locked fast.',
  lanternDry:
    'The lamp is dry as a bone. There is oil in the rowboat, if the gulls have not claimed it.',
  lanternLit:
    'Steady… there she catches! Look at her — the light is back on the water.',
  lanternAlreadyLit:
    'She burns bright now. One last light, for the ships coming home.',

  selectKey: 'The brass key — heavy, and still true.',
  selectOil: 'Lamp oil. Mind the spout.',
  alreadyUsed: 'That one has done its work already. It stays in the pack as a keepsake.',
  putAway: 'Best keep it close. A keeper never sets her tools down far.',

  // Maren talking about herself, in turn, when the player clicks on her.
  keeperChat: [
    'Sixty years I have kept this light. The sea never once said thank you — and never once needed to.',
    'The gulls know the way home before I do. Watch them: they always come back to the rock.',
    'My knees say this is the last winter. The light says otherwise.',
    'Every ship out there has someone waiting for it. That is why the lamp matters.',
  ],

  ending:
    'One last light, for the ships coming home. Thank you, traveller.',
};
