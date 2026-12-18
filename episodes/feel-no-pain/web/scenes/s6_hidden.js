// AGE 10: the hidden dangers. Grit in the eye (the blink reflex runs on pain too), the cornea, trouble inside
// (a tooth, an infection, an appendix), feeling "a little off", reading your body like a dashboard, and PE.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk, angTo } from '../common.js';
import { FI, LV, BR, SOFA_SEAT } from './world.js';
import { AGE, pose, faceCam, LVX, BRX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, alarmLamp, board, label, bodyOutline, nerve, INK, RED, BLUE, GREEN, AMBER, CREAM } from './pfx.js';
import { headTop, headAt, sparkles } from './zfx.js';

const scr = (v) => toScreen(v);
const darkBg = (ctx, a = 0.5) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const tw = (id, w, n = 0) => atW(id, w, n) - START(id);

// ---------------------------------------------------------------- the school field on a windy day
const YOU10 = [0.4, 0, -1.6], PAL10 = [-0.55, 0, -1.4];
function windy(S, o = {}) {
  FI.school.visible = true; FI.shadowArea(12, [0, 0, -3]);
  FI.kids.slice(2, 7).forEach((K, i) => { const p = [-2.6 + i * 1.3, 0, -4.2 - (i % 2) * 0.6]; pose(K, AGE.ten * (0.96 + (i % 3) * 0.03), { pos: p, ry: 0.2 + (i % 2) * 0.3, T: S.T + i, pose: i % 2 ? 'relax' : 'hold', face: 'happy', headYaw: Math.sin(S.T * 0.5 + i) * 0.3 }); });
}
const eyeOf = (P, side = 1) => headAt(P, [0.095 * side, 0.03, 0.245]);
// grit: specks blowing in from the left, settling on the eye by k
function grit(ctx, S, e, k, seed = 3) {
  const r = mulberry(seed); ctx.save();
  for (let i = 0; i < 9; i++) { const ox = -500 - r() * 400, oy = (r() - 0.5) * 300, u = clamp(k * 1.3 - r() * 0.3), stuck = i < 3;
    const x = lerp(e.x + ox, e.x + (stuck ? (r() - 0.5) * 16 : 300 + r() * 300), E.out2(u)), y = lerp(e.y + oy, e.y + (stuck ? (r() - 0.5) * 10 : oy * 0.4), E.out2(u));
    ctx.globalAlpha = stuck ? 1 : 1 - u; ctx.fillStyle = ['#8a6a4a', '#a88a5a', '#6a5236'][i % 3]; ctx.beginPath(); ctx.arc(x, y, 3 + r() * 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// a burst of wind lines
function windLines(ctx, T, a = 1) { ctx.save(); ctx.globalAlpha = 0.45 * a; ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const u = (T * 0.9 + i / 6) % 1, y = 180 + i * 130; ctx.beginPath(); ctx.moveTo(-200 + u * 2400, y); ctx.quadraticCurveTo(-60 + u * 2400, y - 30, 80 + u * 2400, y); ctx.stroke(); } ctx.restore(); }

// ======================================================================= AGE 10: the hidden dangers
shot('e_label', FI, (S, t) => {
  windy(S); pose(FI.you, AGE.ten, { pos: YOU10, ry: 0.25, T: S.T, pose: 'relax', face: 'happy' });
  return C(S, { p: [2.6, 1.5, 3.4], p2: [2.3, 1.45, 3.0], l: [0, 0.9, -2.5], f: 34, dof: [0.003, 0.006] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  windLines(ctx, S.T, 0.6);
  stageCard(ctx, (t - 0.15) / 0.6, 'AGE 10', 'the hidden dangers', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('e_label', null, 0.15), -24, { seed: 201 }); sfx('thump', at('e_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });
sfx('wind', at('e_label', null, 0.0), -34, { a: { dur: 2.6 } });

// grit in the eye: your friend blinks and blinks; you don't. That reflex runs on pain too.
shot('e_eyes', FI, (S, t) => {
  const gr = S.c('grit', 2.2), too = S.c('too', 7.1);
  windy(S);
  const palBlink = t > gr + 0.3 && t < too ? (Math.sin((t - gr) * 14) > 0.2 ? 1 : 0) : 0;
  pose(FI.kids[1], AGE.ten, { pos: PAL10, ry: 0.5, T: S.T, pose: t > gr + 0.3 && t < too ? { l: [0.1, 0.1, -0.2], r: [0.2, -1.4, -1.9] } : 'relax', face: t > gr + 0.3 ? 'worried' : 'happy', lids: palBlink ? 1 : undefined, headPitch: 0.05 });
  pose(FI.you, AGE.ten, { pos: YOU10, ry: -0.3, T: S.T, pose: 'relax', face: t > too ? 'neutral' : 'happy', lids: 0, headPitch: 0 });
  if (t < too - 0.1) { const a = faceCam(FI.kids[1], 0.5, 1.15, 0.04, 0.15); return C(S, { p: a.p, l: a.l, f: 36, dof: [0.006, 0.01] }); }
  const a = faceCam(FI.you, -0.3, 1.1, 0.04, -0.1); return C(S, { p: a.p, p2: [a.p[0] * 0.98 + a.l[0] * 0.02, a.p[1], a.p[2] * 0.98 + a.l[2] * 0.02], l: a.l, f: 36, t0: too, dof: [0.006, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const gr = S.c('grit', 2.2), too = S.c('too', 7.1);
  windLines(ctx, S.T, clamp((t - gr + 0.8) / 0.4) * (t < too ? 1 : 0.5));
  if (t < too - 0.1) { const e = eyeOf(FI.kids[1], 1); if (t > gr - 0.6) grit(ctx, S, e, (t - gr + 0.6) / 0.8, 3);
    if (t > gr + 0.6) tag(ctx, 1460, 280, 'Blink, blink, blink', 'fact', tagIn(t, gr + 0.6), { rot: 0.04 });
    if (t > gr + 2.2) tag(ctx, 1460, 400, 'Until it is gone', 'fact', tagIn(t, gr + 2.2), { rot: -0.03 }); }
  else { const e = eyeOf(FI.you, 1); grit(ctx, S, e, 1, 7); ring(ctx, e.x, e.y, 70, 50, (t - too - 0.2) / 0.4);
    tag(ctx, 420, 280, 'No blink', 'problem', tagIn(t, too + 0.4), { rot: -0.04 });
    alarmLamp(ctx, 1620, 300, 0.55, (t - too - 0.3) / 0.4, { on: 0, plug: 0, T: S.T, label: 'BLINK' }); }
} });
sfx('wind', at('e_eyes', 'grit', -0.8), -32, { a: { dur: 1.8 } });
for (let i = 0; i < 6; i++) sfx('click', at('e_eyes', 'grit', 0.45 + i * 0.45), -36, { a: { f: 2400, d: 0.012 } });
sfx('click', at('e_eyes', 'too', 0.35), -28, { a: { f: 900, d: 0.03 } });

// the cornea: the clear window at the front of the eye; scratches that go unnoticed
function eyeBoard(ctx, S, t, o = {}) {
  if (!board(ctx, 960, 520, 1300, 760, o.p ?? 1, { title: 'the eye, from the side' })) return;
  // the eyeball (side view), the lens, the clear bulge of the cornea at the front (right)
  ctx.fillStyle = '#fbfbfb'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-80, 20, 250, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2c4c4'; ctx.beginPath(); ctx.arc(-80, 20, 236, 0.4, TAU - 0.4); ctx.arc(-80, 20, 200, TAU - 0.4, 0.4, true); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5E9CCB'; ctx.fillRect(125, -90, 26, 220); ctx.fillStyle = '#cfe6f6'; ctx.beginPath(); ctx.ellipse(110, 20, 34, 70, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const glow = 0.5 + 0.5 * Math.sin(S.T * 3);
  ctx.save(); ctx.strokeStyle = `rgba(94,156,203,${0.6 + 0.4 * (o.hi ?? 0) * glow})`; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(70, 20, 160, -0.72, 0.72); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(70, 20, 168, -0.72, 0.72); ctx.stroke();
  if (o.hi > 0) { ctx.save(); ctx.globalAlpha = clamp(o.hi); label(ctx, 420, -140, 'cornea', 64, BLUE); label(ctx, 420, -80, '(the clear window)', 44, '#6a5a4a'); F.arrow(ctx, 340, -60, 250, -20, clamp(o.hi), INK, 6); ctx.restore(); }
  if (o.scratch > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 5; F.pathK(ctx, [[222, -70], [236, -30], [228, 0]], clamp(o.scratch * 2)); F.pathK(ctx, [[232, 40], [226, 80], [236, 110]], clamp(o.scratch * 2 - 0.6)); }
  ctx.restore();
}
shot('e_cornea', FI, (S, t) => {
  windy(S); pose(FI.you, AGE.ten, { pos: YOU10, ry: -0.3, T: S.T, pose: 'relax', face: 'neutral' });
  const a = faceCam(FI.you, -0.3, 1.2, 0.05, -0.2); return C(S, { p: a.p, l: a.l, f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const wn = S.c('window', 3.5), un = S.c('unnoticed', 5.7);
  darkBg(ctx, 0.55);
  eyeBoard(ctx, S, t, { p: (t - 0.1) / 0.5, hi: (t - wn + 0.4) / 0.5, scratch: (t - 1.4) / 0.8 });
  if (t > 1.4) tag(ctx, 380, 860, 'Scratches', 'problem', tagIn(t, 1.4), { rot: -0.04 });
  if (t > un) tag(ctx, 1500, 860, 'Unnoticed', 'problem', tagIn(t, un), { rot: 0.04 });
} });
sfx('paper', at('e_cornea', null, 0.15), -27, { seed: 211 }); sfx('scribble', at('e_cornea', null, 1.4), -31, { seed: 212 });

// trouble inside: pain is how the body reports it
function insideBoard(ctx, S, t, o = {}) {
  if (!board(ctx, 960, 520, 1300, 820, o.p ?? 1, { title: 'inside you' })) return;
  bodyOutline(ctx, -260, 60, 0.95, 1, { a: 1 });
  // little organs, and report lines up to the brain
  const spots = [[-260, -10, '#e07a6a'], [-300, 80, '#c98a5a'], [-200, 120, '#d9a06a']];
  spots.forEach(([x, y, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 34, 24, 0.3, 0, TAU); ctx.fill(); });
  const br = [-260, -260];
  spots.forEach(([x, y], i) => nerve(ctx, [[x, y], [x + 30, (y + br[1]) / 2], [br[0] + (i - 1) * 16, br[1] + 30]], 1, o.rep > 0 ? ((S.T * 0.8 + i / 3) % 1) : -1, AMBER, 5));
  if (o.rep > 0) { ctx.save(); ctx.globalAlpha = clamp(o.rep); ctx.translate(200, -120);
    ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -150, -100, 300, 200, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-150, -100); ctx.lineTo(0, 10); ctx.lineTo(150, -100); ctx.stroke();
    ctx.restore(); label(ctx, 200, 170, 'a report:', 54, INK); label(ctx, 200, 240, '"something is wrong"', 54, RED); }
  ctx.restore();
}
shot('e_inside', LV, (S, t) => {
  LV.mood('day');
  pose(LV.you, AGE.ten, { pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'happy', headPitch: 0.05 });
  return C(S, { p: [-0.9, 1.15, 0.4], l: [1.0, 0.75, -0.1], f: 34, dof: [0.02, 0.02] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const rp = S.c('report', 2.9);
  darkBg(ctx, 0.55);
  insideBoard(ctx, S, t, { p: (t - 0.1) / 0.5, rep: (t - rp + 0.2) / 0.4 });
} });
sfx('paper', at('e_inside', null, 0.15), -27, { seed: 221 }); sfx('beep', at('e_inside', 'report', 0.0), -30, { a: { f: 1500, d: 0.08 } });

// a tooth going bad, an infection spreading, an appendix about to burst
const INSIDE = [
  ['start', 0.25, 'a tooth going bad', (c) => { c.fillStyle = '#fbfbfb'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-60, -60); c.quadraticCurveTo(0, -90, 60, -60); c.lineTo(50, 10); c.lineTo(30, 80); c.lineTo(10, 20); c.lineTo(-10, 20); c.lineTo(-30, 80); c.lineTo(-50, 10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5a4030'; c.beginPath(); c.arc(18, -40, 16, 0, TAU); c.fill(); }],
  ['infection', 1.5, 'an infection spreading', (c) => { for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 20 + i * 7; c.fillStyle = `rgba(201,71,58,${0.9 - i * 0.08})`; c.beginPath(); c.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.5, 18, 0, TAU); c.fill(); } }],
  ['appendix', 3.0, 'an appendix about to burst', (c) => { c.strokeStyle = INK; c.lineWidth = 5; c.fillStyle = '#e9a8a0'; c.beginPath(); c.moveTo(-80, -40); c.quadraticCurveTo(-20, -70, 40, -30); c.quadraticCurveTo(70, -10, 60, 30); c.quadraticCurveTo(50, 70, 20, 60); c.quadraticCurveTo(30, 20, -10, 0); c.quadraticCurveTo(-60, -10, -80, -40); c.fill(); c.stroke();
    c.strokeStyle = RED; c.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.5; c.beginPath(); c.moveTo(40 + Math.cos(a) * 50, 40 + Math.sin(a) * 50); c.lineTo(40 + Math.cos(a) * 75, 40 + Math.sin(a) * 75); c.stroke(); } }]];
shot('e_list', LV, (S, t) => {
  LV.mood('day');
  pose(LV.you, AGE.ten, { pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'happy', headPitch: 0.05 });
  return C(S, { p: [-0.9, 1.15, 0.4], l: [1.0, 0.75, -0.1], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  darkBg(ctx, 0.55);
  INSIDE.forEach(([c, fb, n, fn], i) => { const tt = i === 0 ? fb : S.c(c, fb);
    F.sketch(ctx, 400 + i * 560, 520, 470, 400, (i - 1) * 0.05, (t - tt + 0.1) / 0.6, (cc, w, h, k) => { cc.save(); cc.translate(0, -30); cc.scale(1.5, 1.5); cc.globalAlpha = clamp(k * 2); fn(cc); cc.restore(); }, n); });
} });
for (const [c, fb] of INSIDE) sfx('paper', c === 'start' ? at('e_list', null, 0.2) : at('e_list', c, -0.05), -28, { seed: 230 + fb * 10 });

// you won't get the warning; you'll just feel... a little off
shot('e_warn', LV, (S, t) => {
  const of = S.c('off', 1.7);
  LV.mood('eve');
  pose(LV.you, AGE.ten, { pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: t > of ? 'cross' : 'relax', face: t > of ? 'confused' : 'neutral', headPitch: 0.1, headRoll: t > of ? 0.12 : 0, lean: t > of ? -0.08 : 0 });
  return C(S, { p: [-0.45, 1.05, 0.35], p2: [-0.3, 1.03, 0.3], l: [1.0, 0.85, -0.1], f: 36, dof: [0.006, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const of = S.c('off', 1.7);
  alarmLamp(ctx, 1550, 330, 0.7, (t - 0.2) / 0.4, { on: 0, plug: 0, T: S.T, label: 'WARNING' });
  if (t > of) { tag(ctx, 380, 280, 'A little off', 'problem', tagIn(t, of), { rot: -0.04 }); const h = headTop(LV.you, 0.15);
    ctx.save(); ctx.globalAlpha = clamp((t - of) / 0.4) * 0.8; ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = S.T * 2 + i * 2.1; ctx.beginPath(); ctx.arc(h.x + Math.cos(a) * 60, h.y - 30 + Math.sin(a) * 18, 10, 0, TAU); ctx.stroke(); } ctx.restore(); }
} });
sfx('click', at('e_warn', null, 0.25), -30, { a: { f: 800, d: 0.03 } });

// read your body like a dashboard: a fever, a swelling, a joint that looks the wrong shape
function gauge(ctx, x, y, r, v, name, col, p) {
  if (p <= 0) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.fillStyle = '#20262e'; ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f6f1e6'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.lineWidth = 18; ctx.lineCap = 'butt';
  ctx.strokeStyle = '#4E9A62'; ctx.beginPath(); ctx.arc(0, 0, r - 26, Math.PI * 0.8, Math.PI * 1.45); ctx.stroke();
  ctx.strokeStyle = '#E0A93A'; ctx.beginPath(); ctx.arc(0, 0, r - 26, Math.PI * 1.45, Math.PI * 1.85); ctx.stroke();
  ctx.strokeStyle = '#C9473A'; ctx.beginPath(); ctx.arc(0, 0, r - 26, Math.PI * 1.85, Math.PI * 2.2); ctx.stroke();
  const a = Math.PI * 0.8 + Math.PI * 1.4 * clamp(v); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r - 40), Math.sin(a) * (r - 40)); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.font = '800 40px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(name, 0, r * 0.62);
  ctx.restore();
}
shot('e_dash', BR, (S, t) => {
  BR.mood('day');
  pose(BR.you, AGE.ten, { pos: [-0.2, 0, -0.6], ry: 0.4, T: S.T, pose: 'think', face: 'determined', headPitch: 0.1 });
  return C(S, { p: [0.6, 1.2, 1.5], l: [-0.2, 0.95, -0.6], f: 34, dof: [0.02, 0.02] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const fv = S.c('fever', 3.0), sw = S.c('swelling', 3.8), sh = S.c('shape', 4.7);
  darkBg(ctx, 0.5);
  if (board(ctx, 960, 520, 1600, 640, (t - 0.1) / 0.5, { title: 'your body, as a dashboard', fill: '#2b3038', tcol: '#FFD23F' })) ctx.restore();
  const wob = (k0) => 0.15 + 0.03 * Math.sin(S.T * 4 + k0);
  gauge(ctx, 520, 560, 190, t > fv ? lerp(wob(0), 0.88, E.out3(clamp((t - fv) / 0.6))) : wob(0), 'FEVER', '#C9473A', (t - 0.4) / 0.4);
  gauge(ctx, 960, 560, 190, t > sw ? lerp(wob(1), 0.8, E.out3(clamp((t - sw) / 0.6))) : wob(1), 'SWELLING', '#E0A93A', (t - 0.6) / 0.4);
  gauge(ctx, 1400, 560, 190, t > sh ? lerp(wob(2), 0.92, E.out3(clamp((t - sh) / 0.6))) : wob(2), 'JOINT SHAPE', '#4F86C6', (t - 0.8) / 0.4);
} });
for (const c of ['fever', 'swelling', 'shape']) sfx('beep', at('e_dash', c, 0.1), -30, { a: { f: 1700, d: 0.07 } });
sfx('click', at('e_dash', null, 0.45), -31, { a: { f: 1100, d: 0.02 } });

// clues, instead of feelings
shot('e_clues', BR, (S, t) => {
  BR.mood('day');
  pose(BR.you, AGE.ten, { pos: [-0.2, 0, -0.6], ry: 0.4, T: S.T, pose: 'point', face: 'happy', headPitch: 0.05 });
  return C(S, { p: [0.45, 1.15, 0.9], p2: [0.4, 1.13, 0.8], l: [-0.2, 1.0, -0.6], f: 36, dof: [0.006, 0.01] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  ctx.save(); const k = E.outBack(clamp((t - 0.1) / 0.4)); ctx.translate(1450, 420); ctx.scale(k, k); ctx.rotate(-0.2);
  ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.fillStyle = 'rgba(200,230,255,0.35)'; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, 80); ctx.lineTo(170, 170); ctx.stroke(); ctx.restore();
  stamp(ctx, 1420, 700, 'CLUES', (t - 0.4) / 0.35, '#4E9A62', -0.06, 1.0);
  tag(ctx, 380, 280, 'Instead of feelings', 'fact', tagIn(t, 0.7), { rot: -0.04 });
} });
sfx('thump', at('e_clues', null, 0.45), -26, { a: { f0: 120, f1: 60, d: 0.15, click_amt: 0.4 } });

// PE: you never slow down, you never sit out, your coach loves you for it. That's exactly the problem.
const COACH = [-1.1, 0, -2.6];
function lap(u) { const a = u * TAU * 0.5 - 0.6; return [Math.cos(a) * 3.2, 0, -2.2 + Math.sin(a) * 1.8]; }
shot('e_pe', FI, (S, t) => {
  const nv = S.c('never', 2.7), st = S.c('sit', 4.2), co = S.c('coach', 5.7), pr = S.c('problem', 8.2);
  FI.school.visible = true; FI.shadowArea(12, [0, 0, -2]);
  const frozen = t > pr, tt = frozen ? pr : t;
  // classmates: running at first, then sitting out on the grass one by one
  FI.kids.slice(0, 6).forEach((K, i) => { const out = tt > st - 0.4 + i * 0.25;
    if (!out) { const u = tt * 0.11 + i * 0.13, a = lap(u), b = lap(u + 0.004); pose(K, AGE.ten, { pos: a, ry: Math.atan2(b[0] - a[0], b[2] - a[2]), walk: tt * 11 + i, T: S.T + i, pose: 'relax', face: 'determined' }); }
    else { const p = [-3.4 + i * 0.6, 0, -5.4 - (i % 2) * 0.2]; pose(K, AGE.ten, { pos: [p[0], -0.33, p[2]], ry: 0.3, seated: true, T: S.T + i, pose: 'relax', face: i % 2 ? 'sleepy' : 'sad', headPitch: 0.15 }); } });
  const u = tt * 0.2 + 0.25, a = lap(u), b = lap(u + 0.004);
  pose(FI.you, AGE.ten, { pos: a, ry: Math.atan2(b[0] - a[0], b[2] - a[2]), walk: tt * 15, T: S.T, pose: 'relax', face: 'happy', lean: 0.12 });
  pose(FI.pe, FI.pe.baseScale, { pos: COACH, ry: angTo(COACH, a), T: S.T, pose: tt > co ? 'cheer' : 'hips', face: tt > co ? 'laugh' : 'neutral', headPitch: 0.05 });
  return C(S, { p: [-1.2, 2.3, 5.6], p2: [-0.9, 2.2, 5.1], l: [lerp(0.4, a[0], 0.55), 0.7, lerp(-2.2, a[2], 0.55)], f: 32, dof: [0.003, 0.006] });
}, { trans: WHIP(-1), grade: 'day', over: (ctx, S, t) => {
  const nv = S.c('never', 2.7), st = S.c('sit', 4.2), co = S.c('coach', 5.7), pr = S.c('problem', 8.2);
  tag(ctx, 380, 260, 'PE', 'time', tagIn(t, 0.3), { rot: -0.04 });
  if (t > nv && t < pr) tag(ctx, 1460, 260, 'Never slow down', 'fact', tagIn(t, nv), { rot: 0.04 });
  if (t > st && t < pr) tag(ctx, 1460, 380, 'Never sit out', 'fact', tagIn(t, st), { rot: -0.03 });
  if (t > co && t < pr) { const h = headTop(FI.pe, 0.25); ctx.save(); ctx.translate(h.x + 70, h.y - 30); const k = E.outBack(clamp((t - co) / 0.4)); ctx.scale(k, k); ctx.fillStyle = RED; F.ICON.heart ? F.ICON.heart(ctx, 70) : null; ctx.restore(); }
  if (t > pr) { grade(ctx, 'tension', clamp((t - pr) / 0.3) * 0.8); const P = FI.you; P.root.updateMatrixWorld(true); const p = scr(worldOf(P.legs[1].knee)); ring(ctx, p.x, p.y + 20, 90, 110, (t - pr - 0.1) / 0.4, RED);
    tag(ctx, 960, 230, "That's the problem", 'problem', tagIn(t, pr + 0.1), { rot: -0.03 }); }
} });
sfx('beep', at('e_pe', null, 0.3), -30, { a: { f: 2900, d: 0.25 } });
for (let i = 0; i < 10; i++) sfx('footstep', at('e_pe', null, 0.4 + i * 0.5), -35, { a: { surface: 'grass' }, seed: 240 + i });
sfx('pop', at('e_pe', 'coach', 0.1), -28, { seed: 250 }); sfx('whoosh', at('e_pe', 'problem', -0.15), -27, { a: { d: 0.4, lo: 200, hi: 1800, peak: 0.7 } });
sfx('thump', at('e_pe', 'problem', 0.05), -25, { a: { f0: 70, f1: 40, d: 0.4 } });
