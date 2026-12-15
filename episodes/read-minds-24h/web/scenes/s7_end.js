// THE NEXT MORNING (Theo at the gate, you ask, he tells you) and THE END (what the day taught you, the question).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { SN, CA } from './world.js';
import { headTop, headAt, think } from './s1_open.js';
import { crowd, youSit, theoEnd, SEATS } from './s4_canteen.js';
import * as F from './fx2d.js';

const Q = SN.q;
const grey = { fill: '#d5d9de', ink: '#5a6470' };
// the school gate: Theo just inside the pavement, three kids round him, YOU arriving from the left
const THEO_G = [16.5, 0.14, -2.2], YOU_G = [15.75, 0.14, -2.05];
const KIDS_G = [[1, [16.05, 0.14, -2.62]], [3, [17.2, 0.14, -2.15]], [5, [17.65, 0.14, -1.45]]];
function gateKids(S, laugh = true) {
  KIDS_G.forEach(([i, p], k) => { const P = Q[i], lg = Math.abs(Math.sin(S.T * 6 + k * 1.9)); P.root.visible = true;
    P.set({ pos: p, ry: angTo(p, THEO_G), T: S.T + k, pose: laugh && k === 1 ? 'cheeks' : 'down', face: laugh ? (k % 2 ? 'laugh' : 'happy') : 'neutral', bob: laugh ? lg * 0.03 : 0, headPitch: laugh ? -0.12 * lg : 0 }); });
}
const theoG = (S, o = {}) => { SN.theo.root.visible = true; SN.theo.set({ pos: THEO_G, ry: -0.2, T: S.T, pose: 'down', face: 'laugh', ...o }); };
const youG = (S, o = {}) => { SN.you.root.visible = true; SN.you.set({ pos: YOU_G, ry: angTo(YOU_G, THEO_G), T: S.T, pose: 'down', face: 'neutral', ...o }); };
// both sat on the low wall in front of the railings (wall top 0.695)
const WALL_Y = 0.32, THEO_W = [13.55, WALL_Y, -1.6], YOU_W = [12.95, WALL_Y, -1.6];
const theoWall = (S, o = {}) => { SN.theo.root.visible = true; SN.theo.set({ pos: THEO_W, ry: -0.2, seated: true, T: S.T, pose: 'down', face: 'sad', ...o }); };
const youWall = (S, o = {}) => { SN.you.root.visible = true; SN.you.set({ pos: YOU_W, ry: 0.2, seated: true, T: S.T, pose: 'down', face: 'tender', ...o }); };

// ---------------------------------------------------------------- THE NEXT MORNING
shot('f_gate', SN, (S, t) => {
  const jk = S.c('joking', 2.69);
  const MID = [15.45, 0.14, -1.15], w = t < 2.0 ? walk(t, 0.0, 2.0, [13.3, 0.14, -1.1], MID, 9) : walk(t, 2.0, 2.9, MID, YOU_G, 9);
  SN.you.root.visible = true; SN.you.set({ pos: w.pos, ry: w.moving ? w.ry : angTo(YOU_G, THEO_G), T: S.T, walk: w.walk, pose: 'down', face: 'neutral' });
  theoG(S, { pose: t > jk ? 'present' : 'wave', talk: true, headYaw: Math.sin(t * 2.5) * 0.4 });
  gateKids(S, t > 0.8);
  return C(S, { p: [14.6, 1.6, 2.4], p2: [14.9, 1.5, 2.0], l: [16.2, 1.0, -2.0], f: 34, dof: [0.004, 0.006] });
}, { trans: FADE(0.6), over: (ctx, S, t) => {
  tag(ctx, 380, 260, 'Next morning', 'time', tagIn(t, 0.3), { rot: -0.05 });
  const jk = S.c('joking', 2.69); if (t > jk) tag(ctx, 1460, 300, 'Like always', 'fact', tagIn(t, jk + 0.1), { rot: 0.05 });
} });
sfx('whoosh', at('f_gate', null, 0.2), -32, { a: { d: 1.0, lo: 150, hi: 1500 } });

