// SCHOOL: the maths test, the toothpaste (spotlight effect), and the nice part (liking gap).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { CL, KI, SN, CA, DESK_SEAT } from './world.js';
import { headTop, headAt, think } from './s1_open.js';
import * as F from './fx2d.js';
const { mat, box, sph } = W3;

// ---------------------------------------------------------------- the toothpaste blob, on YOU's hoodie all morning (until the evening)
export function pasteBlob() {
  const g = new THREE.Group(), wh = mat('#f6f8fa', 0.25), bl = mat('#7fc4e8', 0.3);
  for (const [x, y, z, r] of [[0, 0, 0, 0.034], [0.03, -0.012, 0.004, 0.022], [-0.026, 0.01, 0.002, 0.02], [0.012, 0.024, 0.003, 0.018]]) { const s = sph(r, wh, 14, 10); s.scale.z = 0.45; s.position.set(x, y, z); g.add(s); }
  const st = sph(0.012, bl, 10, 8); st.scale.set(2.4, 0.6, 0.5); st.position.set(0.002, 0.004, 0.014); g.add(st);
  return g;
}
const blobs = [];
for (const set of [KI, SN, CL, CA]) { const b = pasteBlob(); b.position.set(0.07, 0.29, 0.192); b.rotation.set(-0.1, 0.25, 0.1); set.you.hips.add(b); blobs.push([set, b]); }
const EVENING = () => START('v_tired');
for (const [set, b] of blobs) { const r = set.reset; set.reset = () => { r(); b.visible = (window.__T ?? 0) < EVENING(); }; }

// ---------------------------------------------------------------- classroom staging
// seats: YOU (1,1); smart kid k8 (1,2); fringe k6 (1,0); voice k7 (2,1); novel k5 (2,2); pencil k3 (0,2); crush k2 (0,1); haircut k1 (0,0); k4 (2,0)
export const SEATS = { you: [1, 1], k8: [1, 2], k6: [1, 0], k7: [2, 1], k5: [2, 2], k3: [0, 2], k2: [0, 1], k1: [0, 0], k4: [2, 0] };
const deskIdx = (k) => SEATS[k][0] * 3 + SEATS[k][1];
function sit(k, S, o = {}) {
  const P = CL[k], [r, c] = SEATS[k]; P.root.visible = true;
  P.set({ pos: DESK_SEAT(r, c), ry: Math.PI, seated: true, T: S.T + deskIdx(k) * 1.3, pose: 'write', face: 'neutral', headPitch: 0.3, look: { x: 0, y: 0.5 }, ...o });
}
function klass(S, over = {}, papers = false) {
  for (const k of Object.keys(SEATS)) sit(k, S, over[k] || {});
  if (papers) CL.papers.forEach(p => (p.visible = true));
}
const TP = [-0.85, 0, -2.55];
const teacher = (S, o = {}) => { CL.teacher.root.visible = true; CL.teacher.set({ pos: TP, ry: 0.35, T: S.T, pose: 'down', face: 'neutral', look: { x: 0.2, y: 0 }, ...o }); };
const chalkTest = () => CL.chalk('test', [['MATHS TEST', 150, 190], ['No talking', 80, 320]]);
const youSeat = DESK_SEAT(1, 1);

// ======================================================================= MATHS TEST
shot('c_test', CL, (S, t) => {
  chalkTest(); klass(S, { you: { pose: 'table', face: 'worried', headPitch: 0.05, look: { x: 0, y: 0 } } });
  teacher(S, { pose: 'hold', face: 'happy', talk: t > 0.2 && t < 1.8 });
  return C(S, { p: [2.75, 2.25, 2.9], p2: [2.35, 2.05, 2.4], l: [-0.1, 0.95, -1.0], f: 44, f2: 40 });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 300, 'Maths test', 'problem', tagIn(t, 0.6), { rot: -0.05 }) });
sfx('whoosh', at('c_test', null, -0.1), -26, { a: { d: 0.4, lo: 300, hi: 4000 } });

shot('c_papers', CL, (S, t) => {
  const sm = S.c('smiling', 1.81);
  chalkTest(); klass(S, { you: { pose: 'table', face: 'worried', headPitch: 0.05 } });
  // teacher walks down the middle aisle laying papers on the desks as he passes
  const w = walk(t, 0.0, 2.4, [-0.8, 0, -1.9], [-0.8, 0, 1.4], 11);
  CL.teacher.root.visible = true; CL.teacher.set({ pos: w.pos, ry: w.ry + (t > sm ? -0.7 : 0), T: S.T, walk: w.walk, pose: 'hold', face: t < sm ? 'neutral' : 'happy', headYaw: t > sm ? 0.6 : 0.3 });
  CL.papers.forEach((p, i) => (p.visible = w.pos[2] > CL.desks[i].position.z - 0.15 && CL.desks[i].position.x < 0.5 || t > 1.2 + (i % 3) * 0.3));
  return C(S, { p: [2.7, 1.85, -2.6], p2: [2.6, 1.8, -2.4], l: [-0.6, 1.0, 0.0], f: 40 });
}, { trans: DISS(0.3) });
for (let i = 0; i < 5; i++) sfx('paper', at('c_papers', null, 0.3 + i * 0.4), -30, { seed: 300 + i, pan: -0.5 + i * 0.25 });

