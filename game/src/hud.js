// The heads-up display: score, distance and stage across the top with
// Gravy's marker riding the run's progress bar, lives as hearts, the corn
// tally, and the farmer's pursuit bar along the bottom — who he is, how
// many pixels of daylight are left, and what he is doing about it — plus
// the banner that names each stage as the run enters it, and the floating
// score popups that burst over the turkey where a pickup lands.
import { ESCAPE_DISTANCE, FIELD, FONT, LIVES, PALETTE, PX_PER_METRE, STAGES } from './config.js';
import { FARMER_NAME, TURKEY_NAME } from './voice.js';

export function cachedLabel(prefix) {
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

const HEART_SIZE = 22;
const HEART_GAP = 8;

export function createHud(pen, deps) {
  const { context, text } = pen;
  const { drawCorn } = deps;
  const scoreLabel = cachedLabel('Score ');
  const distanceLabel = cachedLabel('');
  const stageLabel = cachedLabel('');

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
    // Stage ticks on the bar, and Gravy's own marker riding it: his head,
    // beak and name, so the bar reads as a road he is actually on.
    context.fillStyle = 'rgba(255, 243, 224, 0.75)';
    context.fillRect(barX + barWidth / 3, 60, 2, 14);
    context.fillRect(barX + (barWidth * 2) / 3, 60, 2, 14);
    const markerX = barX + barWidth * Math.min(1, state.metres / ESCAPE_DISTANCE);
    context.fillStyle = PALETTE.head;
    context.beginPath();
    context.arc(markerX, 67, 6, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#4a2c14';
    context.lineWidth = 1.5;
    context.stroke();
    context.fillStyle = PALETTE.beak;
    context.beginPath();
    context.moveTo(markerX + 5, 65);
    context.lineTo(markerX + 11, 67);
    context.lineTo(markerX + 5, 70);
    context.closePath();
    context.fill();
    text(TURKEY_NAME.toUpperCase(), Math.max(barX + 20, Math.min(barX + barWidth - 20, markerX)), 78, 11, PALETTE.muted, 'center', 'top');
    // Lives as hearts, top right.
    const firstHeart = FIELD.width - 24 - LIVES * (HEART_SIZE + HEART_GAP) + HEART_GAP;
    for (let life = 0; life < LIVES; life += 1) {
      drawHeart(firstHeart + life * (HEART_SIZE + HEART_GAP) + HEART_SIZE / 2, 34, life < state.lives);
    }
    // Corn gathered, counted beside the hearts: a cob and its tally.
    drawCorn({ x: firstHeart - 40, y: 14, width: 22, height: 22 });
    text(`x ${state.cornStreak}`, firstHeart - 48, 24, 22, PALETTE.text, 'right', 'top');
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
    // The pursuit, quantified: who he is, how many pixels of daylight are
    // left, and what he is doing about it.
    let farmerStatus;
    if (state.hidden) {
      farmerStatus = `${FARMER_NAME} · SEARCHING`;
    } else {
      const gap = Math.max(0, Math.round(state.player.x - (state.farmer.x + 76)));
      farmerStatus = `${FARMER_NAME} ${gap} px · ${state.farmer.mode === 'close' ? 'ON YOUR TAIL' : 'HUNTING'}`;
    }
    text(farmerStatus, 24 + pursuitWidth + 12, FIELD.height - 28, 18, state.hidden ? '#9be15d' : PALETTE.text, 'left', 'top');
    text(muted ? 'M: sound off' : 'M: mute', FIELD.width - 24, FIELD.height - 28, 16, PALETTE.muted, 'right', 'top');
  }

  // --- Floating score popups: "+10" over the corn, "+50" over the
  // drumstick, "+100" at a stage gate — each bursting out of the pickup
  // spot, rising and fading inside a second. The renderer spots them by
  // watching the score change between frames; a staged scene can also
  // pin one to the state (state.__stagedPopup) so its frozen frame keeps
  // the burst it earned on the way there. ---
  const POPUP_LIFE = 1.0;
  let popupBaseline = null;
  const popups = [];

  function notePopups(state) {
    if (popupBaseline === null || state.score < popupBaseline) {
      popupBaseline = state.score;
      popups.length = 0;
      return;
    }
    if (state.score > popupBaseline) {
      const gained = state.score - popupBaseline;
      popups.push({
        x: state.player.x + state.player.width / 2 + 16,
        y: state.player.y - 18,
        label: `+${gained}`,
        big: gained >= 50,
        born: state.elapsed,
      });
      popupBaseline = state.score;
    }
  }

  function drawOnePopup(x, y, label, big, age) {
    const rise = age * 38;
    const alpha = Math.max(0, 1 - age / POPUP_LIFE);
    // The burst: crumbs of gold still flying in the first half-second.
    if (age < 0.45) {
      context.fillStyle = `rgba(242, 201, 76, ${(0.9 * (1 - age / 0.45)).toFixed(3)})`;
      for (let index = 0; index < 7; index += 1) {
        const angle = (index / 7) * Math.PI * 2 + 0.4;
        const radius = 8 + age * 62;
        context.beginPath();
        context.arc(x + Math.cos(angle) * radius, y - rise + Math.sin(angle) * radius * 0.7, 3.2 - age * 3, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.save();
    context.globalAlpha = alpha;
    const size = big ? 30 : 23;
    context.font = `bold ${size}px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.lineWidth = 5;
    context.strokeStyle = 'rgba(43, 26, 18, 0.85)';
    context.strokeText(label, x, y - rise);
    context.fillStyle = big ? '#ffd94d' : PALETTE.corn;
    context.fillText(label, x, y - rise);
    context.restore();
  }

  function drawPopups(state) {
    for (let index = popups.length - 1; index >= 0; index -= 1) {
      const popup = popups[index];
      const age = state.elapsed - popup.born;
      if (age > POPUP_LIFE) {
        popups.splice(index, 1);
        continue;
      }
      drawOnePopup(popup.x, popup.y, popup.label, popup.big, Math.max(0, age));
    }
    // A staged scene's pinned popup: drawn at its recorded age every time.
    const staged = state.__stagedPopup;
    if (staged) drawOnePopup(staged.x, staged.y, staged.label, staged.big, staged.age);
  }

  function drawBanner(state) {
    // The banner lives on game time, not on draw calls: its age is how long
    // the run has been inside this stage, worked out from the distance into
    // the stage, so a staged screenshot framed long after the stage began
    // shows no banner.
    const stageFrom = STAGES[state.stage].from;
    const age = ((state.metres - stageFrom) * PX_PER_METRE) / Math.max(1, state.speed);
    if (age < 2.2) {
      const alpha = Math.min(1, 2.2 - age);
      context.save();
      context.globalAlpha = alpha;
      text(STAGES[state.stage].name, FIELD.width / 2, 240, 54, PALETTE.text, 'center');
      text(state.stage === 0 ? 'Run, turkey, run!' : state.stage === 1 ? 'Through the barn — mind the pots!' : 'The kitchen! Dodge the oven!', FIELD.width / 2, 282, 24, PALETTE.muted, 'center');
      context.restore();
    }
  }

  return { drawHud, drawBanner, notePopups, drawPopups };
}
