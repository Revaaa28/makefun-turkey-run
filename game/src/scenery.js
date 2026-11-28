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
      // A shelf of preserving jars under the window, catching the light.
      context.fillStyle = '#4a2c14';
      context.fillRect(x + 44, 330, 150, 8);
      const jarTints = ['rgba(231, 111, 81, 0.85)', 'rgba(233, 196, 106, 0.85)', 'rgba(155, 225, 93, 0.7)'];
      for (let jar = 0; jar < 3; jar += 1) {
        const jx = x + 58 + jar * 46;
        context.fillStyle = 'rgba(255, 246, 227, 0.5)';
        context.fillRect(jx, 296, 30, 34);
        context.fillStyle = jarTints[jar];
        context.fillRect(jx + 3, 306, 24, 24);
        context.fillStyle = '#4a2c14';
        context.fillRect(jx + 2, 292, 26, 6);
      }
      // A flour sack slumped against the wainscot by the stove.
      context.fillStyle = '#cbb489';
      context.beginPath();
      context.ellipse(x + 560, FIELD.groundY - 20, 34, 22, 0, Math.PI, Math.PI * 2);
      context.fill();
      context.fillRect(x + 526, FIELD.groundY - 22, 68, 22);
      context.fillStyle = 'rgba(122, 76, 40, 0.55)';
      context.fillRect(x + 538, FIELD.groundY - 34, 44, 5);
      text('FLOUR', x + 560, FIELD.groundY - 12, 11, 'rgba(74, 44, 20, 0.8)', 'center');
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
      // A ladle and a slotted spoon further along the rail.
      context.fillRect(x + 536, 100, 4, 34);
      context.beginPath();
      context.ellipse(x + 538, 146, 11, 13, 0, 0, Math.PI * 2);
      context.fill();
      context.fillRect(x + 576, 100, 4, 30);
      context.beginPath();
      context.ellipse(x + 578, 140, 9, 12, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#c96f4a';
      context.fillRect(x + 575, 132, 6, 3);
      context.fillRect(x + 575, 140, 6, 3);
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
    // Plank shading: alternating boards a touch darker, worn pale near the
    // traffic line where the chase runs.
    context.fillStyle = 'rgba(0, 0, 0, 0.12)';
    context.fillRect(0, FIELD.groundY + 39, FIELD.width, 31);
    context.fillStyle = 'rgba(255, 220, 160, 0.07)';
    context.fillRect(0, FIELD.groundY + 8, FIELD.width, 28);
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
      // A low autumn sun with a warm glow, and drifting clouds shaded
      // underneath so they sit in the sky instead of on it.
      const glow = context.createRadialGradient(1060, 110, 20, 1060, 110, 240);
      glow.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
      glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
      context.fillStyle = glow;
      context.fillRect(800, 0, 480, 360);
      context.fillStyle = '#ffe9a8';
      context.beginPath();
      context.arc(1060, 110, 46, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = 'rgba(255, 214, 150, 0.8)';
      context.beginPath();
      context.arc(1060, 110, 46, 0.1 * Math.PI, 0.9 * Math.PI);
      context.fill();
      for (let index = 0; index < 5; index += 1) {
        const cx = ((index * 300 + elapsed * 12) % (FIELD.width + 300)) - 150;
        const cy = 58 + (index % 3) * 46;
        const rx = 56 + (index % 3) * 14;
        context.fillStyle = 'rgba(214, 144, 96, 0.5)';
        context.beginPath();
        context.ellipse(cx, cy + 7, rx, rx * 0.24, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = 'rgba(255, 243, 224, 0.8)';
        context.beginPath();
        context.ellipse(cx, cy, rx, rx * 0.26, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.ellipse(cx + rx * 0.55, cy + 6, rx * 0.7, rx * 0.2, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.ellipse(cx - rx * 0.4, cy - 8, rx * 0.5, rx * 0.18, 0, 0, Math.PI * 2);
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
      // Mid-ground dressing on the ground line, scrolling between the barns
      // and the fence: barrels, pumpkin patches, crates and corn stalks,
      // dealt out by a hash of the ground they stand on.
      const midOff = (state.distance * 0.55) % 300;
      const midCell = Math.floor((state.distance * 0.55) / 300);
      for (let index = -1; index < 6; index += 1) {
        const cell = midCell + index;
        const hash = ((cell * 2654435761) >>> 0) % 4;
        const x = index * 300 - midOff + ((cell * 97) % 60);
        const gy = FIELD.groundY;
        if (hash === 0) {
          // A barrel: staves, two iron bands and a lit rim.
          context.fillStyle = '#8a5a2b';
          context.beginPath();
          context.ellipse(x + 24, gy - 26, 24, 27, 0, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = '#6e4525';
          context.fillRect(x + 2, gy - 40, 44, 5);
          context.fillRect(x + 2, gy - 16, 44, 5);
          context.fillStyle = '#a8723c';
          context.beginPath();
          context.ellipse(x + 24, gy - 52, 22, 6, 0, 0, Math.PI * 2);
          context.fill();
        } else if (hash === 1) {
          // Pumpkins: two ribbed globes and a small one, stems up.
          for (const [px, pr] of [[16, 17], [46, 13], [66, 9]]) {
            context.fillStyle = '#e07b39';
            context.beginPath();
            context.ellipse(x + px, gy - pr + 4, pr, pr * 0.82, 0, 0, Math.PI * 2);
            context.fill();
            context.strokeStyle = 'rgba(146, 74, 32, 0.8)';
            context.lineWidth = 2;
            for (const off of [-0.55, 0, 0.55]) {
              context.beginPath();
              context.ellipse(x + px, gy - pr + 4, pr * Math.abs(Math.cos(off * 2)) + 2, pr * 0.82, 0, 0, Math.PI * 2);
              context.stroke();
            }
            context.fillStyle = '#5d7a2e';
            context.fillRect(x + px - 2, gy - pr * 1.7 + 2, 4, 7);
          }
        } else if (hash === 2) {
          // A crate with an X brace, and a smaller one on top.
          context.fillStyle = '#9c6b35';
          context.fillRect(x, gy - 44, 46, 44);
          context.strokeStyle = '#6e4525';
          context.lineWidth = 3;
          context.strokeRect(x + 2, gy - 42, 42, 40);
          context.beginPath();
          context.moveTo(x + 2, gy - 42);
          context.lineTo(x + 44, gy - 2);
          context.moveTo(x + 44, gy - 42);
          context.lineTo(x + 2, gy - 2);
          context.stroke();
          context.fillStyle = '#a8723c';
          context.fillRect(x + 9, gy - 66, 30, 24);
          context.strokeRect(x + 11, gy - 64, 26, 20);
        } else {
          // Corn stalks: three stems with leaves and a ripe cob.
          context.strokeStyle = '#5d7a2e';
          context.lineWidth = 4;
          context.lineCap = 'round';
          for (const off of [-14, 0, 14]) {
            context.beginPath();
            context.moveTo(x + 30 + off, gy);
            context.quadraticCurveTo(x + 32 + off, gy - 40, x + 28 + off * 1.4, gy - 72);
            context.stroke();
            context.strokeStyle = '#7a9a3e';
            context.lineWidth = 3;
            context.beginPath();
            context.moveTo(x + 30 + off, gy - 34);
            context.quadraticCurveTo(x + 44 + off, gy - 44, x + 52 + off, gy - 30);
            context.stroke();
            context.strokeStyle = '#5d7a2e';
            context.lineWidth = 4;
          }
          context.fillStyle = PALETTE.corn;
          context.beginPath();
          context.ellipse(x + 40, gy - 46, 6, 10, 0.5, 0, Math.PI * 2);
          context.fill();
        }
      }
      // Ground texture: speckles and worn patches scrolling with the world.
      for (let row = 0; row < 3; row += 1) {
        const spacing = 67 + row * 23;
        const off = state.distance % spacing;
        context.fillStyle = row === 1 ? 'rgba(0, 0, 0, 0.16)' : 'rgba(255, 220, 160, 0.13)';
        for (let index = -1; index < FIELD.width / spacing + 1; index += 1) {
          const cellIndex = Math.floor(state.distance / spacing) + index;
          const jitter = ((cellIndex * 41 + row * 17) % 29) - 14;
          context.beginPath();
          context.ellipse(index * spacing - off + jitter + 20, FIELD.groundY + 22 + row * 26, 7 + (cellIndex % 3) * 3, 3, 0, 0, Math.PI * 2);
          context.fill();
        }
      }
      const near = state.distance % 140;
      context.fillStyle = '#5d3a1a';
      for (let index = -1; index < 10; index += 1) {
        const x = index * 140 - near;
        context.fillRect(x, FIELD.groundY - 44, 10, 44);
        // A lit edge and a grain line, so the post reads as wood.
        context.fillStyle = '#8a5a2b';
        context.fillRect(x, FIELD.groundY - 44, 3, 44);
        context.fillStyle = '#5d3a1a';
      }
      context.fillRect(0, FIELD.groundY - 34, FIELD.width, 6);
      context.fillStyle = 'rgba(255, 220, 160, 0.25)';
      context.fillRect(0, FIELD.groundY - 34, FIELD.width, 2);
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
    drawFarmer(state.farmer, runPhase, state.elapsed);
    drawFarmerVoice(state);
    const player = state.player;
    if (player.invulnerable === 0 || Math.floor(player.invulnerable * 10) % 2 === 1) {
      drawTurkey(player, runPhase, state.hidden, state.speed, state.elapsed);
    }
    if (state.stage !== 2) {
      // The near foreground, rushing past faster than the world: grass
      // tufts, pebbles and the odd late flower along the bottom strip.
      const fgOff = (state.distance * 1.6) % 90;
      const fgCell = Math.floor((state.distance * 1.6) / 90);
      for (let index = -1; index < 16; index += 1) {
        const cell = fgCell + index;
        const x = index * 90 - fgOff + ((cell * 53) % 40);
        const y = FIELD.groundY + 58 + ((cell * 31) % 30);
        const kind = ((cell * 2654435761) >>> 0) % 5;
        if (kind <= 2) {
          context.strokeStyle = stage.grass;
          context.lineWidth = 3;
          context.lineCap = 'round';
          context.beginPath();
          for (const lean of [-7, 0, 7]) {
            context.moveTo(x, y + 12);
            context.quadraticCurveTo(x + lean * 0.4, y + 2, x + lean, y - 6 - Math.abs(lean));
          }
          context.stroke();
        } else if (kind === 3) {
          context.fillStyle = 'rgba(40, 24, 12, 0.5)';
          context.beginPath();
          context.ellipse(x, y + 6, 8, 4, 0, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = 'rgba(255, 220, 160, 0.2)';
          context.beginPath();
          context.ellipse(x - 2, y + 4, 4, 2, 0, 0, Math.PI * 2);
          context.fill();
        } else {
          context.fillStyle = '#e9c46a';
          for (let petal = 0; petal < 5; petal += 1) {
            const a = (petal / 5) * Math.PI * 2;
            context.beginPath();
            context.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 2.6, 0, Math.PI * 2);
            context.fill();
          }
          context.fillStyle = '#e76f51';
          context.beginPath();
          context.arc(x, y, 2.2, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }

  return { drawField };
}
