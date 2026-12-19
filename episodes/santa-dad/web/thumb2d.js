// thumb2d.js - the Santa dad thumbnail as a flat 2D cartoon illustration, drawn by hand in canvas (no 3D, no AI).
// Same art style as the earlier thumbnails (black ball heads with rim light, thick ink lines, glow, chunky white and yellow
// title top left), new scene: the living room on Christmas Eve night. Dad, in the red suit and hat, winks and holds a
// finger to his lips with a sack of presents; his kid, in striped pyjamas, stares at him in shock.
// Open thumb2d.html (served) and wait for window.DONE; engine/render/thumb2d.cjs saves the PNG.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#0a0612';
const TEXT = window.T2D_TEXT || [{ t: 'MY DAD IS', fill: 'white', size: 250 }, { t: 'SANTA.', fill: 'yellow', size: 260 }];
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

// ------------------------------------------------------------------ background: the living room on Christmas Eve, night
const FL = 860;                                                       // where the wall meets the floor
function present(c, x, y, w, h, col, rib) {
  c.save(); c.lineJoin = 'round';
  c.fillStyle = lin(c, x, y, x, y + h, [[0, col[0]], [1, col[1]]]); c.fillRect(x, y, w, h); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(x, y, w, h);
  c.fillStyle = rib; c.fillRect(x + w * 0.42, y, w * 0.16, h); c.strokeRect(x + w * 0.42, y, w * 0.16, h);
  c.fillRect(x, y + h * 0.38, w, h * 0.16); c.strokeRect(x, y + h * 0.38, w, h * 0.16);
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + w / 2 + s * w * 0.16, y - h * 0.08, w * 0.17, h * 0.12, s * 0.5, 0, TAU); c.fillStyle = rib; c.fill(); c.stroke(); }
  c.restore();
}
function tree(c, x, top, bot, w) {
  const r = mulberry(5);
  c.save(); c.lineJoin = 'round';
  c.fillStyle = '#4a2a18'; c.fillRect(x - 26, bot - 30, 52, 70);
  for (let k = 0; k < 4; k++) {                                       // four layered tiers
    const t0 = top + (bot - top) * k * 0.22, t1 = top + (bot - top) * (0.4 + k * 0.2), hw = w * (0.32 + k * 0.23);
    c.beginPath(); c.moveTo(x, t0); c.quadraticCurveTo(x + hw * 0.5, t1 - (t1 - t0) * 0.3, x + hw, t1);
    for (let i = 0; i <= 6; i++) c.quadraticCurveTo(x + hw - (i + 0.5) * hw / 3, t1 + 26, x + hw - (i + 1) * hw / 3, t1);
    c.quadraticCurveTo(x - hw * 0.5, t1 - (t1 - t0) * 0.3, x, t0); c.closePath();
    c.fillStyle = lin(c, x - hw, 0, x + hw, 0, [[0, '#0e4a2a'], [0.55, '#1f7a3e'], [1, '#0c3c22']]); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  }
  const cols = ['#ffd84a', '#ff5a5a', '#7ad8ff', '#ff9ae0', '#9cff8a'];
  for (let i = 0; i < 46; i++) {                                     // fairy lights
    const f = r(), y = top + 60 + f * (bot - top - 110), hw = w * (0.12 + f * 0.85) * 0.9, lx = x + (r() * 2 - 1) * hw * 0.8;
    const col = cols[i % cols.length];
    glow(c, lx, y, 34, col, 0.9); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(lx, y, 6, 0, TAU); c.fill();
  }
  for (let i = 0; i < 9; i++) { const f = 0.2 + r() * 0.75, y = top + f * (bot - top) * 0.9 + 40, lx = x + (r() * 2 - 1) * w * f * 0.7;
    c.beginPath(); c.arc(lx, y, 16, 0, TAU); c.fillStyle = cols[(i + 2) % 5]; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
  star4(c, x, top - 6, 46);
  c.restore();
}
function fireplace(c, x, y, w, h) {                                    // x,y = top-left of the mantel
  c.save(); c.lineJoin = 'round';
  c.fillStyle = lin(c, 0, y, 0, y + h, [[0, '#a8603a'], [1, '#6e3420']]); c.fillRect(x + 20, y + 20, w - 40, h - 20); c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(x + 20, y + 20, w - 40, h - 20);
  c.strokeStyle = 'rgba(40,12,6,0.5)'; c.lineWidth = 4;                 // bricks
  for (let j = 0; j < 7; j++) { const by = y + 40 + j * 34; c.beginPath(); c.moveTo(x + 24, by); c.lineTo(x + w - 24, by); c.stroke();
    for (let i = 0; i < 9; i++) { const bx = x + 40 + i * 52 + (j % 2) * 26; c.beginPath(); c.moveTo(bx, by - 34); c.lineTo(bx, by); c.stroke(); } }
  const ox = x + w * 0.22, ow = w * 0.56, oy = y + h * 0.38, oh = h * 0.62;
  c.beginPath(); c.moveTo(ox, y + h); c.lineTo(ox, oy + 50); c.quadraticCurveTo(ox, oy, ox + 50, oy); c.lineTo(ox + ow - 50, oy); c.quadraticCurveTo(ox + ow, oy, ox + ow, oy + 50); c.lineTo(ox + ow, y + h); c.closePath();
  c.fillStyle = '#1a0806'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  glow(c, ox + ow / 2, y + h - 30, ow * 0.9, 'rgba(255,140,40,1)', 1);
  for (let i = 0; i < 5; i++) {                                       // flames
    const fx = ox + ow * (0.2 + i * 0.15), fh = oh * (0.4 + (i % 2) * 0.22 + (i === 2 ? 0.15 : 0));
    c.beginPath(); c.moveTo(fx - 34, y + h - 22); c.quadraticCurveTo(fx - 40, y + h - fh * 0.6, fx, y + h - fh); c.quadraticCurveTo(fx + 40, y + h - fh * 0.6, fx + 34, y + h - 22); c.closePath();
    c.fillStyle = lin(c, 0, y + h - fh, 0, y + h, [[0, '#ffe27a'], [0.5, '#ff9a2a'], [1, '#ff4a1a']]); c.fill();
  }
  c.fillStyle = '#4a2414'; c.fillRect(ox + 30, y + h - 36, ow - 60, 26);  // logs
  c.fillStyle = lin(c, 0, y - 6, 0, y + 34, [[0, '#f4e2c8'], [1, '#c8a880']]); c.fillRect(x - 10, y - 6, w + 20, 40); c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(x - 10, y - 6, w + 20, 40);
  const sc = [['#e8261c', '#ffffff'], ['#1f9a4a', '#ffffff'], ['#2a6ae0', '#ffffff']];
  sc.forEach(([col, cuff], i) => {                                    // stockings
    const sx = x + w * (0.2 + i * 0.3), sy = y + 34;
    c.beginPath(); c.moveTo(sx - 30, sy); c.lineTo(sx - 30, sy + 120); c.quadraticCurveTo(sx - 30, sy + 168, sx + 20, sy + 168); c.lineTo(sx + 52, sy + 168); c.quadraticCurveTo(sx + 78, sy + 150, sx + 60, sy + 128); c.lineTo(sx + 30, sy + 112); c.lineTo(sx + 30, sy); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.fillStyle = cuff; c.fillRect(sx - 36, sy, 72, 34); c.strokeRect(sx - 36, sy, 72, 34);
  });
  c.restore();
}
function windowNight(c, x, y, w, h) {
  const r = mulberry(19);
  c.save(); c.lineJoin = 'round';
  c.fillStyle = lin(c, 0, y, 0, y + h, [[0, '#06103a'], [0.6, '#16307e'], [1, '#3a62b8']]); c.fillRect(x, y, w, h);
  glow(c, x + w * 0.62, y + h * 0.3, 260, 'rgba(200,225,255,0.75)'); c.fillStyle = '#f4f6ff'; c.beginPath(); c.arc(x + w * 0.62, y + h * 0.3, 74, 0, TAU); c.fill();
  // a sleigh and reindeer crossing the moon, in silhouette
  c.fillStyle = '#060a24'; c.strokeStyle = '#060a24'; c.lineCap = 'round';
  const deer = (dx, dy, s) => { c.beginPath(); c.ellipse(dx, dy, 22 * s, 9 * s, -0.15, 0, TAU); c.fill(); c.beginPath(); c.ellipse(dx + 24 * s, dy - 12 * s, 8 * s, 6 * s, 0, 0, TAU); c.fill();
    c.lineWidth = 4 * s; for (const [a, b, e, f] of [[-14, 6, -26, 18], [-8, 6, -4, 20], [12, 5, 22, 18], [16, 5, 30, 14], [24, -16, 20, -30], [28, -16, 36, -30]]) { c.beginPath(); c.moveTo(dx + a * s, dy + b * s); c.lineTo(dx + e * s, dy + f * s); c.stroke(); } };
  const sx0 = x + w * 0.3, sy0 = y + h * 0.36;
  for (let i = 0; i < 4; i++) deer(sx0 + 70 + i * 52, sy0 - 26 - i * 16, 0.95);
  c.beginPath(); c.moveTo(sx0 - 40, sy0 - 6); c.lineTo(sx0 + 26, sy0 - 6); c.quadraticCurveTo(sx0 + 40, sy0 - 26, sx0 + 46, sy0 - 34); c.lineTo(sx0 + 30, sy0 + 12); c.lineTo(sx0 - 40, sy0 + 12); c.closePath(); c.fill();
  c.lineWidth = 4; c.beginPath(); c.moveTo(sx0 - 50, sy0 + 22); c.lineTo(sx0 + 40, sy0 + 22); c.stroke(); c.beginPath(); c.moveTo(sx0 + 40, sy0 - 10); c.lineTo(sx0 + 230, sy0 - 80); c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; c.beginPath(); c.arc(x + r() * w, y + r() * h, 2 + r() * 4, 0, TAU); c.fill(); }
  c.fillStyle = lin(c, 0, y + h - 60, 0, y + h, [[0, '#e8f0ff'], [1, '#a8c0e8']]); c.beginPath(); c.moveTo(x, y + h);
  for (let i = 0; i <= 8; i++) c.quadraticCurveTo(x + (i - 0.5) * w / 8, y + h - 70 - (i % 2) * 20, x + i * w / 8, y + h - 50); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.strokeStyle = '#3a1a10'; c.lineWidth = 22; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.5); c.lineTo(x + w, y + h * 0.5); c.lineWidth = 14; c.stroke();
  c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(x - 11, y - 11, w + 22, h + 22);
  c.restore();
}
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(11);
  c.fillStyle = lin(c, 0, 0, 0, FL, [[0, '#24081e'], [0.55, '#4e1428'], [1, '#6e2a26']]); c.fillRect(0, 0, W, FL + 20);
  c.fillStyle = 'rgba(255,200,120,0.07)';                             // wallpaper: little gold diamonds
  for (let j = 0; j < 12; j++) for (let i = 0; i < 22; i++) { const px = i * 92 + (j % 2) * 46, py = j * 80 + 30; c.beginPath(); c.moveTo(px, py - 14); c.lineTo(px + 10, py); c.lineTo(px, py + 14); c.lineTo(px - 10, py); c.closePath(); c.fill(); }
  windowNight(c, 1560, 60, 380, 520);
  c.fillStyle = lin(c, 0, FL, 0, H, [[0, '#7a3a1e'], [1, '#3e1a0e']]); c.fillRect(0, FL, W, H - FL);
  c.strokeStyle = 'rgba(30,10,4,0.45)'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { const fy = FL + 20 + i * i * 12; c.beginPath(); c.moveTo(0, fy); c.lineTo(W, fy); c.stroke(); }
  c.fillStyle = '#2e0e10'; c.fillRect(0, FL - 14, W, 20);
  fireplace(c, 720, 560, 480, 320);
  glow(c, 960, 860, 700, 'rgba(255,130,40,0.55)');
  tree(c, 250, 520, 920, 380);
  present(c, 130, 880, 120, 90, ['#ff5a44', '#b8160e'], '#ffd84a'); present(c, 280, 900, 140, 74, ['#4fd07a', '#1f8a3e'], '#ffffff'); present(c, 60, 940, 90, 60, ['#5a8aff', '#2a4ac8'], '#ff9ae0');
  ctx.save(); ctx.filter = 'blur(4px) saturate(1.15)'; ctx.drawImage(L, 0, 0); ctx.restore();
  for (let i = 0; i < 9; i++) star4(ctx, 760 + r() * 760, 470 + r() * 120, 10 + r() * 12);
}

