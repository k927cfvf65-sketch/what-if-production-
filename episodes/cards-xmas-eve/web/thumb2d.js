// thumb2d.js - the Christmas Eve "every card declined" thumbnail as a flat 2D cartoon illustration, drawn by hand in canvas (no 3D, no AI).
// Same art style as the earlier thumbnails (black ball heads with rim light, thick ink lines, glow, chunky white and yellow title top left).
// Scene: the supermarket on Christmas Eve morning. The kid, in his red hoodie, holds up his bank card and stares in shock at a
// giant card machine glowing red: DECLINED. Behind him the queue waits with full trolleys.
// Open thumb2d.html (served) and wait for window.DONE; engine/render/thumb2d.cjs saves the PNG.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#0a0612';
const TEXT = window.T2D_TEXT || [{ t: 'EVERY CARD', fill: 'white', size: 230 }, { t: 'DECLINED.', fill: 'yellow', size: 250 }];
const P = {
  headGlow: '#ff5a3a', headIn: '#3a1c1c', rimGrad: ['#fff1e8', '#ff9a6a', '#ff3a2a', '#ffd0c0'], rim: '#ff9a7a',
  core: 'rgba(255,246,240,0.95)', heroNeon: '#ff4a3a',
};
const RED = ['#ff5a44', '#e8261c', '#a8100c'];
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

