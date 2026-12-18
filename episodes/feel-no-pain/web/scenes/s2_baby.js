// DAY 5 (the heel prick, the lab, the calm baby, the first jabs), the two nerve lanes, and MONTH 6 (first teeth).
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk, angTo } from '../common.js';
import { LV, DR, LB, SOFA_SEAT } from './world.js';
import { AGE, mk, pose, LVX, DRX, LBX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, alarmLamp, board, label, nerve, bodyOutline, INK, RED, BLUE, GREEN, AMBER, CREAM } from './pfx.js';
import { multi, day5, MUM_SEAT, MID_POS } from './s1_open.js';
import { sparkles, headTop, headAt } from './zfx.js';
const { mat, box, cyl, sph, at: at3 } = W3;

const S0 = (id, off = 0) => START(id) + off;
const rel = (id, c, fb) => CUE(id, c, START(id) + fb) - START(id);
const tw = (id, w, n = 0) => atW(id, w, n) - START(id);                 // local time of a spoken word
const footAt = (P, side = 0) => { P.root.updateMatrixWorld(true); return worldOf(P.legs[side].shoe); };
const scr = (v) => toScreen(v);

// a 2D crying baby face in a photo (for "most babies scream")
export function cryingBaby(c, w, h, T) {
  c.fillStyle = '#f3dccb'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#e9b8a8'; c.beginPath(); c.arc(w / 2, h * 0.95, w * 0.46, Math.PI, TAU); c.fill();
  head(c, w / 2, h * 0.48, w * 0.3, { face: 'sad', T, seed: 31, look: { x: 0, y: 0 } });
  F.tears(c, T, w / 2, h * 0.5, 1);
  c.save(); c.translate(w * 0.8, h * 0.2); c.rotate(0.2 + Math.sin(T * 30) * 0.05); c.fillStyle = RED; c.font = `900 ${w * 0.13}px Montserrat`; c.textAlign = 'center'; c.fillText('WAAH', 0, 0); c.restore();
}

// ======================================================================= DAY 5: the heel prick
shot('d_every', LV, (S, t) => {
  const pk = S.c('prick', 2.9), dr = S.c('drops', 4.7), sc = S.c('screen', 8.0);
  day5(S, { midPose: t > pk - 1.2 ? 'reach' : 'table', midFace: 'tender', babyFace: 'neutral', babyLook: { x: 0.4, y: 0.2 }, dad: t < pk - 0.5 ? undefined : false });
  const f = footAt(LVX.baby, 0);
  LVX.card.visible = t > dr - 0.6; LVX.card.setFill(clamp((t - dr) / 2.2));
  if (LVX.card.visible) place(LV.scene, LVX.card, [f.x - 0.16, f.y + 0.02, f.z + 0.02], [-1.25, -1.35, 0, 'YXZ'], 1.0);
  if (t < pk - 0.7) return C(S, { p: [-1.25, 1.35, 1.35], p2: [-0.9, 1.22, 1.05], l: [0.8, 0.62, -0.15], f: 34, t1: pk - 0.7, dof: [0.004, 0.008] });
  return C(S, { p: [f.x - 0.62, f.y + 0.2, f.z + 0.42], p2: [f.x - 0.52, f.y + 0.17, f.z + 0.36], l: [f.x - 0.06, f.y, f.z], f: 30, t0: pk - 0.7, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pk = S.c('prick', 2.9), sc = S.c('screen', 8.0);
  tag(ctx, 330, 860, 'Every newborn in the UK', 'fact', tagIn(t, 0.5), { rot: -0.04 });
  if (t > pk - 0.1) { const f = scr(footAt(LVX.baby, 0)); const k = clamp((t - pk) / 0.15);
    ctx.save(); ctx.fillStyle = '#a3222a'; ctx.beginPath(); ctx.arc(f.x - 18, f.y + 6, 9 * k, 0, TAU); ctx.fill(); ctx.restore();
    if (t < pk + 0.4) sparkles(ctx, f.x - 18, f.y + 6, 60, (t - pk) / 0.4, 3, 6); }
  tag(ctx, 1450, 260, 'Screening for rare conditions', 'fact', tagIn(t, sc), { rot: 0.04 });
} });
sfx('click', at('d_every', 'prick', 0.0), -27, { a: { f: 3200, d: 0.012 } });
sfx('paper', at('d_every', 'drops', -0.4), -28, { seed: 21 });

// ======================================================================= most babies scream; you don't, you watch her
shot('d_scream', LV, (S, t) => {
  const yo = S.c('you', 1.9), wa = S.c('watch', 3.0);
  day5(S, { midPose: 'reach', midFace: 'surprised', babyFace: t < wa ? 'neutral' : 'surprised', babyLook: { x: 0.55, y: -0.05 }, babyYaw: -0.1, dad: false });
  const hd = worldOf(LVX.baby.headG);
  return C(S, { p: [hd.x - 0.75, hd.y + 0.12, hd.z + 0.25], p2: [hd.x - 0.6, hd.y + 0.1, hd.z + 0.2], l: [hd.x, hd.y, hd.z], f: 30, dof: [0.012, 0.012] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const yo = S.c('you', 1.9);
  const out = clamp((t - yo + 0.2) / 0.35);
  if (t < yo + 0.3) { ctx.save(); ctx.translate(-out * 900, 0); polaroid(ctx, 1450, 470, 420, 0.06, (c, w, h) => cryingBaby(c, w, h, S.T), 'most babies', 'cry'); ctx.restore(); }
  if (t > yo) tag(ctx, 1450, 230, 'Not a sound', 'problem', tagIn(t, yo + 0.3), { rot: 0.04 });
} });
sfx('pop', at('d_scream', 'you', 0), -30, { a: { f0: 300, f1: 500, d: 0.06 } });

// ======================================================================= the lab: about ten rare conditions; yours isn't on the list
const LIST = 10;
function labScreen(k, done) {
  LBX && LB.screen.draw('list' + Math.round(k * 40) + (done ? 'n' : ''), (x, w, h) => {
    x.fillStyle = '#f3f7fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#2E4A7A'; x.fillRect(0, 0, w, 74);
    x.fillStyle = '#fff'; x.font = '800 40px Montserrat'; x.fillText('BLOOD SPOT SCREEN', 28, 50);
    for (let i = 0; i < LIST; i++) {
      const y = 104 + i * 46, f = clamp(k * LIST - i);
      x.fillStyle = '#c9d4dc'; x.fillRect(80, y + 6, 420 + (i * 53 % 140), 18);
      x.strokeStyle = '#7a8a96'; x.lineWidth = 3; x.strokeRect(28, y, 30, 30);
      if (f > 0) { x.strokeStyle = '#2f9a52'; x.lineWidth = 7; x.beginPath(); x.moveTo(32, y + 16); x.lineTo(42, y + 27); x.lineTo(42 + 18 * f, y + 4); x.stroke(); }
    }
    if (done) { x.save(); x.translate(780, 420); x.rotate(-0.15); x.strokeStyle = '#2f9a52'; x.lineWidth = 10; x.strokeRect(-170, -60, 340, 110); x.fillStyle = '#2f9a52'; x.font = '900 72px Montserrat'; x.textAlign = 'center'; x.fillText('NORMAL', 0, 22); x.restore(); }
  });
}
export const labCam = (S, o = {}) => C(S, { p: [0.55, 1.55, 1.35], p2: [0.85, 1.45, 1.05], l: [1.95, 1.05, -0.45], f: 34, dof: [0.004, 0.008], ...o });
shot('d_lab', LB, (S, t) => {
  const tn = S.c('ten', 2.4);
  LBX.cards.visible = true; labScreen(clamp((t - tn) / 2.8), false);
  pose(LB.scientist, LB.scientist.baseScale, { pos: [1.35, 0, 0.55], ry: 2.55, T: S.T, pose: 'type', face: 'neutral', headPitch: 0.15, look: { x: 0.2, y: 0.2 } });
  return labCam(S);
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 330, 860, 'The lab', 'fact', tagIn(t, 0.4), { rot: -0.04 });
} });
sfx('click', at('d_lab', null, 0.6), -30, { a: { f: 2200, d: 0.02 } }); sfx('click', at('d_lab', null, 0.85), -31, { a: { f: 2400, d: 0.02 } });
for (let i = 0; i < 5; i++) sfx('beep', at('d_lab', 'ten', 0.3 + i * 0.55), -34, { a: { f: 1500, d: 0.05 } });

