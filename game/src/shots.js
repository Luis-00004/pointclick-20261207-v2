// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one sets the real world to a
// state a player can truly reach — the same flags, inventory and lines live play produces —
// and returns the screen to draw over it. The same seed always gives the same frame, because
// the painter, the waves and the rain all run from that seed and a fixed clock.
import { SCREEN_PLAY, SCREEN_WON } from './render.js';
import { introLines } from './world.js';

/**
 * Set `state` to the named scene and return the screen to draw, the hover to stage and whether
 * to show the title ribbon. Any other name is the start scene.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    state.flags.chestOpen = true;
    state.flags.hasOil = true;
    state.inventory = ['brass-key', 'matches', 'oil-can'];
    state.mara.x = 1060;
    state.mara.facing = 1;
    state.lines = [{ speaker: 'Mara', text: 'The chest sighs open. Inside, wrapped in sailcloth: the oil can.' }];
    return { screen: SCREEN_PLAY, hoverId: 'chest', ribbon: true };
  }
  if (name === 'puzzle') {
    state.flags.chestOpen = true;
    state.flags.hasOil = true;
    state.flags.lampFilled = true;
    state.inventory = ['brass-key', 'matches'];
    state.selected = 'matches';
    state.mara.x = 640;
    state.mara.facing = 1;
    state.moves = 4;
    state.lines = [{ speaker: 'Tomas', text: 'Oil\u2019s in. Now a match, girl \u2014 the ship\u2019s nearly on the rocks.' }];
    return { screen: SCREEN_PLAY, hoverId: 'lamp', ribbon: true };
  }
  if (name === 'end') {
    state.flags.chestOpen = true;
    state.flags.hasOil = true;
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.flags.won = true;
    state.flags.clockWound = true;
    state.inventory = ['brass-key', 'matches'];
    state.mara.x = 600;
    state.mara.facing = 1;
    state.moves = 9;
    state.bestMoves = 9;
    state.lines = [{ speaker: 'Mara', text: 'The match catches. The great lamp wakes \u2014 and the beam rolls out over the storm.' }];
    return { screen: SCREEN_WON, hoverId: null, ribbon: false };
  }
  introLines(state);
  state.mara.x = 430;
  state.mara.facing = 1;
  return { screen: SCREEN_PLAY, hoverId: 'lamp', ribbon: true };
}
