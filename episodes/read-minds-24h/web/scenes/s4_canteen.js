// LUNCH (three hundred heads, the cocktail party problem, Theo's quiet) and THE AFTERNOON (hints, pudding, the long way home).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { CA, SN, CANTEEN_SEAT } from './world.js';
import { headTop, headAt, think } from './s1_open.js';
import * as F from './fx2d.js';
const { mat, box, cyl, sph } = W3;

// ---------------------------------------------------------------- crowd staging
const YOUC = CANTEEN_SEAT(-0.35), THEOC = CANTEEN_SEAT(0.3), THEO_END = [1.55, 0, 0.2];
export const SEATS = [
  ['k1', [-0.95, 0.06, -0.42], 0], ['k2', [0.25, 0.06, -0.42], 0], ['k3', [0.85, 0.06, -0.42], 0],
  ['k4', [-0.8, 0.06, 0.82], Math.PI], ['k5', [-0.2, 0.06, 0.82], Math.PI], ['k6', [0.4, 0.06, 0.82], Math.PI], ['k7', [0.95, 0.06, 0.82], Math.PI],
  ['k8', [-1.2, 0.06, -2.52], 0], ['k9', [-0.6, 0.06, -2.52], 0], ['k10', [0.0, 0.06, -2.52], 0], ['k11', [0.6, 0.06, -2.52], 0],
  ['k12', [-0.9, 0.06, -1.28], Math.PI], ['k13', [-0.1, 0.06, -1.28], Math.PI], ['k14', [2.0, 0.06, -1.78], -0.08], ['k15', [2.6, 0.06, -1.82], -0.08], ['k16', [3.2, 0.06, -1.86], -0.08]];
// everyone seated and chatting; o.face / o.lookAt (world point all heads turn to) / o.laugh
export function crowd(S, o = {}) {
  SEATS.forEach(([k, p, ry], i) => {
    const P = CA[k]; if (o.skip && o.skip.includes(k)) return; if (o.close && ['k2', 'k4', 'k5', 'k6', 'k7'].includes(k)) return; P.root.visible = true;
    const yaw = o.lookAt ? yawTo(p, ry, o.lookAt, 1.4) : Math.sin(S.T * 0.7 + i) * 0.3;
    const lg = o.laugh ? Math.abs(Math.sin(S.T * 7 + i * 1.7)) : 0;
    P.set({ pos: p, ry, seated: true, T: S.T + i * 1.3, pose: o.laugh && i % 3 === 0 ? 'cheeks' : 'table', face: o.laugh ? (i % 2 ? 'laugh' : 'happy') : o.face || (i % 3 ? 'talk' : 'happy'),
      talk: !o.laugh && !o.still && i % 2 === 0, headYaw: yaw, headPitch: o.laugh ? -0.15 * lg : 0, bob: lg * 0.025, sq: 1 + lg * 0.03 });
  });
}
export const youSit = (S, o = {}) => { CA.you.root.visible = true; CA.you.set({ pos: YOUC, ry: 0, seated: true, T: S.T, pose: 'table', face: 'neutral', ...o }); };
const theoSit = (S, o = {}) => { CA.theo.root.visible = true; CA.theo.set({ pos: THEOC, ry: -0.15, seated: true, T: S.T, pose: 'table', face: 'happy', ...o }); };
export const theoEnd = (S, o = {}) => { CA.theo.root.visible = true; CA.theo.set({ pos: THEO_END, ry: -Math.PI / 2 + 0.55, T: S.T, pose: 'down', face: 'laugh', ...o }); };
const theoHead = () => headAt(CA.theo);
// grey thought cloud (Theo's)
const grey = { fill: '#d5d9de', ink: '#5a6470' };

// ======================================================================= LUNCH
shot('l_lunch', CA, (S, t) => {
  crowd(S); youSit(S, { face: 'worried' }); theoEnd(S, { face: 'happy', talk: true });
  return C(S, { p: [3.4, 2.7, 3.0], p2: [3.2, 2.6, 2.7], l: [-0.3, 0.8, -0.8], f: 42 });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 300, 'Lunchtime', 'time', tagIn(t, 0.2), { rot: -0.05 }) });
sfx('whoosh', at('l_lunch', null, -0.1), -26, { a: { d: 0.4, lo: 300, hi: 4000 } });

