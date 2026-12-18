// thumb2d.js - the Feel No Pain thumbnail as a flat 2D cartoon illustration, drawn by hand in canvas (no 3D, no AI).
// Same art style as the neon thumbnails (black ball heads with rim light, thick ink lines, glow, chunky white and yellow
// title top left), new scene: a football pitch at sunset under floodlights. The hero laughs, waves and holds the ball
// while standing on an ankle rolled right over; two friends on the pitch scream and point at it.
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


// ------------------------------------------------------------------ background: a football pitch at sunset, floodlights on
const HZ = 610;                                                       // horizon line
function floodlight(c, x, top, s, lean) {
  c.fillStyle = lin(c, x - 9 * s, 0, x + 9 * s, 0, [[0, '#3a1420'], [1, '#70303a']]); c.fillRect(x - 8 * s, top + 70 * s, 16 * s, HZ + 10 - top - 70 * s);
  c.save(); c.translate(x, top); c.rotate(lean * 0.08);
  c.fillStyle = '#2a0c18'; c.fillRect(-92 * s, -12 * s, 184 * s, 92 * s);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
    c.save(); c.shadowColor = '#fff2c0'; c.shadowBlur = 26 * s; c.fillStyle = '#fffbe8';
    c.fillRect(-82 * s + k * 33 * s, -2 * s + r * 27 * s, 27 * s, 20 * s); c.restore();
  }
  c.restore();
  glow(c, x, top + 34 * s, 300 * s, 'rgba(255,240,200,0.8)');
  c.save(); c.globalCompositeOperation = 'screen';
  c.fillStyle = lin(c, 0, top, 0, HZ + 260, [[0, 'rgba(255,236,190,0.32)'], [1, 'rgba(255,236,190,0)']]);
  c.beginPath(); c.moveTo(x - 80 * s, top + 70 * s); c.lineTo(x + 80 * s, top + 70 * s); c.lineTo(x + lean * 520 + 340, HZ + 260); c.lineTo(x + lean * 520 - 340, HZ + 260); c.closePath(); c.fill();
  c.restore();
}
function goal(c, x0, y0, w, h) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // net: back frame and mesh, slightly in perspective
  const bx = x0 + 70, by = y0 + 50, bw = w - 40, bh = h - 50;
  c.strokeStyle = 'rgba(255,245,235,0.55)'; c.lineWidth = 3;
  for (let i = 0; i <= 14; i++) { const t = i / 14; c.beginPath(); c.moveTo(x0 + t * w, y0); c.lineTo(bx + t * bw, by); c.lineTo(bx + t * bw, by + bh); c.stroke(); }
  for (let j = 0; j <= 7; j++) { const t = j / 7; c.beginPath(); c.moveTo(bx, by + t * bh); c.lineTo(bx + bw, by + t * bh); c.stroke(); }
  for (let j = 0; j <= 3; j++) { const t = j / 3; c.beginPath(); c.moveTo(x0 + t * 70, y0 + t * 50); c.lineTo(x0 + w - 40 + t * 70 * 0 + t * (bw - w + 40), y0 + t * 50); c.stroke(); }
  // posts and crossbar
  c.strokeStyle = INK; c.lineWidth = 20; c.beginPath(); c.moveTo(x0, y0 + h); c.lineTo(x0, y0); c.lineTo(x0 + w, y0); c.lineTo(x0 + w, y0 + h); c.stroke();
  c.strokeStyle = '#fffaf2'; c.lineWidth = 12; c.stroke();
  c.restore();
}
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(11);
  c.fillStyle = lin(c, 0, 0, 0, HZ, [[0, '#4a1030'], [0.32, '#a42a32'], [0.68, '#f06a2a'], [1, '#ffbb52']]); c.fillRect(0, 0, W, HZ + 40);
  glow(c, 1450, HZ - 30, 760, 'rgba(255,190,90,0.85)'); glow(c, 1450, HZ - 30, 230, 'rgba(255,246,214,0.95)');
  for (const [x, y, w, h] of [[260, 170, 560, 34], [1080, 110, 640, 30], [640, 300, 760, 26], [1620, 250, 460, 24], [120, 380, 420, 20]]) {
    c.fillStyle = 'rgba(255,186,140,0.32)'; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); c.fill();
  }
  // tree line along the far side of the park
  for (let i = 0; i < 46; i++) { const x = i * 46 - 40 + r() * 24, rr = 34 + r() * 48, y = HZ - 6 - r() * 26; c.fillStyle = r() < 0.5 ? '#5e1c28' : '#6c2430'; c.beginPath(); c.arc(x, y, rr, Math.PI, TAU); c.fill(); }
  c.fillStyle = '#5a1a26'; c.fillRect(0, HZ - 14, W, 30);
  floodlight(c, 230, 150, 1.0, 1); floodlight(c, 1040, 230, 0.75, 0.2); floodlight(c, 1850, 120, 1.1, -1);
  // the pitch, lit warm from the sunset
  c.fillStyle = lin(c, 0, HZ, 0, H, [[0, '#a9a83c'], [0.3, '#78a032'], [1, '#3d7426']]); c.fillRect(0, HZ, W, H - HZ);
  const VX = 980, VY = HZ - 420;                                     // mowing stripes run to a far vanishing point
  for (let i = -14; i < 16; i += 2) {
    const at = (k, y) => VX + (k * 150) * (y - VY) / (HZ - VY);
    c.fillStyle = 'rgba(255,255,190,0.08)'; c.beginPath(); c.moveTo(at(i, HZ), HZ); c.lineTo(at(i + 1, HZ), HZ); c.lineTo(at(i + 1, H), H); c.lineTo(at(i, H), H); c.closePath(); c.fill();
  }
  glow(c, 1420, HZ + 60, 900, 'rgba(255,150,60,0.5)');
  c.strokeStyle = 'rgba(255,255,240,0.85)'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(0, HZ + 70); c.lineTo(W, HZ + 50); c.stroke();                  // touchline far side
  c.beginPath(); c.ellipse(980, 830, 560, 120, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); // centre circle
  c.beginPath(); c.moveTo(985, HZ + 60); c.lineTo(1000, H); c.stroke();                     // halfway line
  goal(c, 70, 430, 420, 200);
  ctx.save(); ctx.filter = 'blur(4px) saturate(1.2)'; ctx.drawImage(L, 0, 0); ctx.restore();
}

