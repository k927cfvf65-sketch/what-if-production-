// thumb2d.js - the Feel No Pain thumbnail as a flat 2D cartoon illustration, drawn by hand in canvas (no 3D, no AI).
// Look: warm orange evening park, a black ball-head teen grinning and giving a thumbs up while standing on an ankle
// bent the wrong way (red ring and crack burst), two friends gasping, chunky white and yellow title: FEELS NOTHING.
// Open thumb2d.html (served) and wait for window.DONE; engine/render/thumb2d.cjs saves the PNG.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const INK = '#120806', RIM = '#ffd08a';
const TEXT = window.T2D_TEXT || [{ t: 'FEELS', fill: 'white', size: 250 }, { t: 'NOTHING', fill: 'yellow', size: 205 }];

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function layer() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; }
function rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; }
function glow(c, x, y, r, col, a = 1, op = 'screen') { c.save(); c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = rad(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
function capsule(c, x0, y0, x1, y1, w) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  c.beginPath(); c.moveTo(x0 + nx, y0 + ny); c.lineTo(x1 + nx, y1 + ny); c.arc(x1, y1, w / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  c.lineTo(x0 - nx, y0 - ny); c.arc(x0, y0, w / 2, a - Math.PI / 2, a + Math.PI / 2, true); c.closePath();
}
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
const stroke = (c, w = 9, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };

// ------------------------------------------------------------------ background: a warm orange evening over the park, softly blurred
function background() {
  const L = layer(), c = L.getContext('2d'), r = mulberry(7);
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, '#ffc25a'], [0.45, '#ff8f2a'], [0.72, '#f26a12'], [1, '#c9480a']]); c.fillRect(0, 0, W, H);
  glow(c, 1430, 300, 700, 'rgba(255,240,170,0.9)', 1);                  // low sun behind the hero
  // distant trees and a fence line, darker orange
  c.fillStyle = 'rgba(170,60,10,0.55)';
  for (let i = 0; i < 26; i++) { const x = i * 80 + r() * 40, y = 640 + r() * 30, s = 60 + r() * 70; c.beginPath(); c.arc(x, y, s, 0, TAU); c.arc(x + s * 0.8, y + 10, s * 0.8, 0, TAU); c.fill(); }
  c.fillRect(0, 660, W, 60);
  c.strokeStyle = 'rgba(150,50,10,0.5)'; c.lineWidth = 4; for (let x = 0; x < W; x += 48) { c.beginPath(); c.moveTo(x, 640); c.lineTo(x, 720); c.stroke(); } c.beginPath(); c.moveTo(0, 650); c.lineTo(W, 650); c.stroke();
  // the pitch: warm ground with white lines in perspective
  c.fillStyle = lin(c, 0, 700, 0, H, [[0, '#e0782a'], [1, '#b84a12']]); c.fillRect(0, 700, W, H - 700);
  c.strokeStyle = 'rgba(255,240,220,0.55)'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(-200, 1080); c.lineTo(760, 712); c.stroke();
  c.beginPath(); c.ellipse(820, 860, 520, 90, 0, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(0, 790); c.lineTo(W, 760); c.stroke();
  ctx.save(); ctx.filter = 'blur(5px) saturate(1.1)'; ctx.drawImage(L, 0, 0); ctx.restore();
  glow(ctx, 1450, 520, 900, 'rgba(255,200,120,0.35)', 1);
}

