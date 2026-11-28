// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin filled
// with the backdrop colour. Every figure is drawn from flat canvas shapes: a
// running turkey, the chasing farmer, the farmyard, the barn and the kitchen,
// their ovens, knives, pots and haystacks, in one warm autumn palette.
//
// The drawing itself lives in the modules beside this one, one per system:
// characters.js (the turkey and the farmer), scenery.js (the places and the
// field), props.js (the things the world holds), voice.js (the farmer's speech
// and the event captions), hud.js (score, lives and the pursuit bar) and
// panels.js (the title, pause and end screens). This file owns the canvas, the
// shared pen — the context and text helpers the modules draw with — and the
// order they paint in.
import { FIELD, FONT, PALETTE } from './config.js';
import { createCharacters } from './characters.js';
import { createHud } from './hud.js';
import { createPanels } from './panels.js';
import { createProps } from './props.js';
import { createScenery } from './scenery.js';
import { createVoice } from './voice.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER_CAUGHT = 'over-caught';
export const SCREEN_OVER_ESCAPED = 'over-escaped';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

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

  /** The width `value` would take at `size`, for centring bubbles and chips. */
  function measure(value, size) {
    if (!fonts.has(size)) fonts.set(size, `bold ${size}px ${FONT}`);
    context.font = fonts.get(size);
    return context.measureText(value).width;
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    if (typeof context.roundRect === 'function') context.roundRect(x, y, width, height, radius);
    else context.rect(x, y, width, height);
  }

  const pen = { context, text, measure, roundedRect };
  const props = createProps(pen);
  const characters = createCharacters(pen);
  const voice = createVoice(pen);
  const scenery = createScenery(pen, { props, characters, voice });
  const hud = createHud(pen, { drawCorn: props.drawCorn });
  const panels = createPanels(pen);

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, muted) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    scenery.drawField(state, state.elapsed);
    if (screen === SCREEN_TITLE) {
      panels.titleLines[panels.titleLines.length - 1] = panels.bestLabel(best);
      panels.drawTitlePanel('GOBBLE DASH', panels.titleLines, 'Press Space or click to run');
      return;
    }
    hud.drawHud(state, muted);
    if (screen === SCREEN_PLAY) {
      voice.noteCaptions(state);
      hud.notePopups(state);
      hud.drawPopups(state);
      voice.drawCaption(state);
      hud.drawBanner(state);
    } else if (screen === SCREEN_PAUSED) panels.drawPanel('Paused', panels.pausedLines, 'Press P to keep running');
    else if (screen === SCREEN_OVER_CAUGHT) {
      panels.caughtLines[0] = panels.finalScoreLabel(state.score);
      panels.caughtLines[1] = panels.finalDistanceLabel(`${Math.floor(state.metres)} m`);
      panels.drawPanel('CAUGHT!', panels.caughtLines, 'Press Space or click to run again');
    } else if (screen === SCREEN_OVER_ESCAPED) {
      panels.drawEscapedPanel(state);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