// ------------------------------------------------------------------ shared bits: shadow, jeans leg, open hand, football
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
function football(c, x, y, R) {
  c.save(); c.translate(x, y); c.rotate(0.3);
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = rad(c, -R * 0.35, -R * 0.4, R * 0.1, R * 1.1, [[0, '#ffffff'], [0.7, '#eeeae6'], [1, '#c8c0c0']]); c.fill();
  c.save(); c.clip(); c.fillStyle = '#16101a';
  const pent = (px, py, pr, rot) => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; c.lineTo(px + Math.cos(a) * pr, py + Math.sin(a) * pr); } c.closePath(); c.fill(); };
  pent(0, 0, R * 0.32, -Math.PI / 2);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + TAU / 10; pent(Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, R * 0.3, a); }
  c.strokeStyle = '#16101a'; c.lineWidth = R * 0.05;
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32); c.lineTo(Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66); c.stroke(); }
  c.restore();
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.restore();
}

// ------------------------------------------------------------------ the hero: laughing, waving, ball under one arm, ankle rolled right over
const HX = 1430, HY = 300, HR = 196;
const RED = ['#ff5a44', '#e8261c', '#a8100c'];
const ANK = [1290, 978];                                              // the rolled ankle (hero space)
const HS = 0.9, HO = [1450, 0];                                     // the hero group is drawn scaled about HO
const toScr = ([x, y]) => [HO[0] + (x - HO[0]) * HS, HO[1] + (y - HO[1]) * HS];
function heroLegs(c) {
  shadow(c, 1330, 1046, 230, 34); shadow(c, 1580, 1046, 160, 28);
  leg(c, 1510, 770, 1548, 985, 106, 84);                               // the good leg
  c.save(); c.translate(1580, 1008); c.scale(1.18, 1.18); trainer(c); c.restore();
  // the bad one: red glow behind, the shin comes straight down, the trainer has flipped onto its side
  glow(c, ANK[0] - 6, ANK[1] + 10, 220, 'rgba(255,40,10,0.95)', 1, 'source-over');
  c.save(); c.translate(ANK[0] - 26, ANK[1] + 36); c.rotate(1.05); c.scale(-1.12, 1.12); trainer(c); c.restore();
  leg(c, 1370, 770, ANK[0] + 6, ANK[1] - 4, 106, 84);
}
function heroTorso(c) {
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.ellipse(HX, HY + HR * 0.86, HR * 0.98, HR * 0.36, 0, 0, TAU); c.fillStyle = '#c41a14'; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  const body = () => { c.beginPath(); c.moveTo(1238, 540); c.bezierCurveTo(1250, 480, 1330, 462, 1430, 462); c.bezierCurveTo(1530, 462, 1610, 480, 1622, 540);
    c.lineTo(1650, 800); c.quadraticCurveTo(1430, 828, 1212, 800); c.closePath(); };
  body(); c.fillStyle = lin(c, 0, 470, 0, 810, [[0, RED[0]], [0.6, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.save(); body(); c.clip();
  c.strokeStyle = 'rgba(255,170,90,0.65)'; c.lineWidth = 26; c.filter = 'blur(6px)'; c.beginPath(); c.moveTo(1240, 540); c.lineTo(1214, 800); c.stroke(); c.beginPath(); c.moveTo(1620, 540); c.lineTo(1648, 800); c.stroke(); c.filter = 'none';
  c.fillStyle = '#c81c14'; c.fillRect(1180, 770, 500, 60); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(1200, 770); c.quadraticCurveTo(1430, 794, 1660, 770); c.stroke();
  c.strokeStyle = 'rgba(110,8,4,0.55)'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [a, b, d] of [[[1300, 560], [1330, 640], [1310, 720]], [[1560, 560], [1530, 640], [1555, 720]]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
  c.restore();
  // kangaroo pocket
  c.beginPath(); c.moveTo(1330, 760); c.lineTo(1350, 668); c.quadraticCurveTo(1430, 650, 1510, 668); c.lineTo(1530, 760); c.closePath();
  c.fillStyle = '#d6201a'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  // hood rim under the chin
  const x = HX, y = HY;
  c.beginPath(); c.moveTo(x - HR * 0.9, y + HR * 0.88); c.bezierCurveTo(x - HR * 0.55, y + HR * 1.3, x + HR * 0.55, y + HR * 1.3, x + HR * 0.9, y + HR * 0.88);
  c.lineTo(x + HR * 0.84, y + HR * 1.02); c.bezierCurveTo(x + HR * 0.48, y + HR * 1.42, x - HR * 0.48, y + HR * 1.42, x - HR * 0.84, y + HR * 1.02); c.closePath();
  c.fillStyle = '#ff4a38'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  // strings
  for (const [sx, ex] of [[x - 52, x - 64], [x + 52, x + 66]]) {
    const y0 = y + HR * 1.3, y1 = y0 + 120;
    c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, y0); c.quadraticCurveTo(sx + (ex - sx) * 2, (y0 + y1) / 2, ex, y1);
    c.strokeStyle = INK; c.lineWidth = 18; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.stroke();
    capsule(c, ex, y1 - 2, ex, y1 + 28, 17); c.fillStyle = '#e4dcdc'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  }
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
function heroArms(c) {
  // ball tucked under the left arm against the hip
  football(c, 1200, 735, 86);
  sleeve(c, [[1262, 540], [1206, 640], [1254, 724]], 86);
  c.save(); c.translate(1262, 726); c.rotate(-0.6);
  blackPart(c, () => { c.beginPath(); c.ellipse(0, 0, 46, 54, 0, 0, TAU); }, 5);
  for (let i = 0; i < 3; i++) blackPart(c, () => capsule(c, -30, -26 + i * 26, -76, -18 + i * 26, 28), 4);
  c.restore();
  // the other arm up, waving
  sleeve(c, [[1600, 540], [1716, 452], [1752, 330]], 86);
  c.save(); c.beginPath(); c.moveTo(1702, 356); c.lineTo(1808, 348); c.lineTo(1800, 300); c.lineTo(1700, 310); c.closePath(); c.fillStyle = '#d81e16'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore();
  openHand(c, 1768, 236, 76, 0.22);
  c.save(); c.strokeStyle = '#fff4d8'; c.lineWidth = 9; c.lineCap = 'round'; c.shadowColor = '#ffb347'; c.shadowBlur = 16;
  for (const [r0, a0, a1] of [[150, -2.3, -1.6], [190, -2.25, -1.55], [150, -0.9, -0.2], [190, -0.85, -0.15]]) { c.beginPath(); c.arc(1768, 236, r0, a0, a1); c.stroke(); }
  c.restore();
}
function heroFace(c) {
  const R = HR;
  c.save(); c.translate(HX, HY); c.rotate(-0.07);
  // eyes squeezed shut with laughter, brows thrown up
  for (const s of [-1, 1]) {
    const ex = s * R * 0.36, ey = -R * 0.06;
    taper(c, [ex - R * 0.21, ey + R * 0.07], [ex, ey - R * 0.24], [ex + R * 0.21, ey + R * 0.07], R * 0.085, '#ffffff', 3);
    taper(c, [ex - R * 0.2, ey - R * 0.36], [ex, ey - R * 0.52], [ex + R * 0.2, ey - R * 0.4], R * 0.05, 'rgba(255,255,255,0.95)', 2);
  }
  // big open laugh
  const mouth = () => { c.beginPath(); c.moveTo(-R * 0.56, R * 0.2); c.quadraticCurveTo(0, R * 0.34, R * 0.56, R * 0.2);
    c.bezierCurveTo(R * 0.52, R * 0.72, R * 0.22, R * 0.9, 0, R * 0.9); c.bezierCurveTo(-R * 0.22, R * 0.9, -R * 0.52, R * 0.72, -R * 0.56, R * 0.2); c.closePath(); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(0, R * 0.86, R * 0.34, R * 0.24, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-R * 0.6, R * 0.1); c.quadraticCurveTo(0, R * 0.26, R * 0.6, R * 0.1); c.lineTo(R * 0.6, R * 0.34); c.quadraticCurveTo(0, R * 0.46, -R * 0.6, R * 0.34); c.closePath(); c.fill();
  c.restore();
  mouth(); c.lineWidth = 7; c.strokeStyle = P.grin[1]; c.lineJoin = 'round'; c.stroke();
  c.restore();
  // laugh ticks either side of the head
  c.save(); c.strokeStyle = '#fff4d8'; c.lineWidth = 9; c.lineCap = 'round';
  for (const [a, r0, r1] of [[-2.75, 1.12, 1.3], [-2.95, 1.12, 1.34], [3.1, 1.12, 1.3]]) { c.beginPath(); c.moveTo(HX + Math.cos(a) * R * r0, HY + Math.sin(a) * R * r0); c.lineTo(HX + Math.cos(a) * R * r1, HY + Math.sin(a) * R * r1); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ the two friends, standing on the pitch, horrified
function friend(c, x, y, R, o) {
  const fy = y + R * 3.35, tx = o.look[0] - x, ty = o.look[1] - y, tl = Math.hypot(tx, ty), lx = tx / tl, ly = ty / tl;
  shadow(c, x, fy + R * 0.12, R * 1.3, R * 0.2);
  leg(c, x - R * 0.36, y + R * 2.2, x - R * 0.42, fy - R * 0.1, R * 0.56, R * 0.48);
  leg(c, x + R * 0.36, y + R * 2.2, x + R * 0.44, fy - R * 0.1, R * 0.56, R * 0.48);
  c.save(); c.translate(x - R * 0.36, fy - R * 0.02); c.scale(-R / 200 * 1.3, R / 200 * 1.3); trainer(c); c.restore();
  c.save(); c.translate(x + R * 0.52, fy - R * 0.02); c.scale(R / 200 * 1.3, R / 200 * 1.3); trainer(c); c.restore();
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 0.95, y + R * 1.3); c.quadraticCurveTo(x, y + R * 0.85, x + R * 0.95, y + R * 1.3); c.lineTo(x + R * 1.08, y + R * 2.4); c.quadraticCurveTo(x, y + R * 2.52, x - R * 1.08, y + R * 2.4); c.closePath();
  c.fillStyle = lin(c, 0, y + R, 0, y + R * 2.5, [[0, o.hoodie[0]], [1, o.hoodie[1]]]); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(x - R * 0.5, y + R * 2.32); c.lineTo(x - R * 0.42, y + R * 1.9); c.quadraticCurveTo(x, y + R * 1.8, x + R * 0.42, y + R * 1.9); c.lineTo(x + R * 0.5, y + R * 2.32); c.closePath();
  c.fillStyle = 'rgba(0,0,0,0.16)'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.ellipse(x, y + R * 0.92, R * 0.9, R * 0.3, 0, 0, TAU); c.fillStyle = o.hoodie[1]; c.fill(); c.lineWidth = 6; c.stroke();
  c.restore();
  for (const [sx, ex, ey] of o.arms) sleeve(c, [[x + sx * R, y + R * 1.35], [x + ex * R, y + ey * R]], R * 0.42, o.hoodie);
  head(c, x, y, R);
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.34, ey = y - R * 0.06, er = R * 0.34;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1010'; c.lineWidth = R * 0.03;
    c.beginPath(); c.ellipse(ex, ey, er, er * 1.1, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + lx * er * 0.45, ey + ly * er * 0.5, er * 0.15, er * 0.18, 0, 0, TAU); c.fill();
    c.restore();
  }
  taper(c, [x - R * 0.62, y - R * 0.42], [x - R * 0.4, y - R * 0.68], [x - R * 0.12, y - R * 0.6], R * 0.07, '#ffffff', 2);
  taper(c, [x + R * 0.12, y - R * 0.6], [x + R * 0.4, y - R * 0.68], [x + R * 0.62, y - R * 0.42], R * 0.07, '#ffffff', 2);
  const mx = x + R * 0.04, my = y + R * 0.52, mw = R * 0.5, mh = R * 0.44;
  const mouth = () => { c.beginPath(); c.moveTo(mx - mw * 0.42, my - mh * 0.42); c.quadraticCurveTo(mx, my - mh * 0.62, mx + mw * 0.42, my - mh * 0.42);
    c.bezierCurveTo(mx + mw * 0.75, my + mh * 0.2, mx + mw * 0.45, my + mh * 0.62, mx, my + mh * 0.6); c.bezierCurveTo(mx - mw * 0.45, my + mh * 0.62, mx - mw * 0.75, my + mh * 0.2, mx - mw * 0.42, my - mh * 0.42); c.closePath(); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(mx, my + mh * 0.55, mw * 0.5, mh * 0.42, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(mx - mw, my - mh, mw * 2, mh * 0.62); c.restore();
  mouth(); c.lineWidth = R * 0.04; c.strokeStyle = '#2a0612'; c.lineJoin = 'round'; c.stroke();
  for (const [dx, dy, s] of o.drops) {
    const px = x + dx * R, py = y + dy * R, k = s * R;
    c.save(); c.beginPath(); c.moveTo(px, py - k); c.bezierCurveTo(px + k * 0.62, py - k * 0.1, px + k * 0.62, py + k * 0.62, px, py + k * 0.62); c.bezierCurveTo(px - k * 0.62, py + k * 0.62, px - k * 0.62, py - k * 0.1, px, py - k); c.closePath();
    c.fillStyle = lin(c, px, py - k, px, py + k, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke(); c.restore();
  }
  for (const h of o.hands) {
    if (h.point) {                                                   // pointing hand: fist with the index finger out
      const px = x + h.x * R, py = y + h.y * R, a = Math.atan2(o.look[1] - py, o.look[0] - px), s = R * 0.42;
      c.save(); c.translate(px, py); c.rotate(a);
      blackPart(c, () => { c.beginPath(); c.ellipse(0, 0, s * 0.8, s * 0.7, 0, 0, TAU); }, 4);
      blackPart(c, () => capsule(c, s * 0.3, -s * 0.22, s * 1.75, -s * 0.3, s * 0.5), 4);
      blackPart(c, () => capsule(c, -s * 0.1, s * 0.3, s * 0.6, s * 0.36, s * 0.4), 3.5);
      c.restore();
    } else openHand(c, x + h.x * R, y + h.y * R, R * 0.3, h.a, 0.6);
  }
}

// ------------------------------------------------------------------ compose
async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  background();
  // friends in the middle distance, staring at the ankle
  const ank = toScr(ANK);
  friend(ctx, 840, 600, 92, { hoodie: ['#4fd07a', '#25954a'], look: ank, arms: [[-0.9, -0.82, 0.4], [0.9, 1.9, 1.75]],
    hands: [{ x: -0.82, y: 0.36, a: -0.2 }, { x: 2.0, y: 1.82, point: true }], drops: [[-0.7, 0.32, 0.13]] });
  friend(ctx, 500, 560, 112, { hoodie: ['#4a86ff', '#2a52c8'], look: ank, arms: [[-0.9, -1.0, 0.3], [0.9, 1.0, 0.3]],
    hands: [{ x: -1.0, y: 0.18, a: -0.35 }, { x: 1.0, y: 0.18, a: 0.35 }], drops: [[-0.66, 0.3, 0.12], [0.72, 0.5, 0.1]] });
  // hero
  ctx.save(); ctx.translate(HO[0], HO[1]); ctx.scale(HS, HS); ctx.translate(-HO[0], -HO[1]);
  heroLegs(ctx);
  heroTorso(ctx);
  head(ctx, HX, HY, HR);
  neon(ctx, () => { ctx.beginPath(); ctx.arc(HX, HY, HR + 3, 0, TAU); }, P.heroNeon, 6, 30);
  heroFace(ctx);
  heroArms(ctx);
  // the injury, marked up
  ctx.save(); ctx.setLineDash([26, 16]); ctx.lineWidth = 12; ctx.strokeStyle = '#ff2a1a'; ctx.shadowColor = '#ff2a1a'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.ellipse(ANK[0] - 14, ANK[1] + 8, 168, 104, -0.08, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#ff2a1a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const [a, r0, r1] of [[-2.2, 1.12, 1.42], [-1.75, 1.14, 1.46], [-0.6, 1.12, 1.4]]) { ctx.beginPath(); ctx.moveTo(ANK[0] - 14 + Math.cos(a) * 168 * r0, ANK[1] + 8 + Math.sin(a) * 104 * r0); ctx.lineTo(ANK[0] - 14 + Math.cos(a) * 168 * r1, ANK[1] + 8 + Math.sin(a) * 104 * r1); ctx.stroke(); }
  ctx.restore();
  burst(ctx, ANK[0] - 222, ANK[1] + 10, 66, -0.12);
  ctx.restore();
  title(ctx, TEXT, 58, 22, 1080);
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 520, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,6,10,0.42)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
