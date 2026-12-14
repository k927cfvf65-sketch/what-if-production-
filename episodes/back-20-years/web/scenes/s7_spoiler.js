// THE SPOILER: the midnight book queue, how it ends, nine days, the football at the door.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { SN, CA, CANTEEN_SEAT } from './world.js';
import * as F from './fx2d.js';

// ---------------------------------------------------------------- the queue at midnight
const QZ = -1.85, THEOQ = [2.3, 0.14, QZ];
function queue(S, t, o = {}) {
  SN.mood('night');
  SN.q.forEach((P, i) => { const x = 0.75 + i * 0.62 + (i > 2 ? 0.62 : 0); P.root.visible = true; P.set({ pos: [x, 0.14, QZ + (i % 2) * 0.12], ry: -Math.PI / 2, T: S.T + i * 0.7, pose: i % 3 ? 'cross' : 'down', face: i % 2 ? 'sleepy' : 'neutral', headYaw: Math.sin(S.T * 0.5 + i) * 0.25 }); });
  SN.theo.root.visible = true;
  SN.theo.set({ pos: THEOQ, ry: -Math.PI / 2 + (o.theoTurn || 0), T: S.T, pose: o.theoPose || 'cross', face: o.theoFace || 'happy', sq: o.sq || 1, headYaw: o.theoYaw || 0 });
}
shot('h_skip', SN, (S, t) => {
  queue(S, t);
  return C(S, { p: [6.5, 2.6, 6.5], p2: [5.2, 2.2, 5.6], l: [1.2, 1.2, -2.2], f: 40 });
}, { trans: FADE(0.4) });

shot('h_book', SN, (S, t) => {
  const qc = S.c('queue', 2.79), got = qc + 1.6;
  queue(S, t, { theoPose: t < got ? 'cross' : 'present', theoFace: t < qc ? 'sleepy' : t < got ? 'happy' : 'laugh', sq: KF(t, [[got, 1], [got + 0.12, 0.9], [got + 0.35, 1.08], [got + 0.6, 1]]) });
  SN.bookTheo.visible = t > got - 0.1;
  if (SN.bookTheo.visible) { const h = worldOf(SN.theo.arms[1].hand); place(SN.scene, SN.bookTheo, [h.x, h.y + 0.08, h.z], [Math.PI / 2, 0, 0.2]); }
  return CK(S, [[0, { p: [-0.7, 1.6, 2.4], l: [2.0, 1.1, -1.9], f: 38 }], [qc, { p: [1.0, 1.35, 0.3], l: [2.3, 1.05, -1.85], f: 32 }], [qc + 1.5, { p: [1.2, 1.3, 0.05], l: [2.3, 1.15, -1.85], f: 30 }]], { dof: [0.006, 0.008] });
}, { trans: DISS(0.4), vig: 0.5, over: (ctx, S, t) => tag(ctx, 1460, 250, 'Until midnight', 'time', tagIn(t, S.c('queue', 2.79) + 0.4), { rot: 0.05 }) });
window.FACTS.push({ s: at('h_book', null, 0.6), e: at('h_book', 'queue', 0.3), big: '21 JULY 2007', line: 'The seventh and last book of the series comes out at midnight.', src: 'Release date, 21 July 2007', x: 420, y: 560, w: 600, h: 320, rot: -0.04 });
sfx('paper', at('h_book', null, 0.6), -24);
sfx('pop', at('h_book', 'queue', 1.6), -24, { a: { f0: 450, f1: 900, d: 0.08 } });

