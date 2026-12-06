// The painter: every pixel of the lamp room is drawn here in code — no image files, no
// network, so the room is identical on every machine and every run from the same seed.
// The room is one scene with a clear focal point: the great lamp on its pedestal, dead centre,
// with the storm window, the tide clock, the chest, the logbook, the stove and Old Tomas around it.
import { FIELD, PALETTE, LAMP } from './config.js';
import { createRandom } from './random.js';

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** Precompute the painted texture once per seed: speckles, plank seams, cloud blobs, rain. */
export function createPainter(seed) {
  const rng = createRandom(seed);
  const speckles = [];
  for (let i = 0; i < 260; i += 1) {
    speckles.push({ x: rng() * FIELD.width, y: rng() * FIELD.height, r: 0.6 + rng() * 1.8, a: 0.03 + rng() * 0.06 });
  }
  const clouds = [];
  for (let i = 0; i < 7; i += 1) {
    clouds.push({ x: 120 + rng() * 480, y: 90 + rng() * 90, rx: 40 + rng() * 60, ry: 14 + rng() * 12, a: 0.25 + rng() * 0.2 });
  }
  const rain = [];
  for (let i = 0; i < 46; i += 1) {
    rain.push({ x: 120 + rng() * 420, y: 90 + rng() * 240, len: 10 + rng() * 14, speed: 140 + rng() * 120 });
  }
  const floorSpecks = [];
  for (let i = 0; i < 90; i += 1) {
    floorSpecks.push({ x: rng() * FIELD.width, y: FIELD.floorY + rng() * 110, r: 0.5 + rng() * 1.4, a: 0.04 + rng() * 0.05 });
  }

  function drawRoom(ctx, world, t) {
    // Wall: deep dusk blue, darker toward the floor; stone courses faintly showing.
    ctx.fillStyle = lin(ctx, 0, 0, 0, FIELD.floorY, [[0, PALETTE.wall], [1, PALETTE.wallLow]]);
    ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let y = 60; y < FIELD.floorY; y += 74) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
    // Wainscot rail.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, FIELD.floorY - 26, FIELD.width, 10);
    // Floor: warm planks with seams and wear.
    ctx.fillStyle = lin(ctx, 0, FIELD.floorY, 0, FIELD.height, [[0, PALETTE.floor], [1, PALETTE.floorDark]]);
    ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    for (let x = 0; x < FIELD.width; x += 118) {
      ctx.beginPath(); ctx.moveTo(x, FIELD.floorY); ctx.lineTo(x - 24, FIELD.height); ctx.stroke();
    }
    for (const s of floorSpecks) {
      ctx.fillStyle = `rgba(0,0,0,${s.a})`;
      ellipse(ctx, s.x, s.y, s.r, s.r * 0.6);
    }
    // Rug under the lamp: deep red with a gold trim and diamonds.
    ctx.fillStyle = PALETTE.rug;
    ellipse(ctx, LAMP.x, 630, 210, 30);
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(LAMP.x, 630, 188, 24, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = PALETTE.rugTrim;
    for (let i = -2; i <= 2; i += 1) {
      const dx = i * 62;
      ctx.save();
      ctx.translate(LAMP.x + dx, 630);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }

  function drawChart(ctx) {
    // A framed chart of the point, pinned between the window and the lamp.
    const x = 472, y = 96, w = 92, h = 112;
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 4);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(58,47,29,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 78);
    ctx.quadraticCurveTo(x + 30, y + 50, x + 44, y + 66);
    ctx.quadraticCurveTo(x + 60, y + 84, x + 84, y + 58);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 88);
    ctx.quadraticCurveTo(x + 40, y + 96, x + 84, y + 84);
    ctx.stroke();
    ctx.fillStyle = '#a33327';
    ellipse(ctx, x + 62, y + 30, 4, 4);
    ctx.strokeStyle = '#a33327';
    ctx.beginPath(); ctx.arc(x + 62, y + 30, 9, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#3a2f1d';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE POINT', x + w / 2, y + h - 8);
    ctx.strokeStyle = 'rgba(58,47,29,0.5)';
    ctx.beginPath(); ctx.arc(x + 22, y + 26, 10, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 22, y + 14); ctx.lineTo(x + 22, y + 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10, y + 26); ctx.lineTo(x + 34, y + 26); ctx.stroke();
  }

  function drawWindow(ctx, world, t) {
    const cx = 300, cy = 215, r = 128;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
    // Storm sky and sea.
    ctx.fillStyle = lin(ctx, cx - r, cy - r, cx - r, cy + r, [[0, PALETTE.sky], [0.55, PALETTE.storm], [1, PALETTE.seaDark]]);
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    for (const c of clouds) {
      ctx.fillStyle = `rgba(10,16,28,${c.a})`;
      ellipse(ctx, c.x, c.y, c.rx, c.ry);
    }
    // The sea, with slow rolling wave lines.
    ctx.fillStyle = lin(ctx, 0, cy + 20, 0, cy + r, [[0, PALETTE.sea], [1, PALETTE.seaDark]]);
    ctx.fillRect(cx - r, cy + 22, r * 2, r - 20);
    ctx.strokeStyle = 'rgba(160,200,225,0.35)';
    ctx.lineWidth = 2;
    for (let w = 0; w < 4; w += 1) {
      const wy = cy + 42 + w * 20;
      ctx.beginPath();
      for (let x = cx - r; x <= cx + r; x += 12) {
        const yy = wy + Math.sin(x * 0.03 + t * 1.4 + w * 1.7) * 4;
        if (x === cx - r) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // The supply ship, heeling in the swell; it turns toward the light once the lamp burns.
    const shipX = 300 + Math.sin(t * 0.5) * 6;
    const shipY = cy + 74 + Math.sin(t * 1.1) * 3;
    const turn = world.flags.lampLit ? -0.12 : 0.1;
    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.scale(1.3, 1.3);
    ctx.rotate(turn + Math.sin(t * 0.9) * 0.03);
    ctx.fillStyle = '#1b3247';
    ctx.beginPath();
    ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(38, 16); ctx.lineTo(-38, 16); ctx.closePath(); ctx.fill();
    ctx.fillRect(-4, -42, 4, 44);
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(26, -14); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
    if (world.flags.lampLit) {
      ctx.fillStyle = 'rgba(255,214,138,0.9)';
      ellipse(ctx, 14, -4, 4, 4);
      ellipse(ctx, -12, -4, 4, 4);
    }
    ctx.restore();
    // Rain streaks, falling inside the glass.
    ctx.strokeStyle = 'rgba(190,215,235,0.4)';
    ctx.lineWidth = 1.5;
    for (const drop of rain) {
      const dy = ((drop.y + t * drop.speed) % 260) - 10;
      ctx.beginPath();
      ctx.moveTo(drop.x, cy - 120 + dy);
      ctx.lineTo(drop.x - 3, cy - 120 + dy + drop.len);
      ctx.stroke();
    }
    ctx.restore();
    // Brass ring, rivets and a crossbar.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, TAU); ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      ellipse(ctx, cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), 3, 3);
    }
    // Rain on the glass: a few lit streaks.
    ctx.strokeStyle = 'rgba(220,235,245,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(230, 140); ctx.lineTo(215, 190); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(360, 120); ctx.lineTo(348, 165); ctx.stroke();
  }

  function drawClock(ctx, world, t) {
    const cx = 1010, cy = 168;
    // Brass case and cream face.
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, cx, cy, 62, 62);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, cx, cy, 56, 56);
    ctx.fillStyle = '#f2e8c9';
    ellipse(ctx, cx, cy, 47, 47);
    ctx.strokeStyle = '#3a2f1d';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
      ctx.lineTo(cx + Math.cos(a) * 45, cy + Math.sin(a) * 45);
      ctx.stroke();
    }
    // Hands: stopped at 7:40 until Mara winds it; then the tide time, 8:55, ticking on.
    let hourA, minA;
    if (world.flags.clockWound) {
      const mins = 8 * 60 + 55 + t * 0.5;
      hourA = ((mins / 60) % 12) / 12 * TAU - Math.PI / 2;
      minA = (mins % 60) / 60 * TAU - Math.PI / 2;
    } else {
      hourA = (7.66 / 12) * TAU - Math.PI / 2;
      minA = (40 / 60) * TAU - Math.PI / 2;
    }
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 24, cy + Math.sin(hourA) * 24); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 36, cy + Math.sin(minA) * 36); ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, cx, cy, 4, 4);
    // Tiny caption under the face.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIGH TIDE', cx, cy + 74);
    // Pendulum case below.
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, cx - 26, cy + 80, 52, 66, 6);
    ctx.fill();
    ctx.fillStyle = '#f2e8c9';
    ellipse(ctx, cx, cy + 112, 16, 20);
    if (world.flags.clockWound) {
      const swing = Math.sin(t * 2.2) * 0.16;
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy + 82); ctx.lineTo(cx + Math.sin(swing) * 26, cy + 108); ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ellipse(ctx, cx + Math.sin(swing) * 26, cy + 112, 7, 7);
    }
  }

  function drawChest(ctx, world) {
    const x = 1010, y = 560;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, x, y + 42, 78, 12);
    if (world.flags.chestOpen) {
      // Open lid, leaning back.
      ctx.save();
      ctx.translate(x - 62, y - 18);
      ctx.rotate(-0.5);
      ctx.fillStyle = PALETTE.wood;
      roundRect(ctx, 0, -20, 124, 20, 6);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#120d08';
      roundRect(ctx, x - 62, y - 18, 124, 44, 4);
      ctx.fill();
      if (!world.flags.hasOil) {
        ctx.fillStyle = PALETTE.brass;
        roundRect(ctx, x - 16, y - 6, 32, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#f2e8c9';
        ellipse(ctx, x, y - 8, 5, 5);
      }
    } else {
      ctx.fillStyle = PALETTE.wood;
      roundRect(ctx, x - 62, y - 20, 124, 62, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodDark;
      roundRect(ctx, x - 62, y - 20, 124, 16, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(x - 46, y - 20, 8, 62);
      ctx.fillRect(x + 38, y - 20, 8, 62);
      ctx.fillStyle = '#2a1c10';
      roundRect(ctx, x - 12, y - 2, 24, 18, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ellipse(ctx, x, y + 7, 4, 4);
    }
  }

  function drawLogbookDesk(ctx, world) {
    const x = 150, y = 545;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, x + 40, y + 48, 95, 12);
    // Desk.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 70, y - 8, 220, 12);
    ctx.fillRect(x - 62, y + 4, 10, 52);
    ctx.fillRect(x + 142, y + 4, 10, 52);
    // Open logbook: cream pages with handwriting squiggles.
    ctx.fillStyle = '#efe3c2';
    ctx.save();
    ctx.translate(x + 40, y - 22);
    ctx.rotate(-0.03);
    roundRect(ctx, -52, -16, 104, 34, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(58,47,29,0.75)';
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      for (let px = -46; px < -4; px += 8) {
        const yy = -10 + row * 7 + Math.sin(px * 0.4 + row) * 1.5;
        if (px === -46) ctx.moveTo(px, yy); else ctx.lineTo(px, yy);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let px = 6; px < 48; px += 8) {
        const yy = -10 + row * 7 + Math.cos(px * 0.4 + row) * 1.5;
        if (px === 6) ctx.moveTo(px, yy); else ctx.lineTo(px, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
    // Ink pot and a stub candle.
    ctx.fillStyle = '#1c2733';
    ellipse(ctx, x + 128, y - 14, 8, 7);
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(x + 148, y - 30, 7, 20);
    ctx.fillStyle = PALETTE.flame;
    ellipse(ctx, x + 151.5, y - 33, 2.5, 4);
  }

  function drawStove(ctx, world, t) {
    const x = 800, y = 540;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, x, y + 34, 52, 9);
    // Warm firelight spilling on the floor.
    const flick = 0.75 + Math.sin(t * 7) * 0.08 + Math.sin(t * 13.7) * 0.05;
    const glow = ctx.createRadialGradient(x, y, 6, x, y, 130);
    glow.addColorStop(0, `rgba(255,157,46,${0.20 * flick})`);
    glow.addColorStop(1, 'rgba(255,157,46,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 130, y - 130, 260, 260);
    // Iron stove body, door, pipe and kettle.
    ctx.fillStyle = '#20262e';
    roundRect(ctx, x - 42, y - 58, 84, 84, 10);
    ctx.fill();
    ctx.fillStyle = '#0e1216';
    roundRect(ctx, x - 24, y - 40, 48, 40, 6);
    ctx.fill();
    ctx.fillStyle = `rgba(255,${140 + Math.floor(40 * flick)},40,${0.85 * flick})`;
    roundRect(ctx, x - 18, y - 34, 36, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#20262e';
    ctx.fillRect(x - 8, y - 96, 16, 40);
    ctx.fillStyle = '#39424d';
    ellipse(ctx, x + 26, y - 62, 16, 10);
    ctx.fillRect(x + 22, y - 70, 8, 10);
  }

  function drawTomas(ctx, world, t) {
    const x = 878, y = 512;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, x, y + 52, 46, 8);
    // Stool.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 26, y + 22, 52, 8);
    ctx.fillRect(x - 22, y + 30, 6, 24);
    ctx.fillRect(x + 16, y + 30, 6, 24);
    // Seated figure: brown coat, grey beard, flat cap; he leans on his stick.
    ctx.fillStyle = PALETTE.tomasCoat;
    roundRect(ctx, x - 24, y - 34, 48, 58, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraSkin;
    ellipse(ctx, x, y - 44, 15, 16);
    ctx.fillStyle = PALETTE.tomasBeard;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 38);
    ctx.quadraticCurveTo(x, y - 12, x + 13, y - 38);
    ctx.quadraticCurveTo(x + 8, y - 26, x, y - 26);
    ctx.quadraticCurveTo(x - 8, y - 26, x - 13, y - 38);
    ctx.fill();
    ctx.fillStyle = '#3d2f1e';
    ctx.beginPath(); ctx.arc(x, y - 54, 15, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 17, y - 56, 34, 4);
    // Stick in his right hand, tapping slowly.
    const tap = Math.sin(t * 1.2) * 0.06;
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 10);
    ctx.lineTo(x + 30 + Math.sin(tap) * 4, y + 50);
    ctx.stroke();
    // Pipe smoke, curling up.
    ctx.strokeStyle = 'rgba(200,205,215,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let s = 0; s <= 20; s += 2) {
      const yy = y - 58 - s;
      const xx = x - 8 + Math.sin(s * 0.35 + t * 0.8) * 4;
      if (s === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }

  function drawMara(ctx, world, t) {
    const x = world.mara.x;
    const y = FIELD.floorY - 14;
    const walking = world.mara.walking;
    const bob = walking ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 1.5) * 1;
    const dir = world.mara.facing;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, x, y + 52, 30, 6);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(dir * 1.22, 1.22);
    // Legs: two dark strides when walking.
    const swing = walking ? Math.sin(t * 9) * 10 : 0;
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-4 + swing, 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(4 - swing, 50); ctx.stroke();
    // Teal coat, flaring to the knees.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.moveTo(-13, -30);
    ctx.quadraticCurveTo(-17, 12, -14, 14);
    ctx.lineTo(14, 14);
    ctx.quadraticCurveTo(17, 12, 13, -30);
    ctx.quadraticCurveTo(0, -36, -13, -30);
    ctx.fill();
    // Red scarf, trailing behind.
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.moveTo(-8, -28);
    ctx.quadraticCurveTo(-26 - (walking ? 6 : 0), -24, -30, -14);
    ctx.quadraticCurveTo(-20, -12, -8, -18);
    ctx.closePath();
    ctx.fill();
    // Head: skin, auburn hair in a bun, determined eyes.
    ctx.fillStyle = PALETTE.maraSkin;
    ellipse(ctx, 0, -42, 11, 12);
    ctx.fillStyle = PALETTE.maraHair;
    ctx.beginPath(); ctx.arc(0, -46, 11, Math.PI, 0); ctx.fill();
    ellipse(ctx, -11, -48, 5, 5);
    ctx.fillStyle = '#2a2118';
    ellipse(ctx, 5, -43, 1.6, 2);
    ctx.restore();
  }

  function drawLamp(ctx, world, t) {
    const cx = LAMP.x, top = 190;
    // Pedestal column.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 16, 470, 32, 130);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 30, 462, 60, 12);
    ctx.fillRect(cx - 30, 596, 60, 10);
    // The lamp housing: brass frame, four glass panes, vented cap.
    const lit = world.flags.lampLit;
    if (lit) {
      const glow = ctx.createRadialGradient(cx, 330, 20, cx, 330, 320);
      glow.addColorStop(0, 'rgba(255,179,71,0.34)');
      glow.addColorStop(0.6, 'rgba(255,179,71,0.10)');
      glow.addColorStop(1, 'rgba(255,179,71,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 320, 10, 640, 620);
    }
    // Glass body.
    ctx.fillStyle = lit ? 'rgba(255,217,138,0.92)' : 'rgba(159,196,216,0.28)';
    roundRect(ctx, cx - 58, 260, 116, 170, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 6;
    roundRect(ctx, cx - 58, 260, 116, 170, 10);
    ctx.stroke();
    // Frame bars and the flame within.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, 260); ctx.lineTo(cx, 430); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 58, 345); ctx.lineTo(cx + 58, 345); ctx.stroke();
    if (lit) {
      const fl = 1 + Math.sin(t * 9) * 0.08;
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(cx, 300);
      ctx.quadraticCurveTo(cx + 16 * fl, 340, cx, 392);
      ctx.quadraticCurveTo(cx - 16 * fl, 340, cx, 300);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(cx, 326);
      ctx.quadraticCurveTo(cx + 8, 356, cx, 384);
      ctx.quadraticCurveTo(cx - 8, 356, cx, 326);
      ctx.fill();
    } else if (world.flags.lampFilled) {
      // Oil shimmers at the bottom of the glass.
      ctx.fillStyle = 'rgba(60,40,10,0.55)';
      roundRect(ctx, cx - 52, 396, 104, 28, 8);
      ctx.fill();
    }
    // Cap, vent and hanging ring.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(cx - 66, 260); ctx.lineTo(cx + 66, 260); ctx.lineTo(cx + 40, top + 26); ctx.lineTo(cx - 40, top + 26); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 4, top - 6, 8, 34);
    ctx.beginPath(); ctx.arc(cx, top - 12, 9, 0, TAU); ctx.stroke();
    // The beam: once lit, a slow beam sweeps the storm through the window.
    if (lit) {
      const ang = -0.5 + Math.sin(t * 0.35) * 0.45;
      ctx.save();
      ctx.translate(cx, 330);
      ctx.rotate(ang);
      const beam = ctx.createLinearGradient(0, 0, -420, 0);
      beam.addColorStop(0, 'rgba(255,217,138,0.30)');
      beam.addColorStop(1, 'rgba(255,217,138,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-420, -90);
      ctx.lineTo(-420, 90);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVignette(ctx) {
    const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const s of speckles) {
      ctx.fillStyle = `rgba(255,240,210,${s.a})`;
      ellipse(ctx, s.x, s.y, s.r, s.r);
    }
  }

  return {
    drawScene(ctx, world, t) {
      drawRoom(ctx, world, t);
      drawWindow(ctx, world, t);
      drawChart(ctx);
      drawClock(ctx, world, t);
      drawLogbookDesk(ctx, world);
      drawStove(ctx, world, t);
      drawChest(ctx, world);
      drawTomas(ctx, world, t);
      drawLamp(ctx, world, t);
      drawMara(ctx, world, t);
      drawVignette(ctx);
    },
  };
}
