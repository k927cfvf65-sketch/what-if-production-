// COLD OPEN (Friday morning, the note), THE ZERO (a short history on the classroom board) and HOME (pancakes, Nana's steps, the phone).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk, only } from '../common.js';
import { BR, KI, CL, FI, SH } from './world.js';
import * as PR from '../props.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, thinkZero, zero, zNum, dayRing, zsfx, zoffsfx, sparkles, DOODLE, doodle, sayBubble } from './zfx.js';
const { mat, box, cyl } = W3;

// ---------------------------------------------------------------- shared: a shot that cuts between two sets part-way
export function multi(first) {
  const M = { scene: first.scene, grade: first.grade, reset() {}, use(st) { if (st.reset) st.reset(); M.scene = st.scene; M.grade = st.grade; M.gamt = st.gamt; return st; } };
  return M;
}
// ---------------------------------------------------------------- the kitchen for this episode
// the teapot moves to the back of the table so the note, the pancakes and the phone have room in front of YOU
KI.table.children.forEach(ch => { if (ch.isGroup && Math.abs(ch.position.x - 0.42) < 0.01 && Math.abs(ch.position.z - 0.18) < 0.01) ch.position.set(-0.32, 0.78, -0.38); });
// the old dated wall calendar from another episode comes down
KI.scene.children.forEach(ch => { if (Math.abs(ch.position.x - 1.55) < 0.01 && Math.abs(ch.position.y - 1.75) < 0.01 && Math.abs(ch.position.z + 2.19) < 0.01) ch.visible = false; });
export const KSEAT = [0.95, 0.11, 0.35], KSEAT_RY = -Math.PI / 2 - 0.3;
export const NANA = [0.15, 0.11, -0.66];
export const MUMC = [-0.62, 0, -1.42];                     // Mum at the counter, facing it
export const NOTE_T = [0.56, 0.786, 0.3], PAN_T = [0.22, 0.785, 0.28], PHONE_T = [0.36, 0.79, 0.6];
export const NOTE = PR.banknote(); KI.scene.add(NOTE);
export const PANCAKES = PR.pancakeStack(30); KI.scene.add(PANCAKES);
export const STEPS = PR.readout({ w: 0.07, text: '1000', small: 'STEPS', body: '#5E8A6C' }); KI.scene.add(STEPS);
export const KPHONE = PR.screenPhone(); KI.scene.add(KPHONE);
export const TIMER = PR.readout({ w: 0.09, bg: '#1d2430', ink: '#ff9a62', body: '#e9e2d0', text: '10:00', small: 'MINUTES', depth: 0.05 }); KI.scene.add(TIMER);
// frying pan for Mum
export const FPAN = new THREE.Group(); KI.scene.add(FPAN);
FPAN.add(W3.at(cyl(0.12, 0.1, 0.03, mat('#2a2d33', 0.35, { metalness: 0.6 }), 32), 0, 0, 0));
FPAN.add(W3.at(cyl(0.09, 0.09, 0.006, mat('#e0b070', 0.7), 24), 0, 0.016, 0));
FPAN.add(W3.at(box(0.2, 0.018, 0.035, mat('#1a1a1e', 0.5), 0.006), 0.2, 0.006, 0));
const kiReset = KI.reset;
KI.reset = () => { kiReset(); for (const o of [NOTE, PANCAKES, STEPS, KPHONE, TIMER, FPAN]) o.visible = false; };

export const youSeat = (S, o = {}) => { KI.you.root.visible = true; KI.you.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: 'table', face: 'neutral', ...o }); };
export const nanaSit = (S, o = {}) => { KI.nana.root.visible = true; KI.nana.set({ pos: NANA, seated: true, T: S.T, pose: 'table', face: 'happy', ...o }); };
export const mumAt = (S, pos, o = {}) => { KI.mum.root.visible = true; KI.mum.set({ pos, ry: 0, T: S.T, pose: 'down', face: 'neutral', ...o }); };
// world point between a person's hands (or at one hand)
export function handsAt(P, side = -1, off = [0, 0, 0]) {
  P.root.updateMatrixWorld(true);
  if (side >= 0) return worldOf(P.arms[side].hand, off);
  const a = worldOf(P.arms[0].hand, off), b = worldOf(P.arms[1].hand, off);
  return a.add(b).multiplyScalar(0.5);
}
// the note: lying on the table (k = 0) or held up in both hands facing the way the holder faces (k = 1)
export function noteAt(P, ry, k, tableP = NOTE_T, scene = KI.scene) {
  const h = handsAt(P, -1, [0, 0.02, 0.03]), e = E.io2(clamp(k));
  place(scene, NOTE, [lerp(tableP[0], h.x, e), lerp(tableP[1], h.y + 0.02, e), lerp(tableP[2], h.z, e)], [lerp(-Math.PI / 2, -0.15, e), ry, 0, 'YXZ']);
}
// screen point at the note's right-hand end (where new zeros appear)
export const noteEnd = () => { NOTE.updateMatrixWorld(true); return toScreen(worldOf(NOTE, [NOTE.len / 2 - 0.022, 0, 0])); };
export const noteMid = () => { NOTE.updateMatrixWorld(true); return toScreen(worldOf(NOTE, [0, 0, 0])); };

// ---------------------------------------------------------------- the bedroom
export const BED = { x: -0.95, z: -1.35 };
export const kidBed = (up, T, o = {}) => { BR.you.root.visible = true; BR.you.set({ pos: [BED.x, 0.19 + 0.13 * (1 - up), BED.z], inBed: true, recline: lerp(1.38, 0, up), T, ...o }); };
const clockShow = (k) => { BR.clock.visible = false; for (const [s, c] of Object.entries(BR.clocks)) c.visible = s === k; };

