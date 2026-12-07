// Fixed playfield and the world layout for "The Keeper's Last Light".
// Every number here is a canvas coordinate on the 1280x720 stage; the art,
// the hit tests and the screenshot staging all read from this one place.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The horizon line where the dusk sky meets the sea.
export const HORIZON_Y = 428;
// Where the rocky shore begins.
export const SHORE_Y = 596;

// The lighthouse stands on its rock at the centre of the scene.
export const LIGHTHOUSE = {
  baseX: 548,
  baseY: 606,
  topX: 574,
  topY: 214,
  baseHalfWidth: 62,
  topHalfWidth: 38,
  // The lantern room crowns the tower.
  lanternX: 574,
  lanternY: 150,
  lanternWidth: 92,
  lanternHeight: 66,
  // The beam leaves from the middle of the lantern glass.
  beamOriginX: 620,
  beamOriginY: 183,
};

// Old keeper Maren stands by the lighthouse door, a little to its right.
export const KEEPER = {
  x: 668,
  feetY: 606,
  height: 158,
  width: 64,
};

// The low sun sits over the sea on the right, so the beam has water to sweep.
export const SUN = { x: 1006, y: 392, radius: 34 };

// Hotspots the player can click. Each one is a rectangle on the stage plus
// the label the game shows when the pointer rests on it.
export const HOTSPOTS = [
  {
    id: 'door',
    label: 'Lighthouse Door',
    x: 556, y: 452, width: 92, height: 154,
  },
  {
    id: 'crate',
    label: 'Supply Crate',
    x: 138, y: 498, width: 148, height: 104,
  },
  {
    id: 'boat',
    label: 'Rowboat',
    x: 948, y: 512, width: 238, height: 92,
  },
  {
    id: 'lantern',
    label: 'Lantern Room',
    x: 566, y: 146, width: 108, height: 72,
  },
  {
    id: 'keeper',
    label: 'Old Maren',
    x: 648, y: 448, width: 96, height: 158,
  },
];

// The two things the inventory strip can ever hold, in slot order.
export const INVENTORY_ITEMS = [
  { id: 'brass-key', name: 'Brass Key', slot: 0 },
  { id: 'oil-can', name: 'Oil Can', slot: 1 },
];

// The bottom chrome: a dialogue bar above a two-slot inventory strip.
export const DIALOGUE_BAR = { x: 24, y: 606, width: 1232, height: 56 };
export const INVENTORY_BAR = { x: 0, y: 664, width: 1280, height: 56 };
export const INVENTORY_SLOTS = [
  { x: 108, y: 666, size: 52 },
  { x: 170, y: 666, size: 52 },
];

// The ending's only control: start the story over. It sits on the open
// shore right of Maren, clear of the door, the boat and the lighthouse.
export const REPLAY_BUTTON = { x: 760, y: 520, width: 200, height: 52 };

// Palette: a dusk coast, painted with gradients, no image files anywhere.
export const PALETTE = {
  skyTop: '#241f4e',
  skyMid: '#6d3a68',
  skyLow: '#c65f3d',
  horizonGlow: '#f2a65a',
  seaDeep: '#1c2a4a',
  seaShallow: '#4a3a5e',
  sunCore: '#ffd9a0',
  rockDark: '#2a2333',
  rockMid: '#463a4d',
  rockLight: '#6b5a68',
  towerWhite: '#e9dfc9',
  towerRed: '#a63c2e',
  towerShade: '#b7a98d',
  woodDark: '#4a3220',
  woodMid: '#6b4a2c',
  woodLight: '#8a6a42',
  brass: '#d9a441',
  brassDark: '#8a6420',
  oilCan: '#3f5a52',
  coat: '#2e4a4a',
  shawl: '#8a3a34',
  skin: '#d9b48f',
  hairGrey: '#c9c2b8',
  dialogueBack: 'rgba(18, 14, 30, 0.86)',
  dialogueGold: '#e8c47a',
  dialogueText: '#f2ead8',
  beam: 'rgba(255, 216, 130, 0.42)',
  beamCore: 'rgba(255, 236, 170, 0.75)',
  // Night, once the lamp is lit and the story ends: the sun is gone and the
  // beam is the only light on the water.
  nightTop: '#070a1e',
  nightMid: '#101736',
  nightLow: '#1d2a52',
  nightSeaDeep: '#0a1226',
  nightSeaShallow: '#16233f',
  moon: '#e8e4d0',
};
