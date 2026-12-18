// AGE 15: the breaking point (it all catches up: every twist and knock, the ankle that never asks you to rest,
// bones that heal the way you leave them, the Charcot joint, the ankle in the park), the answer (what breaks first is
// the warning), the good news (the Nav1.7 painkiller hunt), the stubbed toe, and the Christmas Eve tease.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk, angTo } from '../common.js';
import { FI, LV, LB, SH, SOFA_SEAT } from './world.js';
import { AGE, pose, ankle, faceCam, SHX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, alarmLamp, ankleXray, board, label, nerve, INK, RED, BLUE, GREEN, AMBER, CREAM } from './pfx.js';
import { headTop, headAt, sparkles } from './zfx.js';
import { P0, park, team, teen, bigWords, burst, rewind } from './s1_open.js';
import { gateBoard } from './s4_gene.js';
import { lanesBoard } from './s2_baby.js';

const scr = (v) => toScreen(v);
const darkBg = (ctx, a = 0.5) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const tw = (id, w, n = 0) => atW(id, w, n) - START(id);
const shoeAt = (P = FI.you, side = 1) => { P.root.updateMatrixWorld(true); return toScreen(worldOf(P.legs[side].shoe)); };

// ======================================================================= AGE 15: the breaking point
shot('j_label', FI, (S, t) => {
  park(S); team(S, 'play', P0, 6);
  teen(S, { pos: [P0[0] - 1.2, 0, P0[2] + 1.0], ry: 0.5, pose: 'relax', face: 'determined' });
  return C(S, { p: [P0[0] + 2.2, 1.5, P0[2] + 5.2], p2: [P0[0] + 1.9, 1.45, P0[2] + 4.7], l: [P0[0] - 1.0, 0.9, P0[2] - 1.0], f: 34, dof: [0.003, 0.006] });
}, { trans: FADE(0.4), grade: 'day', over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'AGE 15', 'the breaking point', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('j_label', null, 0.15), -24, { seed: 301 }); sfx('thump', at('j_label', 'break', 0.0), -24, { a: { f0: 90, f1: 45, d: 0.3, click_amt: 0.3 } });

// it all catches up: every time you land badly, you keep going
shot('j_catch', FI, (S, t) => {
  const ld = S.c('land', 2.7);
  park(S); team(S, 'play', P0, 6);
  // a jump and a bad landing at 'land', then straight back to running
  const A = [P0[0] - 2.2, 0, P0[2] + 1.6], B = [P0[0] + 2.6, 0, P0[2] - 1.2];
  const w = walk(t, 0, S.dur, A, B, 13), jump = clamp(1 - Math.abs(t - ld + 0.25) / 0.3);
  const roll = t > ld - 0.05 ? clamp(1 - (t - ld) / 0.5) : 0;
  pose(FI.you, AGE.teen, { pos: [w.pos[0], Math.sin(jump * Math.PI / 2) * 0.35, w.pos[2]], ry: w.ry, walk: w.walk, T: S.T, pose: jump > 0.2 ? 'cheer' : 'relax', face: 'happy', leanZ: roll * 0.2 });
  if (roll > 0) ankle(FI.you, roll * 0.9, 1);
  return C(S, { p: [P0[0] + 0.4, 1.0, P0[2] + 5.0], p2: [P0[0] + 0.8, 1.0, P0[2] + 4.6], l: [w.pos[0], 0.7, w.pos[2]], f: 34, dof: [0.004, 0.008] });
}, { trans: WHIP(1), grade: 'day', over: (ctx, S, t) => {
  const ld = S.c('land', 2.7);
  tag(ctx, 380, 260, 'It all catches up', 'problem', tagIn(t, 0.5), { rot: -0.04 });
  if (t > ld - 0.05 && t < ld + 1.2) { const s = shoeAt(); ring(ctx, s.x, s.y, 80, 50, (t - ld) / 0.3, RED); F.flash(ctx, clamp(1 - (t - ld) / 0.18) * 0.35); }
  if (t > ld + 0.8) tag(ctx, 1460, 260, 'Keep going', 'fact', tagIn(t, ld + 0.8), { rot: 0.04 });
} });
sfx('thump', at('j_catch', 'land', 0.0), -24, { a: { f0: 140, f1: 60, d: 0.2, click_amt: 0.5 } }); sfx('crackle', at('j_catch', 'land', 0.02), -31, { a: { dur: 0.25 } });
for (let i = 0; i < 6; i++) sfx('footstep', at('j_catch', null, 0.3 + i * 0.42), -34, { a: { surface: 'grass' }, seed: 310 + i });

// every twist, every knock, every jump off a wall: a tally that keeps climbing
const EVERY = [['start', 0.15, 'a twist', (c) => { c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -90); c.lineTo(-10, 10); c.stroke(); c.fillStyle = '#C8643C'; c.save(); c.translate(-6, 30); c.rotate(-0.9); rr(c, -20, -18, 110, 40, 14); c.fill(); c.restore(); c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.arc(-6, 20, 46, -0.4, 1.6); c.stroke(); }],
  ['knock', 1.2, 'a knock', (c) => { c.fillStyle = '#8a8e96'; c.fillRect(40, -100, 40, 200); c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, -60); c.lineTo(-10, 0); c.lineTo(-80, 70); c.stroke(); c.fillStyle = '#FFD23F'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? 10 : 24; c.lineTo(15 + Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }],
  ['wall', 2.3, 'a jump off a wall', (c) => { c.fillStyle = '#b5654a'; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) c.fillRect(-120 + i * 52 + (j % 2) * 26, -20 + j * 28, 48, 24); c.strokeStyle = INK; c.lineWidth = 5; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(-60, -40); c.quadraticCurveTo(20, -120, 90, 90); c.stroke(); c.setLineDash([]); c.fillStyle = INK; c.beginPath(); c.arc(90, 90, 10, 0, TAU); c.fill(); }]];
