// The places the run passes through: the farmyard and the barn under an
// autumn sky, and the kitchen indoors — its wainscot wall, lit window,
// hanging rail and tall stove — plus the floors under them and the forest
// gate waiting at the end. drawField paints the whole field back to front:
// backdrop, the world's things, the farmer, then the turkey.
import { FIELD, PALETTE, PX_PER_METRE, STAGES } from './config.js';
import {
  KIND_BALE, KIND_CORN, KIND_DRUMSTICK, KIND_FALLING, KIND_HAYSTACK,
  KIND_KNIFE, KIND_OVEN, KIND_POT,
} from './world.js';

export function createScenery(pen, deps) {
  const { context, text } = pen;
  const { drawKnife, drawPot, drawOven, drawBale, drawHaystack, drawCorn, drawDrumstick } = deps.props;
  const { drawTurkey, drawFarmer } = deps.characters;
  const { drawFarmerVoice } = deps.voice;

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

  return { drawField };
}
