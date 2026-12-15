// THE WALK TO SCHOOL: a hundred radios (bus stop, bus driver, chips, an old argument, one song).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { SN } from './world.js';
import { headTop, headAt, think } from './s1_open.js';
import * as F from './fx2d.js';

const Q = SN.q;
// a person strolling along the pavement (x moves with time), z lane, dir +1 right / -1 left
function stroll(P, S, x0, z, dir, speed = 0.55, o = {}) {
  P.root.visible = true;
  P.set({ pos: [x0 + dir * S.t * speed, 0.14, z], ry: dir * Math.PI / 2, T: S.T, walk: S.t * 9 * speed / 0.55 + (o.ph || 0), face: 'neutral', ...o });
}
const youWalk = (S, x0, z, o = {}) => stroll(SN.you, S, x0, z, 1, 0.6, { face: 'worried', ...o });

shot('w_radios', SN, (S, t) => {
  const h = S.c('hundred', 1.2);
  youWalk(S, -2.2, -0.35, { face: t < h ? 'neutral' : 'worried', headYaw: Math.sin(t * 2.2) * 0.5 });
  stroll(Q[0], S, 1.2, -1.1, -1); stroll(Q[1], S, 2.4, -1.6, -1, 0.5, { ph: 1 }); stroll(Q[3], S, -4.2, -1.3, 1, 0.5, { ph: 2 }); stroll(Q[5], S, 3.6, -0.8, -1, 0.6, { ph: 3 });
  stroll(Q[6], S, -0.2, -2.0, -1, 0.4, { ph: 4 });
  const x = -2.2 + t * 0.6;
  return C(S, { p: [x + 1.6, 1.35, 2.4], l: [x + 0.2, 1.0, -0.6], f: 36 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const h = S.c('hundred', 1.2);
  [Q[0], Q[1], Q[3], Q[5], Q[6]].forEach((P, i) => { const p = headAt(P); F.swarm(ctx, t, p.x, p.y - 80, 4, (t - h + 0.4 - i * 0.08) / 0.9, 200 + i, 0.35); F.waves(ctx, t + i * 0.3, p.x + 40, p.y - 20, clamp((t - h) / 0.4) * 0.7, i % 2 ? 1 : -1); });
  F.noise(ctx, t, clamp((t - h) / 0.6) * 0.25, 9);
  tag(ctx, 330, 250, 'Walk to school', 'time', tagIn(t, 0.3), { rot: -0.05 });
} });
sfx('whoosh', at('w_radios', 'hundred', -0.2), -26, { a: { d: 0.6, lo: 500, hi: 5000 } });
for (let i = 0; i < 5; i++) sfx('pop', at('w_radios', 'hundred', i * 0.13), -32, { seed: 210 + i, pan: -0.6 + i * 0.3 });

// bus stop: a man thinking about a sandwich, a woman counting steps
const MAN = Q[2], WOM = Q[7];
shot('w_sandwich', SN, (S, t) => {
  const st = S.c('steps', 2.7);
  MAN.root.visible = true; MAN.set({ pos: [-6.75, 0.21, -2.45], ry: 0.1, seated: true, T: S.T, pose: 'table', face: 'happy', look: { x: 0.3, y: -0.3 }, headPitch: -0.05, headRoll: 0.08 });
  WOM.root.visible = true;
  const wx = lerp(-8.2, -6.0, clamp(t / S.dur)); WOM.set({ pos: [wx, 0.14, -0.95], ry: Math.PI / 2 - 0.35, T: S.T, walk: t * 10, face: 'determined', look: { x: 0, y: 0.4 }, headPitch: 0.25 });
  return C(S, { p: [-4.3, 1.4, 1.7], p2: [-4.5, 1.38, 1.45], l: [-6.4, 1.0, -1.6], f: 34, dof: [0.004, 0.006] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const st = S.c('steps', 2.7);
  think(ctx, MAN, '@sandwich', (t - 0.2) / 0.45, { dx: -240, dy: -40, r: 100 });
  think(ctx, WOM, (c, R) => { c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.5}px Montserrat`; c.fillText((4208 + Math.floor(Math.max(0, t - st) * 2.2)).toLocaleString('en-GB'), 0, -R * 0.1); c.font = `800 ${R * 0.2}px Montserrat`; c.fillText('STEPS', 0, R * 0.32); },
    (t - st) / 0.45, { dx: 230, dy: -30, r: 105 });
} });
sfx('pop', at('w_sandwich', null, 0.2), -28, { seed: 1 }); sfx('pop', at('w_sandwich', 'steps', 0), -28, { seed: 2 });
for (let i = 0; i < 4; i++) sfx('footstep', at('w_sandwich', null, 0.3 + i * 0.5), -32, { seed: 230 + i, a: { surface: 'tile' } });

// the bus driver
const DRV = SN.driver;
shot('w_bus', SN, (S, t) => {
  const n = S.c('612', 2.74);
  SN.bus.visible = true; SN.bus.position.set(-8.6 + Math.max(0, 1.2 - t) * 1.2, 0, 1.6);
  DRV.set({ pos: [3.62, 0.52, 0.45], ry: Math.PI / 2, seated: true, T: S.T, pose: 'table', face: t < n ? 'sleepy' : 'tender', lids: t < n ? 0.3 : undefined, headYaw: -0.55, look: { x: -0.4, y: 0 }, headRoll: 0.06 });
  MAN.root.visible = true; MAN.set({ pos: [-6.75, 0.21, -2.45], ry: 0.1, seated: true, T: S.T, pose: 'table', face: 'happy' });
  return C(S, { p: [-1.5, 1.85, 3.6], p2: [-1.75, 1.85, 3.3], l: [-4.9, 1.75, 1.85], f: 32, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const n = S.c('612', 2.74);
  think(ctx, DRV, (c, R) => {
    c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${R * 0.2}px Montserrat`; c.fillText('DAYS TO RETIRE', 0, -R * 0.3);
    c.font = `900 ${R * 0.56}px Montserrat`; c.fillStyle = t > n ? '#C9473A' : PAL.ink; c.fillText(t > n ? '612' : '613', 0, R * 0.12);
  }, (t - 0.3) / 0.45, { dx: 300, dy: -60, r: 125 });
} });
sfx('beep', at('w_bus', '612', 0), -30, { a: { f: 880, d: 0.06 } });

// two people holding hands, both thinking of chips
const AA = Q[9], BB = Q[8];
shot('w_hands', SN, (S, t) => {
  const sm = S.c('same', 2.31), ch = S.c('chips', 4.26);
  const z = lerp(-1.9, -0.9, clamp(t / S.dur)), x = 0.6;
  for (const [P, dx, side] of [[AA, -0.27, 1], [BB, 0.27, -1]]) {
    P.root.visible = true;
    P.set({ pos: [x + dx, 0.14, z], ry: 0, T: S.T, walk: t * 8, face: t < ch ? 'tender' : 'happy', pose: 'down', armsAdd: side > 0 ? { r: [0.55, -0.2, 0] } : { l: [0.55, -0.2, 0] }, headYaw: -side * 0.2, look: { x: -side * 0.3, y: 0 } });
  }
  return C(S, { p: [1.3, 1.45, 2.6], p2: [1.15, 1.42, 2.75], l: [0.6, 1.2, z], f: 34, dof: [0.004, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sm = S.c('same', 2.31), ch = S.c('chips', 4.26);
  const icon = t < ch ? '...' : '@chips';
  think(ctx, AA, icon, (t - sm) / 0.4, { dx: -230, dy: -40, r: 95, size: 60 });
  think(ctx, BB, icon, (t - sm) / 0.4, { dx: 230, dy: -40, r: 95, size: 60 });
  F.flash(ctx, t > ch ? (1 - (t - ch) / 0.25) * 0.4 : 0, '#fff6c8');
  tag(ctx, 960, 820, 'Same thought', 'fact', tagIn(t, ch + 0.2), { rot: -0.03 });
} });
sfx('pop', at('w_hands', 'chips', 0), -24, { seed: 5, pan: -0.3 }); sfx('pop', at('w_hands', 'chips', 0.01), -24, { seed: 6, pan: 0.3 });

// a man replaying an old argument (and winning it this time)
const ARG = Q[4];
shot('w_argue', SN, (S, t) => {
  const w = S.c('wins', 3.26);
  ARG.root.visible = true;
  const x = lerp(2.6, 1.2, clamp(t / S.dur));
  ARG.set({ pos: [x, 0.14, -1.2], ry: -Math.PI / 2 + 0.5, T: S.T, walk: t * 9, face: t < w ? 'determined' : 'smug', talk: t < w, pose: t < w ? (Math.floor(t * 2.2) % 2 ? 'point' : 'down') : 'cheer', pose2: 'down', mix: t < w ? 0 : 0.5,
    headYaw: t < w ? Math.sin(t * 5) * 0.2 : 0, headPitch: t < w ? 0 : -0.15 });
  return C(S, { p: [x - 1.6, 1.4, 1.1], l: [x - 0.1, 1.2, -1.2], f: 34, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const w = S.c('wins', 3.26);
  think(ctx, ARG, (c, R) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (t < w) { c.fillStyle = PAL.ink; c.font = `900 ${R * 0.26}px Nunito`; c.fillText('AND ANOTHER', 0, -R * 0.14); c.fillText('THING...', 0, R * 0.18); }
    else { c.fillStyle = '#4E9A62'; c.font = `900 ${R * 0.44}px Montserrat`; c.fillText('1 - 0', 0, 0); }
  }, (t - 0.2) / 0.45, { dx: 300, dy: -50, r: 115 });
  tag(ctx, 330, 250, '3 years ago', 'time', tagIn(t, 0.6), { rot: -0.05 });
  if (t > w) stamp(ctx, 1420, 640, 'HE WINS', (t - w - 0.1) / 0.45, PAL.green, -0.12, 0.85);
} });
sfx('thump', at('w_argue', 'wins', 0.12), -24, { a: { f0: 160, f1: 80, d: 0.12 } });

// everyone has the same song stuck in their head
shot('w_song', SN, (S, t) => {
  const ab = S.c('abs', 1.07), st = S.c('stuck', 2.76), bob = (i) => t > st ? Math.sin((t - st) * 7.5 + 0) * 0.12 : 0;
  const L = [[Q[0], -3.6, -1.0, 1], [Q[1], -2.0, -1.7, -1], [Q[3], -0.4, -0.75, 1], [Q[5], 1.4, -1.5, -1], [Q[6], 3.0, -0.95, 1], [WOM, 4.4, -1.8, -1], [ARG, -5.0, -1.4, 1], [AA, 2.2, -2.2, -1]];
  L.forEach(([P, x0, z, d], i) => stroll(P, S, x0, z, d, 0.45, { ph: i, headRoll: bob(i), face: t > st ? 'happy' : 'neutral' }));
  MAN.root.visible = true; MAN.set({ pos: [-6.75, 0.21, -2.45], ry: 0.1, seated: true, T: S.T, pose: 'table', face: 'happy', headRoll: bob(9) });
  youWalk(S, -1.4, -0.25, { headRoll: bob(10), face: t > st ? 'confused' : 'neutral' });
  return C(S, { p: [-0.6, 2.4, 6.4], p2: [-0.4, 2.3, 5.9], l: [-0.6, 1.0, -1.3], f: 36 });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const st = S.c('stuck', 2.76);
  [Q[0], Q[1], Q[3], Q[5], Q[6], WOM, ARG, AA, MAN, SN.you].forEach((P, i) => { const p = headTop(P, 0.2); F.notes(ctx, t + i * 0.2, p.x + 20, p.y, 3, 400 + i, clamp((t - st - i * 0.05) / 0.4), i % 2 ? 1 : -1); });
  tag(ctx, 1470, 250, 'Everybody', 'fact', tagIn(t, S.c('abs', 1.07)), { rot: 0.05 });
} });

shot('w_good', SN, (S, t) => {
  youWalk(S, -0.9, -0.3, { face: t < 0.6 ? 'confused' : 'sad', headRoll: Math.sin(t * 7.5) * 0.1, lids: 0.3, headYaw: -0.55 });
  const x = -0.9 + t * 0.6;
  return C(S, { p: [x + 1.15, 1.2, 1.15], l: [x, 1.05, -0.3], f: 34, dof: [0.01, 0.012] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const p = headTop(SN.you, 0.2); F.notes(ctx, t, p.x, p.y, 4, 470, 1, -1);
  tag(ctx, 1450, 280, 'Not even good', 'problem', tagIn(t, 0.5), { rot: 0.05 });
} });