// ------------------------------------------------------------------ background: the supermarket on Christmas Eve, blurred
const FL = 700;                                                       // where the back of the aisle meets the floor
const VX = 820, VY = 560;                                             // vanishing point down the aisle
function shopper(c, x, y, R, coat, hat, look = 1) {
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 1.05, y + R * 2.6); c.quadraticCurveTo(x - R * 1.1, y + R * 1.05, x, y + R * 0.95); c.quadraticCurveTo(x + R * 1.1, y + R * 1.05, x + R * 1.05, y + R * 2.6); c.closePath();
  c.fillStyle = lin(c, x - R, 0, x + R, 0, [[0, coat[0]], [1, coat[1]]]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  head(c, x, y, R);
  for (const s of [-1, 1]) {                                          // fed-up eyes, half lidded, looking toward the till
    const ex = x + s * R * 0.32 + look * R * 0.08, ey = y - R * 0.02, er = R * 0.24;
    c.save(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(ex, ey, er, er * 1.1, 0, 0, TAU); c.fill(); c.clip();
    c.fillStyle = '#0c0816'; c.beginPath(); c.arc(ex + look * er * 0.4, ey + er * 0.2, er * 0.42, 0, TAU); c.fill();
    c.fillStyle = INK; c.fillRect(ex - er * 1.2, ey - er * 1.3, er * 2.4, er * 0.9); c.restore();
  }
  c.strokeStyle = '#ffffff'; c.lineWidth = R * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - R * 0.16, y + R * 0.5); c.lineTo(x + R * 0.2, y + R * 0.46); c.stroke();
  if (hat) {                                                          // bobble hat
    c.beginPath(); c.moveTo(x - R * 0.98, y - R * 0.32); c.bezierCurveTo(x - R * 0.9, y - R * 1.3, x + R * 0.9, y - R * 1.3, x + R * 0.98, y - R * 0.32); c.closePath();
    c.fillStyle = hat; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.rect(x - R * 1.02, y - R * 0.46, R * 2.04, R * 0.3); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, y - R * 1.12, R * 0.26, 0, TAU); c.fillStyle = '#fffdf7'; c.fill(); c.stroke();
  }
  c.restore();
}
function trolley(c, x, y, s) {                                        // a wire trolley full of Christmas dinner, seen from the side
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  // the food, piled above the basket
  const roast = () => lin(c, 0, -130, 0, 30, [[0, '#ffcf7a'], [0.45, '#e0882c'], [1, '#9a4a14']]);
  for (const [x0, y0, x1, y1] of [[-170, -40, -230, -130], [40, -40, 90, -130]]) {          // the drumsticks, bones up
    capsule(c, x0, y0, x1, y1, 62); c.fillStyle = roast(); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    const bx = x1 + (x1 - x0) * 0.18, by = y1 + (y1 - y0) * 0.18;
    capsule(c, x1, y1, bx, by, 18); c.fillStyle = '#fffdf7'; c.fill(); c.lineWidth = 5; c.stroke();
    for (const s2 of [-1, 1]) { c.beginPath(); c.arc(bx + s2 * 12, by - 6, 14, 0, TAU); c.fill(); c.stroke(); }
  }
  c.beginPath(); c.ellipse(-65, -30, 140, 84, 0, Math.PI, 0); c.lineTo(75, 0); c.quadraticCurveTo(-65, 30, -205, 0); c.closePath();   // the bird
  c.fillStyle = roast(); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,240,200,0.75)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-150, -70); c.quadraticCurveTo(-90, -108, -20, -94); c.stroke();
  c.strokeStyle = 'rgba(120,50,10,0.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-65, -110); c.quadraticCurveTo(-55, -60, -70, -10); c.stroke();
  c.beginPath(); c.arc(130, -50, 72, Math.PI, 0); c.lineTo(202, -10); c.lineTo(58, -10); c.closePath(); c.fillStyle = '#5a2e18'; c.fill(); c.stroke();                  // the pudding
  c.beginPath(); c.moveTo(66, -70); c.quadraticCurveTo(90, -50, 110, -72); c.quadraticCurveTo(130, -48, 150, -72); c.quadraticCurveTo(172, -50, 194, -72); c.quadraticCurveTo(170, -132, 130, -124); c.quadraticCurveTo(84, -126, 66, -70); c.closePath(); c.fillStyle = '#fffdf7'; c.fill(); c.lineWidth = 6; c.stroke();
  for (const [hx, hy, a] of [[118, -128, -0.5], [142, -128, 0.5]]) { c.beginPath(); c.ellipse(hx, hy, 20, 9, a, 0, TAU); c.fillStyle = '#1f8a3e'; c.fill(); c.lineWidth = 4; c.stroke(); }
  c.beginPath(); c.arc(130, -136, 9, 0, TAU); c.fillStyle = '#e8261c'; c.fill(); c.stroke();
  for (const [cx, cy, a, col] of [[-210, -60, -0.7, '#e8261c'], [-180, -90, -0.4, '#ffc72a'], [250, -60, 0.6, '#1f9a4a']]) {     // crackers
    c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = col; c.lineWidth = 5; c.strokeStyle = INK;
    c.beginPath(); c.rect(-40, -16, 80, 32); c.fill(); c.stroke();
    for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(s2 * 40, -10); c.lineTo(s2 * 64, -22); c.lineTo(s2 * 64, 22); c.lineTo(s2 * 40, 10); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-12, -16, 8, 32); c.restore();
  }
  // the basket
  const bk = () => { c.beginPath(); c.moveTo(-300, -20); c.lineTo(300, -20); c.lineTo(260, 170); c.lineTo(-240, 170); c.closePath(); };
  bk(); c.fillStyle = 'rgba(200,215,235,0.18)'; c.fill();
  c.save(); bk(); c.clip(); c.strokeStyle = 'rgba(210,222,240,0.9)'; c.lineWidth = 5;
  for (let i = -320; i < 320; i += 40) { c.beginPath(); c.moveTo(i, -30); c.lineTo(i - 20, 180); c.stroke(); }
  for (let j = 0; j < 190; j += 38) { c.beginPath(); c.moveTo(-320, -20 + j); c.lineTo(320, -20 + j); c.stroke(); } c.restore();
  bk(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = '#c9d2de'; c.lineWidth = 9; bk(); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK;
  c.beginPath(); c.moveTo(300, -20); c.lineTo(350, -90); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#e8261c'; c.stroke();   // the handle
  c.beginPath(); c.moveTo(-230, 170); c.lineTo(-210, 240); c.lineTo(240, 240); c.lineTo(250, 170); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  for (const wx of [-190, 200]) { c.beginPath(); c.arc(wx, 262, 24, 0, TAU); c.fillStyle = '#2a2d33'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
  c.restore();
}
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(11);
  c.fillStyle = lin(c, 0, 0, 0, FL, [[0, '#0e1c3e'], [0.5, '#1c3a6e'], [1, '#2e5a8e']]); c.fillRect(0, 0, W, FL + 20);
  for (let k = 0; k < 5; k++) {                                        // ceiling light strips, receding
    const y = 30 + k * k * 9 + k * 30, w = 900 - k * 150;
    glow(c, VX, y + 8, w * 0.7, 'rgba(220,240,255,0.5)', 0.8); c.fillStyle = '#f4fbff'; c.fillRect(VX - w / 2, y, w, 16 - k * 2);
  }
  // the aisles: shelf blocks on both sides, full of brightly coloured goods
  const cols = ['#ff5a5a', '#ffd84a', '#5ac8ff', '#7ad87a', '#ff9ae0', '#b08aff', '#ffa040'];
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -40 : W + 40, x1 = VX + s * 120;
    c.beginPath(); c.moveTo(x0, 60); c.lineTo(x1, VY - 230); c.lineTo(x1, VY + 40); c.lineTo(x0, FL + 300); c.closePath();
    c.fillStyle = lin(c, x0, 0, x1, 0, [[0, '#e8ecf4'], [1, '#9aa8c0']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    for (let j = 0; j < 6; j++) {                                      // shelves with goods
      const f0 = j / 6, f1 = (j + 0.8) / 6;
      for (let i = 0; i < 18; i++) {
        const u0 = i / 18, u1 = (i + 0.8) / 18, X = (u) => x0 + (x1 - x0) * u, Y = (u, f) => (60 + ((VY - 230) - 60) * u) + ((FL + 300 + (VY + 40 - FL - 300) * u) - (60 + ((VY - 230) - 60) * u)) * f;
        c.beginPath(); c.moveTo(X(u0), Y(u0, f0 + 0.03)); c.lineTo(X(u1), Y(u1, f0 + 0.03)); c.lineTo(X(u1), Y(u1, f1)); c.lineTo(X(u0), Y(u0, f1)); c.closePath();
        c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fill();
      }
    }
  }
  c.fillStyle = lin(c, 0, FL - 140, 0, H, [[0, '#9aaac0'], [0.4, '#c8d4e2'], [1, '#e8eef6']]);   // the floor between the aisles
  c.beginPath(); c.moveTo(VX - 120, VY + 40); c.lineTo(VX + 120, VY + 40); c.lineTo(W + 400, H); c.lineTo(-400, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(70,90,120,0.35)'; c.lineWidth = 3;
  for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(VX + i * 15, VY + 40); c.lineTo(VX + i * 260, H); c.stroke(); }
  for (let j = 1; j < 9; j++) { const y = VY + 40 + (H - VY - 40) * (j / 9) ** 1.8; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // fairy lights strung across the top of the aisle
  const fl = ['#ffd84a', '#ff5a5a', '#7ad8ff', '#ff9ae0', '#9cff8a'];
  for (let k = 0; k < 2; k++) {
    const y0 = 150 + k * 120, sag = 60 - k * 20;
    c.strokeStyle = 'rgba(20,30,40,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0); c.stroke();
    for (let i = 0; i <= 24; i++) { const t = i / 24, x = t * W, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0 + 10; const col = fl[(i + k) % 5]; glow(c, x, y, 34, col, 0.9); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); }
  }
  // the queue, waiting with their trolleys
  shopper(c, 130, 640, 78, ['#2a8a5a', '#17603c'], '#2a8a4a', 1);
  shopper(c, 330, 600, 70, ['#d84a8a', '#a02a60'], '#7a4ad8', 1);
  shopper(c, 520, 580, 62, ['#3a6ad8', '#2440a0'], '#e8261c', 1);
  shopper(c, 690, 566, 54, ['#e8a02a', '#b07010'], null, 1);
  ctx.save(); ctx.filter = 'blur(5px) saturate(1.15)'; ctx.drawImage(L, 0, 0); ctx.restore();
}

// ------------------------------------------------------------------ the card machine: big, on its stand, screen glowing red
const MX = 1640, MY = 560;
function machine(c) {
  c.save(); c.translate(MX, MY); c.rotate(0.1); c.lineJoin = 'round';
  glow(c, 0, -150, 700, 'rgba(255,40,24,0.75)', 1);
  // the stand
  c.beginPath(); c.moveTo(-34, 250); c.lineTo(34, 250); c.lineTo(46, 470); c.lineTo(-46, 470); c.closePath(); c.fillStyle = '#2a2d33'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.ellipse(0, 480, 150, 34, 0, 0, TAU); c.fillStyle = '#3a3e46'; c.fill(); c.stroke();
  // the body
  const body = () => { c.beginPath(); c.roundRect(-170, -330, 340, 620, 56); };
  body(); c.fillStyle = lin(c, -170, 0, 170, 0, [[0, '#4a4f58'], [0.5, '#2e323a'], [1, '#1c1f25']]); c.fill(); c.lineWidth = 11; c.strokeStyle = INK; c.stroke();
  c.save(); body(); c.clip(); c.strokeStyle = 'rgba(255,140,120,0.55)'; c.lineWidth = 16; c.filter = 'blur(6px)'; c.beginPath(); c.moveTo(-160, -300); c.lineTo(-160, 280); c.stroke(); c.filter = 'none'; c.restore();
  // the screen
  c.save(); c.shadowColor = '#ff2a1a'; c.shadowBlur = 60;
  c.beginPath(); c.roundRect(-130, -290, 260, 250, 18); c.fillStyle = lin(c, 0, -290, 0, -40, [[0, '#ff5a44'], [1, '#c8120c']]); c.fill(); c.restore();
  c.beginPath(); c.roundRect(-130, -290, 260, 250, 18); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.arc(0, -205, 54, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#e8261c'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, -227); c.lineTo(22, -183); c.moveTo(22, -227); c.lineTo(-22, -183); c.stroke();
  c.fillStyle = '#ffffff'; c.font = '900 46px RubikBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DECLINED', 0, -100);
  // the keypad
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(-108 + i * 76, -10 + j * 56, 64, 42, 10); c.fillStyle = lin(c, 0, -10 + j * 56, 0, 32 + j * 56, [[0, '#f0f2f6'], [1, '#b8bec8']]); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
  [['#e8261c', -76], ['#ffc72a', 0], ['#2aa84a', 76]].forEach(([col, x]) => { c.beginPath(); c.roundRect(x - 32, 224, 64, 40, 10); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); });
  c.restore();
}
// the red DECLINED pop, the same badge the video uses
function declinedBadge(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  c.font = '900 92px RubikBlack'; const tw = c.measureText('DECLINED').width, w = tw + 190, h = 150;
  c.fillStyle = 'rgba(10,6,18,0.85)'; c.beginPath(); c.roundRect(-w / 2 + 12, -h / 2 + 16, w, h, 40); c.fill();
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 40); c.fillStyle = lin(c, 0, -h / 2, 0, h / 2, [[0, '#ff4a3a'], [1, '#c8120c']]); c.fill(); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(-40, h / 2 - 4); c.lineTo(0, h / 2 + 46); c.lineTo(34, h / 2 - 4); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8120c'; c.fillRect(-36, h / 2 - 14, 66, 14);
  const cx = -w / 2 + 92; c.beginPath(); c.arc(cx, 0, 46, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 6; c.stroke();
  c.strokeStyle = '#e8261c'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 18, -18); c.lineTo(cx + 18, 18); c.moveTo(cx + 18, -18); c.lineTo(cx - 18, 18); c.stroke();
  c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = INK; c.strokeText('DECLINED', cx + 70, 6); c.fillText('DECLINED', cx + 70, 6);
  c.restore();
}

