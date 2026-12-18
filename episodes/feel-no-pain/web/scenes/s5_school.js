// AGE 7: school. Faking it (watch and copy), the 2006 study callback, the limp you can't fake, the broken shin,
// the old healed breaks, the hard part for your parents, the consultant's letter, the nightly check and the rules.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk, angTo } from '../common.js';
import { FI, DR, LV, BR, SOFA_SEAT } from './world.js';
import { AGE, pose, DRX, LVX, BRX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, board, label, bodyOutline, shinXray, INK, RED, BLUE, GREEN, AMBER, CREAM } from './pfx.js';
import { headTop, headAt, sparkles } from './zfx.js';

const scr = (v) => toScreen(v);
const darkBg = (ctx, a = 0.5) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// ---------------------------------------------------------------- the school field at break time (the school stays in the background)
const PG = [0, 0, -3];
const YOU7 = [0.6, 0, -2.2];
function breakTime(S, n = 7, o = {}) {
  FI.school.visible = true; FI.shadowArea(12, [0, 0, -4]);
  FI.kids.slice(0, n).forEach((K, i) => {
    if (o.skip && o.skip.includes(i)) return;
    const f = (u) => { const ph = u * 0.45 + i * 1.9, r = 2.0 + (i % 3) * 0.9; return [PG[0] - 0.6 + Math.sin(ph * 0.8 + i) * r * 1.4, 0, PG[2] - 2.6 + Math.cos(ph * 0.6 + i * 2) * r * 0.7]; };
    const a = f(S.T), b = f(S.T + 0.05);
    pose(K, AGE.seven * (0.96 + (i % 3) * 0.04), { pos: a, ry: Math.atan2(b[0] - a[0], b[2] - a[2]), T: S.T + i, walk: S.T * 11 + i * 3, pose: i % 2 ? 'cheer' : 'relax', face: 'happy', headPitch: 0 });
  });
}
const you7 = (S, st = {}) => pose(FI.you, AGE.seven, { pos: YOU7, ry: 0.3, T: S.T, pose: 'relax', face: 'happy', ...st });
// a kid who falls over: k 0..1 down onto one knee, hands on it, wincing
const FALLER = [-0.55, 0, -2.6];
const KNEE_GRAB = { l: [0.15, -1.0, -0.35], r: [0.15, -1.0, -0.35] };
function fallKid(S, k) {
  const K = FI.kids[0], kk = E.out3(clamp(k));
  const hop = kk > 0.3 ? Math.abs(Math.sin(S.T * 6)) * 0.04 : 0;
  pose(K, AGE.seven, { pos: [FALLER[0], hop, FALLER[2]], ry: 0.75, T: S.T, lean: 0.5 * kk, pose: kk > 0.3 ? KNEE_GRAB : 'cheer',
    face: kk > 0.3 ? 'sad' : 'happy', headPitch: 0.2 * kk, look: { x: 0, y: 0.3 * kk } });
  if (kk > 0.3) K.legs[0].hip.rotation.x = -0.45 * kk;
  return K;
}

// an X-ray of the shin, drawn on a dark panel (2D); rings round the old breaks by ring (0..1)
function xrayPanel(ctx, x, y, p, o = {}) {
  if (p <= 0) return;
  const e = E.outBack(clamp(p / 0.45)), w = 520, h = 700;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.03); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#d9dde0'; rr(ctx, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 16); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#0d1620'; rr(ctx, -w / 2, -h / 2, w, h, 8); ctx.fill();
  ctx.translate(-w / 2, -h / 2); shinXray(ctx, w, h, o.k ?? 1, o.healed ?? 0);
  if (o.ring > 0) { ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 6; for (const [i, yy] of [[0, h * 0.26], [1, h * 0.68]]) { const q = clamp(o.ring * 2 - i * 0.6); if (q <= 0) continue; ctx.beginPath(); ctx.ellipse(w / 2 - 4, yy, 130, 50, 0.08, -Math.PI / 2, -Math.PI / 2 + TAU * q); ctx.stroke(); } }
  ctx.restore();
}

