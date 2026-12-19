// Santa Was Your Dad: 2D explainer drawings over the 3D picture. Every function draws at a progress p (0..1+) so it can grow in.
import * as F from './fx2d.js';
export const INK = '#2A1D14', CREAM = '#fbf8f1', RED = '#C9473A', BLUE = '#4F86C6', GREEN = '#4E9A62', AMBER = '#E0A93A', GOLD = '#FFD23F';
const pop = (p) => E.outBack(clamp(p / 0.4));
export const label = (ctx, x, y, text, size = 46, col = INK, align = 'center', font = 'Caveat', wt = 700) => { ctx.fillStyle = col; ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(text, x, y); };
export function darkBg(ctx, a = 0.55) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#120c08'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// a paper board (cream, torn edges, drop shadow)
export function board(ctx, x, y, w, h, p, o = {}) {
  if (p <= 0) return false; const e = pop(p);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.015); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = o.bg || CREAM; rr(ctx, -w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.restore();
  return true;
}
// the big outlined words of the thumbnail (first frame matches it)
export function bigWords(ctx, lines, p, x = 90, y = 230) {
  if (p <= 0) return;
  ctx.save(); ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  lines.forEach(([txt, col, size], i) => {
    const e = E.outBack(clamp(p * 1.4 - i * 0.2)); if (e <= 0) return;
    ctx.save(); ctx.translate(x, y + i * size * 1.02); ctx.rotate(-0.04); ctx.scale(e, e);
    ctx.font = `900 ${size}px Rubik, Montserrat`; ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#120c08'; ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
  });
  ctx.restore();
}
// sleeping Zs drifting up from a point
export function zzz(ctx, x, y, T, a = 1, s = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const ph = (T * 0.45 + i / 3) % 1; const sz = (34 + ph * 46) * s; ctx.globalAlpha = a * Math.sin(ph * Math.PI);
    ctx.font = `900 ${sz}px Montserrat`; ctx.lineWidth = sz * 0.14; ctx.strokeStyle = INK; const xx = x + ph * 90 * s + Math.sin(ph * 6 + i) * 12, yy = y - ph * 170 * s; ctx.strokeText('Z', xx, yy); ctx.fillStyle = CREAM; ctx.fillText('Z', xx, yy); }
  ctx.restore();
}
// a puff of soot: dark round blobs that spread and fade (k 0..1)
export function soot(ctx, x, y, k, s = 1, seed = 3) {
  if (k <= 0 || k >= 1) return; const r = mulberry(seed); ctx.save();
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = (40 + r() * 260) * s * E.out3(k), rad = (40 + r() * 80) * s * (0.6 + k);
    ctx.globalAlpha = (1 - k) * (0.5 + r() * 0.4); ctx.fillStyle = r() < 0.5 ? '#1a1614' : '#3a3430'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - k * 60 * s, rad, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// little doodles for letters and wishes (drawn in a box of size s around 0,0)
export const DOO = {
  bike(c, s) { c.lineWidth = s * 0.06; c.strokeStyle = INK; c.lineCap = 'round'; for (const dx of [-0.32, 0.32]) { c.beginPath(); c.arc(dx * s, 0.12 * s, 0.22 * s, 0, TAU); c.stroke(); }
    c.strokeStyle = RED; c.beginPath(); c.moveTo(-0.32 * s, 0.12 * s); c.lineTo(-0.05 * s, -0.18 * s); c.lineTo(0.22 * s, -0.18 * s); c.lineTo(0.32 * s, 0.12 * s); c.moveTo(-0.05 * s, -0.18 * s); c.lineTo(0.04 * s, 0.12 * s); c.lineTo(0.22 * s, -0.18 * s); c.stroke();
    c.strokeStyle = INK; c.beginPath(); c.moveTo(-0.12 * s, -0.25 * s); c.lineTo(0.0, -0.25 * s); c.moveTo(0.22 * s, -0.18 * s); c.lineTo(0.2 * s, -0.32 * s); c.lineTo(0.3 * s, -0.32 * s); c.stroke(); },
  puppy(c, s) { c.fillStyle = '#c98a4a'; c.strokeStyle = INK; c.lineWidth = s * 0.04; c.beginPath(); c.ellipse(0.05 * s, 0.12 * s, 0.3 * s, 0.18 * s, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(-0.25 * s, -0.12 * s, 0.17 * s, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#8a5a2a'; c.beginPath(); c.ellipse(-0.36 * s, -0.12 * s, 0.06 * s, 0.13 * s, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-0.14 * s, -0.14 * s, 0.06 * s, 0.13 * s, -0.4, 0, TAU); c.fill();
    c.fillStyle = INK; c.beginPath(); c.arc(-0.29 * s, -0.14 * s, 0.025 * s, 0, TAU); c.arc(-0.2 * s, -0.14 * s, 0.025 * s, 0, TAU); c.fill(); c.beginPath(); c.arc(-0.25 * s, -0.05 * s, 0.035 * s, 0, TAU); c.fill();
    c.strokeStyle = INK; c.beginPath(); c.moveTo(0.33 * s, 0.05 * s); c.quadraticCurveTo(0.48 * s, -0.1 * s, 0.42 * s, -0.22 * s); c.stroke(); },
  ball(c, s) { c.fillStyle = '#fffdf7'; c.strokeStyle = INK; c.lineWidth = s * 0.04; c.beginPath(); c.arc(0, 0, 0.32 * s, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK;
    const pent = (x, y, r) => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); };
    pent(0, 0, 0.1 * s); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; pent(Math.cos(a) * 0.25 * s, Math.sin(a) * 0.25 * s, 0.06 * s); } },
  pie(c, s) { c.fillStyle = '#c98a4a'; c.strokeStyle = INK; c.lineWidth = s * 0.04; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = (i % 2 ? 0.3 : 0.34) * s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e8c08a'; c.beginPath(); c.arc(0, 0, 0.24 * s, 0, TAU); c.fill(); c.fillStyle = '#f6efe2'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = (i % 2 ? 0.05 : 0.13) * s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  house(c, s, lit = 1) { c.fillStyle = '#c9a27a'; c.strokeStyle = INK; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(-0.3 * s, 0.32 * s); c.lineTo(-0.3 * s, -0.04 * s); c.lineTo(0, -0.32 * s); c.lineTo(0.3 * s, -0.04 * s); c.lineTo(0.3 * s, 0.32 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = lit ? '#ffd27a' : '#6a7a8a'; c.fillRect(-0.18 * s, 0.02 * s, 0.13 * s, 0.13 * s); c.fillRect(0.05 * s, 0.02 * s, 0.13 * s, 0.13 * s); },
  kid(c, s, lit, i = 0) { const cols = ['#C9473A', '#4F86C6', '#E0A93A', '#4E9A62', '#7a5aa8']; c.fillStyle = cols[i % 5]; c.beginPath(); c.ellipse(0, 0.18 * s, 0.2 * s, 0.22 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1614'; c.beginPath(); c.arc(0, -0.17 * s, 0.17 * s, 0, TAU); c.fill(); },
  phone(c, s) { c.fillStyle = '#2a2a2e'; c.beginPath(); c.moveTo(-0.3 * s, 0.25 * s); c.lineTo(-0.22 * s, -0.05 * s); c.lineTo(0.22 * s, -0.05 * s); c.lineTo(0.3 * s, 0.25 * s); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, -0.15 * s, 0.36 * s, 0.1 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#e9e2d0'; c.beginPath(); c.arc(0, 0.1 * s, 0.1 * s, 0, TAU); c.fill(); },
  heart(c, s) { c.fillStyle = RED; c.beginPath(); c.moveTo(0, 0.3 * s); c.bezierCurveTo(-0.5 * s, -0.05 * s, -0.25 * s, -0.42 * s, 0, -0.18 * s); c.bezierCurveTo(0.25 * s, -0.42 * s, 0.5 * s, -0.05 * s, 0, 0.3 * s); c.fill(); },
};
// a child's letter card with a doodle and a line of writing; tick 0..1
export function wishCard(ctx, x, y, text, doo, p, o = {}) {
  if (p <= 0) return; const e = pop(p);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(20,10,0,0.4)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fbf8f1'; rr(ctx, -170, -210, 340, 420, 14); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(80,120,190,0.3)'; ctx.lineWidth = 2; for (let yy = -120; yy < 200; yy += 36) { ctx.beginPath(); ctx.moveTo(-150, yy); ctx.lineTo(150, yy); ctx.stroke(); }
  label(ctx, -140, -150, 'Dear Santa,', 40, '#2a3a8a', 'left');
  if (doo) { ctx.save(); ctx.translate(0, -10); DOO[doo](ctx, 230); ctx.restore(); }
  label(ctx, 0, 160, text, o.size || 54, '#2a3a8a');
  if (o.tick > 0) { ctx.save(); ctx.translate(110, 150); ctx.scale(E.outBack(clamp(o.tick)), E.outBack(clamp(o.tick))); ctx.strokeStyle = GREEN; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-8, 24); ctx.lineTo(36, -30); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// the envelope with the address (big, centred)
export function addressEnvelope(ctx, x, y, p, k = 1) {
  if (p <= 0) return; const e = pop(p);
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#f6efe0'; rr(ctx, -430, -250, 860, 500, 16); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(120,90,60,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-430, -250); ctx.lineTo(0, 30); ctx.lineTo(430, -250); ctx.stroke();
  ctx.fillStyle = RED; rr(ctx, 270, -220, 120, 140, 6); ctx.fill(); ctx.strokeStyle = '#fbf8f1'; ctx.lineWidth = 4; ctx.setLineDash([6, 6]); rr(ctx, 280, -210, 100, 120, 4); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#fbf8f1'; ctx.beginPath(); ctx.arc(330, -150, 30, 0, TAU); ctx.fill();
  const L = [['Santa', 74], ["Santa's Grotto", 66], ['Reindeerland', 66], ['XM4 5HQ', 62]];
  L.forEach(([t, s], i) => { const kk = clamp(k * 4 - i); if (kk <= 0) return; ctx.globalAlpha = kk; label(ctx, -330, -40 + i * 78, t, s, '#2a3a8a', 'left'); });
  ctx.restore();
}
// ---------------------------------------------------------------- the antler year: two rows (boys, girls), Jan..Dec, antlers on or off; a line on Christmas Eve
function antler(ctx, x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sx * s * 0.15, y); ctx.quadraticCurveTo(x + sx * s * 0.6, y - s * 0.4, x + sx * s * 0.35, y - s * 1.0); ctx.moveTo(x + sx * s * 0.42, y - s * 0.4); ctx.lineTo(x + sx * s * 0.75, y - s * 0.55); ctx.moveTo(x + sx * s * 0.42, y - s * 0.72); ctx.lineTo(x + sx * s * 0.7, y - s * 0.95); ctx.stroke(); } ctx.restore(); }
function deerHead(ctx, x, y, s, ant = 1) { ctx.save(); ctx.fillStyle = '#8a6a4a'; ctx.strokeStyle = INK; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.ellipse(x, y, s * 0.3, s * 0.36, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a1a14'; ctx.beginPath(); ctx.arc(x, y + s * 0.3, s * 0.09, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x - s * 0.11, y - s * 0.05, s * 0.04, 0, TAU); ctx.arc(x + s * 0.11, y - s * 0.05, s * 0.04, 0, TAU); ctx.fill(); ctx.restore(); antler(ctx, x, y - s * 0.3, s * 0.8, ant); }
export function antlerYear(ctx, p, k, o = {}) {
  if (!board(ctx, 960, 500, 1500, 640, p)) return;
  const e = pop(p); ctx.save(); ctx.translate(960, 500); ctx.scale(e, e);
  const M = 'JFMAMJJASOND', x0 = -560, dx = 98, rows = [['Male', -110, (m) => m >= 4 && m < 10.6], ['Female', 140, (m) => m >= 5.5 || m < 4.5]];
  for (let i = 0; i < 12; i++) label(ctx, x0 + i * dx + dx / 2, -240, M[i], 44, '#6a5a4a', 'center', 'Montserrat', 900);
  label(ctx, -600, -190, 'Antlers on', 40, '#6a5a4a', 'left');
  rows.forEach(([name, y, on], r) => {
    const kk = clamp(k * 2 - r * 0.8);
    label(ctx, -690, y + 20, name, 52, INK, 'right', 'Montserrat', 900);
    for (let i = 0; i < 12; i++) { const m = i + 0.5, has = on(m), a = clamp(kk * 14 - i); if (a <= 0) continue;
      ctx.globalAlpha = a; ctx.fillStyle = has ? 'rgba(78,154,98,0.22)' : 'rgba(201,71,58,0.12)'; rr(ctx, x0 + i * dx + 6, y - 70, dx - 12, 140, 12); ctx.fill();
      if (has) antler(ctx, x0 + i * dx + dx / 2, y + 40, 60); else { ctx.strokeStyle = 'rgba(201,71,58,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + i * dx + 34, y - 10); ctx.lineTo(x0 + i * dx + dx - 34, y + 30); ctx.stroke(); }
      ctx.globalAlpha = 1; }
  });
  // Christmas Eve line (late December)
  const ce = clamp((k - 0.75) / 0.25); if (ce > 0) { const x = x0 + 11.78 * dx; ctx.globalAlpha = ce; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(x, -210); ctx.lineTo(x, 250); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, x - 10, 300, 'Christmas Eve', 50, RED, 'right'); ctx.globalAlpha = 1; }
  ctx.restore();
}
// ---------------------------------------------------------------- the microscope view: a round lens of nose tissue; vessels grow with k; bar compare with a human nose
export function microscope(ctx, x, y, R, p, k, T = 0) {
  if (p <= 0) return; const e = pop(p);
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#1a1a1e'; ctx.beginPath(); ctx.arc(0, 0, R + 34, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
  ctx.fillStyle = '#f2d6c8'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  const r = mulberry(14); for (let i = 0; i < 70; i++) { ctx.fillStyle = 'rgba(200,150,140,0.35)'; ctx.beginPath(); ctx.ellipse((r() - 0.5) * 2 * R, (r() - 0.5) * 2 * R, 20 + r() * 30, 12 + r() * 16, r() * 3, 0, TAU); ctx.fill(); }
  const n = Math.floor(26 * clamp(k)); ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = r() * TAU, x0 = (r() - 0.5) * 2 * R, y0 = (r() - 0.5) * 2 * R; if (i >= n) continue; ctx.strokeStyle = i % 3 ? '#c8202a' : '#9a1520'; ctx.lineWidth = 8 + r() * 8;
    ctx.beginPath(); ctx.moveTo(x0, y0); let px = x0, py = y0, aa = a; for (let j = 0; j < 7; j++) { aa += (r() - 0.5) * 1.2; px += Math.cos(aa) * 40; py += Math.sin(aa) * 40; ctx.lineTo(px, py); } ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(-R * 0.25, -R * 0.25, R * 0.75, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
}
export function barsCompare(ctx, x, y, p, k, o = {}) {
  if (!board(ctx, x, y, 620, 360, p, { rot: 0.02 })) return;
  const e = pop(p); ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  label(ctx, 0, -120, o.title || 'Blood vessels', 50, INK, 'center', 'Montserrat', 900);
  const rows = o.rows || [['Human nose', 1.0, '#9a8a7a'], ['Reindeer nose', 1.25, RED]];
  rows.forEach(([n, v, c], i) => { const w = 360 * v * E.out3(clamp(k * 1.6 - i * 0.5)); ctx.fillStyle = c; rr(ctx, -230, -60 + i * 110, Math.max(8, w * 0.75), 64, 12); ctx.fill(); label(ctx, -235, -72 + i * 110, n, 38, '#5a4a3a', 'left'); });
  if (k > 0.8) { ctx.globalAlpha = clamp((k - 0.8) / 0.2); label(ctx, 140, 140, o.plus || 'about +25%', 56, RED, 'center', 'Caveat', 700); }
  ctx.restore();
}
// ---------------------------------------------------------------- the North Pole cutaway: sky, a thin crust of ice, about 4 km of ocean, the sea floor
export function iceCut(ctx, p, k, T = 0) {
  if (p <= 0) return; const a = clamp(p / 0.4);
  ctx.save(); ctx.globalAlpha = a;
  const top = 300, ice = 26, floor = 980;
  let g = ctx.createLinearGradient(0, 0, 0, top); g.addColorStop(0, '#7fa6d8'); g.addColorStop(1, '#dfe8f4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, top);
  g = ctx.createLinearGradient(0, top, 0, floor); g.addColorStop(0, '#2f6aa8'); g.addColorStop(1, '#0a1a3a'); ctx.fillStyle = g; ctx.fillRect(0, top + ice, W, floor - top - ice);
  ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(0, floor); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, floor - 20 - Math.sin(x * 0.01) * 18 - Math.sin(x * 0.033) * 10); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  ctx.fillStyle = '#f4f8fc'; ctx.fillRect(0, top, W, ice); ctx.fillStyle = '#c8dcf0'; for (let x = 0; x < W; x += 140) { ctx.beginPath(); ctx.moveTo(x, top + ice); ctx.lineTo(x + 70, top + ice + 16); ctx.lineTo(x + 140, top + ice); ctx.fill(); }
  // a tiny workshop on the ice, and the flag
  ctx.fillStyle = '#8a4a2a'; ctx.fillRect(1250, top - 60, 90, 60); ctx.fillStyle = '#f6f8fb'; ctx.beginPath(); ctx.moveTo(1240, top - 58); ctx.lineTo(1295, top - 96); ctx.lineTo(1350, top - 58); ctx.fill(); ctx.fillStyle = '#ffd27a'; ctx.fillRect(1268, top - 44, 20, 18);
  ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1440, top); ctx.lineTo(1440, top - 110); ctx.stroke(); ctx.fillStyle = RED; ctx.fillRect(1442, top - 110, 50, 30);
  // labels: ice (k > 0.2), depth arrow (k > 0.5)
  const k1 = clamp((k - 0.1) / 0.25), k2 = clamp((k - 0.45) / 0.3);
  if (k1 > 0) { ctx.globalAlpha = a * k1; tag(ctx, 520, top - 70, 'Sea ice: a few metres thick', 'fact', 1, { rot: -0.02 }); }
  if (k2 > 0) { ctx.globalAlpha = a; ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 8; const yb = lerp(top + ice + 10, floor - 40, E.out3(k2)); ctx.beginPath(); ctx.moveTo(820, top + ice + 10); ctx.lineTo(820, yb); ctx.stroke();
    ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.moveTo(800, yb - 10); ctx.lineTo(840, yb - 10); ctx.lineTo(820, yb + 20); ctx.fill();
    if (k2 > 0.7) { ctx.globalAlpha = a * clamp((k2 - 0.7) / 0.3); label(ctx, 870, 680, 'about 4 km of ocean', 76, '#fffdf7', 'left'); } }
  // fish and bubbles
  ctx.globalAlpha = a * 0.5; const r = mulberry(5); for (let i = 0; i < 14; i++) { const fx = (r() * W + T * 40 * (r() < 0.5 ? 1 : -1)) % W, fy = 420 + r() * 480; ctx.fillStyle = '#9fc8ef'; ctx.beginPath(); ctx.ellipse((fx + W) % W, fy, 16, 7, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// ---------------------------------------------------------------- the Arctic from above: the pole, Greenland, the workshop drifting (k 0..1)
export function arcticMap(ctx, x, y, R, p, k) {
  if (p <= 0) return; const e = pop(p);
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.fillStyle = '#2f6aa8'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
  ctx.fillStyle = '#eef3f8'; ctx.beginPath(); ctx.ellipse(-20, -10, R * 0.62, R * 0.55, 0.3, 0, TAU); ctx.fill();          // the ice pack
  ctx.fillStyle = '#7a9a5a'; ctx.beginPath(); ctx.moveTo(R * 0.15, R * 0.35); ctx.quadraticCurveTo(R * 0.6, R * 0.2, R * 0.7, R * 0.55); ctx.quadraticCurveTo(R * 0.55, R * 1.0, R * 0.2, R * 0.95); ctx.quadraticCurveTo(R * 0.05, R * 0.6, R * 0.15, R * 0.35); ctx.fill();   // Greenland
  ctx.fillStyle = '#e9eef4'; ctx.beginPath(); ctx.moveTo(R * 0.25, R * 0.45); ctx.quadraticCurveTo(R * 0.55, R * 0.35, R * 0.6, R * 0.6); ctx.quadraticCurveTo(R * 0.45, R * 0.85, R * 0.28, R * 0.8); ctx.fill();
  ctx.fillStyle = '#6a8a4a'; ctx.beginPath(); ctx.ellipse(-R * 0.9, R * 0.2, R * 0.4, R * 0.9, 0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(R * 0.2, -R * 0.95, R * 0.9, R * 0.3, 0, 0, TAU); ctx.fill();
  ctx.restore();
  label(ctx, R * 0.42, R * 0.7, 'Greenland', 40, INK, 'center', 'Montserrat', 900);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); label(ctx, 0, -24, 'North Pole', 38, INK, 'center', 'Montserrat', 900);
  // the workshop: from the pole towards Greenland, with a dotted trail
  const wx = lerp(0, R * 0.3, E.io2(k)), wy = lerp(0, R * 0.25, E.io2(k));
  ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#8a4a2a'; ctx.fillRect(wx - 18, wy - 14, 36, 28); ctx.fillStyle = '#f6f8fb'; ctx.beginPath(); ctx.moveTo(wx - 24, wy - 12); ctx.lineTo(wx, wy - 34); ctx.lineTo(wx + 24, wy - 12); ctx.fill();
  ctx.restore();
}
// ---------------------------------------------------------------- the naughty and nice list: a long paper scroll with two columns, your name ringed
export function theList(ctx, x, y, p, k, o = {}) {
  if (p <= 0) return; const e = pop(p), h = 120 + 760 * E.out3(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.025); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#f6ecd6'; ctx.fillRect(-330, -420, 660, h); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#c9a77a'; rr(ctx, -360, -450, 720, 50, 25); ctx.fill(); rr(ctx, -360, -440 + h, 720, 50, 25); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(-330, -400, 660, h - 20); ctx.clip();
  label(ctx, -160, -330, 'Naughty', 64, RED, 'center', 'Caveat', 700); label(ctx, 160, -330, 'Nice', 64, GREEN, 'center', 'Caveat', 700);
  ctx.strokeStyle = 'rgba(80,60,40,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -370); ctx.lineTo(0, 460); ctx.stroke();
  const names = ['Amy', 'Josh', 'Priya', 'Leo', 'Sam', 'Mia', 'Noah', 'Ella', 'Jack', 'Zara', 'Ben', 'Ruby'], r = mulberry(4);
  names.forEach((n, i) => { const yy = -250 + i * 56; label(ctx, r() < 0.2 ? -160 : 160, yy, n, 46, '#2a3a6a'); });
  const yy = -250 + 12 * 56; label(ctx, 160, yy, o.name || 'You', 52, '#2a3a6a');
  ctx.restore();
  if (o.ring > 0) ring(ctx, 160, yy - 16, 110, 50, o.ring);
  if (o.mark > 0) { ctx.globalAlpha = clamp(o.mark); label(ctx, 280, yy + 2, '?', 64, RED, 'center', 'Caveat', 700); ctx.globalAlpha = 1; }
  ctx.restore();
}
// ---------------------------------------------------------------- a stylised world map (Pacific in the middle) and the midnight line sweeping west
const LAND = [   // rough outlines, [lon east 0..360, lat]
  [[350, 36], [10, 44], [30, 46], [40, 60], [60, 70], [100, 76], [140, 72], [180, 68], [190, 64], [160, 60], [140, 50], [130, 40], [122, 30], [108, 20], [100, 12], [95, 18], [80, 10], [72, 22], [58, 25], [50, 30], [36, 36], [28, 40], [12, 38], [0, 44], [352, 44]],   // Eurasia
  [[343, 15], [352, 32], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -30], [20, -35], [12, -18], [9, 0], [355, 5]],   // Africa
  [[114, -22], [130, -12], [143, -11], [153, -27], [145, -38], [130, -32], [115, -34]],   // Australia
  [[192, 66], [200, 71], [235, 70], [265, 70], [290, 62], [300, 48], [285, 40], [278, 30], [262, 30], [255, 20], [265, 16], [278, 8], [282, 10], [270, 22], [258, 30], [248, 32], [236, 40], [232, 50], [210, 58], [195, 60]],   // North America
  [[282, 10], [290, 12], [310, 6], [325, -6], [318, -22], [300, -38], [292, -54], [286, -48], [288, -30], [280, -16], [279, -2]],   // South America
  [[300, 60], [315, 60], [340, 70], [330, 82], [300, 80], [290, 74]],   // Greenland
];
export function worldMap(ctx, x, y, w, p, o = {}) {
  if (p <= 0) return; const e = pop(p), h = w / 2;
  const X = (lon) => (((lon - 30) % 360 + 360) % 360) / 360 * w - w / 2, Y = (lat) => -lat / 90 * h / 2 * 1.15;
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.fillStyle = '#2f6aa8'; rr(ctx, -w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 26); ctx.clip();
  ctx.fillStyle = '#7fb27a'; for (const poly of LAND) { ctx.beginPath(); let prev = null; for (const [lo, la] of poly) { const px = X(lo), py = Y(la); if (prev !== null && Math.abs(px - prev) > w / 2) { ctx.fill(); ctx.beginPath(); } ctx.lineTo(px, py); prev = px; } ctx.closePath(); ctx.fill(); }
  // the night side and the midnight line
  if (o.mid !== undefined) {
    const mx = X(o.mid);
    if (o.night) { ctx.fillStyle = 'rgba(10,15,40,0.45)'; ctx.fillRect(mx, -h / 2, w / 2, h); if (mx + w / 2 > w / 2) ctx.fillRect(mx - w, -h / 2, w / 2, h); }
    ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(mx, -h / 2); ctx.lineTo(mx, h / 2); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, mx, -h / 2 + 50, 'midnight', 42, GOLD, 'center', 'Montserrat', 900);
  }
  if (o.lit) { const r = mulberry(9); for (const poly of LAND) for (let i = 0; i < 26; i++) { const a = poly[Math.floor(r() * poly.length)], b = poly[Math.floor(r() * poly.length)], u = r(); const lo = lerp(a[0], b[0], u), la = lerp(a[1], b[1], u);
    const px = X(lo), py = Y(la); if (Math.abs(X(a[0]) - X(b[0])) > w / 2) continue; const tw = 0.6 + 0.4 * Math.sin((o.T || 0) * 3 + i); ctx.globalAlpha = o.lit * tw; ctx.fillStyle = '#ffe69a'; ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
  ctx.restore();
  if (o.island > 0) { const ix = X(202.6), iy = Y(1.9); ring(ctx, ix, iy, 50, 50, o.island, GOLD); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(ix, iy, 10, 0, TAU); ctx.fill();
    if (o.island > 0.5) { ctx.globalAlpha = clamp((o.island - 0.5) * 2); tag(ctx, ix + 40, iy + 120, 'Christmas Island', 'fact', 1, { rot: 0.03 }); ctx.globalAlpha = 1; } }
  ctx.restore();
}
// ---------------------------------------------------------------- the radar scope with a blip (the sleigh)
export function radar(ctx, x, y, R, p, T, o = {}) {
  if (p <= 0) return; const e = pop(p);
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fillStyle = '#2a2d33'; ctx.beginPath(); ctx.arc(0, 0, R + 40, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#062014'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(90,255,140,0.35)'; ctx.lineWidth = 3; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(0, 0, R * i / 3, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
  const a = T * 2.2; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
  for (let i = 0; i < 24; i++) { ctx.fillStyle = `rgba(90,255,140,${0.22 * (1 - i / 24)})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a - i * 0.04 - 0.04, a - i * 0.04); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const bx = Math.cos(o.ba ?? -0.6) * R * 0.55, by = Math.sin(o.ba ?? -0.6) * R * 0.55, since = ((a - (o.ba ?? -0.6)) % TAU + TAU) % TAU, glow = Math.exp(-since * 1.2);
  ctx.fillStyle = `rgba(160,255,180,${0.4 + 0.6 * glow})`; ctx.beginPath(); ctx.arc(bx, by, 12 + 10 * glow, 0, TAU); ctx.fill();
  if (o.label) { ctx.globalAlpha = 0.6 + 0.4 * glow; label(ctx, bx + 26, by - 20, o.label, 34, '#a0ffb4', 'left', 'Montserrat', 900); ctx.globalAlpha = 1; }
  ctx.restore();
}
// ---------------------------------------------------------------- an old telephone (red for the hotline), ringing r 0..1
export function phone(ctx, x, y, s, p, o = {}) {
  if (p <= 0) return; const e = pop(p), rg_ = o.ring ? Math.sin((o.T || 0) * 40) * 0.06 * o.ring : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * e, s * e); ctx.rotate(rg_);
  const col = o.col || '#2a2a2e';
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-120, 70); ctx.lineTo(-90, -30); ctx.lineTo(90, -30); ctx.lineTo(120, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-140, -50); ctx.quadraticCurveTo(0, -110, 140, -50); ctx.lineTo(120, -30); ctx.quadraticCurveTo(0, -80, -120, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 130, -52, 34, 24, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#e9e2d0'; ctx.beginPath(); ctx.arc(0, 22, 42, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; for (let i = 0; i < 10; i++) { const a = -Math.PI * 0.9 + i * 0.17 * Math.PI; ctx.beginPath(); ctx.arc(Math.cos(a) * 28, 22 + Math.sin(a) * 28, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
  if (o.ring > 0) { ctx.save(); ctx.strokeStyle = o.col || INK; ctx.lineWidth = 6 * s; ctx.globalAlpha = o.ring; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + sx * 150 * s, y - 70 * s, (30 + i * 22) * s, sx > 0 ? -0.8 : Math.PI - 0.0, sx > 0 ? 0.0 : Math.PI + 0.8); ctx.stroke(); } ctx.restore(); }
}
// ---------------------------------------------------------------- a big counter: a number that rolls up to its value, with a label under it
export function counter(ctx, x, y, val, k, p, o = {}) {
  if (p <= 0) return; const e = pop(p), v = Math.round(val * E.out3(clamp(k)));
  const txt = (o.pre || '') + v.toLocaleString('en-GB') + (o.post || '');
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e); ctx.rotate(o.rot ?? -0.03); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const size = o.size || 170; ctx.font = `900 ${size}px Rubik, Montserrat`; ctx.lineWidth = size * 0.14; ctx.strokeStyle = '#120c08'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = o.col || GOLD; ctx.fillText(txt, 0, 0);
  if (o.sub) { ctx.font = `800 ${o.subSize || 60}px Montserrat`; ctx.lineWidth = 12; ctx.strokeText(o.sub, 0, size * 0.62); ctx.fillStyle = '#fffdf7'; ctx.fillText(o.sub, 0, size * 0.62); }
  ctx.restore();
}
// a field of tiny icons that fills in (k 0..1): n icons in a grid inside a box
export function iconField(ctx, x, y, w, h, n, k, doo, o = {}) {
  const cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows, m = Math.floor(n * clamp(k)), r = mulberry(o.seed || 3);
  for (let i = 0; i < n; i++) { const c = i % cols, rr_ = Math.floor(i / cols); const jit = r(); if (i >= m) continue; ctx.save(); ctx.translate(x - w / 2 + (c + 0.5) * cw, y - h / 2 + (rr_ + 0.5) * ch); const s = Math.min(cw, ch) * 0.9 * (o.s || 1) * E.outBack(clamp((k * n - i) / 6)); ctx.rotate((jit - 0.5) * 0.3); DOO[doo](ctx, s, 1, i); ctx.restore(); }
}
// a thermometer with a temperature (for 30 degrees) and a sun
export function hotDay(ctx, x, y, p, T) {
  if (p <= 0) return; const e = pop(p); ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = '#E0A93A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + T * 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 92, Math.sin(a) * 92); ctx.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); ctx.stroke(); }
  ctx.font = '900 64px Montserrat'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText('30°C', 0, 210); ctx.fillStyle = '#fffdf7'; ctx.fillText('30°C', 0, 210);
  ctx.restore();
}
// a card machine (2D), DECLINED or TAP
export function machine2d(ctx, x, y, s, declined, p) {
  if (p <= 0) return; const k = E.outBack(clamp(p / 0.35));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.fillStyle = '#2a2d33'; rr(ctx, -60, -110, 120, 220, 20); ctx.fill();
  ctx.fillStyle = declined ? '#3a0f12' : '#0f2a1f'; rr(ctx, -46, -94, 92, 76, 8); ctx.fill();
  ctx.fillStyle = declined ? '#ff6a5a' : '#7dff9a'; ctx.font = `900 ${declined ? 17 : 22}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(declined ? 'DECLINED' : 'TAP', 0, -56);
  ctx.fillStyle = '#d8d4cc'; for (let i = 0; i < 12; i++) { rr(ctx, -38 + (i % 3) * 28, -4 + Math.floor(i / 3) * 26, 20, 16, 4); ctx.fill(); }
  ctx.restore();
}
// snow falling over the frame (2D)
export function snowfall(ctx, T, a = 1, n = 90, seed = 7) {
  if (a <= 0) return; const r = mulberry(seed); ctx.save(); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const sp = 40 + r() * 70, x0 = r() * W, y0 = r() * H, sz = 2 + r() * 4; const y = (y0 + T * sp) % (H + 20) - 10, x = x0 + Math.sin(T * 0.8 + i) * 20; ctx.globalAlpha = a * (0.4 + 0.5 * r()); ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill(); }
  ctx.restore();
}