shot('d_list', LB, (S, t) => {
  const nm = S.c('normal', 2.3);
  LBX.cards.visible = true; labScreen(1, t > nm);
  pose(LB.scientist, LB.scientist.baseScale, { pos: [1.35, 0, 0.55], ry: 2.55, T: S.T, pose: t > nm ? 'relax' : 'type', face: t > nm ? 'happy' : 'neutral', headPitch: 0.15 });
  return C(S, { p: [1.25, 1.35, 0.55], p2: [1.45, 1.3, 0.3], l: [2.05, 1.18, -0.55], f: 30, dof: [0.004, 0.008] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const nm = S.c('normal', 2.3);
  F.sticky(ctx, 330, 300, 'pain: not tested', (t - 0.6) / 0.4, { rot: -0.06 });
  if (t > nm) stamp(ctx, 1500, 760, 'ALL CLEAR', (t - nm - 0.1) / 0.45, GREEN, -0.1, 0.9);
} });
sfx('beep', at('d_list', 'normal', 0.05), -28, { a: { f: 1100, d: 0.12 } });

// ======================================================================= the calmest baby they've ever met
shot('d_calm', LV, (S, t) => {
  day5(S, { mid: false, babyFace: 'happy', babyLook: { x: 0.3, y: 0 }, mumFace: 'happy' });
  pose(LVX.dad, LVX.dad.baseScale, { pos: [0.55, 0, -0.75], ry: 0.6, T: S.T, pose: 'hips', face: 'laugh', headPitch: 0.35, look: { x: 0.2, y: 0.4 } });
  pose(LV.nana, LV.nana.baseScale, { pos: [0.25, 0, 0.6], ry: 2.3, T: S.T, pose: 'cheeks', face: 'tender', headPitch: 0.3 });
  return C(S, { p: [-1.4, 1.45, 1.4], p2: [-1.1, 1.38, 1.15], l: [0.75, 0.7, -0.1], f: 34, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  tag(ctx, 330, 860, 'The calmest baby ever', 'fact', tagIn(t, 0.6), { rot: -0.04 });
  const h = headTop(LVX.baby, 0.3); for (let i = 0; i < 3; i++) { const k = ((S.T * 0.5 + i / 3) % 1); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * clamp(t - 0.3); ctx.translate(h.x + (i - 1) * 60, h.y - k * 120); F.ICON.heart(ctx, 46); ctx.restore(); }
} });
sfx('twinkle', at('d_calm', null, 0.5), -30, { seed: 41 });

// ======================================================================= eight weeks: the first jabs
const SEAT_M = [0.25, 0.05, 0.2], NURSE = [0.95, 0, 0.62];
function jabs(S, t, o = {}) {
  pose(DRX.mum, DRX.mum.baseScale, { pos: SEAT_M, ry: 0.9, seated: true, T: S.T, pose: 'hug', face: o.mumFace || 'tender', headPitch: 0.3, look: { x: 0, y: 0.4 } });
  DRX.mum.root.updateMatrixWorld(true);
  const lap = worldOf(DRX.mum.hips, [0, 0.12, 0.2]);
  pose(DRX.baby, AGE.baby * 1.05, { pos: [lap.x, lap.y - 0.08, lap.z], ry: 0.9 + 0.6, inBed: true, recline: 0.75, T: S.T, face: o.babyFace || 'neutral', look: o.babyLook || { x: 0.4, y: -0.1 }, headYaw: -0.35 });
  for (const L of DRX.baby.legs) L.shoe.visible = true;
  pose(DRX.nurse, DRX.nurse.baseScale, { pos: NURSE, ry: angTo(NURSE, SEAT_M), T: S.T, pose: o.nursePose || 'hold', face: o.nurseFace || 'happy', headPitch: 0.3, look: { x: 0, y: 0.3 } });
  DRX.syringe.visible = !!o.syr;
  if (o.syr) { DRX.nurse.root.updateMatrixWorld(true); const h = worldOf(DRX.nurse.arms[1].hand); place(DR.scene, DRX.syringe, [h.x, h.y + 0.02, h.z], [0.3, 0, 0.6]); }
}
shot('d_jabs', DR, (S, t) => {
  const hw = S.c('howl', 3.5), st = S.c('stare', 7.1);
  jabs(S, t, { syr: t > st - 1.2, babyFace: t > st - 0.4 ? 'neutral' : 'happy', babyLook: { x: 0.5, y: -0.15 }, nurseFace: t > st ? 'surprised' : 'happy' });
  // the baby before you, carried out howling
  const w = walk(t, hw - 0.6, hw + 3.2, [-0.2, 0, 0.9], [-1.9, 0, 1.6], 9);
  pose(DRX.otherMum, DRX.otherMum.baseScale, { pos: w.pos, ry: w.ry, walk: w.walk, T: S.T, pose: 'hug', face: 'worried', headPitch: 0.25 });
  DRX.otherMum.root.updateMatrixWorld(true);
  const ch = worldOf(DRX.otherMum.hips, [0, 0.42, 0.22]);
  pose(DRX.other, AGE.baby, { pos: [ch.x, ch.y - 0.15, ch.z], ry: w.ry + Math.PI / 2, inBed: true, recline: 0.3, T: S.T, face: 'sad', headPitch: -0.2 });
  for (const L of DRX.other.legs) L.shoe.visible = true;
  if (t < st - 0.3) return C(S, { p: [-1.6, 1.5, 2.3], p2: [-1.3, 1.45, 2.0], l: [0.1, 0.8, 0.3], f: 36, t1: st - 0.3, dof: [0.004, 0.008] });
  const hd = worldOf(DRX.baby.headG);
  return C(S, { p: [hd.x - 0.25, hd.y + 0.12, hd.z + 0.72], p2: [hd.x - 0.2, hd.y + 0.1, hd.z + 0.6], l: [hd.x, hd.y, hd.z], f: 30, t0: st - 0.3, dof: [0.012, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const hw = S.c('howl', 3.5), st = S.c('stare', 7.1);
  tag(ctx, 330, 230, '8 weeks', 'time', tagIn(t, 0.3), { rot: -0.04 });
  tag(ctx, 330, 860, 'First jabs', 'fact', tagIn(t, 0.9), { rot: -0.04 });
  if (t > hw - 0.2 && t < st - 0.3) { const h = headAt(DRX.other, [0, 0.1, 0]); F.waves(ctx, S.T, h.x + 40, h.y, clamp((t - hw + 0.2) / 0.3), 1, '#fffdf7');
    ctx.save(); ctx.translate(h.x + 150, h.y - 60); ctx.rotate(0.15 + Math.sin(S.T * 28) * 0.05); ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.font = '900 74px Montserrat'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((t - hw) / 0.2); ctx.strokeText('WAAAH', 0, 0); ctx.fillText('WAAAH', 0, 0); ctx.restore(); }
  if (t > st) tag(ctx, 1450, 250, 'Just a stare', 'problem', tagIn(t, st + 0.2), { rot: 0.04 });
} });
sfx('rustle', at('d_jabs', 'howl', -0.4), -30, { a: { d: 0.4 } });

// ======================================================================= what's missing: nociceptors, the damage detectors
// the body board: a body outline, nerve endings dotted through skin (s), muscles (m), organs (o); fire: all flash
const NOCI = (() => { const r = mulberry(77), out = []; for (let i = 0; i < 90; i++) { const kind = i < 46 ? 0 : i < 70 ? 1 : 2; let x, y;
  if (kind === 0) { const a = r() * TAU; x = Math.cos(a) * 140 * (0.9 + r() * 0.15); y = -40 + Math.sin(a) * 300 * (0.9 + r() * 0.1); }
  else if (kind === 1) { x = (r() - 0.5) * 200; y = -150 + r() * 420; } else { x = (r() - 0.5) * 120; y = -170 + r() * 230; }
  out.push({ x, y, kind, ph: r() * TAU }); } return out; })();
export function bodyBoard(ctx, S, t, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  const bx = o.x ?? 640, by = o.y ?? 560, s = o.s ?? 1.1;
  if (!board(ctx, bx, by, 760, 900, p, { title: o.title })) return;
  bodyOutline(ctx, 0, 40, 1.05, 1, { fill: '#f6ead6' });
  ctx.save(); ctx.translate(0, 40);
  for (const d of NOCI) { const k = clamp((o.k ?? 1) * 3 - d.kind - d.ph / TAU * 0.6); if (k <= 0) continue;
    const fire = o.fire ? clamp(o.fire) * (0.6 + 0.4 * Math.sin(S.T * 18 + d.ph)) : 0;
    ctx.fillStyle = fire > 0 ? `rgb(255,${Math.round(lerp(150, 230, fire))},${Math.round(lerp(60, 120, fire))})` : ['#C9473A', '#d98a3a', '#7a5aa8'][d.kind];
    ctx.beginPath(); ctx.arc(d.x, d.y, (5 + fire * 5) * E.outBack(k), 0, TAU); ctx.fill(); }
  if (o.legend) { const L = [['skin', '#C9473A'], ['muscles', '#d98a3a'], ['organs', '#7a5aa8']]; L.forEach(([n, c], i) => { const k = clamp((o.k ?? 1) * 3 - i); if (k <= 0) return; ctx.globalAlpha = k; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(200, -250 + i * 60, 12, 0, TAU); ctx.fill(); label(ctx, 224, -238 + i * 60, n, 46, INK, 'left'); ctx.globalAlpha = 1; }); }
  ctx.restore(); ctx.restore();
}
// magnified nerve ending: a branching ending under skin layers
function nerveEnding(ctx, x, y, r, p, T, fire = 0) {
  lens(ctx, x, y, r, 0, 0, 1, (c) => {
    c.fillStyle = '#f3d2c0'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#e9b9a6'; c.fillRect(-r, -r * 0.35, 2 * r, r * 0.25); c.fillStyle = '#f7e2d4'; c.fillRect(-r, -r, 2 * r, r * 0.65);
    c.strokeStyle = fire > 0 ? `rgba(255,${Math.round(200 + 40 * Math.sin(T * 20))},80,1)` : AMBER; c.lineWidth = 9; c.lineCap = 'round';
    F.pathK(c, [[0, r], [0, r * 0.1], [-r * 0.1, -r * 0.3]], 1); for (const [a, b] of [[-0.5, 0.5], [0.4, 0.6], [-0.15, 0.75]]) F.pathK(c, [[0, r * 0.1], [Math.sin(a) * r * b, -r * 0.42], [Math.sin(a) * r * b * 1.3, -r * 0.62]], 1);
  }, p);
}
shot('d_what', LV, (S, t) => {
  day5(S, { mid: false, dad: false, babyFace: 'asleep' });
  return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.65, -0.1], f: 34, dof: [0.03, 0.03] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const sk = S.c('skin', 1.8), nc = S.c('noci', 5.2), dm = S.c('damage', 8.2);
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  bodyBoard(ctx, S, t, { p: (t - 0.2) / 0.6, k: clamp((t - sk + 0.3) / 3.0), legend: true, title: 'nerve endings' });
  if (t > nc - 0.3) { nerveEnding(ctx, 1380, 470, 230, (t - nc + 0.3) / 0.5, S.T); label(ctx, 1380, 790, 'nociceptor', 64, '#fffdf7'); }
  if (t > dm) stamp(ctx, 1380, 900, 'DAMAGE DETECTOR', (t - dm) / 0.45, RED, -0.08, 0.75);
} });
sfx('paper', at('d_what', null, 0.25), -27, { seed: 51 }); sfx('pop', at('d_what', 'noci', -0.2), -28, { a: { f0: 400, f1: 800, d: 0.07 } });

shot('d_fire', LV, (S, t) => {
  day5(S, { mid: false, dad: false, babyFace: 'asleep' });
  return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.65, -0.1], f: 34, dof: [0.03, 0.03] });
}, { over: (ctx, S, t) => {
  const fr = S.c('fire', 3.1), cu = tw('d_fire', 'cuts'), cr = tw('d_fire', 'crushes'), bu = tw('d_fire', 'burns');
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  bodyBoard(ctx, S, t, { p: 1, k: 1, fire: clamp((t - fr) / 0.2), title: 'nerve endings' });
  const icons = [[cu, 'cut', (c) => { c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, 40); c.lineTo(50, -40); c.stroke(); c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.moveTo(-40, 50); c.lineTo(42, -16); c.stroke(); }],
    [cr, 'crush', (c) => { c.fillStyle = '#8a8e96'; c.strokeStyle = INK; c.lineWidth = 6; rr(c, -60, -60, 120, 50, 8); c.fill(); c.stroke(); c.fillStyle = '#5a4a3a'; c.fillRect(-8, -10, 16, 70); c.strokeRect(-8, -10, 16, 70); }],
    [bu, 'burn', (c) => { c.fillStyle = '#f08a24'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -64); c.bezierCurveTo(50, -10, 46, 54, 0, 58); c.bezierCurveTo(-46, 54, -50, -10, 0, -64); c.fill(); c.stroke(); c.fillStyle = '#FFD23F'; c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(22, 14, 20, 46, 0, 48); c.bezierCurveTo(-20, 46, -22, 14, 0, -10); c.fill(); }]];
  icons.forEach(([tt, n, fn], i) => { F.sketch(ctx, 1240 + (i % 2) * 300, 280 + i * 230, 260, 210, (i - 1) * 0.05, (t - tt + 0.1) / 0.6, (c, w, h, k) => { c.save(); c.translate(0, -18); c.globalAlpha = clamp(k * 2); fn(c); c.restore(); }, n); });
  if (t > fr) { ctx.save(); ctx.translate(640, 150); ctx.rotate(-0.05); ctx.globalAlpha = clamp((t - fr) / 0.2); ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.font = '900 110px Montserrat'; ctx.textAlign = 'center'; ctx.strokeText('FIRE!', 0, 0); ctx.fillText('FIRE!', 0, 0); ctx.restore(); }
} });
sfx('scribble', atW('d_fire', 'cuts'), -29, { seed: 3 }); sfx('scribble', atW('d_fire', 'crushes'), -29, { seed: 5 }); sfx('scribble', atW('d_fire', 'burns'), -29, { seed: 7 });
sfx('crackle', at('d_fire', 'fire', 0), -26, { a: { dur: 0.5 } });

