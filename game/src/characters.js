// The two figures of the chase, drawn bigger and in more detail than their
// hitboxes: Gravy the turkey in profile — a fanned tail of banded feathers,
// scalloped feather rows over the body, a proper wing, an eye with a catch-
// light — and Amos Grubb the farmer behind him: face, brows and moustache
// under a banded straw hat, shaded shirt and apron, one arm raised with the
// carving knife. Both kick up dust as they run, and the turkey trails motion
// streaks at full sprint. Drawing only: state in, pixels out.
import { FIELD, PALETTE } from './config.js';

// The figures are painted larger than the boxes the rules collide with, so
// the chase reads at a glance: each is scaled up around its own feet.
const TURKEY_SCALE = 1.34;
const FARMER_SCALE = 1.3;

export function createCharacters(pen) {
  const { context, text } = pen;

  // Dust puffs kicked up at a runner's feet: a short trail of soft circles
  // behind the feet, each born at the foot and drifting back, growing and
  // fading — worked out from the clock, so a frozen frame keeps its puffs.
  function drawDust(footX, groundY, elapsed, count, tint) {
    for (let index = 0; index < count; index += 1) {
      const phase = (elapsed * 1.7 + index / count) % 1;
      const x = footX - 14 - phase * 74;
      const y = groundY - 2 - phase * 15 - Math.sin(phase * 5 + index) * 3;
      const radius = 4 + phase * 11;
      context.fillStyle = `rgba(${tint}, ${(0.34 * (1 - phase)).toFixed(3)})`;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  // --- The turkey, drawn in profile, running to the right. ---
  function drawTurkey(player, runPhase, hidden, speed, elapsed) {
    const cx = player.x + player.width / 2;
    const base = player.y + player.height;
    const sliding = player.height < 50;
    const legSwing = Math.sin(runPhase * 2) * 10;
    // A soft shadow on the ground, so the turkey reads against the brown field.
    context.fillStyle = 'rgba(0, 0, 0, 0.3)';
    context.beginPath();
    context.ellipse(cx, FIELD.groundY + 6, 44, 7, 0, 0, Math.PI * 2);
    context.fill();
    // Dust at the feet and streaks off the tail at full sprint.
    if (!player.jumping) drawDust(cx - 6, FIELD.groundY, elapsed, 4, '214, 178, 128');
    if (speed >= 330 && !sliding) {
      context.strokeStyle = 'rgba(255, 243, 224, 0.4)';
      context.lineWidth = 3;
      context.lineCap = 'round';
      for (let index = 0; index < 3; index += 1) {
        const y = base - 34 + index * 13;
        const length = 34 + ((index * 29 + Math.floor(elapsed * 7)) % 22);
        context.beginPath();
        context.moveTo(cx - 58, y);
        context.lineTo(cx - 58 - length, y);
        context.stroke();
      }
    }
    context.save();
    context.translate(cx, base);
    context.scale(TURKEY_SCALE, TURKEY_SCALE);
    context.translate(-cx, -base);
    // Legs: two thin legs stepping, tucked when jumping, folded when sliding,
    // with feet when they are on the ground.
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
      context.lineTo(cx - 8 + legSwing, base + 10);
      context.moveTo(cx + 8, base - 6);
      context.lineTo(cx + 8 - legSwing, base + 10);
      context.stroke();
      // Feet: two toes on the foot that is down.
      context.lineWidth = 3.5;
      context.beginPath();
      context.moveTo(cx - 8 + legSwing, base + 10);
      context.lineTo(cx - 2 + legSwing, base + 12);
      context.moveTo(cx + 8 - legSwing, base + 10);
      context.lineTo(cx + 14 - legSwing, base + 12);
      context.stroke();
    }
    // Tail fan: seven feathers fanning up behind, each a banded feather —
    // a warm shaft, a dark tip and a pale eye near the end — so the fan
    // reads feather by feather against sky and ground alike.
    for (let index = 0; index < 7; index += 1) {
      const spread = (index - 3) * 0.24;
      const fx = cx - 27;
      const fy = base - 27;
      context.fillStyle = PALETTE.tail[index % PALETTE.tail.length];
      context.beginPath();
      context.ellipse(fx, fy, 36, 13, spread, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#4a2c14';
      context.lineWidth = 2;
      context.stroke();
      // The feather's eye: a dark ring with a pale heart, near the tip.
      const tipX = fx - Math.cos(spread) * 22;
      const tipY = fy - Math.sin(spread) * 22;
      context.fillStyle = '#4a2c14';
      context.beginPath();
      context.ellipse(tipX, tipY, 8.5, 5, spread, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = 'rgba(247, 224, 138, 0.8)';
      context.beginPath();
      context.ellipse(tipX, tipY, 4.5, 2.6, spread, 0, Math.PI * 2);
      context.fill();
      // The shaft, from the fan's heart out to the eye.
      context.strokeStyle = 'rgba(74, 44, 20, 0.65)';
      context.lineWidth = 1.6;
      context.beginPath();
      context.moveTo(fx + 6, fy);
      context.lineTo(tipX, tipY);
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
    // Scalloped feather rows over the body's rear and top: three arcs of
    // overlapping scales in alternating browns, the layered plumage.
    const scaleRows = [
      { y: -34, shades: ['#8a5427', '#b57a44', '#8a5427', '#b57a44'] },
      { y: -26, shades: ['#b57a44', '#8a5427', '#b57a44', '#8a5427'] },
      { y: -18, shades: ['#8a5427', '#b57a44', '#8a5427', '#b57a44'] },
    ];
    for (const row of scaleRows) {
      for (let index = 0; index < 4; index += 1) {
        const sx = cx - 24 + index * 11;
        const sy = base + row.y + (index % 2) * 2;
        if (sliding && row.y < -30) continue;
        context.fillStyle = row.shades[index];
        context.beginPath();
        context.arc(sx, sy, 7, 0.15 * Math.PI, 0.95 * Math.PI);
        context.fill();
      }
    }
    context.fillStyle = PALETTE.turkeyBelly;
    context.beginPath();
    context.ellipse(cx + 7, base - 15, 17, sliding ? 9 : 14, 0, 0, Math.PI * 2);
    context.fill();
    // Wing: a layered fan of three feathers over the body's flank.
    const wingTilt = -0.3 + Math.sin(runPhase * 2) * 0.12;
    context.fillStyle = '#6e3f22';
    context.beginPath();
    context.ellipse(cx - 2, base - 22, 17, 10, wingTilt, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#4a2c14';
    context.lineWidth = 1.6;
    context.stroke();
    context.strokeStyle = 'rgba(232, 176, 122, 0.75)';
    context.lineWidth = 1.6;
    for (let index = 0; index < 3; index += 1) {
      context.beginPath();
      context.moveTo(cx - 14 + index * 3, base - 27 + index * 4);
      context.quadraticCurveTo(cx - 2, base - 21 + index * 4, cx + 10 - index * 2, base - 19 + index * 4);
      context.stroke();
    }
    if (!sliding) {
      // Neck, head, beak and wattle, held high while running.
      context.fillStyle = PALETTE.head;
      context.beginPath();
      context.ellipse(cx + 18, base - 38, 10, 7, -0.7, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.arc(cx + 24, base - 48, 11.5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = 'rgba(74, 44, 20, 0.5)';
      context.lineWidth = 1.4;
      context.stroke();
      // Beak: a pale upper mandible over a deeper lower one.
      context.fillStyle = PALETTE.beak;
      context.beginPath();
      context.moveTo(cx + 33, base - 51);
      context.lineTo(cx + 47, base - 45);
      context.lineTo(cx + 33, base - 43);
      context.closePath();
      context.fill();
      context.fillStyle = '#d9822b';
      context.beginPath();
      context.moveTo(cx + 33, base - 43);
      context.lineTo(cx + 43, base - 42);
      context.lineTo(cx + 33, base - 39);
      context.closePath();
      context.fill();
      context.fillStyle = PALETTE.wattle;
      context.beginPath();
      context.ellipse(cx + 30, base - 34, 5, 9, 0, 0, Math.PI * 2);
      context.fill();
      // The snood: the red flap draped over the beak.
      context.beginPath();
      context.ellipse(cx + 37, base - 53, 7, 3, 0.5, 0, Math.PI * 2);
      context.fill();
      // The eye, with its catch-light.
      context.fillStyle = '#222';
      context.beginPath();
      context.arc(cx + 27, base - 51, 2.6, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#fff';
      context.beginPath();
      context.arc(cx + 28, base - 52, 1, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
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

  // --- The farmer, chasing from the left: a face under a banded straw hat,
  // a shaded shirt and butcher's apron over overalls, one arm pumping and
  // the other raised high with the carving knife. ---
  function drawFarmer(farmer, runPhase, elapsed) {
    if (farmer.x < -120) return;
    const base = FIELD.groundY;
    const cx = farmer.x + 40;
    const legSwing = Math.sin(runPhase * 2.4) * 12;
    const searching = farmer.mode === 'search';
    if (!searching) drawDust(cx - 4, base, elapsed + 0.35, 4, '196, 158, 110');
    context.save();
    context.translate(cx, base);
    context.scale(FARMER_SCALE, FARMER_SCALE);
    context.translate(-cx, -base);
    // Legs in overalls, with dark boots.
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 6, base - 34);
    context.lineTo(cx - 6 + (searching ? 0 : legSwing), base - 6);
    context.moveTo(cx + 6, base - 34);
    context.lineTo(cx + 6 - (searching ? 0 : legSwing), base - 6);
    context.stroke();
    // Boots: a foot with a pale top band, under each leg's end.
    for (const sign of [-1, 1]) {
      const swing = searching ? 0 : (sign < 0 ? legSwing : -legSwing);
      const bx = cx + sign * 6 + swing;
      context.fillStyle = '#33231a';
      context.beginPath();
      context.ellipse(bx + 2, base - 3, 9, 4.5, 0, 0, Math.PI * 2);
      context.fill();
      context.fillRect(bx - 6, base - 9, 12, 6);
      context.fillStyle = '#57402c';
      context.fillRect(bx - 6, base - 9, 12, 2.5);
    }
    // Overalls, shaded down the right side, with a bib and buttons.
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(cx - 14, base - 66, 28, 34);
    context.fillStyle = 'rgba(0, 0, 0, 0.18)';
    context.fillRect(cx + 5, base - 66, 9, 34);
    context.fillStyle = '#c9a06a';
    context.beginPath();
    context.arc(cx - 8, base - 62, 1.8, 0, Math.PI * 2);
    context.arc(cx + 9, base - 62, 1.8, 0, Math.PI * 2);
    context.fill();
    // Shirt, with a shaded sleeve side.
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(cx - 16, base - 88, 32, 26);
    context.fillStyle = 'rgba(0, 0, 0, 0.15)';
    context.fillRect(cx + 7, base - 88, 9, 26);
    // The apron: a pale trapezoid over the front, lit on the left and shaded
    // on the right, with a pocket and its neck strap.
    context.fillStyle = '#f3e5c8';
    context.beginPath();
    context.moveTo(cx - 10, base - 78);
    context.lineTo(cx + 12, base - 78);
    context.lineTo(cx + 14, base - 32);
    context.lineTo(cx - 12, base - 32);
    context.closePath();
    context.fill();
    context.fillStyle = 'rgba(120, 84, 40, 0.22)';
    context.beginPath();
    context.moveTo(cx + 3, base - 78);
    context.lineTo(cx + 12, base - 78);
    context.lineTo(cx + 14, base - 32);
    context.lineTo(cx + 4, base - 32);
    context.closePath();
    context.fill();
    context.strokeStyle = '#d8c49a';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cx - 10, base - 78);
    context.lineTo(cx + 1, base - 88);
    context.lineTo(cx + 12, base - 78);
    context.stroke();
    context.strokeRect(cx - 6, base - 52, 13, 11);
    // The neckerchief: a red triangle at the throat.
    context.fillStyle = PALETTE.wattle;
    context.beginPath();
    context.moveTo(cx - 6, base - 88);
    context.lineTo(cx + 10, base - 88);
    context.lineTo(cx + 2, base - 76);
    context.closePath();
    context.fill();
    // The rear arm, pumping as he runs, with a hand at its end.
    context.strokeStyle = PALETTE.farmerShirt;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(cx - 12, base - 84);
    context.lineTo(cx - 24 - legSwing * 0.5, base - 62);
    context.stroke();
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx - 25 - legSwing * 0.5, base - 60, 4.5, 0, Math.PI * 2);
    context.fill();
    // The front arm: shading his eyes while he searches, or raised high with
    // the carving knife when he is on the turkey's tail.
    context.beginPath();
    if (searching) {
      context.moveTo(cx + 10, base - 84);
      context.lineTo(cx + 26, base - 98);
      context.stroke();
      context.fillStyle = PALETTE.farmerSkin;
      context.beginPath();
      context.arc(cx + 27, base - 99, 4.5, 0, Math.PI * 2);
      context.fill();
    } else {
      context.moveTo(cx + 13, base - 84);
      context.lineTo(cx + 30, base - 106);
      context.stroke();
      // The knife in the raised hand: a gripping fist, handle, then blade.
      context.fillStyle = PALETTE.farmerSkin;
      context.beginPath();
      context.arc(cx + 31, base - 107, 5, 0, Math.PI * 2);
      context.fill();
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
    // Head: skin, an ear, a nose, two eyes under brows — angled down hard
    // when he is close — and the moustache.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx + 4, base - 98, 13, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(cx - 8, base - 97, 3.4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = 'rgba(122, 74, 38, 0.7)';
    context.lineWidth = 1.6;
    context.beginPath();
    context.moveTo(cx + 15, base - 99);
    context.lineTo(cx + 18, base - 95);
    context.lineTo(cx + 15, base - 93);
    context.stroke();
    context.fillStyle = '#2b1a12';
    context.beginPath();
    context.arc(cx + 6, base - 100, 1.7, 0, Math.PI * 2);
    context.arc(cx + 13, base - 100, 1.7, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#4a3226';
    context.lineWidth = 2.2;
    context.beginPath();
    if (farmer.mode === 'close') {
      context.moveTo(cx + 2, base - 107);
      context.lineTo(cx + 9, base - 104);
      context.moveTo(cx + 16, base - 107);
      context.lineTo(cx + 10, base - 104);
    } else {
      context.moveTo(cx + 2, base - 105);
      context.lineTo(cx + 9, base - 105);
      context.moveTo(cx + 10, base - 105);
      context.lineTo(cx + 16, base - 105);
    }
    context.stroke();
    context.fillStyle = '#4a3226';
    context.fillRect(cx + 6, base - 94, 15, 4.5);
    context.beginPath();
    context.ellipse(cx + 13, base - 92, 8, 2.6, 0, 0, Math.PI * 2);
    context.fill();
    // Straw hat: brim with a shaded underside, crown with a red band.
    context.fillStyle = PALETTE.farmerHat;
    context.beginPath();
    context.ellipse(cx + 4, base - 108, 27, 6, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(0, 0, 0, 0.16)';
    context.beginPath();
    context.ellipse(cx + 4, base - 107, 27, 3.4, 0, 0, Math.PI);
    context.fill();
    context.fillStyle = PALETTE.farmerHat;
    context.fillRect(cx - 8, base - 122, 24, 13);
    context.fillStyle = PALETTE.wattle;
    context.fillRect(cx - 8, base - 113, 24, 4);
    context.restore();
    if (farmer.mode === 'close') {
      text('!', cx + 58, base - 168, 40, '#ff5a3c', 'center');
    } else if (searching) {
      text('?', cx + 58, base - 168, 36, PALETTE.text, 'center');
    }
  }

  return { drawTurkey, drawFarmer };
}