// ======================================================================= COLD OPEN
shot('o_wake', BR, (S, t) => {
  clockShow('7:00');
  const up = E.outBack(clamp((t - 0.9) / 0.6));
  kidBed(clamp(up, 0, 1.04), S.T, { face: t < 0.9 ? 'sleepy' : 'happy', lids: t < 0.9 ? 0.5 : undefined, look: { x: 0.2, y: 0 }, headYaw: t < 0.9 ? 0.4 : 0.1 });
  BR.duvet.position.z = lerp(0.12, 0.3, clamp(up));
  return C(S, { p: [0.45, 1.3, 0.75], p2: [0.25, 1.25, 0.45], l: [-0.5, 0.8, -1.5], f: 34, dof: [0.004, 0.006] });
}, { vig: 0.45, over: (ctx, S, t) => {
  tag(ctx, 330, 230, 'Friday', 'time', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 1440, 300, 'Pocket money day', 'money', tagIn(t, S.c('pocket', 1.5) + 0.1), { rot: 0.05 });
} });
sfx('beep', at('o_wake', null, 0.2), -30, { a: { f: 1100, d: 0.06 } }); sfx('beep', at('o_wake', null, 0.45), -31, { a: { f: 1100, d: 0.06 } });
sfx('rustle', at('o_wake', null, 0.95), -26, { a: { d: 0.5 } });

shot('o_note', KI, (S, t) => {
  const pk = S.c('pick', 3.0), z = S.c('zero', 4.4);
  NOTE.setZeros(t > z ? 1 : 0);
  youSeat(S, { pose: t < pk - 0.2 ? 'table' : 'hold', pose2: 'table', mix: t < pk - 0.2 ? 0 : 1 - E.io2(clamp((t - pk + 0.2) / 0.45)), face: t < z ? 'surprised' : 'shocked',
    headPitch: t < pk ? 0.4 : 0.12, look: { x: 0, y: t < pk ? 0.5 : 0.15 }, headYaw: 0.1, sq: KF(t, [[z, 1], [z + 0.08, 0.93], [z + 0.3, 1.04], [z + 0.5, 1]]) });
  noteAt(KI.you, KSEAT_RY, clamp((t - pk) / 0.5));
  nanaSit(S, { face: 'neutral', headPitch: 0.3, look: { x: 0, y: 0.5 } });
  return C(S, { p: [-0.55, 1.32, 0.0], p2: [-0.4, 1.28, 0.05], l: [0.8, 0.95, 0.32], f: 34, f2: 31, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const pk = S.c('pick', 3.0), z = S.c('zero', 4.4);
  if (t < pk) { const m = noteMid(); ring(ctx, m.x, m.y, 120, 70, (t - 0.5) / 0.5); }
  tag(ctx, 330, 250, '£5 note', 'money', tagIn(t, 0.6), { rot: -0.05 });
  const e = noteEnd(); zero(ctx, e.x, e.y - 4, 120, (t - z) / 0.5, { out: (t - z - 0.9) / 0.4, T: S.T, seed: 3 });
} });
sfx('paper', at('o_note', 'pick', 0.05), -24, { seed: 3 }); zsfx(at('o_note', 'zero', 0.0), -22, 4);

shot('o_fifty', KI, (S, t) => {
  NOTE.setZeros(1);
  youSeat(S, { pose: 'hold', face: 'shocked', headPitch: 0.15, look: { x: 0, y: 0.2 }, sq: 1 + Math.sin(t * 3) * 0.006 });
  noteAt(KI.you, KSEAT_RY, 1);
  const h = handsAt(KI.you, -1);
  return C(S, { p: [h.x - 0.46, h.y + 0.06, h.z - 0.02], p2: [h.x - 0.38, h.y + 0.05, h.z - 0.03], l: [h.x, h.y + 0.02, h.z], f: 32, dof: [0.012, 0.012] });
}, { trans: DISS(0.2), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  zNum(ctx, 960, 190, '5', 1, (t - 0.15) / 0.45, { prefix: '£', size: 120, under: 'FIFTY POUNDS', rot: -0.03 });
} });
sfx('thump', at('o_fifty', null, 0.18), -24, { a: { f0: 140, f1: 70, d: 0.14 } });

