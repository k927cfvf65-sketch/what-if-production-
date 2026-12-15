// THE EVENING (cards with Nana, dinner with Mum, she asks) and MIDNIGHT (a full head, the clock, silence).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { BR, KI } from './world.js';
import { headTop, headAt, think, NANA, KSEAT, KSEAT_RY, nanaSit, kidBed, BED } from './s1_open.js';
import * as F from './fx2d.js';

// dinner: Mum in Nana's chair, plates moved in front of the two seats
const [plM, plY] = KI.plates.children; plM.position.set(0.0, 0.78, -0.3); plY.position.set(0.5, 0.78, 0.2);
const youSeat = (S, o = {}) => { KI.you.root.visible = true; KI.you.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: 'table', face: 'neutral', ...o }); };
const mumSeat = (S, o = {}) => { KI.mum.root.visible = true; KI.mum.set({ pos: NANA, seated: true, T: S.T, pose: 'table', face: 'neutral', ...o }); };
const eve = () => { KI.mood('eve'); KI.paper.mesh.visible = false; KI.pen.visible = false; };
const grey = { fill: '#d5d9de', ink: '#5a6470' };

// a generic grandad drawn in a thought bubble: flat cap, round glasses, a smile
const grandad = (c, R) => {
  const s = R * 0.9; c.save(); c.translate(0, s * 0.08);
  c.fillStyle = '#2a1d14'; c.beginPath(); c.arc(0, 0, s * 0.34, 0, TAU); c.fill();
  c.fillStyle = '#6b6f5a'; c.beginPath(); c.ellipse(0, -s * 0.24, s * 0.36, s * 0.14, 0, Math.PI, 0); c.fill(); c.fillRect(-s * 0.36, -s * 0.26, s * 0.52, s * 0.06);
  c.strokeStyle = '#e9e2cf'; c.lineWidth = s * 0.035; for (const x of [-0.12, 0.12]) { c.beginPath(); c.arc(x * s, -s * 0.02, s * 0.08, 0, TAU); c.stroke(); }
  c.beginPath(); c.arc(0, s * 0.1, s * 0.12, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#C9473A'; c.translate(s * 0.42, -s * 0.3); c.scale(0.5, 0.5); F.ICON.heart(c, s); c.restore();
};
// a school with a question mark (Mum's worry)
const schoolQ = (c, R) => {
  const s = R * 0.9; c.strokeStyle = PAL.ink; c.lineWidth = 5; c.fillStyle = '#e0a95a';
  c.fillRect(-s * 0.34, -s * 0.08, s * 0.5, s * 0.36); c.strokeRect(-s * 0.34, -s * 0.08, s * 0.5, s * 0.36);
  c.fillStyle = '#C9473A'; poly(c, [[-s * 0.4, -s * 0.08], [-s * 0.09, -s * 0.32], [s * 0.22, -s * 0.08]]); c.fill(); c.stroke();
  c.fillStyle = '#fbf8f1'; c.beginPath(); c.arc(-s * 0.09, -s * 0.16, s * 0.06, 0, TAU); c.fill(); c.fillStyle = '#4F7FC9'; c.fillRect(-s * 0.14, s * 0.12, s * 0.1, s * 0.16);
  c.fillStyle = '#C9473A'; c.font = `900 ${s * 0.5}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', s * 0.36, -s * 0.06);
};

// ---------------------------------------------------------------- THE EVENING
shot('v_tired', KI, (S, t) => {
  eve();
  const sl = E.io2(clamp((t - 0.3) / 1.4));
  youSeat(S, { pose: 'think', face: 'sleepy', lids: lerp(0.2, 0.55, sl), headRoll: 0.12 * sl, headPitch: 0.15 * sl, lean: 0.12 * sl, look: { x: 0, y: -0.2 } });
  return C(S, { p: [-0.95, 1.45, 1.5], p2: [-0.75, 1.4, 1.3], l: [0.95, 1.05, 0.35], f: 34, dof: [0.008, 0.01] });
}, { trans: FADE(0.5), vig: 0.5, over: (ctx, S, t) => {
  tag(ctx, 380, 260, 'That evening', 'time', tagIn(t, 0.3), { rot: -0.05 });
  const h = headTop(KI.you); F.battery(ctx, Math.min(W - 200, h.x + 340), Math.max(200, h.y + 90), lerp(0.3, 0.22, clamp(t / 3)), clamp((t - 0.6) / 0.4), 1.2);
  tag(ctx, 1460, 640, 'Most tired: ever', 'problem', tagIn(t, 1.6), { rot: 0.04 });
} });
sfx('thump', at('v_tired', null, 0.5), -28, { a: { f0: 110, f1: 60, d: 0.2 } });

shot('v_cards', KI, (S, t) => {
  const wn = S.c('win', 2.32);
  eve(); KI.tableCards.visible = true;
  nanaSit(S.T, { pose: t > wn - 0.6 && t < wn + 0.2 ? 'hug' : t > wn + 0.2 ? 'cheer' : 'hold', face: t < wn ? 'smug' : 'laugh', headPitch: 0.05, look: { x: 0.3, y: 0 },
    bob: t > wn + 0.2 ? Math.abs(Math.sin(t * 7)) * 0.03 : 0 });
  KI.fanN.visible = t < wn - 0.6;
  youSeat(S, { pose: 'hold', face: t < wn ? 'neutral' : 'tender', lids: t > wn + 0.3 ? 0.3 : undefined, headYaw: -0.25, look: { x: -0.2, y: 0 } }); KI.fanY.visible = true;
  return C(S, { p: [-0.35, 1.7, 2.3], p2: [-0.25, 1.62, 2.05], l: [0.45, 0.98, -0.2], f: 34, dof: [0.005, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wn = S.c('win', 2.32);
  const c = toScreen(worldOf(KI.nana.hips, [0.05, 0.42, 0.15])); ring(ctx, c.x, c.y, 120, 90, (t - wn + 0.7) / 0.5);
  tag(ctx, 380, 270, 'Nana: winning', 'fact', tagIn(t, 0.4), { rot: -0.05 });
  if (t > wn) tag(ctx, 1460, 300, 'You noticed', 'problem', tagIn(t, wn + 0.2), { rot: 0.05 });
} });
sfx('flap', at('v_cards', 'win', -0.1), -24, { seed: 12 }); sfx('pop', at('v_cards', 'win', 0.25), -28, { seed: 5 });

shot('v_shuffle', KI, (S, t) => {
  const gd = S.c('grandad', 1.31), tg = S.c('taught', 3.29);
  eve(); KI.tableCards.visible = true;
  const sh = Math.sin(S.T * 16) * 0.06 * clamp(1.6 - Math.abs(t - 1.4));
  nanaSit(S.T, { pose: 'hold', face: t < gd ? 'neutral' : t < tg ? 'tender' : 'smug', lids: t > gd && t < tg ? 0.35 : undefined, headPitch: t < gd ? 0.25 : 0.05, look: { x: 0, y: t < gd ? 0.5 : 0 },
    armsAdd: { r: [sh, 0, 0], l: [-sh, 0, 0] } });
  KI.fanN.visible = true;
  return C(S, { p: [0.55, 1.38, 0.85], p2: [0.48, 1.36, 0.7], l: [0.15, 1.12, -0.66], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  const gd = S.c('grandad', 1.31), tg = S.c('taught', 3.29);
  think(ctx, KI.nana, grandad, (t - gd + 0.1) / 0.45, { dx: -320, dy: -30, r: 120 });
  if (t > tg) tag(ctx, 1460, 330, 'Taught her to cheat', 'problem', tagIn(t, tg + 0.15), { rot: 0.05 });
} });
for (let i = 0; i < 6; i++) sfx('click', at('v_shuffle', null, 0.4 + i * 0.07), -30, { a: { f: 1800 + i * 90, d: 0.015 }, pan: 0.1 });
for (let i = 0; i < 6; i++) sfx('click', at('v_shuffle', null, 1.0 + i * 0.07), -30, { a: { f: 1700 + i * 80, d: 0.015 }, pan: -0.1 });

shot('v_best', KI, (S, t) => {
  eve(); KI.tableCards.visible = true;
  nanaSit(S.T, { pose: 'hold', face: 'tender', headPitch: 0.05, headYaw: 0.2, look: { x: 0.45, y: 0 }, lids: 0.15 });
  KI.fanN.visible = true;
  youSeat(S, { pose: 'hold', face: 'happy', headYaw: -0.25 }); KI.fanY.visible = true;
  return C(S, { p: [-0.45, 1.45, 0.9], p2: [-0.4, 1.42, 0.78], l: [0.15, 1.12, -0.64], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const tn = S.c('think_nana', 0.22);
  think(ctx, KI.nana, '@heart', (t - tn) / 0.45, { dx: -320, dy: -20, r: 110, iconK: 1.3 });
} });

// ---------------------------------------------------------------- dinner
shot('v_dinner', KI, (S, t) => {
  const sy = S.c('say_you', 3.45), ev = S.c('every', 4.57);
  eve(); KI.plates.visible = true;
  mumSeat(S, { face: t < sy ? 'happy' : 'tender', talk: t > 0.9 && t < 2.7, headYaw: 0.4, headPitch: 0.05, look: { x: 0.4, y: 0 }, pose: t > 0.9 && t < 2.7 ? 'present' : 'table', pose2: 'table', mix: 0.5 });
  youSeat(S, { face: t < sy ? 'neutral' : 'sleepy', talk: talking(S, 'you'), headYaw: -0.25, headPitch: 0.12, look: { x: 0, y: 0.3 } });
  return CK(S, [[0, { p: [-0.45, 1.55, 1.75], l: [0.45, 1.0, -0.12], f: 34 }], [sy - 0.15, { p: [-0.45, 1.55, 1.75], l: [0.45, 1.0, -0.12], f: 34 }],
    [sy + 0.25, { p: [-0.35, 1.32, 0.95], l: [0.95, 1.1, 0.35], f: 34 }]], { dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sy = S.c('say_you', 3.45), ev = S.c('every', 4.57);
  tag(ctx, 380, 260, 'Dinner', 'time', tagIn(t, 0.3), { rot: -0.05 });
  if (t > ev) { const r = mulberry(31); for (let i = 0; i < 9; i++) { const a = r() * TAU, x = 960 + Math.cos(a) * (520 + r() * 240), y = 430 + Math.sin(a) * (250 + r() * 90);
    F.sketch(ctx, x, y, 170, 80, (r() - 0.5) * 0.3, (t - ev - i * 0.08) / 0.4, (c, w, h) => { c.font = '700 44px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = PAL.ink; c.fillText('"fine"', 0, 4); }); } }
} });
for (let i = 0; i < 9; i++) sfx('pop', at('v_dinner', 'every', i * 0.08), -32, { seed: 40 + i, pan: (i % 3 - 1) * 0.5 });

const LIST2 = ['WASHING', 'BINS', 'EMAILS', 'GAS BILL', 'DENTIST', 'PE KIT', 'MILK', 'RING NAN', 'CAR TAX', 'FIX TAP'];
shot('v_list', KI, (S, t) => {
  const tp = S.c('top', 2.49), yu = S.c('you', 5.11);
  eve(); KI.plates.visible = true;
  mumSeat(S, { face: t < yu ? 'neutral' : 'tender', headYaw: t < tp ? 0 : 0.35, headPitch: 0.05, look: { x: t < tp ? Math.sin(t * 2.2) * 0.4 : 0.4, y: 0 } });
  return C(S, { p: [0.75, 1.36, 0.85], p2: [0.7, 1.35, 0.72], l: [0.42, 1.15, -0.66], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const tp = S.c('top', 2.49), yu = S.c('you', 5.11);
  // the list keeps going: notes below the top slot swap every half second
  for (let k = 0; k < 4; k++) { const n = Math.floor(t * 2 + k * 3), txt = LIST2[n % LIST2.length];
    F.sticky(ctx, 1480 + (k % 2 ? 22 : -18), 380 + k * 150, txt, (t - 0.2 - k * 0.15) / 0.3, { rot: (k % 2 ? 0.05 : -0.04), col: ['#FFE27A', '#ffd0a8', '#c8f0b0', '#a8d8ff'][n % 4], w: 230, h: 120, size: 38 }); }
  // the top slot: empty until 'you'
  if (t > tp && t < yu) { ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 5; ctx.globalAlpha = clamp((t - tp) / 0.3); rr(ctx, 1480 - 125, 200 - 75, 250, 150, 10); ctx.stroke(); ctx.restore(); arrow(ctx, 1210, 330, 1340, 230, (t - tp - 0.1) / 0.4, '#C9473A', 8); }
  if (t > yu - 0.1) { F.sticky(ctx, 1480, 200, 'YOU', (t - yu + 0.1) / 0.3, { rot: -0.03, col: '#ffb3b3', w: 250, h: 150, size: 70 }); ring(ctx, 1480, 200, 170, 110, (t - yu - 0.1) / 0.4); }
  tag(ctx, 1480, 930, 'Still going', 'problem', tagIn(t, 0.6), { rot: -0.04 });
} });
for (let i = 0; i < 4; i++) sfx('paper', at('v_list', null, 0.2 + i * 0.15), -30, { seed: 60 + i });
sfx('thump', at('v_list', 'you', 0.0), -24, { a: { f0: 160, f1: 80, d: 0.12 } });
function arrow(ctx, ax, ay, bx, by, p, col, w) { F.arrow(ctx, ax, ay, bx, by, p, col, w); }

shot('v_quiet', KI, (S, t) => {
  eve(); KI.plates.visible = true;
  mumSeat(S, { face: 'worried', headYaw: 0.2, headPitch: 0.05, look: { x: 0.45, y: 0 }, lids: 0.15 });
  youSeat(S, { face: 'sleepy', headPitch: 0.25, look: { x: 0, y: 0.4 } });
  return C(S, { p: [-0.45, 1.45, 0.9], p2: [-0.4, 1.43, 0.78], l: [0.15, 1.14, -0.64], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const tm = S.c('think_mum', 0.22);
  think(ctx, KI.mum, schoolQ, (t - tm) / 0.45, { dx: -320, dy: -30, r: 115 });
} });

shot('v_either', KI, (S, t) => {
  const nx = S.c('next', 3.62);
  eve(); KI.plates.visible = true;
  mumSeat(S, { face: t < nx ? 'neutral' : 'tender', headYaw: 0.4, lean: t > nx ? 0.12 * E.io2(clamp((t - nx) / 0.6)) : 0, look: { x: 0.4, y: 0 } });
  youSeat(S, { face: t < 1.2 ? 'neutral' : t < nx ? 'surprised' : 'tender', headYaw: -0.25, headPitch: 0.02, look: { x: 0, y: 0 } });
  return C(S, { p: [0.6, 1.5, 1.65], p2: [0.58, 1.45, 1.45], l: [0.5, 1.12, -0.15], f: 32, dof: [0.006, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const nx = S.c('next', 3.62), a = headAt(KI.mum), b = headAt(KI.you), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 40;
  if (t > 0.8 && t < nx + 0.2) { F.waves(ctx, t, mx, my, clamp((t - 0.8) / 0.4) * (1 - clamp((t - nx) / 0.2)), 1, '#fffdf7'); F.cross(ctx, mx, my, 90, (t - 1.6) / 0.35); }
  tag(ctx, 380, 880, 'Mum: no powers', 'fact', tagIn(t, 1.7), { rot: -0.05 });
} });

// a card of the days of the month, each one ticked: she asks every day
function askCard(ctx, x, y, n, p) {
  F.sketch(ctx, x, y, 470, 420, 0.04, p, (c, w, h) => {
    c.fillStyle = '#C9473A'; c.font = '700 44px Caveat'; c.textAlign = 'center'; c.fillText('"How was your day?"', 0, -h / 2 + 52);
    for (let d = 0; d < 28; d++) { const cx = -w / 2 + 52 + (d % 7) * 61, cy = -h / 2 + 120 + Math.floor(d / 7) * 72;
      c.strokeStyle = 'rgba(42,29,20,0.4)'; c.lineWidth = 3; c.strokeRect(cx - 24, cy - 24, 48, 48);
      if (d < n) { c.strokeStyle = '#4E9A62'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx - 14, cy); c.lineTo(cx - 3, cy + 12); c.lineTo(cx + 16, cy - 14); c.stroke(); } }
  });
}
shot('v_asks', KI, (S, t) => {
  const dy = S.c('day', 1.66);
  eve(); KI.plates.visible = true;
  mumSeat(S, { face: 'tender', talk: t > 0.1 && t < 1.2, headYaw: 0.4, lean: 0.12, look: { x: 0.4, y: 0 } });
  youSeat(S, { face: t < 1.4 ? 'tender' : 'happy', talk: t > 1.4 && t < 2.6, headYaw: -0.25 });
  return C(S, { p: [-0.35, 1.45, 1.35], p2: [-0.4, 1.43, 1.2], l: [0.4, 1.12, -0.25], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), vig: 0.48, over: (ctx, S, t) => {
  const dy = S.c('day', 1.66);
  askCard(ctx, 1450, 470, Math.floor(clamp((t - dy) / 1.6) * 28), (t - dy + 0.3) / 0.5);
} });
for (let i = 0; i < 14; i++) sfx('scribble', at('v_asks', 'day', i * 0.11), -36, { seed: 140 + i, a: { d: 0.06 } });

// ---------------------------------------------------------------- MIDNIGHT
const night = (clock) => { BR.mood('night'); BR.stars.visible = true; BR.clock.visible = false; for (const c of Object.values(BR.clocks)) c.visible = false; BR.clocks[clock].visible = true; };
const DAYB = ['@sandwich', '@beach', '@card', '@leaving', '@q4', '@bread', '@chips', '@haircut', '@heart', '@pencil', '@mower', '@nuggets'];
// the day's thoughts packed above the bed; k = 0..1 how many
function fullHead(ctx, t, h, k, a = 1, seed = 3) {
  const r = mulberry(seed), n = Math.floor(DAYB.length * clamp(k));
  for (let i = 0; i < n; i++) { const ang = -Math.PI + (i / DAYB.length) * Math.PI + (r() - 0.5) * 0.3, rad = 260 + r() * 180;
    F.bubbleAt(ctx, { x: h.x + Math.cos(ang) * rad * 1.5, y: h.y + Math.sin(ang) * rad * 0.9 + 60 }, DAYB[i], 1, { dx: 0, dy: -40, r: 58 + r() * 14, iconK: 1.2, a, rot: Math.sin(t * 0.8 + i) * 0.05 }); }
}

shot('z_bed', BR, (S, t) => {
  const fl = S.c('full', 3.12);
  night('23:59');
  kidBed(0, S.T, { face: t < fl ? 'neutral' : 'worried', look: { x: 0, y: -0.5 }, headYaw: 0, lids: 0.1 });
  return C(S, { p: [-0.92, 1.85, -0.85], p2: [-0.92, 1.75, -1.0], l: [-0.95, 0.8, -2.08], f: 40, dof: [0.006, 0.008] });
}, { trans: FADE(0.6), vig: 0.55, over: (ctx, S, t) => {
  const fl = S.c('full', 3.12);
  tag(ctx, 380, 260, '11:59 pm', 'time', tagIn(t, 0.3), { rot: -0.05 });
  fullHead(ctx, t, headAt(BR.you), (t - fl + 0.1) / 1.0);
} });
for (let i = 0; i < 12; i++) sfx('pop', at('z_bed', 'full', i * 0.085), -33, { seed: 160 + i, pan: (i % 5 - 2) * 0.25 });

shot('z_list', BR, (S, t) => {
  const bc = S.c('beach', 1.62), qu = S.c('quiet', 3.31);
  night('23:59');
  kidBed(0, S.T, { face: t < qu ? 'neutral' : 'sad', look: { x: Math.sin(t * 0.7) * 0.3, y: -0.5 }, lids: 0.15 });
  return C(S, { p: [-0.9, 1.6, -1.12], p2: [-0.91, 1.57, -1.17], l: [-0.95, 0.84, -2.15], f: 36, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), vig: 0.58, over: (ctx, S, t) => {
  const bc = S.c('beach', 1.62), qu = S.c('quiet', 3.31), h = headAt(BR.you);
  F.bubbleAt(ctx, h, '@sandwich', (t - 0.1) / 0.4, { dx: -480, dy: -120, r: 105, iconK: 1.3 });
  F.bubbleAt(ctx, h, '@beach', (t - bc + 0.1) / 0.4, { dx: -300, dy: -420, r: 105, iconK: 1.3 });
  F.bubbleAt(ctx, h, (c, R) => { c.fillStyle = '#5a6470'; c.font = `900 ${R * 0.45}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('...', 0, -R * 0.05); }, (t - qu + 0.1) / 0.4, { dx: 480, dy: -120, r: 105, ...grey });
  tag(ctx, 1460, 640, "Theo's quiet", 'problem', tagIn(t, qu + 0.2), { rot: 0.05 });
} });
sfx('pop', at('z_list', null, 0.15), -30, { seed: 171 }); sfx('pop', at('z_list', 'beach', -0.05), -30, { seed: 172 }); sfx('pop', at('z_list', 'quiet', -0.05), -32, { seed: 173 });

