// thumb2d_v2_city.js - second Feel No Pain thumbnail (neon city, smug thumbs up, thought bubbles). Kept for reference; thumb2d.js is the current one.
// Same look as the Add a Zero neon thumbnail: glowing city, black ball heads with rim light, glowing thought bubbles,
// chunky white and yellow title. Here: a smug kid in a red hoodie gives a thumbs up while two friends picture a
// twisted ankle and a cracked bone. Palette: window.T2D_PAL = 'orange' (default, warm sunset) or 'purple' (neon night).
// Open thumb2d.html (served) and wait for window.DONE; engine/render/thumb2d.cjs saves the PNG.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#0a0612';
const TEXT = window.T2D_TEXT || [{ t: 'I FEEL', fill: 'white', size: 250 }, { t: 'NOTHING.', fill: 'yellow', size: 250 }];
const PALS = {
  purple: {
    sky: [[0, '#0a0f52'], [0.4, '#22209e'], [0.75, '#4a2cc4'], [1, '#2a1870']], stars: 170,
    glowBack: 'rgba(150,70,255,0.55)', glowMid: 'rgba(120,60,240,0.35)',
    far: ['#1c1c6e', '#3a2aa0'], mid: ['#221f7a', '#3d2ca8', 'rgba(16,12,60,0.85)'], near: ['#2a2290', '#47309c', '#1a1458'],
    win: ['#ff7ae6', '#ffb0f0', '#ffd57a', '#9fe0ff', '#c9a2ff', '#ff9fd8'], winBot: 'rgba(120,60,200,0.9)', winOff: 'rgba(20,14,70,0.85)', winFrame: 'rgba(15,8,50,0.9)', edge: 'rgba(10,6,40,0.55)',
    hazeHero: 'rgba(190,80,255,0.55)', hazeLow: 'rgba(255,80,210,0.45)',
    headGlow: '#b347ff', headIn: '#2b1c44', rimGrad: ['#f6d6ff', '#a24cff', '#7d3bff', '#e3b0ff'], rim: '#c98bff', rimSoft: 'rgba(205,120,255,0.55)',
    ring: ['#ff3df0', '#f070ff'], core: 'rgba(255,238,255,0.95)', heroNeon: '#d35cff',
    bub: ['#ff3fd0', '#ff45d6', '#2a0636'], bubFill: ['#fff4fd', '#ffd2f4', '#ff9be6'],
    vig: 'rgba(10,0,30,0.45)', eyeTop: '#a993ff', eyeLow: '#e9e2ff', pupil: '#18123c', lid: '#4a2a7c', grin: ['#d8ccff', '#3a2066'],
  },
  orange: {
    sky: [[0, '#5a1430'], [0.3, '#b02e2e'], [0.58, '#f26a26'], [0.82, '#ffa640'], [1, '#d8622a']], stars: 30,
    glowBack: 'rgba(255,140,60,0.55)', glowMid: 'rgba(255,110,50,0.32)',
    far: ['#7c2830', '#a83c2e'], mid: ['#5c1a2c', '#8e3230', 'rgba(48,10,24,0.85)'], near: ['#66202c', '#963a34', '#3e1020'],
    win: ['#ffd36a', '#ffb347', '#ffe9a0', '#ff8a5a', '#ffc6d8', '#ffcf7a'], winBot: 'rgba(210,80,40,0.9)', winOff: 'rgba(70,18,26,0.85)', winFrame: 'rgba(40,8,24,0.9)', edge: 'rgba(40,8,24,0.55)',
    hazeHero: 'rgba(255,150,60,0.6)', hazeLow: 'rgba(255,100,70,0.45)',
    headGlow: '#ff8a2a', headIn: '#3a2016', rimGrad: ['#fff1c8', '#ffb347', '#ff7a1a', '#ffd9a0'], rim: '#ffb46b', rimSoft: 'rgba(255,170,90,0.6)',
    ring: ['#ff6a1a', '#ffb347'], core: 'rgba(255,248,225,0.95)', heroNeon: '#ff9a3a',
    bub: ['#ff9a2a', '#ff8a2a', '#3a1206'], bubFill: ['#fffaf0', '#ffe6c4', '#ffc489'],
    vig: 'rgba(40,6,10,0.45)', eyeTop: '#ffc79a', eyeLow: '#fff0e2', pupil: '#2a1208', lid: '#6a3416', grin: ['#ffe0c4', '#5a2a10'],
  },
};
const P = PALS[window.T2D_PAL] || PALS.orange;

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
  c.shadowBlur = 0; c.strokeStyle = P.core; c.lineWidth = w * 0.36; path(); c.stroke();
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

