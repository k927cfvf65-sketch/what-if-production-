// Feel No Pain, thumbnail v3: the oven. Age two in the story; here the series kid presses a hand flat on a glowing oven door,
// calm and smug, while Mum screams behind. Glossy black heads with a rim glow, chunky outlined title top left.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#0a0612';
const TEXT = window.T2D_TEXT || [{ t: 'WHAT', fill: 'white', size: 280 }, { t: 'BURN?', fill: 'yellow', size: 280 }];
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


function shadow(c, x, y, rx, ry) { c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rad(c, 0, 0, 0, rx, [[0, 'rgba(40,14,0,0.5)'], [1, 'rgba(40,14,0,0)']]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
function leg(c, x0, y0, x1, y1, w0, w1) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); c.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); c.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); c.closePath();
  c.fillStyle = lin(c, x0 - w0, 0, x0 + w0, 0, [[0, '#2a4ea8'], [0.45, '#4a7ae0'], [1, '#2c50aa']]); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(18,30,80,0.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + nx * w0 * 0.18, y0 + ny * w0 * 0.18); c.lineTo(x1 + nx * w1 * 0.18 - (x1 - x0) * 0.12, y1 + ny * w1 * 0.18 - (y1 - y0) * 0.12); c.stroke();
  const cx = x1 - (x1 - x0) * 0.1, cy = y1 - (y1 - y0) * 0.1;          // turned-up hem
  c.strokeStyle = 'rgba(18,30,80,0.75)'; c.beginPath(); c.moveTo(cx + nx * w1 * 0.52, cy + ny * w1 * 0.52); c.lineTo(cx - nx * w1 * 0.52, cy - ny * w1 * 0.52); c.stroke();
  c.restore();
}
function openHand(c, x, y, s, ang, spread = 1) {
  c.save(); c.translate(x, y); c.rotate(ang);
  blackPart(c, () => { c.beginPath(); c.ellipse(0, s * 0.3, s * 0.74, s * 0.78, 0, 0, TAU); }, 5);
  for (let i = 0; i < 4; i++) { const fx = -s * 0.52 + i * s * 0.35; blackPart(c, () => capsule(c, fx, s * 0.05, fx + (i - 1.5) * s * 0.2 * spread, -s * (0.95 + (i === 1 || i === 2 ? 0.2 : 0)), s * 0.32), 4); }
  blackPart(c, () => capsule(c, s * 0.55, s * 0.5, s * 1.08, s * 0.02, s * 0.32), 4);
  c.restore();
}
function sleeve(c, pts, w, col = RED) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = INK; c.lineWidth = w + 18; c.stroke();
  c.strokeStyle = lin(c, pts[0][0] - w, pts[0][1], pts[0][0] + w, pts[0][1], [[0, col[0]], [1, col[1]]]); c.lineWidth = w; c.stroke();
  c.strokeStyle = 'rgba(255,170,90,0.4)'; c.lineWidth = w * 0.22; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x - w * 0.25, y) : c.moveTo(x - w * 0.25, y))); c.stroke();
  c.restore();
}

// ================================================================== v3: the oven
const RED = ['#ff5a44', '#e8261c', '#a8100c'];
const HX = 1500, HY = 318, HR = 212;                                   // the hero's head
const OV = { x0: 520, x1: 1160, y0: 598, y1: 1080 };                   // the oven, built in under the worktop
const GL = { x0: 600, x1: 1080, y0: 790, y1: 1012 };                   // its glass window
const HAND = [900, 900];                                               // the hero's palm, flat on the glass

