// This episode's signature 2D effects: the glowing gold zero, numbers whose added zeros show in gold, the 24-hour ring,
// and small helpers shared by every section (head points, thought bubbles, the zero sound).
import { toScreen, worldOf, sfx } from '../common.js';
import * as F from './fx2d.js';

export const GOLD = '#F2B53A', GOLD_HI = '#FFE6A0', INK = '#2A1D14';

// screen point just above a person's head / at an offset from the head centre (call inside over(), after the render)
export const headTop = (P, up = 0.36) => toScreen(worldOf(P.headG, [0, up, 0]));
export const headAt = (P, off = [0, 0, 0]) => toScreen(worldOf(P.headG, off));
export const think = (ctx, P, content, p, o = {}) => F.bubbleAt(ctx, headTop(P, o.up ?? 0.36), content, p, o);
// YOU thinking "zero": a thought bubble holding the gold zero
// a line shown as a speech bubble (TIMELINE.bubbles: no recording). Draws the bubble of this shot from its start to the
// end of the shot, tail at the speaker's head. Returns the bubble's local start time (or null).
export function sayBubble(ctx, S, t, P, o = {}) {
  const b = (window.TIMELINE.bubbles || []).find(x => x.shot === S.id);
  if (!b) return null;
  const s0 = b.s - S.start - 0.1, sp = (typeof SPEAKERS !== 'undefined' && SPEAKERS[b.sp]) || {};
  F.speech(ctx, headAt(P, o.at || [0, 0.05, 0.3]), b.text, t - s0, { label: sp.label, col: sp.col, ...o });
  return s0;
}
export const thinkZero = (ctx, P, p, o = {}) => think(ctx, P, (c, R) => zero(c, 0, 4, R * 0.95, 1, { glow: 0.5 }), p, { r: 92, dx: 170, dy: -120, ...o });

// four-point sparkle
function star(ctx, x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr_ = i % 2 ? r * 0.28 : r; ctx.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// burst of sparkles round (x, y): p 0..1 over the burst's life
export function sparkles(ctx, x, y, s, p, seed = 1, n = 9) {
  if (p <= 0 || p >= 1) return;
  const r = mulberry(seed);
  ctx.save(); ctx.fillStyle = GOLD_HI; ctx.shadowColor = 'rgba(255,200,90,0.9)'; ctx.shadowBlur = 12;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = s * (0.5 + r() * 0.9) * E.out3(p), sz = s * (0.07 + r() * 0.08) * (1 - p) * (p < 0.15 ? p / 0.15 : 1);
    star(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, sz, a);
  }
  ctx.restore();
}
// the glowing zero, s px tall, centred on (x, y). p: appear 0..1 (pops in with sparkles). o.out: 0..1 bursts into sparkles
export function zero(ctx, x, y, s, p, o = {}) {
  if (p <= 0) return;
  const out = clamp(o.out || 0);
  if (out >= 1) return;
  const k = E.outBack(clamp(p / 0.45)) * (1 + out * 0.35), a = (o.a ?? 1) * (1 - E.in2(out));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.globalAlpha = a; ctx.scale(k, k);
  const gl = o.glow ?? 1, pulse = 1 + Math.sin((o.T ?? 0) * 3) * 0.04;
  if (gl > 0) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.85 * pulse);
    g.addColorStop(0, `rgba(255,214,120,${0.5 * gl})`); g.addColorStop(0.55, `rgba(255,190,80,${0.22 * gl})`); g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.85 * pulse, 0, TAU); ctx.fill();
  }
  const rx = s * 0.27, ry = s * 0.4;
  ctx.lineWidth = s * 0.25; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = s * 0.16; ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = s * 0.045; ctx.strokeStyle = GOLD_HI; ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 0.02, rx, ry, 0, Math.PI * 0.95, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
  if (o.spark !== false) sparkles(ctx, x, y, s, clamp(p / 0.9), o.seed ?? Math.round(x + y));
  if (out > 0) sparkles(ctx, x, y, s * 1.2, out, (o.seed ?? 7) + 3, 12);
}

