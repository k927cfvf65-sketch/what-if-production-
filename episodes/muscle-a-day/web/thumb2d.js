// thumb2d.js - the "pound of muscle every day" thumbnail as a flat 2D cartoon illustration, drawn by hand in canvas (no 3D, no AI).
// Same art style as the earlier thumbnails (black ball heads with rim light, thick ink lines, glow, chunky white and yellow title top left).
// Scene: Christmas Eve, a year on. The kid, now enormous, is wedged in his own front doorway in one of Nana's knitted jumpers,
// gripping the frame; the bricks crack around his shoulders and the snow falls outside.
// Open thumb2d.html (served) and wait for window.DONE; engine/render/thumb2d.cjs saves the PNG.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#0a0612';
const TEXT = window.T2D_TEXT || [{ t: '+1 LB OF MUSCLE', fill: 'white', size: 190 }, { t: 'EVERY DAY.', fill: 'yellow', size: 250 }];
const P = {
  headGlow: '#ffb347', headIn: '#3a2416', rimGrad: ['#fff4d8', '#ffc26a', '#ff8a2a', '#ffe2b0'], rim: '#ffbf80',
  core: 'rgba(255,250,235,0.95)', heroNeon: '#ffa23a',
};
const RED = ['#ff5a44', '#d8261c', '#9a140e'];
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

// ------------------------------------------------------------------ the front of the house at night, snowing
const OX0 = 1190, OX1 = 1530, OY0 = 170, OY1 = 1010, FR = 46;      // the door opening and the frame thickness
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(7);
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, '#3a1a22'], [0.5, '#5a2a26'], [1, '#6e3424']]); c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(20,6,8,0.45)'; c.lineWidth = 4;                 // brick courses
  for (let j = 0; j < 30; j++) { const y = j * 38; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    for (let i = 0; i < 24; i++) { const x = i * 92 + (j % 2) * 46; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 38); c.stroke(); } }
  for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(${r() < 0.5 ? '120,40,30' : '160,70,50'},${0.15 + r() * 0.2})`; const j = Math.floor(r() * 30), i = Math.floor(r() * 24); c.fillRect(i * 92 + (j % 2) * 46 + 3, j * 38 + 3, 86, 32); }
  // a warm window on the left with curtains, snow on the sill
  const wx = 110, wy = 560, ww = 420, wh = 330;
  c.fillStyle = lin(c, 0, wy, 0, wy + wh, [[0, '#ffd88a'], [1, '#ff9a4a']]); c.fillRect(wx, wy, ww, wh);
  glow(c, wx + ww / 2, wy + wh / 2, 420, 'rgba(255,190,110,0.55)');
  for (const [x0, s] of [[wx, 1], [wx + ww, -1]]) { c.beginPath(); c.moveTo(x0, wy); c.quadraticCurveTo(x0 + s * 120, wy + wh * 0.5, x0 + s * 60, wy + wh); c.lineTo(x0, wy + wh); c.closePath(); c.fillStyle = '#2a6a4a'; c.fill(); }
  c.strokeStyle = '#f4efe6'; c.lineWidth = 16; c.strokeRect(wx, wy, ww, wh); c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke();
  c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(wx - 8, wy - 8, ww + 16, wh + 16);
  c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(wx - 30, wy + wh + 8); c.quadraticCurveTo(wx + ww / 2, wy + wh - 26, wx + ww + 30, wy + wh + 8); c.lineTo(wx + ww + 30, wy + wh + 30); c.lineTo(wx - 30, wy + wh + 30); c.closePath(); c.fill();
  // the hallway behind the door: warm light
  c.fillStyle = lin(c, 0, OY0, 0, OY1, [[0, '#ffcf7a'], [0.6, '#e08a3a'], [1, '#8a4a22']]); c.fillRect(OX0, OY0, OX1 - OX0, OY1 - OY0);
  glow(c, (OX0 + OX1) / 2, 420, 700, 'rgba(255,190,100,0.6)');
  // the door frame (white wood) and a garland of lights over it
  c.fillStyle = lin(c, OX0 - FR, 0, OX1 + FR, 0, [[0, '#f6f1e8'], [1, '#d8d0c2']]);
  c.fillRect(OX0 - FR, OY0 - FR, FR, OY1 - OY0 + FR); c.fillRect(OX1, OY0 - FR, FR, OY1 - OY0 + FR); c.fillRect(OX0 - FR, OY0 - FR, OX1 - OX0 + 2 * FR, FR);
  c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(OX0 - FR, OY0 - FR, OX1 - OX0 + 2 * FR, OY1 - OY0 + FR); c.strokeRect(OX0, OY0, OX1 - OX0, OY1 - OY0);
  const fl = ['#ffd84a', '#ff5a5a', '#7ad8ff', '#ff9ae0', '#9cff8a'];
  for (let i = 0; i <= 14; i++) { const x = OX0 - FR - 40 + i * (OX1 - OX0 + 2 * FR + 80) / 14, y = OY0 - FR - 24 + Math.sin(i * 0.9) * 8; glow(c, x, y, 36, fl[i % 5], 0.9); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); }
  // a lantern on the wall
  glow(c, 1760, 420, 260, 'rgba(255,200,120,0.7)'); c.fillStyle = '#1a1410'; c.fillRect(1730, 360, 60, 100); c.fillStyle = '#ffe9a0'; c.fillRect(1742, 374, 36, 72); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(1730, 360, 60, 100);
  // snow on the ground and the step
  c.fillStyle = lin(c, 0, 960, 0, H, [[0, '#ffffff'], [1, '#cfe0f4']]); c.beginPath(); c.moveTo(0, H);
  for (let i = 0; i <= 12; i++) c.quadraticCurveTo(i * 160 - 80, 950 + (i % 2) * 24, i * 160, 975); c.lineTo(W, H); c.closePath(); c.fill();
  ctx.save(); ctx.filter = 'blur(2px)'; ctx.drawImage(L, 0, 0); ctx.restore();
}
function snowfall(c, n, seed, big) {
  const r = mulberry(seed);
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, s = (big ? 5 : 2) + r() * (big ? 6 : 3); c.fillStyle = `rgba(255,255,255,${0.55 + r() * 0.45})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
}

