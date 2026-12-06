// Boot and the one loop: input is read every frame, Mara advances in fixed 1/60 s steps, and
// the renderer paints what is there. The game moves between four screens: title, play, paused
// and won. Clicking a hotspot walks Mara to it and uses it on arrival; clicking an inventory
// item selects it, and clicking a hotspot with it selected uses it there.
//
// ?seed=N fixes the room's painted texture. ?shot=start|play|puzzle|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice at a fixed clock and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, DEFAULT_SEED, STEP } from './config.js';
import { createRandom } from './random.js';
import { advanceDialogue, createWorld, currentLine, hotspotAt, introLines, requestUse, requestWalk, resetWorld, selectItem, stepWorld } from './world.js';
import { ACTION_ADVANCE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** The fixed clock a staged screenshot paints at, so every capture matches. */
const SHOT_T = 8;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : DEFAULT_SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createWorld(createRandom(seed));
const renderer = createRenderer(canvas, seed);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const staged = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, staged.screen, SHOT_T, {
      hoverId: staged.hoverId,
      hoverSlot: null,
      hoverItem: null,
      pointer: { x: -1, y: -1 },
      ribbon: staged.ribbon,
    });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    toLogical: (cx, cy) => renderer.toLogical(cx, cy),
    onMove: (x, y) => {
      ui.pointer = { x, y };
      ui.hoverId = x < 0 ? null : hotspotAt(x, y);
      const slot = x < 0 ? null : renderer.inventoryHit(x, y);
      ui.hoverSlot = slot;
      ui.hoverItem = slot === null ? null : state.inventory[slot] ?? null;
    },
    onClick: (x, y) => {
      audio.unlock();
      handleClick(x, y);
    },
  });
  const ui = { hoverId: null, hoverSlot: null, hoverItem: null, pointer: { x: -1, y: -1 }, ribbon: false };
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let t = 0;
  let wonShownAt = 0;
  let litSince = 0;
  let prevFlags = { ...state.flags };

  // Screen readers (and anyone watching the page's text) hear the screen changes and each line.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetWorld(state);
    introLines(state);
    prevFlags = { ...state.flags };
    litSince = 0;
    screen = SCREEN_PLAY;
    accumulator = 0;
    announce('Playing. Mara stands in the lamp room. The lamp is dry; the ship is coming in.');
  }

  function winGame() {
    screen = SCREEN_WON;
    state.lines = [];
    if (best === 0 || state.moves < best) {
      best = state.moves;
      saveBest(best);
    }
    state.bestMoves = best;
    wonShownAt = t;
    announce(`The light is lit. The ship turns toward the point. Lit in ${state.moves} moves.`);
  }

  function handleClick(x, y) {
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_WON) {
      if (t - wonShownAt > 0.8) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    // A line is showing: a click on the dialogue box reads on; elsewhere it still walks.
    if (currentLine(state) && renderer.dialogueHit(x, y)) {
      advanceDialogue(state);
      return;
    }
    const slot = renderer.inventoryHit(x, y);
    if (slot !== null && state.inventory[slot] !== undefined) {
      selectItem(state, state.inventory[slot]);
      audio.click();
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot !== null) {
      requestUse(state, hotspot);
      audio.click();
      return;
    }
    requestWalk(state, x);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_ADVANCE) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_WON) {
        if (t - wonShownAt > 0.8) startGame();
      } else if (screen === SCREEN_PLAY) {
        if (currentLine(state)) advanceDialogue(state);
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
  }

  function playSounds() {
    const f = state.flags;
    if (f.hasOil && !prevFlags.hasOil) audio.pickup();
    if (f.lampFilled && !prevFlags.lampFilled) audio.pour();
    if (f.lampLit && !prevFlags.lampLit) audio.light();
    if (f.clockWound && !prevFlags.clockWound) audio.click();
    prevFlags = { ...f };
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    t += dt;
    handleActions();
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        stepWorld(state, STEP);
        accumulator -= STEP;
      }
      playSounds();
      if (state.flags.lampLit && screen === SCREEN_PLAY) {
        // Let the beam roll for a beat before the win screen.
        if (litSince === 0) litSince = t;
        else if (t - litSince > 1.2) winGame();
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen, t, ui);
  }

  // Leaving the tab pauses a running game rather than letting the storm wait unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Mara and the Tide Clock. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