shot('o_again', KI, (S, t) => {
  const pk = S.c('pick', 1.5), st = S.c('still', 3.4);
  NOTE.setZeros(1);
  const k = t < pk ? 1 - clamp((t - 0.2) / 0.5) : clamp((t - pk) / 0.45);
  youSeat(S, { pose: 'hold', pose2: 'table', mix: 1 - E.io2(k), face: t < st ? 'determined' : 'laugh', headPitch: 0.3 * (1 - k) + 0.1, look: { x: 0, y: 0.4 * (1 - k) },
    sq: KF(t, [[st, 1], [st + 0.1, 0.92], [st + 0.3, 1.05], [st + 0.5, 1]]), bob: t > st ? Math.abs(Math.sin(t * 7)) * 0.02 : 0 });
  noteAt(KI.you, KSEAT_RY, k);
  return C(S, { p: [-0.35, 1.12, 0.85], p2: [-0.42, 1.14, 0.75], l: [0.85, 0.98, 0.3], f: 33, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const st = S.c('still', 3.4);
  if (t > st) { zNum(ctx, 1480, 300, '5', 1, (t - st) / 0.4, { prefix: '£', size: 100, rot: 0.04 }); stamp(ctx, 1480, 470, 'STILL', (t - st - 0.3) / 0.45, PAL.red, -0.12, 0.8); }
} });
sfx('paper', at('o_again', null, 0.35), -27, { seed: 5 }); sfx('paper', at('o_again', 'pick', 0.05), -26, { seed: 6 });
sfx('thump', at('o_again', 'still', 0.35), -24, { a: { f0: 130, f1: 60, d: 0.14 } });

// the rules, on three sketch cards
const RULES = [
  [(c, w, h, k) => { if (k > 0) { c.save(); c.globalAlpha = clamp(k * 2); DOODLE.eye(c, 190); c.restore(); } }, 'Look at a number'],
  [(c, w, h, k) => { if (k > 0) zero(c, 0, -10, 150, k * 1.2, { spark: false, glow: 0.8 }); }, 'Think "zero"'],
  [(c, w, h, k) => { if (k > 0) zNum(c, 0, -14, '5', 1, k * 1.5, { size: 82, paper: false, pNew: clamp(k * 2 - 0.6) }); }, 'One more zero'],
];
shot('o_rules', KI, (S, t) => {
  NOTE.setZeros(1);
  youSeat(S, { pose: 'hold', face: 'happy', headPitch: 0.12, headYaw: Math.sin(t * 0.7) * 0.1 });
  noteAt(KI.you, KSEAT_RY, 1);
  nanaSit(S, { face: 'neutral', headPitch: 0.3, look: { x: 0, y: 0.5 } });
  return C(S, { p: [-0.6, 1.55, 1.75], p2: [-0.4, 1.5, 1.45], l: [0.6, 0.95, 0.25], f: 36, f2: 33, dof: [0.006, 0.02] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const cues = [S.c('look', 1.4), S.c('think', 3.3), S.c('end', 4.9)];
  tag(ctx, 330, 860, 'How it works', 'fact', tagIn(t, 0.2), { rot: -0.04 });
  RULES.forEach(([fn, lab], i) => F.sketch(ctx, 420 + i * 540, 330, 400, 330, (i - 1) * 0.04, (t - cues[i] + 0.1) / 0.9, fn, lab));
  for (let i = 0; i < 2; i++) if (t > cues[i + 1]) F.arrow(ctx, 640 + i * 540, 330, 740 + i * 540, 330, (t - cues[i + 1] + 0.2) / 0.3, '#fffdf7', 9);
} });
sfx('paper', at('o_rules', 'look', 0), -27, { seed: 8 }); sfx('paper', at('o_rules', 'think', 0), -27, { seed: 9 }); sfx('paper', at('o_rules', 'end', 0), -27, { seed: 10 });
zsfx(at('o_rules', 'think', 0.25), -28, 11);

shot('o_off', KI, (S, t) => {
  const mn = S.c('midnight', 2.6), off = 0.5, on = 1.6;
  NOTE.setZeros(t > off + 0.25 && t < on ? 0 : 1);
  youSeat(S, { pose: 'hold', face: t < mn ? 'smug' : 'worried', headPitch: 0.15, look: { x: 0, y: 0.2 } });
  noteAt(KI.you, KSEAT_RY, 1);
  return C(S, { p: [-0.45, 1.35, -0.15], p2: [-0.38, 1.33, -0.08], l: [0.85, 1.0, 0.35], f: 33, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const mn = S.c('midnight', 2.6), off = 0.5, on = 1.6;
  const back = t > on, n = t < off + 0.35 || back ? 1 : 0;
  zNum(ctx, 1460, 260, '5', n, (t - 0.1) / 0.4, { prefix: '£', size: 96, width: 1, rot: 0.03, off: !back ? (t - off) / 0.35 : 0, pNew: back ? (t - on) / 0.45 : 1 });
  if (t > mn) {
    F.sketch(ctx, 430, 360, 330, 300, -0.05, (t - mn) / 0.8, (c, w, h, k) => { c.save(); c.globalAlpha = clamp(k * 2); DOODLE.clock(c, 220, 0, 0); c.restore(); }, 'Midnight');
    const e = noteEnd(); zero(ctx, e.x, e.y - 4, 110, 1, { out: (t - mn - 0.9) / 0.5, T: S.T, seed: 21, spark: false });
    tag(ctx, 1460, 470, 'Every zero: gone', 'problem', tagIn(t, mn + 1.2), { rot: -0.04 });
  }
} });
zoffsfx(at('o_off', null, 0.5), -27, 12); zsfx(at('o_off', null, 1.6), -27, 13); zoffsfx(at('o_off', 'midnight', 0.95), -26, 14);

shot('o_24', BR, (S, t) => {
  clockShow('0:00'); BR.mood('night');
  kidBed(0, S.T, { face: 'asleep', lids: 1, look: { x: 0, y: 0 }, headYaw: 0.3 });
  return C(S, { p: [-0.25, 2.25, 0.2], p2: [-0.45, 2.15, -0.05], l: [-0.95, 0.6, -1.3], f: 40 });
}, { trans: DISS(0.4), vig: 0.55, over: (ctx, S, t) => {
  const mn = 0.35, sl = Math.max(1.2, Math.min(S.dur - 1.3, 1.45));          // the line is just "You've got twenty four hours.": the ring tells the rest
  const hand = t < mn ? 0 : t < sl ? 24 * E.io2(clamp((t - mn) / 1.0)) : 7;
  dayRing(ctx, 1360, 520, 230, (t - 0.1) / 1.0, 7, { grey: (t - sl) / 0.5, hand: t < sl ? hand % 24 : 7 * E.out2(clamp((t - sl) / 0.6)) });
  if (t > sl) tag(ctx, 470, 300, 'Slept: 7 hours', 'time', tagIn(t, sl + 0.2), { rot: -0.05 });
} });
sfx('whoosh', at('o_24', 'midnight', 0), -28, { a: { d: 1.2, lo: 200, hi: 2500 } });

// a quick look ahead: the giant on the field, then the price of sweets
const TEASE = multi(FI);
shot('o_tease', TEASE, (S, t) => {
  const sw = S.c('sweets', 3.6);
  if (t < sw) {
    TEASE.use(FI); FI.shadowArea(32, [0, 0, -6]);
    const P = FI.you; P.root.visible = true; P.root.scale.setScalar(P.baseScale * 10);
    P.set({ pos: [0, 0, -3], ry: 0.15, T: S.T, pose: 'relax', face: 'shocked', headPitch: 0.35, look: { x: 0, y: 0.4 } });
    return { ...C(S, { p: [7.5, 1.2, 15], p2: [8.3, 1.4, 16.5], l: [0, 6.8, -4], f: 40, f2: 42, t1: sw }), grade: 'tension', gamt: 0.3 };
  }
  TEASE.use(SH);
  SH.keeper.root.visible = true; SH.keeper.set({ pos: [2.35, 0, -0.5], ry: -Math.PI / 2 + 0.2, T: S.T, pose: 'cross', face: 'smug' });
  SH.setPrice('£10'); SH.tillScreen.setText('£10.00');
  return C(S, { p: [0.3, 1.5, -1.0], p2: [0.45, 1.5, -0.95], l: [2.5, 1.5, -0.4], f: 40, dof: [0.006, 0.008], t0: sw });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sw = S.c('sweets', 3.6);
  if (t < sw) { tag(ctx, 360, 260, 'By lunchtime', 'time', tagIn(t, 0.2), { rot: -0.05 }); zNum(ctx, 1450, 300, '15', 0, (t - 1.2) / 0.4, { suffix: ' m', size: 96, under: 'TALL', rot: 0.04 }); }
  else { F.flash(ctx, 1 - (t - sw) / 0.15); tag(ctx, 360, 260, 'Teatime', 'time', tagIn(t, sw + 0.15), { rot: -0.05 }); zNum(ctx, 1450, 760, '1', 1, (t - sw - 0.4) / 0.4, { prefix: '£', size: 96, under: 'A BAG OF SWEETS', rot: -0.03 }); }
} });
sfx('thump', at('o_tease', null, 0.9), -22, { a: { f0: 70, f1: 40, d: 0.5 } }); sfx('whoosh', at('o_tease', 'sweets', -0.15), -25, { a: { d: 0.3, lo: 600, hi: 6000 } });
sfx('beep', at('o_tease', 'sweets', 0.6), -30, { a: { f: 1800, d: 0.08 } });

shot('o_q', KI, (S, t) => {
  NOTE.setZeros(1);
  youSeat(S, { pose: 'hold', face: t < 1.2 ? 'confused' : 'smug', headYaw: -0.35, headPitch: -0.02, look: { x: -0.3, y: 0 } });
  noteAt(KI.you, KSEAT_RY, 1);
  return C(S, { p: [-0.75, 1.3, 0.2], p2: [-0.6, 1.27, 0.24], l: [0.9, 1.02, 0.36], f: 34, f2: 31, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  thinkZero(ctx, KI.you, (t - 0.3) / 0.5, { dx: 230, dy: -60 });
  tag(ctx, 380, 300, 'Your first zero?', 'problem', tagIn(t, 1.0), { rot: -0.04 });
} });
zsfx(at('o_q', null, 0.35), -30, 15);

// ======================================================================= THE ZERO (the classroom board, after hours)
const BOARD = [0.3, 1.55, -3.25];
shot('r_new', CL, (S, t) => {
  const bf = S.c('before', 4.6);
  CL.chalk(t < bf ? 'h1' : 'h2', t < bf ? [['|||| |||| |||| |||| ||||', 110, 200], ['|||| |||| ||||', 110, 330]] : [['|||| |||| |||| |||| ||||', 110, 160], ['+ 0  =  ?', 150, 330]]);
  return C(S, { p: [0.9, 1.45, 1.8], p2: [0.6, 1.5, 0.2], l: [0.3, 1.5, -3.25], f: 38, f2: 36 });
}, { trans: FADE(0.5), grade: 'memory', gamt: 0.45, over: (ctx, S, t) => {
  const cn = S.c('counted', 1.6), bf = S.c('before', 4.6);
  tag(ctx, 360, 250, 'Zero', 'fact', tagIn(t, 0.2), { rot: -0.05 });
  tag(ctx, 1330, 260, 'Counting: 1000s of years', 'time', tagIn(t, cn + 0.3), { rot: 0.04 });
  if (t > bf) tag(ctx, 1330, 400, 'Sums with zero: later', 'problem', tagIn(t, bf + 0.4), { rot: -0.04 });
} });
for (let i = 0; i < 6; i++) sfx('scribble', at('r_new', 'counted', 0.2 + i * 0.25), -32, { seed: 300 + i, a: { d: 0.1 } });
sfx('scribble', at('r_new', 'before', 0.1), -28, { seed: 307, a: { d: 0.4 } });

shot('r_628', CL, (S, t) => {
  const bk = S.c('book', 3.1);
  CL.chalk(t < bk ? 'h3' : 'h4', t < bk ? [['628', 200, 270]] : [['628', 150, 190], ['India  ·  Brahmagupta', 80, 330]]);
  return C(S, { p: [0.35, 1.52, -0.6], p2: [0.3, 1.53, -1.0], l: [0.3, 1.52, -3.25], f: 40 });
}, { trans: WHIP(1), grade: 'memory', gamt: 0.45, over: (ctx, S, t) => {
  const bk = S.c('book', 3.1);
  F.sketch(ctx, 1470, 760, 400, 300, 0.05, (t - bk) / 0.9, (c, w, h, k) => {
    c.globalAlpha = clamp(k * 2); c.fillStyle = '#e9d8b0'; c.beginPath(); c.moveTo(-160, -90); c.quadraticCurveTo(-80, -110, 0, -90); c.lineTo(0, 100); c.quadraticCurveTo(-80, 80, -160, 100); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(160, -90); c.quadraticCurveTo(80, -110, 0, -90); c.lineTo(0, 100); c.quadraticCurveTo(80, 80, 160, 100); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-140, -60 + i * 26); c.lineTo(-20, -60 + i * 26); c.stroke(); }
    zero(c, 80, 0, 110, clamp(k * 1.5 - 0.3), { spark: false, glow: 0.6 }); c.globalAlpha = 1;
  }, 'A book of maths, 628');
} });
window.FACTS.push({ s: at('r_628', null, 0.5), e: at('r_628', 'book', 0.8), big: '628 CE', line: 'In India, the mathematician Brahmagupta writes down rules for sums with zero.', src: 'Brahmasphutasiddhanta, 628 CE', x: 470, y: 790, w: 620, h: 320 });
sfx('scribble', at('r_628', null, 0.2), -28, { seed: 310, a: { d: 0.5 } }); sfx('scribble', at('r_628', 'book', 0.1), -29, { seed: 311, a: { d: 0.6 } });

shot('r_rules', CL, (S, t) => {
  const tm = S.c('times', 2.9);
  CL.chalk(t < tm ? 'h5' : 'h6', t < tm ? [['5  +  0  =  5', 150, 230]] : [['5  +  0  =  5', 120, 170], ['5  x  0  =  0', 120, 340]]);
  return C(S, { p: [0.0, 1.5, -1.05], p2: [0.15, 1.52, -1.25], l: [0.3, 1.55, -3.25], f: 38 });
}, { trans: DISS(0.3), grade: 'memory', gamt: 0.45, over: (ctx, S, t) => {
  const tm = S.c('times', 2.9);
  tag(ctx, 1480, 860, 'Same', 'fact', tagIn(t, 1.2), { rot: 0.04 });
  if (t > tm) tag(ctx, 420, 860, 'Zero', 'problem', tagIn(t, tm + 0.8), { rot: -0.04 });
} });
sfx('scribble', at('r_rules', null, 0.2), -28, { seed: 312, a: { d: 0.6 } }); sfx('scribble', at('r_rules', 'times', 0.1), -28, { seed: 313, a: { d: 0.6 } });

shot('r_ten', CL, (S, t) => {
  const tn = S.c('ten', 4.0), fg = S.c('fingers', 8.6);
  CL.chalk('h7', [['We count in tens', 110, 200]]);
  if (t < fg) return C(S, { p: [0.3, 1.5, -0.4], p2: [0.3, 1.5, -0.7], l: [0.3, 1.45, -3.25], f: 40, t1: fg });
  CL.you.root.visible = true;
  const up = E.outBack(clamp((t - fg - 0.1) / 0.4));
  CL.you.set({ pos: [0.3, 0, -2.4], ry: 0, T: S.T, pose: 'cheer', pose2: 'down', mix: 1 - up, face: 'happy', headPitch: -0.05 });
  return C(S, { p: [0.3, 1.3, -0.3], p2: [0.3, 1.3, -0.5], l: [0.3, 1.25, -2.4], f: 36, t0: fg });
}, { trans: WHIP(-1), grade: 'memory', gamt: 0.45, over: (ctx, S, t) => {
  const tn = S.c('ten', 4.0), fg = S.c('fingers', 8.6);
  if (t < fg) {
    [['5', 0], ['5', 1], ['5', 2]].forEach(([b, n], i) => zNum(ctx, 520 + i * 440, 680, b, n, (t - 0.4 - i * 0.6) / 0.4, { size: 110, width: 2, pNew: (t - 0.4 - i * 0.6) / 0.5, rot: (i - 1) * 0.03 }));
    for (let i = 0; i < 2; i++) { const p = (t - tn - i * 0.5) / 0.35; F.arrow(ctx, 650 + i * 440, 800, 830 + i * 440, 800, p, '#fffdf7', 8);
      if (p > 0) { ctx.save(); ctx.globalAlpha = clamp(p); ctx.font = '900 44px Montserrat'; ctx.fillStyle = '#fffdf7'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8; ctx.fillText('x10', 740 + i * 440, 870); ctx.restore(); } }
  } else {
    F.flash(ctx, 1 - (t - fg) / 0.15);
    const a = toScreen(worldOf(CL.you.arms[0].hand)), b = toScreen(worldOf(CL.you.arms[1].hand));
    for (let i = 0; i < 10; i++) { const side = i < 5 ? a : b, j = i % 5, p = (t - fg - 0.5 - i * 0.12) / 0.3;
      if (p > 0) { ctx.save(); ctx.globalAlpha = clamp(p); ctx.font = '900 40px Montserrat'; ctx.fillStyle = GOLD; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 6; ctx.textAlign = 'center';
        const x = side.x + (j - 2) * 46 * (i < 5 ? -1 : 1), y = side.y - 80 - Math.abs(j - 2) * -12; ctx.strokeText(String(i + 1), x, y); ctx.fillText(String(i + 1), x, y); ctx.restore(); } }
    tag(ctx, 1460, 760, 'Probably why', 'fact', tagIn(t, fg + 1.9), { rot: 0.04 });
  }
} });
for (let i = 0; i < 3; i++) zsfx(at('r_ten', null, 0.4 + i * 0.6), -31, 320 + i);
for (let i = 0; i < 10; i++) sfx('pop', at('r_ten', 'fingers', 0.5 + i * 0.12), -32, { seed: 330 + i, pan: i < 5 ? -0.3 : 0.3, a: { f0: 500 + i * 40, f1: 900 + i * 60, d: 0.05 } });

shot('r_yours', KI, (S, t) => {
  const th = S.c('that', 4.6);
  NOTE.setZeros(1);
  youSeat(S, { pose: 'hold', face: t < th ? 'neutral' : 'smug', headPitch: 0.12, headYaw: -0.2, lids: t > th ? 0.3 : undefined });
  noteAt(KI.you, KSEAT_RY, 1);
  return C(S, { p: [-0.5, 1.3, 0.35], p2: [-0.4, 1.28, 0.33], l: [0.85, 1.0, 0.33], f: 34, dof: [0.006, 0.008] });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  const th = S.c('that', 4.6);
  F.sketch(ctx, 470, 380, 470, 380, -0.04, (t - 0.3) / 0.9, (c, w, h, k) => {
    c.globalAlpha = clamp(k * 2); c.font = '700 54px Caveat'; c.textAlign = 'left'; c.fillStyle = '#2a1d14';
    c.fillText('The rules', -180, -110); c.font = '700 44px Caveat'; c.fillText('n + 0 = n', -170, -40); c.fillText('n x 0 = 0', -170, 20);
    if (k > 0.6) { c.fillStyle = '#C9473A'; c.fillText('£5 -> £50 ?', -170, 90); } c.globalAlpha = 1;
  }, 'Not in the book');
  if (t > th) { zNum(ctx, 1460, 300, '5', 1, (t - th) / 0.4, { prefix: '£', size: 96, rot: 0.04 }); stamp(ctx, 1460, 470, 'YOUR RULE', (t - th - 0.3) / 0.45, PAL.red, -0.1, 0.8); }
} });
sfx('paper', at('r_yours', null, 0.3), -27, { seed: 340 }); sfx('thump', at('r_yours', 'that', 0.35), -24, { a: { f0: 130, f1: 60, d: 0.14 } });

