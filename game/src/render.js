// Canvas painting: every scene, Nell, Captain Beak, the lamp, and the
// interface (dialogue box, inventory strip, hotspot labels, cursor verbs).
// All art is drawn here from shapes and gradients — no image files.
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  DIALOGUE_BOX,
  INVENTORY_BAR,
  INVENTORY_SLOT,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
  SCREEN_END,
  SCREEN_LOST,
  SCREEN_TITLE,
} from './config.js';
import { itemLabel } from './inventory.js';
import { isDialogueShowing, visibleDialogueText } from './dialogue.js';

export { SCREEN_END, SCREEN_LOST, SCREEN_TITLE };
export const SCREEN_PLAY = 'play';

/** Round-rectangle path helper, for panels and buttons. */
export function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function skyGradient(ctx, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 520);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  return gradient;
}

function drawStars(ctx, seed) {
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  let s = seed;
  for (let i = 0; i < 70; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = (s % 1280);
    s = (s * 16807) % 2147483647;
    const y = (s % 300);
    s = (s * 16807) % 2147483647;
    const r = 0.6 + (s % 10) / 10;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoon(ctx, x, y) {
  ctx.fillStyle = '#f5edd0';
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,205,160,0.7)';
  ctx.beginPath();
  ctx.arc(x - 10, y - 6, 7, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 10, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, y, horizon) {
  ctx.fillStyle = COLORS.sea;
  ctx.fillRect(0, y, CANVAS_WIDTH, CANVAS_HEIGHT - y);
  ctx.strokeStyle = 'rgba(180,210,235,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const waveY = y + 18 + i * 22;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 16) {
      const wave = Math.sin((x + i * 90) * 0.02) * 4;
      if (x === 0) ctx.moveTo(x, waveY + wave);
      else ctx.lineTo(x, waveY + wave);
    }
    ctx.stroke();
  }
  // The ship, small on the horizon, creeping toward the rocks.
  const shipX = 480 + horizon * 260;
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(shipX, y - 26, 110, 22);
  ctx.fillRect(shipX + 30, y - 52, 10, 28);
  ctx.fillRect(shipX + 70, y - 44, 8, 20);
  ctx.fillStyle = '#e8d9a0';
  ctx.fillRect(shipX + 12, y - 20, 8, 8);
  ctx.fillRect(shipX + 52, y - 20, 8, 8);
}

function drawLighthouseTower(ctx, x, baseY, height, lit) {
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY);
  ctx.lineTo(x - 22, baseY - height);
  ctx.lineTo(x + 22, baseY - height);
  ctx.lineTo(x + 34, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c2f26';
  ctx.fillRect(x - 30, baseY - height * 0.45, 60, 16);
  ctx.fillRect(x - 26, baseY - height * 0.75, 52, 14);
  // The lamp room at the top.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(x - 26, baseY - height - 34, 52, 36);
  if (lit) {
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x - 20, baseY - height - 30, 40, 26);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(x, baseY - height - 18);
    ctx.lineTo(x + 560, baseY - height - 90);
    ctx.lineTo(x + 560, baseY - height + 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(x - 20, baseY - height - 30, 40, 26);
  }
  ctx.fillStyle = '#8c2f26';
  ctx.beginPath();
  ctx.moveTo(x - 30, baseY - height - 34);
  ctx.lineTo(x, baseY - height - 52);
  ctx.lineTo(x + 30, baseY - height - 34);
  ctx.closePath();
  ctx.fill();
}

