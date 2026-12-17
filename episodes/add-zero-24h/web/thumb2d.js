// thumb2d.js - the Add a Zero thumbnail as a flat 2D cartoon illustration, drawn by hand in canvas (no 3D, no AI).
// Look: neon night city, black ball heads with purple rim light, glowing pink thought bubbles, chunky white and yellow title.
// Open thumb2d.html (served) and wait for window.DONE; engine/render/thumb2d.cjs saves the PNG.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#0a0612', RIM = '#c98bff', NEON = '#e24bff';
const TEXT = window.T2D_TEXT || [{ t: 'I ADD A', fill: 'white', size: 250 }, { t: 'ZERO.', fill: 'yellow', size: 285 }];

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function layer() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function tinted(src, col) { const L = layer(), c = L.getContext('2d'); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, W, H); return L; }
function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; }
function rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; }
function glow(c, x, y, r, col, a = 1, op = 'screen') { c.save(); c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = rad(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
// a capsule path (round-ended thick line) from p0 to p1
function capsule(c, x0, y0, x1, y1, w) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  c.beginPath(); c.moveTo(x0 + nx, y0 + ny); c.lineTo(x1 + nx, y1 + ny); c.arc(x1, y1, w / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  c.lineTo(x0 - nx, y0 - ny); c.arc(x0, y0, w / 2, a - Math.PI / 2, a + Math.PI / 2, true); c.closePath();
}
// neon tube: wide soft glow, coloured body, white-hot core
function neon(c, path, col, w, blur) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = col; c.shadowBlur = blur; c.strokeStyle = col;
  c.globalAlpha = 0.5; c.lineWidth = w * 2.6; path(); c.stroke();
  c.globalAlpha = 1; c.lineWidth = w; path(); c.stroke();
  c.shadowBlur = 0; c.strokeStyle = 'rgba(255,238,255,0.95)'; c.lineWidth = w * 0.36; path(); c.stroke();
  c.restore();
}
// a tapered brush stroke along a quadratic curve (eyebrows, lid lines)
function taper(c, p0, p1, p2, wmax, col, wmin = 1) {
  const N = 40, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), d = Math.hypot(dx, dy) || 1;
    const w = wmin + (wmax - wmin) * Math.pow(Math.sin(Math.PI * t), 0.7);
    L.push([x - dy / d * w / 2, y + dx / d * w / 2]); R.push([x + dy / d * w / 2, y - dx / d * w / 2]);
  }
  c.beginPath(); L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); R.reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
  c.fillStyle = col; c.fill();
}
function star4(c, x, y, s, col = '#fff7c2') {
  c.save(); c.translate(x, y); c.shadowColor = '#ffd84a'; c.shadowBlur = s * 1.2; c.fillStyle = col;
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? s * 0.22 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore();
}

