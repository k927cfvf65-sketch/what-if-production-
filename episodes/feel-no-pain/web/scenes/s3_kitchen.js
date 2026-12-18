// AGE 2: falls that teach nothing, the oven door, the withdrawal reflex that never fires, the blister, the doctors.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk, angTo } from '../common.js';
import { KI, DR } from './world.js';
import { AGE, pose, lapBaby, faceCam, OVEN, ovenHeat, DRX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, alarmLamp, board, label, nerve, bodyOutline, INK, RED, BLUE, GREEN, AMBER } from './pfx.js';
import { headTop, headAt, sparkles } from './zfx.js';
import { burstText } from './s2_baby.js';

const tw = (id, w, n = 0) => atW(id, w, n) - START(id);
const scr = (v) => toScreen(v);
const TOD = KI.you;                                   // YOU at two (the kitchen's own YOU, scaled down)
const S2 = AGE.toddler;
const GLASS = [-1.18, 0.4, -1.674];
const AT_OVEN = [-1.0, 0, -1.42], OVEN_RY = Math.PI + 0.4;
const MUM_SINK = [0.55, 0, -1.4];
// a toddler step: a waddle (wide side-to-side sway) with a little bob
function toddle(S, pos, ry, o = {}) {
  const ph = o.walk;
  pose(TOD, S2, { pos, ry, walk: ph, T: S.T, pose: o.pose || 'relax', face: o.face || 'happy', look: o.look || { x: 0, y: 0 }, headYaw: o.headYaw || 0, headPitch: o.headPitch ?? -0.05,
    leanZ: ph !== undefined ? Math.sin(ph) * 0.12 : (o.leanZ || 0), lean: o.lean || 0, sq: o.sq ?? 1, bob: o.bob || 0, ...(o.st || {}) });
}
// a plop: sitting down hard (k 0..1 down), then getting up
function plop(S, pos, ry, k, o = {}) {
  if (k <= 0) return toddle(S, pos, ry, o);
  const s = S2, y = -0.33 * s * E.out3(clamp(k));
  pose(TOD, s, { pos: [pos[0], y, pos[2]], ry, inBed: k > 0.5, recline: 0, T: S.T, pose: 'cheer', face: o.face || 'surprised', sq: k > 0.5 ? KF(k, [[0.5, 0.85], [0.8, 1.05], [1, 1]]) : 1, headPitch: -0.1 });
  for (const L of TOD.legs) L.shoe.visible = true;
}
const kiCam = (S, o) => C(S, { f: 36, dof: [0.004, 0.008], ...o });

