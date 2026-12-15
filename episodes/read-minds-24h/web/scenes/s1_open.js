// COLD OPEN (Monday 06:59, the head goes loud) and HOME (Mum's list, Nana's cardigan).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk, only } from '../common.js';
import { BR, KI, SN } from './world.js';
import { mugMesh } from '/engine/web/sets3d.js';
import * as F from './fx2d.js';
const { mat, box, cyl } = W3;

// ---------------------------------------------------------------- helpers shared by the later sections
export const BED = { x: -0.95, z: -1.35 };
export const kidBed = (up, T, o = {}) => { BR.you.root.visible = true; BR.you.set({ pos: [BED.x, 0.19 + 0.13 * (1 - up), BED.z], inBed: true, recline: lerp(1.38, 0, up), T, ...o }); };
// screen point just above a person's head (call inside over(), after the frame is rendered)
export const headTop = (P, up = 0.36) => toScreen(worldOf(P.headG, [0, up, 0]));
export const headAt = (P, off = [0, 0, 0]) => toScreen(worldOf(P.headG, off));
// thought bubble that sits over a person's head, offset on screen
export const think = (ctx, P, content, p, o = {}) => F.bubbleAt(ctx, headTop(P, o.up ?? 0.36), content, p, o);

// toaster on the counter, a second mug for Mum
const toaster = new THREE.Group(); toaster.position.set(0.12, 0.91, -1.88); toaster.rotation.y = -0.15; KI.scene.add(toaster);
toaster.add(W3.at(box(0.3, 0.19, 0.17, mat('#c9ccd1', 0.22, { metalness: 0.75 }), 0.045), 0, 0.095, 0));
for (const dx of [-0.065, 0.065]) toaster.add(W3.at(box(0.035, 0.012, 0.12, mat('#1a1a1e', 0.6), 0.004), dx, 0.19, 0));
toaster.add(W3.at(box(0.03, 0.02, 0.04, mat('#2a2d33', 0.5), 0.006), 0.16, 0.12, 0));
const popT = [KI.toast, (() => { const t = KI.toast.clone(); KI.scene.add(t); return t; })()];
const mugM = mugMesh('#4F86C6'); KI.scene.add(mugM);
// swap a shared set's poster (found by position) for this episode's own design
export function swapPoster(scene, x, y, z, key, pw, ph, draw) { scene.traverse(m => { if (m.isMesh && Math.abs(m.position.x - x) < 0.01 && Math.abs(m.position.y - y) < 0.01 && Math.abs(m.position.z - z) < 0.02) m.material.map = W3.tex(key, Math.round(pw * 600), Math.round(ph * 600), draw); }); }
swapPoster(BR.scene, -1.9, 1.75, -2.19, 'rmPlanets', 0.62, 0.85, (x, w, h) => {
  x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h); const cols = ['#f2c14e', '#e8a87c', '#7fb3e3', '#c96f53', '#e2d6b5', '#d9a441', '#7aa6c2', '#9ec6e0'];
  cols.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(w * 0.12 + i * w * 0.108, h * 0.48 + Math.sin(i) * h * 0.08, (i === 4 || i === 5 ? 20 : 11) * w / 372, 0, TAU); x.fill(); });
  x.font = `800 ${Math.round(w * 0.1)}px Montserrat`; x.fillStyle = '#F3E6CF'; x.textAlign = 'center'; x.fillText('SPACE', w / 2, h * 0.86); });
swapPoster(BR.scene, -0.15, 1.62, -2.19, 'rmSkate', 0.5, 0.38, (x, w, h) => {
  x.fillStyle = '#3f9a8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#F3E6CF'; x.textAlign = 'center'; x.font = `900 ${Math.round(w * 0.17)}px Montserrat`; x.fillText('SKATE', w / 2, h * 0.48);
  x.fillStyle = '#E0A93A'; x.fillRect(w * 0.2, h * 0.62, w * 0.6, h * 0.08); x.fillStyle = '#26324f'; for (const k of [0.3, 0.7]) { x.beginPath(); x.arc(w * k, h * 0.76, h * 0.05, 0, TAU); x.fill(); } });
KI.scene.traverse(m => { if (m.isMesh && Math.abs(m.position.x - 1.55) < 0.01 && Math.abs(m.position.y - 1.75) < 0.01 && Math.abs(m.position.z + 2.19) < 0.02)
  m.material.map = W3.tex('calMay', 256, 336, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#4F7FC9'; x.fillRect(0, 0, w, h * 0.22); x.fillStyle = '#fff'; x.font = `800 ${Math.round(w * 0.16)}px Montserrat`; x.textAlign = 'center'; x.fillText('MAY', w / 2, h * 0.15);
    x.fillStyle = '#6b5a4a'; for (let i = 0; i < 31; i++) x.fillRect(w * 0.08 + (i % 7) * w * 0.125, h * 0.3 + Math.floor(i / 7) * h * 0.13, w * 0.09, h * 0.08); x.strokeStyle = '#C9473A'; x.lineWidth = 5; x.beginPath(); x.arc(w * 0.08 + w * 0.045 + 7 * 0 + w * 0.125 * 4, h * 0.3 + h * 0.13 + h * 0.04, w * 0.07, 0, TAU); x.stroke(); }); });