// ------------------------------------------------------------------ background: glowing city, softly blurred
function building(c, x, y, w, h, o, r) {
  c.fillStyle = lin(c, 0, y, 0, y + h, [[0, o.top], [1, o.bot]]); c.fillRect(x, y, w, h);
  if (o.side) { c.fillStyle = o.side; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + o.sw, y + o.sw * 0.5); c.lineTo(x + w + o.sw, y + h); c.lineTo(x + w, y + h); c.closePath(); c.fill(); }
  c.strokeStyle = P.edge; c.lineWidth = o.edge || 2; c.strokeRect(x, y, w, h);
  const ww = o.ww, wh = o.wh, gx = o.gx, gy = o.gy, cols = Math.max(1, Math.floor((w - gx) / (ww + gx))), x0 = x + (w - cols * (ww + gx) + gx) / 2;
  for (let yy = y + gy; yy + wh < y + h - 10; yy += wh + gy) for (let i = 0; i < cols; i++) {
    const xx = x0 + i * (ww + gx), lit = r() < o.lit;
    if (lit) {
      const col = P.win[(r() * P.win.length) | 0];
      c.save(); c.shadowColor = col; c.shadowBlur = o.wglow; c.fillStyle = lin(c, 0, yy, 0, yy + wh, [[0, col], [1, P.winBot]]); c.fillRect(xx, yy, ww, wh); c.restore();
    } else { c.fillStyle = P.winOff; c.fillRect(xx, yy, ww, wh); }
    if (o.frame) { c.strokeStyle = P.winFrame; c.lineWidth = 3; c.strokeRect(xx, yy, ww, wh); c.beginPath(); c.moveTo(xx + ww / 2, yy); c.lineTo(xx + ww / 2, yy + wh); c.stroke(); }
  }
}
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(11);
  c.fillStyle = lin(c, 0, 0, 0, H, P.sky); c.fillRect(0, 0, W, H);
  for (let i = 0; i < P.stars; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; c.beginPath(); c.arc(r() * W, r() * H * 0.4, r() < 0.12 ? 2.6 : 1.4, 0, TAU); c.fill(); }
  glow(c, 1300, 620, 900, P.glowBack, 1);
  for (let i = 0; i < 30; i++) {
    const w = 60 + r() * 110, x = -60 + i * 70 + r() * 30, top = 300 + r() * 330;
    building(c, x, top, w, H - top, { top: P.far[0], bot: P.far[1], ww: 9, wh: 13, gx: 8, gy: 10, lit: 0.35, wglow: 6 }, r);
  }
  glow(c, 960, 760, 1100, P.glowMid, 1);
  const mids = [[360, 150, 230], [640, 260, 190], [880, 120, 240], [1180, 60, 250], [1450, 200, 220], [1700, 90, 260]];
  for (const [x, top, w] of mids) building(c, x, top, w, H - top, { top: P.mid[0], bot: P.mid[1], side: P.mid[2], sw: 40, ww: 20, wh: 30, gx: 14, gy: 16, lit: 0.45, wglow: 10, edge: 3 }, r);
  building(c, -40, -40, 330, H + 80, { top: P.near[0], bot: P.near[1], side: P.near[2], sw: 70, ww: 54, wh: 84, gx: 26, gy: 30, lit: 0.62, wglow: 22, frame: true, edge: 4 }, r);
  building(c, 1740, -40, 240, H + 80, { top: P.near[0], bot: P.near[1], ww: 50, wh: 80, gx: 24, gy: 28, lit: 0.6, wglow: 20, frame: true, edge: 4 }, r);
  glow(c, 1500, 420, 760, P.hazeHero, 1);
  glow(c, 640, 1120, 760, P.hazeLow, 1);
  ctx.save(); ctx.filter = 'blur(3px) saturate(1.25)'; ctx.drawImage(L, 0, 0); ctx.restore();
}

