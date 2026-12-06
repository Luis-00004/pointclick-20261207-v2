// Mara & the Tide Clock — every tuning number, colour and layout point in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, floorY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Default seed: the same seed always paints the same room (screenshot scenes use ?seed=). */
export const DEFAULT_SEED = 20261207;

/** Mara's walk speed in logical pixels per second, and how close counts as arrived. */
export const WALK = { speed: 260, arrive: 6 };

/** The great lamp's pedestal: the scene's focal point, dead centre. */
export const LAMP = { x: 640, y: 330, standX: 640 };

export const PALETTE = {
  wall: '#232c3d',
  wallLow: '#1a2231',
  floor: '#4a3423',
  floorDark: '#3a2818',
  floorLine: '#2e1e12',
  rug: '#7a2e2e',
  rugTrim: '#c9a227',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  glass: '#9fc4d8',
  sea: '#16324a',
  seaDark: '#0e2233',
  sky: '#2c3e57',
  storm: '#1c2a3d',
  lampGlow: '#ffb347',
  lampCore: '#ffd98a',
  flame: '#ff9d2e',
  text: '#f2ead8',
  muted: '#b8ab8f',
  panel: '#241d16',
  panelEdge: '#6b5a3e',
  maraCoat: '#2e7d6b',
  maraHair: '#8a4b2a',
  maraSkin: '#e8b98d',
  tomasCoat: '#5d4a35',
  tomasBeard: '#cfc8bd',
  danger: '#e5534b',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Item ids, in the order they appear in the inventory strip. */
export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Heavy, warm from your pocket. It fits the old chest.' },
  matches: { name: 'Matches', blurb: 'A box of matches, nearly full. One flame is all the lamp needs.' },
  'oil-can': { name: 'Oil Can', blurb: 'Lamp oil, smelling faintly of the sea. For the great lamp.' },
};

/** Hotspot ids and where Mara stands to use them. */
export const HOTSPOTS = {
  lamp: { name: 'The Great Lamp', standX: 640 },
  clock: { name: 'Tide Clock', standX: 985 },
  chest: { name: 'Old Chest', standX: 1060 },
  tomas: { name: 'Old Tomas', standX: 880 },
  logbook: { name: "Keeper's Logbook", standX: 210 },
  window: { name: 'Storm Window', standX: 330 },
  stove: { name: 'Little Stove', standX: 800 },
};

/** Where the best (fewest-moves) win is kept between visits (this browser only). */
export const BEST_KEY = 'mara-tide-clock.best-moves';