const kiReset = KI.reset; KI.reset = () => { kiReset(); popT.forEach(t => (t.visible = false)); mugM.visible = false; };
// toast standing in the toaster slots, up = 0 (down) .. 1 (popped)
function toastUp(up) {
  popT.forEach((t, i) => { place(KI.scene, t, [0.12 + (i ? 0.055 : -0.075), 0.98 + up * 0.09, -1.88], [Math.PI / 2, -0.15, 0, 'YXZ']); });
}
const MUMC = [-0.35, 0, -1.38];                                 // Mum leaning on the counter, waiting for the toast
const mumCounter = (T, o = {}) => { KI.mum.root.visible = true; KI.mum.set({ pos: MUMC, ry: 0.25, T, pose: 'cross', face: 'neutral', look: { x: 0, y: 0 }, ...o }); };
export const NANA = [0.15, 0.11, -0.66], KSEAT = [0.95, 0.11, 0.35], KSEAT_RY = -Math.PI / 2 - 0.3;
export const nanaSit = (T, o = {}) => { KI.nana.root.visible = true; KI.nana.set({ pos: NANA, seated: true, T, pose: 'write', ...o }); };
const YOUK = [-1.7, 0, 0.35];                                   // YOU in the kitchen doorway
const youDoor = (T, o = {}) => { KI.you.root.visible = true; KI.you.set({ pos: YOUK, ry: angTo(YOUK, MUMC), T, pose: 'down', face: 'surprised', ...o }); };
const mugIn = (P, side = 1, off = [0, -0.04, 0.05]) => { P.root.updateMatrixWorld(true); const h = worldOf(P.arms[side].hand, off); place(KI.scene, mugM, [h.x, h.y - 0.06, h.z], [0, 0.4, 0]); };

// ======================================================================= COLD OPEN
shot('o_alarm', BR, (S, t) => {
  BR.clock.visible = false; BR.clocks['6:59'].visible = true;
  kidBed(0, S.T, { face: 'surprised', look: t < 1.3 ? { x: 0.6, y: 0.1 } : { x: 0.1, y: -0.3 }, headYaw: KF(t, [[1.0, 0.45], [1.5, 0.1]]), headPitch: -0.05, lids: 0 });
  return CK(S, [[0, { p: [0.62, 0.8, -1.18], l: [0.15, 0.6, -1.87], f: 30 }], [0.9, { p: [0.58, 0.82, -1.2], l: [0.12, 0.6, -1.87], f: 29 }],
    [2.1, { p: [-0.9, 1.9, -0.9], l: [-0.95, 0.8, -1.72], f: 44 }]], { dof: [0.01, 0.012] });
}, { vig: 0.5, over: (ctx, S, t) => { tag(ctx, 330, 230, 'Monday', 'time', tagIn(t, 0.4), { rot: -0.05 }); tag(ctx, 1420, 300, 'Alarm: not yet', 'problem', tagIn(t, S.c('alarm', 1.8) + 0.3), { rot: 0.05 }); } });
sfx('beep', at('o_alarm', null, 0.25), -30, { a: { f: 1100, d: 0.06 } });

