// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin filled
// with the backdrop colour. Every figure is drawn from flat canvas shapes: a
// running turkey, the chasing farmer, the farmyard, the barn and the kitchen,
// their ovens, knives, pots and haystacks, in one warm autumn palette.
import { FIELD, FONT, LIVES, PALETTE, PX_PER_METRE, STAGES, ESCAPE_DISTANCE } from './config.js';
import {
  KIND_BALE, KIND_CORN, KIND_DRUMSTICK, KIND_FALLING, KIND_HAYSTACK,
  KIND_KNIFE, KIND_OVEN, KIND_POT,
} from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER_CAUGHT = 'over-caught';
export const SCREEN_OVER_ESCAPED = 'over-escaped';

const PANEL = { width: 640, top: 150, line: 34, bottom: 76 };
const HEART_SIZE = 22;
const HEART_GAP = 8;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const distanceLabel = cachedLabel('');
  const stageLabel = cachedLabel('');
  const finalScoreLabel = cachedLabel('Score ');
  const finalDistanceLabel = cachedLabel('Distance ');
  const bestLabel = cachedLabel('Best ');
  let lastStage = -1;
  let stageChangedAt = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, baseline = 'alphabetic') {
    if (!fonts.has(size)) fonts.set(size, `bold ${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = baseline;
    context.fillText(value, x, y);
  }

  // --- The turkey, drawn in profile, running to the right. ---
  function drawTurkey(player, runPhase, hidden) {
    const cx = player.x + player.width / 2;
    const base = player.y + player.height;
    const sliding = player.height < 50;
    const legSwing = Math.sin(runPhase * 2) * 10;
    // A soft shadow on the ground, so the turkey reads against the brown field.
    context.fillStyle = 'rgba(0, 0, 0, 0.3)';
    context.beginPath();
    context.ellipse(cx, FIELD.groundY + 6, 34, 6, 0, 0, Math.PI * 2);
    context.fill();
    // Legs: two thin legs stepping, tucked when jumping, folded when sliding.
    context.strokeStyle = '#e8a33c';
    context.lineWidth = 5;
    context.lineCap = 'round';
    if (player.jumping) {
      context.beginPath();
      context.moveTo(cx - 8, base - 6);
      context.lineTo(cx - 14, base + 10);
      context.moveTo(cx + 8, base - 6);
      context.lineTo(cx + 16, base + 8);
      context.stroke();
    } else if (!sliding) {
      context.beginPath();
      context.moveTo(cx - 8, base - 6);
      context.lineTo(cx - 8 + legSwing, base + 12);
      context.moveTo(cx + 8, base - 6);
      context.lineTo(cx + 8 - legSwing, base + 12);
      context.stroke();
    }
    // Tail fan: four feathers fanning up behind, each edged dark so the fan
    // reads against the sky and the ground alike.
    for (let index = 0; index < 4; index += 1) {
      context.fillStyle = PALETTE.tail[index];
      context.beginPath();
      const spread = (index - 1.5) * 0.42;
      context.ellipse(cx - 26, base - 26, 30, 13, spread, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#4a2c14';
      context.lineWidth = 2;
      context.stroke();
    }
    // Body and belly, edged dark so the turkey never melts into the field.
    context.fillStyle = PALETTE.turkeyBody;
    context.beginPath();
    context.ellipse(cx, base - 22, 30, sliding ? 15 : 24, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#4a2c14';
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = PALETTE.turkeyBelly;
    context.beginPath();
    context.ellipse(cx + 6, base - 16, 18, sliding ? 10 : 15, 0, 0, Math.PI * 2);
    context.fill();
    // Wing.
    context.fillStyle = '#6e3f22';
    context.beginPath();
    context.ellipse(cx - 2, base - 22, 16, 9, -0.3 + Math.sin(runPhase * 2) * 0.12, 0, Math.PI * 2);
    context.fill();
    if (!sliding) {
      // Head, beak and wattle, held high while running.
      context.fillStyle = PALETTE.head;
      context.beginPath();
      context.arc(cx + 24, base - 48, 11, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.beak;
      context.beginPath();
      context.moveTo(cx + 33, base - 50);
      context.lineTo(cx + 46, base - 45);
      context.lineTo(cx + 33, base - 42);
      context.closePath();
      context.fill();
      context.fillStyle = PALETTE.wattle;
      context.beginPath();
      context.ellipse(cx + 30, base - 36, 4, 7, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#222';
      context.beginPath();
      context.arc(cx + 27, base - 51, 2, 0, Math.PI * 2);
      context.fill();
    }
    if (hidden) {
      // A few straws over the turkey: it is hiding in the haystack.
      context.strokeStyle = PALETTE.hay;
      context.lineWidth = 3;
      for (let index = 0; index < 3; index += 1) {
        context.beginPath();
        context.moveTo(cx - 16 + index * 14, base - 34);
        context.lineTo(cx - 12 + index * 14, base - 48);
        context.stroke();
      }
    }
  }

  // --- The farmer, chasing from the left in overalls and a straw hat. ---
  function drawFarmer(farmer, runPhase) {
    if (farmer.x < -120) return;
    const base = FIELD.groundY;
    const cx = farmer.x + 40;
    const legSwing = Math.sin(runPhase * 2.4) * 12;
    const searching = farmer.mode === 'search';
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 6, base - 34);
    context.lineTo(cx - 6 + (searching ? 0 : legSwing), base);
    context.moveTo(cx + 6, base - 34);
    context.lineTo(cx + 6 - (searching ? 0 : legSwing), base);
    context.stroke();
    // Overalls and shirt.
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(cx - 14, base - 66, 28, 34);
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(cx - 16, base - 88, 32, 26);
    // One arm pumping, or shading his eyes while he searches.
    context.strokeStyle = PALETTE.farmerShirt;
    context.lineWidth = 6;
    context.beginPath();
    if (searching) {
      context.moveTo(cx + 10, base - 84);
      context.lineTo(cx + 26, base - 98);
    } else {
      context.moveTo(cx + 14, base - 84);
      context.lineTo(cx + 26 + legSwing * 0.5, base - 62);
    }
    context.stroke();
    // Head, moustache and straw hat.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx + 4, base - 98, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#4a3226';
    context.fillRect(cx + 8, base - 94, 14, 4);
    context.fillStyle = PALETTE.farmerHat;
    context.beginPath();
    context.ellipse(cx + 4, base - 108, 24, 6, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(cx - 8, base - 122, 24, 12);
    if (farmer.mode === 'close') {
      text('!', cx + 44, base - 132, 40, '#ff5a3c', 'center');
    } else if (searching) {
      text('?', cx + 44, base - 132, 36, PALETTE.text, 'center');
    }
  }

  function drawKnife(item) {
    context.save();
    context.translate(item.x + item.width / 2, item.y + item.height / 2);
    context.rotate(-0.12);
    context.fillStyle = PALETTE.handle;
    context.fillRect(-item.width * 0.42, -item.height / 2, item.width * 0.22, item.height * 0.34);
    context.fillStyle = PALETTE.knife;
    context.beginPath();
    context.moveTo(-item.width * 0.2, -item.height * 0.16);
    context.lineTo(item.width * 0.42, -item.height * 0.16);
    context.lineTo(item.width * 0.1, item.height / 2);
    context.lineTo(-item.width * 0.2, item.height / 2);
    context.closePath();
    context.fill();
    context.strokeStyle = PALETTE.knifeEdge;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(item.width * 0.42, -item.height * 0.16);
    context.lineTo(item.width * 0.1, item.height / 2);
    context.stroke();
    context.restore();
  }

  function drawPot(item) {
    // A pot hanging from a chain above: slide under it.
    context.strokeStyle = '#2b2b2b';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(item.x + item.width / 2, 0);
    context.lineTo(item.x + item.width / 2, item.y);
    context.stroke();
    context.fillStyle = PALETTE.pot;
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#2b2b2b';
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + 8, item.width / 2 - 4, 8, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawOven(item) {
    context.fillStyle = PALETTE.oven;
    context.fillRect(item.x, item.y, item.width, item.height);
    context.fillStyle = '#22252a';
    context.fillRect(item.x + 10, item.y + 16, item.width - 20, item.height - 26);
    context.fillStyle = '#ff8c42';
    context.fillRect(item.x + 14, item.y + 20, item.width - 28, 6);
    for (let index = 0; index < 3; index += 1) {
      context.fillStyle = '#c9ced6';
      context.beginPath();
      context.arc(item.x + 22 + index * 26, item.y + 8, 4, 0, Math.PI * 2);
      context.fill();
    }
    if (item.flame === 1) {
      // The flame jet, firing out of the top: 55 px above the oven's body.
      context.fillStyle = PALETTE.ovenFire;
      context.beginPath();
      context.moveTo(item.x + 12, item.y);
      context.quadraticCurveTo(item.x + item.width / 2, item.y - 66, item.x + item.width - 12, item.y);
      context.closePath();
      context.fill();
      context.fillStyle = PALETTE.ovenFlame;
      context.beginPath();
      context.moveTo(item.x + 26, item.y);
      context.quadraticCurveTo(item.x + item.width / 2, item.y - 40, item.x + item.width - 26, item.y);
      context.closePath();
      context.fill();
    } else if (item.timer < 0.6) {
      // Telegraph: the oven glows and smokes just before it fires.
      context.fillStyle = 'rgba(255, 123, 47, 0.35)';
      context.fillRect(item.x - 4, item.y - 14, item.width + 8, 14);
      text('!', item.x + item.width / 2, item.y - 20, 30, PALETTE.ovenFlame, 'center');
    }
  }

  function drawBale(item) {
    context.fillStyle = PALETTE.bale;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#a67c2e';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 - 10, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 4, 0, Math.PI * 2);
    context.stroke();
  }

  function drawHaystack(item) {
    context.fillStyle = PALETTE.hay;
    context.beginPath();
    context.moveTo(item.x, item.y + item.height);
    context.quadraticCurveTo(item.x + item.width / 2, item.y - 34, item.x + item.width, item.y + item.height);
    context.closePath();
    context.fill();
    context.strokeStyle = '#c9a13b';
    context.lineWidth = 3;
    for (let index = 0; index < 5; index += 1) {
      const x = item.x + 18 + index * 26;
      context.beginPath();
      context.moveTo(x, item.y + item.height - 8);
      context.lineTo(x + 8, item.y + 6);
      context.stroke();
    }
    text('HIDE!', item.x + item.width / 2, item.y - 12, 20, PALETTE.text, 'center');
  }

  function drawCorn(item) {
    context.fillStyle = '#3f7a2e';
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height + 2, 8, 10, 0.4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.corn;
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height / 2, 9, 12, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#d9a41f';
    for (let index = -1; index <= 1; index += 1) {
      context.fillRect(item.x + item.width / 2 + index * 5 - 1, item.y + 4, 2, item.height - 8);
    }
  }

  function drawDrumstick(item) {
    context.fillStyle = PALETTE.drumstick;
    context.beginPath();
    context.ellipse(item.x + item.width / 2 - 4, item.y + item.height / 2, 16, 13, -0.4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#f3e5c8';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(item.x + item.width - 12, item.y + item.height / 2 + 4);
    context.lineTo(item.x + item.width + 4, item.y + item.height / 2 + 12);
    context.stroke();
    context.fillStyle = '#f3e5c8';
    context.beginPath();
    context.arc(item.x + item.width + 6, item.y + item.height / 2 + 14, 5, 0, Math.PI * 2);
    context.fill();
  }

  function drawField(state, elapsed) {
    const stage = STAGES[state.stage];
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, stage.skyTop);
    gradient.addColorStop(0.7, stage.sky);
    gradient.addColorStop(1, stage.ground);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // A low autumn sun and a few drifting clouds.
    context.fillStyle = '#ffe9a8';
    context.beginPath();
    context.arc(1060, 110, 46, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(255, 243, 224, 0.75)';
    for (let index = 0; index < 3; index += 1) {
      const cx = ((index * 430 + elapsed * 12) % (FIELD.width + 300)) - 150;
      const cy = 70 + index * 52;
      context.beginPath();
      context.ellipse(cx, cy, 70, 18, 0, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.ellipse(cx + 40, cy + 6, 50, 14, 0, 0, Math.PI * 2);
      context.fill();
    }
    // Distant barn and trees, scrolling slowly.
    const far = (state.distance * 0.25) % 320;
    context.fillStyle = 'rgba(90, 50, 25, 0.55)';
    for (let index = -1; index < 5; index += 1) {
      const x = index * 320 - far;
      context.fillRect(x, 430, 120, 90);
      context.beginPath();
      context.moveTo(x - 10, 430);
      context.lineTo(x + 60, 380);
      context.lineTo(x + 130, 430);
      context.closePath();
      context.fill();
      context.beginPath();
      context.arc(x + 190, 470, 42, 0, Math.PI * 2);
      context.fill();
      context.fillRect(x + 186, 470, 8, 50);
    }
    // The ground and the fence posts rushing past.
    context.fillStyle = stage.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = stage.grass;
    context.fillRect(0, FIELD.groundY, FIELD.width, 10);
    const near = state.distance % 140;
    context.fillStyle = '#5d3a1a';
    for (let index = -1; index < 10; index += 1) {
      const x = index * 140 - near;
      context.fillRect(x, FIELD.groundY - 44, 10, 44);
    }
    context.fillRect(0, FIELD.groundY - 34, FIELD.width, 6);
    // Falling autumn leaves.
    for (let index = 0; index < 14; index += 1) {
      const fall = (elapsed * (24 + index * 3) + index * 137) % 760;
      const sway = Math.sin(elapsed * 1.4 + index * 2.1) * 26;
      const x = (index * 173 + elapsed * 18) % (FIELD.width + 60) - 30 + sway;
      context.fillStyle = PALETTE.leaf[index % PALETTE.leaf.length];
      context.save();
      context.translate(x, fall - 40);
      context.rotate(Math.sin(elapsed + index) * 0.9);
      context.fillRect(-5, -3, 10, 6);
      context.restore();
    }
    // The forest gate at the end of the kitchen: the escape, waiting.
    if (state.metres > 1380) {
      const gateX = FIELD.width - (state.metres - 1380) * PX_PER_METRE * 0.4 - 120;
      if (gateX > -200 && gateX < FIELD.width + 100) {
        context.fillStyle = '#2e5d33';
        context.fillRect(gateX, FIELD.groundY - 190, 16, 190);
        context.fillRect(gateX + 104, FIELD.groundY - 190, 16, 190);
        context.fillStyle = '#3f7a2e';
        context.fillRect(gateX - 10, FIELD.groundY - 200, 140, 22);
        text('FOREST', gateX + 60, FIELD.groundY - 208, 22, '#e9f5d0', 'center');
      }
    }
    // Everything the world holds, back to front.
    for (let index = 0; index < state.things.length; index += 1) {
      const thing = state.things[index];
      if (!thing.active) continue;
      if (thing.kind === KIND_FALLING && thing.timer > 0) {
        // Telegraph: a shadow and a glint where the knife will land.
        context.fillStyle = 'rgba(0, 0, 0, 0.35)';
        context.beginPath();
        context.ellipse(thing.x + thing.width / 2, FIELD.groundY + 4, 26, 6, 0, 0, Math.PI * 2);
        context.fill();
        text('!', thing.x + thing.width / 2, FIELD.groundY - 96, 28, '#ff5a3c', 'center');
      }
      if (thing.kind === KIND_CORN) drawCorn(thing);
      else if (thing.kind === KIND_DRUMSTICK) drawDrumstick(thing);
      else if (thing.kind === KIND_KNIFE || thing.kind === KIND_FALLING) drawKnife(thing);
      else if (thing.kind === KIND_POT) drawPot(thing);
      else if (thing.kind === KIND_OVEN) drawOven(thing);
      else if (thing.kind === KIND_BALE) drawBale(thing);
      else if (thing.kind === KIND_HAYSTACK) drawHaystack(thing);
    }
    const runPhase = state.elapsed * 9;
    drawFarmer(state.farmer, runPhase);
    const player = state.player;
    if (player.invulnerable === 0 || Math.floor(player.invulnerable * 10) % 2 === 1) {
      drawTurkey(player, runPhase, state.hidden);
    }
  }

  function drawHeart(x, y, filled) {
    context.fillStyle = filled ? PALETTE.heart : PALETTE.heartEmpty;
    context.beginPath();
    context.moveTo(x, y + 6);
    context.bezierCurveTo(x - 12, y - 6, x - 4, y - 14, x, y - 6);
    context.bezierCurveTo(x + 4, y - 14, x + 12, y - 6, x, y + 6);
    context.fill();
  }

  function drawHud(state, muted) {
    // A dark strip behind the top HUD, so score, stage and lives read over any cloud.
    context.fillStyle = 'rgba(43, 26, 18, 0.45)';
    context.fillRect(0, 0, FIELD.width, 92);
    const stage = STAGES[state.stage];
    text(scoreLabel(state.score), 24, 34, 28, PALETTE.text, 'left', 'top');
    text(distanceLabel(`${Math.floor(state.metres)} m / ${ESCAPE_DISTANCE} m`), 24, 66, 20, PALETTE.muted, 'left', 'top');
    // The stage and the run's progress bar, centre top.
    text(stageLabel(stage.name), FIELD.width / 2, 34, 26, PALETTE.text, 'center', 'top');
    const barWidth = 320;
    const barX = FIELD.width / 2 - barWidth / 2;
    context.fillStyle = 'rgba(0, 0, 0, 0.4)';
    context.fillRect(barX, 62, barWidth, 10);
    context.fillStyle = PALETTE.corn;
    context.fillRect(barX, 62, barWidth * Math.min(1, state.metres / ESCAPE_DISTANCE), 10);
    text('FARM', barX - 8, 66, 14, PALETTE.muted, 'right', 'top');
    text('FOREST', barX + barWidth + 8, 66, 14, PALETTE.muted, 'left', 'top');
    // Lives as hearts, top right.
    const firstHeart = FIELD.width - 24 - LIVES * (HEART_SIZE + HEART_GAP) + HEART_GAP;
    for (let life = 0; life < LIVES; life += 1) {
      drawHeart(firstHeart + life * (HEART_SIZE + HEART_GAP) + HEART_SIZE / 2, 34, life < state.lives);
    }
    // The farmer's pursuit bar, bottom left: how close dinner is.
    const pursuitWidth = 220;
    context.fillStyle = 'rgba(0, 0, 0, 0.45)';
    context.fillRect(24, FIELD.height - 44, pursuitWidth, 18);
    const pursuitColour = state.pursuit >= 70 ? '#ff5a3c' : state.pursuit >= 45 ? '#f4a261' : '#e9c46a';
    context.fillStyle = pursuitColour;
    context.fillRect(24, FIELD.height - 44, pursuitWidth * (state.pursuit / 100), 18);
    context.strokeStyle = PALETTE.text;
    context.lineWidth = 2;
    context.strokeRect(24, FIELD.height - 44, pursuitWidth, 18);
    text(state.hidden ? 'HIDDEN — the farmer is searching!' : 'FARMER', 24 + pursuitWidth + 12, FIELD.height - 28, 18, state.hidden ? '#9be15d' : PALETTE.text, 'left', 'top');
    text(muted ? 'M: sound off' : 'M: mute', FIELD.width - 24, FIELD.height - 28, 16, PALETTE.muted, 'right', 'top');
  }

  function drawBanner(state) {
    if (state.stage !== lastStage) {
      lastStage = state.stage;
      stageChangedAt = state.elapsed;
    }
    // The banner lives on game time, not on draw calls: a staged screenshot
    // taken long after the stage began shows no banner.
    const age = state.elapsed - stageChangedAt;
    if (age < 2.2) {
      const alpha = Math.min(1, 2.2 - age);
      context.save();
      context.globalAlpha = alpha;
      text(STAGES[state.stage].name, FIELD.width / 2, 240, 54, PALETTE.text, 'center');
      text(state.stage === 0 ? 'Run, turkey, run!' : state.stage === 1 ? 'Through the barn — mind the pots!' : 'The kitchen! Dodge the oven!', FIELD.width / 2, 282, 24, PALETTE.muted, 'center');
      context.restore();
    }
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 48, PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 40, 24, PALETTE.corn, 'center');
  }

  const TITLE_LINES = [
    'The farmer wants you for Thanksgiving dinner.',
    'Run 1500 m to the forest. Jump the knives, slide',
    'under the pots, dodge the oven — and hide in the',
    'haystacks when he gets too close.',
    'Space / click: jump    ↓ : slide    P: pause    M: mute',
    '',
  ];
  const PAUSED_LINES = ['The knives will wait for you.'];
  const CAUGHT_LINES = ['', '', 'The farmer got his Thanksgiving dinner.'];
  const ESCAPED_LINES = ['', '', 'You made it to the forest. Happy Thanksgiving!'];

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, muted) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawField(state, state.elapsed);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[5] = bestLabel(best);
      drawPanel('GOBBLE DASH', TITLE_LINES, 'Press Space or click to run');
      return;
    }
    drawHud(state, muted);
    if (screen === SCREEN_PLAY) drawBanner(state);
    else if (screen === SCREEN_PAUSED) drawPanel('Paused', PAUSED_LINES, 'Press P to keep running');
    else if (screen === SCREEN_OVER_CAUGHT) {
      CAUGHT_LINES[0] = finalScoreLabel(state.score);
      CAUGHT_LINES[1] = finalDistanceLabel(`${Math.floor(state.metres)} m`);
      drawPanel('CAUGHT!', CAUGHT_LINES, 'Press Space or click to run again');
    } else if (screen === SCREEN_OVER_ESCAPED) {
      ESCAPED_LINES[0] = finalScoreLabel(state.score);
      ESCAPED_LINES[1] = finalDistanceLabel(`${Math.floor(state.metres)} m`);
      drawPanel('ESCAPED!', ESCAPED_LINES, 'Press Space or click to run again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