// glossy highlight on a black ball head: a soft crescent upper left and a small hot spot
function gloss(c, x, y, R) {
  c.save(); c.beginPath(); c.arc(x, y, R - 2, 0, TAU); c.clip();
  c.fillStyle = lin(c, x - R, y - R, x - R * 0.1, y - R * 0.1, [[0, 'rgba(255,255,255,0.75)'], [1, 'rgba(255,255,255,0)']]);
  c.beginPath(); c.arc(x, y, R * 0.88, Math.PI * 1.06, Math.PI * 1.56); c.arc(x + R * 0.1, y + R * 0.12, R * 0.86, Math.PI * 1.54, Math.PI * 1.1, true); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.ellipse(x - R * 0.5, y - R * 0.55, R * 0.09, R * 0.05, -0.75, 0, TAU); c.fill();
  c.restore();
}
function cabinet(c, x, y, w, h, o = {}) {
  c.save(); c.lineJoin = 'round';
  c.fillStyle = lin(c, x, y, x, y + h, [[0, o.top || '#24407a'], [1, o.bot || '#1a2c5c']]); c.fillRect(x, y, w, h);
  c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(x, y, w, h);
  const n = o.doors || Math.max(1, Math.round(w / 230)), dw = w / n;
  for (let i = 0; i < n; i++) {
    const dx = x + i * dw;
    c.beginPath(); c.roundRect(dx + 14, y + 14, dw - 28, h - 28, 10); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(8,6,30,0.85)'; c.stroke();
    c.beginPath(); c.roundRect(dx + 34, y + 34, dw - 68, h - 68, 8); c.lineWidth = 3; c.strokeStyle = 'rgba(160,190,255,0.16)'; c.stroke();
    const hx = i % 2 ? dx + 30 : dx + dw - 30, hy = o.handleY ? y + o.handleY : y + h / 2;
    capsule(c, hx, hy - 30, hx, hy + 30, 12); c.fillStyle = '#d8d4e8'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
}
function kitchen(c) {
  const r = mulberry(7);
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, '#121034'], [0.5, '#221a56'], [1, '#1a1238']]); c.fillRect(0, 0, W, H);
  // the window, top middle: a snowy night over the rooftops
  const wx = 830, wy = 64, ww = 450, wh = 320;
  c.fillStyle = lin(c, 0, wy, 0, wy + wh, [[0, '#0a1248'], [0.7, '#2a3e9c'], [1, '#4a5cc0']]); c.fillRect(wx, wy, ww, wh);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`; c.beginPath(); c.arc(wx + r() * ww, wy + r() * wh * 0.75, 1 + r() * 2.4, 0, TAU); c.fill(); }
  glow(c, wx + 330, wy + 86, 130, 'rgba(255,236,190,0.7)'); c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(wx + 330, wy + 86, 40, 0, TAU); c.fill();
  c.fillStyle = '#0a0c30'; c.beginPath(); c.moveTo(wx, wy + wh);
  for (const [x, y] of [[0, 236], [70, 236], [100, 196], [170, 196], [196, 236], [250, 226], [272, 182], [350, 182], [372, 226], [450, 226]]) c.lineTo(wx + x, wy + y);
  c.lineTo(wx + ww, wy + wh); c.closePath(); c.fill();
  for (const [x, y] of [[120, 214], [146, 214], [296, 204], [322, 204]]) { c.fillStyle = '#ffc95a'; c.fillRect(wx + x, wy + y, 14, 16); glow(c, wx + x + 7, wy + y + 8, 22, 'rgba(255,190,80,0.7)'); }
  c.lineJoin = 'round'; c.lineWidth = 24; c.strokeStyle = '#e8e2f6'; c.strokeRect(wx, wy, ww, wh);
  c.lineWidth = 12; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh * 0.42); c.lineTo(wx + ww, wy + wh * 0.42); c.stroke();
  c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(wx - 12, wy - 12, ww + 24, wh + 24); c.strokeRect(wx + 12, wy + 12, ww - 24, wh - 24);
  c.fillStyle = '#f4f2ff'; c.beginPath(); c.roundRect(wx - 30, wy + wh + 6, ww + 60, 22, 8); c.fill(); c.lineWidth = 5; c.stroke();
  // upper cabinets either side
  cabinet(c, -10, -10, 800, 370, { doors: 3, handleY: 320 });
  cabinet(c, 1320, -10, 620, 370, { doors: 2, handleY: 320 });
  // tiled splashback, warmer towards the oven
  const ty0 = 360, ty1 = 552;
  c.fillStyle = lin(c, 0, ty0, 0, ty1, [[0, '#3a3a86'], [1, '#4a3c8e']]); c.fillRect(0, ty0, W, ty1 - ty0);
  c.strokeStyle = 'rgba(14,10,46,0.7)'; c.lineWidth = 3;
  for (let y = ty0, k = 0; y < ty1; y += 38, k++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (k % 2) * 40; x < W; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 38); c.stroke(); } }
  c.strokeStyle = 'rgba(190,200,255,0.12)'; c.lineWidth = 2; for (let y = ty0 + 4; y < ty1; y += 38) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // a little plant and a jar on the worktop
  c.save(); c.translate(1230, 548);
  c.fillStyle = '#e87a3a'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-28, -58); c.lineTo(28, -58); c.lineTo(34, 0); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  for (const [a, l] of [[-2.2, 70], [-1.8, 90], [-1.4, 84], [-1.0, 66]]) { c.beginPath(); c.ellipse(Math.cos(a) * l * 0.5, -58 + Math.sin(a) * l * 0.5, l * 0.5, 13, a, 0, TAU); c.fillStyle = '#3fa85a'; c.fill(); c.lineWidth = 4; c.stroke(); }
  c.restore();
  // worktop
  c.fillStyle = lin(c, 0, 540, 0, 596, [[0, '#f4e6cc'], [0.45, '#e0c9a0'], [1, '#b8946a']]); c.fillRect(0, 540, W, 56);
  c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, 540); c.lineTo(W, 540); c.moveTo(0, 596); c.lineTo(W, 596); c.stroke();
  // base units either side of the oven
  cabinet(c, -10, 596, OV.x0 + 10, 500, { doors: 2, top: '#2a4a8a', bot: '#1c3066', handleY: 70 });
  cabinet(c, OV.x1, 596, 780, 500, { doors: 3, top: '#2a4a8a', bot: '#1c3066', handleY: 70 });
}
function oven(c) {
  const { x0, x1, y0, y1 } = OV;
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0 + 20, 12);
  c.fillStyle = lin(c, x0, 0, x1, 0, [[0, '#4c5068'], [0.45, '#a4aac4'], [0.55, '#b4bad2'], [1, '#4a4e66']]); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  // control strip: dark glass, three knobs, a glowing temperature
  c.beginPath(); c.roundRect(x0 + 24, y0 + 18, x1 - x0 - 48, 70, 10); c.fillStyle = '#14121e'; c.fill(); c.lineWidth = 5; c.stroke();
  for (const kx of [x0 + 90, x0 + 180, x1 - 90]) { c.beginPath(); c.arc(kx, y0 + 53, 24, 0, TAU); c.fillStyle = rad(c, kx - 8, y0 + 45, 2, 26, [[0, '#f4f4fa'], [1, '#8a8ea4']]); c.fill(); c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(kx, y0 + 53); c.lineTo(kx + 14, y0 + 36); c.lineWidth = 5; c.stroke(); }
  c.font = '900 44px RubikBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff6a2a'; c.shadowColor = '#ff4a10'; c.shadowBlur = 18; c.fillText('250°', (x0 + x1) / 2 + 40, y0 + 55); c.shadowBlur = 0;
  // door and handle
  c.beginPath(); c.roundRect(x0 + 22, y0 + 104, x1 - x0 - 44, y1 - y0 - 96, 18); c.fillStyle = lin(c, x0, 0, x1, 0, [[0, '#3c4058'], [0.5, '#8a90aa'], [1, '#3a3e56']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  capsule(c, x0 + 90, y0 + 140, x1 - 90, y0 + 140, 30); c.fillStyle = lin(c, 0, y0 + 125, 0, y0 + 155, [[0, '#ffffff'], [1, '#9aa0b8']]); c.fill(); c.lineWidth = 5; c.stroke();
  // the window: glowing hot inside, the element red at the top, a shelf with a tray
  c.beginPath(); c.roundRect(GL.x0, GL.y0, GL.x1 - GL.x0, GL.y1 - GL.y0, 26);
  c.fillStyle = rad(c, (GL.x0 + GL.x1) / 2, GL.y0 + 150, 20, 330, [[0, '#fff6c0'], [0.25, '#ffc23a'], [0.6, '#ff6414'], [1, '#8a1a06']]); c.fill();
  c.save(); c.clip();
  c.strokeStyle = '#ff2a0a'; c.lineWidth = 9; c.shadowColor = '#ff3a10'; c.shadowBlur = 24; c.beginPath();
  for (let i = 0; i <= 12; i++) c.lineTo(GL.x0 + 30 + i * (GL.x1 - GL.x0 - 60) / 12, GL.y0 + 26 + (i % 2) * 18); c.stroke(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(70,14,4,0.75)'; c.lineWidth = 6; c.beginPath(); c.moveTo(GL.x0, GL.y0 + 150); c.lineTo(GL.x1, GL.y0 + 150); c.stroke();
  c.fillStyle = 'rgba(90,20,6,0.7)'; c.beginPath(); c.roundRect(GL.x0 + 90, GL.y0 + 122, 300, 26, 6); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(GL.x0 + 40, GL.y1); c.lineTo(GL.x0 + 150, GL.y0); c.lineTo(GL.x0 + 210, GL.y0); c.lineTo(GL.x0 + 100, GL.y1); c.closePath(); c.fill();
  c.restore();
  c.beginPath(); c.roundRect(GL.x0, GL.y0, GL.x1 - GL.x0, GL.y1 - GL.y0, 26); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.restore();
  // heat: the window lights the room
  glow(c, (GL.x0 + GL.x1) / 2, GL.y0 + 120, 560, 'rgba(255,110,30,0.55)');
  glow(c, (GL.x0 + GL.x1) / 2, GL.y0 + 120, 980, 'rgba(255,90,40,0.25)');
  // heat shimmer lines rising off the door
  c.save(); c.strokeStyle = 'rgba(255,200,140,0.55)'; c.lineWidth = 6; c.lineCap = 'round';
  for (const hx of [650, 730, 1040]) { c.beginPath(); for (let k = 0; k <= 20; k++) { const yy = GL.y0 - 10 - k * 7; c.lineTo(hx + Math.sin(k * 0.7) * 10, yy); } c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ Mum, behind on the left, screaming, hands on her cheeks
function mum(c) {
  const x = 300, y = 730, R = 112, CARD = ['#42b8a8', '#1f7f78'];
  shadow(c, x, 1076, R * 1.6, R * 0.2);
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 1.1, y + R * 1.25); c.quadraticCurveTo(x, y + R * 0.8, x + R * 1.1, y + R * 1.25); c.lineTo(x + R * 1.32, H + 20); c.lineTo(x - R * 1.32, H + 20); c.closePath();
  c.fillStyle = lin(c, 0, y + R, 0, H, [[0, CARD[0]], [1, CARD[1]]]); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(8,40,40,0.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y + R * 1.05); c.lineTo(x, H); c.stroke();
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 14, y + R * 1.6 + i * 60, 7, 0, TAU); c.fillStyle = '#f4ead8'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  c.restore();
  for (const s of [-1, 1]) sleeve(c, [[x + s * R * 1.0, y + R * 1.3], [x + s * R * 1.5, y + R * 1.9], [x + s * R * 1.08, y + R * 0.66]], R * 0.5, CARD);
  // bun, then the head over it
  c.save(); c.beginPath(); c.arc(x + R * 0.06, y - R * 1.06, R * 0.46, 0, TAU); c.fillStyle = rad(c, x - R * 0.12, y - R * 1.22, 4, R * 0.5, [[0, '#a06a44'], [0.6, '#6a3c22'], [1, '#3e2214']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.restore();
  head(c, x, y, R, { glow: '#ff9a4a' }); gloss(c, x, y, R);
  c.save(); c.beginPath(); c.arc(x + R * 0.06, y - R * 0.86, R * 0.3, Math.PI * 1.2, Math.PI * 1.8); c.lineWidth = R * 0.07; c.strokeStyle = '#e85a8a'; c.stroke(); c.restore();
  // eyes wide, looking at the hand on the oven
  const tx = HAND[0] - x, ty = HAND[1] - y, tl = Math.hypot(tx, ty), lx = tx / tl, ly = ty / tl;
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.33, ey = y - R * 0.1, er = R * 0.27;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1010'; c.lineWidth = R * 0.03; c.beginPath(); c.ellipse(ex, ey, er, er * 1.18, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + lx * er * 0.48, ey + ly * er * 0.5, er * 0.17, er * 0.2, 0, 0, TAU); c.fill(); c.restore();
  }
  taper(c, [x - R * 0.62, y - R * 0.5], [x - R * 0.38, y - R * 0.78], [x - R * 0.1, y - R * 0.66], R * 0.08, '#ffffff', 2);
  taper(c, [x + R * 0.1, y - R * 0.66], [x + R * 0.38, y - R * 0.78], [x + R * 0.62, y - R * 0.5], R * 0.08, '#ffffff', 2);
  // the scream
  const mx = x + R * 0.02, my = y + R * 0.5;
  const mouth = () => { c.beginPath(); c.ellipse(mx, my, R * 0.24, R * 0.32, 0, 0, TAU); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(mx, my + R * 0.3, R * 0.2, R * 0.16, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(mx - R * 0.3, my - R * 0.4, R * 0.6, R * 0.14); c.restore();
  mouth(); c.lineWidth = R * 0.04; c.strokeStyle = '#2a0612'; c.stroke();
  openHand(c, x - R * 1.02, y + R * 0.42, R * 0.32, 0.22, 0.6);
  openHand(c, x + R * 1.02, y + R * 0.42, R * 0.32, -0.22, 0.6);
  for (const [dx, dy, k] of [[-0.95, -0.45, 0.14], [1.0, -0.3, 0.11]]) {
    const px = x + dx * R, py = y + dy * R, s = k * R;
    c.save(); c.beginPath(); c.moveTo(px, py - s); c.bezierCurveTo(px + s * 0.62, py - s * 0.1, px + s * 0.62, py + s * 0.62, px, py + s * 0.62); c.bezierCurveTo(px - s * 0.62, py + s * 0.62, px - s * 0.62, py - s * 0.1, px, py - s); c.closePath();
    c.fillStyle = lin(c, px, py - s, px, py + s, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke(); c.restore();
  }
  c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.lineCap = 'round';
  for (const [a, r0, r1] of [[-2.0, 1.55, 1.8], [-1.57, 1.62, 1.88], [-1.15, 1.55, 1.8]]) { c.beginPath(); c.moveTo(x + Math.cos(a) * R * r0, y + Math.sin(a) * R * r0); c.lineTo(x + Math.cos(a) * R * r1, y + Math.sin(a) * R * r1); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ the hero: red hoodie, calm and smug, palm flat on the hot glass, thumbs up
function heroBody(c) {
  c.save(); c.lineJoin = 'round';
  const body = () => { c.beginPath(); c.moveTo(1262, 610); c.bezierCurveTo(1276, 530, 1380, 500, HX, 500); c.bezierCurveTo(1620, 500, 1724, 530, 1738, 610); c.lineTo(1790, H + 20); c.lineTo(1210, H + 20); c.closePath(); };
  body(); c.fillStyle = lin(c, 0, 500, 0, H, [[0, RED[0]], [0.55, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.save(); body(); c.clip();
  c.strokeStyle = 'rgba(255,180,80,0.85)'; c.lineWidth = 40; c.filter = 'blur(10px)'; c.beginPath(); c.moveTo(1262, 610); c.lineTo(1214, H); c.stroke(); c.filter = 'none';   // oven light on the near side
  c.strokeStyle = 'rgba(110,8,4,0.5)'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [a, b, d] of [[[1340, 640], [1370, 760], [1340, 880]], [[1650, 640], [1620, 760], [1650, 880]]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
  c.restore();
  c.beginPath(); c.moveTo(1370, H + 10); c.lineTo(1392, 900); c.quadraticCurveTo(HX, 880, 1608, 900); c.lineTo(1630, H + 10); c.closePath(); c.fillStyle = '#d6201a'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  const x = HX, y = HY, R = HR;
  c.beginPath(); c.moveTo(x - R * 0.9, y + R * 0.86); c.bezierCurveTo(x - R * 0.55, y + R * 1.28, x + R * 0.55, y + R * 1.28, x + R * 0.9, y + R * 0.86);
  c.lineTo(x + R * 0.84, y + R * 1.0); c.bezierCurveTo(x + R * 0.48, y + R * 1.4, x - R * 0.48, y + R * 1.4, x - R * 0.84, y + R * 1.0); c.closePath();
  c.fillStyle = '#ff4a38'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  for (const [sx, ex] of [[x - 56, x - 70], [x + 56, x + 72]]) {
    const y0 = y + R * 1.28, y1 = y0 + 130;
    c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, y0); c.quadraticCurveTo(sx + (ex - sx) * 2, (y0 + y1) / 2, ex, y1);
    c.strokeStyle = INK; c.lineWidth = 18; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.stroke();
    capsule(c, ex, y1 - 2, ex, y1 + 30, 17); c.fillStyle = '#e4dcdc'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
}
function smugFace(c) {
  const x = HX, y = HY, R = HR;
  c.save(); c.translate(x, y); c.rotate(0.06); c.translate(-x, -y);
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.35 + R * 0.04, ey = y - R * 0.02, ew = R * 0.25, eh = R * 0.2;
    const eye = () => { c.beginPath(); c.moveTo(ex - ew, ey - eh * 0.05); c.quadraticCurveTo(ex, ey - eh * 0.32, ex + ew, ey - eh * 0.05); c.bezierCurveTo(ex + ew * 1.02, ey + eh * 1.25, ex - ew * 1.02, ey + eh * 1.25, ex - ew, ey - eh * 0.05); c.closePath(); };
    c.save(); eye(); c.fillStyle = '#ffffff'; c.fill(); c.clip();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + ew * 0.08, ey + eh * 0.62, ew * 0.4, eh * 0.62, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex + ew * 0.22, ey + eh * 0.42, ew * 0.11, 0, TAU); c.fill();
    c.restore();
    taper(c, [ex - ew * 1.18, ey - eh * 0.1], [ex, ey - eh * 0.62], [ex + ew * 1.18, ey - eh * 0.1], R * 0.075, '#ffffff', 3);     // heavy lid
    taper(c, [ex - ew * 0.95, ey - eh * 1.25 - s * 6], [ex, ey - eh * 1.75], [ex + ew * 0.95, ey - eh * 1.3 + s * 8], R * 0.05, 'rgba(255,255,255,0.95)', 2);
  }
  // a lopsided smirk, higher on his left
  c.beginPath(); c.moveTo(x - R * 0.36, y + R * 0.44); c.quadraticCurveTo(x + R * 0.02, y + R * 0.66, x + R * 0.48, y + R * 0.3);
  c.quadraticCurveTo(x + R * 0.06, y + R * 0.52, x - R * 0.36, y + R * 0.44); c.closePath(); c.fillStyle = '#ffffff'; c.fill();
  taper(c, [x + R * 0.45, y + R * 0.2], [x + R * 0.54, y + R * 0.28], [x + R * 0.5, y + R * 0.38], R * 0.04, '#ffffff', 2);
  c.restore();
}
function thumbsUp(c, x, y, s) {
  c.save(); c.translate(x, y); c.rotate(0.12);
  blackPart(c, () => { c.beginPath(); c.roundRect(-s * 0.7, -s * 0.2, s * 1.3, s * 1.2, s * 0.4); }, 5);
  for (let i = 0; i < 4; i++) blackPart(c, () => capsule(c, -s * 0.62, s * 0.02 + i * s * 0.27, s * 0.5, s * 0.02 + i * s * 0.27, s * 0.3), 4);
  blackPart(c, () => capsule(c, -s * 0.38, 0, -s * 0.3, -s * 1.0, s * 0.38), 5);
  c.restore();
}
function heroArms(c) {
  // the arm reaching down to the oven: heat behind the hand, then sleeve and the flat palm
  glow(c, HAND[0], HAND[1] + 20, 230, 'rgba(255,80,10,0.95)', 1);
  sleeve(c, [[1296, 622], [1170, 850], [960, 990]], 98);
  c.save(); c.translate(962, 988); c.rotate(-0.5); c.beginPath(); c.roundRect(-58, -30, 116, 54, 14); c.fillStyle = '#c81c14'; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.restore();
  openHand(c, HAND[0], HAND[1], 80, -0.28, 1.15);
  // the other arm bent up beside him: thumbs up
  sleeve(c, [[1712, 622], [1806, 720], [1800, 560]], 92);
  c.save(); c.translate(1800, 560); c.beginPath(); c.roundRect(-56, -28, 112, 50, 14); c.fillStyle = '#c81c14'; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.restore();
  thumbsUp(c, 1788, 470, 74);
}
function steam(c) {
  c.save(); c.lineCap = 'round'; c.filter = 'blur(3px)';
  const r = mulberry(12);
  for (let i = 0; i < 6; i++) {
    const x0 = HAND[0] - 90 + i * 34, y0 = HAND[1] - 70 - (i % 2) * 20;
    c.beginPath(); c.moveTo(x0, y0);
    for (let k = 1; k <= 8; k++) c.lineTo(x0 + Math.sin(k * 0.9 + i) * (10 + k * 3), y0 - k * 26);
    c.strokeStyle = `rgba(255,255,255,${0.55 + r() * 0.25})`; c.lineWidth = 12 - i % 3 * 2; c.stroke();
  }
  c.filter = 'none'; c.restore();
  // sizzle ticks round the hand
  c.save(); c.strokeStyle = '#fff1c4'; c.shadowColor = '#ff8a2a'; c.shadowBlur = 14; c.lineWidth = 8; c.lineCap = 'round';
  for (const [a, r0, r1] of [[-2.7, 150, 190], [-2.35, 160, 205], [0.2, 140, 180], [-0.2, 150, 195]]) { c.beginPath(); c.moveTo(HAND[0] + Math.cos(a) * r0, HAND[1] + Math.sin(a) * r0); c.lineTo(HAND[0] + Math.cos(a) * r1, HAND[1] + Math.sin(a) * r1); c.stroke(); }
  c.restore();
}

async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  kitchen(ctx);
  oven(ctx);
  mum(ctx);
  heroBody(ctx);
  head(ctx, HX, HY, HR, { glow: '#ff8a2a' });
  ctx.save(); ctx.beginPath(); ctx.arc(HX, HY, HR - 3, 0, TAU); ctx.clip(); glow(ctx, HX - HR * 1.05, HY + HR * 0.6, HR * 1.15, 'rgba(255,110,30,0.55)'); ctx.restore();   // oven light on his cheek
  gloss(ctx, HX, HY, HR);
  neon(ctx, () => { ctx.beginPath(); ctx.arc(HX, HY, HR + 3, Math.PI * 0.45, Math.PI * 1.25); }, P.heroNeon, 6, 30);
  smugFace(ctx);
  heroArms(ctx);
  steam(ctx);
  burst(ctx, HAND[0] - 190, HAND[1] - 170, 64, -0.15);
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 520, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,30,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  title(ctx, TEXT, 58, 22, 1000);                                     // last, so the corner shading doesn't grey the white
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