shot('l_room', CA, (S, t) => {
  const hd = S.c('heads', 2.49), on = S.c('once', 3.72);
  crowd(S); youSit(S, { face: t < on ? 'worried' : 'shocked' }); theoEnd(S, { face: 'happy', talk: true });
  CA.lady.root.visible = true; CA.lady.set({ pos: [-2.85, 0, 1.0], ry: Math.PI / 2 - 0.3, T: S.T, pose: 'hold', face: 'tender' });
  return C(S, { p: [-2.2, 2.9, 3.0], p2: [-1.6, 3.0, 3.1], l: [0.2, 0.8, -0.9], f: 44 });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const hd = S.c('heads', 2.49), on = S.c('once', 3.72);
  F.bigNum(ctx, 960, 230, '300 KIDS', (t - 0.2) / 0.5, '#C9473A', 80, -0.02);
  const all = SEATS.map(([k]) => CA[k]).concat([CA.you, CA.theo, CA.lady]);
  all.forEach((P, i) => { const p = headAt(P); F.swarm(ctx, t, p.x, p.y - 50, 3, (t - hd - (i % 6) * 0.08) / 0.5, 500 + i, 0.25); });
  F.noise(ctx, t, clamp((t - on) / 0.5) * 0.5, 21);
} });
for (let i = 0; i < 10; i++) sfx('pop', at('l_room', 'heads', i * 0.09), -32, { seed: 520 + i, pan: -0.8 + i * 0.17 });