// ======================================================================= the two lanes: fast (the sharp ow) and slow (the dull ache)
const LANE = { x0: 260, x1: 1660, yF: 430, yS: 690 };
function lanesBoard(ctx, S, t, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  if (!board(ctx, 960, 560, 1700, 760, p, { title: o.title ?? 'from your toe to your brain' })) return;
  ctx.translate(-960, -560);
  const grey = o.grey ? clamp(o.grey) : 0;
  // the road: two lanes
  const lane = (y, col, k, txt, sp) => { if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = lerp(1, 0.3, grey);
    ctx.fillStyle = '#3a3e45'; rr(ctx, LANE.x0, y - 60, (LANE.x1 - LANE.x0) * k, 120, 20); ctx.fill();
    ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 6; ctx.setLineDash([40, 30]); ctx.beginPath(); ctx.moveTo(LANE.x0 + 20, y); ctx.lineTo(LANE.x0 + (LANE.x1 - LANE.x0) * k - 20, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col; ctx.font = '900 46px Montserrat'; ctx.textAlign = 'left'; ctx.fillText(txt, LANE.x0, y - 76); ctx.font = '700 46px Caveat'; ctx.fillText(sp, LANE.x0 + 420, y - 76);
    ctx.restore(); };
  lane(LANE.yF, RED, clamp(o.fast ?? 1), 'FAST LANE', o.fastTxt ?? 'up to 30 metres a second');
  lane(LANE.yS, BLUE, clamp(o.slow ?? 0), 'SLOW LANE', o.slowTxt ?? 'around 1 metre a second');
  // ends: a toe and a brain
  ctx.save(); ctx.globalAlpha = lerp(1, 0.4, grey);
  ctx.fillStyle = '#f3d2c0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(170, 560, 62, 44, -0.2, 0, TAU); ctx.fill(); ctx.stroke(); label(ctx, 170, 660, 'toe', 50);
  ctx.fillStyle = '#f2b8c0'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.lineTo(1760 + Math.cos(a) * (70 + (i % 2) * 10), 560 + Math.sin(a) * (56 + (i % 2) * 8)); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1760, 500); ctx.quadraticCurveTo(1730, 560, 1765, 618); ctx.stroke(); label(ctx, 1760, 680, 'brain', 50);
  ctx.restore();
  // travellers: a racing car on the fast lane, a snail on the slow lane
  if (o.car !== undefined && o.car >= 0) { const x = lerp(LANE.x0 + 60, LANE.x1 - 60, clamp(o.car)), y = LANE.yF; ctx.save(); ctx.translate(x, y); ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, -60, -26, 120, 40, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9fc2dc'; rr(ctx, -10, -40, 40, 20, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; for (const dx of [-36, 36]) { ctx.beginPath(); ctx.arc(dx, 16, 14, 0, TAU); ctx.fill(); }
    if (o.car > 0 && o.car < 1) { ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-80 - i * 10, -16 + i * 14); ctx.lineTo(-140 - i * 30, -16 + i * 14); ctx.stroke(); } } ctx.restore(); }
  if (o.snail !== undefined && o.snail >= 0) { const x = lerp(LANE.x0 + 60, LANE.x1 - 60, clamp(o.snail)), y = LANE.yS + 10; ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#c9b48a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(10, 18, 70, 16, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d98a3a'; ctx.beginPath(); ctx.arc(-6, -12, 38, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-6, -12, 20, 0.5, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(62, 10); ctx.lineTo(72, -30); ctx.moveTo(70, 12); ctx.lineTo(90, -24); ctx.stroke(); ctx.restore(); }
  if (o.ow > 0) burstText(ctx, 1700, 380, 'OW!', o.ow, '#FFD23F', 120);
  if (o.ache > 0) { ctx.save(); ctx.globalAlpha = clamp(o.ache); ctx.strokeStyle = BLUE; ctx.lineWidth = 8; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j <= 30; j++) { const xx = 1600 + j * 9, yy = 790 + i * 26 + Math.sin(j * 0.6 + S.T * 4 + i) * 9; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } label(ctx, 1730, 900, 'ache...', 70, BLUE); ctx.restore(); }
  if (o.mute > 0) { ctx.save(); ctx.globalAlpha = clamp(o.mute); ctx.translate(1100, 560); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 120, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-85, -85); ctx.lineTo(85, 85); ctx.stroke(); label(ctx, 0, 190, 'silent', 70, RED); ctx.restore(); }
  ctx.restore();
}
export function burstText(ctx, x, y, text, p, col = '#FFD23F', size = 100) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); const e = E.outBack(clamp(p / 0.35)); ctx.scale(e, e);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = size * 0.1; ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText(text, 0, 0); ctx.fillText(text, 0, 0); ctx.restore();
}
const darkBg = (ctx, a = 0.45) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
shot('d_lanes', LV, (S, t) => { day5(S, { mid: false, dad: false, babyFace: 'asleep' }); return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.65, -0.1], f: 34, dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const fs = S.c('fast', 3.5), ow = S.c('ow', 7.2);
  darkBg(ctx);
  lanesBoard(ctx, S, t, { p: (t - 0.1) / 0.5, fast: clamp((t - 1.2) / 0.8), car: t > fs ? clamp((t - fs) / (ow - fs - 0.2)) : -1, ow: (t - ow + 0.1) / 0.4, slow: 0 });
} });
sfx('whoosh', at('d_lanes', 'fast', 0.2), -25, { a: { d: 0.7, lo: 600, hi: 5000 } }); sfx('thump', at('d_lanes', 'ow', -0.05), -24, { a: { f0: 150, f1: 70, d: 0.12, click_amt: 0.5 } });
shot('d_slow', LV, (S, t) => { day5(S, { mid: false, dad: false, babyFace: 'asleep' }); return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.65, -0.1], f: 34, dof: [0.03, 0.03] }); }, { over: (ctx, S, t) => {
  const ac = S.c('ache', 3.9);
  darkBg(ctx);
  lanesBoard(ctx, S, t, { p: 1, fast: 1, car: 1, slow: clamp((t - 0.2) / 0.8), snail: t > 0.9 ? clamp((t - 0.9) / (ac - 1.0)) * 0.97 : -1, ache: (t - ac) / 0.5 });
} });
sfx('rustle', at('d_slow', null, 1.0), -32, { a: { d: 1.5 } });