// ------------------------------------------------------------------ background: neon city at night, softly blurred
function building(c, x, y, w, h, o, r) {
  c.fillStyle = lin(c, 0, y, 0, y + h, [[0, o.top], [1, o.bot]]); c.fillRect(x, y, w, h);
  if (o.side) { c.fillStyle = o.side; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + o.sw, y + o.sw * 0.5); c.lineTo(x + w + o.sw, y + h); c.lineTo(x + w, y + h); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(10,6,40,0.55)'; c.lineWidth = o.edge || 2; c.strokeRect(x, y, w, h);
  const ww = o.ww, wh = o.wh, gx = o.gx, gy = o.gy, cols = Math.max(1, Math.floor((w - gx) / (ww + gx))), x0 = x + (w - cols * (ww + gx) + gx) / 2;
  const pal = ['#ff7ae6', '#ffb0f0', '#ffd57a', '#9fe0ff', '#c9a2ff', '#ff9fd8'];
  for (let yy = y + gy; yy + wh < y + h - 10; yy += wh + gy) for (let i = 0; i < cols; i++) {
    const xx = x0 + i * (ww + gx), lit = r() < o.lit;
    if (lit) {
      const col = pal[(r() * pal.length) | 0];
      c.save(); c.shadowColor = col; c.shadowBlur = o.wglow; c.fillStyle = lin(c, 0, yy, 0, yy + wh, [[0, col], [1, 'rgba(120,60,200,0.9)']]); c.fillRect(xx, yy, ww, wh); c.restore();
    } else { c.fillStyle = 'rgba(20,14,70,0.85)'; c.fillRect(xx, yy, ww, wh); }
    if (o.frame) { c.strokeStyle = 'rgba(15,8,50,0.9)'; c.lineWidth = 3; c.strokeRect(xx, yy, ww, wh); c.beginPath(); c.moveTo(xx + ww / 2, yy); c.lineTo(xx + ww / 2, yy + wh); c.stroke(); }
  }
}
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(11);
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, '#0a0f52'], [0.4, '#22209e'], [0.75, '#4a2cc4'], [1, '#2a1870']]); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 170; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; c.beginPath(); c.arc(r() * W, r() * H * 0.5, r() < 0.12 ? 2.6 : 1.4, 0, TAU); c.fill(); }
  glow(c, 1300, 620, 900, 'rgba(150,70,255,0.55)', 1);
  // far skyline
  for (let i = 0; i < 30; i++) {
    const w = 60 + r() * 110, x = -60 + i * 70 + r() * 30, top = 300 + r() * 330;
    building(c, x, top, w, H - top, { top: '#1c1c6e', bot: '#3a2aa0', ww: 9, wh: 13, gx: 8, gy: 10, lit: 0.35, wglow: 6 }, r);
  }
  glow(c, 960, 760, 1100, 'rgba(120,60,240,0.35)', 1);
  // mid towers
  const mids = [[360, 150, 230], [640, 260, 190], [880, 120, 240], [1180, 60, 250], [1450, 200, 220], [1700, 90, 260]];
  for (const [x, top, w] of mids) building(c, x, top, w, H - top, { top: '#221f7a', bot: '#3d2ca8', side: 'rgba(16,12,60,0.85)', sw: 40, ww: 20, wh: 30, gx: 14, gy: 16, lit: 0.45, wglow: 10, edge: 3 }, r);
  // near buildings framing the left and right edges, big framed windows
  building(c, -40, -40, 330, H + 80, { top: '#2a2290', bot: '#47309c', side: '#1a1458', sw: 70, ww: 54, wh: 84, gx: 26, gy: 30, lit: 0.62, wglow: 22, frame: true, edge: 4 }, r);
  building(c, 1740, -40, 240, H + 80, { top: '#2a2290', bot: '#47309c', ww: 50, wh: 80, gx: 24, gy: 28, lit: 0.6, wglow: 20, frame: true, edge: 4 }, r);
  // haze: purple behind the hero, pink street light at the bottom
  glow(c, 1500, 420, 760, 'rgba(190,80,255,0.55)', 1);
  glow(c, 640, 1120, 760, 'rgba(255,80,210,0.45)', 1);
  ctx.save(); ctx.filter = 'blur(3px) saturate(1.25)'; ctx.drawImage(L, 0, 0); ctx.restore();
}