// a number on a torn paper strip where the added zeros are gold: prefix + base + zeros + suffix.
// n: zeros shown; pNew: 0..1 the last zero popping in; o.off: 0..1 the last zero bursting away (taking it off)
export function zNum(ctx, x, y, base, n, p, o = {}) {
  if (p <= 0) return;
  const size = o.size || 110, pre = o.prefix || '', suf = o.suffix || '', pNew = o.pNew ?? 1, off = clamp(o.off || 0);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); const sc = E.outBack(clamp(p / 0.4)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Montserrat`;
  const wPre = ctx.measureText(pre + base).width, wZ = ctx.measureText('0').width, wSuf = ctx.measureText(suf).width;
  const nFull = o.width ?? n, tw = wPre + wZ * nFull + wSuf;
  if (o.paper !== false) {
    ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = '#FBF6EA';
    const r = mulberry(strHash(pre + base + suf)), w = tw + 80, h = size * 1.28;
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 12; i++) ctx.lineTo(-w / 2 + i * w / 12, -h / 2 + (r() - 0.5) * 8);
    for (let i = 0; i <= 12; i++) ctx.lineTo(w / 2 - i * w / 12, h / 2 + (r() - 0.5) * 8); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  }
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let cx = -tw / 2;
  ctx.fillStyle = o.col || INK; ctx.fillText(pre + base, cx, size * 0.04); cx += wPre;
  const zx = [];
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, k = last ? E.outBack(clamp(pNew / 0.45)) : 1, ka = last ? 1 - off : 1;
    zx.push(cx + wZ / 2);
    if (k > 0 && ka > 0) {
      ctx.save(); ctx.translate(cx + wZ / 2, size * 0.04); ctx.scale(k * (1 + off * 0.4), k * (1 + off * 0.4)); ctx.globalAlpha = ka;
      ctx.shadowColor = 'rgba(255,190,70,0.9)'; ctx.shadowBlur = 22; ctx.textAlign = 'center';
      ctx.lineWidth = size * 0.07; ctx.strokeStyle = INK; ctx.strokeText('0', 0, 0); ctx.shadowColor = 'transparent';
      ctx.fillStyle = GOLD; ctx.fillText('0', 0, 0); ctx.restore();
    }
    cx += wZ;
  }
  if (suf) { ctx.fillStyle = o.col || INK; ctx.textAlign = 'left'; ctx.fillText(suf, cx, size * 0.04); }
  if (o.under) { ctx.font = `800 ${Math.round(size * 0.26)}px Montserrat`; ctx.fillStyle = '#8a6a4a'; ctx.textAlign = 'center'; ctx.fillText(o.under, 0, size * 0.78); }
  ctx.restore();
  // sparkles on the newest zero (screen space)
  if (n > 0 && (pNew < 1 || off > 0)) {
    const lx = x + zx[n - 1] * sc * Math.cos(o.rot ?? -0.03), ly = y + zx[n - 1] * sc * Math.sin(o.rot ?? -0.03);
    if (pNew < 1) sparkles(ctx, lx, ly, size * 0.9, pNew, n * 13 + 1);
    if (off > 0) sparkles(ctx, lx, ly, size, off, n * 17 + 5, 12);
  }
}

// the day as a 24-segment ring: hours before `now` that were slept are grey with zzz; the rest glow gold
export function dayRing(ctx, x, y, R, p, now = 7, o = {}) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FBF6EA'; ctx.beginPath(); ctx.arc(0, 0, R * 1.18, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  const fill = clamp((p - 0.25) / 0.5) * 24, grey = clamp(o.grey ?? 1);
  for (let h = 0; h < 24; h++) {
    if (h >= fill) break;
    const a0 = -Math.PI / 2 + h / 24 * TAU + 0.025, a1 = -Math.PI / 2 + (h + 1) / 24 * TAU - 0.025, slept = h < now;
    ctx.fillStyle = slept ? `rgba(120,128,140,${0.35 + 0.5 * grey})` : GOLD;
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.arc(0, 0, R * 0.68, a1, a0, true); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * 0.68, 0, TAU); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${R * 0.2}px Montserrat`; ctx.fillText('24', 0, -R * 0.1); ctx.font = `800 ${R * 0.1}px Montserrat`; ctx.fillText('HOURS', 0, R * 0.1);
  ctx.font = `800 ${R * 0.085}px Montserrat`; ctx.fillStyle = '#6a5a4a';
  ctx.fillText('MIDNIGHT', 0, -R * 1.05);
  if (grey > 0 && fill > now) {
    ctx.globalAlpha = grey; ctx.font = `900 ${R * 0.16}px Nunito`; ctx.fillStyle = '#4a5260';
    const am = -Math.PI / 2 + now / 2 / 24 * TAU; ctx.fillText('z z z', Math.cos(am) * R * 1.45, Math.sin(am) * R * 1.32);
    ctx.globalAlpha = 1;
  }
  // the hand: points at `now`
  const ah = -Math.PI / 2 + (o.hand ?? now) / 24 * TAU;
  ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(Math.cos(ah) * R * 0.62, Math.sin(ah) * R * 0.62); ctx.lineTo(Math.cos(ah) * R * 1.08, Math.sin(ah) * R * 1.08); ctx.stroke();
  ctx.restore();
}

