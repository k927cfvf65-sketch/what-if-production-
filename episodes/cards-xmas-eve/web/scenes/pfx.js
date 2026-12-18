// Feel No Pain: 2D explainer drawings over the 3D picture. Every function draws at a progress p (0..1+) so it can grow in.
import * as F from './fx2d.js';
export const INK = '#2A1D14', CREAM = '#fbf8f1', RED = '#C9473A', BLUE = '#4F86C6', GREEN = '#4E9A62', AMBER = '#E0A93A';
const pop = (p) => E.outBack(clamp(p / 0.4));

// ---------------------------------------------------------------- the stage card: "MONTH 6 / First teeth" on a torn paper strip
export function stageCard(ctx, p, big, sub, o = {}) {
  if (p <= 0) return;
  const out = clamp(o.out ?? 0), e = E.outBack(clamp(p / 0.5)), x = (o.x ?? 960) + E.in3(out) * 1400, y = o.y ?? 470;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); ctx.scale(e, e);
  ctx.font = '900 150px Montserrat'; const bw = ctx.measureText(big).width;
  ctx.font = '700 84px Caveat'; const sw = ctx.measureText(sub).width;
  const w = Math.max(bw, sw) + 140, h = 300;
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.fillStyle = CREAM; ctx.beginPath(); const r = mulberry(strHash(big));
  ctx.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 24; i++) ctx.lineTo(-w / 2 + i * w / 24, -h / 2 + (r() - 0.5) * 12);
  for (let i = 0; i <= 24; i++) ctx.lineTo(w / 2 - i * w / 24, h / 2 + (r() - 0.5) * 12); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = o.col || RED; ctx.fillRect(-w / 2, -h / 2 + 6, 18, h - 12);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK; ctx.font = '900 150px Montserrat'; ctx.fillText(big, 0, 20);
  const k = clamp((p - 0.25) / 0.4);
  if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = o.col || RED; ctx.font = '700 84px Caveat'; ctx.fillText(sub, 0, 112); }
  ctx.restore();
}

// ---------------------------------------------------------------- the alarm lamp (the story's motif): a red dome on a box, a wire to a plug
// on 0..1 lit, plugged 0..1 (0 = the wire hangs loose, cut)
export function alarmLamp(ctx, x, y, s, p, o = {}) {
  if (p <= 0) return;
  const on = clamp(o.on ?? 0), plug = clamp(o.plug ?? 1), T = o.T || 0, sc = pop(p) * s;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // wire: from the box to the right, to a socket (or hanging loose)
  ctx.strokeStyle = INK; ctx.lineWidth = 9;
  const ex = lerp(150, 250, plug), ey = lerp(210, 120, plug);
  ctx.beginPath(); ctx.moveTo(90, 90); ctx.bezierCurveTo(170, 100, lerp(150, 220, plug), lerp(220, 140, plug), ex, ey); ctx.stroke();
  ctx.fillStyle = '#efe6d6'; ctx.lineWidth = 6; rr(ctx, 250, 80, 90, 90, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.fillRect(275, 110, 10, 24); ctx.fillRect(305, 110, 10, 24);
  ctx.fillStyle = '#8a8e96'; rr(ctx, ex - 22, ey - 16, 30, 32, 6); ctx.fill(); ctx.stroke();
  if (plug < 0.5) { ctx.strokeStyle = AMBER; ctx.lineWidth = 4; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(ex + 12, ey); ctx.lineTo(ex + 12 + Math.cos(a) * 18, ey + Math.sin(a) * 18); ctx.stroke(); } }
  // box and dome
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.fillStyle = '#3a3e45'; rr(ctx, -110, 40, 220, 100, 18); ctx.fill(); ctx.stroke();
  if (on > 0) { const g = rg(ctx, 0, -10, 0, 260 * on, [[0, 'rgba(255,80,50,0.55)'], [1, 'rgba(255,80,50,0)']]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -10, 260 * on, 0, TAU); ctx.fill(); }
  ctx.fillStyle = on > 0 ? `rgb(${Math.round(lerp(120, 255, on))},${Math.round(lerp(40, 90, on))},${Math.round(lerp(40, 60, on))})` : '#7a3a34';
  ctx.beginPath(); ctx.moveTo(-90, 40); ctx.bezierCurveTo(-90, -110, 90, -110, 90, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-38, -28, 14, 30, -0.5, 0, TAU); ctx.fill();
  if (on > 0.5) { ctx.strokeStyle = `rgba(255,120,80,${on})`; ctx.lineWidth = 7; for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + i * 0.175), r0 = 120 + Math.sin(T * 9 + i) * 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, -10 + Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + 40), -10 + Math.sin(a) * (r0 + 40)); ctx.stroke(); } }
  if (o.label) { ctx.fillStyle = '#fffdf7'; ctx.font = '900 40px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(o.label, 0, 106); }
  ctx.restore();
}

