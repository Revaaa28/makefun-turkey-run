// The things the world holds, drawn one kind at a time: carving knives,
// hanging pots, ovens that flame on a timer, hay bales, haystacks to hide
// in, corn and drumsticks to gather. Drawing only: an item in, pixels out.
import { PALETTE } from './config.js';

export function createProps(pen) {
  const { context, text } = pen;

  function drawKnife(item) {
    context.save();
    context.translate(item.x + item.width / 2, item.y + item.height / 2);
    context.rotate(-0.12);
    context.fillStyle = PALETTE.handle;
    context.fillRect(-item.width * 0.42, -item.height / 2, item.width * 0.22, item.height * 0.34);
    // Two rivets through the handle.
    context.fillStyle = '#c9ced6';
    context.beginPath();
    context.arc(-item.width * 0.36, -item.height * 0.33, 1.8, 0, Math.PI * 2);
    context.arc(-item.width * 0.28, -item.height * 0.33, 1.8, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.knife;
    context.beginPath();
    context.moveTo(-item.width * 0.2, -item.height * 0.16);
    context.lineTo(item.width * 0.42, -item.height * 0.16);
    context.lineTo(item.width * 0.1, item.height / 2);
    context.lineTo(-item.width * 0.2, item.height / 2);
    context.closePath();
    context.fill();
    // A shine line down the blade's flat.
    context.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-item.width * 0.14, -item.height * 0.05);
    context.lineTo(item.width * 0.3, -item.height * 0.05);
    context.stroke();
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
    // A lit arc down the pot's left flank and a band near its base.
    context.strokeStyle = 'rgba(255, 240, 200, 0.4)';
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 - 4, item.height / 2 - 4, 0, Math.PI * 0.7, Math.PI * 1.15);
    context.stroke();
    context.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height / 2 + 6, item.width / 2 - 3, item.height / 2 - 3, 0, 0.25 * Math.PI, 0.75 * Math.PI);
    context.stroke();
    context.fillStyle = '#2b2b2b';
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + 8, item.width / 2 - 4, 8, 0, 0, Math.PI * 2);
    context.fill();
    // Steam curling off the top: whatever is in there is hot.
    context.strokeStyle = 'rgba(255, 246, 227, 0.5)';
    context.lineWidth = 3;
    context.lineCap = 'round';
    for (const off of [-10, 8]) {
      context.beginPath();
      context.moveTo(item.x + item.width / 2 + off, item.y - 2);
      context.quadraticCurveTo(item.x + item.width / 2 + off - 6, item.y - 16, item.x + item.width / 2 + off + 2, item.y - 28);
      context.stroke();
    }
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
    // A handle bar across the oven door and rivets in its corners.
    context.fillStyle = '#c9ced6';
    context.fillRect(item.x + 16, item.y + 12, item.width - 32, 4);
    context.beginPath();
    context.arc(item.x + 6, item.y + 6, 2, 0, Math.PI * 2);
    context.arc(item.x + item.width - 6, item.y + 6, 2, 0, Math.PI * 2);
    context.fill();
    if (item.flame === 1) {
      // The flame jet, firing out of the top: 55 px above the oven's body,
      // with a white-hot core inside the orange.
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
      context.fillStyle = 'rgba(255, 255, 240, 0.85)';
      context.beginPath();
      context.moveTo(item.x + 36, item.y);
      context.quadraticCurveTo(item.x + item.width / 2, item.y - 22, item.x + item.width - 36, item.y);
      context.closePath();
      context.fill();
    } else if (item.timer < 0.6) {
      // Telegraph: the oven glows and smokes just before it fires, and says so.
      context.fillStyle = 'rgba(255, 123, 47, 0.35)';
      context.fillRect(item.x - 4, item.y - 14, item.width + 8, 14);
      context.fillStyle = 'rgba(60, 50, 45, 0.4)';
      for (const off of [-16, 12]) {
        context.beginPath();
        context.arc(item.x + item.width / 2 + off, item.y - 34 - Math.abs(off) * 0.4, 6, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.arc(item.x + item.width / 2 + off + 4, item.y - 50 - Math.abs(off) * 0.4, 8, 0, Math.PI * 2);
        context.fill();
      }
      text('HOT!', item.x + item.width / 2, item.y - 24, 20, PALETTE.ovenFlame, 'center');
    }
  }

  function drawBale(item) {
    context.fillStyle = PALETTE.bale;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, 0, Math.PI * 2);
    context.fill();
    // Spiral shading: the rolled straw, ring by ring toward the heart.
    context.strokeStyle = '#a67c2e';
    context.lineWidth = 3;
    for (const shrink of [10, 18, 26]) {
      context.beginPath();
      context.arc(item.x + item.width / 2, item.y + item.height / 2, Math.max(4, item.width / 2 - shrink), 0, Math.PI * 2);
      context.stroke();
    }
    context.strokeStyle = 'rgba(255, 240, 190, 0.5)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 - 5, Math.PI * 0.9, Math.PI * 1.5);
    context.stroke();
    // Loose straws escaping the roll.
    context.strokeStyle = '#c9a13b';
    context.lineWidth = 2;
    for (const [dx, dy, len] of [[-16, 12, 12], [14, 16, 10], [4, -18, 9]]) {
      context.beginPath();
      context.moveTo(item.x + item.width / 2 + dx, item.y + item.height / 2 + dy);
      context.lineTo(item.x + item.width / 2 + dx + len * 0.6, item.y + item.height / 2 + dy - len * 0.5);
      context.stroke();
    }
  }

  function drawHaystack(item, searching) {
    context.fillStyle = PALETTE.hay;
    context.beginPath();
    context.moveTo(item.x, item.y + item.height);
    context.quadraticCurveTo(item.x + item.width / 2, item.y - 34, item.x + item.width, item.y + item.height);
    context.closePath();
    context.fill();
    // A shaded right flank, so the stack has a round side and a lit side.
    context.fillStyle = 'rgba(146, 104, 30, 0.35)';
    context.beginPath();
    context.moveTo(item.x + item.width * 0.55, item.y + 2);
    context.quadraticCurveTo(item.x + item.width * 0.8, item.y + item.height * 0.4, item.x + item.width, item.y + item.height);
    context.lineTo(item.x + item.width * 0.55, item.y + item.height);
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
    context.strokeStyle = 'rgba(255, 244, 190, 0.65)';
    context.lineWidth = 2;
    for (let index = 0; index < 4; index += 1) {
      const x = item.x + 26 + index * 26;
      context.beginPath();
      context.moveTo(x, item.y + item.height - 20);
      context.lineTo(x + 6, item.y + 12);
      context.stroke();
    }
    // The stack advertises itself only while the farmer is hunting through
    // the yard for the bird already in it.
    if (searching) text('HIDE!', item.x + item.width / 2, item.y - 12, 20, PALETTE.text, 'center');
  }

  function drawCorn(item) {
    // Husk leaves on both sides, then the cob with its kernel rows.
    context.fillStyle = '#3f7a2e';
    context.beginPath();
    context.ellipse(item.x + item.width / 2 - 6, item.y + item.height - 1, 6, 10, -0.5, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(item.x + item.width / 2 + 6, item.y + item.height - 1, 6, 10, 0.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.corn;
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height / 2, 9, 12, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#d9a41f';
    for (let index = -1; index <= 1; index += 1) {
      context.fillRect(item.x + item.width / 2 + index * 5 - 1, item.y + 4, 2, item.height - 8);
    }
    // Kernel dots in offset rows, and a lit edge down the left.
    context.fillStyle = 'rgba(217, 164, 31, 0.85)';
    for (let row = 0; row < 4; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        context.beginPath();
        context.arc(item.x + item.width / 2 + col * 5 + (row % 2) * 2, item.y + 5 + row * 5, 1.3, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.strokeStyle = 'rgba(255, 250, 210, 0.7)';
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(item.x + item.width / 2, item.y + item.height / 2, 8, 11, 0, Math.PI * 0.8, Math.PI * 1.3);
    context.stroke();
  }

  function drawDrumstick(item) {
    context.fillStyle = PALETTE.drumstick;
    context.beginPath();
    context.ellipse(item.x + item.width / 2 - 4, item.y + item.height / 2, 16, 13, -0.4, 0, Math.PI * 2);
    context.fill();
    // Roasted shading: a deeper underside and a glossy highlight.
    context.fillStyle = 'rgba(146, 84, 32, 0.45)';
    context.beginPath();
    context.ellipse(item.x + item.width / 2 - 4, item.y + item.height / 2 + 5, 13, 8, -0.4, 0, Math.PI);
    context.fill();
    context.fillStyle = 'rgba(255, 240, 200, 0.5)';
    context.beginPath();
    context.ellipse(item.x + item.width / 2 - 9, item.y + item.height / 2 - 5, 6, 4, -0.4, 0, Math.PI * 2);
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

  return { drawKnife, drawPot, drawOven, drawBale, drawHaystack, drawCorn, drawDrumstick };
}
