// DAY 1, Christmas Day. The one day Britain was going to stop shopping anyway (big shops in England and Wales closed by law since 2004).
// The presents are already under the tree. The street swaps: too many sprouts, no gravy, number twelve has custard. The best lunch,
// nobody paid. Online, the Boxing Day sales just spin. About £90 billion in notes is out there, in wallets, drawers and tins; you can't reach yours.
import { W3, THREE, V, C, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SN, RP, KI, LV, RPP } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, darkBg, snow, counter, comma, F, label, board, SNX, KIX, LVX, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { stageCard } from './pfx.js';

const scr = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return toScreen(worldOf(obj, off)); };
const carry = (P, obj, side = 1, dy = -0.04, s = 1) => { P.root.updateMatrixWorld(true); const h = worldOf(P.arms[side].tip); if (obj.parent !== P.root.parent) P.root.parent.add(obj); obj.visible = true; obj.position.set(h.x, h.y + dy, h.z); obj.rotation.set(0, P.root.rotation.y, 0); obj.scale.setScalar(s); return obj; };
const banknote = (ctx, x, y, s, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#b9d0a8'; ctx.strokeStyle = '#4e7a4e'; ctx.lineWidth = 4; rr(ctx, -70, -32, 140, 64, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4e7a4e'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill(); ctx.fillStyle = '#e6efd8'; ctx.font = '900 16px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('10', 0, 1); ctx.restore(); };
const qmarks = (ctx, x, y, t0, t, T) => { for (let i = 0; i < 3; i++) { const p = clamp((t - t0 - i * 0.2) / 0.3); if (p <= 0) continue; ctx.save(); ctx.translate(x + i * 85, y - i * 60 + Math.sin(T * 3 + i) * 6); ctx.scale(E.outBack(p), E.outBack(p)); ctx.font = '900 90px Rubik, Montserrat'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#120c08'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFD23F'; ctx.fillText('?', 0, 0); ctx.restore(); } };

// ======================================================================= x_label: Day one. Christmas Day.
shot('x_label', LV, (S, t) => {
  LV.mood('day');
  return C(S, { p: [0.6, 1.5, 2.2], p2: [0.2, 1.45, 1.8], l: [-2.1, 1.0, -1.7], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.1) / 0.6, 'DAY 1', 'Christmas Day', { out: (t - 1.65) / 0.3 });
} });
sfx('paper', at('x_label', null, 0.05), -24, { seed: 501 }); sfx('thump', at('x_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } }); sfx('twinkle', at('x_label', 'xmas', 0.1), -28, { seed: 502 });

// ======================================================================= x_quiet: here's the strange part. Christmas Day is the one day Britain was going to stop shopping anyway
shot('x_quiet', SN, (S, t) => {
  SN.mood('day');
  const k = E.io2(clamp(t / S.dur));
  return C(S, { p: [lerp(8, 2, k), 1.9, 4.6], l: [lerp(4, -2, k), 1.4, -2.4], f: 42, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), vig: 0.35, over: (ctx, S, t) => {
  const st = S.c('stop', 1.9);
  snow(ctx, S.T, 0.8, 80);
  if (t > 0.3) tag(ctx, 330, 230, 'Nobody out', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > st) tag(ctx, 1150, 860, 'The one day Britain stops shopping', 'time', tagIn(t, st + 0.3), { rot: 0.03 });
} });
sfx('wind', at('x_quiet', null, 0.0), -34, { a: { d: 6.0 } }); sfx('chirp', at('x_quiet', null, 1.2), -36, { seed: 511 });

// ======================================================================= x_law: big shops in England and Wales aren't allowed to open on Christmas Day. The law since 2004
shot('x_law', RP, (S, t) => {
  RP.mood('day'); RP.smShutter.visible = true; RP.closedSign.visible = true;
  const k = E.io2(clamp(t / S.dur));
  return C(S, { p: [lerp(3.2, 2.2, k), 1.75, 0.8], l: [0.2, 2.25, -5.9], f: 38, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const y4 = S.c('2004', 5.28);
  snow(ctx, S.T, 0.6, 60);
  if (t > 0.6) tag(ctx, 330, 230, 'England and Wales', 'fact', tagIn(t, 0.7), { rot: -0.03 });
  if (t > 1.6 && t < y4 - 0.6) stamp(ctx, 1480, 560, 'CLOSED', (t - 1.7) / 0.35, RED, -0.08, 1.2);
} });
sfx('thump', at('x_law', null, 1.75), -24, { a: { f0: 90, f1: 45, d: 0.2 } }); sfx('wind', at('x_law', null, 0.0), -36, { a: { d: 7.5 } });

// ======================================================================= x_tree: your presents are already under the tree. Good thing you bought them last week
shot('x_tree', LV, (S, t) => {
  const wk = S.c('week', 2.6);
  LV.mood('day');
  pose(LV.you, { pos: [-1.2, 0, -0.75], ry: t > wk ? lerp(-1.2, -0.5, E.io2(clamp((t - wk) / 0.5))) : -1.2, T: S.T, face: t > wk ? 'smug' : 'happy', pose: t > wk ? 'hips' : 'cheer' });
  return C(S, { p: [-2.05, 1.3, 0.95], p2: [-2.0, 1.28, 0.8], l: [-1.6, 0.85, -1.3], f: 36, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const wk = S.c('week', 2.6);
  if (t > 0.4 && t < wk) tag(ctx, 1400, 230, 'Already wrapped', 'fact', tagIn(t, 0.5), { rot: -0.03 });
  if (t > wk) { F.calendar(ctx, 360, 440, (t - wk) / 0.5, 'DEC', 2026, 17, 1, { first: 2, days: 31, w: 380, rot: -0.04 }); tag(ctx, 220, 740, 'Bought last week', 'time', tagIn(t, wk + 0.4), { rot: -0.03 }); }
} });
sfx('twinkle', at('x_tree', null, 0.3), -30, { seed: 521 }); sfx('paper', at('x_tree', 'week', 0.05), -28, { seed: 522 });

// ======================================================================= x_swap: your street does something it hasn't done in years. It swaps. Too many sprouts. Next door has no gravy
shot('x_swap', SN, (S, t) => {
  const sw = S.c('swaps', 3.21), sp = S.c('sprouts', 4.5), gv = S.c('gravy', 6.26);
  SN.mood('day');
  // neighbours crossing with dishes
  const carry_ = [[SNX.pudding, 0], [SNX.tin, 1], [null, 2]];
  [0, 1, 2].forEach(i => {
    const P = SNX.nb[i + 2], x0 = [-3.5, 1.5, 7.5][i], dir = i % 2 ? -1 : 1, x = x0 + dir * ((t * 0.9 + i) % 4.0);
    pose(P, { pos: [x, 0.14, -1.0 - i * 0.4], ry: dir > 0 ? Math.PI / 2 : -Math.PI / 2, walk: t * 10 + i, T: S.T, face: 'happy', pose: i < 2 ? 'hold' : 'wave' });
    if (carry_[i][0]) carry(P, carry_[i][0], 1, -0.02, 1.2);
  });
  // you with the sprouts at your door; next door (number 10) with an empty gravy boat
  pose(SN.you, { pos: [6.0, 0.14, -2.2], ry: t > gv ? -1.2 : -0.3, T: S.T, face: t > sp && t < gv ? 'surprised' : 'happy', pose: 'hold' });
  carry(SN.you, SNX.sprouts, 1, -0.03, 1.8);
  pose(SNX.nb[0], { pos: [4.4, 0.14, -2.3], ry: 0.3, T: S.T, face: t > gv ? 'sad' : 'neutral', pose: t > gv ? 'shrug' : 'relax' });
  if (t > gv) { const g = carry(SNX.nb[0], SNX.gravy, 1, 0.02, 1.4); g.rotation.z = Math.PI * 0.8; }
  if (t < sp - 0.1) return C(S, { p: [5.0, 2.4, 5.6], p2: [4.0, 2.2, 5.0], l: [3.5, 1.0, -1.6], f: 38, dof: [0.002, 0.004] });
  if (t < gv - 0.1) return C(S, { p: [5.4, 1.35, -0.6], p2: [5.5, 1.33, -0.75], l: [6.0, 1.0, -2.2], f: 34, t0: sp, dof: [0.005, 0.009] });
  return C(S, { p: [3.8, 1.4, -0.5], p2: [3.85, 1.38, -0.65], l: [4.4, 1.15, -2.3], f: 34, t0: gv, dof: [0.005, 0.009] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const sw = S.c('swaps', 3.21), sp = S.c('sprouts', 4.5), gv = S.c('gravy', 6.26);
  snow(ctx, S.T, 0.5, 50);
  if (t > sw && t < sp - 0.1) stamp(ctx, 1450, 300, 'SWAP!', (t - sw - 0.1) / 0.35, GREEN, -0.08, 1.2);
  if (t > sp && t < gv - 0.1) tag(ctx, 1450, 860, 'Too many sprouts', 'problem', tagIn(t, sp + 0.2), { rot: 0.03 });
  if (t > gv) tag(ctx, 1450, 860, 'No gravy', 'problem', tagIn(t, gv + 0.2), { rot: -0.03 });
} });
sfx('door', at('x_swap', null, 0.4), -30, { seed: 531 }); sfx('pop', at('x_swap', 'swaps', 0.15), -26, { seed: 532 });
for (let i = 0; i < 6; i++) sfx('footstep', at('x_swap', null, 0.3 + i * 0.45), -38, { seed: 533 + i });

// ======================================================================= x_custard: number twelve has custard... and nobody knows why
shot('x_custard', SN, (S, t) => {
  const wy = S.c('why', 1.93);
  SN.mood('day');
  pose(SNX.nb[1], { pos: [9.0, 0.14, -2.35], ry: 0.15, T: S.T, face: t > wy ? 'smug' : 'happy', pose: 'hold' });
  carry(SNX.nb[1], SNX.custard, 1, -0.02, 1.6);
  pose(SN.you, { pos: [8.15, 0.14, -1.55], ry: 0.9, T: S.T, face: t > wy ? 'surprised' : 'neutral', pose: t > wy ? 'shrug' : 'relax' });
  pose(SNX.nb[0], { pos: [9.85, 0.14, -1.55], ry: -0.8, T: S.T, face: t > wy ? 'surprised' : 'neutral', pose: t > wy ? 'shrug' : 'relax' });
  return C(S, { p: [9.35, 1.42, -0.05], p2: [9.3, 1.4, -0.2], l: [9.0, 1.1, -2.3], f: 48, dof: [0.003, 0.006] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const wy = S.c('why', 1.93);
  snow(ctx, S.T, 0.5, 50);
  tag(ctx, 330, 230, 'Number 12', 'fact', tagIn(t, 0.2), { rot: -0.03 });
  if (t > wy) { const h = headTop(SNX.nb[1], 0.3); qmarks(ctx, h.x + 150, h.y + 20, wy + 0.2, t, S.T); }
} });
sfx('twinkle', at('x_custard', null, 0.3), -30, { seed: 541 });

// ======================================================================= x_lunch: the best Christmas lunch you've ever had. Nobody paid for any of it
shot('x_lunch', KI, (S, t) => {
  const pd = S.c('paid', 3.07);
  KIX.lunch.visible = true;
  const tb = [0.15, 0, 0];
  const seat = (P, a, i, face) => { pose(P, { pos: [tb[0] + Math.sin(a) * 0.78, 0.11, tb[2] + Math.cos(a) * 0.78], ry: a + Math.PI, seated: true, T: S.T, face, pose: 'table', headYaw: Math.sin(S.T * 0.7 + i) * 0.15 }); KIX.crown(P, i); };
  seat(KI.you, 1.5, 0, t > pd ? 'laugh' : 'happy'); seat(KI.mum, Math.PI - 0.55, 1, 'laugh'); seat(KI.nana, Math.PI + 0.55, 2, 'happy'); seat(KIX.grandad, -1.5, 3, t > pd ? 'laugh' : 'happy');
  KI.chairNana.visible = false;
  return C(S, { p: [0.15, 1.65, 2.3], p2: [0.25, 1.62, 2.05], l: [0.15, 0.95, -0.2], f: 38, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const pd = S.c('paid', 3.07);
  tag(ctx, 330, 230, 'Best lunch ever', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > pd) stamp(ctx, 1480, 520, '£0.00', (t - pd - 0.1) / 0.35, GREEN, -0.08, 1.3);
} });
sfx('pop', at('x_lunch', null, 0.5), -24, { seed: 551 }); sfx('laugh', at('x_lunch', null, 0.8), -32, { seed: 552 }); sfx('thump', at('x_lunch', 'paid', 0.2), -26, { a: { f0: 90, f1: 45, d: 0.2 } });

// a generic online shop page: a big SALE banner and a basket button (no brand)
const SALE = (x, w, h) => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#dfe4ea'; x.fillRect(0, 0, w, h * 0.12); x.fillStyle = '#C9473A'; x.fillRect(w * 0.08, h * 0.2, w * 0.84, h * 0.34);
  x.fillStyle = '#fff'; x.font = `900 ${Math.round(h * 0.16)}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SALE', w / 2, h * 0.37);
  for (let i = 0; i < 3; i++) { x.fillStyle = '#e3e7ec'; x.fillRect(w * (0.08 + i * 0.29), h * 0.6, w * 0.26, h * 0.22); }
  x.fillStyle = '#4E9A62'; x.fillRect(w * 0.62, h * 0.86, w * 0.3, h * 0.09); x.fillStyle = '#fff'; x.font = `800 ${Math.round(h * 0.05)}px Montserrat`; x.fillText('CHECKOUT', w * 0.77, h * 0.905); };
// ======================================================================= x_online: online, the Boxing Day sales start at midnight. Every checkout page just spins... and spins
shot('x_online', LV, (S, t) => {
  const sp = S.c('spin', 4.31), ss = S.c('spins', 6.99);
  LV.mood('night'); LV.tvLight.intensity = 0;
  LV.laptop.visible = true; if (LV.laptop.open) LV.laptop.open(1);
  if (t > sp - 0.1) LVX.spin((t - sp) * 0.8); else LV.laptop.screen('sale', SALE);
  pose(LV.mum, { pos: [1.05, 0.15, 0.1], ry: -Math.PI / 2, seated: true, T: S.T, face: t > ss ? 'sad' : t > sp ? 'neutral' : 'happy', pose: 'type', headPitch: 0.08 });
  if (t < sp - 0.1) return C(S, { p: [1.25, 1.02, 0.95], p2: [1.15, 1.0, 0.9], l: [-0.4, 0.62, 0.05], f: 28, dof: [0.003, 0.006] });
  if (t < ss - 0.1) return C(S, { p: [0.45, 0.85, 0.15], p2: [0.38, 0.84, 0.13], l: [-0.42, 0.62, 0.1], f: 34, t0: sp, dof: [0.006, 0.01] });
  return C(S, { p: [-1.0, 1.2, 1.4], p2: [-0.85, 1.18, 1.25], l: [0.75, 0.95, 0.0], f: 34, t0: ss, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.45, over: (ctx, S, t) => {
  const sp = S.c('spin', 4.31), ss = S.c('spins', 6.99);
  if (t < sp - 0.1) { tag(ctx, 330, 230, 'Boxing Day sales', 'fact', tagIn(t, 0.4), { rot: -0.03 }); tag(ctx, 330, 330, '12:00 AM', 'time', tagIn(t, 1.4), { rot: 0.03 }); }
  if (t > ss) tag(ctx, 1450, 860, 'Still spinning', 'problem', tagIn(t, ss + 0.2), { rot: 0.03 });
} });
for (let i = 0; i < 6; i++) sfx('type', at('x_online', null, 0.4 + i * 0.32), -32, { seed: 561 + i });
sfx('click', at('x_online', 'spin', -0.1), -28, { seed: 568 }); sfx('clock', at('x_online', 'spin', 0.3), -34, { seed: 569 });

// ======================================================================= x_fact: about £90 billion in Bank of England notes out there. In wallets. In drawers. In biscuit tins.
shot('x_fact', LV, (S, t) => {
  LV.mood('night');
  return C(S, { p: [1.8, 1.6, 2.0], p2: [1.5, 1.55, 1.7], l: [-1.0, 0.9, -1.0], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const wl = S.c('wallets', 5.42), dr = S.c('drawers', 6.53), tn = S.c('tins', 7.45);
  darkBg(ctx, 0.55 * clamp(t / 0.4));
  if (board(ctx, 960, 500, 1500, 760, (t - 0.1) / 0.5, { title: 'Bank of England notes out there' })) {
    const k = E.out3(clamp((t - 0.6) / 2.8));
    ctx.font = '900 130px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = GREEN; ctx.fillText('£' + comma(k * 90e9), 0, -90);
    if (t > 3.2) { ctx.save(); ctx.globalAlpha = clamp((t - 3.2) / 0.4); label(ctx, 0, -10, 'about £90 billion', 56, INK, 'center', 'Montserrat', 800); ctx.restore(); }
    const items = [[wl, 'In wallets', -460], [dr, 'In drawers', 0], [tn, 'In biscuit tins', 460]];
    items.forEach(([c, txt, x], i) => {
      const p = clamp((t - c) / 0.35); if (p <= 0) return; const e = E.outBack(p);
      ctx.save(); ctx.translate(x, 170); ctx.scale(e, e); ctx.lineWidth = 6; ctx.strokeStyle = INK;
      if (i === 0) { ctx.fillStyle = '#6b4a34'; rr(ctx, -90, -60, 180, 120, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b9d0a8'; rr(ctx, -70, -86, 140, 50, 6); ctx.fill(); ctx.stroke(); }
      else if (i === 1) { ctx.fillStyle = '#c9a77a'; ctx.fillRect(-110, -70, 220, 140); ctx.strokeRect(-110, -70, 220, 140); ctx.fillStyle = '#b8966a'; ctx.fillRect(-90, -50, 180, 50); ctx.strokeRect(-90, -50, 180, 50); ctx.fillStyle = INK; ctx.fillRect(-20, -30, 40, 10); ctx.fillStyle = '#b9d0a8'; rr(ctx, -70, -68, 140, 22, 4); ctx.fill(); }
      else { ctx.fillStyle = '#7a1f2a'; ctx.beginPath(); ctx.ellipse(0, 20, 100, 30, 0, 0, TAU); ctx.fill(); ctx.fillRect(-100, -40, 200, 60); ctx.beginPath(); ctx.ellipse(0, -40, 100, 30, 0, 0, TAU); ctx.fillStyle = '#9a2a36'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E0B84A'; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(-70 + j * 35, -5, 8, 0, TAU); ctx.fill(); } ctx.fillStyle = '#b9d0a8'; rr(ctx, -60, -76, 120, 36, 6); ctx.fill(); }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = p; label(ctx, x, 290, txt, 46, INK, 'center', 'Montserrat', 800); ctx.restore();
    });
    ctx.font = '600 26px Inter'; ctx.fillStyle = '#8a7a6a'; ctx.textAlign = 'center'; ctx.fillText('Bank of England, notes in circulation, February 2026', 0, 352);
    ctx.restore();
  }
} });
sfx('whoosh', at('x_fact', null, 0.0), -28, { a: { d: 0.4, lo: 300, hi: 2000, peak: 0.6 } });
for (let i = 0; i < 12; i++) sfx('tick', at('x_fact', null, 0.6 + i * 0.22), -34, { seed: 571 + i });
sfx('pop', at('x_fact', 'wallets', 0.05), -28, { seed: 585 }); sfx('pop', at('x_fact', 'drawers', 0.05), -28, { seed: 586 }); sfx('pop', at('x_fact', 'tins', 0.05), -28, { seed: 587 });

// ======================================================================= x_reach: the money hasn't gone anywhere. You just can't reach yours.
shot('x_reach', LV, (S, t) => {
  const rc = S.c('reach', 2.69);
  LV.mood('night');
  pose(LV.you, { pos: [-0.2, 0, 0.95], ry: 0.15, T: S.T, face: t > rc + 0.4 ? 'sad' : 'neutral', pose: t > rc ? 'reach' : 'hold', headPitch: t > rc ? -0.1 : 0.3 });
  if (t < rc) inHand(LV.you, LVcard(), 1, [0, -0.03, 0.05], [0.2, 0, 0]);
  return C(S, { p: [-0.1, 1.3, 2.6], p2: [-0.15, 1.28, 2.35], l: [-0.2, 1.0, 0.9], f: 38, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.45, over: (ctx, S, t) => {
  const rc = S.c('reach', 2.69);
  if (t > 0.3) tag(ctx, 330, 230, 'Still out there', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > rc) {                                                        // notes drifting just out of reach, behind glass
    const k = clamp((t - rc) / 1.4), gx = 1290;
    for (let i = 0; i < 5; i++) banknote(ctx, gx + 150 + (i % 3) * 140 + k * 60, 330 + Math.floor(i / 2) * 120 - k * 30 + Math.sin(S.T * 2 + i) * 10, 1.3, -0.2 + i * 0.12);
    ctx.save(); ctx.globalAlpha = 0.45 * clamp((t - rc) / 0.4); ctx.fillStyle = '#cfe6ff'; ctx.fillRect(gx, 0, 16, H); ctx.restore();
    F.padlock(ctx, gx + 8, 640, false, (t - rc - 0.4) / 0.4, 1.1);
  }
} });
sfx('whoosh', at('x_reach', 'reach', 0.0), -28, { a: { d: 0.5, lo: 400, hi: 1500, peak: 0.5 } }); sfx('click', at('x_reach', 'reach', 0.5), -26, { seed: 591 });

let _lvCard = null;
function LVcard() { if (!_lvCard) { _lvCard = CP.heldCard('#2E5A9A', 'debit'); LV.scene.add(_lvCard); const r0 = LV.reset; LV.reset = () => { r0(); if (_lvCard.parent !== LV.scene) LV.scene.add(_lvCard); _lvCard.visible = false; }; } return _lvCard; }
LVcard();
