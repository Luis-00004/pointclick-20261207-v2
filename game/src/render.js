// The renderer: scales the fixed 1280x720 playfield to the window, paints the room through
// the painter, then draws the point-and-click chrome over it — hotspot markers and hover labels,
// the dialogue box, the inventory strip, and the title and win screens. The UI bar sits in the
// bottom 68 pixels, clear of Mara's feet, so the scene and the chrome never fight.
import { FIELD, FONT, UI_FONT, PALETTE, HOTSPOTS } from './config.js';
import { createPainter } from './art.js';
import { currentLine, hotspotArea, itemInfo } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WON = 'won';

const BAR_Y = 652;
const BAR_H = 60;
const DIALOG = { x: 16, y: BAR_Y, w: 736, h: BAR_H };
const INVENTORY = { x: 768, y: BAR_Y, w: 496, h: BAR_H };
const SLOT_W = 112;
const SLOT_GAP = 12;

/** Where each hotspot's gold marker star sits, in logical pixels. */
const MARKERS = {
  lamp: { x: 640, y: 164 },
  clock: { x: 1010, y: 92 },
  chest: { x: 1010, y: 516 },
  tomas: { x: 878, y: 436 },
  logbook: { x: 190, y: 486 },
  window: { x: 300, y: 96 },
  stove: { x: 800, y: 456 },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawKeyIcon(ctx, x, y, s) {
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, s * 0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.3, y); ctx.lineTo(x + s * 0.9, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.62, y); ctx.lineTo(x + s * 0.62, y + s * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.86, y); ctx.lineTo(x + s * 0.86, y + s * 0.3); ctx.stroke();
}

function drawMatchesIcon(ctx, x, y, s) {
  ctx.fillStyle = '#a33327';
  roundRect(ctx, x - s * 0.5, y - s * 0.34, s, s * 0.68, 3);
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(x - s * 0.5, y - s * 0.34, s, s * 0.16);
  ctx.strokeStyle = '#e8b98d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - s * 0.2, y + s * 0.1); ctx.lineTo(x + s * 0.1, y - s * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.05, y + s * 0.2); ctx.lineTo(x + s * 0.3, y - s * 0.05); ctx.stroke();
}

function drawOilIcon(ctx, x, y, s) {
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, x - s * 0.42, y - s * 0.2, s * 0.84, s * 0.55, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.3, y - s * 0.1);
  ctx.lineTo(x + s * 0.85, y - s * 0.55);
  ctx.lineTo(x + s * 0.85, y - s * 0.3);
  ctx.lineTo(x + s * 0.45, y + s * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - s * 0.15, y - s * 0.42, s * 0.3, s * 0.24);
}

const ICONS = { 'brass-key': drawKeyIcon, matches: drawMatchesIcon, 'oil-can': drawOilIcon };