// ======================================================================= AGE 2: the oven
shot('k_label', KI, (S, t) => {
  const w = walk(t, 0, 2.2, [1.2, 0, 0.9], [0.6, 0, 0.3], 12);
  toddle(S, w.pos, w.ry, { walk: w.walk });
  return kiCam(S, { p: [-0.6, 1.2, 1.8], p2: [-0.5, 1.1, 1.6], l: [-0.6, 0.6, -1.4], f: 38, dof: [0.02, 0.02] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'AGE 2', 'the oven', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('k_label', null, 0.15), -24, { seed: 81 }); sfx('thump', at('k_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// ======================================================================= toddlers fall about seventeen times an hour
const FALL_T = [1.2, 3.6, 6.0, 8.3];                   // local times of each plop in k_falls
function fallK(t) { for (const f of FALL_T) if (t > f && t < f + 1.3) return t < f + 0.25 ? (t - f) / 0.25 : t < f + 0.9 ? 1 : 1 - (t - f - 0.9) / 0.4; return 0; }
shot('k_falls', KI, (S, t) => {
  const x = lerp(1.3, -0.9, t / S.dur), pos = [x, 0, 0.75 + Math.sin(t * 0.8) * 0.15], k = fallK(t);
  if (k > 0) plop(S, pos, -Math.PI / 2, k, { face: k > 0.9 ? 'happy' : 'surprised' }); else toddle(S, pos, -Math.PI / 2, { walk: S.T * 12 });
  return kiCam(S, { p: [x - 0.2, 0.85, 2.6], l: [x - 0.3, 0.35, 0.6], f: 40 });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const tc = S.c('teach', 4.5), co = S.c('corners', 7.0), ld = S.c('land', 8.9);
  let n = 0; for (const f of FALL_T) if (t > f + 0.2) n++;
  ctx.save(); ctx.translate(250, 250); ctx.rotate(-0.04); ctx.fillStyle = '#fbf8f1'; ctx.shadowColor = 'rgba(20,10,0,0.4)'; ctx.shadowBlur = 16; rr(ctx, -150, -70, 300, 140, 16); ctx.fill(); ctx.shadowColor = 'transparent';
  label(ctx, 0, -18, 'falls', 46, RED); ctx.fillStyle = INK; ctx.font = '900 64px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(String(n), 0, 52); ctx.restore();
  F.sketch(ctx, 330, 560, 330, 250, -0.05, (t - co + 0.2) / 0.6, (c, w, h, kk) => { c.lineWidth = 7; F.pathK(c, [[-90, 30], [80, 30], [80, -50]], kk * 1.5); c.strokeStyle = RED; c.lineWidth = 5; if (kk > 0.6) { c.beginPath(); c.arc(80, 30, 22, 0, TAU); c.stroke(); } }, 'corners');
  F.sketch(ctx, 330, 860, 330, 250, 0.04, (t - ld + 0.2) / 0.6, (c, w, h, kk) => { c.lineWidth = 7; F.pathK(c, [[-70, 40], [0, -40], [70, 40]], kk * 1.4); F.pathK(c, [[-100, 60], [100, 60]], kk * 1.4 - 0.5); }, 'how to land');
} });
for (const f of FALL_T) sfx('thump', at('k_falls', null, f + 0.22), -27, { a: { f0: 120, f1: 60, d: 0.12 } });

shot('k_you', KI, (S, t) => {
  const no = S.c('nothing', 2.3);
  const pos = [0.75, 0, 0.62], k = t > 0.6 && t < 2.6 ? (t < 0.85 ? (t - 0.6) / 0.25 : t < 2.0 ? 1 : 1 - (t - 2.0) / 0.6) : 0;
  if (k > 0) plop(S, pos, 0.6, k, { face: 'happy' }); else toddle(S, pos, 0.6, { face: 'laugh', st: { pose: 'cheer' } });
  return kiCam(S, { p: [1.55, 0.72, 1.95], p2: [1.45, 0.7, 1.8], l: [0.72, 0.38, 0.58], f: 36 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const no = S.c('nothing', 2.3);
  const h = headTop(TOD, 0.3);
  F.bubbleAt(ctx, h, (c, R) => { c.fillStyle = INK; c.font = `900 ${R * 0.9}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 4); }, (t - no + 0.1) / 0.4, { r: 86, dx: -190, dy: -120 });
  tag(ctx, 1450, 260, 'Lesson learned: none', 'problem', tagIn(t, no + 0.3), { rot: 0.04 });
} });
sfx('thump', at('k_you', null, 0.82), -24, { a: { f0: 110, f1: 55, d: 0.16 } });

// ======================================================================= the kitchen; the oven door, warm, then hot
shot('k_walk', KI, (S, t) => {
  const w = walk(t, 0.3, S.dur - 0.2, [1.4, 0, 0.9], [-0.95, 0, -0.95], 11);
  toddle(S, w.pos, w.ry, { walk: w.walk, face: 'surprised', headYaw: Math.sin(t * 1.3) * 0.5, headPitch: -0.15 });
  pose(KI.mum, KI.mum.baseScale, { pos: MUM_SINK, ry: Math.PI, T: S.T, pose: 'table', face: 'neutral', headPitch: 0.3 });
  ovenHeat(0.15);
  return kiCam(S, { p: [-1.6, 0.55, 1.3], p2: [-1.75, 0.5, 1.0], l: [0.2, 0.4, -0.6], f: 40 });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  tag(ctx, 330, 860, 'Walking now', 'time', tagIn(t, 0.5), { rot: -0.04 });
} });
sfx('footstep', at('k_walk', null, 1.0), -34, { a: { surface: 'tile' } }); sfx('footstep', at('k_walk', null, 1.6), -34, { a: { surface: 'tile' } }); sfx('footstep', at('k_walk', null, 2.2), -34, { a: { surface: 'tile' } });

export function atOven(S, t, o = {}) {
  const hand = o.hand ?? 0;                           // 0 arms down .. 1 right palm flat on the glass
  toddle(S, AT_OVEN, OVEN_RY, { pose: { l: [0.18, -0.1, -0.35], r: [lerp(0.18, 0.05, hand), lerp(-0.1, -1.35, hand), lerp(-0.35, -0.05, hand)] }, face: o.face || 'happy',
    look: o.look || { x: 0, y: 0.1 }, headPitch: o.headPitch ?? 0.05, headYaw: o.headYaw || 0 });
  pose(KI.mum, KI.mum.baseScale, { pos: MUM_SINK, ry: Math.PI, T: S.T, pose: 'table', face: 'neutral', headPitch: 0.3, ...(o.mum || {}) });
}
const ovenCam = (S, o = {}) => kiCam(S, { p: [-1.95, 0.62, -0.72], p2: [-1.85, 0.58, -0.84], l: [-1.12, 0.45, -1.6], f: 38, ...o });
shot('k_door', KI, (S, t) => {
  const ht = S.c('hot', 2.2), pr = S.c('press', 3.3);
  ovenHeat(lerp(0.3, 1, clamp((t - ht + 0.5) / 1.0)));
  atOven(S, t, { hand: clamp((t - pr + 0.4) / 0.4), face: t > pr ? 'happy' : 'surprised', headPitch: 0.1 });
  return ovenCam(S);
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const ht = S.c('hot', 2.2), pr = S.c('press', 3.3), lv = S.c('leave', 6.6);
  const g = scr(GLASS);
  // heat shimmer over the glass
  const hk = clamp((t - 0.3) / 1.5); ctx.save(); ctx.globalAlpha = 0.5 * hk; ctx.strokeStyle = '#ffb070'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let j = 0; j <= 16; j++) { const yy = g.y - 60 - j * 12, xx = g.x - 90 + i * 60 + Math.sin(j * 0.8 + S.T * 6 + i) * 8; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore();
  // a thermometer climbing
  const temp = clamp((t - 0.3) / (ht + 1.0));
  ctx.save(); ctx.translate(1600, 520); ctx.fillStyle = '#fbf8f1'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -40, -230, 80, 400, 40); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 200, 60, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 200, 44, 0, TAU); ctx.fill(); rr(ctx, -16, 150 - 360 * temp, 32, 360 * temp + 20, 16); ctx.fill();
  label(ctx, 0, -260, t < ht ? 'warm' : 'hot', 64, t < ht ? AMBER : RED); ctx.restore();
  if (t > lv) tag(ctx, 330, 860, 'And leave it there', 'problem', tagIn(t, lv), { rot: -0.04 });
} });
sfx('beep', at('k_door', null, 0.4), -34, { a: { f: 600, d: 0.08 } }); sfx('pop', at('k_door', 'press', 0.0), -30, { a: { f0: 300, f1: 200, d: 0.05 } });

// ======================================================================= the withdrawal reflex: skin -> spinal cord -> back to the arm, before the brain hears
const FIG = { hand: [178, 20], elbow: [150, -110], shoulder: [100, -200], spineHi: [0, -205], spineLo: [0, -40], brain: [0, -305] };
function reflexBoard(ctx, S, t, o = {}) {
  if (!board(ctx, 960, 560, 1560, 860, o.p ?? 1, { title: o.title ?? 'the withdrawal reflex' })) return;
  const grey = clamp(o.grey ?? 0);
  ctx.save(); ctx.translate(-260, 80); ctx.globalAlpha = lerp(1, 0.55, grey);
  bodyOutline(ctx, 0, 0, 1.0, 1, { fill: '#f6ead6' });
  // spinal cord and brain
  ctx.strokeStyle = '#7a5aa8'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -235); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = '#f2b8c0'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -305, 46, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();
  label(ctx, -70, -120, 'spinal cord', 44, '#7a5aa8', 'right'); label(ctx, -70, -300, 'brain', 44, INK, 'right');
  // a hot stove under the hand
  ctx.fillStyle = '#3a3e45'; rr(ctx, 190, 40, 200, 40, 8); ctx.fill(); ctx.strokeStyle = '#ff6a2a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(290, 40, 60, 12, 0, Math.PI, TAU); ctx.stroke();
  ctx.globalAlpha = lerp(1, 0.3, grey);
  const inP = [FIG.hand, FIG.elbow, FIG.shoulder, FIG.spineHi, [0, -150]];
  nerve(ctx, inP, clamp(o.inK ?? 1), o.inU ?? -1, AMBER, 7);
  if (o.outK > 0) nerve(ctx, [[0, -150], [60, -175], FIG.shoulder, FIG.elbow, [165, -20]], clamp(o.outK), o.outU ?? -1, RED, 7);
  if (o.upK > 0) { ctx.setLineDash([14, 12]); nerve(ctx, [FIG.spineHi, [0, -270]], clamp(o.upK), o.upU ?? -1, BLUE, 6); ctx.setLineDash([]); }
  if (o.yank > 0) { const k = clamp(o.yank); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; F.pathK(ctx, [[250, -20], [270, -90], [230, -150]], k); if (k > 0.8) { ctx.beginPath(); ctx.moveTo(230, -150); ctx.lineTo(258, -140); ctx.moveTo(230, -150); ctx.lineTo(236, -120); ctx.stroke(); } }
  ctx.restore();
  if (o.cross > 0) { ctx.save(); ctx.translate(-260 + 90, 80 - 100); F.cross(ctx, 0, 0, 120, o.cross); ctx.restore(); }
  ctx.restore();
}
shot('k_reflex', KI, (S, t) => { atOven(S, t, { hand: 1 }); ovenHeat(1); return ovenCam(S, { dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const wt = S.c('wait', 3.5), sk = tw('k_reflex', 'skin');
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  reflexBoard(ctx, S, t, { p: (t - 0.1) / 0.5, title: 'anyone else', inK: clamp((t - sk) / 1.2), inU: t > sk ? clamp((t - sk) / 1.2) : -1 });
  if (t > wt) { ctx.save(); ctx.translate(1350, 300); F.bubbleAt(ctx, { x: 0, y: 120 }, (c, R) => { c.fillStyle = INK; c.font = `800 ${R * 0.42}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('no waiting', 0, 0); }, (t - wt) / 0.4, { r: 120, dx: 0, dy: -60 }); ctx.restore(); }
} });
shot('k_spine', KI, (S, t) => { atOven(S, t, { hand: 1 }); ovenHeat(1); return ovenCam(S, { dof: [0.03, 0.03] }); }, { over: (ctx, S, t) => {
  const nm = S.c('name', 4.0), bf = S.c('before', 6.2);
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  reflexBoard(ctx, S, t, { p: 1, title: 'anyone else', inK: 1, outK: clamp((t - 0.3) / 0.6), outU: clamp((t - 0.3) / 0.6), yank: (t - 0.9) / 0.4, upK: t > bf - 0.6 ? clamp((t - bf + 0.6) / 1.6) : 0, upU: t > bf - 0.6 ? clamp((t - bf + 0.6) / 1.6) : -1 });
  if (t > nm) stamp(ctx, 1300, 330, 'WITHDRAWAL REFLEX', (t - nm) / 0.45, RED, -0.06, 0.8);
  if (t > bf + 1.0) burstText(ctx, 700, 190, 'ow!', (t - bf - 1.0) / 0.3, '#FFD23F', 70);
} });
sfx('whoosh', at('k_spine', null, 0.9), -27, { a: { d: 0.25, lo: 800, hi: 5000 } }); sfx('thump', at('k_spine', 'name', 0.05), -26, { a: { f0: 110, f1: 55, d: 0.14 } });

shot('k_never', KI, (S, t) => {
  const ar = S.c('arrive', 3.1);
  atOven(S, t, { hand: 1, face: 'happy', look: { x: 0.3, y: 0.1 } }); ovenHeat(1);
  return ovenCam(S, { p: [-1.8, 0.55, -0.9], p2: [-1.7, 0.52, -1.0], dof: t < ar ? [0.03, 0.03] : [0.006, 0.008] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const ar = S.c('arrive', 3.1), out = clamp((t - ar - 0.4) / 0.4);
  if (out < 1) { ctx.save(); ctx.globalAlpha = (1 - out) * 0.45; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - out; reflexBoard(ctx, S, t, { p: 1, title: 'you', inK: 1, grey: clamp((t - 0.6) / 0.6), cross: (t - 1.2) / 0.4 }); ctx.restore(); }
  if (t > ar) alarmLamp(ctx, 1600, 330, 0.75, (t - ar) / 0.4, { on: 0, plug: 0, T: S.T, label: 'PAIN' });
} });
sfx('click', at('k_never', null, 1.25), -28, { a: { f: 900, d: 0.03 } });

// ======================================================================= Mum turns round: a blister rising on your palm, and you're smiling at her
shot('k_mum', KI, (S, t) => {
  const sm = S.c('smiling', 4.6);
  ovenHeat(1);
  const MUM_TO = [-1.6, 0, -1.0], turn = clamp((t - 0.3) / 0.4), w = walk(t, 1.1, 2.6, MUM_SINK, MUM_TO, 13);
  pose(KI.mum, KI.mum.baseScale, { pos: w.pos, ry: t < 1.1 ? lerp(Math.PI, angTo(MUM_SINK, AT_OVEN), E.io2(turn)) : t < 2.6 ? w.ry : angTo(MUM_TO, AT_OVEN), walk: w.walk, T: S.T,
    pose: t < 1.1 ? 'table' : 'reach', face: 'shocked', headPitch: 0.25 });
  const turned = clamp((t - 2.0) / 0.5);
  toddle(S, [AT_OVEN[0] + 0.1 * turned, 0, AT_OVEN[2] + 0.25 * turned], lerp(OVEN_RY, 0.25, E.io2(turned)), { pose: t > sm - 0.6 ? { l: [0.18, -0.1, -0.35], r: [0.25, -1.75, -0.9] } : 'relax', face: 'laugh', look: { x: 0.3, y: -0.3 }, headPitch: -0.25 });
  if (t < 2.4) return kiCam(S, { p: [-0.3, 1.0, 0.9], p2: [-0.25, 0.95, 0.75], l: [-0.35, 0.75, -1.3], f: 40 });
  const a = faceCam(TOD, 0.25, 0.85, 0.0, 0.2);
  return kiCam(S, { p: a.p, l: [a.l[0], a.l[1] - 0.05, a.l[2]], f: 34, t0: 2.4, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sm = S.c('smiling', 4.6);
  if (t > 2.5) { TOD.root.updateMatrixWorld(true); const h = scr(worldOf(TOD.arms[1].hand, [0, -0.02, 0.05])); const k = clamp((t - 2.9) / 0.6);
    ctx.save(); ctx.fillStyle = 'rgba(255,236,226,0.95)'; ctx.strokeStyle = '#c96a6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y, 16 * k, 13 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(h.x - 5 * k, h.y - 4 * k, 4 * k, 0, TAU); ctx.fill(); ctx.restore();
    ring(ctx, h.x, h.y, 75, 60, (t - 3.2) / 0.4); tag(ctx, 1450, 260, 'A blister', 'problem', tagIn(t, 3.4), { rot: 0.04 }); }
} });
sfx('thump', at('k_mum', null, 0.35), -30, { a: { f0: 90, f1: 50, d: 0.12 } });
sfx('footstep', at('k_mum', null, 1.3), -30, { a: { surface: 'tile' } }); sfx('footstep', at('k_mum', null, 1.7), -30, { a: { surface: 'tile' } }); sfx('footstep', at('k_mum', null, 2.1), -30, { a: { surface: 'tile' } });

// ======================================================================= this time, the doctors want answers
shot('k_answers', DR, (S, t) => {
  pose(DR.doctor, DR.doctor.baseScale, { pos: [1.5, 0, -1.15], ry: -Math.PI / 2, seated: true, T: S.T, pose: 'table', face: 'worried', headPitch: 0.15, look: { x: 0, y: 0.1 } });
  lapBaby(DRX.mum, DRX.kid, [-0.45, 0, -1.0], Math.PI / 2, S, { s: AGE.toddler, recline: 0.15, babyFace: 'happy', mumFace: 'worried', babyPose: { l: [0.18, -0.1, -0.35], r: [0.3, -1.2, -0.7] } });
  return C(S, { p: [0.5, 1.3, 1.5], p2: [0.5, 1.26, 1.3], l: [0.5, 0.88, -1.1], f: 38, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  DRX.kid.root.updateMatrixWorld(true); const h = scr(worldOf(DRX.kid.arms[1].hand));
  ctx.save(); ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#c9c2b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y, 26, 22, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  tag(ctx, 330, 860, 'This time: answers', 'fact', tagIn(t, 0.4), { rot: -0.04 });
} });
