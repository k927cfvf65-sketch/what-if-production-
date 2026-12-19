// 2D extras drawn over the 3D frame (scrapbook layer): music notes, tears, sketch cards, tallies, smoke, flashes.
// a plain banknote (no real design): pale green paper, a darker roundel and the value
export function banknote2d(ctx, x, y, s = 1, rot = 0, val = '10') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#b9d0a8'; ctx.strokeStyle = '#4e7a4e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-70, -32, 140, 64, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4e7a4e'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e6efd8'; ctx.font = '900 16px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(val, 0, 1);
  ctx.restore();
}
export function note2d(ctx, x, y, s = 1, rot = 0, col = '#fffdf7') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ellipse(ctx, 0, 0, 16, 11, -0.4); ctx.fill(); ellipse(ctx, 46, -10, 16, 11, -0.4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(13, -4); ctx.lineTo(13, -62); ctx.lineTo(59, -72); ctx.lineTo(59, -14); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(13, -58); ctx.lineTo(59, -68); ctx.stroke();
  ctx.restore();
}
// notes drifting up and to the left from (x, y); a = alpha
export function notes(ctx, t, x, y, n = 4, seed = 1, a = 1, dir = -1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    const ph = ((t * 0.55 + i / n + hash(seed + i) * 0.3) % 1);
    const px = x + dir * ph * 260 + Math.sin(t * 3 + i * 2) * 18, py = y - ph * 240;
    ctx.globalAlpha = a * Math.min(1, ph * 5, (1 - ph) * 3);
    note2d(ctx, px, py, 0.6 + hash(seed + i * 7) * 0.4, Math.sin(t * 2 + i) * 0.3, i % 2 ? '#FFD84A' : '#fffdf7');
  }
  ctx.restore();
}
export function tears(ctx, t, x, y, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const [dx, ph0] of [[-24, 0], [26, 0.45]]) {
    const ph = (t * 0.9 + ph0) % 1, py = y + ph * 60;
    ctx.fillStyle = '#9fd6ff'; ctx.globalAlpha = a * (1 - ph);
    ctx.beginPath(); ctx.moveTo(x + dx, py - 16); ctx.quadraticCurveTo(x + dx + 10, py, x + dx, py + 8); ctx.quadraticCurveTo(x + dx - 10, py, x + dx, py - 16); ctx.fill();
  }
  ctx.restore();
}
export function smoke(ctx, t, x, y, a = 1) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.4 + i / 4) % 1;
    ctx.globalAlpha = a * 0.35 * Math.sin(ph * Math.PI);
    ctx.fillStyle = '#d8d2c8';
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 1.3 + i * 2) * 26 * ph, y - ph * 220, 22 + ph * 40, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// paper sketch card, drawn line by line as p goes 0..1. drawFn(c, w, h, k) draws with stroke progress k
export function sketch(ctx, x, y, w, h, rot, p, drawFn, label = '') {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.35));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#fbf8f1'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(80,120,190,0.25)'; ctx.lineWidth = 1.5; for (let yy = -h / 2 + 40; yy < h / 2; yy += 34) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  ctx.strokeStyle = '#2a1d14'; ctx.fillStyle = '#2a1d14'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  drawFn(ctx, w, h, clamp((p - 0.15) / 0.7));
  if (label) { ctx.font = '700 44px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#C9473A'; ctx.fillText(label, 0, h / 2 - 22); }
  ctx.restore();
}
// partial polyline: draws the first k of the path
export function pathK(ctx, pts, k) {
  if (k <= 0) return;
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(k); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const d = seg[i - 1], f = Math.min(1, rem / d); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= d; }
  ctx.stroke();
}
export const DRAW = {
  slab: (c, w, h, k) => { pathK(c, [[-60, -110], [60, -110], [60, 110], [-60, 110], [-60, -110]], k * 1.6); if (k > 0.6) { c.beginPath(); c.arc(0, 88, 12, 0, TAU); c.stroke(); } if (k > 0.8) { c.globalAlpha = 0.25; c.fillStyle = '#4F86C6'; c.fillRect(-48, -96, 96, 164); c.globalAlpha = 1; } },
  house: (c, w, h, k) => { pathK(c, [[-90, 60], [-90, -20], [0, -90], [90, -20], [90, 60], [-90, 60]], k * 1.5); if (k > 0.65) pathK(c, [[-50, 40], [-50, 10], [30, 10], [30, 40]], (k - 0.65) * 3); if (k > 0.8) { c.font = '700 64px Caveat'; c.textAlign = 'center'; c.fillText('?', 60, -30); } },
  taxi: (c, w, h, k) => { pathK(c, [[-110, 40], [-110, 0], [-70, -40], [30, -40], [70, 0], [110, 0], [110, 40], [-110, 40]], k * 1.5); if (k > 0.6) { c.beginPath(); c.arc(-60, 45, 18, 0, TAU); c.arc(60, 45, 18, 0, TAU); c.stroke(); } if (k > 0.75) { pathK(c, [[-30, -110], [10, -110], [10, -60], [-30, -60], [-30, -110]], (k - 0.75) * 4); } },
  pixel: (c, w, h, k) => { const r = mulberry(4); const n = Math.floor(36 * k); for (let i = 0; i < n; i++) { c.fillStyle = ['#8a7a6a', '#6a5a4a', '#b8a890', '#4a3a2a'][Math.floor(r() * 4)]; c.fillRect(-90 + (i % 6) * 30, -90 + Math.floor(i / 6) * 30, 30, 30); } },
  napkinChart: (c, w, h, k) => { pathK(c, [[-110, 70], [-110, -80]], k * 3); pathK(c, [[-110, 70], [110, 70]], k * 3); c.strokeStyle = '#4E9A62'; pathK(c, [[-100, 50], [-40, 20], [10, -20], [60, -50], [100, -90]], (k - 0.3) * 1.6); },
};
export function tally(ctx, x, y, n, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8;
  for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, gx = x + g * 120;
    ctx.beginPath(); if (j < 4) { ctx.moveTo(gx + j * 22, y); ctx.lineTo(gx + j * 22 + 4, y + 70); } else { ctx.moveTo(gx - 10, y + 50); ctx.lineTo(gx + 80, y + 18); } ctx.stroke(); }
  ctx.restore();
}
export function flash(ctx, a, col = '#ffffff') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// thought cloud with text (or a drawFn)
export function thought(ctx, x, y, text, p, opt = {}) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(30,15,5,0.3)'; ctx.shadowBlur = 14;
  const R = opt.r || 120; ctx.beginPath();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.moveTo(Math.cos(a) * R * 0.75 + R * 0.38, Math.sin(a) * R * 0.5); ctx.arc(Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.5, R * 0.38, 0, TAU); }
  ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.ellipse(0, 0, R * 0.95, R * 0.62, 0, 0, TAU); ctx.fill();
  for (const [dx, dy, r] of opt.tail || [[-R * 0.9, R * 0.75, 18], [-R * 1.2, R * 1.05, 11]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = PAL.ink; ctx.font = `900 ${opt.size || 64}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.restore();
}
// big hand-drawn number on a torn paper strip
export function bigNum(ctx, x, y, text, p, col = PAL.ink, size = 120, rot = -0.03) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Montserrat`; const tw = ctx.measureText(text).width;
  ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = '#FBF6EA';
  ctx.beginPath(); const r = mulberry(strHash(text)); const w = tw + 70, h = size * 1.25;
  ctx.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 12; i++) ctx.lineTo(-w / 2 + i * w / 12, -h / 2 + (r() - 0.5) * 8); for (let i = 0; i <= 12; i++) ctx.lineTo(w / 2 - i * w / 12, h / 2 + (r() - 0.5) * 8); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04);
  ctx.restore();
}
// screen-space oval mirror frame (for shots seen from inside a mirror)
export function mirrorFrame(ctx, k = 1) {
  const spr = cached('mirrorframe', W, H, (x) => {
    x.fillStyle = '#2a1a10'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; ellipse(x, W / 2, H / 2, W * 0.36, H * 0.47); x.fill();
    x.globalCompositeOperation = 'source-over';
    x.lineWidth = 34; x.strokeStyle = lg(x, 0, 0, W, H, [[0, '#d8b36a'], [0.5, '#8a6a3a'], [1, '#e8c47a']]); ellipse(x, W / 2, H / 2, W * 0.36 + 14, H * 0.47 + 14); x.stroke();
    x.lineWidth = 4; x.strokeStyle = 'rgba(255,240,200,0.6)'; ellipse(x, W / 2, H / 2, W * 0.36 - 4, H * 0.47 - 4); x.stroke();
  });
  ctx.save(); ctx.globalAlpha = k; ctx.drawImage(spr, 0, 0);
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.12 * k; ctx.fillStyle = lg(ctx, W * 0.3, 0, W * 0.6, H, [[0, '#ffffff'], [0.5, 'rgba(255,255,255,0)'], [1, '#ffffff']]); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
// a red X
export function cross(ctx, x, y, s, p) {
  if (p <= 0) return; ctx.save(); ctx.strokeStyle = PAL.red; ctx.lineWidth = 16; ctx.lineCap = 'round';
  const k1 = clamp(p * 2), k2 = clamp(p * 2 - 1);
  ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x - s + 2 * s * k1, y - s + 2 * s * k1); ctx.stroke();
  if (k2 > 0) { ctx.beginPath(); ctx.moveTo(x + s, y - s); ctx.lineTo(x + s - 2 * s * k2, y - s + 2 * s * k2); ctx.stroke(); }
  ctx.restore();
}
// paper wall calendar page, one day ringed. p: slide-in 0..1, rp: ring 0..1
export function calendar(ctx, x, y, p, month, year, day, rp = 0, opt = {}) {
  if (p <= 0) return;
  const w = opt.w || 420, h = w * 1.05, sc = E.outBack(clamp(p / 0.5)), first = opt.first ?? 1, days = opt.days || 31;
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot ?? 0.04); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fbf8f1'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#C9473A'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.2);
  ctx.fillStyle = '#fff'; ctx.font = `900 ${w * 0.1}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(month + ' ' + year, 0, -h / 2 + h * 0.1);
  const cw = w / 7, ch = (h * 0.8 - 30) / 6;
  ctx.font = `700 ${w * 0.045}px Inter`; ctx.fillStyle = '#8a7a6a'; 'MTWTFSS'.split('').forEach((d, i) => ctx.fillText(d, -w / 2 + cw * (i + 0.5), -h / 2 + h * 0.2 + 16));
  let cell = null;
  for (let d = 1; d <= days; d++) { const k = d - 1 + first, cx = -w / 2 + cw * (k % 7 + 0.5), cy = -h / 2 + h * 0.2 + 30 + ch * (Math.floor(k / 7) + 0.5);
    ctx.fillStyle = d === day ? '#2a1d14' : '#5a4a3a'; ctx.font = `${d === day ? 900 : 600} ${w * 0.055}px Inter`; ctx.fillText(String(d), cx, cy); if (d === day) cell = [cx, cy]; }
  if (cell && rp > 0) { ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); const n = 40, end = Math.floor(n * 1.1 * clamp(rp));
    for (let i = 0; i <= end; i++) { const a = -2 + i / n * TAU; const px = cell[0] + Math.cos(a) * cw * 0.55, py = cell[1] + Math.sin(a) * ch * 0.55; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  ctx.restore();
}

// ======================================================================= mind-reading extras
// small hand-drawn icons for thought bubbles: ICON[name](ctx, s) draws centred at 0,0 in a box about s wide
export const ICON = {
  bread: (c, s) => { c.fillStyle = '#e9c27a'; c.strokeStyle = PAL.ink; c.lineWidth = 5; rr(c, -s * 0.38, -s * 0.18, s * 0.76, s * 0.46, s * 0.12); c.fill(); c.stroke(); c.beginPath(); c.arc(-s * 0.2, -s * 0.18, s * 0.18, Math.PI, 0); c.arc(s * 0.2, -s * 0.18, s * 0.18, Math.PI, 0); c.fill(); c.stroke(); },
  sandwich: (c, s) => { c.lineWidth = 5; c.strokeStyle = PAL.ink; c.fillStyle = '#e9c27a'; poly(c, [[-s * 0.4, s * 0.2], [s * 0.4, s * 0.2], [0, -s * 0.3]]); c.fill(); c.stroke(); c.fillStyle = '#6fae4a'; c.fillRect(-s * 0.32, s * 0.06, s * 0.64, s * 0.06); c.fillStyle = '#d9623c'; c.fillRect(-s * 0.26, -s * 0.02, s * 0.5, s * 0.06); },
  chips: (c, s) => { c.lineWidth = 5; c.strokeStyle = PAL.ink; for (let i = 0; i < 6; i++) { c.fillStyle = '#f2c14e'; c.save(); c.translate(-s * 0.2 + i * s * 0.08, -s * 0.1); c.rotate((i - 2.5) * 0.12); c.fillRect(-s * 0.03, -s * 0.22, s * 0.06, s * 0.3); c.strokeRect(-s * 0.03, -s * 0.22, s * 0.06, s * 0.3); c.restore(); } c.fillStyle = '#C9473A'; poly(c, [[-s * 0.3, -s * 0.05], [s * 0.3, -s * 0.05], [s * 0.22, s * 0.32], [-s * 0.22, s * 0.32]]); c.fill(); c.stroke(); },
  nuggets: (c, s) => { c.lineWidth = 5; c.strokeStyle = PAL.ink; [[-0.2, 0.05, 0.2], [0.15, -0.08, 0.18], [0.12, 0.2, 0.16], [-0.12, -0.2, 0.14]].forEach(([x, y, r]) => { c.fillStyle = '#d99a3e'; c.beginPath(); c.ellipse(x * s, y * s, r * s, r * s * 0.75, x * 3, 0, TAU); c.fill(); c.stroke(); }); },
  heart: (c, s) => { c.fillStyle = '#e0524a'; c.strokeStyle = PAL.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(0, s * 0.3); c.bezierCurveTo(-s * 0.5, -s * 0.05, -s * 0.25, -s * 0.42, 0, -s * 0.15); c.bezierCurveTo(s * 0.25, -s * 0.42, s * 0.5, -s * 0.05, 0, s * 0.3); c.fill(); c.stroke(); },
  beach: (c, s) => { c.fillStyle = '#9fd0ff'; c.fillRect(-s * 0.45, -s * 0.3, s * 0.9, s * 0.4); c.fillStyle = '#f2d08a'; c.fillRect(-s * 0.45, s * 0.1, s * 0.9, s * 0.2); c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(s * 0.25, -s * 0.15, s * 0.1, 0, TAU); c.fill(); c.strokeStyle = '#7a5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-s * 0.2, s * 0.2); c.quadraticCurveTo(-s * 0.15, -s * 0.05, -s * 0.25, -s * 0.25); c.stroke(); c.fillStyle = '#4E9A62'; for (let k = 0; k < 4; k++) { c.save(); c.translate(-s * 0.25, -s * 0.25); c.rotate(-1.4 + k * 0.9); c.beginPath(); c.ellipse(s * 0.1, 0, s * 0.12, s * 0.035, 0, 0, TAU); c.fill(); c.restore(); } c.strokeStyle = PAL.ink; c.lineWidth = 4; c.strokeRect(-s * 0.45, -s * 0.3, s * 0.9, s * 0.6); },
  house: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#efe1bf'; poly(c, [[-s * 0.32, s * 0.3], [-s * 0.32, -s * 0.05], [0, -s * 0.32], [s * 0.32, -s * 0.05], [s * 0.32, s * 0.3]]); c.fill(); c.stroke(); c.fillStyle = '#B03A2E'; c.fillRect(-s * 0.07, s * 0.08, s * 0.14, s * 0.22); },
  leaving: (c, s) => { ICON.house(c, s * 0.8); c.save(); c.translate(s * 0.38, s * 0.12); c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#4a4a52'; c.beginPath(); c.arc(0, -s * 0.18, s * 0.06, 0, TAU); c.fill(); c.beginPath(); c.moveTo(0, -s * 0.12); c.lineTo(0, s * 0.04); c.lineTo(-s * 0.05, s * 0.16); c.moveTo(0, s * 0.04); c.lineTo(s * 0.06, s * 0.16); c.stroke(); c.fillStyle = '#8A5A3A'; c.fillRect(s * 0.05, -s * 0.04, s * 0.1, s * 0.09); c.strokeRect(s * 0.05, -s * 0.04, s * 0.1, s * 0.09); c.restore(); },
  card: (c, s) => { c.save(); c.rotate(0.12); c.fillStyle = '#fbf8f1'; c.strokeStyle = PAL.ink; c.lineWidth = 4; rr(c, -s * 0.22, -s * 0.32, s * 0.44, s * 0.64, s * 0.05); c.fill(); c.stroke(); c.fillStyle = '#C9473A'; c.font = `900 ${s * 0.2}px Montserrat`; c.textAlign = 'left'; c.fillText('A', -s * 0.17, -s * 0.1); ICON.heart(c, s * 0.45); c.restore(); },
  castle: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 4; c.fillStyle = '#c9c2d8'; c.fillRect(-s * 0.3, -s * 0.1, s * 0.6, s * 0.4); c.strokeRect(-s * 0.3, -s * 0.1, s * 0.6, s * 0.4); for (const x of [-0.3, 0.18]) { c.fillRect(x * s, -s * 0.35, s * 0.12, s * 0.25); c.strokeRect(x * s, -s * 0.35, s * 0.12, s * 0.25); } c.fillStyle = '#4a3a5a'; c.fillRect(-s * 0.06, s * 0.1, s * 0.12, s * 0.2); c.fillStyle = '#4E9A62'; c.beginPath(); c.moveTo(s * 0.36, -s * 0.05); c.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.42, -s * 0.36); c.lineTo(s * 0.32, -s * 0.18); c.fill(); },
  cloud: (c, s) => { c.fillStyle = '#9aa3ad'; for (const [x, y, r] of [[-0.18, 0, 0.2], [0.05, -0.1, 0.24], [0.25, 0.02, 0.18], [0, 0.08, 0.2]]) { c.beginPath(); c.arc(x * s, y * s, r * s, 0, TAU); c.fill(); } c.strokeStyle = '#6a8ab0'; c.lineWidth = 4; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo((-0.25 + k * 0.12) * s, 0.28 * s); c.lineTo((-0.29 + k * 0.12) * s, 0.42 * s); c.stroke(); } },
  mower: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#C9473A'; rr(c, -s * 0.25, 0, s * 0.4, s * 0.18, 6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(s * 0.1, 0); c.lineTo(s * 0.35, -s * 0.32); c.stroke(); c.fillStyle = '#222'; for (const x of [-0.17, 0.08]) { c.beginPath(); c.arc(x * s, s * 0.22, s * 0.06, 0, TAU); c.fill(); } },
  q4: (c, s) => { c.fillStyle = PAL.ink; c.font = `900 ${s * 0.42}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Q4', 0, -s * 0.02); c.fillStyle = '#C9473A'; c.font = `900 ${s * 0.3}px Montserrat`; c.fillText('?!', s * 0.3, -s * 0.22); },
  sweat: (c, s) => { c.fillStyle = '#9fd6ff'; c.strokeStyle = PAL.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -s * 0.3); c.quadraticCurveTo(s * 0.22, 0, 0, s * 0.15); c.quadraticCurveTo(-s * 0.22, 0, 0, -s * 0.3); c.fill(); c.stroke(); },
};
// thought bubble above a head (head = screen point {x,y} of the top of the head). The cloud sits at head + (dx, dy) and
// its tail dots run back towards the head. content: a string, or an ICON name prefixed with '@', or a function (c, R)
export function bubbleAt(ctx, head, content, p, o = {}) {
  if (p <= 0) return;
  const dx = o.dx ?? 150, dy = o.dy ?? -170, R = o.r || 110, x = clamp(head.x + dx, R * 1.15 + 24, W - R * 1.15 - 24), y = clamp(head.y + dy, R * 0.8 + 24, H - R * 0.8 - 230);
  const sc = E.outBack(clamp(p / 0.4)) * (o.scale || 1);
  ctx.save(); ctx.globalAlpha = o.a ?? 1;
  // tail dots, from the cloud edge towards the head
  ctx.fillStyle = o.fill || '#fffdf7'; ctx.strokeStyle = o.ink || '#2A1D14'; ctx.lineWidth = 3.5;
  for (let k = 0; k < 3; k++) {
    const f = 0.42 + k * 0.2, r = (12 - k * 3.2) * sc, tk = clamp(p * 3 - k * 0.35);
    if (tk <= 0) continue;
    ctx.beginPath(); ctx.arc(lerp(x, head.x, f), lerp(y + R * 0.4 * Math.sign(-dy || 1), head.y, f), r * tk, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.3)'; ctx.shadowBlur = 14;
  ctx.beginPath(); const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.moveTo(Math.cos(a) * R * 0.78 + R * 0.36, Math.sin(a) * R * 0.52); ctx.arc(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.52, R * 0.36, 0, TAU); }
  ctx.fill(); ctx.shadowColor = 'transparent'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, R * 0.64, 0, 0, TAU); ctx.fill();
  if (o.outline !== false) { ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc); }
  if (typeof content === 'function') content(ctx, R);
  else if (content && content[0] === '@') ICON[content.slice(1)](ctx, R * (o.iconK || 1.1));
  else if (content) {
    ctx.fillStyle = o.col || PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lines = String(content).split('\n'), sz = o.size || 46;
    ctx.font = `900 ${sz}px Nunito`; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * sz * 1.05 + 3));
  }
  ctx.restore();
}
// speech bubble for a line said out loud but shown as text (no recording). head = screen point near the speaker's mouth
// or head top; the box sits at head + (dx, dy) and its tail points back at head. p: seconds since it appeared.
// o: { dx, dy, maxW, size, label, col (label colour), rot }
export function speech(ctx, head, text, p, o = {}) {
  if (p <= 0) return;
  const sz = o.size || 46, maxW = o.maxW || 560, padX = 38, padY = 30, lh = sz * 1.12;
  ctx.save(); ctx.font = `900 ${sz}px Nunito`;
  const lines = []; let cur = '';
  for (const w of String(text).split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + padX * 2, bh = lines.length * lh + padY * 2;
  const x = clamp(head.x + (o.dx ?? 0), bw / 2 + 30, W - bw / 2 - 30), y = clamp(head.y + (o.dy ?? -170), bh / 2 + 30, H - bh / 2 - 240);
  const sc = E.outBack(clamp(p / 0.32)), a = clamp(p / 0.12);
  // tail: from the box edge nearest the speaker towards (but short of) the head point
  const ang = Math.atan2(head.y - y, head.x - x), ex = x + Math.cos(ang) * bw * 0.32, ey = y + Math.sin(ang) * bh * 0.42;
  const tx = lerp(ex, head.x, 0.62), ty = lerp(ey, head.y, 0.62), nx = -Math.sin(ang) * 26, ny = Math.cos(ang) * 26;
  ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.015); ctx.scale(sc, sc); ctx.translate(-x, -y);
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(30,15,5,0.32)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rr(ctx, x - bw / 2, y - bh / 2, bw, bh, 34); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ex + nx, ey + ny); ctx.lineTo(tx, ty); ctx.lineTo(ex - nx, ey - ny); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, x - bw / 2, y - bh / 2, bw, bh, 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex + nx, ey + ny); ctx.lineTo(tx, ty); ctx.lineTo(ex - nx, ey - ny); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex + nx * 1.1, ey + ny * 1.1); ctx.lineTo(ex - nx * 1.1, ey - ny * 1.1); ctx.lineWidth = 9; ctx.strokeStyle = '#fffdf7'; ctx.stroke();
  ctx.fillStyle = '#2A1D14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh + 3));
  ctx.restore();
  if (o.label && window.speakerTag) window.speakerTag(ctx, x - bw / 2 + 18, y - bh / 2 - 6, o.label, o.col || '#8FB39A', clamp((p - 0.1) / 0.25));
}
// sticky note that slaps on. p: appear 0..1
export function sticky(ctx, x, y, text, p, o = {}) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.35)), w = o.w || 210, h = o.h || 170;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot ?? (hash(strHash(text)) - 0.5) * 0.2)); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
  ctx.fillStyle = o.col || '#FFE27A'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(-w / 2, -h / 2, w, 22);
  ctx.fillStyle = o.ink || '#2a1d14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = text.split('\n'), sz = o.size || 40; ctx.font = `700 ${sz}px Caveat`;
  lines.forEach((l, i) => ctx.fillText(l, 0, 10 + (i - (lines.length - 1) / 2) * sz * 1.0));
  ctx.restore();
}
// battery icon with a level (0..1) that drains
export function battery(ctx, x, y, level, p = 1, s = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(E.outBack(clamp(p / 0.4)) * s, E.outBack(clamp(p / 0.4)) * s);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 12;
  ctx.fillStyle = '#fbf8f1'; rr(ctx, -90, -44, 180, 88, 16); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#fbf8f1'; rr(ctx, 90, -18, 16, 36, 5); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6; rr(ctx, -90, -44, 180, 88, 16); ctx.stroke();
  const col = level > 0.5 ? '#4E9A62' : level > 0.2 ? '#E0A93A' : '#C9473A';
  ctx.fillStyle = col; rr(ctx, -78, -32, Math.max(4, 156 * clamp(level)), 64, 9); ctx.fill();
  ctx.restore();
}
// interference: noisy squiggles and static over the frame. k: strength 0..1
export function noise(ctx, t, k, seed = 1) {
  if (k <= 0) return;
  ctx.save(); const r = mulberry(seed + Math.floor(t * 24));
  ctx.globalAlpha = 0.08 * k; for (let i = 0; i < 900 * k; i++) { ctx.fillStyle = r() < 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H, 2 + r() * 3, 2); }
  ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 10 * k; i++) { const y0 = r() * H, x0 = r() * W, len = 120 + r() * 200; ctx.beginPath(); for (let j = 0; j <= 20; j++) { const xx = x0 + j * len / 20, yy = y0 + Math.sin(j * 1.3 + t * 18 + i) * 10; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}
// sound waves curving out from a point (dir 1 right, -1 left)
export function waves(ctx, t, x, y, a = 1, dir = 1, col = '#fffdf7') {
  if (a <= 0) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; ctx.globalAlpha = a * (1 - ph); ctx.beginPath(); ctx.arc(x, y, 30 + ph * 90, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7); ctx.stroke(); }
  ctx.restore();
}
// padlock: open 0 (shut) .. 1 (open)
export function padlock(ctx, x, y, open, p = 1, s = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = E.outBack(clamp(p / 0.4)) * s; ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 14;
  ctx.strokeStyle = '#b9bec6'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -40 - open * 40, 55, Math.PI, 0); ctx.lineTo(55, -40 - open * 40 + (open > 0.5 ? -10 : 30)); ctx.moveTo(-55, -40 - open * 40); ctx.lineTo(-55, -10); ctx.stroke();
  ctx.fillStyle = '#E0A93A'; rr(ctx, -85, -30, 170, 140, 22); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5; rr(ctx, -85, -30, 170, 140, 22); ctx.stroke();
  ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(0, 25, 16, 0, TAU); ctx.fill(); ctx.fillRect(-7, 25, 14, 40);
  ctx.restore();
}
Object.assign(ICON, {
  pancakes: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.fillStyle = '#e0a95a'; c.beginPath(); c.ellipse(0, s * (0.2 - i * 0.1), s * 0.36, s * 0.09, 0, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = '#f2d36a'; c.fillRect(-s * 0.08, -s * 0.22, s * 0.16, s * 0.08); c.fillStyle = '#8a4a1e'; c.beginPath(); c.moveTo(-s * 0.3, -s * 0.12); c.quadraticCurveTo(0, -s * 0.02, s * 0.3, -s * 0.12); c.lineTo(s * 0.24, s * 0.02); c.quadraticCurveTo(0, s * 0.06, -s * 0.24, s * 0.02); c.fill(); },
  toast: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#c98a42'; c.beginPath(); c.moveTo(-s * 0.3, s * 0.3); c.lineTo(-s * 0.3, -s * 0.1); c.arc(-s * 0.12, -s * 0.12, s * 0.18, Math.PI, 0); c.arc(s * 0.12, -s * 0.12, s * 0.18, Math.PI, 0); c.lineTo(s * 0.3, s * 0.3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8c07a'; c.fillRect(-s * 0.22, -s * 0.08, s * 0.44, s * 0.32); },
  bin: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#4E9A62'; poly(c, [[-s * 0.25, -s * 0.2], [s * 0.25, -s * 0.2], [s * 0.2, s * 0.32], [-s * 0.2, s * 0.32]]); c.fill(); c.stroke(); c.fillStyle = '#3f7a4e'; c.fillRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.1); c.strokeRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.1); for (const x of [-0.1, 0, 0.1]) { c.beginPath(); c.moveTo(x * s, -s * 0.12); c.lineTo(x * s * 0.8, s * 0.24); c.stroke(); } },
  car: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#4F86C6'; rr(c, -s * 0.4, -s * 0.02, s * 0.8, s * 0.2, 8); c.fill(); c.stroke(); poly(c, [[-s * 0.24, -s * 0.02], [-s * 0.14, -s * 0.2], [s * 0.16, -s * 0.2], [s * 0.26, -s * 0.02]]); c.fill(); c.stroke(); c.fillStyle = '#222'; for (const x of [-0.24, 0.24]) { c.beginPath(); c.arc(x * s, s * 0.2, s * 0.08, 0, TAU); c.fill(); } },
  wave: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#f0c8a0'; c.beginPath(); c.ellipse(0, s * 0.08, s * 0.18, s * 0.2, 0, 0, TAU); c.fill(); c.stroke(); for (let k = 0; k < 4; k++) { c.save(); c.translate(-s * 0.12 + k * s * 0.08, -s * 0.06); c.rotate(-0.25 + k * 0.15); rr(c, -s * 0.03, -s * 0.22, s * 0.06, s * 0.22, 6); c.fill(); c.stroke(); c.restore(); } c.lineWidth = 4; for (const r of [0.3, 0.38]) { c.beginPath(); c.arc(0, 0, r * s, -2.4, -1.8); c.stroke(); } },
  feet: (c, s) => { c.fillStyle = PAL.ink; for (const [x, y, r] of [[-0.15, 0.15, -0.2], [0.12, -0.12, 0.2]]) { c.save(); c.translate(x * s, y * s); c.rotate(r); c.beginPath(); c.ellipse(0, 0, s * 0.08, s * 0.15, 0, 0, TAU); c.fill(); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(-s * 0.06 + k * s * 0.04, -s * 0.19, s * 0.025, 0, TAU); c.fill(); } c.restore(); } },
  pencil: (c, s) => { c.save(); c.rotate(-0.6); c.strokeStyle = PAL.ink; c.lineWidth = 4; c.fillStyle = '#E0A93A'; c.fillRect(-s * 0.32, -s * 0.06, s * 0.5, s * 0.12); c.strokeRect(-s * 0.32, -s * 0.06, s * 0.5, s * 0.12); c.fillStyle = '#e2c8a0'; poly(c, [[s * 0.18, -s * 0.06], [s * 0.34, 0], [s * 0.18, s * 0.06]]); c.fill(); c.stroke(); c.fillStyle = '#e08a9a'; c.fillRect(-s * 0.4, -s * 0.06, s * 0.08, s * 0.12); c.restore(); },
  scale: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(-s * 0.35, s * 0.25); c.lineTo(s * 0.35, s * 0.25); c.moveTo(0, s * 0.25); c.lineTo(0, -s * 0.25); c.moveTo(-s * 0.3, -s * 0.18); c.lineTo(s * 0.3, -s * 0.18); c.stroke(); },
  laugh: (c, s) => { c.fillStyle = '#f2c14e'; c.strokeStyle = PAL.ink; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, s * 0.32, 0, TAU); c.fill(); c.stroke(); c.fillStyle = PAL.ink; c.beginPath(); c.arc(0, s * 0.04, s * 0.18, 0, Math.PI); c.fill(); for (const x of [-0.12, 0.12]) { c.beginPath(); c.arc(x * s, -s * 0.08, s * 0.05, Math.PI, 0); c.stroke(); } },
});
// a swarm of small thought bubbles popping around a point (other people's thoughts arriving). n: how many, p: 0..1 build
export function swarm(ctx, t, x, y, n, p, seed = 1, spread = 1, o = {}) {
  if (p <= 0) return;
  const r = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = (120 + r() * 260) * spread, t0 = r() * 0.85, sz = 26 + r() * 26, kind = Math.floor(r() * 4);
    const k = clamp((p - t0) / 0.15); if (k <= 0) continue;
    const bx = x + Math.cos(a) * d * 1.4 + Math.sin(t * 1.3 + i) * 8, by = y + Math.sin(a) * d * 0.75 + Math.cos(t * 1.1 + i * 2) * 6;
    ctx.save(); ctx.translate(bx, by); const sc = E.outBack(k); ctx.scale(sc, sc); ctx.globalAlpha = o.a ?? 0.95;
    ctx.shadowColor = 'rgba(30,15,5,0.3)'; ctx.shadowBlur = 8; ctx.fillStyle = '#fffdf7';
    ctx.beginPath(); for (let j = 0; j < 6; j++) { const aa = j / 6 * TAU; ctx.moveTo(Math.cos(aa) * sz * 0.8 + sz * 0.45, Math.sin(aa) * sz * 0.5); ctx.arc(Math.cos(aa) * sz * 0.8, Math.sin(aa) * sz * 0.5, sz * 0.45, 0, TAU); } ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    if (kind === 0) { ctx.fillStyle = '#2A1D14'; for (const dx of [-0.35, 0, 0.35]) { ctx.beginPath(); ctx.arc(dx * sz, 0, 3.5, 0, TAU); ctx.fill(); } }
    else if (kind === 1) { ctx.beginPath(); for (let j = 0; j <= 10; j++) { const xx = -sz * 0.6 + j * sz * 0.12, yy = Math.sin(j * 1.7 + i) * sz * 0.12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    else { ctx.font = `900 ${sz * 0.75}px Nunito`; ctx.fillStyle = kind === 2 ? '#C9473A' : '#2A1D14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(kind === 2 ? '!' : '?', 0, 2); }
    ctx.restore();
  }
}
// simple hand-drawn arrow from a to b
export function arrow(ctx, ax, ay, bx, by, p, col = '#fffdf7', w = 10) {
  if (p <= 0) return;
  const k = E.out2(clamp(p)), ex = lerp(ax, bx, k), ey = lerp(ay, by, k), an = Math.atan2(by - ay, bx - ax);
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + ex) / 2, (ay + ey) / 2 - 40, ex, ey); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex - Math.cos(an - 0.5) * 34, ey - Math.sin(an - 0.5) * 34); ctx.lineTo(ex, ey); ctx.lineTo(ex - Math.cos(an + 0.5) * 34, ey - Math.sin(an + 0.5) * 34); ctx.stroke();
  ctx.restore();
}
Object.assign(ICON, {
  haircut: (c, s) => { c.fillStyle = '#1a1a1e'; c.beginPath(); c.arc(0, s * 0.05, s * 0.28, 0, TAU); c.fill(); c.fillStyle = '#5a3a22'; c.beginPath(); c.moveTo(-s * 0.3, s * 0.02); c.arc(0, s * 0.05, s * 0.3, Math.PI, 0); const z = [[0.3, 0.02], [0.2, -0.06], [0.12, 0.04], [0.02, -0.08], [-0.06, 0.03], [-0.16, -0.05], [-0.24, 0.05]]; z.forEach(([x, y]) => c.lineTo(x * s, y * s)); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (const x of [-0.1, 0.1]) { c.beginPath(); c.arc(x * s, s * 0.14, s * 0.05, 0, TAU); c.fill(); } },
  scissors: (c, s) => { c.strokeStyle = PAL.ink; c.lineWidth = 6; for (const k of [-1, 1]) { c.beginPath(); c.arc(-s * 0.2, k * s * 0.14, s * 0.09, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-s * 0.12, k * s * 0.1); c.lineTo(s * 0.32, -k * s * 0.08); c.stroke(); } },
  me: (c, s) => { c.fillStyle = PAL.ink; c.font = `900 ${s * 0.42}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ME', 0, s * 0.02); },
});
// a theatre spotlight cone from above onto (x, y): w = width at the bottom, a = strength
export function spot(ctx, x, y, w, a = 1, col = '255,244,214') {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, -40, 0, y + w * 0.2); g.addColorStop(0, `rgba(${col},${0.05 * a})`); g.addColorStop(1, `rgba(${col},${0.3 * a})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * 0.12, -40); ctx.lineTo(x + w * 0.12, -40); ctx.lineTo(x + w * 0.5, y + w * 0.12); ctx.ellipse(x, y + w * 0.12, w * 0.5, w * 0.14, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// two hand-drawn test papers side by side: ticks on 1-3, a red cross on 4. p: 0..1 slide-in
export function testPapers(ctx, x, y, p, names = ['YOU', 'HER']) {
  if (p <= 0) return;
  names.forEach((nm, i) => {
    const e = E.outBack(clamp(p * 1.4 - i * 0.2)); if (e <= 0) return;
    ctx.save(); ctx.translate(x + (i ? 190 : -190), y + (1 - e) * 500); ctx.rotate(i ? 0.06 : -0.05);
    ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fbf8f1'; ctx.fillRect(-160, -210, 320, 420); ctx.shadowColor = 'transparent';
    ctx.fillStyle = PAL.ink; ctx.font = '800 30px Montserrat'; ctx.textAlign = 'left'; ctx.fillText('MATHS TEST', -130, -160); ctx.font = '700 26px Caveat'; ctx.fillText(nm, 70, -160);
    for (let k = 0; k < 4; k++) {
      const yy = -90 + k * 75; ctx.fillStyle = PAL.ink; ctx.font = '700 28px Inter'; ctx.fillText((k + 1) + '.', -130, yy); ctx.fillStyle = 'rgba(80,120,190,0.5)'; ctx.fillRect(-90, yy + 6, 200, 2);
      ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; const q = clamp(p * 3 - 1.2 - k * 0.25);
      if (q > 0) { ctx.beginPath(); if (k < 3) { ctx.moveTo(110, yy - 8); ctx.lineTo(120 + 8 * q, yy + 4 * q); ctx.lineTo(120 + 30 * q, yy - 26 * q); } else { ctx.moveTo(95, yy - 30); ctx.lineTo(95 + 45 * q, yy - 30 + 45 * q); ctx.moveTo(140, yy - 30); ctx.lineTo(140 - 45 * q, yy - 30 + 45 * q); } ctx.stroke(); }
    }
    ctx.restore();
  });
}