shot('z_click', BR, (S, t) => {
  const ck = 1.35;
  night(t < ck ? '23:59' : '0:00');
  kidBed(0, S.T, { face: 'neutral', look: { x: 0.5, y: 0 }, headYaw: 0.35, lids: 0.1 });
  return CK(S, [[0, { p: [0.58, 0.82, -1.2], l: [0.13, 0.6, -1.87], f: 30 }], [2.6, { p: [0.52, 0.84, -1.24], l: [0.12, 0.6, -1.87], f: 28 }]], { dof: [0.012, 0.012], kick: [ck, 4, 0.3] });
}, { trans: WHIP(1), vig: 0.6, over: (ctx, S, t) => {
  const ck = 1.35;
  tag(ctx, 1460, 300, 'Midnight', 'time', tagIn(t, ck + 0.15), { rot: 0.05 });
} });
sfx('click', at('z_click', null, 1.35), -18, { a: { f: 900, d: 0.05 } }); sfx('thump', at('z_click', null, 1.36), -22, { a: { f0: 90, f1: 40, d: 0.5, click_amt: 0.2 } });

shot('z_silence', BR, (S, t) => {
  const ow = S.c('own', 1.47), ms = S.c('missed', 3.83);
  night('0:00');
  kidBed(0, S.T, { face: t < ow ? 'surprised' : t < ms ? 'neutral' : 'tender', lids: t > ms ? lerp(0.2, 0.7, clamp((t - ms) / 1.0)) : 0.05, look: { x: 0, y: -0.5 } });
  return C(S, { p: [-0.92, 1.95, -0.8], p2: [-0.92, 1.6, -1.1], l: [-0.95, 0.82, -2.12], f: 40, f2: 36, dof: [0.006, 0.008] });
}, { trans: DISS(0.25), vig: 0.6, over: (ctx, S, t) => {
  const ow = S.c('own', 1.47), ms = S.c('missed', 3.83), h = headAt(BR.you);
  // the full head pops away in the first half second
  if (t < 0.5) fullHead(ctx, t, h, 1, 1 - clamp(t / 0.45));
  F.bubbleAt(ctx, h, '@me', (t - ow + 0.1) / 0.5, { dx: 240, dy: -200, r: 95, iconK: 1.3 });
  tag(ctx, 380, 280, 'Silence', 'fact', tagIn(t, 0.4), { rot: -0.05 });
} });