// ------------------------------------------------------------------ black ball head with rim light
function head(c, x, y, R, o = {}) {
  c.save();
  c.shadowColor = o.glow || P.headGlow; c.shadowBlur = R * 0.28; c.fillStyle = INK; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  c.shadowBlur = 0;
  c.fillStyle = rad(c, x - R * 0.35, y - R * 0.45, R * 0.05, R * 1.05, [[0, P.headIn], [0.5, '#100a12'], [1, '#05030a']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  const lw = Math.max(4, R * 0.024);
  c.lineWidth = lw; c.strokeStyle = lin(c, x - R, y - R, x + R, y + R, [[0, P.rimGrad[0]], [0.45, P.rimGrad[1]], [0.7, P.rimGrad[2]], [1, P.rimGrad[3]]]);
  c.beginPath(); c.arc(x, y, R - lw / 2, 0, TAU); c.stroke();
  c.lineWidth = Math.max(3, R * 0.012); c.strokeStyle = '#140a14'; c.beginPath(); c.arc(x, y, R + 1.5, 0, TAU); c.stroke();
  c.restore();
}
// a black hand part: filled ink with a rim line
function blackPart(c, path, lw = 4) { path(); c.fillStyle = INK; c.fill(); c.lineWidth = lw; c.strokeStyle = P.rim; c.lineJoin = 'round'; c.stroke(); }

// ------------------------------------------------------------------ the hero: smug grin, red hoodie, thumbs up
const HC = [1520, 395], HR = 335;
const RED = ['#ff5a44', '#e8261c', '#a8100c'];
function heroBody(c) {
  const [x, y] = HC;
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.ellipse(x, y + HR * 0.9, HR * 0.94, HR * 0.36, 0, 0, TAU);
  c.fillStyle = '#c41a14'; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(1150, H + 20); c.bezierCurveTo(1140, 930, 1180, 820, 1300, 775);
  c.bezierCurveTo(1420, 735, 1620, 735, 1760, 770); c.bezierCurveTo(1860, 795, 1930, 840, 1950, 880); c.lineTo(1950, H + 20); c.closePath();
  c.fillStyle = lin(c, 0, 740, 0, H, [[0, RED[0]], [0.6, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip();
  c.lineWidth = 26; c.strokeStyle = P.rimSoft; c.filter = 'blur(6px)';
  c.beginPath(); c.moveTo(1150, H); c.bezierCurveTo(1140, 930, 1180, 820, 1300, 775); c.stroke(); c.filter = 'none';
  c.fillStyle = 'rgba(255,170,150,0.32)'; c.beginPath(); c.ellipse(1640, 820, 200, 50, -0.08, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(110,8,4,0.55)'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [a, b, d] of [[[1330, 900], [1380, 980], [1360, 1060]], [[1700, 880], [1660, 960], [1690, 1050]], [[1800, 860], [1850, 930], [1880, 1000]]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
  c.restore();
  c.beginPath(); c.moveTo(x - HR * 0.9, y + HR * 0.9); c.bezierCurveTo(x - HR * 0.55, y + HR * 1.3, x + HR * 0.55, y + HR * 1.3, x + HR * 0.9, y + HR * 0.9);
  c.lineTo(x + HR * 0.84, y + HR * 1.02); c.bezierCurveTo(x + HR * 0.48, y + HR * 1.4, x - HR * 0.48, y + HR * 1.4, x - HR * 0.84, y + HR * 1.02); c.closePath();
  c.fillStyle = '#ff4a38'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.restore();
}
function heroStrings(c) {
  const [x, y] = HC;
  for (const [sx, ex, k] of [[x - 85, x - 105, -1], [x + 85, x + 110, 1]]) {
    const y0 = y + HR * 1.28, y1 = y0 + 210;
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, y0); c.quadraticCurveTo(sx + k * 30, (y0 + y1) / 2, ex, y1);
    c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 15; c.stroke();
    capsule(c, ex, y1 - 4, ex + k * 4, y1 + 44, 26); c.fillStyle = '#e4dcdc'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(sx, y0, 15, 0, TAU); c.fillStyle = '#3a0806'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
}
function heroFace(c) {
  const [x, y] = HC, R = HR;
  // half-lidded smug eyes, pupils sliding left toward the friends
  const eye = (ex, ey, rx, ry, rot, lidY, lidTilt, px, py) => {
    c.save(); c.translate(ex, ey); c.rotate(rot);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.save(); c.clip();
    c.fillStyle = lin(c, 0, -ry, 0, ry, [[0, P.eyeTop], [0.42, '#fdf8f4'], [0.6, '#ffffff'], [1, P.eyeLow]]); c.fillRect(-rx, -ry, rx * 2, ry * 2);
    c.fillStyle = P.pupil; c.beginPath(); c.ellipse(px * rx, py * ry, rx * 0.2, ry * 0.34, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px * rx - rx * 0.05, py * ry + ry * 0.05, rx * 0.055, 0, TAU); c.fill();
    c.fillStyle = INK; c.beginPath(); c.moveTo(-rx - 4, -ry - 4); c.lineTo(rx + 4, -ry - 4); c.lineTo(rx + 4, lidY + lidTilt * rx); c.quadraticCurveTo(0, lidY + ry * 0.08, -rx - 4, lidY - lidTilt * rx); c.closePath(); c.fill();
    c.restore();
    c.strokeStyle = P.lid; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-rx * 0.98, lidY - lidTilt * rx * 0.98); c.quadraticCurveTo(0, lidY + ry * 0.08, rx * 0.98, lidY + lidTilt * rx * 0.98); c.stroke();
    c.restore();
  };
  eye(x - R * 0.36, y + R * 0.05, R * 0.29, R * 0.23, -0.06, -R * 0.02, 0.12, -0.42, 0.06);
  eye(x + R * 0.36, y - R * 0.01, R * 0.27, R * 0.22, 0.05, -R * 0.04, -0.06, -0.48, 0.02);
  taper(c, [x + R * 0.12, y - R * 0.26], [x + R * 0.35, y - R * 0.52], [x + R * 0.66, y - R * 0.34], R * 0.055, '#ffffff', 2);
  taper(c, [x + R * 0.1, y - R * 0.22], [x + R * 0.09, y - R * 0.16], [x + R * 0.15, y - R * 0.1], R * 0.03, '#ffffff', 2);
  taper(c, [x - R * 0.66, y - R * 0.2], [x - R * 0.4, y - R * 0.26], [x - R * 0.14, y - R * 0.2], R * 0.04, 'rgba(255,255,255,0.92)', 2);
  c.save();
  c.beginPath(); c.moveTo(x - R * 0.5, y + R * 0.4); c.bezierCurveTo(x - R * 0.25, y + R * 0.92, x + R * 0.48, y + R * 0.86, x + R * 0.66, y + R * 0.3);
  c.bezierCurveTo(x + R * 0.38, y + R * 0.55, x - R * 0.08, y + R * 0.6, x - R * 0.5, y + R * 0.4); c.closePath();
  c.fillStyle = lin(c, 0, y + R * 0.35, 0, y + R * 0.85, [[0, P.grin[0]], [0.3, '#ffffff'], [1, '#f8f2ee']]); c.fill();
  c.lineWidth = 5; c.strokeStyle = P.grin[1]; c.stroke();
  c.restore();
}
// the raised arm: red sleeve, black fist, thumb straight up
const TT = [1028, 470];                                                // thumb tip
function heroArm(c) {
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(1060, H + 20); c.bezierCurveTo(1060, 930, 1010, 820, 1010, 740); c.lineTo(1158, 722);
  c.bezierCurveTo(1176, 830, 1250, 930, 1300, H + 20); c.closePath();
  c.fillStyle = lin(c, 1000, 0, 1300, 0, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip(); c.strokeStyle = P.rimSoft; c.lineWidth = 22; c.filter = 'blur(5px)'; c.beginPath(); c.moveTo(1060, H); c.bezierCurveTo(1060, 930, 1010, 820, 1010, 740); c.stroke(); c.restore();
  // cuff
  c.beginPath(); c.moveTo(1004, 770); c.lineTo(1166, 748); c.lineTo(1158, 694); c.lineTo(1000, 714); c.closePath(); c.fillStyle = '#d81e16'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(100,6,2,0.6)'; c.lineWidth = 4; for (let i = 1; i < 6; i++) { const t = i / 6; c.beginPath(); c.moveTo(1000 + t * 158, 714 - t * 20 + 4); c.lineTo(1004 + t * 162, 770 - t * 22 - 4); c.stroke(); }
  // fist seen from the side: four curled fingers stacked toward us, a thick thumb on top pointing up
  blackPart(c, () => { c.beginPath(); c.ellipse(1078, 628, 96, 96, -0.08, 0, TAU); }, 5);
  for (let i = 0; i < 4; i++) blackPart(c, () => capsule(c, 1020, 584 + i * 38, 1168 - i * 6, 578 + i * 38, 46), 4.5);
  blackPart(c, () => { c.beginPath(); c.moveTo(1030, 596); c.bezierCurveTo(1004, 560, 990, 520, TT[0] - 32, TT[1] + 14);
    c.arc(TT[0], TT[1] + 6, 33, Math.PI - 0.2, -0.35); c.bezierCurveTo(TT[0] + 40, 510, 1086, 548, 1104, 586); c.closePath(); }, 5);
  c.restore();
  // the thumbnail: a rounded nail near the tip, tilted with the thumb
  c.save(); c.translate(TT[0] + 10, TT[1] + 8); c.rotate(-0.38); c.beginPath(); c.ellipse(0, 0, 13, 19, 0, 0, TAU); c.fillStyle = '#2a1a14'; c.fill(); c.lineWidth = 4; c.strokeStyle = P.rim; c.stroke(); c.restore();
  const r = mulberry(7);
  for (const [dx, dy, s] of [[-78, -18, 26], [70, -40, 30], [-44, -88, 18], [96, 28, 16], [10, -120, 14]]) star4(c, TT[0] + dx, TT[1] + dy, s + r() * 6);
}

// ------------------------------------------------------------------ the two shocked friends
function kid(c, x, y, R, o) {
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 1.45, H + 20); c.bezierCurveTo(x - R * 1.4, y + R * 1.3, x - R * 1.1, y + R * 0.95, x, y + R * 0.92);
  c.bezierCurveTo(x + R * 1.1, y + R * 0.95, x + R * 1.4, y + R * 1.3, x + R * 1.45, H + 20); c.closePath();
  c.fillStyle = lin(c, 0, y + R, 0, H, [[0, o.hoodie[0]], [1, o.hoodie[1]]]); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip(); c.strokeStyle = P.rimSoft; c.lineWidth = 20; c.filter = 'blur(5px)'; c.beginPath(); c.moveTo(x - R * 1.45, H); c.bezierCurveTo(x - R * 1.4, y + R * 1.3, x - R * 1.1, y + R * 0.95, x, y + R * 0.92); c.stroke(); c.restore();
  for (const [hx, hy] of o.hands) {
    const sx = x + Math.sign(hx) * R * 1.05, sy = y + R * 1.45;
    capsule(c, sx, sy, x + hx * R, y + hy * R + R * 0.18, R * 0.36); c.fillStyle = o.hoodie[0]; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
  head(c, x, y, R);
  // huge round eyes, tiny pupils looking toward the hero
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.34, ey = y - R * 0.06, er = R * 0.34;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1010'; c.lineWidth = R * 0.03;
    c.beginPath(); c.ellipse(ex, ey, er, er * 1.1, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(200,170,160,0.32)'; c.beginPath(); c.ellipse(ex, ey - er * 0.7, er * 0.8, er * 0.32, 0, 0, TAU); c.fill();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + er * 0.22, ey + er * 0.02, er * 0.13, er * 0.16, 0, 0, TAU); c.fill();
    c.restore();
  }
  taper(c, [x - R * 0.62, y - R * 0.42], [x - R * 0.4, y - R * 0.66], [x - R * 0.12, y - R * 0.58], R * 0.06, '#ffffff', 2);
  taper(c, [x + R * 0.12, y - R * 0.58], [x + R * 0.4, y - R * 0.66], [x + R * 0.62, y - R * 0.42], R * 0.06, '#ffffff', 2);
  const mx = x + R * 0.04, my = y + R * 0.5, mw = R * 0.5, mh = R * 0.42;
  const mouth = () => { c.beginPath(); c.moveTo(mx - mw * 0.42, my - mh * 0.42); c.quadraticCurveTo(mx, my - mh * 0.62, mx + mw * 0.42, my - mh * 0.42);
    c.bezierCurveTo(mx + mw * 0.75, my + mh * 0.2, mx + mw * 0.45, my + mh * 0.62, mx, my + mh * 0.6); c.bezierCurveTo(mx - mw * 0.45, my + mh * 0.62, mx - mw * 0.75, my + mh * 0.2, mx - mw * 0.42, my - mh * 0.42); c.closePath(); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(mx, my + mh * 0.55, mw * 0.5, mh * 0.42, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(mx - mw, my - mh, mw * 2, mh * 0.62); c.restore();
  mouth(); c.lineWidth = R * 0.035; c.strokeStyle = '#2a0612'; c.lineJoin = 'round'; c.stroke();
  for (const [dx, dy, s] of o.drops) {
    const px = x + dx * R, py = y + dy * R, k = s * R;
    c.save(); c.beginPath(); c.moveTo(px, py - k); c.bezierCurveTo(px + k * 0.62, py - k * 0.1, px + k * 0.62, py + k * 0.62, px, py + k * 0.62); c.bezierCurveTo(px - k * 0.62, py + k * 0.62, px - k * 0.62, py - k * 0.1, px, py - k); c.closePath();
    c.fillStyle = lin(c, px, py - k, px, py + k, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px - k * 0.2, py + k * 0.15, k * 0.12, k * 0.2, 0.3, 0, TAU); c.fill(); c.restore();
  }
  for (const [hx, hy, ang] of o.hands) {
    const px = x + hx * R, py = y + hy * R, s = R * 0.3;
    c.save(); c.translate(px, py); c.rotate(ang);
    blackPart(c, () => { c.beginPath(); c.ellipse(0, s * 0.35, s * 0.72, s * 0.8, 0, 0, TAU); }, 4);
    for (let i = 0; i < 4; i++) { const fx = -s * 0.5 + i * s * 0.34; blackPart(c, () => capsule(c, fx, s * 0.1, fx + (i - 1.5) * s * 0.12, -s * (0.85 + (i === 1 || i === 2 ? 0.2 : 0)), s * 0.3), 3.5); }
    blackPart(c, () => capsule(c, s * 0.5 * Math.sign(hx || 1), s * 0.55, s * 0.95 * Math.sign(hx || 1), s * 0.05, s * 0.3), 3.5);
    c.restore();
  }
}

// ------------------------------------------------------------------ glowing thought bubbles
function bubble(cx, cy, w, h, trail, seed, icon) {
  const M = layer(), m = M.getContext('2d'), r = mulberry(seed), n = 12;
  m.fillStyle = '#fff';
  m.beginPath(); m.ellipse(cx, cy, w * 0.42, h * 0.36, 0, 0, TAU); m.fill();
  for (let i = 0; i < n; i++) { const a = i / n * TAU, bx = cx + Math.cos(a) * w * 0.4, by = cy + Math.sin(a) * h * 0.33, br = (w + h) * 0.1 * (0.85 + r() * 0.35); m.beginPath(); m.arc(bx, by, br, 0, TAU); m.fill(); }
  for (const [tx, ty, tr] of trail) { m.beginPath(); m.arc(tx, ty, tr, 0, TAU); m.fill(); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(22px)'; ctx.drawImage(tinted(M, P.bub[0]), 0, 0); ctx.drawImage(tinted(M, P.bub[0]), 0, 0); ctx.restore();
  const mag = tinted(M, P.bub[1]), wht = tinted(M, '#ffffff'), ink = tinted(M, P.bub[2]);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ctx.drawImage(ink, Math.cos(a) * 14, Math.sin(a) * 14); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ctx.drawImage(mag, Math.cos(a) * 10, Math.sin(a) * 10); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.drawImage(wht, Math.cos(a) * 4, Math.sin(a) * 4); }
  const F = layer(), f = F.getContext('2d'); f.drawImage(M, 0, 0); f.globalCompositeOperation = 'source-in';
  f.fillStyle = rad(f, cx - w * 0.1, cy - h * 0.15, 10, Math.max(w, h) * 0.75, [[0, P.bubFill[0]], [0.6, P.bubFill[1]], [1, P.bubFill[2]]]); f.fillRect(0, 0, W, H);
  ctx.drawImage(F, 0, 0);
  icon(ctx, cx, cy);
}
// a red pain burst: spiky star with a white "!!"
function burst(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round';
  c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? s * 0.58 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
  c.fillStyle = lin(c, 0, -s, 0, s, [[0, '#ff6a4a'], [1, '#d4160e']]); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#ffffff'; c.font = `900 ${s * 0.95}px RubikBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = INK;
  c.strokeText('!!', 2, s * 0.06); c.fillText('!!', 2, s * 0.06);
  c.restore();
}
// twisted ankle: side view of a jeans leg and a trainer, the foot rolled down at a wrong angle, red swelling at the joint
function trainer(c) {                                              // local coords: ankle opening near (0,0), toe to the right
  c.beginPath(); c.moveTo(-58, 4); c.lineTo(-56, -34); c.quadraticCurveTo(-30, -42, -4, -36); c.lineTo(6, -46);
  c.quadraticCurveTo(60, -30, 104, -6); c.quadraticCurveTo(128, 4, 124, 22); c.lineTo(-60, 24); c.closePath();
  c.fillStyle = lin(c, 0, -46, 0, 24, [[0, '#ffffff'], [1, '#dfdfe8']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#e8261c'; c.beginPath(); c.moveTo(-34, 10); c.quadraticCurveTo(20, -26, 84, -10); c.quadraticCurveTo(30, -8, -18, 16); c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(16 + i * 18, -38 + i * 7); c.lineTo(28 + i * 18, -30 + i * 7); c.stroke(); }
  c.beginPath(); c.moveTo(-64, 22); c.lineTo(126, 20); c.quadraticCurveTo(136, 38, 118, 44); c.lineTo(-58, 44); c.quadraticCurveTo(-72, 34, -64, 22); c.closePath();
  c.fillStyle = lin(c, 0, 20, 0, 44, [[0, '#ffe27a'], [1, '#e0aa28']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
}
function ankle(c, cx, cy) {
  const ax = cx - 62, ay = cy - 2;                                   // the ankle joint, buckled over
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  glow(c, ax + 6, ay + 6, 100, 'rgba(255,30,10,0.9)', 1, 'source-over');
  c.save(); c.translate(cx - 22, cy + 36); trainer(c); c.restore();  // the trainer stays flat on the ground
  capsule(c, ax, ay, ax - 64, cy - 72, 60);                          // the shin tips right over to the side
  c.fillStyle = lin(c, ax - 90, 0, ax + 30, 0, [[0, '#2a4ea8'], [0.45, '#3f6fd8'], [1, '#6fa2ff']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(20,30,80,0.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(ax - 34, ay + 4); c.lineTo(ax + 8, ay - 34); c.stroke();   // turn-up of the jeans
  // pain marks at the joint
  c.strokeStyle = '#ff2a1a'; c.lineWidth = 7;
  for (const [a, r0, r1] of [[-0.2, 40, 66], [0.25, 40, 64], [-0.65, 42, 66]]) { c.beginPath(); c.moveTo(ax + Math.cos(a) * r0, ay + Math.sin(a) * r0); c.lineTo(ax + Math.cos(a) * r1, ay + Math.sin(a) * r1); c.stroke(); }
  c.save(); c.setLineDash([15, 10]); c.beginPath(); c.ellipse(ax + 4, ay + 6, 50, 44, 0, 0, TAU); c.stroke(); c.restore();
  c.restore();
  burst(c, cx + 92, cy - 52, 44, 0.1);
}
// a cartoon bone snapped in two, the halves knocked out of line
function boneShape(c) {                                             // whole bone along x, centred at 0
  c.beginPath(); c.rect(-100, -17, 200, 34);
  for (const [x, y] of [[-104, -20], [-104, 20], [104, -20], [104, 20]]) { c.moveTo(x + 27, y); c.arc(x, y, 27, 0, TAU); }
}
function bone(c, cx, cy) {
  const zig = [[0, -60], [-9, -24], [9, -10], [-8, 4], [8, 18], [-4, 60]];
  for (const k of [-1, 1]) {
    c.save(); c.translate(cx + k * 16, cy + k * -8); c.rotate(k * -0.16);
    c.beginPath(); c.moveTo(k * 200, -80); zig.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(k * 200, 80); c.closePath(); c.clip();
    boneShape(c); c.lineWidth = 12; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    boneShape(c); c.fillStyle = lin(c, 0, -46, 0, 46, [[0, '#ffffff'], [0.6, '#f6eedc'], [1, '#dccca8']]); c.fill();
    c.beginPath(); zig.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = 6; c.stroke();
    c.strokeStyle = 'rgba(170,140,90,0.5)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(k * 22, 9); c.lineTo(k * 88, 9); c.stroke();
    c.restore();
  }
  c.save(); c.strokeStyle = '#ff2a1a'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [a, r0, r1] of [[-1.95, 40, 70], [-1.45, 40, 74], [-0.95, 42, 68], [1.2, 40, 68], [1.85, 40, 66]]) { c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ the title: chunky, black outline, drop shadow, hand-set letters
function title(c, lines, x0, y0, maxW) {
  const r = mulberry(31); let y = y0;
  for (const L of lines) {
    let S = L.size; const sx = 0.9;
    c.font = `900 ${S}px RubikBlack`;
    const wid = c.measureText(L.t).width * sx; if (wid > maxW) S = Math.floor(S * maxW / wid);
    y += S * 0.74;
    c.save(); c.font = `900 ${S}px RubikBlack`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.miterLimit = 2;
    const chars = [...L.t], xs = chars.map((_, i) => c.measureText(L.t.slice(0, i)).width * sx - i * S * 0.012 + (L.t.slice(0, i).split(' ').length - 1) * S * 0.16);
    const jit = chars.map(() => [(r() - 0.5) * 0.05, (r() - 0.5) * S * 0.035]);
    const each = (fn) => chars.forEach((ch, i) => { if (ch === ' ') return; c.save(); const w = c.measureText(ch).width * sx; c.translate(x0 + xs[i] + w / 2, y + jit[i][1]); c.rotate(jit[i][0] - 0.02); c.scale(sx, 1); fn(ch, -c.measureText(ch).width / 2); c.restore(); });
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
  const [hx, hy] = HC;
  for (const [k, a0, a1] of [[1.1, -2.62, -1.98], [1.1, -1.16, -0.2], [1.24, -2.5, -2.06], [1.24, -1.06, -0.3], [1.38, -2.38, -2.14], [1.38, -0.96, -0.42]]) {
    const arc = () => { ctx.beginPath(); ctx.arc(hx, hy, HR * k, a0, a1); };
    neon(ctx, arc, P.ring[0], 16, 50); neon(ctx, arc, P.ring[1], 9, 20);
  }
  bubble(285, 585, 330, 230, [[300, 716, 20], [318, 752, 12]], 3, ankle);
  bubble(690, 600, 340, 230, [[680, 732, 19], [672, 768, 11]], 5, bone);
  kid(ctx, 265, 905, 165, { hoodie: ['#4a86ff', '#2a52c8'], hands: [[-1.02, 0.2, -0.35], [1.02, 0.2, 0.35]], drops: [[-0.62, 0.28, 0.12], [-0.5, 0.48, 0.09]] });
  kid(ctx, 675, 930, 150, { hoodie: ['#4fd07a', '#25954a'], hands: [[-0.36, 1.0, -0.15], [0.42, 1.0, 0.15]], drops: [[-0.66, 0.3, 0.12]] });
  heroBody(ctx); heroStrings(ctx);
  head(ctx, hx, hy, HR);
  neon(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy, HR + 3, 0, TAU); }, P.heroNeon, 7, 36);
  heroFace(ctx);
  heroArm(ctx);
  title(ctx, TEXT, 58, 22, 1080);
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.22; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 500, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, P.vig); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
