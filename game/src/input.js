// Keyboard and pointer input. Clicks are reported in logical playfield pixels (the caller
// converts from the canvas), so the game never depends on the window's size. Hover is reported
// on every move; one-shot presses (advance dialogue, pause) are queued as flags and taken once,
// so a press between two frames is never lost and never counted twice.

export const ACTION_ADVANCE = 1;
export const ACTION_PAUSE = 2;

const ADVANCE = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas, hooks) {
  let actions = 0;
  let pointer = { x: 0, y: 0, inside: false };

  window.addEventListener('keydown', (event) => {
    if (ADVANCE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_ADVANCE;
      event.preventDefault();
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = hooks.toLogical(event.clientX, event.clientY);
    pointer = { x: p.x, y: p.y, inside: true };
    hooks.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    hooks.onMove(-1, -1);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = hooks.toLogical(event.clientX, event.clientY);
    hooks.onClick(p.x, p.y, event.button);
    event.preventDefault();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    pointer() {
      return pointer;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