shot('l_lady', CA, (S, t) => {
  const sp = S.c('sept', 2.83);
  crowd(S, { skip: ['k4', 'k5'] });
  CA.lady.root.visible = true; CA.lady.set({ pos: [-2.85, 0, 1.0], ry: Math.PI / 2 - 0.2, T: S.T, pose: 'hold', face: 'tender', lids: 0.35, headPitch: -0.12, headRoll: 0.08, look: { x: 0, y: -0.4 } });
  return C(S, { p: [-1.05, 1.55, 2.45], p2: [-1.2, 1.5, 2.2], l: [-2.85, 1.25, 1.0], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  think(ctx, CA.lady, '@beach', (t - 0.2) / 0.45, { dx: 320, dy: -30, r: 140, iconK: 1.25 });
  tag(ctx, 380, 280, 'Dinner lady', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 1460, 640, 'Since September', 'time', tagIn(t, S.c('sept', 2.83) + 0.1), { rot: 0.04 });
} });
sfx('pop', at('l_lady', null, 0.2), -26, { seed: 14 });

// radio tuner overlay: the needle hunting between stations
function tuner(ctx, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(960, 230);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.fillStyle = '#3a2a1e'; rr(ctx, -420, -70, 840, 140, 22); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#F1E4C8'; rr(ctx, -390, -45, 780, 90, 12); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; for (let i = 0; i <= 40; i++) { const x = -370 + i * 18.5; ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, i % 5 ? 15 : 0); ctx.stroke(); }
  ctx.font = '800 20px Montserrat'; ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; [88, 92, 96, 100, 104, 108].forEach((f, i) => ctx.fillText(f, -370 + i * 148, -18));
  const nx = Math.sin(t * 5.3) * 260 + Math.sin(t * 13.1) * 90; ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(nx, -42); ctx.lineTo(nx, 42); ctx.stroke();
  ctx.restore();
}
shot('l_radio', CA, (S, t) => {
  const st = S.c('stuck', 2.73);
  crowd(S); youSit(S, { face: t < st ? 'worried' : 'shocked', pose: t > st ? 'cheeks' : 'table' }); theoEnd(S, { face: 'happy', talk: true });
  return C(S, { p: [2.0, 2.6, 3.3], p2: [1.7, 2.45, 3.0], l: [-0.4, 0.9, -0.6], f: 40, f2: 37 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const st = S.c('stuck', 2.73);
  SEATS.forEach(([k], i) => { const p = headAt(CA[k]); F.swarm(ctx, t, p.x, p.y - 50, 3, (t - i * 0.05) / 0.6, 600 + i, 0.3); });
  F.noise(ctx, t, clamp(0.25 + (t - st) / 0.6 * 0.5, 0, 0.8), 31);
  tuner(ctx, t, clamp((t - st) / 0.3));
} });
sfx('whoosh', at('l_radio', 'stuck', -0.2), -24, { a: { d: 0.8, lo: 600, hi: 7000 } });

shot('l_ears', CA, (S, t) => {
  const hp = S.c('help', 1.55), ins = S.c('inside', 2.53);
  crowd(S, { close: true, skip: ['k4', 'k5', 'k6'] }); youSit(S, { pose: 'cheeks', face: t < ins ? 'worried' : 'shocked', lids: t < ins ? 0.6 : undefined, sq: 0.95 + Math.sin(t * 25) * 0.008, headPitch: 0.05 });
  return C(S, { p: [-0.3, 1.18, 1.25], p2: [-0.32, 1.15, 0.95], l: [-0.35, 1.08, -0.42], f: 36, f2: 32, dof: [0.012, 0.012] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const hp = S.c('help', 1.55), ins = S.c('inside', 2.53), h = headAt(CA.you);
  F.noise(ctx, t, 0.45, 41);
  if (t > ins) { ctx.save(); ctx.beginPath(); ctx.arc(h.x, h.y - 20, 210, 0, TAU); ctx.clip(); F.swarm(ctx, t, h.x, h.y - 20, 22, (t - ins) / 0.6, 77, 0.5); ctx.restore(); }
  tag(ctx, 1460, 260, "Doesn't help", 'problem', tagIn(t, hp + 0.1), { rot: 0.05 });
  tag(ctx, 1480, 390, 'Noise: inside', 'problem', tagIn(t, ins + 0.2), { rot: -0.04 });
} });

shot('l_1953', CA, (S, t) => {
  crowd(S, { still: true }); youSit(S, { pose: 'cheeks', face: 'worried', lids: 0.5 }); theoEnd(S, { face: 'happy' });
  return C(S, { p: [2.6, 2.3, 2.6], p2: [2.4, 2.2, 2.4], l: [-0.6, 0.9, -0.6], f: 40 });
}, { trans: WHIP(-1), grade: 'memory', gamt: 0.55, over: (ctx, S, t) => tag(ctx, 380, 270, 'Named in 1953', 'time', tagIn(t, 0.3), { rot: -0.05 }) });
window.FACTS.push({ s: at('l_1953', null, 0.8), e: START('l_how') + 2.4, big: 'THE COCKTAIL PARTY PROBLEM', bigSize: 50, line: 'How does a brain pick out one voice in a noisy room? A scientist named it in 1953.', src: 'Colin Cherry, J. of the Acoustical Society of America, 1953', x: 1300, y: 640, w: 680, h: 320 });
sfx('thump', at('l_1953', null, 1.22), -24, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('l_how', CA, (S, t) => {
  const ns = S.c('noisy', 2.09), js = S.c('just', 3.59);
  crowd(S, { close: true }); youSit(S, { pose: 'table', face: t < js ? 'confused' : 'surprised', headYaw: t < js ? Math.sin(t * 1.5) * 0.4 : 0.5, look: { x: t < js ? 0 : 0.6, y: 0 } }); theoEnd(S, { face: 'happy', talk: true });
  return C(S, { p: [-1.5, 1.4, 1.6], p2: [-1.3, 1.35, 1.35], l: [-0.2, 1.05, -0.42], f: 36, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ns = S.c('noisy', 2.09), js = S.c('just', 3.59);
  F.noise(ctx, t, 0.4 * (1 - clamp((t - js) / 0.5)), 51);
  SEATS.forEach(([k], i) => { if (i > 7) return; const p = headAt(CA[k]); F.swarm(ctx, t, p.x, p.y - 50, 2, (t - i * 0.06) / 0.5, 700 + i, 0.25, { a: 0.9 * (1 - clamp((t - js) / 0.6) * 0.6) }); });
} });

shot('l_clear', CA, (S, t) => {
  const on = S.c('one', 1.66);
  crowd(S, { close: true, still: t > on }); youSit(S, { face: 'surprised', headYaw: 0.55, look: { x: 0.7, y: 0 } }); theoEnd(S, { face: 'laugh', talk: true, pose: Math.floor(t * 2) % 2 ? 'point' : 'shrug' });
  return C(S, { p: [-1.1, 1.3, 1.4], p2: [-0.9, 1.28, 1.25], l: [lerp(-0.35, 1.45, E.io2(clamp((t - on + 0.4) / 0.8))), 1.12, lerp(-0.42, 0.2, E.io2(clamp((t - on + 0.4) / 0.8)))], f: 34, dof: [0.012, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const on = S.c('one', 1.66);
  F.noise(ctx, t, 0.35 * (1 - clamp((t - on) / 0.4)), 61);
  const a = theoHead(); F.waves(ctx, t, a.x - 80, a.y, clamp((t - on) / 0.3), -1, '#ffe27a');
} });
sfx('beep', at('l_clear', 'one', 0.05), -32, { a: { f: 1320, d: 0.12 } });

shot('l_theo', CA, (S, t) => {
  crowd(S, { close: true, laugh: true, lookAt: [1.55, 1.1, 0.2] }); theoEnd(S, { face: 'laugh', talk: true, pose: 'wave', headYaw: 0.4 });
  return C(S, { p: [0.15, 1.4, 1.35], p2: [0.25, 1.38, 1.2], l: [1.5, 1.15, 0.2], f: 34, dof: [0.01, 0.012] });
}, { trans: DISS(0.25), over: (ctx, S, t) => { tag(ctx, 1460, 250, 'Theo', 'fact', tagIn(t, 0.3), { rot: 0.05 }); tag(ctx, 1480, 380, 'Best friend', 'fact', tagIn(t, S.c('best', 1.35)), { rot: -0.04 }); } });

shot('l_laugh', CA, (S, t) => {
  const im = S.c('imp', 2.79);
  crowd(S, { laugh: t > 0.6, close: true, lookAt: [1.55, 1.1, 0.2] }); youSit(S, { face: 'happy', headYaw: 0.6, look: { x: 0.7, y: 0 } });
  theoEnd(S, { face: t < im ? 'laugh' : 'determined', talk: true, pose: t < im ? (Math.floor(t * 2.4) % 2 ? 'wave' : 'shrug') : 'hips', lids: t > im ? 0.45 : undefined, lean: t > im ? -0.08 : 0, headPitch: t > im ? -0.15 : 0, headYaw: 0.3 });
  return C(S, { p: [0.25, 2.15, 2.75], p2: [0.35, 2.05, 2.55], l: [1.0, 1.0, 0.0], f: 38 });
}, { trans: WHIP(-1), over: (ctx, S, t) => tag(ctx, 1440, 260, 'Famous impression', 'fact', tagIn(t, S.c('imp', 2.79) + 0.2), { rot: 0.05 }) });
sfx('applause', at('l_laugh', null, 0.6), -36, { a: { d: 4.0, size: 0.5 } });

shot('l_quiet', CA, (S, t) => {
  crowd(S, { close: true, laugh: true, lookAt: [1.55, 1.1, 0.2] }); theoEnd(S, { face: 'happy', talk: t < 1.2, pose: 'down', headYaw: 0.35 });
  return C(S, { p: [0.3, 1.35, 1.15], p2: [0.4, 1.34, 1.05], l: [1.55, 1.2, 0.2], f: 32, f2: 30, dof: [0.012, 0.014] });
}, { trans: DISS(0.35), vig: 0.6, over: (ctx, S, t) => think(ctx, CA.theo, '', (t - 0.6) / 0.5, { dx: 300, dy: -30, r: 120, ...grey }) });

shot('l_keep', CA, (S, t) => {
  crowd(S, { close: true, laugh: true, lookAt: [1.55, 1.1, 0.2] }); theoEnd(S, { face: 'happy', pose: 'down', headYaw: 0.35, look: { x: -0.2, y: 0 } });
  return C(S, { p: [0.4, 1.34, 1.05], p2: [0.45, 1.33, 0.98], l: [1.55, 1.2, 0.2], f: 30, f2: 29, dof: [0.012, 0.014] });
}, { trans: null, vig: 0.6, over: (ctx, S, t) => think(ctx, CA.theo, (c, R) => { c.fillStyle = grey.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.2}px Nunito`; c.fillText('KEEP THEM', 0, -R * 0.13); c.fillText('LAUGHING', 0, R * 0.15); }, 1, { dx: 300, dy: -30, r: 120, ...grey }) });

shot('l_asks', CA, (S, t) => {
  const cl = S.c('closer', 1.66);
  crowd(S, { close: true, laugh: true, lookAt: [1.55, 1.1, 0.2] }); theoEnd(S, { face: 'happy', pose: 'down' });
  youSit(S, { face: t < cl ? 'confused' : 'determined', lids: t > cl ? 0.35 : undefined, lean: t > cl ? 0.12 : 0, headYaw: 0.6, look: { x: 0.7, y: 0 } });
  return C(S, { p: [-0.6, 1.2, 1.25], p2: [-0.5, 1.17, 0.9], l: [-0.35, 1.08, -0.42], f: 34, f2: 31, dof: [0.012, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => { const h = headAt(CA.you); F.waves(ctx, t, h.x + 200, h.y, clamp((t - S.c('closer', 1.66)) / 0.3), 1, '#ffe27a'); think(ctx, CA.you, '?', (t - 0.2) / 0.4, { dx: -260, dy: -20, r: 90, size: 90 }); } });

shot('l_dad', CA, (S, t) => {
  const dn = S.w('don', 0, 2.2), nt = S.w('not', 0, 3.8);
  crowd(S, { close: true, laugh: true, lookAt: [1.55, 1.1, 0.2] }); theoEnd(S, { face: t < nt ? 'happy' : 'tender', pose: 'down', headYaw: 0.35, headPitch: t > nt ? 0.1 : 0 });
  return C(S, { p: [0.45, 1.34, 1.0], p2: [0.55, 1.32, 0.9], l: [1.55, 1.2, 0.2], f: 30, f2: 28, dof: [0.012, 0.014] });
}, { trans: DISS(0.3), vig: 0.7, grade: 'memory', gamt: 0.25, over: (ctx, S, t) => {
  const dn = S.w('don', 0, 2.2), nt = S.w('not', 0, 3.8);
  think(ctx, CA.theo, t < dn ? '@leaving' : t < nt ? 'SHH.' : (c, R) => { c.fillStyle = grey.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.2}px Nunito`; c.fillText('NOT EVEN', 0, -R * 0.13); c.fillText('MY BEST MATE', 0, R * 0.15); },
    (t - 0.1) / 0.45, { dx: 310, dy: -30, r: 125, size: 60, ...grey, iconK: 1.2 });
  tag(ctx, 380, 280, 'Saturday', 'time', tagIn(t, 1.0), { rot: -0.05 });
} });

shot('l_week', CA, (S, t) => {
  const ws = S.c('worst', 2.57);
  crowd(S, { laugh: t < ws, still: t > ws, close: true, lookAt: [1.55, 1.1, 0.2] }); youSit(S, { face: t < ws ? 'happy' : 'sad', headYaw: 0.6 });
  theoEnd(S, { face: t < ws ? 'laugh' : 'happy', talk: t < ws, pose: t < ws ? (Math.floor(t * 2.4) % 2 ? 'wave' : 'shrug') : 'down', headYaw: 0.3 });
  return C(S, { p: [0.1, 2.2, 2.9], p2: [0.3, 1.9, 2.4], l: [1.1, 1.05, 0.1], f: 38, f2: 34 });
}, { trans: WHIP(-1), vig: 0.5, over: (ctx, S, t) => {
  const ws = S.c('worst', 2.57), a = headTop(CA.theo, 0.5);
  tag(ctx, 380, 260, 'Funniest person', 'fact', tagIn(t, 0.4), { rot: -0.05 });
  if (t > ws) { ctx.save(); ctx.globalAlpha = clamp((t - ws) / 0.4); ctx.translate(a.x, a.y - 40 + Math.sin(t * 2) * 6); F.ICON.cloud(ctx, 190); ctx.restore(); }
  tag(ctx, 1460, 640, 'Worst week', 'problem', tagIn(t, ws + 0.3), { rot: 0.04 });
} });

shot('l_word', CA, (S, t) => {
  crowd(S, { close: true, still: true, face: 'happy', lookAt: [1.55, 1.1, 0.2] }); theoEnd(S, { face: 'happy', pose: 'down', headYaw: 0.3 });
  return C(S, { p: [0.3, 1.32, 1.2], p2: [0.38, 1.3, 1.1], l: [1.55, 1.18, 0.2], f: 32, dof: [0.012, 0.014] });
}, { trans: DISS(0.3), vig: 0.6, over: (ctx, S, t) => { const m = headAt(CA.theo, [0, -0.1, 0.26]); ring(ctx, m.x, m.y, 70, 40, (t - 0.4) / 0.5); tag(ctx, 1460, 280, 'Not a word', 'problem', tagIn(t, 0.7), { rot: 0.05 }); } });

// ======================================================================= THE AFTERNOON
shot('a_secret', CA, (S, t) => {
  const tl = S.c('told', 2.3);
  crowd(S, { close: true }); theoSit(S, { face: 'happy', talk: true, headYaw: 0.4, look: { x: 0.4, y: 0 } });
  youSit(S, { face: t < tl ? 'worried' : 'sad', headYaw: -0.45, look: { x: -0.6, y: 0 } });
  return C(S, { p: [0.0, 1.2, 2.0], p2: [0.0, 1.17, 1.75], l: [-0.02, 1.02, -0.42], f: 34, dof: [0.008, 0.01] });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  const a = headTop(CA.theo, 0.3); F.padlock(ctx, a.x + 170, a.y - 20, 0, (t - 0.4) / 0.45, 0.6);
  tag(ctx, 380, 280, 'Biggest secret', 'problem', tagIn(t, 0.6), { rot: -0.05 });
  tag(ctx, 400, 410, 'Never told you', 'problem', tagIn(t, S.c('told', 2.3) + 0.1), { rot: 0.04 });
} });
sfx('click', at('a_secret', null, 0.6), -24, { a: { f: 1400, d: 0.03 } });

shot('a_help', CA, (S, t) => {
  const ex = S.c('explain', 0.91);
  crowd(S, { close: true }); theoSit(S, { face: 'happy', talk: true, headYaw: 0.4 });
  youSit(S, { pose: 'think', face: t < ex ? 'determined' : 'confused', headYaw: -0.1, look: { x: 0.3, y: -0.3 } });
  return C(S, { p: [-0.55, 1.18, 1.3], p2: [-0.5, 1.16, 1.1], l: [-0.35, 1.06, -0.42], f: 34, dof: [0.012, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => think(ctx, CA.you, '?', (t - 0.4) / 0.4, { dx: 300, dy: -20, r: 110, size: 110 }) });

shot('a_start', CA, (S, t) => {
  const st = S.c('starts', 1.24), sy = S.c('say_you', 2.18);
  crowd(S, { close: true }); theoSit(S, { face: 'happy', talk: true, headYaw: 0.4 });
  youSit(S, { pose: 'think', face: t < sy ? 'determined' : 'worried', headYaw: -0.1 });
  return C(S, { p: [-0.45, 1.2, 1.4], p2: [-0.42, 1.18, 1.2], l: [-0.35, 1.06, -0.42], f: 34, dof: [0.012, 0.012] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const sy = S.c('say_you', 2.18), h = headTop(CA.you);
  think(ctx, CA.you, (c, R) => { c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.17}px Nunito`; c.fillText('"SO, I WAS IN', 0, -R * 0.12); c.fillText('YOUR HEAD..."', 0, R * 0.14); }, (t - sy + 0.2) / 0.4, { dx: 320, dy: -20, r: 140 });
  if (t > sy + 1.3) F.cross(ctx, clamp(h.x + 320, 180, W - 180), clamp(h.y - 20, 136, H), 140, (t - sy - 1.3) / 0.35);
} });
sfx('flap', at('a_start', 'say_you', 1.35), -26, { seed: 15 });

const YOUL = [-0.35, 0, -0.42], THEOL = [0.3, 0, -0.42];
shot('a_hints', CA, (S, t) => {
  const sy = S.c('say_you', 1.7);
  crowd(S, { close: true });
  youSit(S, { face: t < sy ? 'neutral' : 'worried', talk: talking(S, 'you'), headYaw: -0.55, look: { x: -0.6, y: 0 }, pose: t > sy ? 'shrug' : 'table', pose2: 'table', mix: 0.5 });
  theoSit(S, { face: t < sy + 1.5 ? 'happy' : 'confused', headYaw: 0.5, look: { x: 0.5, y: 0 } });
  return C(S, { p: [0.0, 1.18, 2.15], p2: [0.0, 1.16, 1.9], l: [-0.02, 1.02, -0.42], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => tag(ctx, 380, 280, 'Dropping hints', 'fact', tagIn(t, 0.4), { rot: -0.05 }) });

shot('a_look', CA, (S, t) => {
  crowd(S, { close: true }); youSit(S, { face: 'worried', headYaw: -0.4, look: { x: -0.5, y: 0 } });
  theoSit(S, { face: 'confused', lids: 0.25, headYaw: 0.55, headRoll: 0.1, look: { x: 0.7, y: 0 }, lean: -0.05 });
  return C(S, { p: [0.1, 1.2, 1.55], p2: [0.08, 1.18, 1.35], l: [-0.02, 1.06, -0.42], f: 34, dof: [0.012, 0.012] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  // a cartoon second head pops up beside YOU's
  const h = headAt(CA.you), k = E.outBack(clamp((t - 0.6) / 0.4));
  if (k > 0) { ctx.save(); ctx.translate(Math.max(150, h.x - 170), h.y - 190); ctx.scale(k, k); ctx.fillStyle = '#16120f'; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; for (const x of [-38, 38]) { ctx.beginPath(); ctx.ellipse(x, -10, 26, 34, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#6b4a2b'; for (const x of [-34, 42]) { ctx.beginPath(); ctx.arc(x, -4, 13, 0, TAU); ctx.fill(); } ctx.fillStyle = '#fff'; ctx.fillRect(-26, 50, 52, 10); ctx.restore(); }
  tag(ctx, 1460, 280, 'Second head?', 'problem', tagIn(t, 0.9), { rot: 0.05 });
} });
sfx('pop', at('a_look', null, 0.62), -24, { a: { f0: 400, f1: 900, d: 0.08 } });

shot('a_pud', CA, (S, t) => {
  const nv = S.c('never', 1.84), su = S.c('sus', 4.24);
  crowd(S, { close: true });
  youSit(S, { face: t < nv ? 'tender' : 'happy', pose: t < 1.4 ? 'reach' : 'table', headYaw: -0.4, look: { x: -0.5, y: 0 } });
  theoSit(S, { face: t < su ? 'surprised' : 'confused', lids: t > su ? 0.45 : undefined, headYaw: 0.4, look: { x: t > su ? 0.7 : 0, y: t > su ? 0 : 0.5 }, headPitch: t < su ? 0.25 : 0 });
  const k = E.io2(clamp((t - 0.2) / 1.2)); place(CA.scene, CA.pud, [lerp(-0.3, 0.25, k), 0.745, lerp(0.05, -0.02, k)]);
  return C(S, { p: [0.0, 1.35, 1.9], p2: [0.05, 1.3, 1.65], l: [0.0, 0.95, -0.25], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nv = S.c('never', 1.84), su = S.c('sus', 4.24);
  const p = toScreen([0.25, 0.8, -0.02]); ring(ctx, p.x, p.y, 90, 60, (t - 1.2) / 0.5);
  tag(ctx, 380, 280, 'Never', 'fact', tagIn(t, nv + 0.1), { rot: -0.05 });
  tag(ctx, 1460, 280, 'Suspicious', 'problem', tagIn(t, su + 0.15), { rot: 0.05 });
} });
sfx('rustle', at('a_pud', null, 0.3), -28, { a: { d: 0.8 } });

// ---------------------------------------------------------------- the long way home (street, a small park at the far left)
const park = new THREE.Group(); SN.scene.add(park);
park.add(W3.at(box(6.0, 0.04, 3.0, mat('#ffffff', 0.95, { map: W3.T2.carpet('#6f9f52') }), 0.01), -17.0, 0.16, -2.1));
{ const r = mulberry(91); for (let i = 0; i < 5; i++) { const x = -19.4 + i * 1.2 + r() * 0.3, z = -2.6 + r() * 0.6; park.add(W3.at(cyl(0.09, 0.12, 1.6, mat('#6b4a32', 0.8), 8), x, 0.96, z)); const c = sph(0.75 + r() * 0.2, mat(['#4f8a4a', '#5f9a52', '#3f7a42'][i % 3], 0.85), 16, 12); c.position.set(x, 2.1 + r() * 0.2, z); park.add(c); } }
park.add(W3.at(box(1.6, 0.06, 0.4, mat('#8a5a3a', 0.6), 0.01), -16.0, 0.6, -1.5)); for (const x of [-16.7, -15.3]) park.add(W3.at(box(0.06, 0.45, 0.4, mat('#3a3f48', 0.5), 0.01), x, 0.37, -1.5));
const theoWalk = (S, x0, dir, o = {}) => { SN.theo.root.visible = true; SN.theo.set({ pos: [x0 + dir * S.t * 0.45, 0.14, -0.7], ry: dir * Math.PI / 2, T: S.T, walk: S.t * 7, face: 'tender', headPitch: 0.2, pose: 'down', ...o }); };

shot('a_long', SN, (S, t) => {
  const pk = S.c('park', 2.67), sh = S.c('shops', 4.01);
  if (t < sh - 0.1) {
    theoWalk(S, -18.2, 1);
    const x = -18.2 + t * 0.45;
    return C(S, { p: [x + 2.4, 1.5, 2.9], l: [x, 1.05, -1.0], f: 38 });
  }
  theoWalk(S, -1.6 - sh * 0.45, 1);
  const x = -1.6 + (t - sh) * 0.45;
  return C(S, { p: [x + 2.0, 1.45, 2.6], l: [x - 0.2, 1.1, -1.2], f: 38 });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  tag(ctx, 380, 280, 'The long way', 'time', tagIn(t, 0.5), { rot: -0.05 });
  if (t < S.c('shops', 4.01) - 0.1) tag(ctx, 1460, 640, 'Past the park', 'fact', tagIn(t, S.c('park', 2.67)), { rot: 0.04 });
  else tag(ctx, 1460, 640, 'Past the shops', 'fact', tagIn(t, S.c('shops', 4.01)), { rot: 0.04 });
} });
for (let i = 0; i < 6; i++) sfx('footstep', at('a_long', null, 0.4 + i * 0.75), -33, { seed: 900 + i });

shot('a_door', SN, (S, t) => {
  const tw = S.c('twice', 2.57);
  const x = t < tw - 0.2 ? lerp(4.8, 8.2, clamp(t / (tw - 0.2))) : lerp(8.2, 5.0, clamp((t - tw + 0.2) / (S.dur - tw + 0.2)));
  const dir = t < tw - 0.2 ? 1 : -1;
  SN.theo.root.visible = true; SN.theo.set({ pos: [x, 0.14, -1.6], ry: dir * Math.PI / 2, T: S.T, walk: t * 7, face: 'tender', headPitch: 0.15, headYaw: dir * Math.abs(x - 6.6) < 0.8 ? 0 : 0, pose: 'down' });
  return C(S, { p: [6.6, 1.5, 3.4], p2: [6.6, 1.45, 3.1], l: [6.6, 1.1, -2.2], f: 40 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const tw = S.c('twice', 2.57), d = toScreen([6.6, 2.3, -2.9]);
  tag(ctx, d.x + 120, d.y - 60, 'His front door', 'fact', tagIn(t, 0.4), { rot: 0.05 });
  F.tally(ctx, 380, 300, t > tw ? 2 : t > 1.0 ? 1 : 0, 1);
  tag(ctx, 420, 420, 'Twice', 'problem', tagIn(t, tw + 0.1), { rot: -0.04 });
} });
sfx('scribble', at('a_door', null, 1.0), -30, { a: { d: 0.12 } }); sfx('scribble', at('a_door', 'twice', 0), -30, { a: { d: 0.12 }, seed: 3 });

shot('a_ready', SN, (S, t) => {
  SN.theo.root.visible = true; SN.theo.set({ pos: [6.6, 0.14, -1.55], ry: Math.PI, T: S.T, face: 'sad', headPitch: 0.1, pose: 'down' });
  return C(S, { p: [8.6, 1.3, 2.2], p2: [8.4, 1.32, 2.4], l: [6.6, 1.1, -2.0], f: 36 });
}, { trans: DISS(0.4), vig: 0.6, grade: 'memory', gamt: 0.2 });