shot('j_every', FI, (S, t) => {
  park(S); team(S, 'play', P0, 6); teen(S, { pos: [P0[0], 0, P0[2]], ry: 0.4, pose: 'relax', face: 'happy' });
  return C(S, { p: [P0[0] + 1.5, 1.4, P0[2] + 3.5], l: [P0[0], 0.9, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.25), grade: 'day', over: (ctx, S, t) => {
  darkBg(ctx, 0.55);
  let n = 0;
  EVERY.forEach(([c, fb, name, fn], i) => { const tt = i === 0 ? fb : S.c(c, fb); if (t > tt) n++;
    F.sketch(ctx, 400 + i * 560, 500, 460, 380, (i - 1) * 0.05, (t - tt + 0.1) / 0.5, (cc, w, h, k) => { cc.save(); cc.translate(0, -20); cc.scale(1.3, 1.3); cc.globalAlpha = clamp(k * 2); fn(cc); cc.restore(); }, name); });
  // the tally under them: small marks piling up faster and faster
  const marks = Math.floor(Math.pow(clamp(t / S.dur), 1.6) * 60) + n * 3;
  ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < marks; i++) { const g = Math.floor(i / 5), k = i % 5, x = 300 + (g % 12) * 110 + k * 16, y = 820 + Math.floor(g / 12) * 70; if (k === 4) { ctx.beginPath(); ctx.moveTo(x - 72, y + 22); ctx.lineTo(x - 4, y - 22); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x, y + 26); ctx.stroke(); } }
  ctx.restore();
} });
for (const [c, fb] of EVERY) sfx('thump', c === 'start' ? at('j_every', null, 0.15) : at('j_every', c, -0.05), -27, { a: { f0: 160, f1: 70, d: 0.12, click_amt: 0.5 } });

