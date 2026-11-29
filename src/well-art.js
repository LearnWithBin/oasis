import { WELL_SIZE, WATER } from './well-water.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function line(ctx, points, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}

function palm(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * tilt, scale);
  ellipse(ctx, 21, 5, 43, 12, '#94532942');
  line(ctx, [[0, 2], [-6, -23], [-10, -48], [-7, -72]], '#8c5635', 10);
  line(ctx, [[-2, 0], [-8, -27], [-12, -52], [-9, -71]], '#cd955a', 4);
  for (const [dx, dy, shade] of [[-52, 6, '#418656'], [-44, -28, '#559a57'], [-15, -43, '#6aaa5a'], [28, -36, '#76a955'], [51, -16, '#408c61'], [42, 14, '#2b7755']]) {
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(-8, -72);
    ctx.quadraticCurveTo(dx * .46, -102 + dy * .45, dx, -72 + dy);
    ctx.quadraticCurveTo(dx * .53, -73 + dy * .92, -8, -72);
    ctx.fill();
  }
  ellipse(ctx, -9, -71, 6, 4, '#596832');
  ctx.restore();
}

export function drawWellGround(ctx) {
  const { width, height } = WELL_SIZE;
  const sand = ctx.createLinearGradient(0, 0, width, height);
  sand.addColorStop(0, '#ffe6ad');
  sand.addColorStop(.55, '#efba72');
  sand.addColorStop(1, '#da9556');
  ctx.fillStyle = sand;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 165; i++) {
    const x = (i * 131.47) % width;
    const y = (i * 71.13) % height;
    ellipse(ctx, x, y, 1 + i % 3, .7 + i % 2, i % 2 ? '#a76e413b' : '#fff4ce85');
  }

  const { x, y, rx, ry } = WATER;
  ellipse(ctx, x + 13, y + 39, rx + 49, ry + 38, '#7c482e4d');
  ellipse(ctx, x, y + 27, rx + 41, ry + 29, '#a96842');
  ellipse(ctx, x, y + 9, rx + 45, ry + 28, '#c88d58');
  for (let i = 0; i < 56; i++) {
    const a = (i * 2 * Math.PI) / 56;
    const b = a + .101;
    polygon(ctx, [[x + (rx + 43) * Math.cos(a), y + (ry + 28) * Math.sin(a)],
      [x + (rx + 43) * Math.cos(b), y + (ry + 28) * Math.sin(b)],
      [x + rx * Math.cos(b), y + ry * Math.sin(b)],
      [x + rx * Math.cos(a), y + ry * Math.sin(a)]], ['#edd4a2','#e9c089','#f7dda8','#d6a773'][i % 4]);
  }
  ellipse(ctx, x, y, rx, ry, '#356a62');
  const water = ctx.createRadialGradient(x - 25, y + 6, 25, x, y, rx);
  water.addColorStop(0, '#167f8e');
  water.addColorStop(.67, '#23a5a5');
  water.addColorStop(1, '#7dd2b9');
  ellipse(ctx, x, y + 6, rx - 5, ry - 10, water);

  for (const [dx, dy] of [[-309, 52], [307, 52], [0, -165]]) {
    ellipse(ctx, x + dx, y + dy, 42, 17, '#d7c798');
    ellipse(ctx, x + dx, y + dy - 5, 41, 15, '#f3dba5');
  }
  polygon(ctx, [[420, 566], [538, 566], [526, 484], [434, 484]], '#63492f54');
  for (let i = 0; i < 7; i++) {
    const top = 484 + i * 11;
    const inset = (6 - i) * 2;
    polygon(ctx, [[424 + inset, top], [536 - inset, top], [536 - inset, top + 9], [424 + inset, top + 9]],
      ['#d6a267', '#c89459', '#e1b57b'][i % 3]);
  }
  for (const [px, py] of [[440, 482], [520, 482], [426, 550], [534, 550]]) {
    line(ctx, [[px, py + 7], [px, py - 11]], '#805335', 8);
    ellipse(ctx, px, py - 12, 4, 2.5, '#e3ba81');
  }

  palm(ctx, 122, 156, 1.04, 1);
  palm(ctx, 844, 161, .96, -1);
  palm(ctx, 91, 475, .85, -1);
  palm(ctx, 870, 501, 1.08, 1);
  palm(ctx, 800, 549, .59, -1);
}

export function drawWellActivity(ctx, time, boat, angle, afloat, moving, fishing) {
  for (let i = 0; i < 19; i++) {
    const phase = (time / 2800 + i * .171) % 1;
    const x = 480 + Math.cos(i * 2.4) * (70 + i % 5 * 42);
    const y = 300 + Math.sin(i * 2.4) * (35 + i % 5 * 25);
    const length = 7 + phase * 23;
    line(ctx, [[x - length, y], [x, y - 1], [x + length, y]], `rgba(221,255,234,${Math.sin(phase * Math.PI) * .37})`, 2);
  }
  if (fishing) {
    const { x, y } = fishing.point;
    ellipse(ctx, x, y, fishing.ready ? 16 : 7, fishing.ready ? 7 : 3, '#ddfbdb8c');
    ellipse(ctx, x, y - 4, 4, 6, '#e46737');
    ellipse(ctx, x, y - 7, 3, 2.5, '#fff6d8');
  }

  ctx.save();
  ctx.translate(boat.x, boat.y);
  ctx.rotate(angle);
  if (moving) {
    for (const offset of [0, 13, 26]) line(ctx, [[-30 - offset, -8], [-45 - offset, 0], [-30 - offset, 8]], '#beebd99a', 1.5);
  }
  ellipse(ctx, 0, 3, 36, 15, '#16494c62');
  ctx.fillStyle = '#85522e';
  ctx.beginPath();
  ctx.moveTo(-33, 0);
  ctx.quadraticCurveTo(-20, -20, 17, -13);
  ctx.quadraticCurveTo(28, -10, 36, 0);
  ctx.quadraticCurveTo(22, 14, 5, 16);
  ctx.quadraticCurveTo(-25, 17, -33, 0);
  ctx.fill();
  ellipse(ctx, 0, -1, 29, 11, '#edb675');
  line(ctx, [[-15, -9], [-15, 9]], '#af743f', 4);
  line(ctx, [[14, -8], [14, 8]], '#af743f', 4);
  if (afloat) {
    const stroke = moving ? Math.sin(time / 105) * 8 : 0;
    line(ctx, [[-3, 0], [6 + stroke, -25]], '#8e562e', 3);
    line(ctx, [[-3, 0], [6 + stroke, 25]], '#8e562e', 3);
    line(ctx, [[4 + stroke, -21], [7 + stroke, -28]], '#e2ab68', 5);
    line(ctx, [[4 + stroke, 21], [7 + stroke, 28]], '#e2ab68', 5);
    ellipse(ctx, -2, 0, 9, 8, '#ffe085');
    ellipse(ctx, 1, -2, 5, 5, '#825134');
    ellipse(ctx, 0, -4, 5, 3, '#fff5d3');
  }
  ctx.restore();
}