// ------------------------------------------------------------------ black ball head with a warm rim light
function head(c, x, y, R, o = {}) {
  c.save();
  c.shadowColor = o.glow || 'rgba(255,170,60,0.9)'; c.shadowBlur = R * 0.22; c.fillStyle = INK; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  c.shadowBlur = 0;
  c.fillStyle = rad(c, x - R * 0.35, y - R * 0.45, R * 0.05, R * 1.05, [[0, '#3a2a24'], [0.5, '#140c0a'], [1, '#050302']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  const lw = Math.max(4, R * 0.03);
  c.lineWidth = lw; c.strokeStyle = lin(c, x + R, y - R, x - R, y + R, [[0, '#fff1c4'], [0.4, '#ffb347'], [0.75, '#c25a14'], [1, '#ffcf80']]);
  c.beginPath(); c.arc(x, y, R - lw / 2, 0, TAU); c.stroke();
  c.lineWidth = Math.max(3, R * 0.014); c.strokeStyle = INK; c.beginPath(); c.arc(x, y, R + 1.5, 0, TAU); c.stroke();
  // glossy highlight
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(x - R * 0.42, y - R * 0.55, R * 0.22, R * 0.12, -0.6, 0, TAU); c.fill();
  c.restore();
}
// big round cartoon eyes
function eye(c, x, y, rx, ry, px, py, iris = '#7a4a22') {
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = '#fffdf6'; c.fill(); c.save(); c.clip();
  c.fillStyle = 'rgba(200,170,140,0.35)'; c.beginPath(); c.ellipse(x, y - ry * 0.9, rx * 1.2, ry * 0.4, 0, 0, TAU); c.fill(); c.restore();
  const ix = x + px * rx * 0.35, iy = y + py * ry * 0.3;
  c.fillStyle = rad(c, ix, iy, 2, rx * 0.62, [[0, '#c48a4a'], [0.6, iris], [1, '#3a2010']]); c.beginPath(); c.arc(ix, iy, rx * 0.6, 0, TAU); c.fill();
  c.fillStyle = '#120806'; c.beginPath(); c.arc(ix, iy, rx * 0.3, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ix - rx * 0.2, iy - ry * 0.2, rx * 0.15, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + rx * 0.18, iy + ry * 0.16, rx * 0.06, 0, TAU); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ the hero: red hoodie, jeans, thumbs up, grinning on a bent ankle
const HX = 1400, HY = 236, HR = 210;
const HIP = [1400, 720];
const ANK = [1565, 905];                    // the bent ankle (viewer's right leg)
function leg(c, a, b, w = 92) { capsule(c, a[0], a[1], b[0], b[1], w); c.fillStyle = lin(c, a[0] - w, 0, a[0] + w, 0, [[0, '#2a4c86'], [0.5, '#3d64a8'], [1, '#22406f']]); c.fill(); stroke(c, 9); }
function sneaker(c, x, y, rot, s = 1, soleUp = false) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  // upper
  c.beginPath(); c.moveTo(-70, -10); c.quadraticCurveTo(-74, -66, -20, -70); c.lineTo(30, -58); c.quadraticCurveTo(110, -40, 126, 4); c.lineTo(126, 22); c.lineTo(-70, 22); c.closePath();
  c.fillStyle = '#fbf8f1'; c.fill(); stroke(c, 8);
  c.fillStyle = '#e8442a'; c.beginPath(); c.moveTo(-20, -40); c.quadraticCurveTo(30, -36, 60, -10); c.quadraticCurveTo(20, -14, -24, -16); c.closePath(); c.fill();
  // sole
  c.beginPath(); c.moveTo(-76, 18); c.lineTo(132, 18); c.quadraticCurveTo(140, 40, 120, 44); c.lineTo(-70, 44); c.quadraticCurveTo(-84, 34, -76, 18); c.closePath();
  c.fillStyle = soleUp ? '#ffd23f' : '#d9d2c4'; c.fill(); stroke(c, 8);
  if (soleUp) { c.strokeStyle = 'rgba(120,80,0,0.5)'; c.lineWidth = 4; for (let i = -50; i < 120; i += 26) { c.beginPath(); c.moveTo(i, 24); c.lineTo(i + 10, 40); c.stroke(); } }
  c.restore();
}
function hero(c) {
  c.save();
  // white outer halo so the figure pops off the orange
  // legs: left straight, right shin down to an ankle that buckles outward, the foot rolled onto its side
  leg(c, [HIP[0] - 70, HIP[1] + 20], [1300, 905], 100);
  sneaker(c, 1288, 935, 0.02, 1.2);
  leg(c, [HIP[0] + 70, HIP[1] + 20], ANK, 100);
  // the rolled foot: turned almost 90 degrees under, sole facing out
  // swelling round the ankle, then the foot bent sideways: toe up, sole facing out
  c.save(); c.fillStyle = rad(c, ANK[0], ANK[1], 10, 110, [[0, 'rgba(255,60,40,0.85)'], [1, 'rgba(255,60,40,0)']]); c.fillRect(ANK[0] - 120, ANK[1] - 120, 240, 240); c.restore();
  sneaker(c, ANK[0] + 92, ANK[1] - 2, -1.3, 1.3, true);
  c.beginPath(); c.arc(ANK[0] + 4, ANK[1] + 6, 30, 0, TAU); c.fillStyle = '#3d64a8'; c.fill(); stroke(c, 8);
  c.save(); c.translate(0, -44);
  // hoodie torso
  c.beginPath(); c.moveTo(1150, 800); c.bezierCurveTo(1140, 640, 1200, 520, 1400, 505); c.bezierCurveTo(1600, 520, 1660, 640, 1650, 800);
  c.quadraticCurveTo(1400, 840, 1150, 800); c.closePath();
  c.fillStyle = lin(c, 0, 500, 0, 820, [[0, '#ff6a4a'], [0.55, '#e8442a'], [1, '#b8301c']]); c.fill(); stroke(c, 9);
  c.save(); c.clip(); c.fillStyle = 'rgba(255,210,150,0.35)'; c.beginPath(); c.ellipse(1520, 560, 160, 50, -0.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(120,20,10,0.35)'; rr(c, 1270, 680, 260, 90, 24); c.fill(); c.restore();
  // pocket and drawstrings
  c.beginPath(); rr(c, 1272, 682, 256, 86, 24); stroke(c, 6, 'rgba(90,15,5,0.7)');
  for (const [sx, ex] of [[1355, 1345], [1445, 1458]]) { c.beginPath(); c.moveTo(sx, 520); c.quadraticCurveTo(sx - 4, 570, ex, 620); c.lineWidth = 16; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#fffdf6'; c.stroke(); }
  // relaxed arm (viewer's left), hand by the hip
  capsule(c, 1190, 560, 1120, 760, 96); c.fillStyle = '#e8442a'; c.fill(); stroke(c, 9);
  c.beginPath(); c.arc(1112, 790, 46, 0, TAU); c.fillStyle = INK; c.fill(); stroke(c, 4, RIM);
  // thumbs-up arm (viewer's right), raised beside the head
  capsule(c, 1610, 570, 1760, 430, 96); c.fillStyle = '#ff5a3a'; c.fill(); stroke(c, 9);
  c.save(); c.translate(1785, 380); c.rotate(-0.15);
  c.beginPath(); rr(c, -52, -30, 104, 96, 34); c.fillStyle = INK; c.fill(); stroke(c, 4, RIM);
  c.beginPath(); rr(c, -26, -112, 46, 100, 23); c.fillStyle = INK; c.fill(); stroke(c, 4, RIM);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-50, -2 + i * 24); c.lineTo(-20, -2 + i * 24); stroke(c, 3, 'rgba(255,208,138,0.6)'); }
  c.restore();
  c.restore();
  // hood behind the head
  c.beginPath(); c.ellipse(HX, HY + HR * 0.95, HR * 0.95, HR * 0.34, 0, 0, TAU); c.fillStyle = '#c9361f'; c.fill(); stroke(c, 9);
  c.restore();
  head(c, HX, HY, HR);
  // face: wide happy eyes, raised brows, a huge open grin
  eye(c, HX - HR * 0.36, HY - HR * 0.02, HR * 0.24, HR * 0.28, 0.25, 0.2);
  eye(c, HX + HR * 0.36, HY - HR * 0.05, HR * 0.24, HR * 0.28, 0.25, 0.2);
  taper(c, [HX - HR * 0.62, HY - HR * 0.4], [HX - HR * 0.38, HY - HR * 0.62], [HX - HR * 0.12, HY - HR * 0.44], HR * 0.06, '#ffffff', 2);
  taper(c, [HX + HR * 0.12, HY - HR * 0.48], [HX + HR * 0.38, HY - HR * 0.66], [HX + HR * 0.64, HY - HR * 0.44], HR * 0.06, '#ffffff', 2);
  c.save();
  c.beginPath(); c.moveTo(HX - HR * 0.52, HY + HR * 0.32); c.quadraticCurveTo(HX, HY + HR * 0.42, HX + HR * 0.56, HY + HR * 0.28);
  c.bezierCurveTo(HX + HR * 0.48, HY + HR * 0.86, HX - HR * 0.44, HY + HR * 0.9, HX - HR * 0.52, HY + HR * 0.32); c.closePath();
  c.fillStyle = '#5a1410'; c.fill(); c.save(); c.clip();
  c.fillStyle = '#fffdf6'; c.fillRect(HX - HR * 0.6, HY + HR * 0.26, HR * 1.2, HR * 0.17);
  c.fillStyle = '#ff6a6a'; c.beginPath(); c.ellipse(HX + HR * 0.02, HY + HR * 0.82, HR * 0.3, HR * 0.16, 0, 0, TAU); c.fill();
  c.restore(); stroke(c, 6);
  c.restore();
}
// the injury: red ring, crack burst and motion lines at the ankle
function injury(c) {
  const [x, y] = [ANK[0] + 60, ANK[1] + 10];
  c.save();
  const bx = x + 165, by = y - 160;
  c.fillStyle = '#ffe14a'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 50 : 96; c.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.85); } c.closePath(); c.fill(); stroke(c, 7);
  c.fillStyle = '#d6201a'; c.font = '900 72px RubikBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(bx, by); c.rotate(-0.12); c.fillText('!!', 0, 4); c.restore();
  c.shadowColor = 'rgba(255,40,20,0.8)'; c.shadowBlur = 20;
  c.strokeStyle = '#ff2a1a'; c.lineWidth = 15; c.setLineDash([36, 16]); c.beginPath(); c.ellipse(x, y, 160, 118, -0.15, 0, TAU); c.stroke(); c.setLineDash([]);
  c.restore();
}
// ------------------------------------------------------------------ two friends gasping (small, behind the title)
function kid(c, x, y, R, o) {
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - R * 1.45, H + 20); c.bezierCurveTo(x - R * 1.4, y + R * 1.3, x - R * 1.1, y + R * 0.95, x, y + R * 0.92);
  c.bezierCurveTo(x + R * 1.1, y + R * 0.95, x + R * 1.4, y + R * 1.3, x + R * 1.45, H + 20); c.closePath();
  c.fillStyle = lin(c, 0, y + R, 0, H, [[0, o.hoodie[0]], [1, o.hoodie[1]]]); c.fill(); stroke(c, 8);
  for (const s of [-1, 1]) { capsule(c, x + s * R * 1.05, y + R * 1.45, x + s * R * 0.78, y + R * 0.45, R * 0.36); c.fillStyle = o.hoodie[0]; c.fill(); stroke(c, 7); }
  c.restore();
  head(c, x, y, R);
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * R * 0.78, y + R * 0.4, R * 0.24, 0, TAU); c.fillStyle = INK; c.fill(); stroke(c, 4, RIM); }
  eye(c, x - R * 0.32, y - R * 0.12, R * 0.2, R * 0.27, 0.1, -0.1, '#4a3a2a'); eye(c, x + R * 0.32, y - R * 0.12, R * 0.2, R * 0.27, -0.1, -0.1, '#4a3a2a');
  taper(c, [x - R * 0.55, y - R * 0.5], [x - R * 0.32, y - R * 0.72], [x - R * 0.1, y - R * 0.56], R * 0.06, '#fff', 2);
  taper(c, [x + R * 0.1, y - R * 0.56], [x + R * 0.32, y - R * 0.72], [x + R * 0.55, y - R * 0.5], R * 0.06, '#fff', 2);
  c.beginPath(); c.ellipse(x, y + R * 0.38, R * 0.15, R * 0.2, 0, 0, TAU); c.fillStyle = '#5a1410'; c.fill(); stroke(c, 4, '#fff');
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// ------------------------------------------------------------------ the title: chunky, black outline, drop shadow, hand-set letters
function title(c, lines, x0, y0) {
  const r = mulberry(31); let y = y0;
  for (const L of lines) {
    const S = L.size, sx = 0.92; y += S * 0.74;
    c.save(); c.font = `900 ${S}px RubikBlack`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.miterLimit = 2;
    const chars = [...L.t], xs = chars.map((_, i) => c.measureText(L.t.slice(0, i)).width * sx - i * S * 0.012);
    const jit = chars.map(() => [(r() - 0.5) * 0.06, (r() - 0.5) * S * 0.04]);
    const each = (fn) => chars.forEach((ch, i) => { if (ch === ' ') return; c.save(); const w = c.measureText(ch).width * sx; c.translate(x0 + xs[i] + w / 2, y + jit[i][1]); c.rotate(jit[i][0] - 0.03); c.scale(sx, 1); fn(ch, -c.measureText(ch).width / 2); c.restore(); });
    each((ch, ox) => { c.translate(S * 0.035, S * 0.06); c.lineWidth = S * 0.25; c.strokeStyle = 'rgba(40,10,0,0.9)'; c.strokeText(ch, ox, 0); c.fillStyle = 'rgba(40,10,0,0.9)'; c.fillText(ch, ox, 0); });
    each((ch, ox) => { c.lineWidth = S * 0.2; c.strokeStyle = '#120806'; c.strokeText(ch, ox, 0); });
    each((ch, ox) => {
      c.fillStyle = L.fill === 'yellow' ? lin(c, 0, -S * 0.72, 0, 0, [[0, '#fff65c'], [0.55, '#ffe41a'], [1, '#ffc400']]) : lin(c, 0, -S * 0.72, 0, 0, [[0, '#ffffff'], [0.8, '#ffffff'], [1, '#f4ece2']]);
      c.fillText(ch, ox, 0);
    });
    c.restore();
    y += S * 0.12;
  }
}

