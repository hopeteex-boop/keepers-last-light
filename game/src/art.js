// Every picture in the game is painted here, in canvas code: the dusk sky,
// the sea, the rocks, the lighthouse, the crate, the rowboat, old Maren and
// the gulls. No image files, no network — gradients, shapes and a few soft
// shadows do all of it. `t` is seconds, for the gentle motion of live play.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, HORIZON_Y, SHORE_Y, LIGHTHOUSE, KEEPER, SUN,
  HOTSPOTS, DIALOGUE_BAR, INVENTORY_BAR, INVENTORY_SLOTS, REPLAY_BUTTON, PALETTE,
} from './config.js';
import { inventoryContents, isUsed } from './state.js';

/** Deterministic pseudo-random in [0, 1) — stable across frozen shots. */
function rnd(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** A soft radial glow, used for the sun, the lamp and the doorway light. */
function glow(ctx, x, y, radius, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** A cloud: three overlapping ellipses, one translucent wash. */
function cloud(ctx, x, y, scale, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 90 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 55 * scale, y + 6 * scale, 60 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 58 * scale, y + 6 * scale, 64 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, state) {
  if (state.ending) {
    // Night: the sun is gone, the sky deepens, the moon is up.
    const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    g.addColorStop(0, PALETTE.nightTop);
    g.addColorStop(0.55, PALETTE.nightMid);
    g.addColorStop(1, PALETTE.nightLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y + 2);
    ctx.fillStyle = 'rgba(255, 240, 210, 0.85)';
    const stars = [
      [120, 60], [300, 40], [470, 90], [640, 46], [820, 70], [1120, 52], [220, 130],
      [940, 130], [60, 200], [180, 260], [380, 180], [760, 160], [980, 240],
      [1240, 150], [520, 260], [60, 90], [1160, 300], [700, 260],
    ];
    for (const [x, y] of stars) ctx.fillRect(x, y, 2, 2);
    cloud(ctx, 260, 120, 1.1, '#1a2340', 0.5);
    cloud(ctx, 700, 84, 0.9, '#141c38', 0.45);
    cloud(ctx, 480, 210, 0.8, '#1d2a52', 0.4);
    glow(ctx, 1060, 120, 90, 'rgba(232, 228, 208, 0.35)');
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(1060, 120, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 190, 175, 0.5)';
    ctx.beginPath();
    ctx.arc(1052, 112, 5, 0, Math.PI * 2);
    ctx.arc(1068, 128, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.88, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y + 2);

  // The first stars, just coming out in the dark top of the sky.
  ctx.fillStyle = 'rgba(255, 240, 210, 0.8)';
  const stars = [[120, 60], [300, 40], [470, 90], [640, 46], [820, 70], [1120, 52], [220, 130], [940, 130]];
  for (const [x, y] of stars) {
    ctx.fillRect(x, y, 2, 2);
  }

  cloud(ctx, 260, 120, 1.1, '#7a4a72', 0.55);
  cloud(ctx, 700, 84, 0.9, '#5a3a66', 0.5);
  cloud(ctx, 1060, 170, 1.25, '#8a4a58', 0.5);
  cloud(ctx, 480, 210, 0.8, '#a65a50', 0.45);

  // The low sun, half sunk toward the sea.
  glow(ctx, SUN.x, SUN.y, 150, 'rgba(242, 166, 90, 0.55)');
  glow(ctx, SUN.x, SUN.y, 70, 'rgba(255, 217, 160, 0.7)');
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(SUN.x, SUN.y, SUN.radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, state, t) {
  const night = state.ending;
  const g = ctx.createLinearGradient(0, HORIZON_Y, 0, SHORE_Y + 40);
  g.addColorStop(0, night ? PALETTE.nightSeaShallow : PALETTE.seaShallow);
  g.addColorStop(1, night ? PALETTE.nightSeaDeep : PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON_Y, CANVAS_WIDTH, SHORE_Y - HORIZON_Y + 40);

  if (!night) {
    // The sun's path on the water: broken, uneven strokes of light, never
    // a row of identical dashes.
    ctx.save();
    for (let row = 0; row < 9; row += 1) {
      const y = HORIZON_Y + 14 + row * 16;
      const wobble = Math.sin(t * 0.7 + row * 1.7) * 10;
      const baseW = 70 + row * 22;
      for (let s = 0; s < 4; s += 1) {
        const off = (rnd(row * 7 + s * 3) - 0.5) * baseW * 1.3;
        const w = 16 + rnd(row * 13 + s * 5) * (26 + row * 10);
        ctx.globalAlpha = 0.22 + rnd(row * 3 + s) * 0.28;
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255, 190, 110, 0.85)' : 'rgba(255, 220, 150, 0.85)';
        ctx.fillRect(SUN.x + off - w / 2 + wobble, y, w, 4);
      }
    }
    ctx.restore();
  }

  // Slow wave lines, darker and lighter, drifting with the time.
  ctx.save();
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = HORIZON_Y + 34 + row * 30;
    ctx.strokeStyle = row % 2 === 0
      ? (night ? 'rgba(150, 170, 220, 0.12)' : 'rgba(210, 190, 230, 0.16)')
      : 'rgba(20, 20, 50, 0.25)';
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 32) {
      const yy = y + Math.sin(x * 0.012 + t * 0.6 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** A rock: a dark polygon with one lit edge, so the shore reads at a glance. */
function rock(ctx, points, fill, edge) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  ctx.lineTo(points[1][0], points[1][1]);
  ctx.stroke();
}

function drawRocks(ctx) {
  // The outcrop the lighthouse stands on.
  rock(ctx, [[470, 606], [520, 540], [600, 528], [668, 540], [700, 606]], PALETTE.rockMid, PALETTE.rockLight);
  rock(ctx, [[520, 540], [560, 512], [612, 512], [648, 540]], PALETTE.rockLight, '#8a7680');
  // Foreground shore, left and right of the path.
  rock(ctx, [[0, 720], [0, 640], [120, 612], [260, 636], [330, 720]], PALETTE.rockDark, PALETTE.rockMid);
  rock(ctx, [[1280, 720], [1280, 648], [1150, 620], [1010, 640], [960, 720]], PALETTE.rockDark, PALETTE.rockMid);
  rock(ctx, [[90, 660], [150, 632], [205, 648], [190, 690], [120, 692]], PALETTE.rockMid, PALETTE.rockLight);
  rock(ctx, [[1080, 668], [1130, 640], [1185, 656], [1170, 696], [1100, 694]], PALETTE.rockMid, PALETTE.rockLight);
  // The worn path from the door down to the shore.
  ctx.fillStyle = 'rgba(190, 165, 130, 0.28)';
  ctx.beginPath();
  ctx.moveTo(560, 606);
  ctx.lineTo(640, 606);
  ctx.lineTo(700, 720);
  ctx.lineTo(500, 720);
  ctx.closePath();
  ctx.fill();
}

/**
 * Contact shadows: nothing floats. One soft dark ellipse where each thing
 * meets the ground — crate, rowboat, Maren, lighthouse base.
 */
function drawContactShadows(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  const shadows = [
    [212, 604, 80, 8],   // supply crate
    [1075, 608, 125, 9], // rowboat
    [672, 608, 38, 7],   // Maren
    [548, 608, 84, 9],   // lighthouse base
  ];
  for (const [x, y, rx, ry] of shadows) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLighthouse(ctx, state) {
  const L = LIGHTHOUSE;
  // Tower: a tapered body with two red bands, shaded on its right side.
  const tower = ctx.createLinearGradient(L.baseX - L.baseHalfWidth, 0, L.baseX + L.baseHalfWidth, 0);
  tower.addColorStop(0, PALETTE.towerWhite);
  tower.addColorStop(0.75, PALETTE.towerWhite);
  tower.addColorStop(1, PALETTE.towerShade);
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(L.baseX - L.baseHalfWidth, L.baseY);
  ctx.lineTo(L.topX - L.topHalfWidth, L.topY);
  ctx.lineTo(L.topX + L.topHalfWidth, L.topY);
  ctx.lineTo(L.baseX + L.baseHalfWidth, L.baseY);
  ctx.closePath();
  ctx.fill();
  // Red bands, following the taper.
  for (const [bandTop, bandBottom] of [[300, 348], [420, 468]]) {
    const halfAt = (y) => {
      const f = (y - L.topY) / (L.baseY - L.topY);
      return L.topHalfWidth + (L.baseHalfWidth - L.topHalfWidth) * f;
    };
    const cx = L.topX + (L.baseX - L.topX) * ((bandTop - L.topY) / (L.baseY - L.topY));
    ctx.fillStyle = PALETTE.towerRed;
    ctx.beginPath();
    ctx.moveTo(cx - halfAt(bandTop), bandTop);
    ctx.lineTo(cx + halfAt(bandTop), bandTop);
    ctx.lineTo(cx + halfAt(bandBottom), bandBottom);
    ctx.lineTo(cx - halfAt(bandBottom), bandBottom);
    ctx.closePath();
    ctx.fill();
  }
  // Faint stone courses.
  ctx.strokeStyle = 'rgba(120, 100, 80, 0.25)';
  ctx.lineWidth = 1;
  for (const y of [260, 390, 520]) {
    ctx.beginPath();
    ctx.moveTo(L.baseX - 58, y);
    ctx.lineTo(L.baseX + 58, y);
    ctx.stroke();
  }

  // Gallery platform and railing under the lantern room.
  ctx.fillStyle = '#241d28';
  ctx.fillRect(L.lanternX - 56, L.topY - 8, 112, 10);
  ctx.strokeStyle = '#241d28';
  ctx.lineWidth = 3;
  for (let x = L.lanternX - 52; x <= L.lanternX + 52; x += 13) {
    ctx.beginPath();
    ctx.moveTo(x, L.topY - 8);
    ctx.lineTo(x, L.topY - 24);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(L.lanternX - 56, L.topY - 24);
  ctx.lineTo(L.lanternX + 56, L.topY - 24);
  ctx.stroke();

  drawLanternRoom(ctx, state);
  drawDoor(ctx, state);
}

/** The door at the tower's foot: arched, dark wood; open, it spills light. */
function drawDoor(ctx, state) {
  const doorX = 566;
  const doorY = 468;
  const doorW = 72;
  const doorH = 138;
  // Stone frame around the arch, so the doorway reads as built, not pasted.
  ctx.strokeStyle = '#8a7a68';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(doorX - 4, doorY + doorH);
  ctx.lineTo(doorX - 4, doorY + 30);
  ctx.arc(doorX + doorW / 2, doorY + 30, doorW / 2 + 4, Math.PI, 0);
  ctx.lineTo(doorX + doorW + 4, doorY + doorH);
  ctx.stroke();
  // The dark stairwell behind the door, in both states.
  const inner = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH);
  inner.addColorStop(0, '#241608');
  inner.addColorStop(1, '#120a04');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(doorX, doorY + doorH);
  ctx.lineTo(doorX, doorY + 30);
  ctx.arc(doorX + doorW / 2, doorY + 30, doorW / 2, Math.PI, 0);
  ctx.lineTo(doorX + doorW, doorY + doorH);
  ctx.closePath();
  ctx.fill();

  if (state.doorOpen) {
    // Warm light from the stairwell: a lit interior, not a flat fill.
    const lit = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH);
    lit.addColorStop(0, '#f7c96a');
    lit.addColorStop(0.6, '#e8a54a');
    lit.addColorStop(1, '#8a5a28');
    ctx.fillStyle = lit;
    ctx.beginPath();
    ctx.moveTo(doorX + 5, doorY + doorH);
    ctx.lineTo(doorX + 5, doorY + 32);
    ctx.arc(doorX + doorW / 2, doorY + 32, doorW / 2 - 5, Math.PI, 0);
    ctx.lineTo(doorX + doorW - 5, doorY + doorH);
    ctx.closePath();
    ctx.fill();
    // The stairs inside, catching the light.
    ctx.strokeStyle = 'rgba(60, 30, 8, 0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const y = doorY + 96 + i * 11;
      ctx.beginPath();
      ctx.moveTo(doorX + 10, y);
      ctx.lineTo(doorX + doorW - 10, y);
      ctx.stroke();
    }
    // Light spilling out: a soft pool on the ground before the door.
    glow(ctx, doorX + doorW / 2, doorY + 96, 100, 'rgba(255, 200, 110, 0.45)');
    const pool = ctx.createRadialGradient(602, 614, 4, 602, 614, 74);
    pool.addColorStop(0, 'rgba(255, 205, 120, 0.5)');
    pool.addColorStop(1, 'rgba(255, 205, 120, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(602, 614, 74, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // The door itself, swung open toward the viewer on its left hinge:
    // a real panel at an angle, with thickness, planks and iron bands.
    const hingeTop = [doorX, doorY + 8];
    const hingeBottom = [doorX, doorY + doorH];
    const outerTop = [doorX - 46, doorY + 22];
    const outerBottom = [doorX - 46, doorY + doorH - 8];
    // Thickness edge, on the panel's outer side.
    ctx.fillStyle = '#2e1e10';
    ctx.beginPath();
    ctx.moveTo(outerTop[0], outerTop[1]);
    ctx.lineTo(outerTop[0] - 7, outerTop[1] + 3);
    ctx.lineTo(outerBottom[0] - 7, outerBottom[1] + 2);
    ctx.lineTo(outerBottom[0], outerBottom[1]);
    ctx.closePath();
    ctx.fill();
    // Panel face, in perspective: narrower at the swung edge, planks running
    // down it, iron bands across, brass knob near the free edge.
    const panel = ctx.createLinearGradient(hingeTop[0], 0, outerTop[0], 0);
    panel.addColorStop(0, PALETTE.woodMid);
    panel.addColorStop(1, PALETTE.woodLight);
    ctx.fillStyle = panel;
    ctx.beginPath();
    ctx.moveTo(hingeTop[0], hingeTop[1]);
    ctx.lineTo(outerTop[0], outerTop[1]);
    ctx.lineTo(outerBottom[0], outerBottom[1]);
    ctx.lineTo(hingeBottom[0], hingeBottom[1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(doorX - 15, doorY + 14);
    ctx.lineTo(doorX - 15, doorY + doorH - 3);
    ctx.moveTo(doorX - 31, doorY + 18);
    ctx.lineTo(doorX - 31, doorY + doorH - 6);
    ctx.stroke();
    ctx.strokeStyle = '#1e1a20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(doorX - 2, doorY + 66);
    ctx.lineTo(doorX - 45, doorY + 76);
    ctx.moveTo(doorX - 2, doorY + 106);
    ctx.lineTo(doorX - 45, doorY + 112);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(doorX - 40, doorY + 92, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(doorX + 6, doorY + doorH);
    ctx.lineTo(doorX + 6, doorY + 32);
    ctx.arc(doorX + doorW / 2, doorY + 32, doorW / 2 - 6, Math.PI, 0);
    ctx.lineTo(doorX + doorW - 6, doorY + doorH);
    ctx.closePath();
    ctx.fill();
    // Planks, iron bands and the keyhole.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(doorX + doorW / 2, doorY + 8);
    ctx.lineTo(doorX + doorW / 2, doorY + doorH);
    ctx.stroke();
    ctx.strokeStyle = '#1e1a20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(doorX + 6, doorY + 70);
    ctx.lineTo(doorX + doorW - 6, doorY + 70);
    ctx.moveTo(doorX + 6, doorY + 110);
    ctx.lineTo(doorX + doorW - 6, doorY + 110);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(doorX + doorW - 16, doorY + 92, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLanternRoom(ctx, state) {
  const L = LIGHTHOUSE;
  const x = L.lanternX - L.lanternWidth / 2;
  const y = L.lanternY;
  const w = L.lanternWidth;
  const h = L.lanternHeight;
  if (state.lampLit) {
    glow(ctx, L.lanternX, y + h / 2, 150, 'rgba(255, 210, 120, 0.75)');
  }
  // Glass: warm gold when lit, cold dusk blue when dark.
  const glass = ctx.createLinearGradient(x, y, x, y + h);
  if (state.lampLit) {
    glass.addColorStop(0, '#ffe9a8');
    glass.addColorStop(1, '#f7b95a');
  } else {
    glass.addColorStop(0, '#5a5470');
    glass.addColorStop(1, '#2e2a44');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(x, y, w, h);
  // Mullions and frame.
  ctx.strokeStyle = '#1e1a20';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, y);
    ctx.lineTo(x + (w / 4) * i, y + h);
    ctx.stroke();
  }
  // The lamp itself: a bright core once lit.
  if (state.lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(L.lanternX, y + h / 2, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3448';
    ctx.beginPath();
    ctx.arc(L.lanternX, y + h / 2, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Domed cap and finial. The cap's true apex sits ~17px above the glass,
  // so the finial stem grows out of the dome itself — nothing floats.
  ctx.fillStyle = '#241d28';
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.quadraticCurveTo(L.lanternX, y - 34, x + w + 6, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(L.lanternX - 3, y - 30, 6, 14);
  ctx.beginPath();
  ctx.arc(L.lanternX, y - 32, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrate(ctx, state) {
  const x = 150;
  const y = 512;
  const w = 124;
  const h = 90;
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x, y, w, 10);
  // Plank seams and the diagonal brace.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 34);
  ctx.lineTo(x + w, y + 34);
  ctx.moveTo(x, y + 62);
  ctx.lineTo(x + w, y + 62);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 8);
  ctx.lineTo(x + w - 8, y + h - 8);
  ctx.stroke();
  if (!state.hasKey) {
    // The lid is ajar and the brass key glints inside.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + w - 10, y);
    ctx.lineTo(x + w - 26, y - 16);
    ctx.lineTo(x + 26, y - 16);
    ctx.closePath();
    ctx.fill();
    glow(ctx, x + w / 2, y - 8, 26, 'rgba(217, 164, 65, 0.65)');
    drawBrassKeyIcon(ctx, x + w / 2 - 14, y - 18, 0.8);
  } else {
    // Emptied: dark straw where the key lay.
    ctx.fillStyle = '#241d18';
    ctx.fillRect(x + 12, y + 12, w - 24, 18);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 20 + i * 14, y + 16);
      ctx.lineTo(x + 26 + i * 14, y + 26);
      ctx.stroke();
    }
  }
}

function drawRowboat(ctx, state) {
  const x = 962;
  const y = 528;
  // Hull: a beached boat, bow up on the right, resting on the sand.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.quadraticCurveTo(x + 20, y + 78, x + 90, y + 78);
  ctx.lineTo(x + 190, y + 78);
  ctx.quadraticCurveTo(x + 226, y + 60, x + 232, y + 18);
  ctx.lineTo(x + 210, y + 30);
  ctx.lineTo(x + 30, y + 30);
  ctx.closePath();
  ctx.fill();
  // Gunwale and thwarts.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.lineTo(x + 232, y + 18);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const bx of [60, 120, 175]) {
    ctx.beginPath();
    ctx.moveTo(x + bx, y + 30);
    ctx.lineTo(x + bx - 8, y + 52);
    ctx.stroke();
  }
  // Plank seams on the hull.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 48);
  ctx.quadraticCurveTo(x + 110, y + 64, x + 220, y + 40);
  ctx.stroke();
  // The oar, shipped along the side.
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 8);
  ctx.lineTo(x + 200, y - 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath();
  ctx.ellipse(x + 212, y - 8, 16, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();
  if (!state.hasOil) {
    // The oil can sits in the boat until the player takes it.
    glow(ctx, x + 130, y + 6, 24, 'rgba(120, 180, 160, 0.5)');
    drawOilCanIcon(ctx, x + 116, y - 12, 0.85);
  }
}

/**
 * Maren: a small, stooped keeper in a long coat and red shawl, grey bun —
 * with a real face now (eyes, brows, mouth, lined cheeks) and a pose for
 * each beat of the story: idle by the door, reaching as it swings open,
 * arm raised to the lit lamp, waving the ships home at the end.
 */
function drawKeeper(ctx, state, t) {
  const K = KEEPER;
  const bob = Math.sin(t * 1.1) * 1.5;
  const x = K.x;
  const top = K.feetY - K.height + bob;
  const pose = state.ending ? 'waving' : state.lampLit ? 'raised' : state.doorOpen ? 'opening' : 'idle';
  ctx.save();

  // Boots at the hem.
  ctx.fillStyle = '#1e1812';
  ctx.beginPath();
  ctx.ellipse(x - 9, K.feetY - 2, 9, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 12, K.feetY - 2, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long coat, slightly flared at the hem, with a centre seam.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 52);
  ctx.quadraticCurveTo(x - 26, top + 120, x - 22, K.feetY);
  ctx.lineTo(x + 26, K.feetY);
  ctx.quadraticCurveTo(x + 28, top + 118, x + 14, top + 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 2, top + 56);
  ctx.lineTo(x, K.feetY - 4);
  ctx.stroke();
  // Hem stitching and three brass coat buttons.
  ctx.strokeStyle = 'rgba(232, 196, 122, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 20, K.feetY - 6);
  ctx.lineTo(x + 24, K.feetY - 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  for (const by of [top + 72, top + 90, top + 108]) {
    ctx.beginPath();
    ctx.arc(x + 2, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Coat collar, turned up against the sea wind.
  ctx.fillStyle = '#24403c';
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 54);
  ctx.lineTo(x - 2, top + 44);
  ctx.lineTo(x + 4, top + 52);
  ctx.lineTo(x + 16, top + 44);
  ctx.lineTo(x + 16, top + 56);
  ctx.lineTo(x - 12, top + 56);
  ctx.closePath();
  ctx.fill();

  // Red shawl over the shoulders, with fold lines and a front point.
  ctx.fillStyle = PALETTE.shawl;
  ctx.beginPath();
  ctx.moveTo(x - 16, top + 56);
  ctx.quadraticCurveTo(x, top + 38, x + 18, top + 56);
  ctx.quadraticCurveTo(x + 10, top + 78, x + 2, top + 80);
  ctx.quadraticCurveTo(x - 8, top + 78, x - 16, top + 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 10, top + 52);
  ctx.quadraticCurveTo(x - 6, top + 64, x - 4, top + 74);
  ctx.moveTo(x + 10, top + 52);
  ctx.quadraticCurveTo(x + 7, top + 64, x + 6, top + 74);
  ctx.moveTo(x, top + 50);
  ctx.quadraticCurveTo(x + 1, top + 62, x + 2, top + 76);
  ctx.stroke();

  // Her right arm, posed for the beat of the story.
  ctx.lineCap = 'round';
  if (pose === 'opening') {
    // Reaching toward the door as it swings open.
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 12, top + 60);
    ctx.lineTo(x - 40, top + 72);
    ctx.lineTo(x - 54, top + 70);
    ctx.stroke();
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(x - 56, top + 70, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'raised') {
    // Arm raised to the lit lamp.
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 12, top + 60);
    ctx.lineTo(x - 30, top + 26);
    ctx.stroke();
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(x - 31, top + 24, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'waving') {
    // Waving the ships home: arm up, hand open, two motion arcs.
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 12, top + 60);
    ctx.lineTo(x + 30, top + 34);
    ctx.lineTo(x + 26, top + 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(x + 26, top + 13, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 234, 216, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 30, top + 14, 11, -1.1, 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 30, top + 14, 17, -1.0, 0.5);
    ctx.stroke();
  }

  // Her little hand lantern, glowing faintly at her left side.
  const lanternX = x + 30;
  const lanternY = top + 96 + bob * 0.5;
  ctx.strokeStyle = PALETTE.skin;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 12, top + 62);
  ctx.lineTo(lanternX, lanternY - 6);
  ctx.stroke();
  glow(ctx, lanternX, lanternY, 22, 'rgba(255, 200, 110, 0.5)');
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(lanternX - 6, lanternY - 8, 12, 16);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lanternX - 3, lanternY - 5, 6, 10);

  // Neck, then the face: warm skin, grey hair in a bun, eyes, brows,
  // a lined old face and a mouth that smiles widest at the end.
  ctx.fillStyle = PALETTE.skin;
  ctx.fillRect(x - 3, top + 36, 10, 8);
  ctx.beginPath();
  ctx.arc(x + 2, top + 24, 15, 0, Math.PI * 2);
  ctx.fill();
  // Grey hair: a cap over the crown and back, a bun behind, one wisp.
  ctx.fillStyle = PALETTE.hairGrey;
  ctx.beginPath();
  ctx.arc(x + 1, top + 18, 14, Math.PI * 0.75, Math.PI * 1.95);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 12, top + 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hairGrey;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 10, top + 16);
  ctx.quadraticCurveTo(x - 14, top + 26, x - 11, top + 34);
  ctx.stroke();
  // Eyes, brows, nose and mouth — she faces left, toward the door.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x - 3, top + 22, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 6, top + 22, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hairGrey;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 6, top + 17);
  ctx.quadraticCurveTo(x - 3, top + 15, x, top + 17);
  ctx.moveTo(x + 3, top + 17);
  ctx.quadraticCurveTo(x + 6, top + 15, x + 9, top + 17);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 80, 50, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 1, top + 23);
  ctx.lineTo(x - 1, top + 28);
  ctx.stroke();
  // Laugh lines at the corners of the eyes.
  ctx.strokeStyle = 'rgba(120, 80, 50, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 7, top + 21);
  ctx.lineTo(x - 9, top + 23);
  ctx.moveTo(x + 10, top + 21);
  ctx.lineTo(x + 12, top + 23);
  ctx.stroke();
  // Mouth: a small smile, wider when she waves the ships home.
  ctx.strokeStyle = '#7a4a38';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (pose === 'waving') {
    ctx.arc(x + 2, top + 29, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  } else {
    ctx.arc(x + 2, top + 30, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();
  ctx.restore();
}

/** A gull: two short arcs, drifting slowly across the sky. */
function drawGulls(ctx, t) {
  ctx.strokeStyle = 'rgba(40, 30, 55, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const gulls = [
    [300, 150, 1.0], [420, 110, 0.8], [880, 120, 1.1], [1010, 200, 0.9],
  ];
  for (const [gx, gy, scale] of gulls) {
    const drift = Math.sin(t * 0.25 + gx) * 8;
    const flap = Math.sin(t * 2.2 + gx) * 3;
    const x = gx + drift;
    const y = gy + Math.sin(t * 0.5 + gy) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 12 * scale, y - flap);
    ctx.quadraticCurveTo(x - 4 * scale, y + 3 * scale, x, y);
    ctx.quadraticCurveTo(x + 4 * scale, y + 3 * scale, x + 12 * scale, y - flap);
    ctx.stroke();
  }
}

/**
 * The beam: three layered cones — a wide faint wash, a middle cone and a
 * bright core — so the edges feather instead of cutting a hard triangle.
 * A halo hugs the lantern room, and the beam's light shimmers on the water
 * in broken strokes along its path.
 */
function drawBeam(ctx, state, t) {
  const L = LIGHTHOUSE;
  const originX = L.beamOriginX;
  const originY = L.beamOriginY;
  const angle = state.beamAngle;
  const length = 760;
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const perpX = -dirY;
  const perpY = dirX;
  const tipX = originX + dirX * length;
  const tipY = originY + dirY * length;

  glow(ctx, originX, originY, 60, 'rgba(255, 230, 160, 0.55)');
  const layers = [
    { spread: 0.24, stops: [[0, 'rgba(255, 216, 130, 0.16)'], [1, 'rgba(255, 216, 130, 0)']] },
    { spread: 0.15, stops: [[0, 'rgba(255, 222, 140, 0.34)'], [0.6, 'rgba(255, 216, 130, 0.18)'], [1, 'rgba(255, 216, 130, 0)']] },
    { spread: 0.07, stops: [[0, 'rgba(255, 240, 180, 0.6)'], [0.6, 'rgba(255, 230, 160, 0.28)'], [1, 'rgba(255, 216, 130, 0)']] },
  ];
  for (const layer of layers) {
    const half = Math.tan(layer.spread) * length;
    const g = ctx.createLinearGradient(originX, originY, tipX, tipY);
    for (const [stop, colour] of layer.stops) g.addColorStop(stop, colour);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(tipX + perpX * half, tipY + perpY * half);
    ctx.lineTo(tipX - perpX * half, tipY - perpY * half);
    ctx.closePath();
    ctx.fill();
  }
  // Where the beam meets the water, a bright pool and a shimmering path.
  glow(ctx, tipX, Math.min(tipY, 560), 90, 'rgba(255, 220, 140, 0.35)');
  const tanA = Math.tan(angle);
  ctx.save();
  for (let row = 0; row < 8; row += 1) {
    const y = HORIZON_Y + 16 + row * 18;
    const cx = originX + (y - originY) / tanA;
    if (cx > CANVAS_WIDTH + 40) break;
    const wobble = Math.sin(t * 0.8 + row * 1.9) * 8;
    for (let s = 0; s < 3; s += 1) {
      const off = (rnd(row * 11 + s * 7) - 0.5) * (40 + row * 14);
      const w = 14 + rnd(row * 5 + s * 3) * (22 + row * 8);
      ctx.globalAlpha = 0.2 + rnd(row + s * 9) * 0.25;
      ctx.fillStyle = 'rgba(255, 222, 150, 0.85)';
      ctx.fillRect(cx + off - w / 2 + wobble, y, w, 4);
    }
  }
  ctx.restore();
}

/** The homebound ship, far out on the water, caught in the beam's light. */
function drawShip(ctx, state) {
  const x = 1150;
  const y = 478;
  glow(ctx, x, y - 12, 80, 'rgba(255, 210, 130, 0.5)');
  // Hull, dark with a warm rim where the beam catches her.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(x - 52, y);
  ctx.lineTo(x + 52, y);
  ctx.lineTo(x + 40, y + 14);
  ctx.lineTo(x - 38, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 52, y);
  ctx.lineTo(x + 52, y);
  ctx.stroke();
  // Mast and a sail lit gold on the beam side.
  ctx.strokeStyle = '#2e2013';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 52);
  ctx.stroke();
  const sail = ctx.createLinearGradient(x, y - 52, x, y);
  sail.addColorStop(0, '#ffe9b0');
  sail.addColorStop(1, '#d9a45e');
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(x, y - 50);
  ctx.lineTo(x + 30, y - 8);
  ctx.lineTo(x, y - 8);
  ctx.closePath();
  ctx.fill();
  // Cabin windows glowing warm.
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 18, y - 8, 7, 6);
  ctx.fillRect(x - 4, y - 8, 7, 6);
  ctx.fillRect(x + 10, y - 8, 7, 6);
  // Her reflection, broken on the water.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = 'rgba(255, 210, 130, 0.8)';
  for (let i = 0; i < 4; i += 1) {
    const w = 30 + rnd(i * 7) * 40;
    ctx.fillRect(x - w / 2 + (rnd(i * 3) - 0.5) * 30, y + 20 + i * 8, w, 3);
  }
  ctx.restore();
}

/** The brass key, drawn small enough for the inventory slot and the crate. */
export function drawBrassKeyIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(6, 7, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, 11);
  ctx.lineTo(28, 28);
  ctx.stroke();
  ctx.fillRect(22, 22, 4, 8);
  ctx.fillRect(27, 27, 4, 6);
  ctx.restore();
}

/** The oil can, drawn small enough for the inventory slot and the boat. */
export function drawOilCanIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.oilCan;
  ctx.beginPath();
  ctx.moveTo(4, 10);
  ctx.lineTo(24, 10);
  ctx.lineTo(24, 30);
  ctx.lineTo(4, 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a3d38';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 10, 20, 20);
  // Spout and handle.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 14);
  ctx.lineTo(33, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(10, 6, 6, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

/** The hotspot a selected item belongs to: key and oil both start at the door. */
function targetHotspot(state) {
  if (state.selected === 'brass-key') return 'door';
  if (state.selected === 'oil-can') return state.hingesOiled ? 'lantern' : 'door';
  return null;
}

/**
 * Hotspot markers: a dark outline under a bright ring, so they read on any
 * background. The target of the selected item gets a second, wider ring —
 * the player can tell at a glance where the held tool belongs. Nothing is
 * drawn once the story has ended.
 */
function drawHotspotMarkers(ctx, state, t) {
  if (state.ending) return;
  const target = targetHotspot(state);
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.width / 2;
    const cy = spot.y + spot.height / 2;
    const focusedId = HOTSPOTS[state.focused] ? HOTSPOTS[state.focused].id : null;
    const isHover = state.hovered === spot.id || focusedId === spot.id;
    const isTarget = target === spot.id;
    const pulse = 0.5 + 0.3 * Math.sin(t * 2 + cx);
    const radius = isTarget ? 16 : isHover ? 15 : 11 + pulse * 2;
    ctx.save();
    ctx.globalAlpha = isTarget || isHover ? 0.98 : 0.6 + pulse * 0.25;
    // Dark outline first, then the bright ring on top.
    ctx.strokeStyle = 'rgba(12, 10, 22, 0.9)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = isTarget ? '#fff3c4' : '#ffd98a';
    ctx.lineWidth = isTarget ? 3.5 : 2.5;
    ctx.shadowColor = isTarget ? 'rgba(255, 243, 196, 0.95)' : 'rgba(255, 217, 138, 0.9)';
    ctx.shadowBlur = isTarget ? 18 : 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = isTarget ? '#fff3c4' : '#ffd98a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (isTarget) {
      // A second, wider ring around the target, so it cannot be missed.
      ctx.strokeStyle = 'rgba(255, 243, 196, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 9 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    if (isHover) {
      // A soft outline around the whole hotspot, so the player sees its shape.
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.95)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255, 217, 138, 0.8)';
      ctx.shadowBlur = 12;
      roundRect(ctx, spot.x - 4, spot.y - 4, spot.width + 8, spot.height + 8, 10);
      ctx.stroke();
      ctx.restore();
      drawLabel(ctx, spot.label, cx, spot.y - 14);
    }
  }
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

/** A small pill label above a hotspot, e.g. "Lighthouse Door". */
function drawLabel(ctx, text, cx, y) {
  ctx.font = '600 16px Verdana, sans-serif';
  const width = ctx.measureText(text).width + 24;
  const x = Math.max(8, Math.min(CANVAS_WIDTH - width - 8, cx - width / 2));
  ctx.fillStyle = 'rgba(18, 14, 30, 0.92)';
  roundRect(ctx, x, y - 20, width, 26, 13);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueGold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y - 6);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** Wrap Maren's line to two lines inside the dialogue bar. */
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
  return lines.slice(0, 2);
}

function drawDialogueBar(ctx, state) {
  if (!state.dialogue) return;
  const bar = DIALOGUE_BAR;
  ctx.fillStyle = PALETTE.dialogueBack;
  roundRect(ctx, bar.x, bar.y, bar.width, bar.height, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 196, 122, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.dialogueGold;
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText(state.dialogue.speaker, bar.x + 18, bar.y + 22);
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = 'italic 21px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, bar.width - 130);
  ctx.fillText(lines[0] ?? '', bar.x + 108, bar.y + 24);
  if (lines[1]) ctx.fillText(lines[1], bar.x + 108, bar.y + 48);
  // A small "click to continue" hint while the story is mid-chain.
  ctx.fillStyle = 'rgba(242, 234, 216, 0.55)';
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText('click something to answer her', bar.x + bar.width - 208, bar.y + 48);
}

function drawInventoryStrip(ctx, state) {
  const bar = INVENTORY_BAR;
  const g = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.height);
  g.addColorStop(0, '#3a2c20');
  g.addColorStop(1, '#241a12');
  ctx.fillStyle = g;
  ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
  ctx.fillStyle = 'rgba(232, 196, 122, 0.35)';
  ctx.fillRect(bar.x, bar.y, bar.width, 2);
  ctx.fillStyle = PALETTE.dialogueGold;
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText('PACK', 24, bar.y + 36);
  const contents = inventoryContents(state);
  for (let i = 0; i < INVENTORY_SLOTS.length; i += 1) {
    const slot = INVENTORY_SLOTS[i];
    const itemId = contents[i];
    const used = itemId ? isUsed(state, itemId) : false;
    ctx.fillStyle = itemId ? 'rgba(232, 196, 122, 0.16)' : 'rgba(0, 0, 0, 0.3)';
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === itemId && itemId ? PALETTE.dialogueGold : 'rgba(232, 196, 122, 0.5)';
    ctx.lineWidth = state.selected === itemId && itemId ? 3 : 1.5;
    ctx.stroke();
    if (itemId === 'brass-key' || itemId === 'oil-can') {
      ctx.save();
      if (used) ctx.globalAlpha = 0.42;
      if (itemId === 'brass-key') drawBrassKeyIcon(ctx, slot.x + 8, slot.y + 9, 1.35);
      if (itemId === 'oil-can') drawOilCanIcon(ctx, slot.x + 10, slot.y + 10, 1.35);
      ctx.restore();
      if (used) {
        // Spent items stay in the pack, greyed, with a gold checkmark.
        ctx.fillStyle = PALETTE.dialogueGold;
        ctx.beginPath();
        ctx.arc(slot.x + slot.size - 8, slot.y + 8, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#241a12';
        ctx.font = '700 12px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', slot.x + slot.size - 8, slot.y + 9);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }
  }
  ctx.fillStyle = 'rgba(242, 234, 216, 0.8)';
  ctx.font = '14px Verdana, sans-serif';
  // The hint always matches the state: after the lamp is lit it is a
  // success line, never again a nudge to use the oil.
  const hint = state.lampLit
    ? 'The lamp burns bright — the light is back on the water.'
    : state.selected
      ? `holding: ${state.selected === 'brass-key' ? 'Brass Key' : 'Oil Can'} — click where it belongs`
      : 'click an object to pick it up, then click where it belongs';
  ctx.fillText(hint, 240, bar.y + 36);
}

/** The title, big enough to read when the screenshot shrinks to ~256px. */
function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(18, 14, 30, 0.55)';
  roundRect(ctx, 18, 14, 368, 56, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialogueGold;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText("The Keeper's Last Light", 30, 38);
  ctx.fillStyle = 'rgba(242, 234, 216, 0.8)';
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('a point-and-click story', 30, 60);
}

/**
 * The ending: a banner tucked into the top right, clear of the lighthouse,
 * and the one button that starts the story over. No hotspots, no hints,
 * no dialogue bar — the scene speaks for itself.
 */
function drawEnding(ctx) {
  ctx.fillStyle = 'rgba(18, 14, 30, 0.72)';
  roundRect(ctx, 740, 18, 520, 72, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueGold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.dialogueGold;
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ The light is back on the water ✦', 1000, 48);
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('The Keeper’s Last Light — thank you for playing', 1000, 72);
  ctx.textAlign = 'left';

  const b = REPLAY_BUTTON;
  ctx.fillStyle = 'rgba(18, 14, 30, 0.85)';
  roundRect(ctx, b.x, b.y, b.width, b.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueGold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.dialogueGold;
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▶ Play again', b.x + b.width / 2, b.y + b.height / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** Paint one whole frame: sky to sea to shore to keeper to UI. */
export function drawScene(ctx, state) {
  const t = state.time;
  drawSky(ctx, state);
  if (state.lampLit && !state.ending) {
    // The lit lamp warms the whole dusk a little.
    ctx.fillStyle = 'rgba(255, 200, 110, 0.08)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y);
  }
  drawSea(ctx, state, t);
  drawRocks(ctx);
  drawContactShadows(ctx);
  drawLighthouse(ctx, state);
  drawCrate(ctx, state);
  drawRowboat(ctx, state);
  drawKeeper(ctx, state, t);
  if (!state.ending) drawGulls(ctx, t);
  if (state.lampLit) drawBeam(ctx, state, t);
  if (state.ending) drawShip(ctx, state);
  drawHotspotMarkers(ctx, state, t);
  drawTitle(ctx);
  if (state.ending) {
    drawEnding(ctx);
  } else {
    drawDialogueBar(ctx, state);
    drawInventoryStrip(ctx, state);
  }
}
