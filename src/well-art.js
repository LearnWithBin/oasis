import { FISHING_SPOTS, WATER, WELL_DOCKS } from './well-water.js';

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

  for (const bank of FISHING_SPOTS) {
    ellipse(ctx, bank.x, bank.y + 5, 42, 17, '#d7c798');
    ellipse(ctx, bank.x, bank.y, 41, 15, '#f3dba5');
  }
  for (const dock of WELL_DOCKS) drawDock(ctx, dock);

  palm(ctx, 113, 157, 1.04, 1);
  palm(ctx, 1200, 152, .96, -1);
  palm(ctx, 91, 494, .85, -1);
  palm(ctx, 1230, 507, 1.08, 1);
  palm(ctx, 1140, 582, .59, -1);
}

function drawDock(ctx, { pier, boat, slot }) {
  const { x, y } = pier;
  const start = boat.y + 17;
  polygon(ctx, [[x - 46, y + 15], [x + 50, y + 15], [x + 39, start], [x - 40, start]], '#63492f59');
  for (let top = start; top < y + 8; top += 10) {
    const inset = (y + 8 - top) * .1;
    polygon(ctx, [[x - 43 + inset, top], [x + 43 - inset, top], [x + 43 - inset, top + 8], [x - 43 + inset, top + 8]],
      top % 3 < 1 ? '#e0bc86' : '#c79358');
  }
  for (const [px, py] of [[x - 34, start], [x + 34, start], [x - 41, y], [x + 41, y]]) {
    line(ctx, [[px, py + 9], [px, py - 12]], '#805335', 8);
    ellipse(ctx, px, py - 12, 4, 2.5, '#e3ba81');
  }
  const offset = slot < 3 ? -1 : 1;
  const base = x + offset * 22;
  const tip = [base + offset * 30, start - 30];
  line(ctx, [[base, start + 20], tip], '#543420', 3);
  line(ctx, [tip, [tip[0], start - 7]], '#fff5d6d9', 1.5);
  ellipse(ctx, tip[0], start - 7, 3, 3.5, '#ed623c');
}

export function drawDockLabels(ctx, labels) {
  ctx.save();
  ctx.font = 'bold 19px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  WELL_DOCKS.forEach(({ slot, pier }) => {
    const label = labels.find(dock => dock.slot === slot);
    const name = label?.label || `Dock ${slot}`;
    const width = ctx.measureText(name).width + 24;
    ctx.fillStyle = label?.mine ? '#854423' : '#164e52';
    ctx.fillRect(pier.x - width / 2, pier.y + 18, width, 29);
    ctx.fillStyle = '#fff6db';
    ctx.fillText(name, pier.x, pier.y + 33);
  });
  ctx.restore();
}

export function drawWellActivity(ctx, time, boat, angle, afloat, moving, fishing, avatar) {
  for (let i = 0; i < 19; i++) {
    const phase = (time / 2800 + i * .171) % 1;
    const x = WATER.x + Math.cos(i * 2.4) * (96 + i % 5 * 63);
    const y = WATER.y + Math.sin(i * 2.4) * (35 + i % 5 * 25);
    const length = 7 + phase * 23;
    line(ctx, [[x - length, y], [x, y - 1], [x + length, y]], `rgba(221,255,234,${Math.sin(phase * Math.PI) * .37})`, 2);
  }
  if (fishing) {
    const { x, y } = fishing.point;
    const dx = x - avatar.x, dy = y - avatar.y;
    const tip = [avatar.x + dx * .36, avatar.y + dy * .36 - 52];
    line(ctx, [[avatar.x, avatar.y - 43], tip], '#9a602d', 3);
    line(ctx, [tip, [x, y - 4]], '#fff6dccc', 1.2);
    ellipse(ctx, x, y, fishing.ready ? 16 : 7, fishing.ready ? 7 : 3, '#ddfbdb8c');
    ellipse(ctx, x, y - 4, 4, 6, '#e46737');
    ellipse(ctx, x, y - 7, 3, 2.5, '#fff6d8');
  }

  drawBoat(ctx, boat, angle, afloat, moving, time);
}

export function drawBoat(ctx, boat, angle = -Math.PI / 2, afloat = false, moving = false, time = 0) {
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
  }
  ctx.restore();
}