// ---------------------------------------------------------------- an ankle joint X-ray: shin and foot bones, k = wear 0..1, cracks
export function ankleXray(ctx, x, y, s, p, o = {}) {
  if (p <= 0) return;
  const wear = clamp(o.wear ?? 0), a = clamp(p / 0.4);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = '#0d1620'; rr(ctx, -230, -300, 460, 600, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(140,190,230,0.35)'; ctx.lineWidth = 3; rr(ctx, -230, -300, 460, 600, 22); ctx.stroke();
  const bone = (fn) => { ctx.fillStyle = 'rgba(225,238,248,0.86)'; ctx.beginPath(); fn(); ctx.fill(); };
  const r = mulberry(5), j = (v) => v + (r() - 0.5) * 26 * wear;
  // shin bone (tibia) down to the joint, the thin fibula beside it
  bone(() => { ctx.moveTo(-70, -300); ctx.lineTo(60, -300); ctx.lineTo(j(70), -60); ctx.quadraticCurveTo(j(110), 0, j(95), 30); ctx.lineTo(j(-95), 30); ctx.quadraticCurveTo(j(-115), -10, j(-75), -60); ctx.closePath(); });
  bone(() => { ctx.moveTo(95, -300); ctx.lineTo(125, -300); ctx.lineTo(j(140), 20); ctx.lineTo(j(112), 40); ctx.lineTo(j(100), -40); ctx.closePath(); });
  // the ankle bone (talus) and heel, the foot running right
  const gap = lerp(16, 3, wear);
  bone(() => { ctx.ellipse(0, 30 + gap + 46, j(105), lerp(48, 34, wear), 0, Math.PI, TAU); ctx.lineTo(j(110), 120); ctx.lineTo(j(-110), 120); ctx.closePath(); });
  bone(() => { ctx.moveTo(-150, 140); ctx.quadraticCurveTo(-170, 230, -60, 230); ctx.lineTo(200, 200); ctx.lineTo(215, 150); ctx.lineTo(20, 128); ctx.closePath(); });
  // wear: rough edges, bone chips, a crack line
  if (wear > 0.15) {
    ctx.fillStyle = 'rgba(225,238,248,0.8)'; const r2 = mulberry(11);
    for (let i = 0; i < Math.floor(wear * 9); i++) { ctx.beginPath(); ctx.arc(-120 + r2() * 240, 40 + r2() * 60, 4 + r2() * 7, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(13,22,32,0.95)'; ctx.lineWidth = 4;
    F.pathK(ctx, [[-60, -40], [-30, -10], [-44, 10], [-10, 28]], clamp((wear - 0.2) * 2));
    F.pathK(ctx, [[40, 130], [70, 170], [52, 200], [90, 226]], clamp((wear - 0.45) * 2.5));
  }
  if (o.label) { ctx.fillStyle = 'rgba(200,225,245,0.9)'; ctx.font = '800 30px Inter'; ctx.textAlign = 'left'; ctx.fillText(o.label, -205, 274); }
  ctx.restore();
}
// a shin X-ray with a fresh break (k) and older healed breaks (h: 0..1, shown as thick bumps)
export function shinXray(x, w, h, k = 1, healed = 0) {
  const cx = w / 2;
  x.fillStyle = 'rgba(225,238,248,0.88)';
  x.beginPath(); x.moveTo(cx - 70, 30); x.lineTo(cx + 60, 30); x.lineTo(cx + 54, h - 120); x.quadraticCurveTo(cx + 110, h - 60, cx + 90, h - 30); x.lineTo(cx - 100, h - 30); x.quadraticCurveTo(cx - 116, h - 70, cx - 62, h - 120); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(cx + 92, 30); x.lineTo(cx + 120, 30); x.lineTo(cx + 132, h - 50); x.lineTo(cx + 106, h - 40); x.closePath(); x.fill();
  if (healed > 0) { x.globalAlpha = healed; for (const yy of [h * 0.26, h * 0.68]) { x.beginPath(); x.ellipse(cx - 4, yy, 86, 22, 0.08, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  if (k > 0) { x.strokeStyle = '#0d1620'; x.lineWidth = 7; x.lineJoin = 'round'; F.pathK(x, [[cx - 72, h * 0.47], [cx - 30, h * 0.44], [cx - 10, h * 0.5], [cx + 22, h * 0.45], [cx + 60, h * 0.49]], k); }
}

// ---------------------------------------------------------------- a pale paper board filling part of the screen (for diagrams)
export function board(ctx, x, y, w, h, p, o = {}) {
  if (p <= 0) return false;
  const e = E.outBack(clamp(p / 0.45));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
  ctx.fillStyle = o.fill || CREAM; rr(ctx, -w / 2, -h / 2, w, h, 18); ctx.fill(); ctx.shadowColor = 'transparent';
  if (o.title) { ctx.fillStyle = o.tcol || RED; ctx.font = '700 58px Caveat'; ctx.textAlign = 'left'; ctx.fillText(o.title, -w / 2 + 36, -h / 2 + 66); }
  return true;                             // caller draws in board space, then ctx.restore()
}
export const label = (ctx, x, y, text, size = 46, col = INK, align = 'center', font = 'Caveat', wt = 700) => { ctx.fillStyle = col; ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = align; ctx.fillText(text, x, y); };

// a nerve: a wavy line from a to b drawn to k, with a pulse dot travelling at u (0..1, or <0 for none)
export function nerve(ctx, pts, k, u = -1, col = AMBER, w = 8) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; F.pathK(ctx, pts, k);
  if (u >= 0 && u <= 1) {
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let rem = L * u, i = 1; while (i < pts.length - 1 && rem > seg[i - 1]) { rem -= seg[i - 1]; i++; }
    const f = clamp(rem / seg[i - 1]), px = lerp(pts[i - 1][0], pts[i][0], f), py = lerp(pts[i - 1][1], pts[i][1], f);
    const g = rg(ctx, px, py, 0, 34, [[0, 'rgba(255,240,180,1)'], [0.4, 'rgba(255,170,60,0.7)'], [1, 'rgba(255,120,40,0)']]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 34, 0, TAU); ctx.fill();
  }
}

// ---------------------------------------------------------------- a body outline (front), used for nerve maps and the dashboard
export function bodyOutline(ctx, x, y, s, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(p / 0.3) * (o.a ?? 1);
  ctx.fillStyle = o.fill || '#f3e6cf'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, -300, 70, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -232); ctx.lineTo(-110, -210); ctx.quadraticCurveTo(-140, -200, -150, -160); ctx.lineTo(-190, 20); ctx.lineTo(-160, 30); ctx.lineTo(-115, -110);
  ctx.lineTo(-105, 40); ctx.lineTo(-95, 300); ctx.lineTo(-30, 300); ctx.lineTo(0, 80); ctx.lineTo(30, 300); ctx.lineTo(95, 300); ctx.lineTo(105, 40);
  ctx.lineTo(115, -110); ctx.lineTo(160, 30); ctx.lineTo(190, 20); ctx.lineTo(150, -160); ctx.quadraticCurveTo(140, -200, 110, -210); ctx.lineTo(30, -232); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}