// a normal ankle would beg you to rest; yours never asks
function ankleCard(c, w, h, k, begging) {
  c.save(); c.translate(-20, 20);
  c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#e8c4a8'; c.beginPath(); c.moveTo(-40, -130); c.lineTo(10, -130); c.lineTo(14, 20); c.quadraticCurveTo(20, 50, 110, 60); c.lineTo(110, 95); c.lineTo(-50, 95); c.quadraticCurveTo(-60, 40, -40, 10); c.closePath(); c.fill(); c.stroke();
  if (begging) { const p = 0.5 + 0.5 * Math.sin(k * 30); c.fillStyle = `rgba(201,71,58,${0.25 + 0.35 * p})`; c.beginPath(); c.arc(-14, 30, 46 + p * 8, 0, TAU); c.fill(); }
  c.restore();
}
shot('j_beg', FI, (S, t) => {
  park(S); teen(S, { pos: [P0[0], 0, P0[2]], ry: 0.4, pose: 'relax', face: 'happy' });
  return C(S, { p: [P0[0] + 1.5, 1.2, P0[2] + 2.5], l: [P0[0], 0.6, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: WHIP(-1), grade: 'day', over: (ctx, S, t) => {
  const as = S.c('asks', 2.8);
  darkBg(ctx, 0.55);
  F.sketch(ctx, 560, 520, 560, 520, -0.04, (t - 0.1) / 0.5, (c, w, h, k) => ankleCard(c, w, h, S.T, true), 'a normal ankle');
  if (t > 0.6) F.bubbleAt(ctx, { x: 640, y: 300 }, (c, R) => { c.fillStyle = RED; c.font = `900 ${R * 0.36}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REST!', 0, -12); c.font = `700 ${R * 0.3}px Caveat`; c.fillText('please!', 0, 28); }, (t - 0.6) / 0.4, { r: 110, dx: 60, dy: -60 });
  F.sketch(ctx, 1360, 520, 560, 520, 0.04, (t - as + 0.5) / 0.5, (c, w, h, k) => ankleCard(c, w, h, S.T, false), 'yours');
  if (t > as) F.bubbleAt(ctx, { x: 1440, y: 300 }, (c, R) => { c.fillStyle = '#9aa3ad'; c.font = `900 ${R * 0.5}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('...', 0, -6); }, (t - as) / 0.4, { r: 100, dx: 60, dy: -60 });
} });
sfx('paper', at('j_beg', null, 0.1), -28, { seed: 321 }); sfx('pop', at('j_beg', null, 0.65), -28, { seed: 322 }); sfx('paper', at('j_beg', 'asks', -0.4), -28, { seed: 323 });

// a broken bone heals the way you leave it, and you never leave it alone
function boneHeal(ctx, x, y, p, o = {}) {
  if (!board(ctx, x, y, 1300, 640, p, { title: o.title ?? 'a broken bone, healing', fill: '#1b2530', tcol: '#9fd0ff' })) return;
  const bend = clamp(o.bend ?? 0), crack = clamp(o.crack ?? 1), knit = clamp(o.knit ?? 0);
  // a long bone, broken in the middle; the right half tilts by bend as it knits
  ctx.fillStyle = 'rgba(225,238,248,0.9)';
  const half = (sx, rot) => { ctx.save(); ctx.translate(sx * 8, 40); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(sx * 440, -38); ctx.quadraticCurveTo(sx * 520, -70, sx * 520, 0); ctx.quadraticCurveTo(sx * 520, 70, sx * 440, 38); ctx.lineTo(0, 38); ctx.closePath(); ctx.fill(); ctx.restore(); };
  half(-1, 0); half(1, -0.32 * bend);
  if (knit > 0) { ctx.save(); ctx.globalAlpha = knit * 0.9; ctx.beginPath(); ctx.ellipse(0, 40, 60, 62, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (crack > 0) { ctx.strokeStyle = '#0d1620'; ctx.lineWidth = 7; F.pathK(ctx, [[0, -2], [-14, 22], [10, 46], [-6, 78]], crack * (1 - knit * 0.8)); }
  if (o.fresh > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 6; const r = mulberry(4); for (let i = 0; i < 3; i++) { const cx = -300 + i * 300 + r() * 60, q = clamp(o.fresh * 3 - i); if (q > 0) F.pathK(ctx, [[cx, -36], [cx + 10, -6], [cx - 6, 10]], q); } }
  ctx.restore();
}
shot('j_heal', FI, (S, t) => {
  park(S); teen(S, { pos: [P0[0], 0, P0[2]], ry: 0.4, pose: 'relax', face: 'happy' });
  return C(S, { p: [P0[0] + 1.5, 1.2, P0[2] + 2.5], l: [P0[0], 0.6, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.3), grade: 'day', over: (ctx, S, t) => {
  const wy = S.c('way', 2.2), al = S.c('alone', 4.1);
  darkBg(ctx, 0.6);
  boneHeal(ctx, 960, 520, (t - 0.1) / 0.5, { crack: 1, knit: clamp((t - 0.8) / 1.2), bend: clamp((t - wy + 0.2) / 1.0), fresh: clamp((t - al) / 1.0) });
  if (t > wy) tag(ctx, 1280, 160, 'Heals the way you leave it', 'fact', tagIn(t, wy), { rot: 0.03 });
  if (t > al) tag(ctx, 960, 900, 'You never leave it alone', 'problem', tagIn(t, al), { rot: -0.03 });
} });
sfx('paper', at('j_heal', null, 0.15), -27, { seed: 331 }); for (let i = 0; i < 3; i++) sfx('crackle', at('j_heal', 'alone', 0.1 + i * 0.33), -32, { a: { dur: 0.15 } });

// doctors have a name for it: a Charcot joint. the bone crumbles at the edges, the joint loosens, it changes shape.
shot('j_name', FI, (S, t) => {
  park(S); teen(S, { pos: [P0[0], 0, P0[2]], ry: 0.4, pose: 'relax', face: 'neutral' });
  return C(S, { p: [P0[0] + 1.5, 1.2, P0[2] + 2.5], l: [P0[0], 0.6, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: WHIP(1), grade: 'day', over: (ctx, S, t) => {
  const ch = S.c('charcot', 4.7);
  darkBg(ctx, 0.62);
  ankleXray(ctx, 620, 540, 1.3, (t - 0.1) / 0.4, { wear: clamp((t - 0.6) / 4) * 0.6 });
  label(ctx, 1380, 360, 'a joint worn down by', 54, '#fffdf7'); label(ctx, 1380, 430, 'injuries never felt', 54, '#fffdf7');
  if (t > ch - 0.1) { stamp(ctx, 1380, 640, 'CHARCOT JOINT', (t - ch + 0.1) / 0.35, '#FFD23F', -0.05, 1.05); label(ctx, 1380, 770, '(say it "shar-koh")', 44, '#c9b48a'); }
} });
sfx('thump', at('j_name', 'charcot', -0.05), -24, { a: { f0: 110, f1: 55, d: 0.2, click_amt: 0.5 } });

shot('j_bone', FI, (S, t) => {
  park(S); teen(S, { pos: [P0[0], 0, P0[2]], ry: 0.4, pose: 'relax', face: 'neutral' });
  return C(S, { p: [P0[0] + 1.5, 1.2, P0[2] + 2.5], l: [P0[0], 0.6, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.2), grade: 'day', over: (ctx, S, t) => {
  const lo = S.c('loosen', 2.3), sh = S.c('shape', 3.6);
  darkBg(ctx, 0.62);
  ankleXray(ctx, 760, 540, 1.45, 1, { wear: lerp(0.6, 1, E.io2(clamp(t / (sh + 1.2)))) });
  tag(ctx, 1460, 300, 'Edges crumble', 'problem', tagIn(t, 0.3), { rot: 0.04 });
  if (t > lo) tag(ctx, 1460, 420, 'Joint loosens', 'problem', tagIn(t, lo), { rot: -0.03 });
  if (t > sh) tag(ctx, 1460, 540, 'Changes shape', 'problem', tagIn(t, sh), { rot: 0.04 });
} });
for (const c of [null, 'loosen', 'shape']) sfx('crackle', at('j_bone', c, c ? 0 : 0.3), -32, { a: { dur: 0.3 } });

// expected to have at least one by their mid-teens: an age ruler
shot('j_mid', FI, (S, t) => {
  park(S); team(S, 'play', P0, 6); teen(S, { pos: [P0[0], 0, P0[2]], ry: 0.4, pose: 'relax', face: 'neutral' });
  return C(S, { p: [P0[0] + 2.2, 1.5, P0[2] + 4.5], l: [P0[0], 0.8, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.3), grade: 'day', over: (ctx, S, t) => {
  darkBg(ctx, 0.5);
  const x0 = 220, x1 = 1500, y = 640, k = E.out3(clamp((t - 0.2) / 1.2));
  ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, k), y); ctx.stroke();
  for (let a = 0; a <= 16; a++) { const x = lerp(x0, x1, a / 16); if (x > lerp(x0, x1, k) + 1) break; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y - (a % 5 ? 14 : 26)); ctx.lineTo(x, y + (a % 5 ? 14 : 26)); ctx.stroke(); if (a % 5 === 0 || a === 15) label(ctx, x, y + 80, String(a), 50, '#fffdf7', 'center', 'Montserrat', 800); }
  ctx.restore();
  const z = clamp((t - 1.3) / 0.6); if (z > 0) { const xa = lerp(x0, x1, 13 / 16), xb = lerp(x0, x1, 16 / 16); ctx.save(); ctx.globalAlpha = z * 0.85; ctx.fillStyle = RED; rr(ctx, xa, y - 60, (xb - xa) * z, 120, 16); ctx.fill(); ctx.restore(); label(ctx, (xa + xb) / 2, y - 90, 'mid-teens', 60, '#FFD23F'); }
  if (t > 1.9) tag(ctx, 420, 300, 'At least one Charcot joint', 'problem', tagIn(t, 1.9), { rot: -0.04 });
  label(ctx, 220, 760, 'age', 44, '#c9b48a', 'left');
} });
sfx('whoosh', at('j_mid', null, 0.2), -31, { a: { d: 0.9, lo: 300, hi: 1500, peak: 0.6 } }); sfx('thump', at('j_mid', null, 1.35), -27, { a: { f0: 100, f1: 50, d: 0.2 } });

// that ankle in the park, the one that bent the wrong way, was never just one injury
shot('j_park', FI, (S, t) => {
  const nv = S.c('never', 3.5);
  park(S); team(S, 'gasp', P0, 7, [[P0[0] + 0.9, P0[2] + 2.2, 1.6]]);
  teen(S, { pose: 'cheer', face: 'laugh', headPitch: -0.05 }, 1);
  return C(S, { p: [P0[0] + 0.85, 0.55, P0[2] + 2.3], p2: [P0[0] + 0.8, 0.45, P0[2] + 2.0], l: [P0[0] + 0.05, 0.35, P0[2]], f: 34, dof: [0.006, 0.01] });
}, { trans: FADE(0.35), grade: 'memory', over: (ctx, S, t) => {
  const nv = S.c('never', 3.5);
  if (t < 0.6) rewind(ctx, 1 - t / 0.6, S.T);
  const s = shoeAt(); ring(ctx, s.x, s.y, 110, 70, (t - 0.6) / 0.4, RED);
  tag(ctx, 380, 260, 'That ankle in the park', 'time', tagIn(t, 0.7), { rot: -0.04 });
  if (t > nv - 0.2) burst(ctx, 1380, 320, '1 injury', (t - nv + 0.2) / 0.4, clamp((t - nv) / 0.4));
} });
sfx('whoosh', at('j_park', null, 0.0), -28, { a: { d: 0.5, lo: 300, hi: 1500, peak: 0.3 } }); sfx('scribble', at('j_park', 'never', 0.05), -28, { seed: 341 });

// hundreds of small ones, stacked up over years
shot('j_stack', FI, (S, t) => {
  park(S); teen(S, { pose: 'cheer', face: 'laugh' }, 1);
  return C(S, { p: [P0[0] + 0.85, 0.55, P0[2] + 2.3], l: [P0[0] + 0.05, 0.35, P0[2]], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.2), grade: 'memory', over: (ctx, S, t) => {
  const yr = S.c('years', 1.8);
  darkBg(ctx, 0.6);
  // tiny crack marks raining down into a stack that grows, years along the bottom
  const r = mulberry(17), n = Math.floor(E.in2(clamp(t / (S.dur - 0.4))) * 320);
  ctx.save(); ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const col = Math.floor(r() * 14), x = 300 + col * 95 + r() * 60, row = Math.floor(i / 14), y = 780 - row * 22 - r() * 8; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 6, y); ctx.lineTo(x - 4, y + 9); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(280, 815); ctx.lineTo(1660, 815); ctx.stroke(); ctx.restore();
  if (t > yr - 0.3) { for (const [a, x] of [[2, 330], [7, 800], [10, 1090], [15, 1560]]) label(ctx, x, 875, 'age ' + a, 44, '#fffdf7', 'center', 'Montserrat', 700); }
  label(ctx, 960, 260, 'hundreds of small injuries', 80, '#FFD23F');
} });
for (let i = 0; i < 8; i++) sfx('click', at('j_stack', null, 0.3 + i * 0.4), -34 + i, { a: { f: 900 + i * 120, d: 0.015, noise: 0.9 } });

// ======================================================================= the answer: what breaks first?
shot('f_what', FI, (S, t) => {
  park(S); teen(S, { pose: 'relax', face: 'neutral' }, 0);
  return C(S, { p: [P0[0] + 0.3, 1.5, P0[2] + 2.2], p2: [P0[0] + 0.25, 1.48, P0[2] + 1.9], l: [P0[0] - 0.55, 1.4, P0[2]], f: 40, dof: [0.02, 0.02] });
}, { trans: FADE(0.3), grade: 'tension', gamt: 0.7, over: (ctx, S, t) => {
  darkBg(ctx, 0.55);
  bigWords(ctx, [['WHAT BREAKS', '#fffdf7', 150], ['FIRST?', '#FFD23F', 190]], (t - 0.55) / 0.4, 150, 440);
} });
sfx('whoosh', at('f_what', null, 0.0), -30, { a: { d: 0.6, lo: 200, hi: 1200, peak: 0.8 } }); sfx('thump', at('f_what', 'first', 0.0), -22, { a: { f0: 70, f1: 35, d: 0.5 } });

const NOT = [['start', 0.2, 'BONES'], ['joints', 1.4, 'JOINTS']];
shot('f_not', LV, (S, t) => {
  LV.mood('eve'); return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.9, -0.1], f: 34, dof: [0.03, 0.03] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wn = S.c('warning', 3.0);
  darkBg(ctx, 0.6);
  NOT.forEach(([c, fb, w], i) => { const tt = i === 0 ? fb : S.c(c, fb), x = 420, y = 330 + i * 200;
    if (t < tt) return; const k = E.outBack(clamp((t - tt) / 0.3)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); label(ctx, 0, 30, w, 96, '#fffdf7', 'center', 'Montserrat', 900); ctx.restore();
    F.cross(ctx, x, y, 120, (t - tt - 0.35) / 0.3); });
  if (t > wn - 0.2) { alarmLamp(ctx, 1320, 470, 1.5, (t - wn + 0.2) / 0.4, { on: 0, plug: 0, T: S.T }); label(ctx, 1320, 830, 'THE WARNING', 84, '#FFD23F', 'center', 'Montserrat', 900); }
} });
sfx('scribble', at('f_not', null, 0.55), -28, { seed: 351 }); sfx('scribble', at('f_not', 'joints', 0.35), -28, { seed: 352 }); sfx('thump', at('f_not', 'warning', -0.1), -23, { a: { f0: 90, f1: 45, d: 0.35, click_amt: 0.3 } });

// everything else just follows: dominoes
shot('f_follows', LV, (S, t) => {
  LV.mood('eve'); return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.9, -0.1], f: 34, dof: [0.03, 0.03] });
}, { trans: DISS(0.15), over: (ctx, S, t) => {
  darkBg(ctx, 0.6);
  const names = ['warning', 'skin', 'bones', 'joints', 'eyes', 'teeth'];
  names.forEach((n, i) => { const x = 360 + i * 240, tt = 0.15 + i * 0.16, a = E.in2(clamp((t - tt) / 0.22)) * 1.15;
    ctx.save(); ctx.translate(x + 50, 760); ctx.rotate(a); ctx.fillStyle = i === 0 ? '#C9473A' : '#fbf8f1'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -50, -300, 100, 300, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = i === 0 ? '#fff' : INK; ctx.font = '800 34px Montserrat'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(0, -150); ctx.rotate(-Math.PI / 2); ctx.fillText(n.toUpperCase(), 0, 12); ctx.restore(); ctx.restore(); });
} });
for (let i = 0; i < 6; i++) sfx('click', at('f_follows', null, 0.33 + i * 0.16), -27, { a: { f: 500 + i * 40, d: 0.03 } });

// ======================================================================= the good news: copying your broken gate on purpose
shot('f_news', LB, (S, t) => {
  const cp = S.c('copy', 2.3);
  pose(LB.scientist, LB.scientist.baseScale, { pos: [1.45, 0, 0.42], ry: 2.54, T: S.T, pose: t > cp ? 'point' : 'type', face: t > cp ? 'happy' : 'determined', headPitch: 0.15 });
  return C(S, { p: [2.75, 1.55, 1.25], p2: [2.6, 1.5, 1.0], l: [1.9, 1.05, -0.3], f: 34, dof: [0.004, 0.008] });
}, { trans: FADE(0.4), grade: 'payoff', gamt: 0.5, over: (ctx, S, t) => {
  const cp = S.c('copy', 2.3);
  tag(ctx, 380, 260, 'Some good news', 'fact', tagIn(t, 0.4), { rot: -0.04 });
  if (t < cp - 0.1) F.bigNum(ctx, 1500, 300, 'since 2006', (t - 1.0) / 0.4, '#FFD23F', 90, 0.04);
  if (t > cp - 0.2) { darkBg(ctx, 0.55 * clamp((t - cp + 0.2) / 0.3)); gateBoard(ctx, S, t, { p: (t - cp + 0.1) / 0.5, title: 'copy the broken gate... on purpose', open: 0, broken: true, lock: clamp((t - cp - 1.0) / 0.5), name: 1 }); }
} });
sfx('twinkle', at('f_news', null, 0.4), -30, { seed: 361 }); sfx('paper', at('f_news', 'copy', -0.1), -27, { seed: 362 }); sfx('click', at('f_news', 'copy', 1.0), -27, { a: { f: 700, d: 0.04 } });

// a painkiller that switches Nav1.7 off in everyone else
function capsule(ctx, x, y, s, p, rot = -0.4) {
  if (p <= 0) return; const k = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.fillStyle = '#fbf8f1'; rr(ctx, -150, -60, 300, 120, 60); ctx.fill(); ctx.fillStyle = '#4F86C6'; ctx.save(); ctx.beginPath(); ctx.rect(0, -70, 160, 140); ctx.clip(); rr(ctx, -150, -60, 300, 120, 60); ctx.fill(); ctx.restore(); rr(ctx, -150, -60, 300, 120, 60); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 60); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; rr(ctx, -120, -42, 220, 16, 8); ctx.fill(); ctx.restore();
}
shot('f_pill', LB, (S, t) => {
  pose(LB.scientist, LB.scientist.baseScale, { pos: [1.45, 0, 0.42], ry: 2.54, T: S.T, pose: 'hold', face: 'happy', headPitch: 0.15 });
  return C(S, { p: [2.75, 1.55, 1.25], l: [1.9, 1.05, -0.3], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.3), grade: 'payoff', gamt: 0.5, over: (ctx, S, t) => {
  darkBg(ctx, 0.6);
  capsule(ctx, 560, 470, 1.3, (t - 0.1) / 0.4);
  label(ctx, 560, 720, 'a painkiller', 70, '#fffdf7', 'center', 'Montserrat', 900); label(ctx, 560, 790, 'that switches off Nav1.7', 52, '#FFD23F');
  // a crowd whose little alarm lamps go dark one by one
  const r = mulberry(23);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = 1100 + i * 150 + (j % 2) * 60, y = 330 + j * 150, d = 1.2 + (i + j * 5) * 0.12, off = t > d;
    head(ctx, x, y, 42, { face: off ? 'happy' : 'worried', T: S.T, seed: 40 + i + j * 5 });
    ctx.fillStyle = off ? '#5a5f66' : '#ff5a4a'; ctx.beginPath(); ctx.arc(x + 40, y - 40, 12, 0, TAU); ctx.fill(); }
  label(ctx, 1460, 960, 'for everyone else', 52, '#fffdf7');
} });
sfx('pop', at('f_pill', null, 0.15), -27, { seed: 371 }); for (let i = 0; i < 8; i++) sfx('click', at('f_pill', null, 1.2 + i * 0.3), -34, { a: { f: 1200 - i * 50, d: 0.015 } });

// nobody has fully cracked it yet; but the clue came from people like you
shot('f_yet', LB, (S, t) => {
  pose(LB.scientist, LB.scientist.baseScale, { pos: [1.45, 0, 0.42], ry: 2.54, T: S.T, pose: 'think', face: 'confused', headPitch: 0.1 });
  return C(S, { p: [2.75, 1.55, 1.25], l: [1.9, 1.05, -0.3], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.2), grade: 'payoff', gamt: 0.4, over: (ctx, S, t) => {
  const cl = S.c('clue', 2.4);
  darkBg(ctx, 0.6);
  capsule(ctx, 560, 470, 1.3, 1);
  stamp(ctx, 560, 470, 'NOT YET', (t - 0.4) / 0.35, RED, -0.12, 1.1);
  if (t > cl - 0.2) { const k = clamp((t - cl + 0.2) / 0.4);
    head(ctx, 1380, 470, 120 * E.outBack(k), { face: 'happy', T: S.T, seed: 3 });
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(1380, 470, 190, 0, TAU); ctx.stroke(); ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1515, 605); ctx.lineTo(1620, 710); ctx.stroke(); ctx.restore();
    label(ctx, 1380, 780, 'the clue: you', 70, '#FFD23F'); sparkles(ctx, 1380, 330, 1.2, (t - cl) / 0.6, 9); }
} });
sfx('thump', at('f_yet', null, 0.45), -25, { a: { f0: 120, f1: 60, d: 0.15, click_amt: 0.4 } }); sfx('twinkle', at('f_yet', 'clue', 0.0), -28, { seed: 381 });

// the stubbed toe: the sharp "ow", then the slow ache... maybe say thank you
const TOE_A = [-2.0, 0, 0.6], TOE_B = [-0.95, 0, 0.6];
shot('f_toe', LV, (S, t) => {
  const sp = S.c('sharp', 2.3), ac = S.c('ache', 4.2), th = S.c('thanks', 6.3);
  LV.mood('eve');
  const stub = sp - 0.35, w = walk(t, 0.2, stub, TOE_A, TOE_B, 10), hurt = t > stub, thank = t > th - 0.2;
  pose(LV.you, AGE.teen, { pos: w.pos, ry: thank ? lerp(Math.PI / 2, 0.15, E.io2(clamp((t - th + 0.2) / 0.5))) : Math.PI / 2, walk: w.walk, T: S.T, pose: !hurt ? 'relax' : thank ? 'hug' : t < ac ? 'cheeks' : 'facepalm', face: !hurt ? 'happy' : thank ? 'tender' : t < ac ? 'shocked' : 'sad',
    lean: hurt && !thank ? 0.12 : 0, bob: hurt && t < ac ? Math.abs(Math.sin(t * 9)) * 0.05 : 0, headPitch: hurt && !thank ? 0.3 : 0, look: { x: 0, y: hurt && !thank ? 0.5 : 0 } });
  if (hurt && t < ac) LV.you.legs[1].hip.rotation.x = -0.6;
  return C(S, { p: [-1.45, 1.05, 3.6], p2: [-1.25, 1.0, 3.3], l: [-1.15, 0.85, 0.3], f: 42, dof: [0.004, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const sp = S.c('sharp', 2.3), ac = S.c('ache', 4.2), th = S.c('thanks', 6.3), stub = sp - 0.35;
  if (t > stub && t < th - 0.3) { LV.you.root.updateMatrixWorld(true); const toe = scr(worldOf(LV.you.legs[1].shoe, [0, 0, 0.08])); F.flash(ctx, clamp(1 - (t - stub) / 0.18) * 0.3);
    if (t > sp - 0.1) burstText(ctx, toe.x + 160, toe.y - 260, 'OW!', (t - sp + 0.1) / 0.3);
    if (t > ac) { ctx.save(); ctx.globalAlpha = clamp((t - ac) / 0.4); for (let i = 0; i < 3; i++) { const ph = (S.T * 1.2 + i / 3) % 1; ctx.strokeStyle = `rgba(94,156,203,${1 - ph})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(toe.x, toe.y, 30 + ph * 90, 0, TAU); ctx.stroke(); } ctx.restore(); tag(ctx, 1460, 400, 'the slow ache', 'fact', tagIn(t, ac), { rot: -0.03 }); }
    if (t > sp) tag(ctx, 1460, 280, 'the sharp ow', 'problem', tagIn(t, sp), { rot: 0.04 }); }
  if (t > th - 0.2) { const h = headTop(LV.you, 0.2); sparkles(ctx, h.x, h.y, 1, (t - th) / 0.6, 11); tag(ctx, 1400, 230, 'Thank you', 'fact', tagIn(t, th), { rot: -0.02 }); }
} });
sfx('footstep', at('f_toe', null, 0.5), -33, { a: { surface: 'wood' }, seed: 391 }); sfx('footstep', at('f_toe', null, 1.0), -33, { a: { surface: 'wood' }, seed: 392 });
sfx('thump', at('f_toe', 'sharp', -0.35), -22, { a: { f0: 180, f1: 80, d: 0.12, click_amt: 0.8 } }); sfx('twinkle', at('f_toe', 'thanks', 0.0), -29, { seed: 393 });
function burstText(ctx, x, y, text, p) { if (p <= 0) return; const k = E.outBack(clamp(p / 0.6)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.08);
  ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 90 : 140; ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = RED; ctx.font = '900 92px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }

// that's your alarm, and it's working
shot('f_alarm', LV, (S, t) => {
  LV.mood('eve'); pose(LV.you, AGE.teen, { pos: TOE_B, ry: Math.PI / 2 - 0.5, T: S.T, pose: 'relax', face: 'tender', headPitch: 0.05 });
  return C(S, { p: [-1.45, 1.05, 3.6], l: [-1.15, 0.85, 0.3], f: 42, dof: [0.02, 0.02] });
}, { trans: DISS(0.25), grade: 'payoff', gamt: 0.6, over: (ctx, S, t) => {
  const wk = S.c('working', 1.4);
  darkBg(ctx, 0.5);
  alarmLamp(ctx, 960, 470, 1.7, (t - 0.05) / 0.4, { on: t > wk - 0.1 ? 1 : 0.15, plug: 1, T: S.T, label: 'PAIN' });
  if (t > wk) label(ctx, 960, 900, "it's working", 90, '#FFD23F');
} });
sfx('click', at('f_alarm', 'working', -0.1), -24, { a: { f: 1000, d: 0.05 } }); sfx('beep', at('f_alarm', 'working', 0.0), -28, { a: { f: 880, d: 0.4 } });

// ======================================================================= the tease: Christmas Eve, every card machine says DECLINED
const YOU_TILL = [1.0, 0, -0.45], KEEP = [2.35, 0, -0.85];
function shop(S, o = {}) {
  SHX.lights.visible = true;
  SH.queue.forEach((k, i) => { const p = [0.95 - (i % 2) * 0.35, 0, 0.25 + i * 0.42]; pose(k, k.baseScale * (i % 3 ? 1.12 : 1.18), { pos: p, ry: Math.PI / 2 + 0.25, T: S.T + i, pose: i % 3 === 0 ? 'hold' : 'relax', face: o.qFace || (i % 2 ? 'happy' : 'talk'), talk: !o.qFace && i % 2 === 0 }); });
  pose(SH.keeper, SH.keeper.baseScale, { pos: KEEP, ry: -Math.PI / 2 + 0.2, T: S.T, pose: 'table', face: o.keepFace || 'happy' });
  pose(SH.you, AGE.teen, { pos: YOU_TILL, ry: Math.PI / 2 - 0.1, T: S.T, pose: o.youPose || 'hold', face: o.youFace || 'happy', headPitch: 0.15 });
}
shot('n_xmas', SH, (S, t) => {
  shop(S);
  return C(S, { p: [-0.6, 1.7, 3.6], p2: [-0.3, 1.6, 3.1], l: [1.3, 1.0, -0.5], f: 32, dof: [0.003, 0.006] });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  const sp = S.c('shops', 2.6);
  tag(ctx, 380, 240, 'Next video: Wednesday', 'time', tagIn(t, 0.3), { rot: -0.04 });
  tag(ctx, 380, 350, 'Christmas Eve', 'time', tagIn(t, 0.9), { rot: 0.03 });
  if (t > sp) tag(ctx, 1460, 260, 'Packed', 'fact', tagIn(t, sp), { rot: 0.04 });
} });
sfx('twinkle', at('n_xmas', null, 0.2), -30, { seed: 401 }); sfx('crackle', at('n_xmas', null, 0.5), -40, { a: { dur: 3.0 } });

// you tap your card... every card machine in Britain says the same word
function machine2d(ctx, x, y, s, declined, p) {
  if (p <= 0) return; const k = E.outBack(clamp(p / 0.35));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.fillStyle = '#2a2d33'; rr(ctx, -60, -110, 120, 220, 20); ctx.fill();
  ctx.fillStyle = declined ? '#3a0f12' : '#0f2a1f'; rr(ctx, -46, -94, 92, 76, 8); ctx.fill();
  ctx.fillStyle = declined ? '#ff6a5a' : '#7dff9a'; ctx.font = `900 ${declined ? 17 : 22}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(declined ? 'DECLINED' : 'TAP', 0, -56);
  ctx.fillStyle = '#d8d4cc'; for (let i = 0; i < 12; i++) { rr(ctx, -38 + (i % 3) * 28, -4 + Math.floor(i / 3) * 26, 20, 16, 4); ctx.fill(); }
  ctx.restore();
}
shot('n_tap', SH, (S, t) => {
  const ev = S.c('every', 2.0), dc = S.c('declined', 6.0);
  shop(S, { youPose: { l: [0.1, 0.05, -0.2], r: [0.2, -1.2, -0.5] }, youFace: t > dc ? 'shocked' : 'happy', qFace: t > dc ? 'shocked' : undefined, keepFace: t > dc ? 'shocked' : 'happy' });
  SHX.setScreen(t > dc - 0.05 ? 'declined' : 'tap');
  SH.you.root.updateMatrixWorld(true);
  const m = [1.42, 0.98, -0.2];
  if (t < ev) return C(S, { p: [m[0] - 0.55, m[1] + 0.25, m[2] + 0.75], p2: [m[0] - 0.45, m[1] + 0.2, m[2] + 0.6], l: [m[0], m[1] + 0.02, m[2]], f: 38, dof: [0.008, 0.012] });
  return C(S, { p: [m[0] - 0.5, m[1] + 0.22, m[2] + 0.62], l: [m[0], m[1] + 0.02, m[2]], f: 40, dof: [0.008, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ev = S.c('every', 2.0), dc = S.c('declined', 6.0);
  if (t > 0.6 && t < ev) tag(ctx, 380, 260, 'Tap', 'fact', tagIn(t, 0.6), { rot: -0.04 });
  // the montage: card machines filling the screen, all over the country
  if (t > ev) {
    const k = clamp((t - ev) / 2.6), n = Math.floor(E.out2(k) * 40);
    darkBg(ctx, 0.45 * clamp((t - ev) / 0.4));
    const r = mulberry(61);
    for (let i = 0; i < 40; i++) { const x = 120 + (i % 10) * 186 + (r() - 0.5) * 40, y = 170 + Math.floor(i / 10) * 250 + (r() - 0.5) * 30; if (i >= n) continue;
      machine2d(ctx, x, y, 0.85, t > dc + i * 0.012, (t - ev - i * 0.06) / 0.3); }
    if (t > dc) { grade(ctx, 'tension', clamp((t - dc) / 0.3) * 0.7); stamp(ctx, 960, 520, 'DECLINED', (t - dc - 0.3) / 0.35, '#ff5a4a', -0.06, 2.0); }
  }
  if (t > dc + 1.6) { const k = clamp((t - dc - 1.6) / 0.5); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(16,10,6,0.82)'; rr(ctx, 140, 790, 1640, 150, 22); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; label(ctx, 960, 852, 'What breaks first if every card payment stopped on Christmas Eve?', 42, '#fffdf7', 'center', 'Montserrat', 800); label(ctx, 960, 912, 'New video on Wednesday', 46, '#FFD23F'); ctx.restore(); }
} });
sfx('beep', at('n_tap', null, 0.9), -28, { a: { f: 1800, d: 0.09 } });
for (let i = 0; i < 12; i++) sfx('beep', at('n_tap', 'every', 0.2 + i * 0.25), -36 + (i % 3), { a: { f: 1700 + (i % 4) * 90, d: 0.05 } });
sfx('thump', at('n_tap', 'declined', 0.0), -21, { a: { f0: 70, f1: 32, d: 0.6, click_amt: 0.4 } });
for (let i = 0; i < 3; i++) sfx('beep', at('n_tap', 'declined', 0.15 + i * 0.22), -27, { a: { f: 420, d: 0.16 } });
sfx('whoosh', at('n_tap', 'declined', 2.0), -31, { a: { d: 1.4, lo: 200, hi: 900, peak: 0.4 } });
