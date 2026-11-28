// The farmer's voice and the game's event captions: a speech bubble over
// Amos Grubb's head saying what his state says — taunts while he closes in,
// bewilderment while he searches — and a bold chip under the HUD the moment
// he spots the turkey or loses it.
import { FIELD, PALETTE } from './config.js';

// The two characters have names, and the screens use them: the turkey is
// Gravy, the farmer is Amos Grubb. His taunts rotate while he is on the
// turkey's tail; his searching lines are slower and less sure of themselves.
export const TURKEY_NAME = 'Gravy';
export const FARMER_NAME = 'Amos Grubb';
const TAUNTS = ["Supper's escaping!", 'Get back in my pot!', 'Come here, Gravy!', "That bird's mine!"];
const SEARCH_LINES = ["Where'd that bird go?", 'Hmm... too quiet.'];

export function createVoice(pen) {
  const { context, text, measure, roundedRect } = pen;

  // Event captions, tracked across frames: the renderer watches the farmer's
  // mode and the hidden flag itself, so a caption fires the moment he spots
  // the turkey or loses it, in a staged frame as much as in live play.
  let seenFarmerMode = 'chase';
  let seenHidden = false;
  let captionLine = '';
  let captionColour = PALETTE.text;
  let captionUntil = -1;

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
    // High enough to clear the bigger farmer's hat and raised knife.
    const bottom = FIELD.groundY - 202;
    if (farmer.mode === 'search') {
      drawBubble(cx, bottom, SEARCH_LINES[Math.floor(state.elapsed / 3) % SEARCH_LINES.length]);
    } else if (!state.hidden && (state.pursuit >= 30 || farmer.mode === 'close')) {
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

  return { drawFarmerVoice, noteCaptions, drawCaption };
}