// ------------------------------------------------------------------ black ball head with purple rim light
function head(c, x, y, R, o = {}) {
  c.save();
  c.shadowColor = o.glow || '#b347ff'; c.shadowBlur = R * 0.28; c.fillStyle = INK; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  c.shadowBlur = 0;
  c.fillStyle = rad(c, x - R * 0.35, y - R * 0.45, R * 0.05, R * 1.05, [[0, '#2b1c44'], [0.5, '#100a1c'], [1, '#05030a']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  const lw = Math.max(4, R * 0.024);
  c.lineWidth = lw; c.strokeStyle = lin(c, x - R, y - R, x + R, y + R, [[0, '#f6d6ff'], [0.45, '#a24cff'], [0.7, '#7d3bff'], [1, '#e3b0ff']]);
  c.beginPath(); c.arc(x, y, R - lw / 2, 0, TAU); c.stroke();
  c.lineWidth = Math.max(3, R * 0.012); c.strokeStyle = '#140a22'; c.beginPath(); c.arc(x, y, R + 1.5, 0, TAU); c.stroke();
  c.restore();
}
// a black hand part: filled ink with a lilac rim line
function blackPart(c, path, lw = 4) { path(); c.fillStyle = INK; c.fill(); c.lineWidth = lw; c.strokeStyle = RIM; c.lineJoin = 'round'; c.stroke(); }

// ------------------------------------------------------------------ the hero: smug, orange hoodie, a gold zero spinning on one finger
const HC = [1520, 395], HR = 335;
function heroBody(c) {
  const [x, y] = HC;
  // hood bulging round the back of the head
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.ellipse(x, y + HR * 0.9, HR * 0.94, HR * 0.36, 0, 0, TAU);
  c.fillStyle = '#e0600f'; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  // torso
  c.beginPath(); c.moveTo(1150, H + 20); c.bezierCurveTo(1140, 930, 1180, 820, 1300, 775);
  c.bezierCurveTo(1420, 735, 1620, 735, 1760, 770); c.bezierCurveTo(1860, 795, 1930, 840, 1950, 880); c.lineTo(1950, H + 20); c.closePath();
  c.fillStyle = lin(c, 0, 740, 0, H, [[0, '#ff8f2a'], [0.6, '#f26a12'], [1, '#c94c08']]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  // purple rim on the left edge of the hoodie, warm highlight on the shoulder
  c.save(); c.clip();
  c.lineWidth = 26; c.strokeStyle = 'rgba(200,110,255,0.55)'; c.filter = 'blur(6px)';
  c.beginPath(); c.moveTo(1150, H); c.bezierCurveTo(1140, 930, 1180, 820, 1300, 775); c.stroke(); c.filter = 'none';
  c.fillStyle = 'rgba(255,190,120,0.35)'; c.beginPath(); c.ellipse(1640, 820, 200, 50, -0.08, 0, TAU); c.fill();
  // folds
  c.strokeStyle = 'rgba(150,50,0,0.55)'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [a, b, d] of [[[1330, 900], [1380, 980], [1360, 1060]], [[1700, 880], [1660, 960], [1690, 1050]], [[1800, 860], [1850, 930], [1880, 1000]]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
  c.restore();
  // hood rim / collar across the front, under the chin
  c.beginPath(); c.moveTo(x - HR * 0.9, y + HR * 0.9); c.bezierCurveTo(x - HR * 0.55, y + HR * 1.3, x + HR * 0.55, y + HR * 1.3, x + HR * 0.9, y + HR * 0.9);
  c.lineTo(x + HR * 0.84, y + HR * 1.02); c.bezierCurveTo(x + HR * 0.48, y + HR * 1.4, x - HR * 0.48, y + HR * 1.4, x - HR * 0.84, y + HR * 1.02); c.closePath();
  c.fillStyle = '#ff9a3a'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.restore();
}
function heroStrings(c) {
  const [x, y] = HC;
  for (const [sx, ex, k] of [[x - 85, x - 105, -1], [x + 85, x + 110, 1]]) {
    const y0 = y + HR * 1.28, y1 = y0 + 210;
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, y0); c.quadraticCurveTo(sx + k * 30, (y0 + y1) / 2, ex, y1);
    c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 15; c.stroke();
    capsule(c, ex, y1 - 4, ex + k * 4, y1 + 44, 26); c.fillStyle = '#d9d4e6'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(sx, y0, 15, 0, TAU); c.fillStyle = '#3a1a08'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
}
function heroFace(c) {
  const [x, y] = HC, R = HR;
  // half-lidded smug eyes, pupils sliding left toward the zero
  const eye = (ex, ey, rx, ry, rot, lidY, lidTilt, px, py) => {
    c.save(); c.translate(ex, ey); c.rotate(rot);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.save(); c.clip();
    c.fillStyle = lin(c, 0, -ry, 0, ry, [[0, '#a993ff'], [0.42, '#efeaff'], [0.6, '#ffffff'], [1, '#e9e2ff']]); c.fillRect(-rx, -ry, rx * 2, ry * 2);
    c.fillStyle = '#18123c'; c.beginPath(); c.ellipse(px * rx, py * ry, rx * 0.2, ry * 0.34, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px * rx - rx * 0.05, py * ry + ry * 0.05, rx * 0.055, 0, TAU); c.fill();
    // the lid: everything above a slanted line is head-black
    c.fillStyle = INK; c.beginPath(); c.moveTo(-rx - 4, -ry - 4); c.lineTo(rx + 4, -ry - 4); c.lineTo(rx + 4, lidY + lidTilt * rx); c.quadraticCurveTo(0, lidY + ry * 0.08, -rx - 4, lidY - lidTilt * rx); c.closePath(); c.fill();
    c.restore();
    c.strokeStyle = '#4a2a7c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-rx * 0.98, lidY - lidTilt * rx * 0.98); c.quadraticCurveTo(0, lidY + ry * 0.08, rx * 0.98, lidY + lidTilt * rx * 0.98); c.stroke();
    c.restore();
  };
  eye(x - R * 0.36, y + R * 0.05, R * 0.29, R * 0.23, -0.06, -R * 0.02, 0.12, -0.42, 0.06);
  eye(x + R * 0.36, y - R * 0.01, R * 0.27, R * 0.22, 0.05, -R * 0.04, -0.06, -0.48, 0.02);
  // one brow cocked high, the other low and flat
  taper(c, [x + R * 0.12, y - R * 0.26], [x + R * 0.35, y - R * 0.52], [x + R * 0.66, y - R * 0.34], R * 0.055, '#ffffff', 2);
  taper(c, [x + R * 0.1, y - R * 0.22], [x + R * 0.09, y - R * 0.16], [x + R * 0.15, y - R * 0.1], R * 0.03, '#ffffff', 2);
  taper(c, [x - R * 0.66, y - R * 0.2], [x - R * 0.4, y - R * 0.26], [x - R * 0.14, y - R * 0.2], R * 0.04, 'rgba(255,255,255,0.92)', 2);
  // the big lopsided grin
  c.save();
  c.beginPath(); c.moveTo(x - R * 0.5, y + R * 0.4); c.bezierCurveTo(x - R * 0.25, y + R * 0.92, x + R * 0.48, y + R * 0.86, x + R * 0.66, y + R * 0.3);
  c.bezierCurveTo(x + R * 0.38, y + R * 0.55, x - R * 0.08, y + R * 0.6, x - R * 0.5, y + R * 0.4); c.closePath();
  c.fillStyle = lin(c, 0, y + R * 0.35, 0, y + R * 0.85, [[0, '#d8ccff'], [0.3, '#ffffff'], [1, '#f1ecff']]); c.fill();
  c.lineWidth = 5; c.strokeStyle = '#3a2066'; c.stroke();
  c.restore();
}
// the raised arm: sleeve, black hand, index finger up, the gold zero spinning on top
const FT = [1068, 410];                                                // fingertip
function heroArm(c) {
  c.save(); c.lineJoin = 'round';
  // sleeve
  c.beginPath(); c.moveTo(1060, H + 20); c.bezierCurveTo(1060, 900, 1010, 760, 1010, 660); c.lineTo(1150, 640);
  c.bezierCurveTo(1170, 760, 1250, 900, 1300, H + 20); c.closePath();
  c.fillStyle = lin(c, 1000, 0, 1300, 0, [[0, '#ff9b3a'], [0.5, '#f57418'], [1, '#d4560a']]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(205,120,255,0.6)'; c.lineWidth = 22; c.filter = 'blur(5px)'; c.beginPath(); c.moveTo(1060, H); c.bezierCurveTo(1060, 900, 1010, 760, 1010, 660); c.stroke(); c.restore();
  // cuff
  c.beginPath(); c.moveTo(1004, 690); c.lineTo(1158, 668); c.lineTo(1150, 618); c.lineTo(1000, 636); c.closePath(); c.fillStyle = '#e8620f'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(120,40,0,0.6)'; c.lineWidth = 4; for (let i = 1; i < 6; i++) { const t = i / 6; c.beginPath(); c.moveTo(1000 + t * 150, 636 - t * 18 + 4); c.lineTo(1004 + t * 154, 690 - t * 22 - 4); c.stroke(); }
  // hand: fist with three curled fingers, thumb across, index finger straight up
  blackPart(c, () => { c.beginPath(); c.ellipse(1080, 560, 82, 72, -0.12, 0, TAU); }, 5);
  for (let i = 0; i < 3; i++) blackPart(c, () => capsule(c, 1032, 548 + i * 34, 1132, 540 + i * 34, 38), 4);
  blackPart(c, () => capsule(c, 1066, 520, FT[0], FT[1], 50), 5);
  blackPart(c, () => capsule(c, 1004, 560, 1078, 512, 40), 4);
  c.restore();
}
function goldZero(c, x, y, ry, rot) {
  const rx = ry * 0.76, th = ry * 0.44;
  glow(c, x, y, ry * 3.2, 'rgba(255,200,60,0.75)', 1, 'screen');
  glow(c, x, y, ry * 1.8, 'rgba(255,240,170,0.6)', 1, 'screen');
  c.save(); c.translate(x, y); c.rotate(rot);
  // spin lines
  c.strokeStyle = 'rgba(255,245,200,0.9)'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [a0, a1, k] of [[-2.6, -1.9, 1.35], [0.5, 1.2, 1.35], [-0.6, -0.1, 1.55], [2.5, 3.0, 1.55]]) { c.beginPath(); c.ellipse(0, 0, rx * k, ry * k * 0.9, 0, a0, a1); c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.moveTo(rx - th, 0); c.ellipse(0, 0, rx - th, ry - th * 0.82, 0, 0, TAU);
  c.fillStyle = lin(c, -rx, -ry, rx, ry, [[0, '#fff7a8'], [0.35, '#ffd92a'], [0.75, '#ffab00'], [1, '#e07a00']]); c.fill('evenodd');
  c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = th * 0.22;
  c.beginPath(); c.ellipse(0, 0, rx - th * 0.5, ry - th * 0.42, 0, -2.7, -1.75); c.stroke();
  c.beginPath(); c.ellipse(0, 0, rx - th * 0.5, ry - th * 0.42, 0, 0.35, 0.65); c.stroke();
  c.restore();
  const r = mulberry(7);
  for (let i = 0; i < 9; i++) { const a = r() * TAU, d = ry * (1.3 + r() * 0.9); star4(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 10 + r() * 22); }
}

// ------------------------------------------------------------------ the two shocked kids
function kid(c, x, y, R, o) {
  // body: hoodie shoulders, arms up to the hands
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 1.45, H + 20); c.bezierCurveTo(x - R * 1.4, y + R * 1.3, x - R * 1.1, y + R * 0.95, x, y + R * 0.92);
  c.bezierCurveTo(x + R * 1.1, y + R * 0.95, x + R * 1.4, y + R * 1.3, x + R * 1.45, H + 20); c.closePath();
  c.fillStyle = lin(c, 0, y + R, 0, H, [[0, o.hoodie[0]], [1, o.hoodie[1]]]); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(205,120,255,0.55)'; c.lineWidth = 20; c.filter = 'blur(5px)'; c.beginPath(); c.moveTo(x - R * 1.45, H); c.bezierCurveTo(x - R * 1.4, y + R * 1.3, x - R * 1.1, y + R * 0.95, x, y + R * 0.92); c.stroke(); c.restore();
  for (const [hx, hy, ang] of o.hands) {                                  // sleeves from the shoulders to the hands
    const sx = x + Math.sign(hx) * R * 1.05, sy = y + R * 1.45;
    capsule(c, sx, sy, x + hx * R, y + hy * R + R * 0.18, R * 0.36); c.fillStyle = o.hoodie[0]; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
  head(c, x, y, R);
  if (o.cap) {                                                            // Theo's yellow cap
    c.save(); c.beginPath(); c.arc(x, y, R - 3, 0, TAU); c.clip();
    c.beginPath(); c.moveTo(x - R * 1.1, y - R * 0.38); c.quadraticCurveTo(x, y - R * 0.58, x + R * 1.1, y - R * 0.38); c.lineTo(x + R * 1.1, y - R * 1.2); c.lineTo(x - R * 1.1, y - R * 1.2); c.closePath();
    c.fillStyle = lin(c, x - R, y - R, x + R * 0.6, y, [[0, '#fff08a'], [0.5, '#ffc61a'], [1, '#e89a00']]); c.fill();
    c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - R * 1.1, y - R * 0.38); c.quadraticCurveTo(x, y - R * 0.58, x + R * 1.1, y - R * 0.38); c.stroke();
    c.lineWidth = 4; c.strokeStyle = 'rgba(150,90,0,0.6)'; c.beginPath(); c.moveTo(x - R * 0.1, y - R); c.quadraticCurveTo(x - R * 0.05, y - R * 0.7, x, y - R * 0.5); c.stroke();
    c.restore();
    c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, R + 1, -Math.PI + 0.38, -0.38); c.stroke();
  }
  // huge round eyes, tiny pupils looking toward the hero
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.34, ey = y - R * 0.06, er = R * 0.34;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1030'; c.lineWidth = R * 0.03;
    c.beginPath(); c.ellipse(ex, ey, er, er * 1.1, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(170,150,230,0.35)'; c.beginPath(); c.ellipse(ex, ey - er * 0.7, er * 0.8, er * 0.32, 0, 0, TAU); c.fill();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + er * 0.22, ey + er * 0.02, er * 0.13, er * 0.16, 0, 0, TAU); c.fill();
    c.restore();
  }
  // worried brows
  taper(c, [x - R * 0.62, y - R * 0.42], [x - R * 0.4, y - R * 0.66], [x - R * 0.12, y - R * 0.58], R * 0.06, '#ffffff', 2);
  taper(c, [x + R * 0.12, y - R * 0.58], [x + R * 0.4, y - R * 0.66], [x + R * 0.62, y - R * 0.42], R * 0.06, '#ffffff', 2);
  // screaming mouth
  const mx = x + R * 0.04, my = y + R * 0.5, mw = R * 0.5, mh = R * 0.42;
  const mouth = () => { c.beginPath(); c.moveTo(mx - mw * 0.42, my - mh * 0.42); c.quadraticCurveTo(mx, my - mh * 0.62, mx + mw * 0.42, my - mh * 0.42);
    c.bezierCurveTo(mx + mw * 0.75, my + mh * 0.2, mx + mw * 0.45, my + mh * 0.62, mx, my + mh * 0.6); c.bezierCurveTo(mx - mw * 0.45, my + mh * 0.62, mx - mw * 0.75, my + mh * 0.2, mx - mw * 0.42, my - mh * 0.42); c.closePath(); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(mx, my + mh * 0.55, mw * 0.5, mh * 0.42, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(mx - mw, my - mh, mw * 2, mh * 0.62); c.restore();
  mouth(); c.lineWidth = R * 0.035; c.strokeStyle = '#2a0612'; c.lineJoin = 'round'; c.stroke();
  // sweat drops
  for (const [dx, dy, s] of o.drops) {
    const px = x + dx * R, py = y + dy * R, k = s * R;
    c.save(); c.beginPath(); c.moveTo(px, py - k); c.bezierCurveTo(px + k * 0.62, py - k * 0.1, px + k * 0.62, py + k * 0.62, px, py + k * 0.62); c.bezierCurveTo(px - k * 0.62, py + k * 0.62, px - k * 0.62, py - k * 0.1, px, py - k); c.closePath();
    c.fillStyle = lin(c, px, py - k, px, py + k, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px - k * 0.2, py + k * 0.15, k * 0.12, k * 0.2, 0.3, 0, TAU); c.fill(); c.restore();
  }
  // hands: palm and fingers, ink with lilac rim
  for (const [hx, hy, ang] of o.hands) {
    const px = x + hx * R, py = y + hy * R, s = R * 0.3;
    c.save(); c.translate(px, py); c.rotate(ang);
    blackPart(c, () => { c.beginPath(); c.ellipse(0, s * 0.35, s * 0.72, s * 0.8, 0, 0, TAU); }, 4);
    for (let i = 0; i < 4; i++) { const fx = -s * 0.5 + i * s * 0.34; blackPart(c, () => capsule(c, fx, s * 0.1, fx + (i - 1.5) * s * 0.12, -s * (0.85 + (i === 1 || i === 2 ? 0.2 : 0)), s * 0.3), 3.5); }
    blackPart(c, () => capsule(c, s * 0.5 * Math.sign(hx || 1), s * 0.55, s * 0.95 * Math.sign(hx || 1), s * 0.05, s * 0.3), 3.5);
    c.restore();
  }
}

// ------------------------------------------------------------------ glowing pink thought bubbles
function bubble(cx, cy, w, h, trail, seed, icon) {
  const M = layer(), m = M.getContext('2d'), r = mulberry(seed), n = 12;
  m.fillStyle = '#fff';
  m.beginPath(); m.ellipse(cx, cy, w * 0.42, h * 0.36, 0, 0, TAU); m.fill();
  for (let i = 0; i < n; i++) { const a = i / n * TAU, bx = cx + Math.cos(a) * w * 0.4, by = cy + Math.sin(a) * h * 0.33, br = (w + h) * 0.1 * (0.85 + r() * 0.35); m.beginPath(); m.arc(bx, by, br, 0, TAU); m.fill(); }
  for (const [tx, ty, tr] of trail) { m.beginPath(); m.arc(tx, ty, tr, 0, TAU); m.fill(); }
  // glow, magenta outline, white inner line, soft pink fill
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(22px)'; ctx.drawImage(tinted(M, '#ff3fd0'), 0, 0); ctx.drawImage(tinted(M, '#ff3fd0'), 0, 0); ctx.restore();
  const mag = tinted(M, '#ff45d6'), wht = tinted(M, '#ffffff'), ink = tinted(M, '#2a0636');
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ctx.drawImage(ink, Math.cos(a) * 14, Math.sin(a) * 14); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ctx.drawImage(mag, Math.cos(a) * 10, Math.sin(a) * 10); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.drawImage(wht, Math.cos(a) * 4, Math.sin(a) * 4); }
  const F = layer(), f = F.getContext('2d'); f.drawImage(M, 0, 0); f.globalCompositeOperation = 'source-in';
  f.fillStyle = rad(f, cx - w * 0.1, cy - h * 0.15, 10, Math.max(w, h) * 0.75, [[0, '#fff4fd'], [0.6, '#ffd2f4'], [1, '#ff9be6']]); f.fillRect(0, 0, W, H);
  ctx.drawImage(F, 0, 0);
  icon(ctx, cx, cy);
}
function pancakes(c, cx, cy) {
  const n = 7, pw = 170, ph = 40, step = 21, y0 = cy + 62;
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.ellipse(cx, y0 + 18, pw * 0.72, 22, 0, 0, TAU); c.fillStyle = '#f4f1ff'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  for (let i = 0; i < n; i++) {
    const y = y0 - i * step, x = cx + Math.sin(i * 1.9) * 7;
    capsule(c, x - pw / 2 + ph / 2, y, x + pw / 2 - ph / 2, y, ph);
    c.fillStyle = lin(c, 0, y - ph / 2, 0, y + ph / 2, [[0, '#ffd27a'], [0.45, '#eaa443'], [1, '#b8661a']]); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  }
  // syrup over the top and dripping down, a pat of butter
  const ty = y0 - (n - 1) * step - 6, tx = cx + Math.sin((n - 1) * 1.9) * 7;
  c.beginPath(); c.moveTo(tx - 72, ty - 4); c.quadraticCurveTo(tx, ty - 26, tx + 72, ty - 4); c.lineTo(tx + 66, ty + 40); c.quadraticCurveTo(tx + 58, ty + 52, tx + 52, ty + 38);
  c.lineTo(tx + 30, ty + 10); c.lineTo(tx + 10, ty + 62); c.quadraticCurveTo(tx, ty + 76, tx - 10, ty + 60); c.lineTo(tx - 28, ty + 12); c.lineTo(tx - 54, ty + 30); c.quadraticCurveTo(tx - 66, ty + 38, tx - 70, ty + 22); c.closePath();
  c.fillStyle = lin(c, 0, ty - 20, 0, ty + 70, [[0, '#c4661c'], [1, '#7a3008']]); c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = 'rgba(255,220,170,0.8)'; c.beginPath(); c.ellipse(tx - 30, ty - 6, 16, 5, -0.2, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(tx - 22, ty - 26); c.lineTo(tx + 18, ty - 30); c.lineTo(tx + 24, ty - 10); c.lineTo(tx - 18, ty - 6); c.closePath(); c.fillStyle = '#ffe873'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.restore();
}
function cash(c, cx, cy) {
  c.save(); c.lineJoin = 'round';
  const bill = (x, y, top) => {
    c.beginPath(); c.moveTo(x - 92, y); c.lineTo(x + 40, y - 40); c.lineTo(x + 112, y - 6); c.lineTo(x - 20, y + 34); c.closePath();
    c.fillStyle = top ? '#6ee07a' : '#4cc35d'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    if (top) {
      c.strokeStyle = '#1f7a33'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 72, y + 1); c.lineTo(x + 40, y - 32); c.lineTo(x + 94, y - 6); c.lineTo(x - 18, y + 26); c.closePath(); c.stroke();
      c.fillStyle = '#2f9d45'; c.beginPath(); c.ellipse(x + 10, y - 3, 26, 14, -0.3, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(x - 30, y - 22); c.lineTo(x + 10, y - 34); c.lineTo(x + 62, y + 2); c.lineTo(x + 22, y + 16); c.closePath(); c.fillStyle = '#ffd94a'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    }
  };
  for (let i = 0; i < 7; i++) {
    const y = cy + 60 - i * 15;
    c.fillStyle = '#2f8f40'; c.beginPath(); c.moveTo(cx - 112, y); c.lineTo(cx - 40, y + 34); c.lineTo(cx - 40, y + 46); c.lineTo(cx - 112, y + 12); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(cx - 40, y + 34); c.lineTo(cx + 92, y - 6); c.lineTo(cx + 92, y + 6); c.lineTo(cx - 40, y + 46); c.closePath(); c.fillStyle = '#3aa64c'; c.fill(); c.stroke();
    bill(cx - 20, y, i === 6);
  }
  // a big green arrow shooting up
  const ax = cx + 125, ay = cy + 30;
  c.beginPath(); c.moveTo(ax - 18, ay + 60); c.lineTo(ax - 18, ay - 20); c.lineTo(ax - 46, ay - 20); c.lineTo(ax, ay - 82); c.lineTo(ax + 46, ay - 20); c.lineTo(ax + 18, ay - 20); c.lineTo(ax + 18, ay + 60); c.closePath();
  c.fillStyle = lin(c, 0, ay - 82, 0, ay + 60, [[0, '#a6ff7a'], [1, '#28b43c']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.restore();
}

// ------------------------------------------------------------------ the title: chunky, black outline, drop shadow, hand-set letters
function title(c, lines, x0, y0) {
  const r = mulberry(31); let y = y0;
  for (const L of lines) {
    const S = L.size, sx = 0.9; y += S * 0.74;
    c.save(); c.font = `900 ${S}px RubikBlack`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.miterLimit = 2;
    const chars = [...L.t], xs = chars.map((_, i) => c.measureText(L.t.slice(0, i)).width * sx - i * S * 0.012 + (L.t.slice(0, i).split(' ').length - 1) * S * 0.16);
    const jit = chars.map(() => [(r() - 0.5) * 0.05, (r() - 0.5) * S * 0.035]);
    const each = (fn) => chars.forEach((ch, i) => { if (ch === ' ') return; c.save(); const w = c.measureText(ch).width * sx; c.translate(x0 + xs[i] + w / 2, y + jit[i][1]); c.rotate(jit[i][0] - 0.02); c.scale(sx, 1); fn(ch, -c.measureText(ch).width / 2); c.restore(); });
    // drop shadow, then thick outline, then fill
    each((ch, ox) => { c.translate(S * 0.035, S * 0.06); c.lineWidth = S * 0.25; c.strokeStyle = 'rgba(8,4,20,0.9)'; c.strokeText(ch, ox, 0); c.fillStyle = 'rgba(8,4,20,0.9)'; c.fillText(ch, ox, 0); });
    each((ch, ox) => { c.lineWidth = S * 0.2; c.strokeStyle = '#07040e'; c.strokeText(ch, ox, 0); });
    each((ch, ox) => {
      c.fillStyle = L.fill === 'yellow' ? lin(c, 0, -S * 0.72, 0, 0, [[0, '#fff65c'], [0.55, '#ffe41a'], [1, '#ffc400']]) : lin(c, 0, -S * 0.72, 0, 0, [[0, '#ffffff'], [0.8, '#ffffff'], [1, '#eef0fa']]);
      c.fillText(ch, ox, 0);
    });
    c.restore();
    y += S * 0.1;
  }
}

// ------------------------------------------------------------------ compose
async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  background();
  // neon power rings round the hero's head
  const [hx, hy] = HC;
  for (const [k, a0, a1] of [[1.1, -2.62, -1.98], [1.1, -1.16, -0.2], [1.24, -2.5, -2.06], [1.24, -1.06, -0.3], [1.38, -2.38, -2.14], [1.38, -0.96, -0.42]]) {
    const arc = () => { ctx.beginPath(); ctx.arc(hx, hy, HR * k, a0, a1); };
    neon(ctx, arc, '#ff3df0', 16, 50); neon(ctx, arc, '#f070ff', 9, 20);
  }
  // kids, bubbles above them
  bubble(285, 585, 330, 230, [[300, 716, 20], [318, 752, 12]], 3, pancakes);
  bubble(690, 600, 340, 230, [[680, 732, 19], [672, 768, 11]], 5, cash);
  kid(ctx, 265, 905, 165, { hoodie: ['#4a86ff', '#2a52c8'], cap: true, hands: [[-1.02, 0.2, -0.35], [1.02, 0.2, 0.35]], drops: [[-0.62, 0.28, 0.12], [-0.5, 0.48, 0.09]] });
  kid(ctx, 675, 930, 150, { hoodie: ['#ff7fb0', '#d94f86'], hands: [[-0.36, 1.0, -0.15], [0.42, 1.0, 0.15]], drops: [[-0.66, 0.3, 0.12]] });
  // hero
  heroBody(ctx); heroStrings(ctx);
  head(ctx, hx, hy, HR, { glow: '#c04bff' });
  neon(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy, HR + 3, 0, TAU); }, '#d35cff', 7, 36);
  heroFace(ctx);
  heroArm(ctx);
  goldZero(ctx, FT[0] - 6, FT[1] - 140, 110, -0.12);
  // title
  title(ctx, TEXT, 58, 22);
  // finish: gentle bloom and a light vignette
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.22; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 500, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,30,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
