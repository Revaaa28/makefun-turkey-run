// The two figures of the chase, drawn from flat canvas shapes: Gravy the
// turkey in profile, running to the right, and Amos Grubb the farmer behind
// him — overalls, a butcher's apron, a red neckerchief and a carving knife
// held high, so each reads at a glance. Drawing only: state in, pixels out.
import { FIELD, PALETTE } from './config.js';

export function createCharacters(pen) {
  const { context, text } = pen;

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

  return { drawTurkey, drawFarmer };
}