// ------------------------------------------------------------------ compose
async function draw() {
  await document.fonts.load('900 100px RubikBlack');
  background();
  kid(ctx, 250, 900, 120, { hoodie: ['#4a86ff', '#2a52c8'] });
  kid(ctx, 610, 930, 108, { hoodie: ['#5fbf7a', '#2f8a4a'] });
  // a soft white outline round the hero (draw him to a layer, stroke the silhouette)
  const L = layer(), l = L.getContext('2d'); hero(l);
  const O = layer(), o = O.getContext('2d'); o.filter = 'blur(2px)';
  for (let a = 0; a < 16; a++) o.drawImage(L, Math.cos(a / 16 * TAU) * 12, Math.sin(a / 16 * TAU) * 12);
  o.filter = 'none'; o.globalCompositeOperation = 'source-in'; o.fillStyle = '#fff4dc'; o.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = 'rgba(80,20,0,0.55)'; ctx.shadowBlur = 40; ctx.drawImage(O, 0, 0); ctx.restore();
  ctx.drawImage(L, 0, 0);
  injury(ctx);
  title(ctx, TEXT, 60, 40);
  // finish: gentle bloom and a light warm vignette
  const B = layer(), b = B.getContext('2d'); b.filter = 'blur(16px)'; b.drawImage(cv, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.16; ctx.drawImage(B, 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(960, 540, 560, 960, 540, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,15,0,0.4)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  window.DONE = true;
}
draw().catch(e => { window.ERR = String(e && e.stack || e); console.error(e); });