// an empty, dashed thought bubble: you can't hear him any more
function emptyBubble(ctx, head, p, o = {}) {
  if (p <= 0) return; const R = o.r || 110, x = clamp(head.x + (o.dx ?? 260), R + 30, W - R - 30), y = clamp(head.y + (o.dy ?? -60), R + 30, H - R - 240), sc = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,253,247,0.95)'; ctx.fillStyle = 'rgba(255,253,247,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.78, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-R * 0.35, -R * 0.35); ctx.lineTo(R * 0.35, R * 0.35); ctx.stroke(); ctx.restore();
}
shot('f_cant', SN, (S, t) => {
  const nd = S.c('need', 2.31);
  theoG(S, { pose: 'shrug', talk: true, headYaw: 0.3 + Math.sin(t * 2) * 0.25, look: { x: 0.2, y: 0 } });
  gateKids(S, true);
  youG(S, { face: t < nd ? 'neutral' : 'determined', headPitch: 0.02 });
  return C(S, { p: [16.55, 1.38, -0.6], p2: [16.56, 1.36, -0.75], l: [16.5, 1.15, -2.2], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nd = S.c('need', 2.31);
  emptyBubble(ctx, headTop(SN.theo), (t - 0.3) / 0.45, { dx: 280, dy: -40 });
  tag(ctx, 380, 280, 'Thoughts: off', 'problem', tagIn(t, 0.6), { rot: -0.05 });
} });

shot('f_ask', SN, (S, t) => {
  const sy = S.c('say_you', 2.91), ac = S.c('actually', 3.99);
  theoG(S, { pose: 'down', face: t < ac ? 'happy' : 'neutral', talk: t < sy - 0.3, ry: angTo(THEO_G, YOU_G), headYaw: 0.35, look: { x: -0.3, y: 0 } });
  youG(S, { face: t < sy ? 'neutral' : 'tender', talk: talking(S, 'you'), headYaw: -0.35, pose: t > sy ? 'present' : 'down', pose2: 'down', mix: 0.6 });
  return CK(S, [[0, { p: [16.12, 1.45, 0.75], l: [16.12, 1.08, -2.1], f: 34 }], [sy - 0.2, { p: [16.12, 1.42, 0.6], l: [16.12, 1.08, -2.1], f: 34 }],
    [sy + 0.4, { p: [16.0, 1.3, -0.35], l: [15.95, 1.12, -2.1], f: 34 }]], { dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const sy = S.c('say_you', 2.91);
  // what Mum does
  const k = (t - 0.4) / 0.4 * (1 - clamp((t - sy + 0.3) / 0.3)); if (k > 0) F.sketch(ctx, 1400, 300, 520, 170, 0.04, k, (c, w, h) => { c.font = '700 52px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = PAL.ink; c.fillText('"How was your day?"', 0, -6); }, 'what Mum does');
} });
sfx('paper', at('f_ask', null, 0.4), -28, { seed: 77 });

shot('f_stops', SN, (S, t) => {
  theoG(S, { pose: 'down', face: t < 0.5 ? 'neutral' : 'sad', ry: angTo(THEO_G, YOU_G), headYaw: 0.5, headPitch: KF(t, [[0.5, 0], [1.6, 0.2]]), look: { x: -0.3, y: 0.2 }, lids: t > 0.8 ? 0.2 : undefined });
  youG(S, { face: 'tender' });
  return C(S, { p: [15.95, 1.36, -0.55], p2: [16.0, 1.34, -0.75], l: [16.5, 1.18, -2.2], f: 34, f2: 31, dof: [0.012, 0.012] });
}, { trans: WHIP(-1), vig: 0.55 });

shot('f_dad', SN, (S, t) => {
  theoG(S, { pose: 'down', face: 'sad', talk: talking(S, 'theo'), ry: angTo(THEO_G, YOU_G), headYaw: 0.5, headPitch: 0.18, look: { x: -0.2, y: 0.3 }, lids: 0.2 });
  youG(S, { face: 'sad' });
  return C(S, { p: [16.0, 1.34, -0.75], p2: [16.03, 1.33, -0.85], l: [16.5, 1.16, -2.2], f: 32, dof: [0.012, 0.012] });
}, { trans: DISS(0.2), vig: 0.6 });

shot('f_listen', SN, (S, t) => {
  const js = S.c('just', 2.4);
  theoWall(S, { face: 'sad', talk: t > js + 0.2, headYaw: 0.1, headPitch: 0.15 });
  youWall(S, { face: t < js ? 'neutral' : 'tender', headYaw: -0.45, look: { x: -0.4, y: 0 } });
  return C(S, { p: [13.25, 1.25, 1.2], p2: [13.25, 1.22, 0.95], l: [13.25, 0.95, -1.6], f: 34, dof: [0.006, 0.008] });
}, { trans: DISS(0.4), vig: 0.5, over: (ctx, S, t) => {
  const js = S.c('just', 2.4);
  tag(ctx, 380, 860, 'You knew already', 'fact', tagIn(t, 0.5), { rot: -0.05 });
  if (t > js) tag(ctx, 1460, 300, 'Just listen', 'fact', tagIn(t, js + 0.15), { rot: 0.05 });
} });

// a detention slip with a name on it
function slip(ctx, x, y, name, p, rot) {
  F.sketch(ctx, x, y, 330, 190, rot, p, (c, w, h) => { c.textAlign = 'center'; c.font = '800 30px Montserrat'; c.fillStyle = '#5a4a3a'; c.fillText('DETENTION', 0, -40); c.font = '700 48px Caveat'; c.fillStyle = PAL.ink; c.fillText(name, 0, 22); });
}
shot('f_late', SN, (S, t) => {
  const dt = S.c('det', 2.1), wt = S.c('worth', 4.13);
  theoWall(S, { face: t < 0.5 ? 'sad' : t < wt ? 'surprised' : 'happy', headYaw: t < wt ? 0 : 0.5, look: { x: t < wt ? 0 : 0.4, y: 0 } });
  youWall(S, { face: t < 0.5 ? 'tender' : t < wt ? 'surprised' : 'happy', headYaw: t < wt ? 0 : -0.5, look: { x: t < wt ? 0 : -0.4, y: 0 } });
  return C(S, { p: [13.3, 1.45, 1.75], p2: [13.25, 1.4, 1.45], l: [13.5, 1.05, -1.9], f: 34, dof: [0.005, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const dt = S.c('det', 2.1), wt = S.c('worth', 4.13);
  tag(ctx, 380, 260, 'Late', 'problem', tagIn(t, 0.3), { rot: -0.05 });
  slip(ctx, 560, 640, 'You', (t - dt) / 0.4, -0.06); slip(ctx, 1360, 640, 'Theo', (t - dt - 0.25) / 0.4, 0.05);
  if (t > wt) stamp(ctx, 960, 870, 'WORTH IT', (t - wt - 0.05) / 0.45, PAL.green, -0.06, 1.0);
} });
sfx('beep', at('f_late', null, 0.1), -30, { a: { f: 880, d: 0.5 } });
sfx('thump', at('f_late', 'det', 0.1), -24, { a: { f0: 150, f1: 70, d: 0.12 } }); sfx('thump', at('f_late', 'det', 0.35), -24, { a: { f0: 140, f1: 65, d: 0.12 } });
sfx('thump', at('f_late', 'worth', 0.1), -24, { a: { f0: 160, f1: 80, d: 0.12 } });

shot('f_knew', SN, (S, t) => {
  const fl = S.c('feeling', 3.36), tr = S.c('true', 5.93);
  const x = 9.6 + t * 0.42;
  SN.theo.root.visible = true; SN.theo.set({ pos: [x, 0.14, -1.1], ry: Math.PI / 2, T: S.T, walk: t * 6.5, pose: 'down', face: t < fl ? 'neutral' : 'happy', talk: t > 0.6 && t < 2.6, headYaw: -0.55, look: { x: 0.3, y: 0 } });
  SN.you.root.visible = true; SN.you.set({ pos: [x + 0.05, 0.14, -0.45], ry: Math.PI / 2, T: S.T, walk: t * 6.5 + 1.5, pose: t > fl && t < fl + 1.4 ? 'shrug' : 'down', face: t < tr ? 'neutral' : 'smug',
    headYaw: t < tr ? 0.55 : 0, look: t < tr ? { x: -0.3, y: 0 } : { x: 0, y: 0 }, lids: t > tr + 0.2 ? 0.25 : undefined });
  return C(S, { p: [x + 2.7, 1.38, -0.78], p2: [x + 2.5, 1.36, -0.78], l: [x, 1.08, -0.78], f: 34, dof: [0.006, 0.008] });
}, { trans: DISS(0.4), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const fl = S.c('feeling', 3.36), tr = S.c('true', 5.93);
  tag(ctx, 380, 260, 'Later', 'time', tagIn(t, 0.3), { rot: -0.05 });
  if (t > tr) tag(ctx, 1460, 300, 'Almost true', 'fact', tagIn(t, tr + 0.1), { rot: 0.05 });
} });

// ---------------------------------------------------------------- THE END
// the street from above, everyone with a bubble
const WALKERS = [[0, 2.0, -1.1, -1], [1, -1.5, -1.6, 1], [2, 4.2, -0.8, -1], [3, -0.2, -2.0, 1], [4, 6.0, -1.4, -1], [5, 1.0, -0.6, 1], [6, 7.2, -2.1, -1], [7, -2.6, -0.9, 1], [8, 5.0, -2.4, -1], [9, 3.0, -1.9, 1]];
const DAYI = ['@bread', '@car', '@sandwich', '@q4', '@cloud', '@chips', '@house', '@card', '@mower', '@beach'];
shot('f_day', SN, (S, t) => {
  WALKERS.forEach(([i, x0, z, d], k) => { const P = Q[i]; P.root.visible = true; P.set({ pos: [x0 + d * t * 0.5, 0.14, z], ry: d * Math.PI / 2, T: S.T + k, walk: t * 8 + k, face: 'neutral' }); });
  SN.you.root.visible = true; SN.you.set({ pos: [2.2, 0.14, -0.2], ry: 0.1, T: S.T, pose: 'down', face: 'tender', headPitch: -0.1 });
  return C(S, { p: [2.4, 3.4, 6.2], p2: [2.4, 3.6, 6.8], l: [2.4, 0.8, -1.3], f: 30 });
}, { trans: FADE(0.5), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  WALKERS.forEach(([i], k) => F.bubbleAt(ctx, headTop(Q[i]), DAYI[k], (t - 0.3 - k * 0.12) / 0.4, { dx: 0, dy: -70, r: 56, iconK: 1.2 }));
  tag(ctx, 380, 260, 'One day', 'time', tagIn(t, 0.3), { rot: -0.05 });
} });
for (let i = 0; i < 10; i++) sfx('pop', at('f_day', null, 0.3 + i * 0.12), -34, { seed: 200 + i, pan: (i % 5 - 2) * 0.3 });

const OTHER = ['@chips', '@q4', '@haircut', '@cloud', '@nuggets', '@pencil', '@bread', '@car', '@sandwich', '@mower', '@card', '@house', '@chips', '@q4', '@cloud', '@bread'];
const FANS = ['k2', 'k5', 'k8'];
shot('f_most', CA, (S, t) => {
  crowd(S, { still: true }); youSit(S, { face: 'tender' });
  return C(S, { p: [3.4, 2.7, 3.0], p2: [3.1, 2.55, 2.6], l: [-0.3, 0.8, -0.8], f: 42 });
}, { trans: DISS(0.4), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const on = S.c('ones', 2.66), lk = S.c('liked', 4.09);
  SEATS.forEach(([k], i) => { const fan = FANS.includes(k), ic = !fan ? OTHER[i] : t < lk ? '@me' : '@heart';
    const a = fan ? 1 : 1 - clamp((t - on) / 0.4) * 0.6;
    F.bubbleAt(ctx, headTop(CA[k]), ic, (t - 0.2 - i * 0.05) / 0.4, { dx: 0, dy: -55, r: fan && t > on ? 62 : 48, iconK: 1.2, a }); });
  if (t > on) FANS.forEach((k, i) => { const h = headTop(CA[k]); ring(ctx, h.x, h.y - 55, 80, 70, (t - on - i * 0.1) / 0.4); });
  tag(ctx, 380, 260, 'Not about you', 'fact', tagIn(t, 0.5), { rot: -0.05 });
} });
for (let i = 0; i < 3; i++) sfx('pop', at('f_most', 'liked', i * 0.1), -28, { seed: 220 + i, a: { f0: 500, f1: 900, d: 0.08 } });

shot('f_hurt', CA, (S, t) => {
  const lg = S.c('laugh', 1.92);
  crowd(S, { laugh: t > lg, close: true, lookAt: [1.55, 1.2, 0.2] }); youSit(S, { face: t < lg ? 'neutral' : 'tender', headYaw: -0.6 });
  theoEnd(S, { pose: t > lg ? 'present' : 'down', face: 'laugh', talk: true });
  return C(S, { p: [0.15, 1.7, 1.85], p2: [0.3, 1.66, 1.65], l: [1.45, 1.12, 0.15], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const lg = S.c('laugh', 1.92);
  think(ctx, CA.theo, '@leaving', (t - 0.3) / 0.45, { dx: 290, dy: -30, r: 110, iconK: 1.3, ...grey });
  if (t > lg) tag(ctx, 380, 300, 'Making everyone laugh', 'fact', tagIn(t, lg + 0.1), { rot: -0.05 });
} });

shot('f_need', SN, (S, t) => {
  const ak = S.c('ask', 1.98);
  theoWall(S, { face: 'happy', headYaw: 0.45, look: { x: 0.4, y: 0 }, talk: t < 1.6 });
  youWall(S, { face: t < ak ? 'happy' : 'laugh', headYaw: -0.45, look: { x: -0.4, y: 0 } });
  return C(S, { p: [13.25, 1.3, 0.55], p2: [13.25, 1.28, 0.4], l: [13.25, 1.0, -1.6], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  const ak = S.c('ask', 1.98);
  if (t > ak) stamp(ctx, 960, 870, 'JUST ASK', (t - ak - 0.05) / 0.45, PAL.red, -0.06, 1.15);
} });
sfx('thump', at('f_need', 'ask', 0.1), -22, { a: { f0: 150, f1: 70, d: 0.14 } });

// ---------------------------------------------------------------- the question (same end card as the last episode)
function questionCard(ctx, x, y, p) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.5)), w = 760, h = 300;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(79,134,198,0.25)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 20, -h / 2 + i * 50); ctx.lineTo(w / 2 - 20, -h / 2 + i * 50); ctx.stroke(); }
  ctx.fillStyle = '#2a1d14'; ctx.textAlign = 'center'; ctx.font = '800 50px Montserrat'; ctx.fillText('Whose thoughts', 0, -22); ctx.fillText('would you pick?', 0, 46);
  ctx.fillStyle = '#C9473A'; ctx.fillRect(-170, 78, 340, 6);
  ctx.restore();
}
function commentBubble(ctx, x, y, p) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.5)), w = 720, h = 150;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.beginPath(); ctx.moveTo(-w / 2 + 70, h / 2 - 2); ctx.lineTo(-w / 2 + 50, h / 2 + 34); ctx.lineTo(-w / 2 + 120, h / 2 - 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#E0A93A'; ctx.beginPath(); ctx.arc(-w / 2 + 70, 0, 38, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a1d14'; ctx.beginPath(); ctx.arc(-w / 2 + 70, -8, 13, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-w / 2 + 70, 22, 22, 13, 0, Math.PI, 0); ctx.fill();
  ctx.textAlign = 'left'; ctx.font = '800 40px Montserrat'; ctx.fillText('Tell me in the comments', -w / 2 + 130, -4);
  ctx.fillStyle = '#d8d2c6'; ctx.fillRect(-w / 2 + 130, 26, 300, 12); ctx.fillRect(-w / 2 + 130, 48, 200, 10);
  ctx.restore();
}
shot('f_q', SN, (S, t) => {
  theoWall(S, { face: 'laugh', headYaw: 0.45, look: { x: 0.4, y: 0 }, talk: true, bob: Math.abs(Math.sin(t * 5)) * 0.02 });
  youWall(S, { face: 'laugh', headYaw: -0.45, look: { x: -0.4, y: 0 }, bob: Math.abs(Math.sin(t * 5 + 1)) * 0.02 });
  return C(S, { p: [12.5, 1.4, 1.2], p2: [12.1, 1.9, 3.3], l: [13.9, 1.0, -1.6], l2: [14.3, 1.0, -1.6], f: 32, f2: 30, dof: [0.004, 0.006] });
}, { trans: DISS(0.6), vig: 0.55, grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  questionCard(ctx, 1300, 380, (t - S.c('whose', 3.7) + 1.2) / 0.6);
  commentBubble(ctx, 1320, 720, (t - S.c('comments', 5.61)) / 0.6);
  const f = clamp((t - (S.dur - 1.2)) / 1.0); if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
} });
sfx('paper', at('f_q', 'whose', -1.2), -24);
sfx('pop', at('f_q', 'comments', 0.0), -24, { a: { f0: 500, f1: 1000, d: 0.08 } });