// ------------------------------------------------------------------ Dad: Santa suit, hat, white beard, a wink and a finger to his lips, a sack of presents
const HX = 1380, HY = 330, HR = 190;
const RED = ['#ff5a44', '#e8261c', '#a8100c'], FUR = ['#ffffff', '#e6e2ee'];
function fur(c, path, lw = 7) { path(); c.fillStyle = lin(c, 0, 0, 0, H, [[0, FUR[0]], [1, FUR[1]]]); c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
function cloud(c, pts, bump) {                                         // a fluffy outline through points (closed)
  c.beginPath(); c.moveTo(...pts[0]);
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    c.quadraticCurveTo(mx + dy / d * bump, my - dx / d * bump, b[0], b[1]); }
  c.closePath();
}
function dadLegs(c) {
  shadow(c, 1400, 1050, 330, 40);
  for (const [x0, x1] of [[1290, 1270], [1490, 1520]]) {
    capsule(c, x0, 820, x1, 960, 120); c.fillStyle = lin(c, x0 - 60, 0, x0 + 60, 0, [[0, RED[2]], [0.5, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  }
  for (const [x, s] of [[1250, -1], [1540, 1]]) {                      // black boots, toes pointing out
    c.save(); c.translate(x, 990); c.scale(s, 1);
    blackPart(c, () => { c.beginPath(); c.moveTo(-62, -70); c.lineTo(58, -70); c.lineTo(62, 0); c.quadraticCurveTo(150, 4, 150, 40); c.lineTo(150, 58); c.lineTo(-66, 58); c.closePath(); }, 6);
    c.strokeStyle = 'rgba(255,200,150,0.55)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, -50); c.lineTo(-40, 20); c.moveTo(70, 14); c.lineTo(120, 24); c.stroke();
    c.restore();
  }
}
function dadBody(c) {
  c.save(); c.lineJoin = 'round';
  const body = () => { c.beginPath(); c.moveTo(1180, 560); c.bezierCurveTo(1200, 490, 1290, 470, 1380, 470); c.bezierCurveTo(1470, 470, 1560, 490, 1580, 560);
    c.bezierCurveTo(1680, 650, 1690, 820, 1600, 900); c.quadraticCurveTo(1380, 950, 1160, 900); c.bezierCurveTo(1070, 820, 1080, 650, 1180, 560); c.closePath(); };
  body(); c.fillStyle = lin(c, 0, 470, 0, 920, [[0, RED[0]], [0.55, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  c.save(); body(); c.clip();
  c.strokeStyle = 'rgba(255,170,90,0.6)'; c.lineWidth = 34; c.filter = 'blur(8px)'; c.beginPath(); c.moveTo(1150, 600); c.quadraticCurveTo(1100, 760, 1170, 890); c.stroke(); c.filter = 'none';
  c.strokeStyle = 'rgba(170,210,255,0.45)'; c.lineWidth = 26; c.filter = 'blur(8px)'; c.beginPath(); c.moveTo(1610, 600); c.quadraticCurveTo(1660, 760, 1600, 890); c.stroke(); c.filter = 'none';
  fur(c, () => { c.beginPath(); c.rect(1342, 470, 76, 470); }, 0);                     // fur strip down the front
  fur(c, () => { c.beginPath(); c.moveTo(1120, 870); c.quadraticCurveTo(1380, 930, 1640, 870); c.lineTo(1660, 960); c.lineTo(1100, 960); c.closePath(); }, 0);  // fur hem
  c.fillStyle = '#120a10'; c.fillRect(1060, 740, 660, 70);                              // belt
  c.restore();
  body(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(1094, 740); c.quadraticCurveTo(1380, 760, 1668, 740); c.moveTo(1092, 810); c.quadraticCurveTo(1380, 830, 1670, 810); c.stroke();
  c.beginPath(); c.moveTo(1342, 480); c.lineTo(1342, 740); c.moveTo(1418, 480); c.lineTo(1418, 740); c.moveTo(1342, 810); c.lineTo(1342, 920); c.moveTo(1418, 810); c.lineTo(1418, 920); c.lineWidth = 5; c.stroke();
  c.beginPath(); c.moveTo(1118, 878); c.quadraticCurveTo(1380, 936, 1642, 878); c.stroke();
  // gold buckle
  c.lineWidth = 7; c.strokeStyle = INK; c.fillStyle = lin(c, 0, 730, 0, 830, [[0, '#fff08a'], [0.5, '#ffc72a'], [1, '#d08a10']]);
  c.beginPath(); c.rect(1312, 722, 136, 106); c.fill(); c.stroke(); c.fillStyle = '#120a10'; c.fillRect(1338, 746, 84, 58); c.strokeRect(1338, 746, 84, 58);
  c.fillStyle = '#ffe27a'; c.fillRect(1338, 768, 46, 14);
  c.restore();
}
function dadHat(c) {
  const x = HX, y = HY, R = HR;
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 0.92, y - R * 0.5); c.bezierCurveTo(x - R * 0.7, y - R * 1.6, x + R * 0.5, y - R * 1.75, x + R * 1.25, y - R * 1.15);
  c.quadraticCurveTo(x + R * 1.55, y - R * 0.9, x + R * 1.5, y - R * 0.35); c.quadraticCurveTo(x + R * 1.2, y - R * 0.85, x + R * 0.92, y - R * 0.5); c.closePath();
  c.fillStyle = lin(c, x - R, y - R * 1.6, x + R, y - R * 0.4, [[0, RED[0]], [0.6, RED[1]], [1, RED[2]]]); c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(120,6,4,0.55)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - R * 0.2, y - R * 0.9); c.quadraticCurveTo(x + R * 0.4, y - R * 1.3, x + R * 1.1, y - R * 1.0); c.stroke();
  const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; pts.push([x + Math.cos(a) * R * 1.02, y - R * 0.5 + Math.sin(a) * R * 0.2]); }
  for (let i = 12; i >= 0; i--) { const a = Math.PI + i / 12 * Math.PI; pts.push([x + Math.cos(a) * R * 1.04, y - R * 0.5 + Math.sin(a) * R * 0.2 + R * 0.3]); }
  fur(c, () => cloud(c, pts, 10), 9);
  fur(c, () => cloud(c, Array.from({ length: 10 }, (_, i) => [x + R * 1.5 + Math.cos(i / 10 * TAU) * R * 0.26, y - R * 0.28 + Math.sin(i / 10 * TAU) * R * 0.26]), 9), 8);
  c.restore();
}
function dadFace(c) {
  const R = HR;
  c.save(); c.translate(HX, HY);
  // rosy cheeks
  for (const s of [-1, 1]) glow(c, s * R * 0.5, R * 0.14, R * 0.26, 'rgba(255,110,140,0.9)', 0.75, 'source-over');
  // left eye: a wink; right eye: open, a cheeky half-lid, one eyebrow up
  taper(c, [-R * 0.56, -R * 0.02], [-R * 0.36, -R * 0.2], [-R * 0.14, -R * 0.02], R * 0.085, '#ffffff', 3);
  taper(c, [-R * 0.58, -R * 0.36], [-R * 0.38, -R * 0.44], [-R * 0.16, -R * 0.34], R * 0.05, '#ffffff', 2);
  const ex = R * 0.36, ey = -R * 0.08, er = R * 0.2;
  c.save(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(ex, ey, er, er * 1.12, 0, 0, TAU); c.fill(); c.clip();
  c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex - er * 0.32, ey + er * 0.12, er * 0.46, er * 0.52, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - er * 0.46, ey - er * 0.08, er * 0.14, 0, TAU); c.fill();
  c.fillStyle = INK; c.fillRect(ex - er * 1.2, ey - er * 1.3, er * 2.4, er * 0.86); c.restore();
  c.strokeStyle = '#ffffff'; c.lineWidth = R * 0.03; c.beginPath(); c.moveTo(ex - er * 1.05, ey - er * 0.42); c.lineTo(ex + er * 1.05, ey - er * 0.5); c.stroke();
  taper(c, [R * 0.14, -R * 0.42], [R * 0.36, -R * 0.66], [R * 0.6, -R * 0.5], R * 0.06, '#ffffff', 2);
  // beard: a big white cloud from cheek to cheek, down onto the chest
  const bp = [[-R * 0.86, R * 0.06], [-R * 0.94, R * 0.5], [-R * 0.72, R * 0.98], [-R * 0.4, R * 1.3], [0, R * 1.46], [R * 0.4, R * 1.3], [R * 0.72, R * 0.98], [R * 0.94, R * 0.5], [R * 0.86, R * 0.06], [R * 0.5, R * 0.34], [0, R * 0.42], [-R * 0.5, R * 0.34]];
  fur(c, () => cloud(c, bp, R * 0.08), 8);
  c.strokeStyle = 'rgba(150,140,180,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
  for (const [a, b, d] of [[[-R * 0.5, R * 0.7], [-R * 0.42, R * 0.95], [-R * 0.3, R * 1.12]], [[R * 0.5, R * 0.7], [R * 0.42, R * 0.95], [R * 0.3, R * 1.12]], [[0, R * 0.9], [R * 0.04, R * 1.1], [0, R * 1.28]]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
  // a grin peeking out between beard and moustache
  c.beginPath(); c.moveTo(-R * 0.22, R * 0.5); c.quadraticCurveTo(0, R * 0.74, R * 0.26, R * 0.48); c.quadraticCurveTo(0, R * 0.58, -R * 0.22, R * 0.5); c.closePath(); c.fillStyle = '#7a0c22'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  // moustache
  for (const s of [-1, 1]) fur(c, () => cloud(c, [[0, R * 0.3], [s * R * 0.2, R * 0.2], [s * R * 0.48, R * 0.26], [s * R * 0.58, R * 0.44], [s * R * 0.36, R * 0.48], [s * R * 0.12, R * 0.44]], R * 0.04), 6);
  c.restore();
}
function dadArms(c) {
  // the sack, standing beside him on the right, full of presents
  const sx = 1730, sy = 870;
  shadow(c, sx, 1050, 200, 30);
  present(c, sx - 120, sy - 230, 120, 100, ['#5a8aff', '#2a4ac8'], '#ffd84a');
  present(c, sx - 10, sy - 270, 110, 120, ['#4fd07a', '#1f8a3e'], '#ff5a5a');
  present(c, sx + 60, sy - 200, 90, 80, ['#ff9ae0', '#e050b0'], '#ffffff');
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(sx - 150, sy - 150); c.quadraticCurveTo(sx, sy - 190, sx + 150, sy - 150); c.bezierCurveTo(sx + 250, sy, sx + 210, sy + 170, sx + 130, sy + 180); c.lineTo(sx - 130, sy + 180); c.bezierCurveTo(sx - 210, sy + 170, sx - 250, sy, sx - 150, sy - 150); c.closePath();
  c.fillStyle = lin(c, sx - 200, 0, sx + 200, 0, [[0, '#7a4a24'], [0.5, '#b07a44'], [1, '#6a3c1c']]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(60,30,10,0.55)'; c.lineWidth = 6; c.lineCap = 'round';
  for (const [a, b, d] of [[[sx - 90, sy - 120], [sx - 130, sy + 20], [sx - 90, sy + 160]], [[sx + 70, sy - 120], [sx + 120, sy + 10], [sx + 80, sy + 160]]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
  c.restore();
  // right arm down to the sack's neck
  sleeve(c, [[1570, 570], [1650, 690], [1640, 742]], 90);
  fur(c, () => { c.beginPath(); c.ellipse(1640, 752, 58, 26, -0.2, 0, TAU); }, 7);
  c.save(); c.translate(1640, 790); c.rotate(0.2);
  blackPart(c, () => { c.beginPath(); c.ellipse(0, 0, 50, 46, 0, 0, TAU); }, 5);
  for (let i = 0; i < 3; i++) blackPart(c, () => capsule(c, 30, -24 + i * 22, 62, -16 + i * 22, 26), 4);
  c.restore();
  // left arm up: a finger to his lips. Shh.
  sleeve(c, [[1200, 575], [1116, 690], [1282, 596]], 90);
  fur(c, () => { c.beginPath(); c.ellipse(1288, 594, 34, 58, 1.1, 0, TAU); }, 7);
  c.save(); c.translate(1338, 552); c.rotate(-0.1);
  blackPart(c, () => capsule(c, 22, -16, 30, -132, 42), 4);                           // the index finger, up to his lips
  blackPart(c, () => { c.beginPath(); c.ellipse(0, 0, 52, 56, 0, 0, TAU); }, 5);
  for (let i = 0; i < 3; i++) blackPart(c, () => capsule(c, 30, -4 + i * 22, 58, 0 + i * 22, 24), 3.5);
  c.restore();
  c.save(); c.strokeStyle = '#fff4d8'; c.lineWidth = 8; c.lineCap = 'round';                        // little shh puffs
  for (const [x0, y0, x1, y1] of [[1222, 420, 1180, 404], [1218, 456, 1172, 458], [1226, 492, 1186, 512]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ the kid: striped pyjamas, hands on cheeks, staring at Dad
function stripes(c, x0, y0, x1, y1, w) { c.save(); c.fillStyle = 'rgba(255,255,255,0.85)'; for (let x = x0 - 400; x < x1 + 400; x += w * 2) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x + w, y0); c.lineTo(x + w + (y1 - y0) * 0.12, y1); c.lineTo(x + (y1 - y0) * 0.12, y1); c.closePath(); c.fill(); } c.restore(); }
function kid(c, x, y, R, look) {
  const fy = y + R * 3.4, tx = look[0] - x, ty = look[1] - y, tl = Math.hypot(tx, ty), lx = tx / tl, ly = ty / tl;
  const PJ = ['#ff5a5a', '#c8201a'];
  shadow(c, x, fy + R * 0.14, R * 1.4, R * 0.22);
  for (const s of [-1, 1]) {
    const lg = () => capsule(c, x + s * R * 0.36, y + R * 2.2, x + s * R * 0.42, fy - R * 0.2, R * 0.5);
    lg(); c.fillStyle = PJ[1]; c.fill(); c.save(); lg(); c.clip(); stripes(c, x - R * 2, y + R * 2, x + R * 2, fy, R * 0.12); c.restore(); lg(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(x + s * R * 0.5, fy - R * 0.08, R * 0.44, R * 0.2, 0, 0, TAU); c.fillStyle = lin(c, 0, fy - R * 0.3, 0, fy + R * 0.1, [[0, '#7a5ad8'], [1, '#4a32a0']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  }
  c.save(); c.lineJoin = 'round';
  const top = () => { c.beginPath(); c.moveTo(x - R * 0.95, y + R * 1.3); c.quadraticCurveTo(x, y + R * 0.85, x + R * 0.95, y + R * 1.3); c.lineTo(x + R * 1.08, y + R * 2.4); c.quadraticCurveTo(x, y + R * 2.52, x - R * 1.08, y + R * 2.4); c.closePath(); };
  top(); c.fillStyle = PJ[1]; c.fill(); c.save(); top(); c.clip(); stripes(c, x - R * 2, y + R * 0.8, x + R * 2, y + R * 2.6, R * 0.14); c.restore();
  top(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y + R * (1.45 + i * 0.3), R * 0.06, 0, TAU); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 3; c.stroke(); }
  c.beginPath(); c.ellipse(x, y + R * 0.92, R * 0.8, R * 0.26, 0, 0, TAU); c.fillStyle = PJ[0]; c.fill(); c.lineWidth = 6; c.stroke();
  c.restore();
  for (const s of [-1, 1]) sleeve(c, [[x + s * R * 0.9, y + R * 1.35], [x + s * R * 1.06, y + R * 0.4]], R * 0.42, PJ);
  head(c, x, y, R);
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.34, ey = y - R * 0.06, er = R * 0.34;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1010'; c.lineWidth = R * 0.03;
    c.beginPath(); c.ellipse(ex, ey, er, er * 1.12, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + lx * er * 0.5, ey + ly * er * 0.5, er * 0.17, er * 0.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex + lx * er * 0.5 - er * 0.06, ey + ly * er * 0.5 - er * 0.07, er * 0.06, 0, TAU); c.fill();
    c.restore();
  }
  taper(c, [x - R * 0.64, y - R * 0.46], [x - R * 0.4, y - R * 0.74], [x - R * 0.12, y - R * 0.64], R * 0.07, '#ffffff', 2);
  taper(c, [x + R * 0.12, y - R * 0.64], [x + R * 0.4, y - R * 0.74], [x + R * 0.64, y - R * 0.46], R * 0.07, '#ffffff', 2);
  const mx = x + R * 0.04, my = y + R * 0.54, mw = R * 0.42, mh = R * 0.46;
  const mouth = () => { c.beginPath(); c.ellipse(mx, my, mw * 0.5, mh * 0.52, 0, 0, TAU); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(mx, my + mh * 0.5, mw * 0.4, mh * 0.34, 0, 0, TAU); c.fill(); c.restore();
  mouth(); c.lineWidth = R * 0.04; c.strokeStyle = '#2a0612'; c.stroke();
  for (const [dx, dy, s] of [[-0.74, 0.28, 0.13], [0.8, 0.1, 0.1]]) {
    const px = x + dx * R, py = y + dy * R, k = s * R;
    c.save(); c.beginPath(); c.moveTo(px, py - k); c.bezierCurveTo(px + k * 0.62, py - k * 0.1, px + k * 0.62, py + k * 0.62, px, py + k * 0.62); c.bezierCurveTo(px - k * 0.62, py + k * 0.62, px - k * 0.62, py - k * 0.1, px, py - k); c.closePath();
    c.fillStyle = lin(c, px, py - k, px, py + k, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke(); c.restore();
  }
  for (const s of [-1, 1]) openHand(c, x + s * R * 1.02, y + R * 0.24, R * 0.3, s * 0.35, 0.6);
  // shock lines
  c.save(); c.strokeStyle = '#fff4d8'; c.lineWidth = 8; c.lineCap = 'round';
  for (const [a, r0, r1] of [[-1.95, 1.18, 1.42], [-1.57, 1.2, 1.46], [-1.2, 1.18, 1.42]]) { c.beginPath(); c.moveTo(x + Math.cos(a) * R * r0, y + Math.sin(a) * R * r0); c.lineTo(x + Math.cos(a) * R * r1, y + Math.sin(a) * R * r1); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ compose
async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  background();
  kid(ctx, 640, 640, 118, [HX, HY]);
  dadLegs(ctx);
  dadBody(ctx);
  head(ctx, HX, HY, HR);
  neon(ctx, () => { ctx.beginPath(); ctx.arc(HX, HY, HR + 3, 0, TAU); }, P.heroNeon, 6, 30);
  dadFace(ctx);
  dadHat(ctx);
  dadArms(ctx);
  title(ctx, TEXT, 58, 22, 1080);
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 520, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,4,14,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
