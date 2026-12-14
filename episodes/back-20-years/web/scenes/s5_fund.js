// THE CHICKEN FUND: Mum says no, Nana says yes, the $500 and what it would be worth.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking } from '../common.js';
import { KI, TB } from './world.js';
import { NANA, KSEAT, KSEAT_RY, nanaSit } from './s1_open.js';
import * as F from './fx2d.js';

const YOU = [0.78, 0, 0.95], MUM = [-0.38, 0, 0.82];
const bowlW = () => KI.bowl.getWorldPosition(V([0, 0, 0]));

function mumAndYou(S, t, o = {}) {
  KI.mum.root.visible = true;
  KI.mum.set({ pos: MUM, ry: angTo(MUM, YOU), T: S.T, pose: o.mumPose || 'cross', face: o.mumFace || 'smug', talk: !!o.mumTalk, look: { x: 0.2, y: 0 }, headRoll: o.mumRoll || 0 });
  KI.you.root.visible = true;
  KI.you.set({ pos: YOU, ry: angTo(YOU, MUM), T: S.T, pose: o.youPose || 'beg', face: o.youFace || 'happy', talk: !!o.youTalk, sq: o.sq || 1, look: { x: -0.2, y: 0.1 }, headPitch: -0.12 });
}
shot('n_bowl', KI, (S, t) => {
  const bc = S.c('bowl', 2.1);
  KI.bowl.visible = t > bc - 0.1; KI.bowl.scale.setScalar(KI.bowl.visible ? E.outBack(clamp((t - bc + 0.1) / 0.35)) : 1);
  nanaSit(S.T, { face: 'neutral', look: { x: 0.1, y: 0.7 }, headPitch: 0.35 }); KI.paper.draw(5);
  mumAndYou(S, t, { mumPose: t < bc ? 'cross' : 'present', mumFace: t < bc ? 'smug' : 'happy', youPose: t < bc ? 'beg' : 'shrug', youFace: t < bc ? 'happy' : 'confused', youTalk: t > 0.1 && t < 1.9 });
  return C(S, { p: [0.2, 1.5, 3.3], p2: [0.2, 1.46, 3.05], l: [0.2, 1.0, 0.4], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const b = toScreen(bowlW().add(V([0, 0.15, 0])));
  tag(ctx, b.x + 260, b.y - 220, 'Fruit bowl', 'problem', tagIn(t, S.c('bowl', 2.1) + 0.3), { rot: 0.05, to: { x: b.x + 20, y: b.y } });
  tag(ctx, 380, 240, 'Shares, please', 'money', tagIn(t, 0.5), { rot: -0.05 });
} });
sfx('pop', at('n_bowl', 'bowl', 0.0), -22, { a: { f0: 380, f1: 760, d: 0.08 } });

shot('n_mum', KI, (S, t) => {
  const tc = S.c('telly', 1.78);
  nanaSit(S.T, { face: 'neutral', look: { x: 0.1, y: 0.7 }, headPitch: 0.35 }); KI.paper.draw(5);
  mumAndYou(S, t, { mumPose: t < tc ? 'cross' : 'point', mumFace: t < tc ? 'smug' : 'talk', mumTalk: t > tc, mumRoll: t < tc ? Math.sin(t * 3) * 0.08 : 0, youPose: 'down', youFace: 'sad' });
  return C(S, { p: [0.85, 1.5, 2.0], p2: [0.78, 1.48, 1.85], l: [-0.38, 1.3, 0.82], f: 34, dof: [0.01, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  stamp(ctx, 1450, 280, 'NOT A WORD', (t - 0.5) / 0.45, PAL.red, -0.1, 0.8);
  tag(ctx, 1430, 520, 'Too much telly', 'problem', tagIn(t, S.c('telly', 1.78) + 0.3), { rot: 0.05 });
} });
sfx('thump', at('n_mum', null, 0.52), -23, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('n_nana', KI, (S, t) => {
  const pr = S.c('pretend', 1.82);
  nanaSit(S.T, { pose: t < 0.4 ? 'write' : 'table', face: t < pr ? 'happy' : 'smug', headPitch: t < pr ? Math.sin(t * 9) * 0.12 * clamp((t - 0.4) * 3) : 0.05, headYaw: t < pr ? 0.25 : -0.35, look: t < pr ? { x: 0.3, y: 0 } : { x: -0.5, y: 0.1 } }); KI.paper.draw(5);
  return C(S, { p: [0.32, 1.34, 0.75], p2: [0.28, 1.33, 0.62], l: [0.15, 1.22, -0.66], f: 34, dof: [0.01, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => tag(ctx, 1450, 250, 'Or pretends to', 'fact', tagIn(t, S.c('pretend', 1.82) + 0.2), { rot: 0.05 }) });

const BEG = [0.72, 0, -0.38];
shot('n_apple', KI, (S, t) => {
  nanaSit(S.T, { pose: 'table', face: 'tender', headYaw: 0.55, look: { x: 0.5, y: 0 } }); KI.paper.draw(5);
  KI.you.root.visible = true; KI.you.set({ pos: BEG, ry: angTo(BEG, NANA), T: S.T, pose: 'beg', face: 'worried', talk: true, sq: 1 + Math.sin(S.T * 10) * 0.015, headPitch: -0.1, lean: 0.12 });
  return C(S, { p: [-0.85, 1.42, 1.45], p2: [-0.75, 1.4, 1.3], l: [0.42, 1.0, -0.45], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'Please!', 'problem', tagIn(t, 0.4), { rot: -0.05 }) });

shot('n_ok', KI, (S, t) => {
  const al = S.c('alright', 3.09), fv = S.c('five', 4.25), bd = S.c('bday', 5.73), nt = talking(S, 'nana');
  KI.cake.visible = t > bd - 0.1; KI.cake.scale.setScalar(KI.cake.visible ? E.outBack(clamp((t - bd + 0.1) / 0.35)) : 1);
  KI.cake.flames.forEach((f, i) => f.scale.set(1, 1.8 + Math.sin(S.T * 17 + i * 2) * 0.3, 1));
  nanaSit(S.T, { pose: t < al ? 'table' : 'hips', face: nt ? 'talk' : t < al ? 'confused' : 'happy', talk: nt, headYaw: 0.55, look: { x: 0.5, y: 0 } }); KI.paper.draw(5);
  KI.you.root.visible = true; KI.you.set({ pos: BEG, ry: angTo(BEG, NANA), T: S.T, pose: t < al + 0.3 ? 'beg' : t < fv + 1.0 ? 'cheer' : 'hug', face: t < al ? 'worried' : 'laugh', sq: KF(t, [[al + 0.3, 1], [al + 0.45, 0.88], [al + 0.7, 1.1], [al + 0.95, 1]]), headPitch: -0.1 });
  return CK(S, [[0, { p: [0.45, 1.3, 0.55], l: [0.2, 1.15, -0.6], f: 32 }], [al, { p: [0.5, 1.3, 0.6], l: [0.25, 1.12, -0.6], f: 32 }], [al + 0.8, { p: [1.35, 1.45, 1.35], l: [0.38, 0.98, -0.45], f: 38 }]], { dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  F.bigNum(ctx, 1460, 330, '$500', (t - S.c('five', 4.25)) / 0.4, PAL.green, 110, 0.04);
  tag(ctx, 1450, 560, 'Birthday', 'time', tagIn(t, S.c('bday', 5.73) + 0.1), { rot: 0.05 });
} });
sfx('pop', at('n_ok', 'alright', 0.35), -24, { a: { f0: 500, f1: 1000, d: 0.07 } });
sfx('pop', at('n_ok', 'bday', 0.0), -24, { a: { f0: 420, f1: 840, d: 0.08 } });

// ---------------------------------------------------------------- the numbers, on the table
const Y = TB.Y;
function stacks(h) { TB.coins.forEach((c, i) => { c.visible = true; c.position.set(-0.4 + i * 0.2, Y, 0.1); c.setH(h[i] ?? 0); }); }
shot('n_price', TB, (S, t) => {
  stacks([0, 0, 0.0075 * E.outBack(clamp((t - 0.3) / 0.4)), 0, 0]);
  return C(S, { p: [0.05, Y + 0.3, 0.42], p2: [0.04, Y + 0.25, 0.36], l: [0.0, Y + 0.02, 0.1], f: 34, dof: [0.006, 0.008] });
}, { trans: WHIP(1), vig: 0.45, over: (ctx, S, t) => tag(ctx, 380, 240, 'One share, Jan 2007', 'money', tagIn(t, 0.3), { rot: -0.05 }) });
window.FACTS.push({ s: at('n_price', null, 0.8), e: START('n_now') - 0.3, big: 'ABOUT $3', line: 'One share in early 2007, counting the later 7-for-1 and 4-for-1 splits.', src: 'Split-adjusted price, Jan 2007', x: 1380, y: 560, w: 640, h: 340 });
sfx('click', at('n_price', null, 0.35), -24, { a: { f: 4200, d: 0.03, noise: 0.2 } }); sfx('paper', at('n_price', null, 0.8), -22);

shot('n_now', TB, (S, t) => {
  const k = E.io2(clamp((t - 0.2) / 2.2));
  stacks([0, 0, lerp(0.0075, 0.42, k), 0, 0]);
  return C(S, { p: [0.08, Y + 0.32, 0.62], p2: [0.1, Y + 0.38, 0.95], l: [0, Y + 0.08 + k * 0.18, 0.1], f: 36, dof: [0.006, 0.008] });
}, { trans: DISS(0.2), vig: 0.45 });
window.FACTS.push({ s: at('n_now', null, 0.9), e: START('n_worth') - 0.2, big: '$341', line: 'One share at the close on 10 December 2026.', src: 'Market data, 10 Dec 2026', x: 1380, y: 560, w: 600, h: 320 });
for (let i = 0; i < 10; i++) sfx('click', at('n_now', null, 0.25 + i * 0.2), -30, { a: { f: 3800 + i * 120, d: 0.02, noise: 0.2 }, seed: 200 + i });
sfx('paper', at('n_now', null, 0.9), -22);

shot('n_worth', TB, (S, t) => {
  const wc = S.c('worth', 1.65), k = E.out2(clamp((t - wc) / 1.6));
  stacks([0.06 * k, 0.16 * k, 0.42, 0.22 * k, 0.1 * k]);
  TB.notes.visible = true; TB.notes.children.forEach((n, i) => { n.visible = t > wc + i * 0.18; });
  return C(S, { p: [0.0, Y + 0.55, 1.15], p2: [0.0, Y + 0.62, 1.35], l: [0, Y + 0.12, 0.05], f: 38, dof: [0.004, 0.006] });
}, { trans: DISS(0.2), vig: 0.45, over: (ctx, S, t) => F.bigNum(ctx, 420, 300, '$500', clamp(t / 0.4) * (t < S.c('worth', 1.65) + 1.2 ? 1 : 0), PAL.ink, 90, -0.05) });
window.FACTS.push({ s: at('n_worth', 'worth', 0.7), e: START('n_tin') - 0.2, big: 'OVER $50,000', line: '$500 at about $3 a share, held until today. Before dividends.', src: 'Our estimate, Dec 2026', stamp: 'ESTIMATE', stampCol: '#4F86C6', x: 1380, y: 560, w: 640, h: 340 });
for (let i = 0; i < 6; i++) sfx('paper', at('n_worth', 'worth', i * 0.18), -28, { seed: 210 + i, a: { d: 0.12 } });

shot('n_tin', KI, (S, t) => {
  const fc = S.c('fund', 2.38);
  const tp = [0.42, 0.78, -0.3];
  place(KI.scene, KI.tin, tp, [0, 0.3, 0]);
  const open = 1 - E.io2(clamp((t - fc + 0.5) / 0.45));
  KI.tin.lid.position.set(0.0, 0.09 + open * 0.07, -open * 0.13); KI.tin.lid.rotation.set(-open * 1.0, 0, 0);
  nanaSit(S.T, { pose: 'reach', face: t < fc ? 'tender' : 'smug', headPitch: 0.4, headYaw: 0.3, look: { x: 0.3, y: 0.6 } }); KI.paper.draw(5);
  return C(S, { p: [tp[0] + 0.25, tp[1] + 0.5, tp[2] + 0.6], p2: [tp[0] + 0.2, tp[1] + 0.44, tp[2] + 0.5], l: [tp[0], tp[1] + 0.07, tp[2]], f: 36, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'The paperwork', 'fact', tagIn(t, 0.4), { rot: -0.05 });
  tag(ctx, 1450, 260, 'Chicken fund', 'money', tagIn(t, S.c('fund', 2.38) + 0.2), { rot: 0.05 });
} });
sfx('click', at('n_tin', 'fund', -0.05), -20, { a: { f: 1600, d: 0.05, noise: 0.7 } });