// ======================================================================= HOME
// Mum at the counter with the frying pan; the plate on the table
const mumCook = (S, o = {}) => {
  mumAt(S, MUMC, { ry: Math.PI - 0.25, pose: 'phone', pose2: 'down', mix: 0, ...o });
  const h = handsAt(KI.mum, 1, [0, -0.02, 0.06]);
  place(KI.scene, FPAN, [h.x - 0.15, Math.max(0.925, h.y - 0.05), h.z - 0.12], [0, 0.6 + Math.sin(S.T * 3) * 0.05, 0]);
};
shot('h_mum', KI, (S, t) => {
  const th = S.c('three', 1.6);
  mumCook(S, { face: 'happy', headPitch: 0.3, look: { x: 0, y: 0.4 } });
  place(KI.scene, PANCAKES, PAN_T, [0, 0, 0]); PANCAKES.setCount(3);
  if (t < th) return C(S, { p: [0.55, 1.45, 0.55], p2: [0.4, 1.43, 0.35], l: [-0.65, 1.05, -1.6], f: 34, t1: th, dof: [0.006, 0.008] });
  return C(S, { p: [0.55, 1.05, 0.95], p2: [0.5, 1.02, 0.82], l: [0.22, 0.83, 0.28], f: 34, t0: th, dof: [0.012, 0.014] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const th = S.c('three', 1.6), ev = S.c('every', 2.6);
  tag(ctx, 360, 260, 'Pancakes', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  if (t > th) { zNum(ctx, 1470, 300, '3', 0, (t - th) / 0.4, { size: 110, rot: 0.04 }); tag(ctx, 1470, 460, 'Every Friday', 'time', tagIn(t, ev + 0.1), { rot: -0.04 }); }
} });
sfx('rustle', at('h_mum', null, 0.2), -30, { a: { d: 1.4 } }); sfx('flap', at('h_mum', null, 0.9), -28, { seed: 11 });

shot('h_thirty', KI, (S, t) => {
  const nw = S.c('now', 2.6);
  youSeat(S, { pose: 'table', face: t < nw ? 'determined' : 'surprised', headPitch: 0.35, look: { x: 0, y: 0.4 }, lids: t < nw && t > 0.8 ? 0.35 : undefined,
    sq: t > 0.9 && t < nw ? 0.97 + Math.sin(t * 30) * 0.01 : 1 });
  place(KI.scene, PANCAKES, PAN_T, [0, 0, 0]); PANCAKES.setCount(t < nw ? 3 : Math.round(lerp(3, 30, E.out2(clamp((t - nw) / 0.7)))));
  return C(S, { p: [-0.45, 1.05, 1.0], p2: [-0.5, 1.15, 1.05], l: [0.35, 0.95, 0.3], f: 36, dof: [0.006, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const nw = S.c('now', 2.6);
  thinkZero(ctx, KI.you, (t - 0.9) / 0.4, { dx: 200, dy: -60, scale: t > nw ? 1 - clamp((t - nw) / 0.25) * 0.98 : 1 });
  if (t > nw) zNum(ctx, 420, 300, '3', 1, (t - nw) / 0.4, { size: 110, rot: -0.04, pNew: (t - nw) / 0.5 });
} });
zsfx(at('h_thirty', 'now', 0), -22, 350);
for (let i = 0; i < 9; i++) sfx('flap', at('h_thirty', 'now', 0.05 + i * 0.07), -32, { seed: 360 + i });

shot('h_stare', KI, (S, t) => {
  const sm = S.c('say_mum', 1.9), tk = talking(S, 'mum');
  const MP = [-0.4, 0, 0.62];
  const w = walk(t, 0, 0.9, [-0.62, 0, -0.9], MP, 10);
  KI.mum.root.visible = true;
  KI.mum.set({ pos: w.pos, ry: w.moving ? w.ry : angTo(MP, PAN_T), T: S.T, walk: w.walk, pose: t > sm - 0.2 ? 'hips' : 'down', face: t < 1.0 ? 'neutral' : 'confused', talk: tk,
    headPitch: t < sm ? 0.4 : 0.05, look: { x: 0, y: t < sm ? 0.5 : 0 }, headYaw: t > sm ? 0.45 : 0 });
  youSeat(S, { face: t < sm ? 'neutral' : 'smug', headYaw: 0.2, headPitch: 0.05, look: { x: -0.3, y: 0 } });
  place(KI.scene, PANCAKES, PAN_T, [0, 0, 0]); PANCAKES.setCount(30);
  // reverse angle from behind the pancake stack, so Mum faces us when her line comes up
  return C(S, { p: [1.15, 1.4, -0.75], p2: [1.08, 1.37, -0.68], l: [-0.45, 1.1, 0.35], f: 34, dof: [0.004, 0.006] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  if (t > 1.0 && t < S.c('say_mum', 1.9) - 0.1) think(ctx, KI.mum, '?', (t - 1.0) / 0.4, { dx: -170, dy: -80, r: 70, size: 80 });
  sayBubble(ctx, S, t, KI.mum, { dx: 300, dy: -150, size: 52 });    // Mum's line, shown as a speech bubble
} });
for (let i = 0; i < 3; i++) sfx('footstep', at('h_stare', null, 0.1 + i * 0.3), -30, { seed: 370 + i });
sfx('pop', at('h_stare', 'say_mum', -0.1), -27, { seed: 3701, a: { f0: 520, f1: 380, d: 0.06 } });

shot('h_eat', KI, (S, t) => {
  const fr = S.c('freezer', 1.7);
  const n = t < fr ? Math.round(lerp(30, 26, clamp((t - 0.1) / 1.4))) : 26;
  youSeat(S, { pose: 'table', face: 'happy', talk: t < fr + 0.2, headPitch: 0.15, look: { x: 0, y: 0.3 }, bob: Math.abs(Math.sin(t * 9)) * 0.01 });
  place(KI.scene, PANCAKES, PAN_T, [0, 0, 0]); PANCAKES.setCount(n);
  mumAt(S, [-0.4, 0, 0.62], { ry: angTo([-0.4, 0, 0.62], PAN_T), pose: 'hips', face: 'confused', headPitch: 0.2 });
  return C(S, { p: [-0.4, 1.3, 1.45], p2: [-0.3, 1.28, 1.3], l: [0.6, 0.95, 0.3], f: 34, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const fr = S.c('freezer', 1.7);
  tag(ctx, 360, 260, 'Eaten: 4', 'fact', tagIn(t, 0.6), { rot: -0.05 });
  if (t > fr) tag(ctx, 1470, 300, 'Freezer: 26', 'money', tagIn(t, fr + 0.1), { rot: 0.04 });
} });
for (let i = 0; i < 4; i++) sfx('pop', at('h_eat', null, 0.3 + i * 0.32), -34, { seed: 380 + i, a: { f0: 300, f1: 200, d: 0.05 } });

// Nana's morning walk: laps round the table, step counter in her hand
const LAP = (S, t, sp = 0.55) => { const a = -1.2 + t * sp, r = 1.05; return { pos: [0.15 + Math.cos(a) * r * 1.1, 0, Math.sin(a) * r * 0.85], ry: Math.atan2(-Math.sin(a) * 1.1, Math.cos(a) * 0.85) }; };
const stepsIn = (P) => { const h = handsAt(P, 1, [0, 0.0, 0.04]); P.root.updateMatrixWorld(true); place(KI.scene, STEPS, [h.x, h.y + 0.02, h.z], [-0.6, P.root.rotation.y, 0, 'YXZ']); };
shot('h_nana', KI, (S, t) => {
  const L = LAP(S, t);
  KI.nana.root.visible = true; KI.nana.set({ pos: L.pos, ry: L.ry, T: S.T, walk: t * 8, pose: 'phone', face: 'determined', headPitch: 0.15, look: { x: 0, y: 0.3 }, lean: 0.05 });
  STEPS.setText('1000', 'STEPS'); stepsIn(KI.nana);
  return C(S, { p: [2.3, 1.75, 3.1], p2: [2.1, 1.7, 2.85], l: [0.15, 0.8, -0.1], f: 38 });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const rd = S.c('round', 2.2), st = S.c('steps', 3.6);
  tag(ctx, 360, 260, 'Nana June', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 380, 400, 'Round the kitchen', 'time', tagIn(t, rd + 0.1), { rot: 0.04 });
  if (t > st) zNum(ctx, 1460, 300, '1000', 0, (t - st) / 0.4, { size: 96, under: 'STEPS', rot: 0.04 });
} });
for (let i = 0; i < 10; i++) sfx('footstep', at('h_nana', null, 0.2 + i * 0.6), -33, { seed: 390 + i, a: { surface: 'tile' } });

shot('h_add', KI, (S, t) => {
  const z = 0.5, sn = S.c('say_nana', 1.6), tk = talking(S, 'nana');
  const kt = S.w('kettle', 0, sn + 1.9);
  const P0 = [1.1, 0, -0.55], ry0 = angTo(P0, [1.7, 0, 1.0]) - 0.45;   // mostly towards camera, so her face reads
  KI.nana.root.visible = true;
  KI.nana.set({ pos: P0, ry: ry0, T: S.T, pose: t < sn ? 'phone' : t < kt - 0.3 ? 'cheer' : 'point', pose2: 'phone', mix: t < sn ? 0 : 1 - E.outBack(clamp((t - sn) / 0.35)),
    face: t < z + 0.2 ? 'determined' : t < sn ? 'shocked' : t < kt - 0.3 ? 'laugh' : 'smug', talk: tk, headPitch: t < sn ? 0.3 : -0.05, look: { x: 0, y: t < sn ? 0.4 : 0 },
    headYaw: -0.3 * E.io2(clamp((t - kt + 0.3) / 0.35)), sq: KF(t, [[z + 0.15, 1], [z + 0.25, 0.92], [z + 0.45, 1.05], [z + 0.65, 1]]), bob: t > sn && t < kt ? Math.abs(Math.sin(t * 7)) * 0.025 : 0 });
  STEPS.setText(t < z ? '1000' : '10000', 'STEPS'); if (t < sn + 0.2) stepsIn(KI.nana); else STEPS.visible = false;
  return C(S, { p: [1.7, 1.5, 1.0], p2: [1.6, 1.47, 0.85], l: [1.0, 1.15, -0.6], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const z = 0.5;
  zNum(ctx, 420, 280, '1000', 1, (t - 0.1) / 0.35, { size: 92, under: 'STEPS', rot: -0.04, pNew: (t - z) / 0.5, width: 1 });
} });
zsfx(at('h_add', null, 0.5), -22, 400);

shot('h_phone', KI, (S, t) => {
  const nt = S.c('not', 1.9), hu = S.c('hundred', 3.2);
  const pct = t < nt ? 10 : Math.round(lerp(10, 100, E.out2(clamp((t - nt) / 0.7))));
  place(KI.scene, KPHONE, PHONE_T, [-Math.PI / 2, 0, -0.35]); KPHONE.setScreen('b' + pct, PR.PHONE.battery(pct));
  youSeat(S, { pose: 'table', face: t < nt ? 'worried' : 'happy', headPitch: 0.4, look: { x: 0, y: 0.5 } });
  return C(S, { p: [0.2, 1.2, 0.95], p2: [0.24, 1.14, 0.88], l: [0.37, 0.79, 0.58], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const nt = S.c('not', 1.9), hu = S.c('hundred', 3.2);
  zNum(ctx, 1500, 300, '10', 1, (t - 0.2) / 0.4, { suffix: '%', size: 100, rot: 0.04, pNew: (t - nt) / 0.5, width: 1, ...(t < nt ? { pNew: 0 } : {}) });
  tag(ctx, 400, 300, 'Battery', 'fact', tagIn(t, 0.4), { rot: -0.05 });
} });
zsfx(at('h_phone', 'not', 0), -23, 410); sfx('beep', at('h_phone', 'hundred', 0.1), -30, { a: { f: 1500, d: 0.08 } });

shot('h_best', KI, (S, t) => {
  const so = S.c('so', 2.4), up = E.outBack(clamp((t - 0.1) / 0.4)), pos = [lerp(KSEAT[0], 1.1, up), lerp(0.11, 0, up), lerp(KSEAT[2], 0.75, up)];
  KI.you.root.visible = true;
  KI.you.set({ pos, ry: KSEAT_RY + 1.4 * up, seated: up < 0.5, T: S.T, pose: 'cheer', pose2: 'table', mix: 1 - up, face: t < so ? 'laugh' : 'smug', headPitch: -0.15,
    bob: t < so ? Math.abs(Math.sin(t * 6)) * 0.04 : 0 });
  nanaSit(S, { face: 'happy', headYaw: 0.6, pose: 'table' });
  place(KI.scene, PANCAKES, PAN_T, [0, 0, 0]); PANCAKES.setCount(26);
  return C(S, { p: [0.75, 0.55, 2.15], p2: [0.85, 0.6, 1.9], l: [1.05, 1.05, 0.7], f: 36, f2: 33 });
}, { trans: DISS(0.25), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const so = S.c('so', 2.4);
  tag(ctx, 1460, 260, 'Best power ever', 'fact', tagIn(t, 0.5), { rot: 0.05 });
  if (t > so) stamp(ctx, 1460, 420, 'SO FAR', (t - so - 0.1) / 0.45, PAL.red, -0.1, 0.85);
} });
sfx('thump', at('h_best', 'so', 0.25), -23, { a: { f0: 130, f1: 60, d: 0.15 } });
