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

  return { drawKnife, drawPot, drawOven, drawBale, drawHaystack, drawCorn, drawDrumstick };
}