// ------------------------------------------------------------------ the kid, enormous, stuck in the doorway
function knit(c, x0, y0, x1, y1) {                                     // knitted texture: little V stitches
  c.save(); c.strokeStyle = 'rgba(110,10,6,0.45)'; c.lineWidth = 3;
  for (let y = y0; y < y1; y += 22) for (let x = x0 + ((y / 22) % 2) * 9; x < x1; x += 18) { c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x, y + 3); c.lineTo(x + 5, y - 5); c.stroke(); }
  c.restore();
}
function snowflake(c, x, y, s) {
  c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.16; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); c.stroke(); }
  c.restore();
}
function crack(c, x, y, ang, len, seed) {
  const r = mulberry(seed);
  c.save(); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y); let px = x, py = y;
  for (let i = 0; i < 5; i++) { const a = ang + (r() - 0.5) * 0.9; px += Math.cos(a) * len / 5; py += Math.sin(a) * len / 5; c.lineTo(px, py); if (i === 2) { c.moveTo(px, py); c.lineTo(px + Math.cos(ang + 0.8) * len * 0.3, py + Math.sin(ang + 0.8) * len * 0.3); c.moveTo(px, py); } }
  c.stroke(); c.restore();
}
const HX = 1360, HY = 318, HR = 118;
function arm(c, s, J) {                                                // one arm in a double-biceps flex, knitted sleeve, black fist
  const sx = s < 0 ? OX0 - 6 : OX1 + 6, sy = 500, ex = sx + s * 230, ey = 530, fx = sx + s * 250, fy = 360;
  const sl = (x0, y0, x1, y1, w) => { capsule(c, x0, y0, x1, y1, w); c.fillStyle = lin(c, 0, y0 - w / 2, 0, y0 + w / 2, [[0, J[0]], [0.6, J[1]], [1, J[2]]]); c.fill(); c.save(); capsule(c, x0, y0, x1, y1, w); c.clip(); knit(c, Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w); c.restore(); capsule(c, x0, y0, x1, y1, w); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); };
  sl(ex, ey, fx, fy + 40, 118);                                         // forearm
  c.beginPath(); c.roundRect(fx - 66, fy + 8, 132, 44, 14); c.fillStyle = J[2]; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();   // ribbed cuff
  c.strokeStyle = 'rgba(255,190,170,0.5)'; c.lineWidth = 3; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(fx - 66 + i * 16.5, fy + 12); c.lineTo(fx - 66 + i * 16.5, fy + 48); c.stroke(); }
  sl(sx, sy, ex, ey, 150);                                              // upper arm
  c.save(); c.beginPath(); c.ellipse(sx + s * 120, sy - 56, 98, 74, s * -0.08, 0, TAU);           // the biceps, bulging up
  c.fillStyle = lin(c, 0, sy - 130, 0, sy + 10, [[0, J[0]], [1, J[1]]]); c.fill(); c.save(); c.clip(); knit(c, sx + s * 120 - 100, sy - 132, sx + s * 120 + 100, sy + 20); c.restore();
  c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.restore();
  c.strokeStyle = 'rgba(255,225,200,0.7)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.arc(sx + s * 120, sy - 56, 66, s < 0 ? -2.6 : -1.4, s < 0 ? -1.7 : -0.5); c.stroke();
  c.save(); c.translate(fx, fy - 30); c.scale(-s, 1);                      // the fist, knuckles out
  blackPart(c, () => { c.beginPath(); c.ellipse(0, 0, 70, 74, 0, 0, TAU); }, 6);
  for (let i = 0; i < 4; i++) blackPart(c, () => capsule(c, 30, -48 + i * 30, 62, -44 + i * 30, 30), 4);
  blackPart(c, () => capsule(c, -10, 34, 44, 30, 30), 4);
  c.restore();
  // the shoulder, round and huge, over the door frame
  c.beginPath(); c.arc(sx, sy + 4, 80, 0, TAU); c.fillStyle = rad(c, sx - s * 20, sy - 40, 10, 100, [[0, J[0]], [1, J[1]]]); c.fill(); c.save(); c.clip(); knit(c, sx - 100, sy - 110, sx + 100, sy + 100); c.restore(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
}
function bigKid(c) {
  const J = ['#ff5a44', '#d8261c', '#9a140e'];
  // cracks in the brickwork around the frame, and bricks flying, behind the arms
  for (const s of [-1, 1]) {
    const fx = s < 0 ? OX0 - FR : OX1 + FR;
    for (let k = 0; k < 4; k++) crack(c, fx, 380 + k * 70, (s < 0 ? Math.PI : 0) + (k - 1.5) * 0.45, 170 + k * 25, 11 + k + (s > 0 ? 7 : 0));
    for (let k = 0; k < 6; k++) { const r = mulberry(40 + k + (s > 0 ? 9 : 0)); c.save(); c.translate(fx + s * (80 + r() * 260), 600 + r() * 260); c.rotate(r() * 3); c.fillStyle = '#8a4a34'; c.fillRect(-16, -10, 32, 20); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-16, -10, 32, 20); c.restore(); }
  }
  // the body inside the doorway, wider than the opening, so it is clipped to the frame: jammed
  c.save(); c.beginPath(); c.rect(OX0, OY0, OX1 - OX0, OY1 - OY0); c.clip();
  c.fillStyle = lin(c, OX0, 0, OX1, 0, [[0, J[2]], [0.3, J[0]], [0.7, J[1]], [1, J[2]]]); c.fillRect(OX0, 430, OX1 - OX0, 600);
  knit(c, OX0, 420, OX1, 1010);
  const dk = 'rgba(70,4,2,0.8)';
  c.strokeStyle = dk; c.lineWidth = 8; c.lineCap = 'round';                                 // pecs and abs pushing through the knit
  c.beginPath(); c.moveTo(OX0 + 30, 540); c.quadraticCurveTo(OX0 + 90, 640, HX - 24, 616); c.moveTo(HX + 24, 616); c.quadraticCurveTo(OX1 - 90, 640, OX1 - 30, 540); c.stroke();
  c.strokeStyle = 'rgba(70,4,2,0.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(HX, 650); c.lineTo(HX, 900); c.stroke();
  for (let j = 0; j < 3; j++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(HX + s * 18, 740 + j * 70); c.quadraticCurveTo(HX + s * 60, 752 + j * 70, HX + s * 100, 736 + j * 70); c.stroke(); }
  c.fillStyle = '#fffaf0'; c.fillRect(OX0, 920, OX1 - OX0, 70); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(OX0 - 10, 920, OX1 - OX0 + 20, 70);     // the snowflake band, low
  for (let i = 0; i < 5; i++) snowflake(c, OX0 + 40 + i * 66, 955, 20);
  c.restore();
  // the split seam on the chest
  c.save(); c.fillStyle = '#2a0806'; c.beginPath(); c.moveTo(HX + 60, 470); c.lineTo(HX + 92, 490); c.lineTo(HX + 76, 510); c.lineTo(HX + 104, 530); c.lineTo(HX + 70, 528); c.lineTo(HX + 50, 490); c.closePath(); c.fill(); c.restore();
  for (const s of [-1, 1]) arm(c, s, J);
  // the collar ribbing and the head
  c.beginPath(); c.ellipse(HX, HY + HR * 1.0, HR * 0.8, HR * 0.27, 0, 0, TAU); c.fillStyle = J[2]; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  head(c, HX, HY, HR);
  neon(c, () => { c.beginPath(); c.arc(HX, HY, HR + 3, 0, TAU); }, P.heroNeon, 5, 26);
  for (const s of [-1, 1]) {                                                               // eyes wide
    const ex = HX + s * HR * 0.34, ey = HY - HR * 0.08, er = HR * 0.33;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1010'; c.lineWidth = HR * 0.03;
    c.beginPath(); c.ellipse(ex, ey, er, er * 1.12, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex - er * 0.08, ey + er * 0.12, er * 0.17, er * 0.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - er * 0.14, ey + er * 0.04, er * 0.06, 0, TAU); c.fill(); c.restore();
  }
  taper(c, [HX - HR * 0.64, HY - HR * 0.52], [HX - HR * 0.4, HY - HR * 0.86], [HX - HR * 0.12, HY - HR * 0.74], HR * 0.07, '#ffffff', 2);
  taper(c, [HX + HR * 0.12, HY - HR * 0.6], [HX + HR * 0.4, HY - HR * 0.66], [HX + HR * 0.64, HY - HR * 0.5], HR * 0.07, '#ffffff', 2);
  const mx = HX, my = HY + HR * 0.52, mw = HR * 0.62, mh = HR * 0.26;                       // teeth gritted
  c.save(); c.beginPath(); c.roundRect(mx - mw / 2, my - mh / 2, mw, mh, mh * 0.35); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = HR * 0.035; c.strokeStyle = '#2a0612'; c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(mx - mw / 2, my); c.lineTo(mx + mw / 2, my); for (let i = 1; i < 5; i++) { c.moveTo(mx - mw / 2 + i * mw / 5, my - mh / 2); c.lineTo(mx - mw / 2 + i * mw / 5, my + mh / 2); } c.stroke(); c.restore();
  for (const [dx, dy, s] of [[-0.86, -0.36, 0.15], [0.9, -0.1, 0.11], [0.78, 0.36, 0.09]]) {
    const px = HX + dx * HR, py = HY + dy * HR, k = s * HR;
    c.save(); c.beginPath(); c.moveTo(px, py - k); c.bezierCurveTo(px + k * 0.62, py - k * 0.1, px + k * 0.62, py + k * 0.62, px, py + k * 0.62); c.bezierCurveTo(px - k * 0.62, py + k * 0.62, px - k * 0.62, py - k * 0.1, px, py - k); c.closePath();
    c.fillStyle = lin(c, px, py - k, px, py + k, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke(); c.restore();
  }
}
// a yellow day sticker
function daySticker(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round';
  c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 118 : 140; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
  c.fillStyle = 'rgba(10,6,18,0.7)'; c.save(); c.translate(8, 12); c.fill(); c.restore();
  c.fillStyle = lin(c, 0, -140, 0, 140, [[0, '#fff65c'], [1, '#ffc400']]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 44px RubikBlack'; c.fillText('DAY', 0, -40); c.font = '900 78px RubikBlack'; c.fillText('365', 0, 24);
  c.restore();
}

// ------------------------------------------------------------------ compose
async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  background();
  snowfall(ctx, 140, 3, false);
  bigKid(ctx);
  daySticker(ctx, 1770, 880, 0.12);
  snowfall(ctx, 70, 9, true);
  title(ctx, TEXT, 58, 22, 960);
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 520, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(24,6,10,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