// ======================================================================= toe to brain: Dad stubs his toe on the coffee table
const DAD_A = [-2.1, 0, 0.42], DAD_B = [-0.78, 0, 0.42];
shot('d_toe', LV, (S, t) => {
  const sb = S.c('stub', 4.1), lt = S.c('later', 8.6);
  LV.mood('eve');
  const w = walk(t, 2.3, sb, DAD_A, DAD_B, 10);
  const hurt = t > sb, ache = t > lt - 0.3;
  pose(LVX.dad, LVX.dad.baseScale, { pos: w.pos, ry: Math.PI / 2, walk: w.walk, T: S.T, pose: !hurt ? 'relax' : ache ? 'facepalm' : 'cheeks', face: !hurt ? 'happy' : t < sb + 0.15 ? 'surprised' : ache ? 'sad' : 'shocked',
    lean: hurt ? 0.12 : 0, leanZ: hurt ? Math.sin(t * 8) * 0.04 : 0, bob: hurt && !ache ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, headPitch: hurt ? 0.3 : 0, look: { x: 0, y: hurt ? 0.5 : 0 } });
  if (hurt && !ache) LVX.dad.legs[1].hip.rotation.x = -0.6;
  return C(S, { p: [-1.35, 1.0, 2.9], p2: [-1.1, 0.95, 2.6], l: [-1.0, 0.9, 0.3], f: 38, dof: [0.004, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sb = S.c('stub', 4.1), lt = S.c('later', 8.6);
  LVX.dad.root.updateMatrixWorld(true);
  const toe = scr(worldOf(LVX.dad.legs[1].shoe, [0, 0, 0.08])), hip = scr(worldOf(LVX.dad.hips, [0, 0.05, 0])), nk = scr(worldOf(LVX.dad.neck)), hd = headAt(LVX.dad);
  const path = [[toe.x, toe.y], [hip.x + 10, hip.y], [nk.x, nk.y], [hd.x, hd.y]];
  // the measure: toe to brain, more than a metre
  if (t < sb - 0.2) { const k = clamp((t - 0.6) / 1.0); ctx.save(); ctx.globalAlpha = clamp(1 - (t - sb + 0.6) / 0.4); nerve(ctx, path, k, -1, '#FFD23F', 7); if (k > 0.9) label(ctx, hd.x + 170, (toe.y + hd.y) / 2, 'more than 1 metre', 58, '#fffdf7'); ctx.restore(); }
  if (t > sb) { nerve(ctx, path, 1, clamp((t - sb) / 0.35), RED, 6); nerve(ctx, path, 1, clamp((t - sb) / (lt - sb)), BLUE, 0.01);
    if (t > sb + 0.35) burstText(ctx, hd.x + 160, hd.y - 120, 'OW!', (t - sb - 0.35) / 0.3, '#FFD23F', 110);
    if (t > lt) { ctx.save(); ctx.globalAlpha = clamp((t - lt) / 0.4); label(ctx, hd.x - 220, hd.y - 60, 'ache...', 80, '#cfe2ff'); ctx.restore(); } }
  tag(ctx, 330, 860, 'Fast first, slow later', 'fact', tagIn(t, sb + 1.2), { rot: -0.04 });
} });
sfx('footstep', at('d_toe', null, 2.6), -30, { a: { surface: 'carpet' } }); sfx('footstep', at('d_toe', null, 3.1), -30, { a: { surface: 'carpet' } }); sfx('footstep', at('d_toe', null, 3.6), -30, { a: { surface: 'carpet' } });
sfx('thump', at('d_toe', 'stub', 0), -19, { a: { f0: 160, f1: 70, d: 0.14, click_amt: 0.7 } });

shot('d_silent', LV, (S, t) => { day5(S, { mid: false, dad: false, babyFace: 'happy' }); return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.65, -0.1], f: 34, dof: [0.03, 0.03] }); }, { trans: DISS(0.25), over: (ctx, S, t) => {
  darkBg(ctx);
  lanesBoard(ctx, S, t, { p: 1, fast: 1, slow: 1, grey: clamp((t - 0.6) / 0.5), mute: (t - 0.9) / 0.4, title: 'in you' });
} });