// the zero sound: a bright twinkle with a soft pop under it
export function zsfx(t, g = -24, seed = 1) { sfx('twinkle', t, g, { seed }); sfx('pop', t + 0.01, g - 6, { a: { f0: 600, f1: 1300, d: 0.07 } }); }
// a zero bursting off
export function zoffsfx(t, g = -26, seed = 2) { sfx('twinkle', t, g, { seed, a: { down: 1 } }); sfx('whoosh', t, g - 4, { a: { d: 0.3, lo: 800, hi: 6000 } }); }

// little drawings for sketch cards and bubbles
export const DOODLE = {
  eye: (c, s) => { c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = '#fffdf7'; c.beginPath(); c.moveTo(-s * 0.4, 0); c.quadraticCurveTo(0, -s * 0.36, s * 0.4, 0); c.quadraticCurveTo(0, s * 0.36, -s * 0.4, 0); c.fill(); c.stroke();
    c.fillStyle = '#6b4a2b'; c.beginPath(); c.arc(0, 0, s * 0.14, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, s * 0.07, 0, TAU); c.fill(); },
  snow: (c, s) => { c.strokeStyle = '#6a9ad0'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(Math.cos(a) * s * 0.2, Math.sin(a) * s * 0.2); c.lineTo(Math.cos(a) * s * 0.2 + Math.cos(a + sd * 0.8) * s * 0.1, Math.sin(a) * s * 0.2 + Math.sin(a + sd * 0.8) * s * 0.1); c.stroke(); } } },
  dance: (c, s) => { c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.fillStyle = INK;
    for (const [x, col] of [[-0.16, '#8FB39A'], [0.16, '#6d7a8c']]) { c.fillStyle = col; c.beginPath(); c.arc(x * s, -s * 0.24, s * 0.09, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x * s, -s * 0.15); c.lineTo(x * s, s * 0.12); c.lineTo(x * s - s * 0.08, s * 0.32); c.moveTo(x * s, s * 0.12); c.lineTo(x * s + s * 0.08, s * 0.32); c.stroke(); }
    c.beginPath(); c.moveTo(-s * 0.16, -s * 0.08); c.lineTo(s * 0.16, -s * 0.08); c.stroke(); F.note2d(c, s * 0.34, -s * 0.3, s / 260, 0.2, '#C9473A'); },
  old: (c, s) => { c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.fillStyle = '#efe1bf'; c.beginPath(); c.arc(0, -s * 0.22, s * 0.12, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fbf8f1'; c.beginPath(); c.ellipse(0, -s * 0.12, s * 0.09, s * 0.06, 0, 0, Math.PI); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -s * 0.1); c.quadraticCurveTo(-s * 0.04, s * 0.05, 0, s * 0.14); c.lineTo(-s * 0.08, s * 0.34); c.moveTo(0, s * 0.14); c.lineTo(s * 0.07, s * 0.34); c.stroke();
    c.strokeStyle = '#7a5a3a'; c.beginPath(); c.moveTo(s * 0.16, s * 0.34); c.lineTo(s * 0.16, -s * 0.02); c.quadraticCurveTo(s * 0.16, -s * 0.08, s * 0.1, -s * 0.06); c.stroke(); },
  car: (c, s) => F.ICON.car ? F.ICON.car(c, s) : null,
  cube: (c, s, k = 1) => { c.lineWidth = 5; c.strokeStyle = INK; c.fillStyle = '#e9c27a'; const a = s * 0.5, d = a * 0.4;
    c.beginPath(); c.rect(-a / 2, -a / 2 + d / 2, a, a); c.fill(); c.stroke(); c.fillStyle = '#f2d59a'; poly(c, [[-a / 2, -a / 2 + d / 2], [-a / 2 + d, -a / 2 - d / 2], [a / 2 + d, -a / 2 - d / 2], [a / 2, -a / 2 + d / 2]]); c.fill(); c.stroke();
    c.fillStyle = '#c99a4a'; poly(c, [[a / 2, -a / 2 + d / 2], [a / 2 + d, -a / 2 - d / 2], [a / 2 + d, a / 2 - d / 2], [a / 2, a / 2 + d / 2]]); c.fill(); c.stroke(); },
  loaf: (c, s) => { c.fillStyle = '#d99a4e'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-s * 0.4, s * 0.2); c.lineTo(-s * 0.4, -s * 0.02); c.quadraticCurveTo(-s * 0.4, -s * 0.3, 0, -s * 0.3); c.quadraticCurveTo(s * 0.4, -s * 0.3, s * 0.4, -s * 0.02); c.lineTo(s * 0.4, s * 0.2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#a8642a'; c.lineWidth = 4; for (const x of [-0.2, 0, 0.2]) { c.beginPath(); c.moveTo(x * s - s * 0.05, -s * 0.2); c.lineTo(x * s + s * 0.05, -s * 0.08); c.stroke(); } },
  sweets: (c, s) => { c.strokeStyle = INK; c.lineWidth = 5; c.fillStyle = '#E3A0A8'; rr(c, -s * 0.24, -s * 0.3, s * 0.48, s * 0.6, s * 0.06); c.fill(); c.stroke();
    for (const [x, y, col] of [[-0.08, 0.02, '#f2c14e'], [0.08, 0.1, '#6fae4a'], [0.0, -0.1, '#5a8ad0']]) { c.fillStyle = col; c.beginPath(); c.arc(x * s, y * s, s * 0.07, 0, TAU); c.fill(); c.stroke(); } },
  money: (c, s) => { c.strokeStyle = INK; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.fillStyle = '#9b7fc6'; c.save(); c.translate(-s * 0.05 + i * s * 0.04, -s * 0.12 + i * s * 0.08); c.rotate(-0.15 + i * 0.08); rr(c, -s * 0.3, -s * 0.12, s * 0.6, s * 0.24, 6); c.fill(); c.stroke(); c.restore(); } },
  knees: (c, s) => { c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.fillStyle = '#2f3a4f';
    for (const x of [-0.12, 0.12]) { c.beginPath(); c.moveTo(x * s, -s * 0.34); c.lineTo(x * s + s * 0.05, 0); c.lineTo(x * s - s * 0.02, s * 0.34); c.stroke(); }
    c.lineWidth = 4; c.strokeStyle = '#C9473A'; for (const x of [-0.32, 0.32]) for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x * s, 0, s * (0.05 + k * 0.05), -0.7 + (x > 0 ? 0 : Math.PI), 0.7 + (x > 0 ? 0 : Math.PI)); c.stroke(); } },
  paper: (c, s, txt = '60/10') => { c.save(); c.rotate(-0.06); c.fillStyle = '#fffdf7'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(-s * 0.26, -s * 0.34, s * 0.52, s * 0.68); c.strokeRect(-s * 0.26, -s * 0.34, s * 0.52, s * 0.68);
    c.fillStyle = '#C9473A'; c.font = `900 ${s * 0.17}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, -s * 0.08);
    c.strokeStyle = '#C9473A'; c.lineWidth = 4; c.beginPath(); c.arc(0, -s * 0.08, s * 0.2, 0, TAU); c.stroke(); c.restore(); },
  chips: (c, s) => F.ICON.chips(c, s),
  clock: (c, s, h = 0, m = 0) => { c.fillStyle = '#fffdf7'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, s * 0.36, 0, TAU); c.fill(); c.stroke();
    c.lineCap = 'round'; const ah = -Math.PI / 2 + (h % 12 + m / 60) / 12 * TAU, am = -Math.PI / 2 + m / 60 * TAU;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ah) * s * 0.18, Math.sin(ah) * s * 0.18); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(am) * s * 0.28, Math.sin(am) * s * 0.28); c.stroke(); },
};
// draw a doodle inside a thought bubble: think(ctx, P, doodle('snow'), p)
export const doodle = (name, k = 1.1, ...args) => (c, R) => DOODLE[name](c, R * k, ...args);
