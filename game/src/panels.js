// The screens that stop the run: the title panel (narrower, sitting right
// of centre so Gravy and Amos Grubb stand clear of it on the open left),
// the paused and caught panels, and the escaped end screen as an itemised
// ledger — what the run earned, row by row, with a FREE BIRD stamp and the
// turkey's own word on the whole business, attributed.
import { ESCAPE_DISTANCE, FIELD, LIVES, PALETTE } from './config.js';
import { cachedLabel } from './hud.js';
import { TURKEY_NAME } from './voice.js';

const PANEL = { width: 640, top: 150, line: 34, bottom: 76 };

export function createPanels(pen) {
  const { context, text } = pen;
  const finalScoreLabel = cachedLabel('Score ');
  const finalDistanceLabel = cachedLabel('Distance ');
  const bestLabel = cachedLabel('Best ');

  // The panel itself: a warm vertical gradient, the gold edge, and a fine
  // inner border — a framed board, not a flat slab.
  function shadePanel(x, y, width, height) {
    const gradient = context.createLinearGradient(0, y, 0, y + height);
    gradient.addColorStop(0, '#472c19');
    gradient.addColorStop(0.55, PALETTE.panel);
    gradient.addColorStop(1, '#2c1a0e');
    context.fillStyle = gradient;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, width, height);
    context.strokeStyle = 'rgba(233, 196, 106, 0.35)';
    context.lineWidth = 1.5;
    context.strokeRect(x + 7, y + 7, width - 14, height - 14);
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    shadePanel(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 48, PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 40, 24, PALETTE.corn, 'center');
  }

  // The title panel is narrower than the centred panels and sits right of
  // centre: the turkey and the farmer stand on the open left of the field,
  // and the panel must not cover either of them.
  const TITLE_PANEL = { width: 560, centreX: 695, top: 150, line: 34, bottom: 76 };

  function drawTitlePanel(title, lines, prompt) {
    const height = TITLE_PANEL.top + lines.length * TITLE_PANEL.line + TITLE_PANEL.bottom;
    const x = TITLE_PANEL.centreX - TITLE_PANEL.width / 2;
    const y = (FIELD.height - height) / 2;
    shadePanel(x, y, TITLE_PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, TITLE_PANEL.centreX, y + 78, 48, PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], TITLE_PANEL.centreX, y + TITLE_PANEL.top + index * TITLE_PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, TITLE_PANEL.centreX, y + height - 40, 24, PALETTE.corn, 'center');
  }

  const TITLE_LINES = [
    'The farmer wants you for Thanksgiving dinner.',
    'Gravy vs Amos Grubb, one hungry farmer.',
    'Run 1500 m to the forest. Jump the knives,',
    'slide under the pots, dodge the oven — and',
    'hide in the haystacks when he gets too close.',
    'Space / click: jump    ↓ : slide',
    'P: pause    M: mute',
    '',
  ];

  const PAUSED_LINES = ['The knives will wait for you.'];

  const CAUGHT_LINES = ['', '', 'The farmer got his Thanksgiving dinner.'];

  function formatTime(elapsed) {
    const seconds = Math.floor(elapsed);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  // The escaped end screen as an itemised ledger: what the run earned, row
  // by row, with a grade stamp cocked in the corner and the turkey's own
  // word on the whole business, attributed.
  function drawEscapedPanel(state) {
    const rows = [
      ['Distance', `${Math.floor(state.metres)} m of ${ESCAPE_DISTANCE} m`],
      ['Score', String(state.score)],
      ['Corn gathered', String(state.cornStreak)],
      ['Lives left', `${state.lives} of ${LIVES}`],
      ['Time', formatTime(state.elapsed)],
    ];
    const width = 680;
    const lineHeight = 36;
    const height = 132 + rows.length * lineHeight + 142;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    shadePanel(x, y, width, height);
    context.textBaseline = 'alphabetic';
    text('ESCAPED!', FIELD.width / 2, y + 70, 46, PALETTE.text, 'center');
    text(`${TURKEY_NAME} made it to the forest. Happy Thanksgiving!`, FIELD.width / 2, y + 100, 19, PALETTE.muted, 'center');
    // The stamp: FREE BIRD, in green, at a confident angle.
    context.save();
    context.translate(x + width - 104, y + 52);
    context.rotate(-0.16);
    context.strokeStyle = '#9be15d';
    context.lineWidth = 3;
    context.strokeRect(-84, -24, 168, 48);
    text('FREE BIRD', 0, 1, 27, '#9be15d', 'center', 'middle');
    context.restore();
    for (let index = 0; index < rows.length; index += 1) {
      const rowY = y + 132 + index * lineHeight;
      if (index > 0) {
        context.fillStyle = 'rgba(233, 196, 106, 0.25)';
        context.fillRect(x + 40, rowY - 25, width - 80, 1);
      }
      text(rows[index][0], x + 48, rowY, 21, PALETTE.muted, 'left');
      text(rows[index][1], x + width - 48, rowY, 21, PALETTE.text, 'right');
    }
    // Three gold stars for the clean escape, between the ledger and the quote.
    const starY = y + 132 + rows.length * lineHeight + 30;
    for (let index = -1; index <= 1; index += 1) {
      const sx = FIELD.width / 2 + index * 44;
      context.fillStyle = PALETTE.corn;
      context.beginPath();
      for (let point = 0; point < 10; point += 1) {
        const radius = point % 2 === 0 ? 13 : 5.5;
        const angle = -Math.PI / 2 + (point / 10) * Math.PI * 2;
        const px = sx + Math.cos(angle) * radius;
        const py = starY + Math.sin(angle) * radius;
        if (point === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.closePath();
      context.fill();
      context.strokeStyle = 'rgba(74, 44, 20, 0.6)';
      context.lineWidth = 1.5;
      context.stroke();
    }
    text(`"Still not dinner." — ${TURKEY_NAME}`, FIELD.width / 2, y + 132 + rows.length * lineHeight + 72, 20, PALETTE.text, 'center');
    text('Press Space or click to run again', FIELD.width / 2, y + height - 34, 23, PALETTE.corn, 'center');
  }

  return {
    drawPanel, drawTitlePanel, drawEscapedPanel,
    titleLines: TITLE_LINES, pausedLines: PAUSED_LINES, caughtLines: CAUGHT_LINES,
    bestLabel, finalScoreLabel, finalDistanceLabel,
  };
}