shot('c_four', CL, (S, t) => {
  chalkTest(); klass(S, {}, true);
  teacher(S, { pos: [-0.4, 0, -2.45], ry: 0.15, pose: 'cross', face: 'happy', look: { x: 0.1, y: 0 }, headYaw: Math.sin(t * 1.3) * 0.15 });
  return C(S, { p: [0.25, 1.5, -0.6], p2: [0.15, 1.48, -0.8], l: [-0.45, 1.3, -2.45], f: 34, f2: 31, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  think(ctx, CL.teacher, '@q4', (t - 0.1) / 0.45, { dx: 300, dy: -30, r: 115, iconK: 1.1 });
  const h = headAt(CL.teacher, [0.2, 0.15, 0.18]); ctx.save(); ctx.translate(h.x + 40, h.y + Math.min(1, (t % 1.2) / 1.2) * 40); F.ICON.sweat(ctx, 60); ctx.restore();
} });
sfx('pop', at('c_four', null, 0.12), -26, { seed: 9 });

shot('c_either', CL, (S, t) => {
  chalkTest(); klass(S, { you: { pose: 'write', face: 'worried', headPitch: 0.45, look: { x: 0, y: 0.6 } } }, true);
  CL.pencilB.visible = true; CL.you.root.updateMatrixWorld(true); const h = worldOf(CL.you.arms[1].hand, [0, -0.02, 0.03]); CL.pencilB.position.copy(h); CL.pencilB.rotation.set(0.3, 0.6, -0.9);
  teacher(S, { pos: [-0.4, 0, -2.45], ry: 0.15, pose: 'cross', face: 'worried' });
  return C(S, { p: [-0.25, 1.25, -1.35], p2: [-0.2, 1.22, -1.15], l: [0.0, 0.95, 0.52], f: 36, dof: [0.012, 0.012] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const e = E.outBack(clamp((t - 0.1) / 0.45)); ctx.save(); ctx.translate(560, 520 + (1 - e) * 600); ctx.rotate(-0.06);
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fbf8f1'; ctx.fillRect(-170, -220, 340, 440); ctx.shadowColor = 'transparent';
  ctx.fillStyle = PAL.ink; ctx.font = '800 30px Montserrat'; ctx.textAlign = 'left'; ctx.fillText('MATHS TEST', -140, -165);
  for (let k = 0; k < 4; k++) { const yy = -95 + k * 78; ctx.fillStyle = PAL.ink; ctx.font = '700 28px Inter'; ctx.fillText((k + 1) + '.', -140, yy); ctx.fillStyle = 'rgba(80,120,190,0.5)'; ctx.fillRect(-100, yy + 6, 220, 2); }
  ctx.fillStyle = '#1f3f8a'; ctx.font = '700 40px Caveat'; ctx.fillText('12', -60, -100); ctx.fillText('7/12', -60, -22); ctx.fillText('48', -60, 56); ctx.fillText('???', -60, 134);
  ring(ctx, -10, 128, 160, 50, (t - 0.6) / 0.5); ctx.restore();
  tag(ctx, 1450, 260, 'Teacher: no idea', 'problem', tagIn(t, 0.9), { rot: 0.05 });
} });
sfx('scribble', at('c_either', null, 0.3), -30, { a: { d: 0.25 } });

shot('c_sneaky', CL, (S, t) => {
  const sm = S.c('smart', 2.36);
  chalkTest(); klass(S, {
    you: { pose: 'write', face: t < sm ? 'smug' : 'determined', lean: 0.04, leanZ: t > 0.6 ? -0.12 : 0, headYaw: -0.25, headRoll: -0.1, headPitch: 0.15, look: { x: -0.8, y: 0.2 } },
    k8: { pose: 'write', face: 'happy', headPitch: 0.35, look: { x: 0, y: 0.6 }, armsAdd: { r: [Math.sin(S.T * 10) * 0.06, 0, 0] } } }, true);
  return C(S, { p: [0.8, 2.0, -0.95], p2: [0.8, 1.95, -0.8], l: [0.8, 1.0, 0.52], f: 44, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sm = S.c('smart', 2.36);
  const a = headAt(CL.k8), b = headAt(CL.you);
  tag(ctx, a.x - 120, a.y - 190, 'Top of the class', 'fact', tagIn(t, sm + 0.1), { rot: 0.05 }); F.waves(ctx, t, a.x - 90, a.y, clamp((t - 0.8) / 0.4), -1);
  tag(ctx, b.x - 60, b.y - 190, 'Sneaky', 'problem', tagIn(t, 0.3), { rot: -0.05 });
} });

const ANS = ['1.  12', '2.  7/12', '3.  48', '4.  15'];
shot('c_copy', CL, (S, t) => {
  const lt = S.c('lot', 2.16);
  chalkTest(); klass(S, {
    you: { pose: 'write', face: 'smug', headPitch: 0.4, look: { x: 0, y: 0.6 }, armsAdd: { r: [Math.sin(S.T * 18) * 0.08, 0, 0] } },
    k8: { pose: 'write', face: 'happy', headPitch: 0.35, armsAdd: { r: [Math.sin(S.T * 10) * 0.06, 0, 0] } } }, true);
  return C(S, { p: [1.3, 1.85, -0.6], p2: [1.25, 1.8, -0.45], l: [0.95, 0.95, 0.52], f: 42, dof: [0.006, 0.008] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const lt = S.c('lot', 2.16);
  think(ctx, CL.k8, (c, R) => { c.fillStyle = PAL.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 ${R * 0.17}px Inter`; ANS.forEach((s, i) => { if (t > 0.3 + i * 0.35) c.fillText(s, -R * 0.55, -R * 0.33 + i * R * 0.22); }); },
    (t - 0.1) / 0.4, { dx: 290, dy: -30, r: 135 });
  tag(ctx, 380, 280, 'Copied: all of it', 'problem', tagIn(t, lt + 0.1), { rot: -0.05 });
} });
for (let i = 0; i < 4; i++) sfx('scribble', at('c_copy', null, 0.35 + i * 0.4), -30, { seed: 320 + i, a: { d: 0.2 } });

shot('c_wrong', CL, (S, t) => {
  chalkTest(); klass(S, { you: { pose: 'table', face: t < 1.4 ? 'confused' : 'sad', headYaw: -0.45, look: { x: -0.6, y: 0 } }, k8: { pose: 'table', face: t < 1.4 ? 'surprised' : 'sad', headYaw: 0.45, look: { x: 0.6, y: 0 } } }, true);
  return C(S, { p: [0.8, 1.35, -1.45], p2: [0.8, 1.33, -1.3], l: [0.8, 1.05, 0.52], f: 40, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => F.testPapers(ctx, 960, 470, (t - 0.15) / 1.3, ['HER', 'YOU']) });
sfx('whoosh', at('c_wrong', null, 0.15), -28, { a: { d: 0.4, lo: 400, hi: 3000 } }); sfx('thump', at('c_wrong', null, 1.25), -24, { a: { f0: 160, f1: 80, d: 0.12 } });

// ======================================================================= THE TOOTHPASTE
const blobAt = () => { CL.you.root.updateMatrixWorld(true); return toScreen(worldOf(CL.you.hips, [0.07, 0.29, 0.2])); };
shot('t_look', CL, (S, t) => {
  const b = S.c('blob', 1.45);
  chalkTest(); klass(S, { you: { pose: 'down', face: t < b ? 'neutral' : 'shocked', headPitch: KF(t, [[0.2, 0], [0.7, 0.55], [b + 0.3, 0.55], [b + 0.6, 0.2]]), look: { x: 0, y: t > 0.5 ? 0.8 : 0 },
    sq: KF(t, [[b, 1], [b + 0.1, 0.9], [b + 0.3, 1.05], [b + 0.5, 1]]) } }, true);
  return C(S, { p: [0.05, 1.02, -0.95], p2: [0.04, 0.98, -0.75], l: [0.02, 0.86, 0.52], f: 36, f2: 33, dof: [0.012, 0.012], kick: [b + 0.05, 5, 0.35] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const b = S.c('blob', 1.45), p = blobAt(); ring(ctx, p.x, p.y, 110, 80, (t - b) / 0.5);
  tag(ctx, 1450, 300, 'Toothpaste', 'problem', tagIn(t, b + 0.3), { rot: 0.05 });
} });
sfx('thump', at('t_look', 'blob', 0.05), -22, { a: { f0: 130, f1: 60, d: 0.16 } });

// flashback: the blob was there at breakfast and on the walk (YOU imagines everyone laughing)
shot('t_morning', CL, (S, t) => {
  const sn = S.c('seen', 1.74), lg = S.c('laugh', 2.77);
  chalkTest();
  const ov = {}; for (const k of Object.keys(SEATS)) if (k !== 'you') ov[k] = { ry: angTo(DESK_SEAT(...SEATS[k]), youSeat), pose: t > lg ? 'point' : 'down', face: t > lg ? 'laugh' : 'smug', headPitch: 0, look: { x: 0, y: 0 }, bob: t > lg ? Math.abs(Math.sin((t + deskIdx(k)) * 9)) * 0.03 : 0 };
  ov.you = { pose: 'hug', face: 'worried', sq: 0.9, headPitch: 0.15 };
  klass(S, ov, true);
  return C(S, { p: [-1.2, 2.3, 2.3], p2: [-1.0, 2.1, 2.0], l: [0.0, 0.9, 0.3], f: 40, f2: 36 });
}, { trans: DISS(0.3), grade: 'memory', gamt: 0.5, over: (ctx, S, t) => {
  tag(ctx, 380, 250, 'All morning?', 'time', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 1450, 260, 'In your head', 'problem', tagIn(t, S.c('laugh', 2.77) + 0.2), { rot: 0.05 });
} });
sfx('applause', at('t_morning', 'laugh', 0.1), -34, { a: { d: 1.2, size: 0.4 } });

const ARMX = 'cross';
shot('t_arm', CL, (S, t) => {
  const nb = S.c('numb', 2.83);
  chalkTest(); klass(S, { you: { pose: ARMX, face: t < nb ? 'determined' : 'worried', headPitch: 0.05, look: { x: 0.3, y: 0 }, armsAdd: t > nb ? { r: [Math.sin(S.T * 30) * 0.03, 0, 0] } : undefined } }, true);
  teacher(S, { pose: 'point', talk: true, face: 'talk' });
  return C(S, { p: [0.55, 1.25, -0.65], p2: [0.45, 1.22, -0.5], l: [0.0, 1.0, 0.52], f: 34, dof: [0.01, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const nb = S.c('numb', 2.83);
  // the wall clock races through the lesson
  ctx.save(); ctx.translate(1560, 300); const a = clamp(t / S.dur) * TAU * 0.92;
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fbf5e8'; ctx.beginPath(); ctx.arc(0, 0, 92, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 8; ctx.stroke(); ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(Math.sin(i / 12 * TAU) * 74, -Math.cos(i / 12 * TAU) * 74); ctx.lineTo(Math.sin(i / 12 * TAU) * 82, -Math.cos(i / 12 * TAU) * 82); ctx.stroke(); }
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 66, -Math.cos(a) * 66); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a / 12 + 0.3) * 44, -Math.cos(a / 12 + 0.3) * 44); ctx.stroke();
  ctx.restore();
  tag(ctx, 1500, 450, 'Whole lesson', 'time', tagIn(t, 0.4), { rot: 0.04 });
  tag(ctx, 380, 300, 'Arm: numb', 'problem', tagIn(t, nb + 0.1), { rot: -0.05 });
} });
for (let i = 0; i < 8; i++) sfx('click', at('t_arm', null, 0.3 + i * 0.5), -34, { a: { f: 2200, d: 0.012 } });

shot('t_breath', CL, (S, t) => {
  const ls = S.c('listen', 2.68);
  chalkTest(); klass(S, { you: { pose: t < ls ? ARMX : 'ear', pose2: ARMX, mix: t < ls ? 0 : 1 - E.io2(clamp((t - ls) / 0.4)), face: t < 1.0 ? 'neutral' : t < ls ? 'asleep' : 'surprised',
    sq: KF(t, [[0.8, 1], [1.8, 1.07], [ls - 0.2, 1.07], [ls + 0.1, 1]]), headPitch: t < ls ? -0.1 : 0.05, look: { x: 0, y: 0 } } }, true);
  return C(S, { p: [0.08, 1.15, -1.25], p2: [0.06, 1.12, -0.95], l: [0.0, 1.0, 0.52], f: 34, f2: 31, dof: [0.012, 0.012] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const ls = S.c('listen', 2.68), h = headAt(CL.you);
  F.waves(ctx, t, h.x - 190, h.y, clamp((t - ls) / 0.4), -1); F.waves(ctx, t + 0.4, h.x + 190, h.y, clamp((t - ls) / 0.4), 1);
} });
sfx('whoosh', at('t_breath', null, 0.9), -30, { a: { d: 1.0, lo: 200, hi: 1200 } });

const OWN = { k1: '@car', k2: '@heart', k3: '@chips', k4: '@cloud', k5: '@castle', k6: '...', k7: '@laugh', k8: '@q4' };
shot('t_nobody', CL, (S, t) => {
  const yu = S.c('you', 2.34);
  chalkTest(); klass(S, { you: { pose: 'table', face: t < yu ? 'surprised' : 'happy', headYaw: Math.sin(t * 1.3) * 0.3, look: { x: Math.sin(t * 1.3) * 0.5, y: 0 } } }, true);
  return C(S, { p: [-0.3, 2.35, -2.2], p2: [-0.15, 2.25, -2.0], l: [0.0, 0.9, 0.4], f: 46, f2: 42 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  Object.entries(OWN).forEach(([k, ic], i) => think(ctx, CL[k], ic, (t - 0.3 - i * 0.12) / 0.4, { dx: 70, dy: -80, r: 58, size: 40, iconK: 1.2 }));
  tag(ctx, 1460, 860, 'Not about you', 'fact', tagIn(t, S.c('you', 2.34) + 0.1), { rot: 0.04 });
} });
for (let i = 0; i < 8; i++) sfx('pop', at('t_nobody', null, 0.3 + i * 0.12), -31, { seed: 340 + i, pan: -0.6 + i * 0.17 });

shot('t_fringe', CL, (S, t) => {
  const cr = S.c('crack', 2.24);
  chalkTest(); klass(S, {
    k6: { pose: t < cr + 0.3 ? 'think' : 'write', face: 'worried', headPitch: 0.1, look: { x: 0, y: -0.4 }, armsAdd: { r: [0, Math.sin(S.T * 6) * 0.1, 0] } },
    k7: { pose: t > cr ? 'facepalm' : 'write', face: t > cr ? 'worried' : 'neutral', headPitch: t > cr ? 0 : 0.3 },
    you: { pose: 'table', face: 'surprised', headYaw: t < cr ? 0.5 : 0, headPitch: t > cr ? -0.15 : 0, look: t < cr ? { x: 0.7, y: 0 } : { x: 0, y: -0.5 } } }, true);
  const k = E.io2(clamp((t - cr + 0.3) / 0.6));
  return C(S, { p: [lerp(-0.9, 1.05, k), 1.35, lerp(-0.75, 0.85, k)], l: [lerp(-1.4, 0.0, k), 1.08, lerp(0.52, 1.82, k)], f: 36, t0: 0, t1: 1, dof: [0.008, 0.01] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const cr = S.c('crack', 2.24);
  if (t < cr + 0.2) think(ctx, CL.k6, 'FRINGE?!', (t - 0.3) / 0.4, { dx: -260, dy: -20, r: 115, size: 40 });
  if (t > cr) think(ctx, CL.k7, (c, R) => { c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.24}px Nunito`; c.fillText('MY VOICE', 0, -R * 0.12); c.strokeStyle = '#C9473A'; c.lineWidth = 6; c.beginPath(); [[-0.4, 0.2], [-0.2, 0.14], [-0.1, 0.32], [0.08, 0.1], [0.2, 0.3], [0.4, 0.16]].forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.stroke(); },
    (t - cr - 0.2) / 0.4, { dx: 270, dy: -20, r: 115 });
} });
sfx('pop', at('t_fringe', null, 0.3), -28); sfx('pop', at('t_fringe', 'crack', 0.2), -28, { seed: 3 });

shot('t_main', CL, (S, t) => {
  chalkTest(); klass(S, { you: { pose: 'table', face: 'happy', headPitch: 0.05 } }, true);
  return C(S, { p: [0.0, 2.5, -2.5], p2: [0.0, 2.45, -2.35], l: [0.0, 0.85, 0.4], f: 48 });
}, { trans: WHIP(-1), vig: 0.6, over: (ctx, S, t) => {
  const ks = Object.keys(SEATS);
  ks.forEach((k, i) => { const p = headAt(CL[k]); F.spot(ctx, p.x, p.y + 60, 230, clamp((t - 0.1 - i * 0.08) / 0.4)); });
  ks.filter(k => k !== 'you').forEach((k, i) => think(ctx, CL[k], '@me', (t - S.c('own', 1.57) + 0.4 - i * 0.06) / 0.4, { dx: 60, dy: -80, r: 52, iconK: 1.1 }));
} });
for (let i = 0; i < 4; i++) sfx('thump', at('t_main', null, 0.1 + i * 0.16), -32, { a: { f0: 200, f1: 120, d: 0.06, click_amt: 0.6 } });

shot('t_crush', CL, (S, t) => {
  const hd = S.c('hold', 2.03);
  chalkTest(); klass(S, { you: { pose: 'table', face: t < hd ? 'tender' : 'worried', sq: t > hd ? 1.06 : 1, headPitch: -0.05, look: { x: 0, y: 0.1 } }, k6: { pose: 'write' }, k1: { pose: 'write' },
    k2: { pose: 'write', face: 'neutral', headPitch: 0.35 } }, true);
  return C(S, { p: [-1.95, 1.4, -0.1], p2: [-1.8, 1.38, -0.1], l: [0.0, 1.05, -0.12], f: 42, dof: [0.006, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const hd = S.c('hold', 2.03), y = headAt(CL.you);
  if (t < hd + 0.3) { ctx.save(); ctx.translate(y.x + 140, y.y - 140 - (t % 1) * 30); ctx.globalAlpha = clamp((t - 0.4) / 0.3) * (1 - clamp((t - hd) / 0.3)); F.ICON.heart(ctx, 80); ctx.restore(); }
  tag(ctx, 1460, 260, 'Holding breath', 'problem', tagIn(t, hd + 0.1), { rot: 0.05 });
} });

shot('t_nuggets', CL, (S, t) => {
  chalkTest(); klass(S, { k2: { pose: 'write', face: 'happy', headPitch: 0.1, look: { x: 0.3, y: -0.3 } }, you: { pose: 'table', face: t < 0.6 ? 'worried' : 'happy', sq: t < 0.5 ? 1.06 : 0.97 } }, true);
  return C(S, { p: [0.55, 1.4, -2.15], p2: [0.5, 1.38, -2.0], l: [0.05, 1.02, -0.78], f: 34, dof: [0.01, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => think(ctx, CL.k2, '@nuggets', (t - 0.05) / 0.35, { dx: 280, dy: -20, r: 120, iconK: 1.2 }) });
sfx('pop', at('t_nuggets', null, 0.06), -24, { seed: 11 });

// the 2000 study: a student in an embarrassing T-shirt walks into a room
const shirtKid = W3.makePerson({ col: '#f29ab8', iris: '#5a7a9a', kind: 'jumper', seed: 88, s: 1.08, legCol: '#2f3a4f' }); CL.scene.add(shirtKid.root);
{ const dec = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.18), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: W3.tex('silly-shirt', 256, 232, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(w / 2, h * 0.48, w * 0.36, 0, TAU); x.fill();
    x.fillStyle = '#2a1d14'; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + k * w * 0.32, h * 0.3); x.lineTo(w / 2 + k * w * 0.2, h * 0.04); x.lineTo(w / 2 + k * w * 0.08, h * 0.22); x.fill(); x.beginPath(); x.arc(w / 2 + k * w * 0.13, h * 0.42, w * 0.05, 0, TAU); x.fill(); }
    x.strokeStyle = '#2a1d14'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h * 0.56, w * 0.12, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = '#C9473A'; x.font = '900 34px Montserrat'; x.textAlign = 'center'; x.fillText('MEOW!', w / 2, h * 0.97);
  }) })); dec.position.set(0, 0.27, 0.215); shirtKid.hips.add(dec); }
const clReset = CL.reset; CL.reset = () => { clReset(); shirtKid.root.visible = false; };
function studyRoom(S, t, look = {}) {
  CL.chalk('study', [['Psychology study', 110, 190]]);
  ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'].forEach((k) => sit(k, S, { pose: 'table', face: look[k] || 'neutral', headPitch: 0.05, look: { x: 0, y: 0 } }));
}
shot('t_real', CL, (S, t) => {
  const sd = S.c('study', 1.85), sh = S.c('shirt', 3.86);
  studyRoom(S, t);
  const w = walk(t, sh - 1.4, sh + 0.6, [2.9, 0, -2.0], [0.6, 0, -2.1], 12);
  shirtKid.root.visible = true; shirtKid.set({ pos: w.pos, ry: w.moving ? w.ry : 0.1, T: S.T, walk: w.walk, face: t > sh + 0.6 ? 'worried' : 'neutral', pose: 'down', headYaw: t > sh + 0.6 ? 0.3 : 0 });
  return C(S, { p: [0.6, 1.5, 1.3], p2: [0.65, 1.45, 0.9], l: [0.9, 1.0, -2.0], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), grade: 'memory', gamt: 0.3, over: (ctx, S, t) => {
  tag(ctx, 380, 250, 'Real study', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 380, 380, 'Year 2000', 'time', tagIn(t, S.c('study', 1.85)), { rot: 0.04 });
  if (t > S.c('shirt', 3.86) + 0.4) { const c = toScreen(worldOf(shirtKid.hips, [0, 0.27, 0.22])); ring(ctx, c.x, c.y, 120, 100, (t - S.c('shirt', 3.86) - 0.4) / 0.5); }
} });
sfx('footstep', at('t_real', 'shirt', -1.2), -30, { seed: 3 }); sfx('footstep', at('t_real', 'shirt', -0.8), -30, { seed: 4 }); sfx('footstep', at('t_real', 'shirt', -0.4), -30, { seed: 5 });

const NOTICE = ['k1', 'k3', 'k5', 'k7'], REAL = ['k3', 'k7'];
shot('t_half', CL, (S, t) => {
  const qu = S.c('quarter', 3.11);
  const look = {}; for (const k of NOTICE) look[k] = 'surprised';
  studyRoom(S, t);
  for (const k of NOTICE) if (t < qu || REAL.includes(k)) CL[k].set({ pos: DESK_SEAT(...SEATS[k]), ry: Math.PI + angTo([0, 0, 0], [0.6, 0, -2.1]) * 0, seated: true, T: S.T, pose: 'table', face: 'surprised', headYaw: -0.4, look: { x: -0.5, y: 0 } });
  shirtKid.root.visible = true; shirtKid.set({ pos: [0.6, 0, -2.1], ry: 0.1, T: S.T, face: 'worried', pose: 'down' });
  return C(S, { p: [-1.6, 2.4, 2.6], p2: [-1.4, 2.3, 2.3], l: [0.2, 0.9, -0.6], f: 40 });
}, { trans: DISS(0.3), grade: 'memory', gamt: 0.3, over: (ctx, S, t) => {
  const qu = S.c('quarter', 3.11);
  NOTICE.forEach((k, i) => { const on = t < qu ? clamp((t - 0.4 - i * 0.15) / 0.3) : REAL.includes(k) ? 1 : 1 - clamp((t - qu) / 0.3); if (on > 0) { const p = headTop(CL[k], 0.3); ctx.save(); ctx.globalAlpha = on; F.bigNum(ctx, p.x, p.y - 40, '!', 1, '#C9473A', 60, 0.05); ctx.restore(); } });
  F.bigNum(ctx, 380, 260, t < qu ? 'GUESS: 1 in 2' : 'REAL: 1 in 4', (t - 0.3) / 0.4, t < qu ? PAL.ink : '#C9473A', 54, -0.04);
} });
window.FACTS.push({ s: at('t_half', 'quarter', 0.2), e: START('t_spot') + 1.2, big: 'ABOUT 1 IN 4', line: 'noticed the T-shirt. The wearers guessed about half the room would.', src: 'Gilovich, Medvec and Savitsky, J. of Personality and Social Psychology, 2000', x: 1380, y: 640, w: 620, h: 320 });
sfx('thump', at('t_half', 'quarter', 0.6), -24, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('t_spot', CL, (S, t) => {
  const wt = S.c('watch', 1.7), th = S.c('them', 3.82);
  chalkTest();
  const ov = {}; for (const k of Object.keys(SEATS)) if (k !== 'you') ov[k] = t > wt && t < th ? { ry: angTo(DESK_SEAT(...SEATS[k]), youSeat), pose: 'down', face: 'neutral', headPitch: 0, look: { x: 0, y: 0 } } : { pose: 'write', face: 'neutral' };
  ov.you = { pose: 'table', face: t < th ? 'worried' : 'happy', headPitch: 0.05 };
  klass(S, ov, true);
  return C(S, { p: [-1.5, 2.2, 2.4], p2: [-1.3, 2.1, 2.15], l: [0.0, 0.9, 0.3], f: 40 });
}, { trans: WHIP(1), vig: 0.55, over: (ctx, S, t) => {
  const wt = S.c('watch', 1.7), th = S.c('them', 3.82), y = headAt(CL.you);
  F.spot(ctx, y.x, y.y + 70, 360, t < th ? clamp((t - 0.1) / 0.4) : 1 - clamp((t - th) / 0.4));
  if (t > th) for (const k of Object.keys(SEATS)) if (k !== 'you') { const p = headAt(CL[k]); F.spot(ctx, p.x, p.y + 60, 200, clamp((t - th - 0.1) / 0.4)); }
  stamp(ctx, 420, 300, 'SPOTLIGHT EFFECT', (t - 0.3) / 0.45, PAL.red, -0.1, 0.75);
} });
sfx('thump', at('t_spot', null, 0.55), -22, { a: { f0: 150, f1: 70, d: 0.14 } });

// ======================================================================= THE NICE PART
shot('n_hear', CL, (S, t) => {
  chalkTest(); klass(S, { you: { pose: 'table', face: t < 0.5 ? 'neutral' : 'surprised', headYaw: KF(t, [[0.5, 0], [0.9, 0.5]]), look: { x: 0.6, y: 0 }, sq: KF(t, [[0.5, 1], [0.6, 0.94], [0.8, 1.04], [1.0, 1]]) } }, true);
  return C(S, { p: [-0.3, 1.2, -0.85], p2: [-0.25, 1.18, -0.7], l: [0.0, 1.05, 0.52], f: 34, dof: [0.012, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => { const h = headAt(CL.you); F.waves(ctx, t, h.x + 190, h.y, clamp((t - 0.5) / 0.3), 1); } });

shot('n_pencil', CL, (S, t) => {
  const nc = S.c('nicest', 2.39);
  chalkTest(); klass(S, { k3: { pose: 'write', face: t < nc ? 'neutral' : 'happy', headPitch: 0.2, headYaw: t > nc ? -0.4 : 0, look: t > nc ? { x: -0.5, y: 0 } : { x: 0, y: 0.5 } } }, true);
  CL.pencilB.visible = true; CL.k3.root.updateMatrixWorld(true); const h = worldOf(CL.k3.arms[1].hand, [0, -0.02, 0.03]); CL.pencilB.position.copy(h); CL.pencilB.rotation.set(0.3, -0.8, -0.9);
  return C(S, { p: [0.85, 1.45, -2.25], p2: [0.95, 1.42, -2.05], l: [1.55, 1.0, -0.78], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nc = S.c('nicest', 2.39);
  think(ctx, CL.k3, t < nc ? '@pencil' : (c, R) => { c.fillStyle = '#C9473A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.24}px Montserrat`; c.fillText('NICEST', 0, -R * 0.1); c.fillText('PERSON!', 0, R * 0.2); }, (t - 0.2) / 0.4, { dx: -290, dy: -20, r: 120, iconK: 1.2 });
  tag(ctx, 1460, 260, 'Lent in September', 'time', tagIn(t, 0.6), { rot: 0.05 });
} });
sfx('pop', at('n_pencil', 'nicest', 0), -26, { seed: 12 });

shot('n_novel', CL, (S, t) => {
  const gd = S.c('good', 4.53);
  chalkTest(); klass(S, { k5: { pose: 'think', face: 'tender', headYaw: 0.6, headPitch: -0.1, look: { x: 0.6, y: -0.3 } }, you: { pose: 'table', face: t < gd ? 'surprised' : 'happy', headYaw: 2.2 > 0 ? 0 : 0 } }, true);
  return C(S, { p: [0.55, 1.42, 0.85], p2: [0.65, 1.4, 1.0], l: [1.55, 1.05, 1.82], f: 36, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const gd = S.c('good', 4.53);
  think(ctx, CL.k5, '@castle', (t - 0.2) / 0.45, { dx: 300, dy: -40, r: 135, iconK: 1.25 });
  F.bigNum(ctx, 1460, 640, 'CHAPTER ' + (1 + Math.floor(clamp((t - 0.8) / 3.2) * 11)), (t - 0.8) / 0.4, PAL.ink, 44, -0.04);
  if (t > gd) stamp(ctx, 460, 330, 'REALLY GOOD', (t - gd - 0.1) / 0.45, PAL.green, -0.1, 0.8);
} });
for (let i = 0; i < 5; i++) sfx('paper', at('n_novel', null, 1.0 + i * 0.6), -32, { seed: 360 + i });

shot('n_funny', CL, (S, t) => {
  const nv = S.c('never', 1.72);
  chalkTest(); klass(S, {}, true);
  teacher(S, { pos: [-0.5, 0, -2.4], ry: 0.2, pose: 'cross', face: 'neutral', look: { x: 0.2, y: 0 } });
  return C(S, { p: [0.15, 1.55, -0.85], p2: [0.05, 1.52, -1.05], l: [-0.5, 1.3, -2.4], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  think(ctx, CL.teacher, '@laugh', (t - 0.1) / 0.4, { dx: 290, dy: -30, r: 110, iconK: 1.3 });
  tag(ctx, 380, 280, 'Never out loud', 'problem', tagIn(t, S.c('never', 1.72) + 0.1), { rot: -0.05 });
} });

shot('n_hair', CL, (S, t) => {
  const wd = S.c('weird', 1.31), fr = S.c('fair', 3.38), mm = S.c('mum', 4.0);
  chalkTest(); klass(S, { k1: { pose: 'write', face: 'confused', headYaw: KF(t, [[0.2, 0], [0.6, 2.4 > 0 ? -1.0 : 0]]), headPitch: 0, look: { x: -0.6, y: 0 } },
    you: { pose: 'table', face: t < fr ? 'surprised' : 'smug', headPitch: 0.05, headRoll: t > fr ? 0.1 : 0 } }, true);
  return C(S, { p: [0.55, 1.4, 1.25], p2: [0.45, 1.38, 1.1], l: [-1.4, 1.05, -0.7], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const wd = S.c('weird', 1.31), fr = S.c('fair', 3.38), mm = S.c('mum', 4.0);
  think(ctx, CL.k1, '@haircut', (t - wd + 0.4) / 0.4, { dx: 270, dy: -40, r: 110, iconK: 1.2 });
  tag(ctx, 380, 260, 'Fair', 'fact', tagIn(t, fr), { rot: -0.05 });
  if (t > mm) { ctx.save(); ctx.translate(380, 420); const k = E.outBack(clamp((t - mm) / 0.4)); ctx.scale(k, k); ctx.rotate(Math.sin(t * 14) * 0.15); F.ICON.scissors(ctx, 160); ctx.restore(); tag(ctx, 420, 540, 'Mum did it', 'fact', tagIn(t, mm + 0.1), { rot: 0.04 }); }
} });
sfx('pop', at('n_hair', 'weird', -0.3), -28, { seed: 13 }); sfx('click', at('n_hair', 'mum', 0.1), -26, { a: { f: 3000, d: 0.02 } }); sfx('click', at('n_hair', 'mum', 0.25), -26, { a: { f: 3200, d: 0.02 } });

// the liking gap: two kids who have just met
const A = 'k6', B = 'k7';
shot('n_real', CL, (S, t) => {
  const y8 = S.c('2018', 2.79), ls = S.c('less', 6.47), rl = S.c('really', 8.27);
  chalkTest(); klass(S, {}, true); for (const k of ['k1', 'k2', 'k3']) CL[k].root.visible = false;
  const pa = [-0.55, 0, -2.0], pb = [0.35, 0, -2.0];
  for (const [k, p, q] of [[A, pa, pb], [B, pb, pa]]) { const P = CL[k]; P.set({ pos: p, ry: angTo(p, q) * 0.7, T: S.T, seated: false, pose: 'down', face: t < ls ? 'happy' : k === A ? 'worried' : 'happy', talk: t < y8 + 1.2 && Math.floor(t * 0.9 + (k === A ? 0 : 0.5)) % 2 === 0, look: { x: k === A ? 0.5 : -0.5, y: 0 } }); }
  return C(S, { p: [-0.1, 1.45, 0.15], p2: [-0.1, 1.42, -0.2], l: [-0.1, 1.15, -2.0], f: 38, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const y8 = S.c('2018', 2.79), ls = S.c('less', 6.47), rl = S.c('really', 8.27);
  tag(ctx, 380, 250, 'Mostly kind', 'fact', tagIn(t, 0.4), { rot: -0.05 });
  tag(ctx, 1460, 250, 'Real study, 2018', 'time', tagIn(t, y8), { rot: 0.05 });
  if (t > ls - 0.3) think(ctx, CL[A], (c, R) => { c.save(); c.scale(0.5, 0.5); F.ICON.heart(c, R); c.restore(); c.fillStyle = PAL.ink; c.font = `800 ${R * 0.18}px Montserrat`; c.textAlign = 'center'; c.fillText('LIKED ME?', 0, R * 0.38); }, (t - ls + 0.3) / 0.4, { dx: -270, dy: -40, r: 110 });
  if (t > rl - 0.2) think(ctx, CL[B], (c, R) => { c.save(); c.scale(1.2, 1.2); F.ICON.heart(c, R); c.restore(); }, (t - rl + 0.2) / 0.4, { dx: 270, dy: -40, r: 110 });
} });
window.FACTS.push({ s: at('n_real', 'less', 0.3), e: START('n_less') + 0.6, big: 'THE LIKING GAP', bigSize: 72, line: 'After meeting someone new, most people think they were liked less than they really were.', src: 'Boothby, Cooney, Sandstrom and Clark, Psychological Science, 2018', x: 960, y: 660, w: 660, h: 330 });

shot('n_gap', CL, (S, t) => {
  chalkTest(); klass(S, {}, true); for (const k of ['k1', 'k2', 'k3']) CL[k].root.visible = false;
  const pa = [-0.55, 0, -2.0], pb = [0.35, 0, -2.0];
  for (const [k, p, q] of [[A, pa, pb], [B, pb, pa]]) CL[k].set({ pos: p, ry: angTo(p, q) * 0.7, T: S.T, pose: 'down', face: k === A ? 'worried' : 'happy', look: { x: k === A ? 0.5 : -0.5, y: 0 } });
  return C(S, { p: [-0.1, 1.42, -0.2], p2: [-0.1, 1.4, -0.35], l: [-0.1, 1.15, -2.0], f: 38, dof: [0.006, 0.008] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const a = headTop(CL[A]), b = headTop(CL[B]);
  ctx.save(); ctx.translate(a.x - 30, a.y - 60); F.ICON.heart(ctx, 60); ctx.restore();
  ctx.save(); ctx.translate(b.x + 30, b.y - 90); F.ICON.heart(ctx, 150); ctx.restore();
  F.arrow(ctx, a.x + 20, a.y - 140, b.x - 50, b.y - 140, (t - 0.3) / 0.5, '#fffdf7', 8);
  ctx.save(); ctx.globalAlpha = clamp((t - 0.6) / 0.3); ctx.font = '900 40px Montserrat'; ctx.fillStyle = '#fffdf7'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12; ctx.fillText('THE GAP', (a.x + b.x) / 2, a.y - 210); ctx.restore();
} });

shot('n_less', CL, (S, t) => {
  const kd = S.c('kinder', 2.09);
  chalkTest(); klass(S, { you: { pose: 'table', face: t < kd ? 'tender' : 'happy', headPitch: 0.05, sq: 1 } }, true);
  return C(S, { p: [0.9, 1.65, -1.7], p2: [0.7, 1.55, -1.4], l: [0.0, 1.0, 0.52], f: 40, f2: 36 });
}, { trans: WHIP(-1), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const kd = S.c('kinder', 2.09);
  ['k3', 'k7', 'k2', 'k8', 'k5'].forEach((k, i) => { const p = headTop(CL[k], 0.2); const a = clamp((t - kd - i * 0.15) / 0.3); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x + 30, p.y - 30 - ((t * 0.6 + i * 0.3) % 1) * 60); F.ICON.heart(ctx, 60); ctx.restore(); } });
  tag(ctx, 1460, 260, 'Kinder than you think', 'fact', tagIn(t, kd + 0.2), { rot: 0.05 });
} });
for (let i = 0; i < 5; i++) sfx('pop', at('n_less', 'kinder', i * 0.15), -30, { seed: 380 + i, a: { f0: 700, f1: 1100, d: 0.06 } });