// ======================================================================= AGE 7: school
shot('c_label', FI, (S, t) => {
  breakTime(S); you7(S, { walk: undefined, ry: 0.2, face: 'happy' });
  return C(S, { p: [3.4, 1.6, 4.2], p2: [3.0, 1.5, 3.7], l: [0, 0.8, -3.5], f: 34, dof: [0.003, 0.006] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'AGE 7', 'school', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('c_label', null, 0.15), -24, { seed: 101 }); sfx('thump', at('c_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });
sfx('whoosh', at('c_label', null, 0.9), -32, { a: { d: 0.5, lo: 400, hi: 2400, peak: 0.6 } });

// how to fake it: the face you practise
shot('c_fake', FI, (S, t) => {
  const hw = S.c('how', 3.4);
  breakTime(S, 7, { skip: [0] });
  const fake = t > hw - 0.1;
  you7(S, { pose: fake ? 'cheeks' : 'relax', face: fake ? (Math.sin(t * 5) > 0 ? 'sad' : 'worried') : 'happy', headPitch: fake ? 0.1 : 0, ry: 0.35 });
  return C(S, { p: [1.25, 1.05, -0.65], p2: [1.15, 1.02, -0.95], l: [0.6, 0.85, -2.2], f: 38, dof: [0.006, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const hw = S.c('how', 3.4);
  F.sticky(ctx, 1450, 300, 'the strangest\nskill of all', (t - 0.8) / 0.4, { rot: 0.05 });
  if (t > hw) { tag(ctx, 1460, 720, 'How to fake it', 'problem', tagIn(t, hw), { rot: -0.04 }); const h = headTop(FI.you, 0.12); sparkles(ctx, h.x, h.y, 1, (t - hw) / 0.6, 7); }
} });
sfx('pop', at('c_fake', 'how', 0.0), -28, { seed: 111 });

// when other kids fall over, they wince and grab their knees; you watch, and you copy
shot('c_watch', FI, (S, t) => {
  const cp = S.c('copy', 3.8);
  breakTime(S, 7, { skip: [0] }); fallKid(S, (t - 0.4) / 0.5);
  const copy = t > cp - 0.1, k = E.out3(clamp((t - cp + 0.1) / 0.4));
  you7(S, { pos: YOU7, ry: copy ? 0.0 : angTo(YOU7, FALLER), pose: copy ? KNEE_GRAB : 'relax', face: copy ? 'sad' : 'neutral', lean: 0.35 * k, headPitch: copy ? 0.2 : 0.05, look: { x: 0, y: copy ? 0.3 : 0 } });
  if (k > 0) FI.you.legs[0].hip.rotation.x = -0.45 * k;
  return C(S, { p: [0.25, 1.05, 0.9], p2: [0.2, 1.0, 0.6], l: [0.05, 0.6, -2.4], f: 34, dof: [0.005, 0.008] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const cp = S.c('copy', 3.8);
  FI.kids[0].root.updateMatrixWorld(true);
  if (t > 0.8) { const k = worldOf(FI.kids[0].legs[0].knee); const p = scr(k); ring(ctx, p.x, p.y, 70, 55, (t - 0.8) / 0.4); }
  if (t > 1.6) tag(ctx, 360, 260, 'They wince', 'fact', tagIn(t, 1.6), { rot: -0.04 });
  if (t > cp) { const a = headAt(FI.kids[0]), b = headAt(FI.you); F.arrow(ctx, a.x + 40, a.y - 80, b.x - 40, b.y - 90, (t - cp) / 0.4, '#FFD23F', 8); tag(ctx, 1480, 260, 'So you copy', 'problem', tagIn(t, cp + 0.15), { rot: 0.04 }); }
} });
sfx('thump', at('c_watch', null, 0.7), -27, { a: { f0: 150, f1: 70, d: 0.18, click_amt: 0.3 } }); sfx('whoosh', at('c_watch', 'copy', -0.1), -31, { a: { d: 0.3, lo: 500, hi: 2500, peak: 0.5 } });

// the 2006 study: the families acted hurt after football tackles, because they knew it was expected
function tackle(c, w, h, k) {      // two heads bumping, impact star
  const T = 0; c.save();
  head(c, -60 + 14 * k, 0, 44, { face: 'determined', T, seed: 21 }); head(c, 60 - 14 * k, 6, 44, { face: 'happy', T, seed: 22 });
  c.fillStyle = '#FFD23F'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 14 : 30; c.lineTo(Math.cos(a) * r, -50 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
  c.restore();
}
function actHurt(c, w, h, k) {
  head(c, -20, 10, 52, { face: 'sad', T: 0, seed: 23 });
  c.fillStyle = INK; c.font = '800 46px Caveat'; c.textAlign = 'center'; c.fillText('"ow!"', 70, -40);
}
shot('c_study', FI, (S, t) => {
  breakTime(S, 7, { skip: [] }); you7(S, { pos: [3.5, 0, -6], ry: -0.4 });
  return C(S, { p: [2.4, 1.4, 3.2], p2: [2.2, 1.35, 2.8], l: [-0.5, 0.7, -4], f: 30, dof: [0.02, 0.02] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const tk = S.c('tackle', 4.5), ex = S.c('expected', 6.7);
  darkBg(ctx, 0.55);
  if (board(ctx, 960, 520, 1480, 760, (t - 0.1) / 0.5, { title: 'the families in the 2006 study' })) {
    ctx.restore();
  }
  F.sketch(ctx, 640, 560, 520, 400, -0.04, (t - 0.6) / 0.6, (c, w, h, k) => tackle(c, w, h, clamp((t - tk + 0.4) / 0.4)), 'a football tackle');
  F.sketch(ctx, 1280, 560, 520, 400, 0.04, (t - tk + 0.1) / 0.6, (c, w, h, k) => actHurt(c, w, h, k), 'then: act hurt');
  if (t > tk + 0.3) F.arrow(ctx, 910, 560, 1010, 560, (t - tk - 0.3) / 0.3, INK, 8);
  stamp(ctx, 960, 860, 'EXPECTED', (t - ex) / 0.35, RED, -0.05, 0.95);
} });
sfx('paper', at('c_study', null, 0.15), -27, { seed: 121 }); sfx('thump', at('c_study', 'tackle', -0.05), -27, { a: { f0: 160, f1: 80, d: 0.12, click_amt: 0.5 } });
sfx('thump', at('c_study', 'expected', 0.0), -25, { a: { f0: 120, f1: 60, d: 0.15, click_amt: 0.4 } });

// but you can't fake a limp you don't know you need
shot('c_limp', FI, (S, t) => {
  breakTime(S, 7);
  const w = walk(t, 0, S.dur, [-1.6, 0, -1.4], [1.4, 0, -0.6], 9);
  pose(FI.you, AGE.seven, { pos: w.pos, ry: w.ry, walk: w.walk, T: S.T, pose: 'relax', face: 'happy' });
  return C(S, { p: [0.0, 0.9, 2.6], p2: [0.3, 0.9, 2.4], l: [0.0, 0.55, -1.0], f: 36, dof: [0.006, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  F.sticky(ctx, 1440, 300, 'limp?', (t - 0.5) / 0.4, { rot: 0.06 });
  if (t > 1.2) tag(ctx, 420, 280, "You don't know you need one", 'problem', tagIn(t, 1.2), { rot: -0.04 });
} });
for (let i = 0; i < 4; i++) sfx('footstep', at('c_limp', null, 0.3 + i * 0.62), -33, { a: { surface: 'grass' }, seed: 130 + i });

// your teacher notices you running a little strangely; an X-ray shows your shin is broken
const PEP7 = [2.0, 0, 0.6];
shot('c_teacher', FI, (S, t) => {
  const xr = S.c('xray', 4.4);
  breakTime(S, 7);
  const w = walk(t, 0, xr, [-1.4, 0, -1.8], [1.6, 0, -1.3], 12), odd = Math.sin(S.T * 11);
  pose(FI.you, AGE.seven, { pos: w.pos, ry: w.ry, walk: w.walk, T: S.T, pose: 'relax', face: 'happy', leanZ: 0.09 * odd, hipTilt: 0.12 * odd, bob: Math.max(0, odd) * 0.05 });
  pose(FI.pe, FI.pe.baseScale, { pos: PEP7, ry: angTo(PEP7, w.pos), T: S.T, pose: t > 1.6 ? 'think' : 'hips', face: t > 1.6 ? 'worried' : 'neutral', headPitch: 0.1 });
  return C(S, { p: [0.2, 1.45, 3.8], p2: [0.35, 1.42, 3.5], l: [1.3, 0.8, -0.8], f: 34, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const xr = S.c('xray', 4.4);
  if (t > 1.0 && t < xr) { const P = FI.you; P.root.updateMatrixWorld(true); const p = scr(worldOf(P.legs[1].knee)); ring(ctx, p.x, p.y + 20, 60, 70, (t - 1.0) / 0.4); tag(ctx, 420, 260, 'Running a little strangely', 'problem', tagIn(t, 1.2), { rot: -0.04 }); }
  if (t > xr - 0.3) { darkBg(ctx, 0.6 * clamp((t - xr + 0.3) / 0.3)); xrayPanel(ctx, 960, 520, (t - xr + 0.2) / 0.5, { k: clamp((t - xr - 0.4) / 0.8) }); if (t > xr + 1.2) tag(ctx, 1450, 300, 'Broken shin', 'problem', tagIn(t, xr + 1.2), { rot: 0.05 }); }
} });
sfx('click', at('c_teacher', 'xray', -0.1), -26, { a: { f: 600, d: 0.05 } }); sfx('thump', at('c_teacher', 'xray', 0.0), -28, { a: { f0: 90, f1: 50, d: 0.25 } });
sfx('crackle', at('c_teacher', 'xray', 0.45), -31, { a: { dur: 0.6 } });

// and it isn't the first: older breaks, already healed, that you never knew about (the consultant at the lightbox)
const DOC_LB = [-0.78, 0, -1.68];
shot('c_first', DR, (S, t) => {
  const ol = S.c('older', 1.8), kn = S.c('knew', 4.8);
  const ringK = clamp((t - ol) / 1.4), healed = clamp((t - ol + 0.3) / 0.6);
  DRX.lightbox.visible = true;
  DRX.setXray('shin' + Math.round(healed * 10) + '_' + Math.round(ringK * 24), (x, w, h) => {
    shinXray(x, w, h, 1, healed);
    if (ringK > 0) { x.strokeStyle = '#ff5a4a'; x.lineWidth = 8; for (const [i, yy] of [[0, h * 0.26], [1, h * 0.68]]) { const q = clamp(ringK * 2 - i * 0.6); if (q <= 0) continue; x.beginPath(); x.ellipse(w / 2 - 4, yy, 140, 56, 0.08, -Math.PI / 2, -Math.PI / 2 + TAU * q); x.stroke(); } }
  });
  pose(DR.doctor, DR.doctor.baseScale, { pos: DOC_LB, ry: angTo(DOC_LB, [-0.15, 0, -2.08]) - 0.5, T: S.T, pose: t > ol ? 'point' : 'relax', face: t > kn ? 'worried' : 'neutral', headPitch: -0.05 });
  return C(S, { p: [0.75, 1.5, -0.3], p2: [0.6, 1.5, -0.55], l: [-0.3, 1.45, -2.0], f: 36, dof: [0.004, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ol = S.c('older', 1.8), kn = S.c('knew', 4.8);
  if (t > ol + 0.5) tag(ctx, 1460, 300, 'Older breaks', 'fact', tagIn(t, ol + 0.5), { rot: 0.04 });
  if (t > ol + 1.2) tag(ctx, 1460, 420, 'Already healed', 'fact', tagIn(t, ol + 1.2), { rot: -0.03 });
  if (t > kn) tag(ctx, 1460, 540, 'Felt: nothing', 'problem', tagIn(t, kn), { rot: 0.04 });
} });
sfx('scribble', at('c_first', 'older', 0.1), -30, { seed: 141 }); sfx('scribble', at('c_first', 'older', 0.8), -30, { seed: 142 });

// the hard part for your parents: old, unexplained fractures can look like a child who's being hurt at home
function sofaPair(S, o = {}) {
  pose(LV.mum, LV.mum.baseScale, { pos: SOFA_SEAT(-0.5), ry: -Math.PI / 2, seated: true, T: S.T, pose: o.mumPose || 'cross', face: o.mumFace || 'worried', headPitch: 0.15 });
  pose(LVX.dad, LVX.dad.baseScale, { pos: SOFA_SEAT(0.6), ry: -Math.PI / 2 - 0.15, seated: true, T: S.T, pose: o.dadPose || 'think', face: o.dadFace || 'worried', headPitch: 0.2 });
}
shot('c_hard', LV, (S, t) => {
  LV.mood('night'); sofaPair(S, { mumPose: t > 3 ? 'facepalm' : 'cross' });
  return C(S, { p: [-2.0, 1.5, 0.25], p2: [-1.8, 1.48, 0.2], l: [1.0, 1.02, -0.08], f: 32, dof: [0.004, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  const lk = S.c('look', 2.9);
  if (t > 0.6 && t < lk) tag(ctx, 420, 260, 'For your parents', 'time', tagIn(t, 0.6), { rot: -0.04 });
  if (t > lk - 0.2) {
    darkBg(ctx, 0.55 * clamp((t - lk + 0.2) / 0.3));
    if (board(ctx, 960, 520, 1400, 640, (t - lk + 0.1) / 0.5, { title: 'old, unexplained fractures...' })) {
      // a little X-ray, an arrow, a house with a question mark: the suspicion, drawn gently
      ctx.save(); ctx.translate(-380, 60); ctx.fillStyle = '#0d1620'; rr(ctx, -110, -150, 220, 300, 10); ctx.fill(); ctx.translate(-100, -140); ctx.scale(200 / 520, 280 / 700); shinXray(ctx, 520, 700, 1, 1); ctx.restore();
      F.arrow(ctx, -200, 60, 120, 60, (t - lk - 0.5) / 0.4, INK, 9);
      if (t > lk + 0.8) { ctx.save(); ctx.translate(380, 70); ctx.globalAlpha = clamp((t - lk - 0.8) / 0.4);
        ctx.fillStyle = '#e9c9a0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-130, -20); ctx.lineTo(0, -140); ctx.lineTo(130, -20); ctx.lineTo(130, 140); ctx.lineTo(-130, 140); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8A5A3A'; rr(ctx, -30, 50, 60, 90, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = RED; ctx.font = '900 120px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 20); ctx.restore(); }
      ctx.restore();
    }
  }
} });
sfx('paper', at('c_hard', 'look', -0.1), -27, { seed: 151 });

// families like yours have been investigated, before anyone worked out the real cause
shot('c_invest', LV, (S, t) => {
  LV.mood('day'); sofaPair(S, { mumPose: 'cross', dadPose: 'cross' });
  LVX.pouffe.visible = true; LVX.pouffe.position.set(-0.25, 0, -0.8);
  pose(LVX.midwife, LVX.midwife.baseScale, { pos: [-0.2, 0, -0.8], ry: angTo([-0.2, 0, -0.8], [1.0, 0, -0.1]), seated: true, T: S.T, pose: 'write', face: 'neutral', headPitch: 0.35, look: { x: 0, y: 0.4 } });
  LVX.card.visible = true; LVX.midwife.root.updateMatrixWorld(true); const hd = worldOf(LVX.midwife.arms[0].hand); place(LV.scene, LVX.card, [hd.x + 0.05, hd.y + 0.02, hd.z], [-1.2, 0, 0], 1.3);
  return C(S, { p: [-1.25, 1.4, 1.05], p2: [-1.1, 1.38, 0.95], l: [0.8, 0.85, -0.12], f: 32, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const bf = S.c('before', 2.6);
  tag(ctx, 420, 260, 'Investigated', 'problem', tagIn(t, 0.5), { rot: -0.04 });
  if (t > bf) tag(ctx, 1460, 300, 'Before the real cause was found', 'fact', tagIn(t, bf), { rot: 0.04 });
} });
sfx('scribble', at('c_invest', null, 0.8), -32, { seed: 161 }); sfx('scribble', at('c_invest', null, 2.0), -32, { seed: 162 });

// it takes a letter from your consultant to explain: your body simply doesn't report damage
function letterPage(ctx, x, y, p, hi) {
  if (p <= 0) return;
  const e = E.outBack(clamp(p / 0.45));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fffdf7'; ctx.fillRect(-330, -420, 660, 840); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#2E4A7A'; ctx.fillRect(-330, -420, 660, 16);
  ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.font = '800 30px Montserrat'; ctx.fillText("CHILDREN'S CLINIC", -280, -340);
  ctx.font = '600 24px Montserrat'; ctx.fillStyle = '#6a5a4a'; ctx.fillText('To whom it may concern', -280, -270);
  ctx.fillStyle = INK; ctx.font = '500 26px Montserrat';
  const lines = ['This child was born unable to feel pain.', 'It is a rare genetic condition.', '', 'Breaks and bruises can happen', 'without anyone noticing,'];
  lines.forEach((l, i) => ctx.fillText(l, -280, -200 + i * 44));
  const hy = -200 + 5 * 44 + 10;
  if (hi > 0) { ctx.fillStyle = 'rgba(255,210,63,0.75)'; ctx.fillRect(-290, hy - 34, 600 * clamp(hi), 48); }
  ctx.fillStyle = INK; ctx.font = '800 28px Montserrat'; ctx.fillText('because the body does not report damage.', -280, hy);
  ctx.font = '500 26px Montserrat'; ctx.fillText('Please call me with any questions.', -280, hy + 80);
  ctx.font = '700 44px Caveat'; ctx.fillText('Your consultant', -280, hy + 190);
  ctx.restore();
}
shot('c_letter', DR, (S, t) => {
  const MUMP = [-0.45, 0, -0.55];
  pose(DRX.mum, DRX.mum.baseScale, { pos: MUMP, ry: Math.PI / 2 + 0.3, T: S.T, pose: 'hold', face: 'tender', headPitch: 0.3, look: { x: 0, y: 0.4 } });
  pose(DR.doctor, DR.doctor.baseScale, { pos: [0.55, 0, -0.45], ry: -Math.PI / 2 - 0.3, T: S.T, pose: 'present', face: 'happy', headPitch: 0.05 });
  DRX.mum.root.updateMatrixWorld(true); const h = worldOf(DRX.mum.arms[1].hand); DRX.letter.visible = true; place(DR.scene, DRX.letter, [h.x + 0.08, h.y + 0.04, h.z], [-0.9, 0.3, 0], 1);
  return C(S, { p: [0.05, 1.45, 1.75], p2: [0.05, 1.42, 1.55], l: [0.05, 1.0, -0.5], f: 32, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const rp = S.c('report', 3.2);
  if (t > 0.9) { darkBg(ctx, 0.5 * clamp((t - 0.9) / 0.3)); letterPage(ctx, 1260, 540, (t - 1.0) / 0.5, (t - rp + 0.1) / 0.8); }
  tag(ctx, 380, 260, 'A letter from your consultant', 'fact', tagIn(t, 0.3), { rot: -0.04 });
} });
sfx('paper', at('c_letter', null, 1.0), -26, { seed: 171 }); sfx('scribble', at('c_letter', 'report', 0.0), -31, { seed: 172 });

// the nightly routine: head to toe, with a torch
const BED7 = { x: -0.95, z: -1.35 };
function bedCheck(S, o = {}) {
  BR.mood('night'); BR.lamp && (BR.lamp.visible = true);
  pose(BR.you, AGE.seven, { pos: [BED7.x, 0.19, BED7.z + 0.15], inBed: true, recline: 0, T: S.T, pose: o.youPose || 'relax', face: o.youFace || 'happy', headPitch: o.youPitch ?? 0, headYaw: o.youYaw ?? 0.2, look: o.youLook });
  const MP = [-0.2, 0, -1.3];
  pose(BR.mum, BR.mum.baseScale, { pos: MP, ry: angTo(MP, [BED7.x, 0, BED7.z]), T: S.T, pose: o.mumPose || { l: [0.2, -0.3, -0.4], r: [0.25, -1.1, -0.6] }, face: 'tender', lean: 0.15, headPitch: 0.35, look: { x: 0, y: 0.3 } });
  const DP = [-1.85, 0, -0.95];
  if (o.dad !== false) pose(BRX.dad, BRX.dad.baseScale, { pos: DP, ry: angTo(DP, [BED7.x, 0, BED7.z]), T: S.T, pose: 'cross', face: 'tender', headPitch: 0.2 });
  BR.mum.root.updateMatrixWorld(true); const hd = worldOf(BR.mum.arms[1].hand);
  BR.torch.visible = true; place(BR.scene, BR.torch, [hd.x, hd.y, hd.z], [0, angTo(MP, [BED7.x, 0, BED7.z]), Math.PI / 2 - 0.4], 1);
  BR.torchLight.intensity = 0.5; BR.torchLight.position.set(lerp(hd.x, BED7.x, 0.4), hd.y + 0.05, lerp(hd.z, BED7.z, 0.4));
}
shot('c_routine', BR, (S, t) => {
  bedCheck(S, { youFace: 'happy' });
  return C(S, { p: [-0.9, 1.45, 1.6], p2: [-0.92, 1.4, 1.35], l: [-0.95, 0.82, -1.3], f: 30, dof: [0.004, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  const nt = S.c('night', 2.8);
  tag(ctx, 380, 260, 'A new routine', 'time', tagIn(t, 0.4), { rot: -0.04 });
  if (t > nt) tag(ctx, 1460, 300, 'Every night', 'time', tagIn(t, nt), { rot: 0.04 });
  if (t > nt + 1.4) tag(ctx, 1460, 420, 'Head to toe', 'fact', tagIn(t, nt + 1.4), { rot: -0.03 });
} });
sfx('click', at('c_routine', null, 0.6), -29, { a: { f: 1200, d: 0.03 } });

// skin, joints, mouth, eyes: looking for the injuries you can't feel
const CHECKS = [['Skin', 'start', [-150, -40]], ['Joints', 'joints', [-90, 160]], ['Mouth', 'mouth', [0, -265]], ['Eyes', 'eyes', [0, -320]]];
shot('c_list', BR, (S, t) => {
  const mo = S.c('mouth', 1.9);
  bedCheck(S, { youFace: t > mo && t < mo + 0.8 ? 'laugh' : 'happy', dad: false, youYaw: 0.5 });
  return C(S, { p: [-0.1, 1.05, -0.35], p2: [-0.15, 1.03, -0.45], l: [-0.95, 0.85, -1.3], f: 36, dof: [0.005, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ts = CHECKS.map(([n, c], i) => i === 0 ? 0.2 : S.c(c, [0, 1.2, 1.9, 2.7][i])), lk = S.c('looking', 4.1);
  darkBg(ctx, 0.4);
  if (board(ctx, 1450, 520, 640, 760, (t - 0.05) / 0.4, { title: 'tonight' })) {
    CHECKS.forEach(([n], i) => { if (t < ts[i] - 0.1) return; const y = -200 + i * 120;
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-240, y - 38, 52, 52);
      label(ctx, -160, y, n, 64, INK, 'left', 'Montserrat', 800);
      const k = clamp((t - ts[i] - 0.15) / 0.25); if (k > 0) { ctx.strokeStyle = GREEN; ctx.lineWidth = 9; F.pathK(ctx, [[-232, y - 14], [-214, y + 4], [-180, y - 40]], k); } });
    ctx.restore();
  }
  bodyOutline(ctx, 520, 560, 0.95, (t - 0.1) / 0.4, { a: 0.95 });
  CHECKS.forEach(([n, c, [dx, dy]], i) => { if (t > ts[i]) { const x = 520 + dx * 0.95, y = 560 + dy * 0.95; ring(ctx, x, y, 50, 40, (t - ts[i]) / 0.3); } });
} });
for (const c of [null, 'joints', 'mouth', 'eyes']) sfx('click', at('c_list', c, c ? 0.15 : 0.35), -29, { a: { f: 1400, d: 0.025 } });

// the rules that replace the feeling
const RULES = [['blood', 3.0, 'Bleeding?', RED], ['swell', 5.1, 'Swelling?', BLUE], ['wrong', 7.4, 'Looks wrong?', AMBER]];
shot('c_rules', BR, (S, t) => {
  BR.mood('day'); BR.ceil && (BR.ceil.visible = false);
  pose(BR.you, AGE.seven, { pos: [-0.1, 0, -0.5], ry: 0.55, T: S.T, pose: t < 1.2 ? 'relax' : 'point', face: 'determined', headPitch: 0 });
  return C(S, { p: [0.4, 1.0, 1.5], p2: [0.38, 0.98, 1.35], l: [0.55, 0.75, -0.5], f: 34, dof: [0.008, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  darkBg(ctx, 0.35);
  if (board(ctx, 1300, 540, 960, 880, (t - 0.1) / 0.5, { title: 'my rules', rot: 0.02, fill: '#fff8e8' })) {
    RULES.forEach(([c, fb, q, col], i) => { const tt = S.c(c, fb); if (t < tt - 0.15) return; const y = -200 + i * 220, k = E.outBack(clamp((t - tt + 0.15) / 0.35));
      ctx.save(); ctx.translate(-380, y); ctx.scale(k, k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -18, 40, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 46px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), 0, -2); ctx.restore();
      label(ctx, -300, y, q, 66, INK, 'left', 'Montserrat', 800);
      const k2 = clamp((t - tt - 0.5) / 0.4); if (k2 > 0) { ctx.save(); ctx.globalAlpha = k2; label(ctx, -300, y + 76, 'Tell someone.', 64, col, 'left', 'Caveat', 700); ctx.restore(); } });
    ctx.restore();
  }
  if (t > 0.8) tag(ctx, 330, 200, 'Rules, instead of feelings', 'fact', tagIn(t, 0.8), { rot: -0.04 });
} });
sfx('paper', at('c_rules', null, 0.15), -27, { seed: 181 });
for (const [c] of RULES) { sfx('pop', at('c_rules', c, -0.1), -29, { seed: 190 + c.length }); sfx('scribble', at('c_rules', c, 0.5), -32, { seed: 195 + c.length }); }