// ------------------------------------------------------------------ the kid: red hoodie, card held up, hand on cheek, staring at the machine
function card(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.roundRect(-110, -70, 220, 140, 16); c.fillStyle = lin(c, -110, -70, 110, 70, [[0, '#5aa0ff'], [1, '#1f4ac8']]); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.roundRect(-78, -30, 52, 40, 8); c.fillStyle = lin(c, 0, -30, 0, 10, [[0, '#fff08a'], [1, '#d09a20']]); c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 4; i++) c.fillRect(-78 + i * 44, 30, 34, 10);
  c.restore();
}
function kid(c, x, y, R, look) {
  const fy = y + R * 3.5, tx = look[0] - x, ty = look[1] - y, tl = Math.hypot(tx, ty), lx = tx / tl, ly = ty / tl;
  const HD = ['#ff5a44', '#d8261c', '#9a140e'];
  shadow(c, x, fy + R * 0.14, R * 1.5, R * 0.22);
  for (const s of [-1, 1]) {                                          // jeans and white trainers
    capsule(c, x + s * R * 0.38, y + R * 2.2, x + s * R * 0.44, fy - R * 0.22, R * 0.52); c.fillStyle = lin(c, x - R, 0, x + R, 0, [[0, '#3a5aa8'], [1, '#22397a']]); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(x + s * R * 0.54, fy - R * 0.08, R * 0.48, R * 0.22, 0, 0, TAU); c.fillStyle = lin(c, 0, fy - R * 0.3, 0, fy + R * 0.1, [[0, '#ffffff'], [1, '#d8dce6']]); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  }
  c.save(); c.lineJoin = 'round';
  const top = () => { c.beginPath(); c.moveTo(x - R * 1.0, y + R * 1.25); c.quadraticCurveTo(x, y + R * 0.8, x + R * 1.0, y + R * 1.25); c.lineTo(x + R * 1.12, y + R * 2.45); c.quadraticCurveTo(x, y + R * 2.6, x - R * 1.12, y + R * 2.45); c.closePath(); };
  top(); c.fillStyle = lin(c, x - R, y + R, x + R, y + R * 2.5, [[0, HD[0]], [0.6, HD[1]], [1, HD[2]]]); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(x - R * 0.62, y + R * 1.85); c.lineTo(x + R * 0.62, y + R * 1.85); c.lineTo(x + R * 0.5, y + R * 2.3); c.lineTo(x - R * 0.5, y + R * 2.3); c.closePath(); c.fillStyle = HD[2]; c.fill(); c.lineWidth = 5; c.stroke();   // the pocket
  c.beginPath(); c.ellipse(x, y + R * 0.95, R * 0.86, R * 0.3, 0, 0, TAU); c.fillStyle = HD[1]; c.fill(); c.lineWidth = 7; c.stroke();                   // the hood, round the neck
  c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * R * 0.2, y + R * 1.12); c.lineTo(x + s * R * 0.24, y + R * 1.6); c.stroke(); }
  c.restore();
  // left arm up, hand on his cheek; right arm out, the card held up to the machine
  sleeve(c, [[x - R * 0.92, y + R * 1.35], [x - R * 1.32, y + R * 0.9], [x - R * 1.05, y + R * 0.42]], R * 0.44, HD);
  sleeve(c, [[x + R * 0.92, y + R * 1.35], [x + R * 1.55, y + R * 1.05], [x + R * 2.15, y + R * 0.55]], R * 0.44, HD);
  head(c, x, y, R);
  neon(c, () => { c.beginPath(); c.arc(x, y, R + 3, 0, TAU); }, P.heroNeon, 5, 26);
  for (const s of [-1, 1]) {
    const ex = x + s * R * 0.34 + lx * R * 0.06, ey = y - R * 0.06, er = R * 0.34;
    c.save(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1010'; c.lineWidth = R * 0.03;
    c.beginPath(); c.ellipse(ex, ey, er, er * 1.12, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0c0816'; c.beginPath(); c.ellipse(ex + lx * er * 0.5, ey + ly * er * 0.5, er * 0.17, er * 0.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex + lx * er * 0.5 - er * 0.06, ey + ly * er * 0.5 - er * 0.07, er * 0.06, 0, TAU); c.fill();
    c.restore();
  }
  taper(c, [x - R * 0.64, y - R * 0.5], [x - R * 0.4, y - R * 0.8], [x - R * 0.12, y - R * 0.7], R * 0.07, '#ffffff', 2);
  taper(c, [x + R * 0.12, y - R * 0.7], [x + R * 0.4, y - R * 0.8], [x + R * 0.64, y - R * 0.5], R * 0.07, '#ffffff', 2);
  const mx = x + R * 0.1, my = y + R * 0.54, mw = R * 0.4, mh = R * 0.46;
  const mouth = () => { c.beginPath(); c.ellipse(mx, my, mw * 0.5, mh * 0.52, 0, 0, TAU); };
  c.save(); mouth(); c.fillStyle = '#7a0c22'; c.fill(); c.clip();
  c.fillStyle = '#ff6d86'; c.beginPath(); c.ellipse(mx, my + mh * 0.5, mw * 0.4, mh * 0.34, 0, 0, TAU); c.fill(); c.restore();
  mouth(); c.lineWidth = R * 0.04; c.strokeStyle = '#2a0612'; c.stroke();
  for (const [dx, dy, s] of [[-0.78, -0.3, 0.14], [0.84, 0.02, 0.1]]) {        // sweat drops
    const px = x + dx * R, py = y + dy * R, k = s * R;
    c.save(); c.beginPath(); c.moveTo(px, py - k); c.bezierCurveTo(px + k * 0.62, py - k * 0.1, px + k * 0.62, py + k * 0.62, px, py + k * 0.62); c.bezierCurveTo(px - k * 0.62, py + k * 0.62, px - k * 0.62, py - k * 0.1, px, py - k); c.closePath();
    c.fillStyle = lin(c, px, py - k, px, py + k, [[0, '#d8f4ff'], [1, '#5cbcff']]); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d1b3c'; c.stroke(); c.restore();
  }
  openHand(c, x - R * 0.98, y + R * 0.28, R * 0.3, -0.35, 0.6);                         // on his cheek
  // the card, held up between finger and thumb
  card(c, x + R * 2.35, y + R * 0.18, R * 0.0072, -0.35);
  c.save(); c.translate(x + R * 2.2, y + R * 0.5); c.rotate(-0.6);
  blackPart(c, () => { c.beginPath(); c.ellipse(0, 0, R * 0.3, R * 0.28, 0, 0, TAU); }, 5);
  blackPart(c, () => capsule(c, R * 0.1, -R * 0.18, R * 0.12, -R * 0.42, R * 0.16), 4);
  c.restore();
  // shock lines
  c.save(); c.strokeStyle = '#fff4d8'; c.lineWidth = 9; c.lineCap = 'round';
  for (const [a, r0, r1] of [[-1.95, 1.18, 1.44], [-1.57, 1.2, 1.48], [-1.2, 1.18, 1.44]]) { c.beginPath(); c.moveTo(x + Math.cos(a) * R * r0, y + Math.sin(a) * R * r0); c.lineTo(x + Math.cos(a) * R * r1, y + Math.sin(a) * R * r1); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ compose
async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  background();
  glow(ctx, MX, MY - 100, 900, 'rgba(255,40,24,0.35)', 1);
  trolley(ctx, 380, 820, 1.0);
  machine(ctx);
  kid(ctx, 1060, 640, 132, [MX, MY - 200]);
  declinedBadge(ctx, 1600, 170, 0.95, -0.06);
  title(ctx, TEXT, 58, 22, 1040);
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 520, 960, 540, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,24,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