// ---------------------------------------------------------------- the spoiler (canteen)
const BOOK = (() => { const b = W3.box(0.17, 0.05, 0.24, W3.mat('#5a2a3a', 0.6), 0.01); b.visible = false; CA.scene.add(b); return b; })();
const caR = CA.reset; CA.reset = () => { caR(); BOOK.visible = false; };
const YOUS = CANTEEN_SEAT(-0.3), THEOS = CANTEEN_SEAT(0.32);
shot('h_spoil', CA, (S, t) => {
  const yt = t > 0.15 && t < 1.5;
  CA.you.root.visible = true; CA.you.set({ pos: YOUS, ry: 0.55, seated: true, T: S.T, pose: 'ear', face: yt ? 'talk' : 'smug', talk: yt, lean: 0.12, headYaw: 0.2 });
  CA.theo.root.visible = true; CA.theo.set({ pos: THEOS, ry: -0.1, seated: true, T: S.T, pose: 'hold', face: t < 1.0 ? 'happy' : 'shocked', headPitch: t < 1.0 ? 0.35 : -0.05, headYaw: t < 1.0 ? 0 : -0.35, sq: KF(t, [[1.0, 1], [1.1, 1.12], [1.35, 1]]) });
  const h = worldOf(CA.theo.arms[1].hand); place(CA.scene, BOOK, [h.x - 0.08, h.y + 0.02, h.z + 0.04], [-1.0, 0, 0]);
  return C(S, { p: [0.05, 1.1, 1.3], p2: [0.05, 1.08, 1.15], l: [0.05, 0.98, -0.42], f: 30, dof: [0.01, 0.012], kick: [1.02, 5, 0.3] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'The ending', 'problem', tagIn(t, 0.4), { rot: -0.05 }) });
sfx('whoosh', at('h_spoil', null, 0.9), -24, { a: { d: 0.3, lo: 600, hi: 5000 } });

shot('h_days', CA, (S, t) => {
  CA.you.root.visible = true; CA.you.set({ pos: YOUS, ry: 0.35, seated: true, T: S.T, pose: 'table', face: 'sad', headYaw: 0.25, look: { x: 0.4, y: 0 } });
  CA.theo.root.visible = true; CA.theo.set({ pos: [0.62, 0.06, -0.42], ry: -0.15, seated: true, T: S.T, pose: 'cross', face: 'smug', headYaw: 0.75, headPitch: -0.12, lids: 0.45 });
  return C(S, { p: [0.15, 1.15, 1.55], p2: [0.15, 1.12, 1.35], l: [0.15, 0.95, -0.42], f: 32, dof: [0.01, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  F.tally(ctx, 800, 150, clamp(Math.floor((t - 0.3) / 0.25) + 1, 0, 9));
  F.bigNum(ctx, 960, 330, '9 DAYS', (t - 2.6) / 0.4, PAL.red, 90, 0.04);
} });
for (let i = 0; i < 9; i++) sfx('click', at('h_days', null, 0.3 + i * 0.25), -30, { a: { f: 2200, d: 0.015 }, seed: 260 + i });

// ---------------------------------------------------------------- the first life: walking away from each other (memory)
shot('h_first', SN, (S, t) => {
  const dr = S.c('drift', 1.55);
  SN.mood('day');
  const a = walk(t, dr - 0.3, S.dur + 1.5, [3.0, 0.14, -1.3], [0.2, 0.14, -1.1], 13), b = walk(t, dr - 0.1, S.dur + 1.5, [3.6, 0.14, -1.3], [6.6, 0.14, -1.5], 13);
  SN.you.root.visible = true; SN.you.set({ pos: a.pos, ry: a.moving ? a.ry : -Math.PI / 2 + 0.5, walk: a.walk, T: S.T, pose: 'down', face: 'sad', headYaw: a.moving ? 0.35 : 0 });
  SN.theo.root.visible = true; SN.theo.set({ pos: b.pos, ry: b.moving ? b.ry : Math.PI / 2 - 0.5, walk: b.walk, T: S.T, pose: 'cross', face: 'sad', headYaw: b.moving ? -0.25 : 0 });
  return C(S, { p: [3.3, 1.55, 3.4], p2: [3.3, 1.7, 4.2], l: [3.3, 1.0, -1.3], f: 36, f2: 40 });
}, { trans: FADE(0.5), grade: 'memory', gamt: 0.5, over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'First life, age 16', 'time', tagIn(t, 0.4), { rot: -0.05 });
  tag(ctx, 1460, 260, 'Something stupid', 'problem', tagIn(t, S.c('stupid', 4.01) + 0.2), { rot: 0.05 });
} });

// ---------------------------------------------------------------- the football at the door
const snR = SN.reset; SN.reset = () => { snR(); SN.door.children[0].position.x = 0; SN.door.children[0].scale.x = 1; };
shot('h_back', SN, (S, t) => {
  const kn = S.c('knock', 2.67);
  SN.mood('day');
  const w = walk(t, 0.2, kn - 0.4, [3.6, 0.14, -0.6], [6.45, 0.14, -2.35], 12);
  SN.theo.root.visible = true;
  SN.theo.set({ pos: w.pos, ry: w.moving ? w.ry : Math.PI, walk: w.walk, T: S.T, pose: t > kn - 0.2 && t < kn + 0.8 ? 'knock' : 'ball', pose2: 'ball', mix: t > kn - 0.2 && t < kn + 0.8 ? 0.5 : 0, face: t < kn + 1.2 ? 'worried' : 'happy',
    armsAdd: t > kn && t < kn + 0.8 ? { r: [Math.sin((t - kn) * 24) * 0.15, 0, 0] } : undefined });
  const lh = worldOf(SN.theo.arms[0].hand); place(SN.scene, SN.ball, [lh.x, lh.y + 0.02, lh.z]);
  const op = E.io2(clamp((t - kn - 1.0) / 0.6));
  SN.door.children[0].position.x = -op * 0.45; SN.door.children[0].scale.x = 1 - op * 0.1;
  SN.you.root.visible = op > 0.3; SN.you.set({ pos: [6.6, 0.14, -2.75], ry: 0, T: S.T, pose: 'down', face: 'happy', sq: KF(t, [[kn + 1.4, 1], [kn + 1.55, 0.9], [kn + 1.8, 1.05], [kn + 2.0, 1]]) });
  return CK(S, [[0, { p: [4.8, 1.5, 2.2], l: [5.0, 1.0, -1.8], f: 40 }], [kn - 0.3, { p: [5.4, 1.45, 0.6], l: [6.5, 1.15, -2.5], f: 34 }], [kn + 1.6, { p: [5.6, 1.35, 0.2], l: [6.55, 1.0, -2.6], f: 32 }]], { dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'Only 9 days', 'time', tagIn(t, 0.4), { rot: -0.05 }) });
for (let i = 0; i < 3; i++) sfx('thump', at('h_back', 'knock', i * 0.22), -18, { a: { f0: 180, f1: 120, d: 0.08, click_amt: 0.6 }, seed: 270 + i });
for (let i = 0; i < 7; i++) sfx('footstep', at('h_back', null, 0.3 + i * 0.3), -28, { a: { surface: 'tile' }, seed: 280 + i });
