// 2D extras drawn over the 3D frame (scrapbook layer): music notes, tears, sketch cards, tallies, smoke, flashes.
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
