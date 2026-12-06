// The world: Mara's state, the puzzle's rules, and every line anyone says.
// The puzzle is solved from the story, not by combining everything with everything:
// oil first, then flame — the logbook says so, Tomas says so, and the lamp enforces it.
// Tomas remembers what Mara did: his lines change after the oil, after the light, after the clock.
import { FIELD, HOTSPOTS, ITEMS, WALK } from './config.js';

/** Hotspot hit areas in logical pixels (generous, so a click always lands). */
const AREAS = {
  lamp: { x: 570, y: 185, w: 140, h: 260 },
  clock: { x: 942, y: 96, w: 136, h: 170 },
  chest: { x: 934, y: 528, w: 152, h: 84 },
  tomas: { x: 836, y: 448, w: 86, h: 116 },
  logbook: { x: 78, y: 498, w: 184, h: 66 },
  window: { x: 168, y: 82, w: 264, h: 268 },
  stove: { x: 750, y: 468, w: 100, h: 112 },
};

export function hotspotAt(x, y) {
  for (const id of Object.keys(AREAS)) {
    const a = AREAS[id];
    if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) return id;
  }
  return null;
}

export function hotspotArea(id) {
  return AREAS[id];
}

export function createWorld() {
  const state = {
    mara: { x: 430, targetX: null, facing: 1, walking: false },
    flags: {
      chestOpen: false,
      hasOil: false,
      lampFilled: false,
      lampLit: false,
      clockWound: false,
      logRead: false,
      metTomas: false,
      won: false,
    },
    inventory: ['brass-key', 'matches'],
    selected: null,
    lines: [],
    pendingAction: null,
    moves: 0,
    winAt: 0,
    startedAt: 0,
  };
  return state;
}

export function resetWorld(state) {
  const fresh = createWorld();
  Object.assign(state, fresh);
}

function say(state, speaker, text) {
  state.lines.push({ speaker, text });
}

/** The line on screen now, or null when nobody is talking. */
export function currentLine(state) {
  return state.lines.length > 0 ? state.lines[0] : null;
}

export function advanceDialogue(state) {
  if (state.lines.length > 0) state.lines.shift();
  return state.lines.length > 0;
}

export function introLines(state) {
  say(state, 'Tomas', 'The lamp\u2019s dry, Mara, and the ship\u2019s coming in on the high tide. Oil\u2019s in the old chest \u2014 your brass key fits it. The logbook says the rest.');
}

function useLamp(state) {
  const f = state.flags;
  if (f.lampLit) {
    say(state, 'Mara', 'She burns bright and steady. Out there, the ship turns toward the point.');
    return;
  }
  if (state.selected === 'oil-can') {
    if (f.lampFilled) {
      say(state, 'Mara', 'The lamp is full already. It wants a flame now, not more oil.');
      return;
    }
    f.lampFilled = true;
    state.inventory = state.inventory.filter((id) => id !== 'oil-can');
    state.selected = null;
    say(state, 'Mara', 'You pour the oil in, slow and steady. The lamp drinks it down.');
    return;
  }
  if (state.selected === 'matches') {
    if (!f.lampFilled) {
      say(state, 'Mara', 'A match on a dry wick would only scorch it. Oil first \u2014 the logbook says so.');
      return;
    }
    f.lampLit = true;
    f.won = true;
    state.winAt = state.moves;
    say(state, 'Mara', 'The match catches. The great lamp wakes \u2014 and the beam rolls out over the storm.');
    return;
  }
  say(state, 'Mara', 'The great lamp. Dry as a bone \u2014 it needs oil, then a flame. Never the other way round.');
}

function useClock(state) {
  const f = state.flags;
  if (!f.clockWound) {
    f.clockWound = true;
    say(state, 'Mara', 'You wind the clock. It shudders, ticks, and settles: high tide at 8:55.');
    say(state, 'Tomas', 'Hear her tick? The ship will make it \u2014 if the lamp\u2019s lit.');
    return;
  }
  say(state, 'Mara', 'High tide at 8:55, the hands say. The ship has less than an hour of sea-room.');
}

function useChest(state) {
  const f = state.flags;
  if (!f.chestOpen) {
    if (!state.inventory.includes('brass-key')) {
      say(state, 'Mara', 'Locked tight. I need the brass key for this one.');
      return;
    }
    f.chestOpen = true;
    f.hasOil = true;
    state.inventory.push('oil-can');
    say(state, 'Mara', 'The chest sighs open. Inside, wrapped in sailcloth: the oil can.');
    return;
  }
  say(state, 'Mara', 'Empty now, but for the smell of salt and old rope.');
}

function useTomas(state) {
  const f = state.flags;
  f.metTomas = true;
  if (f.lampLit) {
    say(state, 'Tomas', 'There she burns! You did it, Mara. The tide clock can wait \u2014 the ship sees us now.');
    return;
  }
  if (f.lampFilled) {
    say(state, 'Tomas', 'Oil\u2019s in. Now a match, girl \u2014 the ship\u2019s nearly on the rocks.');
    return;
  }
  if (f.clockWound) {
    say(state, 'Tomas', 'High tide at 8:55, and the lamp still dry. Oil\u2019s in the chest \u2014 your key fits it.');
    return;
  }
  say(state, 'Tomas', 'Oil first, flame second \u2014 never flame on a dry wick. That\u2019s the rule that keeps keepers alive.');
}

function useLogbook(state) {
  const f = state.flags;
  if (!f.logRead) {
    f.logRead = true;
    say(state, 'Mara', 'The logbook, in Tomas\u2019s hand: \u201cOil first, then flame. The clock tells the tide; the lamp tells the ship.\u201d');
    return;
  }
  say(state, 'Mara', 'Same page, same hand: oil first, then flame.');
}

function useWindow(state) {
  if (state.flags.lampLit) {
    say(state, 'Mara', 'Through the glass: the ship turns, slow and sure, toward the light.');
    return;
  }
  say(state, 'Mara', 'Rain hammers the glass. Out in the black, a ship fights the swell toward the rocks.');
}

function useStove(state) {
  say(state, 'Mara', 'The little stove mutters to itself. Tomas\u2019s kettle, Tomas\u2019s warmth \u2014 the only warm thing in the room.');
}

const USE = {
  lamp: useLamp,
  clock: useClock,
  chest: useChest,
  tomas: useTomas,
  logbook: useLogbook,
  window: useWindow,
  stove: useStove,
};

/** Walk to a hotspot, then use it on arrival. */
export function requestUse(state, hotspotId) {
  state.mara.targetX = HOTSPOTS[hotspotId].standX;
  state.pendingAction = hotspotId;
}

/** Walk to a floor point (a plain click on the room). */
export function requestWalk(state, x) {
  state.mara.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
  state.pendingAction = null;
}

export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
}

/** Advance Mara one fixed step; run the pending use when she arrives. */
export function stepWorld(state, dt) {
  const mara = state.mara;
  if (mara.targetX === null) {
    mara.walking = false;
    return;
  }
  const dx = mara.targetX - mara.x;
  if (Math.abs(dx) <= WALK.arrive) {
    mara.x = mara.targetX;
    mara.targetX = null;
    mara.walking = false;
    if (state.pendingAction !== null) {
      const action = state.pendingAction;
      state.pendingAction = null;
      state.moves += 1;
      USE[action](state);
    }
    return;
  }
  mara.facing = dx > 0 ? 1 : -1;
  mara.walking = true;
  mara.x += Math.sign(dx) * WALK.speed * dt;
}

/** Item blurbs for the inventory strip and the hover label. */
export function itemInfo(itemId) {
  return ITEMS[itemId];
}