export function createRenderer(canvas, seed) {
  const painter = createPainter(seed);
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    scale = Math.min(w / FIELD.width, h / FIELD.height) * dpr;
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = (clientX - rect.left) * dpr;
    const py = (clientY - rect.top) * dpr;
    return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
  }

  function drawMarkers(ctx2, t, hoverId) {
    let i = 0;
    for (const id of Object.keys(MARKERS)) {
      const m = MARKERS[id];
      const pulse = 0.55 + 0.3 * Math.sin(t * 2 + i * 1.3);
      const r = hoverId === id ? 10 : 7;
      ctx2.fillStyle = `rgba(201,162,39,${pulse})`;
      ctx2.save();
      ctx2.translate(m.x, m.y);
      ctx2.rotate(Math.PI / 4);
      ctx2.fillRect(-r / 2, -r / 2, r, r);
      ctx2.restore();
      ctx2.strokeStyle = `rgba(242,234,216,${pulse * 0.8})`;
      ctx2.lineWidth = 1.5;
      ctx2.beginPath(); ctx2.arc(m.x, m.y, r + 4, 0, Math.PI * 2); ctx2.stroke();
      i += 1;
    }
  }

  function drawHoverRing(ctx2, hoverId) {
    if (!hoverId) return;
    const a = hotspotArea(hoverId);
    ctx2.strokeStyle = 'rgba(255,217,138,0.85)';
    ctx2.lineWidth = 2.5;
    ctx2.setLineDash([8, 6]);
    roundRect(ctx2, a.x - 6, a.y - 6, a.w + 12, a.h + 12, 12);
    ctx2.stroke();
    ctx2.setLineDash([]);
  }

  function drawHoverLabel(ctx2, pointer, hoverId, hoverItem) {
    if (pointer.x < 0) return;
    let text = null;
    if (hoverId) {
      const verb = hoverId === 'tomas' ? 'Talk to' : hoverId === 'logbook' ? 'Read' : 'Use';
      text = `${verb} — ${HOTSPOTS[hoverId].name}`;
    } else if (hoverItem) {
      text = `${itemInfo(hoverItem).name} — ${itemInfo(hoverItem).blurb}`;
    }
    if (!text) return;
    ctx2.font = `13px ${UI_FONT}`;
    const w = ctx2.measureText(text).width + 20;
    let x = Math.min(Math.max(8, pointer.x + 16), FIELD.width - w - 8);
    let y = Math.min(Math.max(8, pointer.y - 34), FIELD.height - 30);
    ctx2.fillStyle = 'rgba(20,16,12,0.92)';
    roundRect(ctx2, x, y, w, 24, 6);
    ctx2.fill();
    ctx2.fillStyle = '#f2ead8';
    ctx2.textAlign = 'left';
    ctx2.textBaseline = 'middle';
    ctx2.fillText(text, x + 10, y + 13);
  }

  function drawDialogue(ctx2, state) {
    const line = currentLine(state);
    ctx2.fillStyle = 'rgba(24,18,12,0.88)';
    roundRect(ctx2, DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 8);
    ctx2.fill();
    ctx2.strokeStyle = PALETTE.panelEdge;
    ctx2.lineWidth = 1.5;
    roundRect(ctx2, DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 8);
    ctx2.stroke();
    if (!line) {
      ctx2.fillStyle = PALETTE.muted;
      ctx2.font = `italic 14px ${FONT}`;
      ctx2.textAlign = 'left';
      ctx2.textBaseline = 'middle';
      ctx2.fillText('Click something in the room \u2014 the lamp, the clock, the chest, old Tomas\u2026', DIALOG.x + 14, DIALOG.y + DIALOG.h / 2);
      return;
    }
    ctx2.fillStyle = PALETTE.lampCore;
    ctx2.font = `bold 12px ${UI_FONT}`;
    ctx2.textAlign = 'left';
    ctx2.textBaseline = 'alphabetic';
    ctx2.fillText(line.speaker.toUpperCase(), DIALOG.x + 14, DIALOG.y + 17);
    ctx2.fillStyle = PALETTE.text;
    ctx2.font = `15px ${FONT}`;
    const lines = wrapText(ctx2, line.text, DIALOG.w - 28);
    lines.slice(0, 2).forEach((ln, i) => {
      ctx2.fillText(ln, DIALOG.x + 14, DIALOG.y + 38 + i * 17);
    });
    ctx2.fillStyle = PALETTE.muted;
    ctx2.font = `11px ${UI_FONT}`;
    ctx2.textAlign = 'right';
    ctx2.fillText('click / space \u25B8', DIALOG.x + DIALOG.w - 10, DIALOG.y + 17);
  }

  function drawInventory(ctx2, state, hoverSlot) {
    ctx2.fillStyle = 'rgba(24,18,12,0.88)';
    roundRect(ctx2, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 8);
    ctx2.fill();
    ctx2.strokeStyle = PALETTE.panelEdge;
    ctx2.lineWidth = 1.5;
    roundRect(ctx2, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 8);
    ctx2.stroke();
    ctx2.fillStyle = PALETTE.muted;
    ctx2.font = `bold 10px ${UI_FONT}`;
    ctx2.textAlign = 'left';
    ctx2.textBaseline = 'alphabetic';
    ctx2.fillText('POCKET', INVENTORY.x + 10, INVENTORY.y + 14);
    state.inventory.forEach((itemId, index) => {
      const sx = INVENTORY.x + 8 + index * (SLOT_W + SLOT_GAP);
      const sy = INVENTORY.y + 6;
      const selected = state.selected === itemId;
      const hovered = hoverSlot === index;
      ctx2.fillStyle = selected ? 'rgba(201,162,39,0.35)' : hovered ? 'rgba(242,234,216,0.12)' : 'rgba(0,0,0,0.35)';
      roundRect(ctx2, sx, sy, SLOT_W, BAR_H - 12, 6);
      ctx2.fill();
      ctx2.strokeStyle = selected ? PALETTE.brass : 'rgba(107,90,62,0.8)';
      ctx2.lineWidth = selected ? 2.5 : 1.5;
      roundRect(ctx2, sx, sy, SLOT_W, BAR_H - 12, 6);
      ctx2.stroke();
      const draw = ICONS[itemId];
      if (draw) draw(ctx2, sx + 20, sy + 24, 24);
      ctx2.fillStyle = selected ? PALETTE.lampCore : PALETTE.text;
      ctx2.font = `12px ${UI_FONT}`;
      ctx2.textAlign = 'left';
      ctx2.fillText(itemInfo(itemId).name, sx + 44, sy + 28);
      if (selected) {
        ctx2.fillStyle = PALETTE.muted;
        ctx2.font = `10px ${UI_FONT}`;
        ctx2.fillText('selected \u2014 click a hotspot', sx + 46, sy + 42);
      }
    });
    if (state.inventory.length === 0) {
      ctx2.fillStyle = PALETTE.muted;
      ctx2.font = `12px ${UI_FONT}`;
      ctx2.fillText('empty', INVENTORY.x + 90, INVENTORY.y + 34);
    }
  }

  function drawTitle(ctx2, t) {
    ctx2.fillStyle = 'rgba(10,12,20,0.55)';
    ctx2.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx2.textAlign = 'center';
    ctx2.fillStyle = PALETTE.lampCore;
    ctx2.font = `bold 54px ${FONT}`;
    ctx2.fillText('MARA & THE TIDE CLOCK', FIELD.width / 2, 250);
    ctx2.fillStyle = PALETTE.text;
    ctx2.font = `italic 20px ${FONT}`;
    ctx2.fillText('A point-and-click tale in one lamp room', FIELD.width / 2, 292);
    ctx2.fillStyle = PALETTE.muted;
    ctx2.font = `15px ${UI_FONT}`;
    ctx2.fillText('The ship comes in on the high tide. The lamp is dry. You are the keeper tonight.', FIELD.width / 2, 330);
    const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
    ctx2.fillStyle = `rgba(242,234,216,${blink})`;
    ctx2.font = `bold 17px ${UI_FONT}`;
    ctx2.fillText('Click anywhere to begin', FIELD.width / 2, 400);
    ctx2.fillStyle = PALETTE.muted;
    ctx2.font = `13px ${UI_FONT}`;
    ctx2.fillText('Click a hotspot to walk to it and use it \u00B7 click an item, then a hotspot, to use it there \u00B7 Space advances dialogue', FIELD.width / 2, 452);
  }

  function drawWin(ctx2, state, t) {
    ctx2.fillStyle = 'rgba(10,12,20,0.45)';
    ctx2.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx2.textAlign = 'center';
    ctx2.fillStyle = PALETTE.lampCore;
    ctx2.font = `bold 52px ${FONT}`;
    ctx2.fillText('THE LIGHT IS LIT', FIELD.width / 2, 250);
    ctx2.fillStyle = PALETTE.text;
    ctx2.font = `italic 20px ${FONT}`;
    ctx2.fillText('The beam rolls out over the storm \u2014 and the ship turns toward the point.', FIELD.width / 2, 292);
    ctx2.fillStyle = PALETTE.muted;
    ctx2.font = `15px ${UI_FONT}`;
    const best = state.bestMoves ? ` \u00B7 fewest moves: ${state.bestMoves}` : '';
    ctx2.fillText(`Lit in ${state.moves} moves${best}`, FIELD.width / 2, 330);
    const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
    ctx2.fillStyle = `rgba(242,234,216,${blink})`;
    ctx2.font = `bold 17px ${UI_FONT}`;
    ctx2.fillText('Click to play again', FIELD.width / 2, 400);
  }

  function drawRibbon(ctx2) {
    ctx2.textAlign = 'center';
    ctx2.fillStyle = 'rgba(20,16,12,0.85)';
    roundRect(ctx2, FIELD.width / 2 - 190, 10, 380, 30, 15);
    ctx2.fill();
    ctx2.fillStyle = PALETTE.lampCore;
    ctx2.font = `bold 15px ${FONT}`;
    ctx2.textBaseline = 'middle';
    ctx2.fillText('MARA & THE TIDE CLOCK', FIELD.width / 2, 26);
    ctx2.textBaseline = 'alphabetic';
  }

  return {
    toLogical,
    /** Slot index under logical (x, y), or null. */
    inventoryHit(x, y) {
      if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.h) return null;
      for (let i = 0; i < 4; i += 1) {
        const sx = INVENTORY.x + 8 + i * (SLOT_W + SLOT_GAP);
        if (x >= sx && x <= sx + SLOT_W) return i;
      }
      return null;
    },
    dialogueHit(x, y) {
      return x >= DIALOG.x && x <= DIALOG.x + DIALOG.w && y >= DIALOG.y && y <= DIALOG.y + DIALOG.h;
    },
    draw(state, screen, t, ui) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0b0e14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      painter.drawScene(ctx, state, t);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_WON) {
        drawMarkers(ctx, t, ui.hoverId);
        drawHoverRing(ctx, ui.hoverId);
        drawDialogue(ctx, state);
        drawInventory(ctx, state, ui.hoverSlot);
        drawHoverLabel(ctx, ui.pointer, ui.hoverId, ui.hoverItem);
      }
      if (screen === SCREEN_TITLE) drawTitle(ctx, t);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10,12,20,0.5)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        ctx.fillStyle = PALETTE.text;
        ctx.font = `bold 40px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', FIELD.width / 2, 340);
        ctx.font = `15px ${UI_FONT}`;
        ctx.fillStyle = PALETTE.muted;
        ctx.fillText('Press P or click to carry on', FIELD.width / 2, 378);
      }
      if (screen === SCREEN_WON) drawWin(ctx, state, t);
      if (ui.ribbon) drawRibbon(ctx);
      // Cursor: a pointer over anything usable, an arrow elsewhere.
      const usable = ui.hoverId !== null || ui.hoverItem !== null || (screen !== SCREEN_PLAY && screen !== SCREEN_PAUSED);
      canvas.style.cursor = usable ? 'pointer' : 'default';
    },
  };
}
