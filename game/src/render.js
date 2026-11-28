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

// The two characters have names, and the screens use them: the turkey is
// Gravy, the farmer is Amos Grubb. His taunts rotate while he is on the
// turkey's tail; his searching lines are slower and less sure of themselves.
const TURKEY_NAME = 'Gravy';
const FARMER_NAME = 'Amos Grubb';
const TAUNTS = ["Supper's escaping!", 'Get back in my pot!', 'Come here, Gravy!', "That bird's mine!"];
const SEARCH_LINES = ["Where'd that bird go?", 'Hmm... too quiet.'];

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
  // Event captions, tracked across frames: the renderer watches the farmer's
  // mode and the hidden flag itself, so a caption fires the moment he spots
  // the turkey or loses it, in a staged frame as much as in live play.
  let seenFarmerMode = 'chase';
  let seenHidden = false;
  let captionLine = '';
  let captionColour = PALETTE.text;
  let captionUntil = -1;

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
    // Tail fan: five feathers fanning up behind, each edged dark and lit with
    // a pale inner feather, so the fan reads at a glance against the sky and
    // the ground alike.
    for (let index = 0; index < 5; index += 1) {
      const spread = (index - 2) * 0.34;
      context.fillStyle = PALETTE.tail[index % PALETTE.tail.length];
      context.beginPath();
      context.ellipse(cx - 27, base - 27, 34, 14, spread, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#4a2c14';
      context.lineWidth = 2;
      context.stroke();
      context.fillStyle = 'rgba(247, 224, 138, 0.55)';
      context.beginPath();
      context.ellipse(cx - 27, base - 27, 19, 7, spread, 0, Math.PI * 2);
      context.fill();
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
      context.ellipse(cx + 30, base - 35, 5, 9, 0, 0, Math.PI * 2);
      context.fill();
      // The snood: the red flap draped over the beak.
      context.beginPath();
      context.ellipse(cx + 37, base - 52, 7, 3, 0.5, 0, Math.PI * 2);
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

  // --- The farmer, chasing from the left: overalls, a butcher's apron, a red
  // neckerchief and a carving knife held high, so he reads at a glance. ---
  function drawFarmer(farmer, runPhase) {
    if (farmer.x < -120) return;
    const base = FIELD.groundY;
    const cx = farmer.x + 40;
    const legSwing = Math.sin(runPhase * 2.4) * 12;
    const searching = farmer.mode === 'search';
    // Legs in overalls, with dark boots.
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 6, base - 34);
    context.lineTo(cx - 6 + (searching ? 0 : legSwing), base - 4);
    context.moveTo(cx + 6, base - 34);
    context.lineTo(cx + 6 - (searching ? 0 : legSwing), base - 4);
    context.stroke();
    context.fillStyle = '#33231a';
    context.fillRect(cx - 12 + (searching ? 0 : legSwing), base - 5, 13, 5);
    context.fillRect(cx + (searching ? 0 : -legSwing), base - 5, 13, 5);
    // Overalls and shirt.
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(cx - 14, base - 66, 28, 34);
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(cx - 16, base - 88, 32, 26);
    // The apron: a pale trapezoid over the front, with its neck strap.
    context.fillStyle = '#f3e5c8';
    context.beginPath();
    context.moveTo(cx - 10, base - 78);
    context.lineTo(cx + 12, base - 78);
    context.lineTo(cx + 14, base - 32);
    context.lineTo(cx - 12, base - 32);
    context.closePath();
    context.fill();
    context.strokeStyle = '#d8c49a';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cx - 10, base - 78);
    context.lineTo(cx + 1, base - 88);
    context.lineTo(cx + 12, base - 78);
    context.stroke();
    // The neckerchief: a red triangle at the throat.
    context.fillStyle = PALETTE.wattle;
    context.beginPath();
    context.moveTo(cx - 6, base - 88);
    context.lineTo(cx + 10, base - 88);
    context.lineTo(cx + 2, base - 76);
    context.closePath();
    context.fill();
    // The rear arm, pumping as he runs.
    context.strokeStyle = PALETTE.farmerShirt;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(cx - 12, base - 84);
    context.lineTo(cx - 24 - legSwing * 0.5, base - 62);
    context.stroke();
    // The front arm: shading his eyes while he searches, or raised high with
    // the carving knife when he is on the turkey's tail.
    context.beginPath();
    if (searching) {
      context.moveTo(cx + 10, base - 84);
      context.lineTo(cx + 26, base - 98);
      context.stroke();
    } else {
      context.moveTo(cx + 13, base - 84);
      context.lineTo(cx + 30, base - 106);
      context.stroke();
      // The knife in the raised hand: handle, then a long pale blade.
      context.save();
      context.translate(cx + 32, base - 108);
      context.rotate(-0.45);
      context.fillStyle = PALETTE.handle;
      context.fillRect(-14, -3, 13, 6);
      context.fillStyle = PALETTE.knife;
      context.beginPath();
      context.moveTo(0, -5);
      context.lineTo(30, -3);
      context.lineTo(34, 1);
      context.lineTo(2, 5);
      context.closePath();
      context.fill();
      context.strokeStyle = PALETTE.knifeEdge;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(30, -3);
      context.lineTo(2, 5);
      context.stroke();
      context.restore();
    }
    // Head, moustache and straw hat.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx + 4, base - 98, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#4a3226';
    context.fillRect(cx + 8, base - 94, 14, 4);
    context.fillStyle = PALETTE.farmerHat;
    context.beginPath();
    context.ellipse(cx + 4, base - 108, 27, 6, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(cx - 8, base - 122, 24, 12);
    if (farmer.mode === 'close') {
      text('!', cx + 44, base - 132, 40, '#ff5a3c', 'center');
    } else if (searching) {
      text('?', cx + 44, base - 132, 36, PALETTE.text, 'center');
    }
  }

  // --- The farmer's voice: a speech bubble over his head, saying what his
  // state says — taunts while he closes in, bewilderment while he searches. ---
  function drawBubble(cx, bottom, line) {
    const size = 17;
    const width = measure(line, size) + 26;
    const height = 36;
    const x = Math.max(8, Math.min(FIELD.width - 8 - width, cx - width / 2));
    const y = bottom - height;
    // The tail first, so the bubble's fill covers its top seam.
    context.fillStyle = '#fff6e3';
    context.beginPath();
    context.moveTo(cx - 8, bottom - 2);
    context.lineTo(cx + 8, bottom - 2);
    context.lineTo(cx, bottom + 11);
    context.closePath();
    context.fill();
    context.strokeStyle = '#2b1a12';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cx - 8, bottom - 2);
    context.lineTo(cx, bottom + 11);
    context.lineTo(cx + 8, bottom - 2);
    context.stroke();
    roundedRect(x, y, width, height, 10);
    context.fillStyle = '#fff6e3';
    context.fill();
    context.strokeStyle = '#2b1a12';
    context.lineWidth = 2;
    context.stroke();
    text(line, x + width / 2, y + height / 2, size, '#2b1a12', 'center', 'middle');
  }

  function drawFarmerVoice(state) {
    const farmer = state.farmer;
    if (state.caught || state.escaped || farmer.x < -60) return;
    const cx = farmer.x + 40;
    const bottom = FIELD.groundY - 140;
    if (farmer.mode === 'search') {
      drawBubble(cx, bottom, SEARCH_LINES[Math.floor(state.elapsed / 3) % SEARCH_LINES.length]);
    } else if (!state.hidden && (state.pursuit >= 45 || farmer.mode === 'close')) {
      drawBubble(cx, bottom, TAUNTS[Math.floor(state.elapsed / 2.6) % TAUNTS.length]);
    }
  }

  // --- Event captions: a bold chip under the HUD when the chase turns. ---
  function noteCaptions(state) {
    if (state.farmer.mode === 'close' && seenFarmerMode !== 'close' && !state.hidden) {
      captionLine = `HE SEES YOU — RUN, ${TURKEY_NAME.toUpperCase()}!`;
      captionColour = '#ff5a3c';
      captionUntil = state.elapsed + 2;
    }
    if (state.hidden && !seenHidden) {
      captionLine = `LOST HIM! ${FARMER_NAME} is searching...`;
      captionColour = '#9be15d';
      captionUntil = state.elapsed + 2;
    }
    seenFarmerMode = state.farmer.mode;
    seenHidden = state.hidden;
  }

  function drawCaption(state) {
    if (captionLine === '' || state.elapsed >= captionUntil) return;
    const size = 30;
    const width = measure(captionLine, size) + 42;
    const x = FIELD.width / 2 - width / 2;
    const y = 104;
    roundedRect(x, y, width, 48, 12);
    context.fillStyle = 'rgba(43, 26, 18, 0.9)';
    context.fill();
    context.strokeStyle = captionColour;
    context.lineWidth = 3;
    context.stroke();
    text(captionLine, FIELD.width / 2, y + 24, size, PALETTE.text, 'center', 'middle');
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
      // Telegraph: the oven glows and smokes just before it fires, and says so.
      context.fillStyle = 'rgba(255, 123, 47, 0.35)';
      context.fillRect(item.x - 4, item.y - 14, item.width + 8, 14);
      text('HOT!', item.x + item.width / 2, item.y - 24, 20, PALETTE.ovenFlame, 'center');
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

  function drawHaystack(item, searching) {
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
    // The stack advertises itself only while the farmer is hunting through
    // the yard for the bird already in it.
    if (searching) text('HIDE!', item.x + item.width / 2, item.y - 12, 20, PALETTE.text, 'center');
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

  // --- The kitchen, indoors: a warm wall with wainscot, a lit window, a rail
  // of hanging pots and knives, and a tall stove against the wall. ---
  function drawKitchenBackdrop(state) {
    // Wainscot: a dark wood band along the wall, with a chair rail on top.
    context.fillStyle = '#5d3a22';
    context.fillRect(0, 428, FIELD.width, FIELD.groundY - 428);
    context.fillStyle = '#7a4c28';
    context.fillRect(0, 428, FIELD.width, 8);
    // The room's features repeat on the slow scroll.
    const far = (state.distance * 0.25) % 640;
    for (let index = -1; index < 3; index += 1) {
      const x = index * 640 - far;
      // A window: dark frame, warm panes, curtains at the top corners.
      context.fillStyle = '#4a2c14';
      context.fillRect(x + 40, 104, 148, 178);
      context.fillStyle = '#ffd98a';
      context.fillRect(x + 52, 116, 124, 154);
      context.fillStyle = '#4a2c14';
      context.fillRect(x + 108, 116, 10, 154);
      context.fillRect(x + 52, 186, 124, 10);
      context.fillStyle = STAGES[2].accent;
      context.beginPath();
      context.moveTo(x + 40, 104);
      context.lineTo(x + 92, 104);
      context.lineTo(x + 40, 152);
      context.closePath();
      context.fill();
      context.beginPath();
      context.moveTo(x + 188, 104);
      context.lineTo(x + 136, 104);
      context.lineTo(x + 188, 152);
      context.closePath();
      context.fill();
      context.fillRect(x + 32, 282, 164, 10);
      // The hanging rail, with a pot, a pan and a knife in silhouette.
      context.fillStyle = '#3a2415';
      context.fillRect(x + 236, 100, 388, 7);
      context.fillStyle = 'rgba(43, 24, 14, 0.88)';
      context.beginPath();
      context.ellipse(x + 292, 152, 27, 24, 0, 0, Math.PI * 2);
      context.fill();
      context.fillRect(x + 289, 100, 5, 30);
      context.beginPath();
      context.arc(x + 392, 156, 21, 0, Math.PI * 2);
      context.fill();
      context.fillRect(x + 389, 100, 5, 38);
      context.save();
      context.translate(x + 486, 104);
      context.rotate(0.1);
      context.fillRect(-3, 0, 6, 20);
      context.beginPath();
      context.moveTo(-7, 20);
      context.lineTo(9, 20);
      context.lineTo(3, 62);
      context.lineTo(-7, 62);
      context.closePath();
      context.fill();
      context.restore();
      // The stove: a tall range with a short pipe, an oven door and a warm
      // window, standing against the wall on the floor line.
      context.fillStyle = '#3c3f45';
      context.fillRect(x + 336, FIELD.groundY - 176, 168, 176);
      context.fillRect(x + 348, FIELD.groundY - 316, 22, 140);
      context.fillStyle = '#22252a';
      context.fillRect(x + 358, FIELD.groundY - 128, 124, 86);
      context.fillStyle = '#ff8c42';
      context.fillRect(x + 404, FIELD.groundY - 106, 32, 22);
      context.fillStyle = '#c9ced6';
      context.fillRect(x + 366, FIELD.groundY - 140, 108, 5);
      context.beginPath();
      context.arc(x + 384, FIELD.groundY - 184, 11, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.arc(x + 452, FIELD.groundY - 184, 11, 0, Math.PI * 2);
      context.fill();
    }
  }

  // --- The kitchen floor: wooden planks with a baseboard, seams scrolling. ---
  function drawKitchenFloor(state) {
    context.fillStyle = '#6e4525';
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = '#4a2c14';
    context.fillRect(0, FIELD.groundY, FIELD.width, 8);
    context.fillStyle = 'rgba(40, 22, 10, 0.6)';
    context.fillRect(0, FIELD.groundY + 36, FIELD.width, 3);
    context.fillRect(0, FIELD.groundY + 70, FIELD.width, 3);
    const joint = state.distance % 110;
    for (let index = -1; index < 13; index += 1) {
      const x = index * 110 - joint;
      context.fillRect(x, FIELD.groundY + 8, 3, 28);
      context.fillRect(x + 55, FIELD.groundY + 39, 3, 31);
      context.fillRect(x + 24, FIELD.groundY + 73, 3, 27);
    }
  }

  function drawField(state, elapsed) {
    const stage = STAGES[state.stage];
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, stage.skyTop);
    gradient.addColorStop(0.7, stage.sky);
    gradient.addColorStop(1, stage.ground);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    if (state.stage === 2) {
      // Indoors: the room itself, not another sunset.
      drawKitchenBackdrop(state);
      drawKitchenFloor(state);
      // Dust motes drifting in the window light.
      for (let index = 0; index < 12; index += 1) {
        const fall = (elapsed * (7 + index * 2) + index * 173) % 700;
        const sway = Math.sin(elapsed * 0.7 + index * 1.7) * 16;
        const x = (index * 211 + elapsed * 6) % (FIELD.width + 40) - 20 + sway;
        context.fillStyle = 'rgba(255, 240, 200, 0.45)';
        context.beginPath();
        context.arc(x, fall, 3, 0, Math.PI * 2);
        context.fill();
      }
    } else {
      // A low autumn sun and a few drifting clouds.
      context.fillStyle = '#ffe9a8';
      context.beginPath();
      context.arc(1060, 110, 46, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = 'rgba(255, 243, 224, 0.75)';
      for (let index = 0; index < 5; index += 1) {
        const cx = ((index * 300 + elapsed * 12) % (FIELD.width + 300)) - 150;
        const cy = 58 + (index % 3) * 46;
        const rx = 56 + (index % 3) * 14;
        context.beginPath();
        context.ellipse(cx, cy, rx, rx * 0.26, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.ellipse(cx + rx * 0.55, cy + 6, rx * 0.7, rx * 0.2, 0, 0, Math.PI * 2);
        context.fill();
      }
      // Rolling hills on the horizon, paler than the barns and scrolling
      // slower: the far layer the silhouettes stand in front of.
      const hills = (state.distance * 0.1) % 900;
      context.fillStyle = 'rgba(172, 102, 58, 0.4)';
      for (let index = -1; index < 3; index += 1) {
        const x = index * 900 - hills;
        context.beginPath();
        context.ellipse(x + 450, 520, 470, 130, 0, Math.PI, Math.PI * 2);
        context.fill();
      }
      // A treeline along the hills' foot, a touch darker than the hills.
      const treeLine = (state.distance * 0.16) % 150;
      const treeSizes = [24, 32, 26, 36, 28];
      context.fillStyle = 'rgba(146, 84, 48, 0.45)';
      for (let index = -1; index < 10; index += 1) {
        const x = index * 150 - treeLine;
        const r = treeSizes[((index % 5) + 5) % 5];
        context.beginPath();
        context.arc(x + 45, 470 - r * 0.4, r, 0, Math.PI * 2);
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
        // A sunlit edge along the roof slopes, so the barn has a lit side.
        context.strokeStyle = 'rgba(255, 222, 168, 0.5)';
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(x - 10, 430);
        context.lineTo(x + 60, 380);
        context.lineTo(x + 130, 430);
        context.stroke();
        if (state.stage === 1) {
          // Inside the barn's leg the barns get a pale door with an X brace.
          context.fillStyle = 'rgba(255, 240, 220, 0.28)';
          context.fillRect(x + 38, 462, 44, 58);
          context.strokeStyle = 'rgba(255, 240, 220, 0.4)';
          context.lineWidth = 3;
          context.beginPath();
          context.moveTo(x + 38, 462);
          context.lineTo(x + 82, 520);
          context.moveTo(x + 82, 462);
          context.lineTo(x + 38, 520);
          context.stroke();
          context.fillStyle = 'rgba(90, 50, 25, 0.55)';
        }
        context.beginPath();
        context.arc(x + 190, 470, 42, 0, Math.PI * 2);
        context.fill();
        context.fillRect(x + 186, 470, 8, 50);
        // The same light catches the tree's upper-left rim.
        context.strokeStyle = 'rgba(255, 222, 168, 0.35)';
        context.lineWidth = 3;
        context.beginPath();
        context.arc(x + 190, 470, 42, Math.PI * 0.9, Math.PI * 1.5);
        context.stroke();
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
      else if (thing.kind === KIND_HAYSTACK) drawHaystack(thing, state.farmer.mode === 'search');
    }
    const runPhase = state.elapsed * 9;
    drawFarmer(state.farmer, runPhase);
    drawFarmerVoice(state);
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

  // The title panel is narrower than the centred panels and sits right of
  // centre: the turkey and the farmer stand on the open left of the field,
  // and the panel must not cover either of them.
  const TITLE_PANEL = { width: 560, centreX: 695, top: 150, line: 34, bottom: 76 };
  function drawTitlePanel(title, lines, prompt) {
    const height = TITLE_PANEL.top + lines.length * TITLE_PANEL.line + TITLE_PANEL.bottom;
    const x = TITLE_PANEL.centreX - TITLE_PANEL.width / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, TITLE_PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, TITLE_PANEL.width, height);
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
    const height = 132 + rows.length * lineHeight + 116;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, width, height);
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
    text(`"Still not dinner." — ${TURKEY_NAME}`, FIELD.width / 2, y + 132 + rows.length * lineHeight + 36, 20, PALETTE.text, 'center');
    text('Press Space or click to run again', FIELD.width / 2, y + height - 34, 23, PALETTE.corn, 'center');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, muted) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawField(state, state.elapsed);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[TITLE_LINES.length - 1] = bestLabel(best);
      drawTitlePanel('GOBBLE DASH', TITLE_LINES, 'Press Space or click to run');
      return;
    }
    drawHud(state, muted);
    if (screen === SCREEN_PLAY) {
      noteCaptions(state);
      drawCaption(state);
      drawBanner(state);
    } else if (screen === SCREEN_PAUSED) drawPanel('Paused', PAUSED_LINES, 'Press P to keep running');
    else if (screen === SCREEN_OVER_CAUGHT) {
      CAUGHT_LINES[0] = finalScoreLabel(state.score);
      CAUGHT_LINES[1] = finalDistanceLabel(`${Math.floor(state.metres)} m`);
      drawPanel('CAUGHT!', CAUGHT_LINES, 'Press Space or click to run again');
    } else if (screen === SCREEN_OVER_ESCAPED) {
      drawEscapedPanel(state);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