// ======================================================================= MONTH 6: first teeth
export const MAT = [-0.5, 0, 0.6];
export const TOYS = new THREE.Group(); LV.scene.add(TOYS); LV.extras.push(TOYS);
{ const cols = ['#C9473A', '#E0A93A', '#4F86C6', '#4E9A62'];
  [[-0.25, 0.35], [-0.05, 0.75], [-0.7, 0.85], [-0.85, 0.4]].forEach(([x, z], i) => { const b = W3.shadowy(box(0.08, 0.08, 0.08, mat(cols[i], 0.6), 0.015)); b.position.set(x, 0.04, z); b.rotation.y = i * 0.7; TOYS.add(b); });
  const mt = new THREE.Mesh(new THREE.CircleGeometry(0.7, 40), mat('#9fd0c0', 0.9)); mt.rotation.x = -Math.PI / 2; mt.position.set(MAT[0], 0.008, MAT[2]); TOYS.add(mt);
}
export const RING = (() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 10, 24), mat('#E0A93A', 0.4)); LV.scene.add(r); LV.extras.push(r); return r; })();
// baby sitting up on the play mat (legs straight out in front)
export function sitBaby(S, o = {}) {
  const s = AGE.baby * 1.12;
  pose(LVX.baby, s, { pos: [MAT[0], -0.33 * s, MAT[2]], ry: o.ry ?? 0.5, inBed: true, recline: 0, T: S.T, pose: o.pose || 'relax', face: o.face || 'happy', look: o.look || { x: 0, y: 0 }, headPitch: o.headPitch ?? 0, headYaw: o.headYaw ?? 0, ...(o.st || {}) });
  for (const L of LVX.baby.legs) L.shoe.visible = true;
  TOYS.visible = true;
  if (o.ring) { LVX.baby.root.updateMatrixWorld(true); const h = worldOf(LVX.baby.arms[1].hand, [0, -0.02, 0.02]); place(LV.scene, RING, [h.x, h.y, h.z], [0.3, 0.4, 0]); }
}
const babyCam = (S, o = {}) => { const hd = worldOf(LVX.baby.headG); return C(S, { p: [hd.x - 0.15 + (o.dx || 0), hd.y + 0.05, hd.z + 0.9], p2: [hd.x - 0.1 + (o.dx || 0), hd.y + 0.04, hd.z + 0.72], l: [hd.x, hd.y - 0.05, hd.z], f: 32, dof: [0.008, 0.01], ...o }); };
shot('m_label', LV, (S, t) => { sitBaby(S, { face: 'happy' }); return C(S, { p: [-1.6, 1.2, 2.2], p2: [-1.4, 1.1, 1.95], l: [-0.5, 0.25, 0.55], f: 34, dof: [0.02, 0.02] }); }, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'MONTH 6', 'first teeth', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('m_label', null, 0.15), -24, { seed: 61 }); sfx('thump', at('m_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

shot('m_push', LV, (S, t) => {
  const ms = S.c('misery', 3.1), cu = S.c('curious', 5.1);
  sitBaby(S, { face: t < cu ? 'neutral' : 'surprised', look: t < cu ? { x: 0, y: 0 } : { x: 0.3, y: -0.2 }, headYaw: t > cu ? 0.3 : 0, headPitch: t > cu ? -0.15 : 0.05, ring: true, pose: 'hold' });
  return babyCam(S);
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ms = S.c('misery', 3.1), cu = S.c('curious', 5.1);
  if (t > 0.5 && t < 2.6) { const h = headAt(LVX.baby, [0, -0.12, 0.25]); ctx.save(); ctx.globalAlpha = clamp((t - 0.5) / 0.3) * clamp((2.6 - t) / 0.3); ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(h.x - 14 + i * 28, h.y); ctx.lineTo(h.x - 6 + i * 28, h.y + 22); ctx.lineTo(h.x + 2 + i * 28, h.y); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  if (t > ms - 0.2 && t < cu + 0.2) { const out = clamp((t - cu + 0.2) / 0.35); ctx.save(); ctx.translate(out * 900, 0); polaroid(ctx, 1450, 470, 420, 0.06, (c, w, h) => cryingBaby(c, w, h, S.T), 'most babies', 'cry2'); ctx.restore(); }
  if (t > cu) { const h = headTop(LVX.baby, 0.25); F.bubbleAt(ctx, h, '?', (t - cu) / 0.4, { r: 80, dx: 160, dy: -110 }); }
} });
sfx('pop', at('m_push', 'curious', 0.05), -28, { a: { f0: 600, f1: 1000, d: 0.06 } });

shot('m_chew', LV, (S, t) => {
  const ty = S.c('toys', 1.9), fi = S.c('fingers', 2.7), tg = S.c('tongue', 3.6);
  const mouth = t > ty - 0.3;
  sitBaby(S, { face: t > tg ? 'laugh' : 'happy', pose: mouth ? 'cheeks' : 'hold', ring: t < fi, headPitch: 0.1, look: { x: 0, y: 0.2 } });
  return babyCam(S, { dx: 0.25 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ty = S.c('toys', 1.9), fi = S.c('fingers', 2.7), tg = S.c('tongue', 3.6);
  const items = [[ty, 'toys'], [fi, 'fingers'], [tg, 'tongue']];
  items.forEach(([tt, n], i) => tag(ctx, 1380, 300 + i * 120, n, 'problem', tagIn(t, tt), { rot: 0.04 - i * 0.03 }));
  const h = headAt(LVX.baby, [0, -0.1, 0.27]); if (t > 0.6) { ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 5; ctx.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6 + Math.sin(S.T * 12) * 0.1; ctx.beginPath(); ctx.moveTo(h.x + Math.cos(a) * 60, h.y + Math.sin(a) * 60); ctx.lineTo(h.x + Math.cos(a) * 85, h.y + Math.sin(a) * 85); ctx.stroke(); } ctx.restore(); }
} });
for (const [c, f] of [['toys', 1.9], ['fingers', 2.7], ['tongue', 3.6]]) sfx('pop', at('m_chew', c, 0), -30, { a: { f0: 500, f1: 700, d: 0.05 } });

shot('m_fact', LV, (S, t) => { sitBaby(S, { face: 'happy', pose: 'cheeks' }); return C(S, { p: [-1.6, 1.2, 2.2], l: [-0.5, 0.3, 0.55], f: 34, dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const sp = S.c('stop', 6.0);
  darkBg(ctx, 0.4);
  if (board(ctx, 700, 540, 860, 640, (t - 0.1) / 0.5, { title: 'teeth coming in' })) {
    // a mouth: lips, two little teeth, the tongue
    ctx.fillStyle = '#c95a5a'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 40, 260, 140, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a1f22'; ctx.beginPath(); ctx.ellipse(0, 40, 200, 90, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e97a86'; ctx.beginPath(); ctx.ellipse(0, 90, 130, 50, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffdf7'; for (const dx of [-30, 30]) { rr(ctx, dx - 22, -50, 44, 48, 10); ctx.fill(); ctx.stroke(); }
    const bt = clamp((t - 2.2) / 0.3); if (bt > 0) { ctx.fillStyle = 'rgba(160,30,40,0.85)'; ctx.beginPath(); ctx.arc(-40, 86, 16 * bt, 0, TAU); ctx.arc(44, 98, 11 * bt, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  alarmLamp(ctx, 1460, 470, 1.15, (t - sp + 0.5) / 0.5, { on: 0, plug: 0, T: S.T, label: 'STOP' });
  if (t > sp) { ctx.save(); ctx.globalAlpha = clamp((t - sp) / 0.3); label(ctx, 1460, 790, 'nothing says stop', 64, '#fffdf7'); ctx.restore(); }
  tag(ctx, 330, 930, 'Common in babies born like you', 'fact', tagIn(t, 1.0), { rot: -0.03 });
} });
sfx('paper', at('m_fact', null, 0.15), -27, { seed: 71 });

shot('m_blood', LV, (S, t) => {
  const te = S.c('tears', 3.0);
  LV.mood('night');
  pose(LV.mum, LV.mum.baseScale, { pos: [-0.2, 0, 0.3], ry: 0.5, T: S.T, pose: 'hug', face: t < 1.2 ? 'tender' : 'worried', headPitch: 0.4, look: { x: 0, y: 0.5 } });
  LV.mum.root.updateMatrixWorld(true);
  const ch = worldOf(LV.mum.hips, [0, 0.45, 0.24]);
  pose(LVX.baby, AGE.baby * 1.12, { pos: [ch.x, ch.y - 0.2, ch.z], ry: 0.5, inBed: true, recline: 0.35, T: S.T, face: 'happy', look: { x: 0, y: -0.2 }, headPitch: -0.2 });
  for (const L of LVX.baby.legs) L.shoe.visible = true;
  LV.tvLight.intensity = 0; LV.rig.fills[2].intensity = 1.2;
  return C(S, { p: [ch.x + 0.25, ch.y + 0.15, ch.z + 1.15], p2: [ch.x + 0.2, ch.y + 0.12, ch.z + 0.95], l: [ch.x, ch.y, ch.z], f: 32, dof: [0.008, 0.01] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  const te = S.c('tears', 3.0);
  const s = scr(worldOf(LVX.baby.hips, [0.06, 0.32, 0.2])); const k = clamp((t - 0.8) / 0.4);
  ctx.save(); ctx.fillStyle = 'rgba(150,25,35,0.85)'; ctx.beginPath(); ctx.arc(s.x, s.y, 14 * k, 0, TAU); ctx.arc(s.x + 16, s.y + 10, 8 * k, 0, TAU); ctx.fill(); ctx.restore();
  ring(ctx, s.x, s.y, 80, 60, (t - 1.2) / 0.4);
  tag(ctx, 1450, 260, 'No tears', 'problem', tagIn(t, te), { rot: 0.04 });
} });
sfx('rustle', at('m_blood', null, 0.6), -30, { a: { d: 0.5 } });

shot('m_teething', LV, (S, t) => {
  LV.mood('night');
  pose(LV.mum, LV.mum.baseScale, { pos: [-0.2, 0, 0.3], ry: 0.9, T: S.T, pose: 'hug', face: 'tender', headPitch: 0.2, headYaw: 0.5 });
  LV.mum.root.updateMatrixWorld(true);
  const ch = worldOf(LV.mum.hips, [0, 0.45, 0.24]);
  pose(LVX.baby, AGE.baby * 1.12, { pos: [ch.x, ch.y - 0.2, ch.z], ry: 0.9, inBed: true, recline: 0.35, T: S.T, face: 'asleep' });
  for (const L of LVX.baby.legs) L.shoe.visible = true;
  pose(LVX.dad, LVX.dad.baseScale, { pos: [0.6, 0, 0.9], ry: -1.6, T: S.T, pose: 'shrug', face: 'confused', headYaw: -0.2 });
  LV.rig.fills[2].intensity = 1.2;
  return C(S, { p: [-0.4, 1.45, 2.6], p2: [-0.25, 1.42, 2.4], l: [0.25, 1.0, 0.5], f: 36, dof: [0.004, 0.008] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  F.sticky(ctx, 1450, 300, 'teething?', (t - 0.4) / 0.4, { rot: 0.06 });
} });