/** Nell, the apprentice keeper: yellow oilskin, red scarf, lamp in hand. */
export function drawNell(ctx, x, y, facing, bob, walking) {
  const bounce = walking ? Math.abs(Math.sin(bob)) * 4 : Math.sin(bob * 0.5) * 1.5;
  const top = y - bounce;
  ctx.save();
  ctx.translate(x, top);
  ctx.scale(facing, 1);
  // Legs and boots.
  ctx.fillStyle = '#3a2e22';
  const legSwing = walking ? Math.sin(bob) * 8 : 0;
  ctx.fillRect(-9 + legSwing, -34, 7, 30);
  ctx.fillRect(2 - legSwing, -34, 7, 30);
  ctx.fillStyle = '#1d1610';
  ctx.fillRect(-11 + legSwing, -6, 11, 6);
  ctx.fillRect(0 - legSwing, -6, 11, 6);
  // Yellow oilskin coat.
  ctx.fillStyle = '#e0a92e';
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(20, -30);
  ctx.lineTo(-20, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b9821a';
  ctx.fillRect(-20, -34, 40, 5);
  // Arm holding a small hand-lamp forward.
  ctx.fillStyle = '#e0a92e';
  ctx.fillRect(10, -74, 18, 8);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(32, -70, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5c14';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, -77, 12, 14);
  // Red scarf.
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-12, -84, 24, 9);
  ctx.fillRect(6, -80, 6, 16);
  // Head, hair, face.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, -100, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -100, 6, 14);
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.arc(5, -97, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Captain Beak, the seagull: white body, grey wings, orange beak, attitude. */
export function drawGull(ctx, x, y, mood, hop) {
  const bounce = Math.abs(Math.sin(hop * 2)) * 3;
  ctx.save();
  ctx.translate(x, y - bounce);
  // Post he perches on.
  ctx.fillStyle = '#4a3a26';
  ctx.fillRect(-6, 30, 12, 60);
  // Tail and body.
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 20, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-28, -4);
  ctx.lineTo(-46, -14);
  ctx.lineTo(-44, 2);
  ctx.closePath();
  ctx.fill();
  // Grey wing.
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath();
  ctx.ellipse(-4, -6, 22, 10, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath();
  ctx.arc(26, -18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(36, -22);
  ctx.lineTo(52, -16);
  ctx.lineTo(36, -12);
  ctx.closePath();
  ctx.fill();
  // Eye: narrowed when proud, round when fed and friendly.
  ctx.fillStyle = '#20242e';
  if (mood === 'proud') {
    ctx.fillRect(28, -22, 7, 2);
  } else {
    ctx.beginPath();
    ctx.arc(31, -21, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Little legs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, 18);
  ctx.lineTo(-8, 30);
  ctx.moveTo(8, 18);
  ctx.lineTo(8, 30);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotMarkers(ctx, spots, mouseX, mouseY, hovered) {
  for (const spot of spots) {
    const isHovered = hovered !== null && hovered !== undefined && hovered.id === spot.id;
    const cx = spot.rect.x + spot.rect.width / 2;
    const cy = spot.rect.y + spot.rect.height / 2;
    ctx.save();
    ctx.globalAlpha = isHovered ? 0.95 : 0.55;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = isHovered ? 3 : 2;
    const pulse = 1 + Math.sin(Date.now() / 350) * 0.08;
    ctx.beginPath();
    ctx.arc(cx, cy, 12 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (isHovered) {
      ctx.save();
      ctx.font = 'bold 15px Georgia, serif';
      const label = `${spot.verb} — ${spot.label}`;
      const width = ctx.measureText(label).width + 20;
      let lx = Math.max(8, Math.min(CANVAS_WIDTH - width - 8, mouseX + 14));
      const ly = Math.max(8, mouseY - 34);
      roundRect(ctx, lx, ly, width, 26, 6);
      ctx.fillStyle = 'rgba(12, 18, 32, 0.92)';
      ctx.fill();
      ctx.strokeStyle = COLORS.lampBrass;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = COLORS.text;
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 10, ly + 14);
      ctx.restore();
    }
  }
}

function drawCottage(ctx, world) {
  ctx.fillStyle = COLORS.cottageWall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 560);
  ctx.fillStyle = '#7d5a38';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 14);
  ctx.fillStyle = COLORS.cottageFloor;
  ctx.fillRect(0, 560, CANVAS_WIDTH, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 580; y < CANVAS_HEIGHT; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  // Window with rain and the dark sea beyond.
  ctx.fillStyle = '#101c30';
  ctx.fillRect(980, 180, 150, 130);
  ctx.fillStyle = '#274b6d';
  ctx.fillRect(988, 188, 134, 122);
  ctx.strokeStyle = 'rgba(200,220,240,0.5)';
  for (let i = 0; i < 8; i += 1) {
    const rx = 995 + i * 16;
    ctx.beginPath();
    ctx.moveTo(rx, 190);
    ctx.lineTo(rx - 6, 230);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 8;
  ctx.strokeRect(980, 180, 150, 130);
  ctx.beginPath();
  ctx.moveTo(1055, 180);
  ctx.lineTo(1055, 310);
  ctx.moveTo(980, 245);
  ctx.lineTo(1130, 245);
  ctx.stroke();
  // Fireplace with a low fire.
  ctx.fillStyle = '#5c5648';
  ctx.fillRect(60, 320, 110, 150);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(80, 380, 70, 90);
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(95, 470);
  ctx.quadraticCurveTo(105, 420, 115, 470);
  ctx.quadraticCurveTo(125, 435, 135, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.moveTo(105, 470);
  ctx.quadraticCurveTo(112, 445, 120, 470);
  ctx.closePath();
  ctx.fill();
  // Mantel with the matches.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(50, 300, 130, 20);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(180, 300, 70, 50);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(186, 306, 58, 26);
  ctx.fillStyle = '#20242e';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('MATCHES', 190, 322);
  // Table with logbook, drawer, oil can, cracker.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(280, 400, 560, 18);
  ctx.fillRect(300, 418, 14, 80);
  ctx.fillRect(806, 418, 14, 80);
  ctx.fillStyle = '#2c4a6b';
  ctx.fillRect(300, 330, 130, 70);
  ctx.fillStyle = '#e8ddc4';
  ctx.fillRect(308, 338, 114, 54);
  ctx.strokeStyle = '#7a6a4a';
  ctx.beginPath();
  ctx.moveTo(365, 338);
  ctx.lineTo(365, 392);
  ctx.stroke();
  ctx.fillStyle = '#20242e';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('LOG', 322, 360);
  ctx.fillText('BOOK', 378, 360);
  // Drawer under the table's right end.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(520, 360, 110, 80);
  ctx.fillStyle = '#7d5a38';
  ctx.fillRect(528, 368, 94, 64);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(575, 400, 7, 0, Math.PI * 2);
  ctx.fill();
  if (world.flags.drawerOpen) {
    ctx.fillStyle = '#2c1c10';
    ctx.fillRect(528, 368, 94, 20);
  }
  // Oil can.
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(700, 380, 80, 60);
  ctx.beginPath();
  ctx.moveTo(780, 390);
  ctx.lineTo(800, 370);
  ctx.lineTo(800, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a6f76';
  ctx.fillRect(720, 368, 30, 14);
  // Cracker plate.
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.ellipse(835, 420, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a05a';
  ctx.fillRect(812, 400, 46, 16);
  ctx.fillStyle = '#a87c3a';
  ctx.fillRect(824, 404, 4, 4);
  ctx.fillRect(840, 408, 4, 4);
  // Door to the cliff path.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(1130, 280, 100, 220);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(1140, 290, 80, 210);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1206, 400, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawCliff(ctx, world) {
  ctx.fillStyle = skyGradient(ctx, '#1b2a4a', '#4a5a7d');
  ctx.fillRect(0, 0, CANVAS_WIDTH, 420);
  drawStars(ctx, 12345);
  drawMoon(ctx, 1080, 90);
  // The lighthouse on the headland.
  drawLighthouseTower(ctx, 220, 430, 210, world.flags.lampLit);
  // Sea and ship.
  drawSea(ctx, 420, world.shipProgress);
  // Rocky cliff path.
  ctx.fillStyle = '#3d3a33';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 664);
  ctx.lineTo(1280, 664);
  ctx.lineTo(1280, 520);
  ctx.quadraticCurveTo(900, 470, 640, 500);
  ctx.quadraticCurveTo(300, 530, 0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#565248';
  ctx.beginPath();
  ctx.ellipse(300, 600, 90, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(700, 620, 110, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(1050, 600, 80, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lamp room door at the tower base, small enough to show the tower.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(190, 350, 60, 80);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(196, 356, 48, 74);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(238, 392, 4, 0, Math.PI * 2);
  ctx.fill();
  if (!world.flags.lampRoomUnlocked) {
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(212, 386, 12, 16);
    ctx.beginPath();
    ctx.arc(218, 383, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Captain Beak on his post.
  drawGull(ctx, world.gull.x, world.gull.y, world.gull.mood, world.gull.hop);
  // The crank, dropped on the path once the gull is fed.
  if (world.flags.gullFed && !world.flags.crankTaken) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(875, 480, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6d1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(875, 480);
    ctx.lineTo(905, 460);
    ctx.stroke();
  }
  // Cottage behind, to the left.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(40, 430, 120, 70);
  ctx.fillStyle = '#8c2f26';
  ctx.beginPath();
  ctx.moveTo(30, 432);
  ctx.lineTo(100, 390);
  ctx.lineTo(170, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(70, 455, 20, 20);
  ctx.fillRect(120, 455, 20, 20);
}

function drawLampRoom(ctx, world) {
  ctx.fillStyle = '#343845';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // A warm wall lantern, the room's only light until the lamp burns.
  ctx.save();
  const glow = ctx.createRadialGradient(430, 140, 4, 430, 140, 110);
  glow.addColorStop(0, 'rgba(255, 184, 77, 0.35)');
  glow.addColorStop(1, 'rgba(255, 184, 77, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(430, 140, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(420, 120, 20, 34);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.arc(430, 128, 8, 0, Math.PI * 2);
  ctx.fill();
  // Round windows with the night sea and the ship's lights.
  for (const wx of [150, 1100]) {
    ctx.fillStyle = '#101c30';
    ctx.beginPath();
    ctx.arc(wx, 230, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#274b6d';
    ctx.beginPath();
    ctx.arc(wx, 230, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(wx - 42, 238, 52, 10);
    ctx.fillRect(wx - 28, 224, 6, 14);
    ctx.fillStyle = '#e8d9a0';
    ctx.fillRect(wx - 34, 241, 5, 5);
    ctx.fillRect(wx - 12, 241, 5, 5);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(wx, 230, 80, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass floor ring and walls.
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(0, 560, CANVAS_WIDTH, 160);
  ctx.strokeStyle = 'rgba(201,162,39,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(CANVAS_WIDTH, 560);
  ctx.stroke();
  // Stairs down.
  ctx.fillStyle = '#22242c';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(80 + i * 8, 500 - i * 16, 130, 16);
  // The great lamp mechanism.
  const lit = world.flags.lampLit;
  ctx.fillStyle = '#6a6f76';
  ctx.fillRect(560, 480, 160, 40);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(580, 380, 120, 100);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(640, 330, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d1a';
  ctx.beginPath();
  ctx.arc(640, 330, 14, 0, Math.PI * 2);
  ctx.fill();
  // The lamp itself: a big Fresnel lens.
  ctx.save();
  ctx.translate(640, 190);
  if (lit) {
    ctx.shadowColor = '#ffe9a8';
    ctx.shadowBlur = 60;
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6470';
  ctx.beginPath();
  ctx.ellipse(0, 0, 90, 70, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = lit ? '#fff3c4' : '#8a8f96';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 30, 120);
    ctx.lineTo(640 + i * 30, 260);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(640, 190, 90, 70, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (lit) {
    // The beam sweeping out to sea.
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(640, 190);
    ctx.lineTo(1280, 60);
    ctx.lineTo(1280, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Oil sheen when oiled, crank handle when wound.
  if (world.flags.mechanismOiled) {
    ctx.fillStyle = 'rgba(60,40,10,0.8)';
    ctx.fillRect(580, 470, 120, 10);
  }
  if (world.flags.mechanismWound) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(700, 430);
    ctx.lineTo(740, 400);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(740, 400, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawInventoryIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oil') {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(6, 10, 26, 24);
    ctx.beginPath();
    ctx.moveTo(32, 14);
    ctx.lineTo(42, 6);
    ctx.lineTo(42, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a6f76';
    ctx.fillRect(14, 4, 12, 6);
  } else if (id === 'cracker') {
    ctx.fillStyle = '#d9a05a';
    ctx.fillRect(6, 12, 30, 18);
    ctx.fillStyle = '#a87c3a';
    ctx.fillRect(14, 18, 4, 4);
    ctx.fillRect(26, 22, 4, 4);
  } else if (id === 'key') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(16, 16, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 20);
    ctx.lineTo(40, 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(34, 26);
    ctx.lineTo(38, 32);
    ctx.moveTo(38, 30);
    ctx.lineTo(42, 36);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(6, 8, 30, 26);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(10, 12, 22, 14);
    ctx.fillStyle = '#20242e';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.fillText('MATCH', 11, 22);
  } else if (id === 'crank') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(16, 18, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 18);
    ctx.lineTo(36, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, 8, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventoryBar(ctx, inventory) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = COLORS.inventoryBg;
  ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
  ctx.fillStyle = COLORS.lampBrass;
  ctx.fillRect(bar.x, bar.y, bar.width, 2);
  ctx.fillStyle = COLORS.mutedText;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 16, bar.y + 28);
  const startX = 130;
  inventory.items.forEach((id, index) => {
    const x = startX + index * (INVENTORY_SLOT + 8);
    const y = bar.y + 2;
    const isSelected = inventory.selected === id;
    roundRect(ctx, x, y, INVENTORY_SLOT, INVENTORY_SLOT, 6);
    ctx.fillStyle = isSelected ? '#3a2f16' : '#1d2436';
    ctx.fill();
    ctx.strokeStyle = isSelected ? COLORS.lampBrass : '#4a5468';
    ctx.lineWidth = isSelected ? 3 : 1;
    ctx.stroke();
    drawInventoryIcon(ctx, id, x + 4, y + 6, INVENTORY_SLOT);
    ctx.fillStyle = COLORS.text;
    ctx.font = '11px Georgia, serif';
    ctx.fillText(itemLabel(id), x + 2, y + INVENTORY_SLOT - 8);
    if (isSelected) {
      ctx.fillStyle = COLORS.lampBrass;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText('USE', x + INVENTORY_SLOT - 26, y + 10);
    }
  });
  if (inventory.items.length === 0) {
    ctx.fillStyle = COLORS.mutedText;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Nothing yet — click things to pick them up.', startX, bar.y + 28);
  }
  if (inventory.selected) {
    ctx.fillStyle = COLORS.text;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`Using ${itemLabel(inventory.selected)} — click something to use it on.`, 620, bar.y + 28);
  }
}

function drawDialogueBox(ctx, dialogue) {
  if (!isDialogueShowing(dialogue)) return;
  const box = DIALOGUE_BOX;
  roundRect(ctx, box.x, box.y, box.width, box.height, 10);
  ctx.fillStyle = COLORS.dialogueBg;
  ctx.fill();
  ctx.strokeStyle = COLORS.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  const line = dialogue.current;
  ctx.fillStyle = COLORS.lampBrass;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, box.x + 18, box.y + 26);
  ctx.fillStyle = COLORS.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, visibleDialogueText(dialogue), box.x + 18, box.y + 52, box.width - 36, 22);
  ctx.fillStyle = COLORS.mutedText;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click / Enter ▸', box.x + box.width - 110, box.y + box.height - 12);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}

function drawShipTimer(ctx, world) {
  const x = 460;
  const y = 14;
  const width = 360;
  ctx.fillStyle = 'rgba(12, 18, 32, 0.8)';
  roundRect(ctx, x - 10, y - 4, width + 20, 30, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.mutedText;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('THE SHIP', x, y + 14);
  ctx.fillStyle = '#3a2f16';
  ctx.fillRect(x + 70, y + 4, width - 70, 12);
  const danger = world.shipProgress > 0.75;
  ctx.fillStyle = danger ? '#c0392b' : '#c9a227';
  ctx.fillRect(x + 70, y + 4, (width - 70) * world.shipProgress, 12);
  ctx.fillStyle = COLORS.text;
  ctx.font = '12px Georgia, serif';
  const left = Math.max(0, Math.ceil(360 - world.elapsed));
  ctx.fillText(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, x + width - 34, y + 14);
}

function drawTitleScreen(ctx, world) {
  drawCottage(ctx, world);
  ctx.fillStyle = 'rgba(8, 12, 24, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Lighthouse Keeper\u2019s', 640, 190);
  ctx.fillText('Last Letter', 640, 250);
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lamp, one gull, and one ship.', 640, 300);
  ctx.fillStyle = COLORS.lampBrass;
  ctx.font = 'bold 22px Georgia, serif';
  const pulse = 0.7 + Math.sin(Date.now() / 400) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillText('— Click to begin —', 640, 360);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.mutedText;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click to walk. Click hotspots to look, talk, take and use.', 640, 400);
  ctx.fillText('Esc pauses · M mutes · 1–9 picks an inventory item', 640, 424);
  ctx.textAlign = 'left';
}

function drawEndScreen(ctx, world, inventory, score, timeText) {
  drawCliff(ctx, world);
  drawNell(ctx, world.nell.x, world.nell.y, world.nell.facing, world.nell.bob, false);
  // The beam sweeps out from the lit tower across the sea.
  ctx.save();
  const beam = ctx.createLinearGradient(220, 200, 1280, 210);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0.12)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(220, 192);
  ctx.lineTo(1280, 150);
  ctx.lineTo(1280, 270);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(8, 12, 24, 0.35)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('The lamp burns again.', 640, 100);
  ctx.fillStyle = COLORS.text;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The ship turns away from the rocks, safe in the light.', 640, 146);
  ctx.fillText('Nell reads the last letter aloud — and smiles.', 640, 176);
  ctx.fillStyle = COLORS.lampBrass;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`Score ${score}   ·   Time ${timeText}`, 640, 232);
  ctx.fillStyle = COLORS.mutedText;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click to play again.', 640, 266);
  ctx.textAlign = 'left';
}

function drawLostScreen(ctx, world) {
  drawCliff(ctx, world);
  ctx.fillStyle = 'rgba(8, 12, 24, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8a0a0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The ship struck the rocks.', 640, 220);
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The lamp stayed dark too long. The keeper\u2019s letter waits.', 640, 264);
  ctx.fillStyle = COLORS.mutedText;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click to try again — faster this time.', 640, 310);
  ctx.textAlign = 'left';
}

/**
 * Draw one frame: the scene, Nell, the gull, markers, the ship timer, the
 * dialogue box and the inventory strip. `view` carries the screen and the
 * hovered hotspot for the cursor label.
 */
export function drawFrame(ctx, world, dialogue, inventory, view) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (view.screen === SCREEN_TITLE) {
    drawTitleScreen(ctx, world);
    drawNell(ctx, world.nell.x, world.nell.y, world.nell.facing, world.nell.bob, false);
  } else if (view.screen === SCREEN_END) {
    drawEndScreen(ctx, world, inventory, view.score, view.timeText);
  } else if (view.screen === SCREEN_LOST) {
    drawLostScreen(ctx, world);
  } else if (world.scene === SCENE_COTTAGE) {
    drawCottage(ctx, world);
    drawNell(ctx, world.nell.x, world.nell.y, world.nell.facing, world.nell.bob, world.nell.walking);
  } else if (world.scene === SCENE_CLIFF) {
    drawCliff(ctx, world);
    drawNell(ctx, world.nell.x, world.nell.y, world.nell.facing, world.nell.bob, world.nell.walking);
  } else {
    drawLampRoom(ctx, world);
    drawNell(ctx, world.nell.x, world.nell.y, world.nell.facing, world.nell.bob, world.nell.walking);
  }
  if (view.screen === SCREEN_PLAY) {
    drawHotspotMarkers(ctx, view.spots, view.mouseX, view.mouseY, view.hovered);
    drawShipTimer(ctx, world);
  }
  drawDialogueBox(ctx, dialogue);
  drawInventoryBar(ctx, inventory);
}