shot('o_loud', BR, (S, t) => {
  const q = S.c('quiet', 2.0), h = S.c('head', 3.47);
  const up = E.outBack(clamp((t - 0.25) / 0.45));
  kidBed(clamp(up, 0, 1.06), S.T, { face: t < q ? 'confused' : t < h ? 'worried' : 'shocked', pose: t > h - 0.15 ? 'cheeks' : 'down', look: t < h ? { x: Math.sin(t * 1.4) * 0.5, y: 0 } : { x: 0, y: 0 },
    headYaw: t < h ? Math.sin(t * 1.2) * 0.35 : 0, sq: KF(t, [[h - 0.1, 1], [h + 0.05, 0.9], [h + 0.25, 1.06], [h + 0.45, 1]]) });
  BR.duvet.position.z = lerp(0.12, 0.34, clamp(up));
  return C(S, { p: [-0.45, 1.22, 0.45], p2: [-0.6, 1.18, 0.1], l: [-0.95, 1.0, -1.4], f: 36, f2: 33, dof: [0.01, 0.012], kick: [h + 0.02, 6, 0.4] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const q = S.c('quiet', 2.0), h = S.c('head', 3.47);
  tag(ctx, 330, 250, 'House: quiet', 'fact', tagIn(t, q + 0.1), { rot: -0.05 });
  const hd = headAt(BR.you); F.swarm(ctx, t, hd.x, hd.y - 40, 18, (t - h + 0.1) / 1.6, 7, 0.8);
  F.noise(ctx, t, clamp((t - h) / 0.8) * 0.45, 3);
  tag(ctx, 1460, 250, 'Head: LOUD', 'problem', tagIn(t, h + 0.25), { rot: 0.05 });
} });
sfx('thump', at('o_loud', 'head', 0.02), -22, { a: { f0: 120, f1: 60, d: 0.18 } });
sfx('whoosh', at('o_loud', 'head', -0.25), -22, { a: { d: 0.5, lo: 300, hi: 5000 } });

shot('o_stairs', KI, (S, t) => {
  const run = clamp(t / 0.9), x = lerp(-3.3, -1.9, E.out2(run));
  KI.you.root.visible = true; KI.you.set({ pos: [x, 0, 0.45], ry: Math.PI / 2 - 0.25, T: S.T, walk: run < 1 ? t * 16 : undefined, lean: 0.1, face: 'worried', pose: 'down' });
  mumCounter(S.T);
  return C(S, { p: [-1.1, 0.55, 1.75], p2: [-1.25, 0.6, 1.6], l: [-2.1, 0.75, 0.4], f: 40 });
}, { trans: WHIP(1) });
sfx('footstep', at('o_stairs', null, 0.15), -24); sfx('footstep', at('o_stairs', null, 0.45), -25, { seed: 3 }); sfx('footstep', at('o_stairs', null, 0.72), -26, { seed: 5 });

shot('o_mum', KI, (S, t) => {
  const m = S.c('mouth', 2.12), h = S.c('hear', 3.78);
  youDoor(S.T, { face: t < h ? 'surprised' : 'shocked', headYaw: 0.05 });
  mumCounter(S.T, { face: 'neutral', look: { x: -0.2, y: 0.1 }, headYaw: -0.35 + Math.sin(t * 0.6) * 0.08, headPitch: 0.05 });
  toastUp(t > h ? E.outBack(clamp((t - h) / 0.2)) : 0);
  return C(S, { p: [-2.2, 1.4, 1.95], p2: [-2.12, 1.38, 1.75], l: [-0.45, 1.15, -1.35], f: 32, f2: 30, dof: [0.006, 0.008] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const m = S.c('mouth', 2.12), h = S.c('hear', 3.78);
  const mo = headAt(KI.mum, [0, -0.1, 0.25]); ring(ctx, mo.x, mo.y, 70, 44, (t - m - 0.1) / 0.5);
  tag(ctx, 1460, 260, 'Mouth: shut', 'fact', tagIn(t, m + 0.2), { rot: 0.05 });
  const hd = headAt(KI.mum, [0, 0.1, 0]); F.waves(ctx, t, hd.x - 90, hd.y, clamp((t - h) / 0.3), -1);
  tag(ctx, 1440, 390, 'Still hear her', 'problem', tagIn(t, h + 0.15), { rot: -0.04 });
} });
sfx('click', at('o_mum', 'hear', 0.0), -22, { a: { f: 900, d: 0.05 } }); sfx('pop', at('o_mum', 'hear', 0.05), -26);

shot('o_bread', KI, (S, t) => {
  const two = S.w('thats', 0, 2.3);
  KI.mum.root.visible = true;
  KI.mum.set({ pos: MUMC, ry: 0.35, T: S.T, pose: 'hold', face: t < two ? 'confused' : 'worried', headPitch: t < two ? 0.12 : 0.05, look: { x: 0, y: t < two ? 0.3 : 0 } });
  KI.mum.root.updateMatrixWorld(true);
  KI.bread.visible = true; const c = worldOf(KI.mum.hips, [0, 0.33, 0.3]); KI.bread.position.set(c.x, c.y - 0.08, c.z); KI.bread.rotation.set(0, 0.35 + Math.sin(t * 2) * 0.05, 0.15);
  return C(S, { p: [0.45, 1.42, 0.85], p2: [0.3, 1.4, 0.6], l: [-0.4, 1.12, -1.35], f: 34, f2: 31, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const two = S.w('thats', 0, 2.3);
  think(ctx, KI.mum, t < two ? '@bread' : 'LAST ONE.', (t - 0.05) / 0.5, { dx: -300, dy: -20, r: 120, size: 44, rot: -0.04 });
} });
sfx('rustle', at('o_bread', null, 0.15), -24, { a: { d: 0.4 } }); sfx('pop', at('o_bread', null, 0.08), -26);

shot('o_every', KI, (S, t) => {
  const s1 = S.c('single', 1.57);
  KI.you.root.visible = true;
  KI.you.set({ pos: YOUK, ry: angTo(YOUK, MUMC), T: S.T, pose: t < s1 ? 'down' : 'cheeks', pose2: 'down', mix: t < s1 ? 0 : 1 - E.out2(clamp((t - s1) / 0.3)), face: t < s1 ? 'surprised' : 'shocked',
    look: { x: 0.1, y: 0 }, sq: KF(t, [[s1, 1], [s1 + 0.1, 0.92], [s1 + 0.3, 1.05], [s1 + 0.5, 1]]) });
  mumCounter(S.T, { pose: 'hold' });
  return C(S, { p: [-0.85, 1.2, -0.8], p2: [-0.95, 1.17, -0.62], l: [-1.7, 1.05, 0.35], f: 34, dof: [0.012, 0.012] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const s1 = S.c('single', 1.57);
  F.swarm(ctx, t, 1560, 420, 10, (t - 0.1) / 1.4, 11, 0.5);
  F.swarm(ctx, t, 1520, 470, 24, (t - s1) / 1.0, 23, 0.7);
  tag(ctx, 330, 250, 'Every thought', 'problem', tagIn(t, s1 + 0.1), { rot: -0.05 });
} });
for (let i = 0; i < 6; i++) sfx('pop', at('o_every', 'single', i * 0.11), -30 + (i % 3), { seed: 40 + i, pan: (i % 2 ? 0.3 : -0.3) });

// the man next door and his mower
const NB = SN.q[2];
shot('o_lawn', SN, (S, t) => {
  const nx = S.c('next', 1.48), no = S.c('not', 4.39);
  NB.root.visible = true;
  const pos = [-10.45, 0.18, -2.55];
  NB.set({ pos, ry: 0.55, T: S.T, pose: t < no ? 'think' : 'shrug', pose2: 'down', mix: t < no ? 0 : clamp((t - no - 0.6) / 0.4), face: t < no ? 'confused' : 'happy',
    headPitch: t < no ? 0.3 : 0, headYaw: t < no ? 0.2 : 0, look: t < no ? { x: 0.2, y: 0.5 } : { x: 0, y: 0 } });
  SN.you.root.visible = false;
  return C(S, { p: [-8.4, 1.45, 1.4], p2: [-8.7, 1.4, 1.0], l: [-10.3, 0.95, -2.2], f: 34, f2: 32, dof: [0.006, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nx = S.c('next', 1.48), no = S.c('not', 4.39);
  tag(ctx, 330, 250, 'Next door', 'fact', tagIn(t, nx), { rot: -0.05 });
  const p = (t - nx - 0.6) / 0.5;
  think(ctx, NB, '@mower', p, { dx: 260, dy: -60, r: 110, rot: 0.04 });
  if (t > no) { const hd = headTop(NB); F.cross(ctx, clamp(hd.x + 260, 150, W - 150), clamp(hd.y - 60, 112, H), 110, (t - no - 0.1) / 0.35); }
} });
sfx('flap', at('o_lawn', 'not', 0.1), -24, { seed: 4 });

shot('o_battery', KI, (S, t) => {
  const lk = S.c('like', 1.88), mn = S.c('midnight', 3.77), pos = [-1.25, 0, 0.55];
  KI.you.root.visible = true;
  KI.you.set({ pos, ry: 0.45, T: S.T, pose: 'think', face: t < lk ? 'worried' : 'sleepy', lids: t > lk ? 0.25 : undefined, headPitch: 0.05, headRoll: t > lk ? 0.08 : 0, look: { x: 0.2, y: -0.2 } });
  mumCounter(S.T);
  return C(S, { p: [-0.35, 1.18, 2.05], p2: [-0.6, 1.14, 1.55], l: [-1.15, 1.08, 0.55], f: 34, f2: 30, dof: [0.01, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const lk = S.c('like', 1.88), mn = S.c('midnight', 3.77);
  F.battery(ctx, 1450, 430, lerp(1, 0.94, clamp((t - lk) / 2)), (t - lk + 0.2) / 0.5, 1.4);
  ctx.save(); ctx.font = '800 34px Montserrat'; ctx.fillStyle = '#fffdf7'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((t - lk) / 0.4); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.fillText('MIND', 1450, 560); ctx.restore();
  tag(ctx, 1460, 700, 'Empty at midnight', 'time', tagIn(t, mn + 0.1), { rot: 0.04 });
} });
sfx('beep', at('o_battery', 'like', -0.1), -30, { a: { f: 660, d: 0.06 } });

shot('o_24', SN, (S, t) => {
  const ev = S.c('everyone', 1.46);
  const lanes = [[-4.2, -0.75, 1], [-2.6, -1.25, -1], [-1.0, -0.9, 1], [0.6, -1.45, -1], [2.1, -0.8, 1], [3.6, -1.3, -1], [5.0, -0.95, 1], [-5.6, -1.4, -1], [6.4, -1.2, -1], [-3.4, -1.65, 1]];
  lanes.forEach(([x, z, d], i) => {
    const P = SN.q[i]; P.root.visible = true;
    const px = x + d * (t * 0.55 + i * 0.1); P.set({ pos: [px, 0.14, z], ry: d * Math.PI / 2, T: S.T + i, walk: (t + i * 0.3) * 9, face: i % 3 ? 'neutral' : 'sleepy' });
  });
  return C(S, { p: [0.6, 2.7, 7.2], p2: [0.3, 2.5, 6.6], l: [0.3, 1.0, -1.4], f: 34 });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ev = S.c('everyone', 1.46);
  F.bigNum(ctx, 960, 600, '24 HOURS', (t - 0.15) / 0.6, '#C9473A', 110, -0.02);
  const icons = ['@sandwich', '@feet', '@bin', '@car', '@heart', '@chips', '...', '@toast', '@cloud', '@laugh'];
  SN.q.forEach((P, i) => think(ctx, P, icons[i], (t - ev - i * 0.12) / 0.35, { dx: 50, dy: -95, r: 62, iconK: 1.25, size: 40 }));
} });
for (let i = 0; i < 6; i++) sfx('pop', at('o_24', 'everyone', i * 0.16), -30, { seed: 60 + i, pan: -0.6 + i * 0.24 });
sfx('whoosh', at('o_24', null, 0.05), -24, { a: { d: 0.5, lo: 250, hi: 4000 } });

shot('o_q', KI, (S, t) => {
  const wh = S.c('what', 1.99), pos = [-1.25, 0, 0.55];
  KI.you.root.visible = true;
  KI.you.set({ pos, ry: 0.15, T: S.T, pose: 'down', face: t < wh ? 'confused' : 'worried', look: { x: 0, y: 0 }, headPitch: -0.02, headRoll: Math.sin(t * 0.8) * 0.05 });
  mumCounter(S.T);
  return C(S, { p: [-0.95, 1.15, 2.25], p2: [-1.0, 1.13, 1.95], l: [-1.23, 1.05, 0.55], f: 32, f2: 29, dof: [0.012, 0.014] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wh = S.c('what', 1.99);
  think(ctx, KI.you, '?', (t - 0.4) / 0.5, { dx: 300, dy: -20, r: 110, size: 110 });
  tag(ctx, 330, 300, 'Do you want to know?', 'problem', tagIn(t, wh + 0.1), { rot: -0.04 });
} });
sfx('pop', at('o_q', null, 0.45), -26);

// ======================================================================= HOME: Mum's list
const LIST = ['BINS', 'MILK', 'PE KIT', 'DENTIST 3PM', 'CAR TAX', 'RING NAN', 'GAS BILL', 'FIX TAP', 'BIRTHDAY CARD', 'WASHING', 'PERMISSION SLIP', 'BREAD!', 'EMAILS', 'WORK 9AM', 'HAIRCUT (YOU)', 'CHICKEN OUT'];
const STICK = (i) => { const r = mulberry(300 + i), side = i % 2 ? 1 : -1; return { x: 960 + side * (330 + r() * 430), y: 170 + r() * 470, rot: (r() - 0.5) * 0.35, col: ['#FFE27A', '#ffd0a8', '#c8f0b0', '#a8d8ff'][i % 4] }; };
shot('h_list', KI, (S, t) => {
  const nv = S.c('never', 1.75);
  mumCounter(S.T, { pose: 'hold', face: t < nv ? 'neutral' : 'worried', headPitch: -0.05, look: { x: Math.sin(t * 2.3) * 0.4, y: -0.1 } });
  mugIn(KI.mum, 1);
  return C(S, { p: [-0.15, 1.42, 0.75], p2: [-0.22, 1.4, 0.5], l: [-0.35, 1.22, -1.38], f: 36, f2: 33, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nv = S.c('never', 1.75);
  LIST.forEach((s, i) => { const at0 = i < 6 ? 0.2 + i * 0.22 : nv + (i - 6) * 0.12, P = STICK(i); F.sticky(ctx, P.x, P.y, s.replace(' ', '\n'), (t - at0) / 0.3, { rot: P.rot, col: P.col, w: 190, h: 150, size: 36 }); });
} });
for (let i = 0; i < 6; i++) sfx('paper', at('h_list', null, 0.2 + i * 0.22), -28, { seed: 80 + i, pan: -0.4 + (i % 3) * 0.4 });
for (let i = 0; i < 5; i++) sfx('paper', at('h_list', 'never', i * 0.24), -29, { seed: 90 + i, pan: 0.4 - (i % 3) * 0.4 });

shot('h_mumlist', KI, (S, t) => {
  const b = S.w('bin', 0, 0.4), l = S.w('lock', 0, 1.3), wv = S.w('wave', 0, 2.6), wn = S.w('wasn', 0, 4.4);
  mumCounter(S.T, { pose: t < wn ? 'hold' : 'facepalm', face: t < l ? 'confused' : t < wv ? 'worried' : t < wn ? 'surprised' : 'shocked',
    headYaw: t < l ? -0.3 : t < wv ? 0.35 : 0, look: t < l ? { x: -0.5, y: 0 } : t < wv ? { x: 0.5, y: 0.1 } : { x: 0, y: 0 }, sq: KF(t, [[wn, 1], [wn + 0.1, 0.9], [wn + 0.3, 1.04], [wn + 0.5, 1]]) });
  if (t < wn) mugIn(KI.mum, 1);
  return C(S, { p: [0.7, 1.4, 0.45], p2: [0.55, 1.38, 0.25], l: [-0.45, 1.18, -1.38], f: 33, f2: 31, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const b = S.w('bin', 0, 0.4), l = S.w('lock', 0, 1.3), wv = S.w('wave', 0, 2.6), wn = S.w('wasn', 0, 4.4);
  const c = t < l ? '@bin' : t < wv ? '@car' : '@wave';
  think(ctx, KI.mum, c, (t - b + 0.3) / 0.4, { dx: -260, dy: -130, r: 120, iconK: 1.2 });
  if (t > l && t < wv) F.bigNum(ctx, 560, 470, 'LOCKED?', (t - l - 0.2) / 0.4, '#C9473A', 60, -0.05);
  if (t > wn) stamp(ctx, 1440, 300, 'NOT WAVING AT YOU', (t - wn - 0.15) / 0.45, PAL.red, -0.1, 0.62);
} });
sfx('pop', atW('h_mumlist', 'lock', 0, -0.1), -28, { seed: 2 }); sfx('pop', atW('h_mumlist', 'wave', 0, -0.1), -28, { seed: 3 });
sfx('thump', atW('h_mumlist', 'wasn', 0, 0.15), -24);

shot('h_lots', KI, (S, t) => {
  const ev = S.c('every', 2.09);
  mumCounter(S.T, { pose: 'hold' }); mugIn(KI.mum, 1);
  nanaSit(S.T, { face: 'neutral', headPitch: 0.35, look: { x: 0, y: 0.6 } }); KI.paper.draw(4);
  KI.you.root.visible = true; KI.you.set({ pos: [-1.35, 0, 0.75], ry: 2.2, T: S.T, pose: 'down', face: 'worried', headYaw: 0.3 });
  return C(S, { p: [0.95, 2.05, 2.75], p2: [1.25, 2.15, 3.05], l: [-0.35, 0.95, -0.55], f: 36 });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const ev = S.c('every', 2.09);
  const m = headAt(KI.mum), n = headAt(KI.nana), y = headAt(KI.you);
  F.swarm(ctx, t, m.x, m.y - 60, 14, (t - 0.1) / 1.6, 31, 0.5);
  F.swarm(ctx, t, n.x, n.y - 60, 10, (t - ev) / 0.8, 37, 0.45);
  F.swarm(ctx, t, y.x, y.y - 60, 8, (t - ev - 0.2) / 0.8, 41, 0.4);
  tag(ctx, 1470, 250, 'Everybody', 'fact', tagIn(t, ev + 0.1), { rot: 0.05 });
} });
for (let i = 0; i < 4; i++) sfx('pop', at('h_lots', 'every', i * 0.18), -31, { seed: 100 + i });

shot('h_real', KI, (S, t) => {
  mumCounter(S.T, { pose: 'hold', face: 'sleepy', lids: 0.2, headRoll: 0.06, look: { x: 0.3, y: 0 } }); mugIn(KI.mum, 1);
  return C(S, { p: [0.15, 1.45, 0.95], p2: [0.05, 1.43, 0.7], l: [-0.85, 1.12, -1.25], f: 34, f2: 32, dof: [0.008, 0.012] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const six = S.c('six', 3.55), n = Math.round(6200 * E.io2(clamp((t - 0.6) / (six + 0.4 - 0.6))));
  const hd = headTop(KI.mum, 0.42);
  F.bigNum(ctx, hd.x + 40, Math.max(150, hd.y - 70), n.toLocaleString('en-GB'), (t - 0.5) / 0.4, PAL.ink, 76, -0.03);
  ctx.save(); ctx.font = '800 28px Montserrat'; ctx.fillStyle = '#fffdf7'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((t - 0.7) / 0.4); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10;
  ctx.fillText('THOUGHTS TODAY', hd.x + 40, Math.max(150, hd.y - 70) + 70); ctx.restore();
} });
window.FACTS.push({ s: at('h_real', 'avg', -0.1), e: START('h_most') + 0.8, big: 'OVER 6,000', line: 'thoughts a day for the average person, estimated from brain scans in Canada.', src: 'Tseng and Poppenk, Nature Communications, July 2020', x: 470, y: 600, w: 620, h: 320 });
sfx('thump', at('h_real', 'avg', 0.32), -24, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('h_most', KI, (S, t) => {
  const bk = S.c('breakfast', 1.65);
  mumCounter(S.T, { pose: 'hold', face: t < bk ? 'sleepy' : 'tender', lids: t < bk ? 0.35 : undefined, headRoll: 0.08, headPitch: -0.05 }); mugIn(KI.mum, 1);
  toastUp(t > bk ? E.outBack(clamp((t - bk) / 0.2)) : 0);
  return C(S, { p: [-1.3, 1.45, 0.75], p2: [-1.2, 1.42, 0.55], l: [-0.2, 1.12, -1.5], f: 34, f2: 32, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const bk = S.c('breakfast', 1.65), hd = headTop(KI.mum, 0.42);
  F.bigNum(ctx, hd.x, Math.max(130, hd.y - 70), Math.round(lerp(6200, 6214, clamp(t / S.dur))).toLocaleString('en-GB'), 1, PAL.ink, 60, -0.03);
  tag(ctx, 1460, 300, 'Before breakfast', 'time', tagIn(t, bk + 0.1), { rot: 0.05 });
} });
sfx('click', at('h_most', 'breakfast', 0.0), -22, { a: { f: 900, d: 0.05 } }); sfx('pop', at('h_most', 'breakfast', 0.04), -26);

// pancakes: Mum at the table, YOU seated
const MUMT = [-0.66, 0, 0.32];
shot('h_pancakes', KI, (S, t) => {
  const th = S.c('think_you', 2.78), ts = S.c('toast', 4.37), ow = S.c('oneway', 5.66);
  KI.you.root.visible = true;
  KI.you.set({ pos: KSEAT, ry: angTo(KSEAT, MUMT), headYaw: 0.35, seated: true, T: S.T, pose: t < ts + 0.3 ? 'table' : 'hold', face: t < th - 0.4 ? 'neutral' : t < ts ? 'determined' : t < ow ? 'confused' : 'sad',
    sq: t > th - 0.3 && t < ts ? 0.96 + Math.sin(t * 30) * 0.012 : 1, lids: t > th - 0.4 && t < ts ? 0.35 : undefined, headPitch: -0.05 });
  KI.mum.root.visible = true;
  KI.mum.set({ pos: MUMT, ry: angTo(MUMT, KSEAT), headYaw: -0.4, T: S.T, pose: t > ts - 0.4 && t < ts + 0.5 ? 'reach' : 'down', face: t < ts ? 'neutral' : 'happy', look: { x: -0.2, y: 0.2 }, headPitch: 0.1 });
  nanaSit(S.T, { face: 'neutral', headPitch: 0.35, look: { x: 0, y: 0.6 } }); KI.paper.draw(5);
  KI.plates.visible = false;
  const k = clamp((t - ts + 0.3) / 0.6);
  if (t > ts - 0.5) { KI.mum.root.updateMatrixWorld(true); KI.you.root.updateMatrixWorld(true); const a = worldOf(KI.mum.arms[1].hand), b = worldOf(KI.you.hips, [0, 0.3, 0.32]);
    place(KI.scene, popT[0], [lerp(a.x, b.x, E.io2(k)), lerp(a.y, b.y, E.io2(k)) - 0.02, lerp(a.z, b.z, E.io2(k))], [0.3, 0, 0]); }
  return C(S, { p: [0.25, 1.45, 2.75], p2: [0.3, 1.42, 2.45], l: [0.2, 1.0, 0.2], f: 36, f2: 34, dof: [0.005, 0.007] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const th = S.c('think_you', 2.78), ts = S.c('toast', 4.37), ow = S.c('oneway', 5.66);
  think(ctx, KI.you, '@pancakes', (t - th + 0.25) / 0.4, { dx: 220, dy: -110, r: 120, iconK: 1.2, scale: t > ts ? 1 - clamp((t - ts) / 0.3) * 0.98 : 1 + Math.sin(t * 20) * 0.02 });
  if (t > ts) think(ctx, KI.mum, '@toast', (t - ts - 0.1) / 0.4, { dx: -200, dy: -110, r: 90 });
  if (t > ow) { const a = headAt(KI.you), b = headAt(KI.mum); F.arrow(ctx, b.x - 40, b.y - 150, a.x + 40, a.y - 150, (t - ow) / 0.4, '#fffdf7'); }
  tag(ctx, 380, 260, 'One way only', 'problem', tagIn(t, ow + 0.2), { rot: -0.05 });
} });
sfx('whoosh', at('h_pancakes', 'think_you', -0.2), -28, { a: { d: 0.4, lo: 600, hi: 4000 } }); sfx('flap', at('h_pancakes', 'toast', 0.2), -26, { seed: 6 });

// Nana and the cardigan
shot('h_nana', KI, (S, t) => {
  const pn = S.c('pen', 2.76);
  nanaSit(S.T, { face: 'happy', headPitch: 0.35, look: { x: 0.1, y: 0.6 }, armsAdd: { r: [Math.sin(S.T * 9) * 0.05, 0, 0] } }); KI.paper.draw(Math.floor(4 + t * 1.2));
  return C(S, { p: [-0.95, 1.45, 1.1], p2: [-0.8, 1.4, 0.9], l: [0.15, 0.95, -0.45], f: 34, f2: 32, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 1460, 250, 'Nana June', 'fact', tagIn(t, 0.35), { rot: 0.05 });
  tag(ctx, 1480, 380, 'In pen', 'fact', tagIn(t, S.c('pen', 2.76)), { rot: -0.04 });
} });
sfx('scribble', at('h_nana', 'cross', 0.0), -28, { a: { d: 0.8 } });

shot('h_cards', KI, (S, t) => {
  nanaSit(S.T, { pose: 'hold', face: 'happy', talk: t > 0.1 && t < 1.7, headPitch: 0.05, headYaw: -0.45, look: { x: -0.4, y: 0 } });
  KI.fanN.visible = true;
  return C(S, { p: [-0.25, 1.3, 1.05], p2: [-0.2, 1.28, 0.85], l: [0.15, 1.0, -0.62], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.25), over: (ctx, S, t) => tag(ctx, 1440, 270, 'Cards later?', 'fact', tagIn(t, 0.3), { rot: 0.05 }) });
sfx('flap', at('h_cards', null, 0.25), -26, { seed: 8 });

shot('h_ace', KI, (S, t) => {
  const cg = S.w('cardigan', 0, 2.3), nv = S.w('never', 0, 3.8);
  nanaSit(S.T, { pose: t > cg - 0.2 && t < nv + 0.3 ? 'hug' : 'hold', face: t < nv ? 'smug' : 'happy', lids: t > nv ? 0.3 : undefined, headPitch: 0.08, headYaw: 0.15, look: { x: 0.4, y: 0 } });
  KI.fanN.visible = t < cg - 0.2 || t > nv + 0.3;
  return C(S, { p: [1.0, 1.42, 1.25], p2: [0.88, 1.38, 1.02], l: [0.1, 0.98, -0.66], f: 33, f2: 31, dof: [0.01, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const cg = S.w('cardigan', 0, 2.3), nv = S.w('never', 0, 3.8);
  think(ctx, KI.nana, '@card', (t - 0.1) / 0.45, { dx: 300, dy: -40, r: 115, iconK: 1.3 });
  const c = toScreen(worldOf(KI.nana.hips, [0.1, 0.2, 0.2])); ring(ctx, c.x, c.y, 110, 80, (t - cg - 0.1) / 0.5);
  tag(ctx, 360, 280, 'Ace: cardigan', 'problem', tagIn(t, cg + 0.2), { rot: -0.05 });
} });

shot('h_how', KI, (S, t) => {
  const six = S.c('six', 2.23);
  KI.you.root.visible = true;
  KI.you.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: 'table', face: t < six - 0.4 ? 'shocked' : 'determined', lids: t > six - 0.4 ? 0.4 : undefined, headYaw: 0.1, look: { x: 0.2, y: 0 },
    sq: KF(t, [[0.05, 1], [0.15, 0.9], [0.35, 1.05], [0.55, 1]]) });
  nanaSit(S.T, { pose: 'hold', face: 'smug', headPitch: 0.1 }); KI.fanN.visible = true;
  return C(S, { p: [-0.35, 1.25, 0.85], p2: [-0.2, 1.22, 0.75], l: [0.95, 1.08, 0.35], f: 34, f2: 31, dof: [0.012, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const six = S.c('six', 2.23);
  F.tally(ctx, 1260, 760, Math.floor(clamp((t - 0.4) / 2.6) * 30), 1);
  tag(ctx, 1470, 690, 'Games lost', 'problem', tagIn(t, 0.4), { rot: 0.05 });
  tag(ctx, 380, 280, 'Six years', 'time', tagIn(t, six + 0.1), { rot: -0.05 });
} });
for (let i = 0; i < 8; i++) sfx('scribble', at('h_how', null, 0.5 + i * 0.32), -34, { seed: 110 + i, a: { d: 0.12 } });

shot('h_best', KI, (S, t) => {
  const dy = S.c('day', 1.36), up = E.outBack(clamp((t - 0.1) / 0.4)), pos = [lerp(KSEAT[0], 1.05, up), lerp(0.11, 0, up), lerp(KSEAT[2], 0.75, up)];
  KI.you.root.visible = true;
  KI.you.set({ pos, ry: KSEAT_RY + 1.4 * up, seated: up < 0.5, T: S.T, pose: 'cheer', pose2: 'table', mix: 1 - up, face: t < dy ? 'happy' : 'laugh', headPitch: -0.15,
    sq: KF(t, [[dy, 1], [dy + 0.1, 0.9], [dy + 0.3, 1.08], [dy + 0.6, 1]]), bob: Math.abs(Math.sin(t * 6)) * 0.04 * clamp(t - dy) });
  nanaSit(S.T, { pose: 'hold', face: 'happy', headPitch: 0.05, headYaw: 0.6 }); KI.fanN.visible = true;
  return C(S, { p: [0.75, 0.55, 2.1], p2: [0.85, 0.6, 1.85], l: [1.0, 1.05, 0.7], f: 36, f2: 33 });
}, { trans: DISS(0.25), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => tag(ctx, 1460, 260, 'Best day ever', 'fact', tagIn(t, S.c('day', 1.36) + 0.1), { rot: 0.05 }) });

shot('h_three', KI, (S, t) => {
  KI.you.root.visible = true;
  KI.you.set({ pos: [1.05, 0, 0.75], ry: KSEAT_RY + 1.4, T: S.T, pose: 'cheer', face: 'laugh', headPitch: -0.15, sq: 1.02 });
  return C(S, { p: [0.4, 0.95, 2.15], l: [1.25, 1.1, 0.75], f: 30, kick: [0.05, 8, 0.4] });
}, { grade: 'memory', gamt: 0.55, over: (ctx, S, t) => stamp(ctx, 1390, 560, 'FOR ABOUT 3 HOURS', (t - 0.3) / 0.45, PAL.red, -0.1, 0.95) });
sfx('thump', at('h_three', null, 0.32), -20, { a: { f0: 140, f1: 60, d: 0.16 } });
