// DAY 7, New Year's Eve: the corner shop runs on a tab; she knows you'll pay her back. Ireland 1970: the banks shut for more than six months,
// pubs and shops became the banks, uncashable cheques passed hand to hand. THE ANSWER: not the shops, not the banks: the backup breaks first,
// the cash machine; then everything that only knows how to say tap. Trust never breaks. At midnight every machine beeps back; crisps: approved.
// The next morning you pay off your tab. Question, and Friday's tease (an extra pound of muscle every day).
import { W3, THREE, V, C, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SN, SH, RP, HS, SM, NR, PB, BR, RPP, TILL_X, ATM_POS } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, darkBg, snow, bigWords, machine2d, declinedPop, F, label, board, SNX, SHX, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { stageCard } from './pfx.js';
import { FILL } from './s5_shop.js';

const scr = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return toScreen(worldOf(obj, off)); };
const carry = (P, obj, side = 1, dy = -0.04, s = 1, ry = 0) => { P.root.updateMatrixWorld(true); const h = worldOf(P.arms[side].tip); if (obj.parent !== P.root.parent) P.root.parent.add(obj); obj.visible = true; obj.position.set(h.x, h.y + dy, h.z); obj.rotation.set(0, P.root.rotation.y + ry, 0); obj.scale.setScalar(s); return obj; };
const TABROWS = [['Mrs P', '£3.20'], ['No. 10', '£6.00'], ['Your mum', '£12.50'], ['Bus driver', '£2.00'], ['No. 12', '£4.75'], ['You', '£1.50']];
const tabBook = () => { SHX.tab.visible = true; SHX.tab.position.set(1.6, 0.875, -0.45); SHX.tab.rotation.set(0, -Math.PI / 2 + 0.2, 0); SHX.tab.setPage('tab6', CP.PAGE.tab(TABROWS.map(([a, b]) => [a, b, false]), 'Tab')); };
// the tab book page (2D, handwritten); strike: index of a crossed-out row (or -1)
function tabPage(ctx, x, y, p, rows, strike = -1, sk = 0, title = 'Tab') {
  if (!board(ctx, x, y, 620, 620, p, { title, rot: -0.03, fill: '#fbf6e6' })) return;
  ctx.strokeStyle = 'rgba(79,134,198,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-280, -170 + i * 56); ctx.lineTo(280, -170 + i * 56); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(201,71,58,0.5)'; ctx.beginPath(); ctx.moveTo(-200, -230); ctx.lineTo(-200, 290); ctx.stroke();
  rows.forEach(([n, a], i) => { if (i >= Math.ceil(rows.length * clamp(p * 1.0))) return; ctx.fillStyle = '#1a2a6a'; ctx.font = '700 46px Caveat'; ctx.textAlign = 'left'; ctx.fillText(n, -180, -125 + i * 56); ctx.textAlign = 'right'; ctx.fillText(a, 260, -125 + i * 56); });
  if (strike >= 0 && sk > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-190, -140 + strike * 56); ctx.lineTo(-190 + 460 * clamp(sk), -140 + strike * 56 - 4); ctx.stroke(); }
  ctx.restore();
}
function questionCard(ctx, p, lines) {
  if (!board(ctx, 960, 470, 1400, 440, p, { rot: -0.02 })) return; ctx.restore(); const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(960, 470); ctx.scale(e, e); ctx.rotate(-0.02); lines.forEach(([t, s, c], i) => label(ctx, 0, -70 + i * 110, t, s, c, 'center', i ? 'Caveat' : 'Montserrat', i ? 700 : 900)); ctx.restore();
}
function fireworks(ctx, T, a = 1, seed = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const r = mulberry(seed + i * 13), per = 1.6 + r() * 0.8, ph = ((T + r() * per) % per) / per, x = 200 + r() * 1520, y = 120 + r() * 320, R = 40 + ph * (90 + r() * 80), col = ['255,210,63', '255,120,90', '140,210,255', '180,255,160'][i % 4];
    for (let k = 0; k < 16; k++) { const ang = k / 16 * TAU + r(); ctx.fillStyle = `rgba(${col},${a * (1 - ph) * 0.9})`; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * R, y + Math.sin(ang) * R + ph * ph * 30, 4 + (1 - ph) * 3, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

// ======================================================================= n_label: Day seven. New Year's Eve.
shot('n_label', SN, (S, t) => {
  SN.mood('night'); SNX.tabSign.visible = true;
  return C(S, { p: [2.4, 1.7, 5.2], p2: [1.8, 1.62, 4.6], l: [0.2, 1.6, -2.6], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  snow(ctx, S.T, 0.7, 70);
  stageCard(ctx, (t - 0.1) / 0.6, 'DAY 7', "New Year's Eve", { out: (t - 1.85) / 0.3 });
} });
sfx('paper', at('n_label', null, 0.05), -24, { seed: 701 }); sfx('thump', at('n_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// ======================================================================= n_tab: the corner shop has stopped asking for money. A notebook by the till: names, what everyone owes. A tab.
shot('n_tab', SH, (S, t) => {
  const bk = S.c('book', 4.17);
  SHX.bare(0.7); SHX.cm.setState('declined');
  tabBook(); SHX.cm.visible = false;
  pose(SHX.keeper, { pos: [2.3, 0, -1.1], ry: -Math.PI / 2, T: S.T, face: 'happy', pose: 'write', headPitch: 0.3 });
  SHX.q.slice(0, 2).forEach((P, i) => pose(P, { pos: [0.3 - i * 0.6, 0, 0.9 + i * 0.4], ry: Math.PI / 2 + 0.7, T: S.T, face: 'happy' }));
  if (t < bk - 0.1) return C(S, { p: [0.55, 1.5, -0.35], p2: [0.62, 1.48, -0.4], l: [2.2, 1.2, -1.0], f: 36, dof: [0.003, 0.006] });
  return C(S, { p: [1.05, 1.5, -0.05], p2: [1.1, 1.48, -0.1], l: [1.6, 0.88, -0.45], f: 34, t0: bk, dof: [0.006, 0.01] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const bk = S.c('book', 4.17), nm = S.c('names', 6.08), tb = S.c('tab', 8.46);
  if (t > 0.5 && t < bk - 0.1) tag(ctx, 330, 230, 'No money changes hands', 'fact', tagIn(t, 0.6), { rot: -0.03 });
  if (t > nm) tabPage(ctx, 1360, 470, (t - nm) / 1.2, TABROWS);
  if (t > tb) stamp(ctx, 520, 760, 'A TAB', (t - tb - 0.1) / 0.35, GREEN, -0.08, 1.2);
} });
sfx('bell', at('n_tab', null, 0.1), -28, { seed: 711 }); sfx('pen', at('n_tab', 'book', 0.3), -30, { seed: 712 }); for (let i = 0; i < 6; i++) sfx('pen', at('n_tab', 'names', 0.1 + i * 0.2), -32, { seed: 713 + i });

// ======================================================================= n_trust: the shopkeeper knows you. She knows your mum. She knows you'll pay her back.
shot('n_trust', SH, (S, t) => {
  const mm = S.c('mum', 1.76), bk = S.c('back', 3.03);
  SHX.bare(0.7); SHX.cm.visible = false; tabBook();
  pose(SHX.keeper, { pos: [2.3, 0, -1.1], ry: -Math.PI / 2 - 0.25, T: S.T, face: 'happy', pose: t > bk ? 'present' : 'table', headYaw: t > mm && t < bk ? 0.35 : 0 });
  pose(SH.you, { pos: [1.05, 0, -0.55], ry: Math.PI / 2 + 0.35, T: S.T, face: 'happy', pose: 'relax' });
  pose(SHX.mum, { pos: [0.7, 0, 0.25], ry: Math.PI / 2 + 0.6, T: S.T, face: t > mm ? 'happy' : 'neutral', pose: t > mm ? 'wave' : 'relax' });
  if (t < mm - 0.1 || t > bk) return C(S, { p: [0.15, 1.7, -0.95], p2: [0.2, 1.69, -0.97], l: [2.0, 1.2, -0.8], f: 44, dof: [0.003, 0.006] });
  return C(S, { p: [2.7, 1.7, -1.7], p2: [2.65, 1.68, -1.6], l: [0.8, 1.1, -0.2], f: 40, t0: mm, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const mm = S.c('mum', 1.76), bk = S.c('back', 3.03);
  tag(ctx, 330, 230, 'She knows you', 'fact', tagIn(t, 0.2), { rot: -0.03 });
  if (t > mm) tag(ctx, 330, 330, 'And your mum', 'fact', tagIn(t, mm + 0.1), { rot: 0.03 });
  if (t > bk) tag(ctx, 1300, 860, "You'll pay her back", 'fact', tagIn(t, bk + 0.2), { rot: -0.03 });
} });
sfx('laugh', at('n_trust', 'mum', 0.2), -34, { seed: 721 });

// ======================================================================= n_1970: this has really happened. In 1970 the banks in Ireland went on strike... for more than six months.
shot('n_1970', PB, (S, t) => {
  const ir = S.c('ireland', 1.96), sx = S.c('six', 5.53);
  pose(PB.landlord, { pos: [1.7, 0, -1.85], ry: -0.3, T: S.T, face: 'neutral', pose: 'table' });
  PB.pp.slice(0, 4).forEach((P, i) => pose(P, { pos: [-1.6 + i * 1.05, 0, -0.1], ry: Math.PI, T: S.T, face: t > ir ? 'sad' : 'neutral', headYaw: Math.sin(S.T * 0.5 + i) * 0.3 }));
  PB.pints.forEach((g, i) => { if (i < 4) { g.visible = true; g.position.set(-1.6 + i * 1.05, 1.11, -0.95); } });
  const k = E.io2(clamp(t / S.dur));
  return C(S, { p: [lerp(-0.9, -0.3, k), 1.6, -2.45], l: [-0.4, 1.15, 0.3], f: 46, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), grade: 'memory', vig: 0.5, over: (ctx, S, t) => {
  const ir = S.c('ireland', 1.96), sx = S.c('six', 5.53);
  tag(ctx, 330, 230, 'This really happened', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  if (t > ir) { tag(ctx, 330, 330, 'Ireland, 1970', 'time', tagIn(t, ir + 0.1), { rot: 0.03 }); stamp(ctx, 960, 790, 'BANKS ON STRIKE', (t - ir - 0.6) / 0.35, RED, -0.07, 0.9); }
} });
sfx('whoosh', at('n_1970', null, -0.2), -28, { a: { d: 0.6, lo: 200, hi: 1200, peak: 0.6 } }); sfx('thump', at('n_1970', 'ireland', 0.65), -24, { a: { f0: 90, f1: 45, d: 0.2 } }); sfx('clock', at('n_1970', 'six', 0.0), -32, { seed: 731 });

// ======================================================================= n_pubs: pubs and shops became the banks. Cheques that couldn't be cashed... passed hand to hand, like money.
shot('n_pubs', PB, (S, t) => {
  const cq = S.c('cheques', 3.94), hd = S.c('hand', 7.02);
  pose(PB.landlord, { pos: [1.5, 0, -1.8], ry: -0.5, T: S.T, face: 'happy', pose: t > cq ? 'present' : 'write', headPitch: t < cq ? 0.3 : 0 });
  PB.pp.slice(0, 5).forEach((P, i) => pose(P, { pos: [-1.6 + i * 0.9, 0, -0.15 + (i % 2) * 0.25], ry: Math.PI + (i - 2) * 0.25, T: S.T, face: 'happy', pose: t > hd && (i === 1 || i === 2 || i === 3) ? 'reach' : 'relax', talk: i % 2 === 0 }));
  PB.cheques.forEach((c, i) => { c.visible = true; c.position.set(-0.6 + i * 0.25, 1.115, -1.05); c.rotation.set(-Math.PI / 2, 0, (i - 1.5) * 0.2); });
  if (t < hd - 0.1) return C(S, { p: [-0.75, 1.6, -2.45], p2: [-0.7, 1.58, -2.4], l: [-0.1, 1.05, -0.7], f: 44, dof: [0.003, 0.006] });
  return C(S, { p: [-0.2, 1.75, -2.55], p2: [-0.15, 1.73, -2.5], l: [-0.3, 1.2, 0.2], f: 48, t0: hd, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), grade: 'memory', vig: 0.5, over: (ctx, S, t) => {
  const cq = S.c('cheques', 3.94), hd = S.c('hand', 7.02);
  if (t > 0.3 && t < hd) tag(ctx, 330, 230, 'The pub became the bank', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > cq && t < hd) tag(ctx, 1300, 860, "Couldn't be cashed", 'problem', tagIn(t, cq + 0.2), { rot: 0.03 });
  if (t > hd) {                                                         // one cheque hopping from hand to hand
    const hs = [1, 2, 3].map(i => handAt(PB.pp[i], 1)), u = clamp((t - hd) / 1.6) * 2, a = Math.floor(Math.min(u, 1.999)), f = E.io2(u - a);
    const A = hs[a], B = hs[a + 1], x = lerp(A.x, B.x, f), y = lerp(A.y, B.y, f) - Math.sin(f * Math.PI) * 120;
    ctx.save(); ctx.translate(x, y - 40); ctx.rotate(-0.15 + f * 0.3); ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 4; rr(ctx, -110, -45, 220, 90, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a3a4a'; ctx.font = '700 22px Caveat'; ctx.textAlign = 'left'; ctx.fillText('Pay  M. Byrne', -95, -10); ctx.fillText('Twelve pounds', -95, 22); ctx.restore();
    tag(ctx, 1300, 860, 'Passed on like money', 'fact', tagIn(t, hd + 0.2), { rot: -0.03 });
  }
} });
sfx('paper', at('n_pubs', 'cheques', 0.1), -28, { seed: 741 }); sfx('paper', at('n_pubs', 'hand', 0.3), -28, { seed: 742 }); sfx('paper', at('n_pubs', 'hand', 1.1), -28, { seed: 743 }); sfx('laugh', at('n_pubs', null, 0.6), -34, { seed: 744 });

// ======================================================================= n_going: the country kept going... because people knew who they could trust.
shot('n_going', PB, (S, t) => {
  pose(PB.landlord, { pos: [1.9, 0, -1.85], ry: -0.4, T: S.T, face: 'happy', pose: 'table' });
  PB.pp.forEach((P, i) => pose(P, { pos: [-1.9 + i * 0.62, 0, 0.0 + (i % 2) * 0.5], ry: Math.PI + Math.sin(i) * 0.5, T: S.T, face: i % 2 ? 'laugh' : 'happy', pose: i % 3 === 0 ? 'hug' : 'relax', talk: i % 2 === 1 }));
  PB.pints.forEach((g, i) => { g.visible = true; g.position.set(-1.6 + i * 0.7, 1.11, -0.95); });
  const k = E.io2(clamp(t / S.dur));
  return C(S, { p: [lerp(-0.4, 0.4, k), 1.8, -2.55], l: [-0.1, 1.2, 0.3], f: 50, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), grade: 'memory', vig: 0.5, over: (ctx, S, t) => {
  const tr = S.c('trust', 1.84);
  if (t > tr) tag(ctx, 1300, 860, 'They knew who to trust', 'fact', tagIn(t, tr + 0.2), { rot: 0.03 });
} });
sfx('laugh', at('n_going', null, 0.3), -32, { seed: 751 });

// ======================================================================= f_what: so... what breaks first?
shot('f_what', SN, (S, t) => {
  SN.mood('night');
  return C(S, { p: [0.0, 1.8, 6.0], p2: [0.0, 1.7, 5.4], l: [0, 1.4, -2.6], f: 44, dof: [0.002, 0.004] });
}, { trans: FADE(0.4), vig: 0.45, over: (ctx, S, t) => {
  const wh = S.c('what', 1.15);
  darkBg(ctx, 0.45 * clamp(t / 0.4)); snow(ctx, S.T, 0.6, 60);
  bigWords(ctx, [['WHAT BREAKS', '#fffdf7', 140], ['FIRST?', '#FFD23F', 170]], (t - wh + 0.15) / 0.5, 420, 430);
} });
sfx('thump', at('f_what', 'what', 0.0), -22, { a: { f0: 80, f1: 40, d: 0.3 } });

// ======================================================================= f_not: not the shops. Not the banks. The first thing that breaks is the backup... the cash machine.
shot('f_not', HS, (S, t) => {
  const bk = S.c('banks', 1.35), fs = S.c('first', 2.68), am = S.c('atm', 5.26);
  HS.mood('dusk'); HS.atm.setScreen(t > am ? 'out' : 'welcome'); HS.atm.slotLight.visible = t < am;
  const k = E.io2(clamp((t - fs) / (am - fs)));
  return C(S, { p: [lerp(2.6, 0.9, k), 1.6, lerp(3.2, -0.6, k)], l: [ATM_POS[0], 1.3, ATM_POS[2]], f: 40, dof: [0.002, 0.006] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const bk = S.c('banks', 1.35), fs = S.c('first', 2.68), am = S.c('atm', 5.26);
  const row = (y, txt, p, ok) => { if (p <= 0) return; ctx.save(); ctx.globalAlpha = clamp(p); label(ctx, 200, y, txt, 60, '#fffdf7', 'left', 'Montserrat', 900); F.cross(ctx, 150, y - 20, 26, ok ? 0 : 1); ctx.restore(); };
  if (t < am) { darkBg(ctx, 0.35); row(300, 'Not the shops', (t - 0.1) / 0.3, true); row(400, 'Not the banks', (t - bk) / 0.3, true); if (t > fs) row(520, 'The backup...', (t - fs) / 0.3, true); }
  if (t > am) stamp(ctx, 1450, 330, 'BREAKS FIRST', (t - am - 0.15) / 0.35, RED, -0.07, 1.0);
} });
sfx('pop', at('f_not', null, 0.1), -30, { seed: 761 }); sfx('pop', at('f_not', 'banks', 0.0), -30, { seed: 762 }); sfx('thump', at('f_not', 'atm', 0.2), -22, { a: { f0: 80, f1: 40, d: 0.3 } });

// ======================================================================= f_once: everyone runs to it at once, and by lunchtime it's empty.
shot('f_once', HS, (S, t) => {
  const em = S.c('empty', 1.95);
  HS.mood('day'); HS.atm.setScreen(t > em ? 'out' : 'cash'); HS.atm.slotLight.visible = t < em;
  HS.q.slice(0, 14).forEach((P, i) => { const tgt = [ATM_POS[0] - 0.75 - i * 0.62, 0.14, -2.05]; const k = clamp(t / 1.6); pose(P, { pos: [tgt[0] - (1 - k) * (3 + i * 0.3), 0.14, tgt[2] + (1 - k) * (1.5 + (i % 3) * 0.5)], ry: Math.PI / 2, walk: k < 1 ? t * 16 + i : undefined, T: S.T, face: t > em ? 'sad' : 'surprised' }); });
  return C(S, { p: [2.2, 2.0, 3.2], p2: [1.8, 1.9, 2.8], l: [-2.2, 1.0, -2.2], f: 44, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const em = S.c('empty', 1.95);
  tag(ctx, 330, 230, 'Everyone at once', 'problem', tagIn(t, 0.2), { rot: -0.03 });
  if (t > em) tag(ctx, 330, 330, 'Empty by lunchtime', 'time', tagIn(t, em + 0.2), { rot: 0.03 });
} });
for (let i = 0; i < 10; i++) sfx('footstep', at('f_once', null, 0.05 + i * 0.13), -32, { seed: 771 + i }); sfx('beep', at('f_once', 'empty', 0.1), -26, { a: { f: 330, d: 0.4 } });

// ======================================================================= f_follows: then the bus. The car park. The petrol pump. Everything that only knows how to say tap.
const MF = multi(SN);
shot('f_follows', MF, (S, t) => {
  const pk = S.c('park', 1.36), pm = S.c('pump', 2.37), ev = S.c('everything', 3.77);
  if (t < pk - 0.1) { MF.use(SN); SN.mood('day'); const b = SN.bus; b.visible = true; b.position.set(-9.6 - t * 2.5, 0, 1.6); return C(S, { p: [-3.0, 1.5, -1.6], l: [-8.0, 1.5, 1.2], f: 40, dof: [0.002, 0.004] }); }
  if (t < pm - 0.1) { MF.use(RP); RP.mood('day'); RP.barrier.setScreen('CARD/ONLY', '#ff8a7a'); return C(S, { p: [RPP.barrier[0] - 1.75, 1.2, RPP.barrier[2] - 0.75], l: [RPP.barrier[0] - 0.18, 0.95, RPP.barrier[2] + 0.05], f: 34, t0: pk, dof: [0.005, 0.008] }); }
  MF.use(RP); RP.mood('day'); RP.pump.setScreen(['CARD ONLY'], '#ff8a7a');
  return C(S, { p: [16.0, 1.4, 3.6], p2: [16.0, 1.38, 3.4], l: [15.0, 1.2, 1.5], f: 36, t0: pm, dof: [0.004, 0.007] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const pk = S.c('park', 1.36), pm = S.c('pump', 2.37), ev = S.c('everything', 3.77);
  if (t < pk - 0.1) tag(ctx, 330, 230, 'The bus', 'problem', tagIn(t, 0.1), { rot: -0.03 });
  else if (t < pm - 0.1) tag(ctx, 330, 230, 'The car park', 'problem', tagIn(t, pk + 0.05), { rot: 0.03 });
  else if (t < ev) tag(ctx, 330, 230, 'The petrol pump', 'problem', tagIn(t, pm + 0.05), { rot: -0.03 });
  if (t > ev) {                                                         // a wall of little machines, all saying TAP, all crossed out
    darkBg(ctx, 0.6 * clamp((t - ev) / 0.3));
    for (let i = 0; i < 18; i++) { const p = clamp((t - ev - i * 0.05) / 0.25); if (p <= 0) continue; machine2d(ctx, 330 + (i % 6) * 252, 300 + Math.floor(i / 6) * 230, 0.8, 'tap', p); }
    stamp(ctx, 960, 560, 'TAP', (t - ev - 1.0) / 0.35, RED, -0.06, 2.0);
  }
} });
sfx('whoosh', at('f_follows', 'park', -0.12), -28, { a: { d: 0.25, lo: 400, hi: 3000, peak: 0.6 } }); sfx('whoosh', at('f_follows', 'pump', -0.12), -28, { a: { d: 0.25, lo: 400, hi: 3000, peak: 0.6 } });
for (let i = 0; i < 6; i++) sfx('beep', at('f_follows', 'everything', 0.05 + i * 0.12), -32, { a: { f: 880 + i * 40, d: 0.05 } });

// ======================================================================= f_holds: the thing that never breaks is the oldest payment system there is. People trusting each other.
shot('f_holds', SN, (S, t) => {
  const tr = S.c('trust', 4.82);
  SN.mood('night'); SNX.tabSign.visible = true;
  pose(SNX.nana, { pos: [-1.2, 0.14, -1.6], ry: 0.3, T: S.T, face: 'happy', pose: t > tr ? 'hug' : 'relax' });
  pose(SN.you, { pos: [-0.5, 0.14, -1.45], ry: -0.3, T: S.T, face: 'happy', pose: t > tr ? 'hug' : 'relax' });
  pose(SN.mum, { pos: [0.3, 0.14, -1.6], ry: -0.4, T: S.T, face: 'happy', pose: 'relax' });
  SNX.nb.forEach((P, i) => pose(P, { pos: [-3.4 + i * 1.35 + (i > 1 ? 3.2 : 0), 0.14, -1.2 - (i % 2) * 0.4], ry: (i > 1 ? -0.6 : 0.6), T: S.T, face: i % 2 ? 'laugh' : 'happy', pose: i === 0 ? 'wave' : 'relax', talk: i % 2 === 0 }));
  pose(SNX.grandad, { pos: [1.1, 0.14, -1.9], ry: -0.5, T: S.T, face: 'happy', pose: 'relax' });
  const k = E.io2(clamp(t / S.dur));
  return C(S, { p: [lerp(1.2, 0.4, k), 1.6, lerp(4.6, 3.6, k)], l: [-0.4, 1.2, -1.6], f: 44, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), vig: 0.4, over: (ctx, S, t) => {
  const tr = S.c('trust', 4.82);
  snow(ctx, S.T, 0.6, 60);
  if (t > 0.5) tag(ctx, 330, 230, 'Never breaks', 'fact', tagIn(t, 0.6), { rot: -0.03 });
  if (t > tr) tag(ctx, 1200, 860, 'People trusting each other', 'fact', tagIn(t, tr + 0.2), { rot: 0.03 });
} });
sfx('laugh', at('f_holds', null, 0.6), -34, { seed: 781 }); sfx('twinkle', at('f_holds', 'trust', 0.2), -28, { seed: 782 });

// ======================================================================= f_list: a tab. A biscuit tin. A neighbour with spare gravy.
const ML = multi(SH);
shot('f_list', ML, (S, t) => {
  const tn = S.c('tin', 1.19), gv = S.c('gravy', 2.49);
  if (t < tn - 0.1) { ML.use(SH); tabBook(); return C(S, { p: [1.05, 1.5, -0.05], l: [1.6, 0.88, -0.45], f: 34, dof: [0.006, 0.01] }); }
  if (t < gv - 0.1) { ML.use(NR); NR.tin.lid.visible = false; FILL.visible = true; const w = [WARDX[0] + 0.15, 2.12, WARDX[2] + 0.05]; return C(S, { p: [w[0] + 0.05, 2.5, w[2] + 0.55], l: w, f: 32, t0: tn, dof: [0.006, 0.01] }); }
  ML.use(SN); SN.mood('day');
  pose(SNX.nb[0], { pos: [4.4, 0.14, -2.3], ry: 0.3, T: S.T, face: 'happy', pose: 'hold' });
  carry(SNX.nb[0], SNX.gravy, 1, -0.02, 1.6);
  return C(S, { p: [3.6, 1.45, -0.2], l: [4.4, 1.05, -2.3], f: 40, t0: gv, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const tn = S.c('tin', 1.19), gv = S.c('gravy', 2.49);
  if (t < tn - 0.1) tag(ctx, 1450, 860, 'A tab', 'fact', tagIn(t, 0.1), { rot: -0.03 });
  else if (t < gv - 0.1) tag(ctx, 1450, 860, 'A biscuit tin', 'fact', tagIn(t, tn + 0.05), { rot: 0.03 });
  else tag(ctx, 1300, 860, 'A neighbour with spare gravy', 'fact', tagIn(t, gv + 0.05), { rot: -0.03 });
} });
const WARDX = [-1.0, 0, -2.0];
sfx('pop', at('f_list', 'tin', -0.1), -30, { seed: 791 }); sfx('pop', at('f_list', 'gravy', -0.1), -30, { seed: 792 });

// ======================================================================= f_midnight: at midnight, as the fireworks start, every card machine in Britain beeps back to life.
const MM = multi(SN);
shot('f_midnight', MM, (S, t) => {
  const bp = S.c('beep', 2.7);
  if (t < bp - 0.1) { MM.use(SN); SN.mood('night'); pose(SN.you, { pos: [0.5, 0.14, -1.2], ry: 0.2, T: S.T, face: 'happy', pose: 'cheer', headPitch: -0.4 }); return C(S, { p: [1.6, 1.0, 3.6], p2: [1.4, 1.0, 3.3], l: [0.2, 2.6, -2.6], f: 46, dof: [0.002, 0.004] }); }
  MM.use(SM); SM.tills.forEach((T, i) => { const on = t > bp + i * 0.12; T.cm.setState(on ? 'tap' : 'declined', '£0.00'); T.cm.glow.intensity *= on ? 0.6 : 0.0; });
  return C(S, { p: [5.5, 2.4, 4.0], p2: [5.0, 2.3, 3.6], l: [0, 1.0, 0.2], f: 44, t0: bp, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const bp = S.c('beep', 2.7);
  if (t < bp - 0.1) { fireworks(ctx, S.T, clamp(t / 0.4), 3); snow(ctx, S.T, 0.4, 40); }
  else { darkBg(ctx, 0.3); for (let i = 0; i < 12; i++) { const p = clamp((t - bp - i * 0.08) / 0.25); if (p > 0) machine2d(ctx, 300 + (i % 6) * 264, 260 + Math.floor(i / 6) * 520, 0.7, 'tap', p); } }
} });
for (let i = 0; i < 8; i++) sfx('pop', at('f_midnight', null, 0.3 + i * 0.27), -30, { a: { f0: 200, f1: 80, d: 0.3 } });
for (let i = 0; i < 10; i++) sfx('beep', at('f_midnight', 'beep', i * 0.08), -30, { a: { f: 880 + (i % 3) * 120, d: 0.06 } });

// ======================================================================= f_crisps: you tap your card at the all-night garage for a bag of crisps. Approved.
shot('f_crisps', RP, (S, t) => {
  const ap = S.c('approved', 4.07);
  RP.mood('night');
  const W0 = [RPP.kiosk[0] - 2.4, 0, RPP.kiosk[2] + 0.05];
  RP.kioskCM.setState(t > ap ? 'approved' : 'tap', '£1.20');
  pose(RP.kioskKeeper, { pos: [W0[0] + 0.1, 0, W0[2] - 0.55], ry: 0, T: S.T, face: t > ap ? 'happy' : 'neutral', pose: 'table' });
  pose(RP.you, { pos: [W0[0] + 0.15, 0, W0[2] + 0.85], ry: t > ap + 0.4 ? lerp(Math.PI - 0.7, 0.9, E.io2(clamp((t - ap - 0.4) / 0.5))) : Math.PI - 0.7, T: S.T, face: t > ap ? 'laugh' : 'neutral', pose: t > ap - 0.9 && t < ap + 0.6 ? 'reach' : t > ap ? 'cheer' : 'hold' });
  if (t < ap + 0.6) inHand(RP.you, RP.held.card, 1, [0, -0.03, 0.05], [0.2, 0, 0]);
  if (t > ap) { RP.held.crisps.visible = true; carry(RP.you, RP.held.crisps, 0, 0.0, 1.0); }
  if (t < ap - 1.2) return C(S, { p: [W0[0] + 1.45, 1.55, W0[2] + 1.25], p2: [W0[0] + 1.35, 1.52, W0[2] + 1.15], l: [W0[0] + 0.05, 1.12, W0[2] + 0.5], f: 44, dof: [0.002, 0.004] });
  return C(S, { p: [W0[0] + 1.3, 1.5, W0[2] + 1.1], p2: [W0[0] + 1.25, 1.48, W0[2] + 1.05], l: [W0[0] + 0.05, 1.1, W0[2] + 0.5], f: 40, t0: ap - 1.2, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.4, over: (ctx, S, t) => {
  const ap = S.c('approved', 4.07);
  tag(ctx, 330, 230, 'The all-night garage', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  if (t > ap) declinedPop(ctx, 1400, 420, (t - ap) / 0.4, 1.2, { ok: true, text: 'APPROVED', rot: -0.06 });
} });
sfx('beep', at('f_crisps', 'approved', 0.0), -24, { a: { f: 1320, d: 0.12 } }); sfx('beep', at('f_crisps', 'approved', 0.14), -24, { a: { f: 1760, d: 0.16 } }); sfx('twinkle', at('f_crisps', 'approved', 0.3), -28, { seed: 801 });

// ======================================================================= f_morning: and the next morning, the first thing you do... is pay off your tab.
shot('f_morning', SH, (S, t) => {
  const py = S.c('pay', 2.98);
  SHX.bare(0.4); SHX.cm.setState('tap', '£1.50'); tabBook();
  pose(SHX.keeper, { pos: [2.3, 0, -1.1], ry: -Math.PI / 2, T: S.T, face: 'happy', pose: t > py + 0.6 ? 'write' : 'table' });
  pose(SH.you, { pos: [1.0, 0, -0.85], ry: Math.PI / 2 + 0.3, T: S.T, face: 'happy', pose: t > py - 0.2 ? 'reach' : 'relax' });
  if (t > py - 0.2) inHand(SH.you, SHX.held.coins, 1, [0, -0.03, 0.05], [0, 0, 0]);
  return C(S, { p: [1.0, 1.55, 1.2], p2: [1.05, 1.53, 1.05], l: [1.8, 1.05, -0.9], f: 38, dof: [0.003, 0.006] });
}, { trans: FADE(0.5), vig: 0.35, over: (ctx, S, t) => {
  const py = S.c('pay', 2.98);
  tag(ctx, 330, 230, '1 January', 'time', tagIn(t, 0.3), { rot: -0.03 });
  if (t > py) tabPage(ctx, 1380, 470, 1, TABROWS, 5, (t - py - 0.4) / 0.5);
} });
sfx('bell', at('f_morning', null, 0.2), -28, { seed: 811 }); sfx('coin', at('f_morning', 'pay', 0.1), -28, { seed: 812 }); sfx('pen', at('f_morning', 'pay', 0.45), -28, { seed: 813 });

// ======================================================================= z_q: if every card stopped tomorrow, how long would the cash in your pocket last? Tell me in the comments.
shot('z_q', SN, (S, t) => {
  SN.mood('day');
  pose(SN.you, { pos: [0.4, 0.14, -1.0], ry: 0.15, T: S.T, face: 'happy', pose: 'think' });
  return C(S, { p: [0.9, 1.4, 2.4], l: [0.3, 1.1, -1.0], f: 40, dof: [0.003, 0.006] });
}, { trans: DISS(0.4), vig: 0.35, over: (ctx, S, t) => {
  const yu = S.c('you', 1.76), cm = S.c('comments', 6.75);
  darkBg(ctx, 0.35 * clamp((t - yu + 0.3) / 0.4)); snow(ctx, S.T, 0.4, 40);
  questionCard(ctx, (t - yu + 0.2) / 0.5, [['If every card stopped tomorrow...', 68, INK], ['how long would your cash last?', 66, RED]]);
  if (t > cm) { ctx.save(); const k = E.outBack(clamp((t - cm) / 0.4)); ctx.translate(960, 820); ctx.scale(k, k); ctx.fillStyle = '#fffdf7'; rr(ctx, -390, -60, 780, 120, 60); ctx.fill(); label(ctx, 0, 18, 'Tell me in the comments', 52, INK, 'center', 'Montserrat', 900); ctx.restore(); }
} });
sfx('pop', at('z_q', 'you', -0.2), -27, { a: { f0: 400, f1: 900, d: 0.08 } }); sfx('pop', at('z_q', 'comments', 0.0), -28, { a: { f0: 600, f1: 1200, d: 0.06 } });

// ======================================================================= z_next: on Friday... an extra pound of muscle. Tomorrow, another one. Every single day.
shot('z_next', BR, (S, t) => {
  const ms = S.c('muscle', 1.37), tm = S.c('tomorrow', 4.13), ev = S.c('every', 6.01);
  if (BR.mood) BR.mood('day');
  const g = 1 + 0.12 * E.outBack(clamp((t - ms) / 0.4)) + 0.12 * E.outBack(clamp((t - tm) / 0.4)) + 0.25 * clamp((t - ev) / 1.2);
  pose(BR.you, { pos: [0.2, 0, 0.2], ry: 0.1, T: S.T, face: t > ms ? 'shocked' : 'asleep', pose: t > ms ? 'cheer' : 'stretch' });
  BR.you.root.scale.set(g, 1 + (g - 1) * 0.4, g);
  return C(S, { p: [0.3, 1.25, 2.6], p2: [0.3, 1.25, 2.4], l: [0.2, 1.0, 0.2], f: 42, dof: [0.003, 0.006] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const ms = S.c('muscle', 1.37), tm = S.c('tomorrow', 4.13), ev = S.c('every', 6.01);
  tag(ctx, 330, 230, 'Coming Friday', 'time', tagIn(t, 0.2), { rot: -0.03 });
  if (t > ms) tag(ctx, 330, 330, '+1 lb of muscle', 'fact', tagIn(t, ms + 0.2), { rot: 0.03 });
  if (t > tm) tag(ctx, 330, 430, '+1 lb more', 'fact', tagIn(t, tm + 0.1), { rot: -0.03 });
  if (t > ev) tag(ctx, 330, 530, 'Every single day', 'problem', tagIn(t, ev + 0.1), { rot: 0.03 });
} });
sfx('pop', at('z_next', 'muscle', 0.1), -26, { a: { f0: 300, f1: 700, d: 0.1 } }); sfx('pop', at('z_next', 'tomorrow', 0.1), -26, { a: { f0: 320, f1: 760, d: 0.1 } }); sfx('pop', at('z_next', 'every', 0.1), -26, { a: { f0: 340, f1: 820, d: 0.1 } });
{ const r0 = BR.reset; BR.reset = () => { r0 && r0(); BR.you.root.scale.setScalar(1); }; }

// ======================================================================= z_tease: by the end of the month your clothes won't fit. By the end of the year... you won't fit through your own front door.
shot('z_tease', SN, (S, t) => {
  const yr = S.c('year', 3.76), dr = S.c('door', 5.19);
  SN.mood('day');
  const g = t < yr ? 1.25 : lerp(1.25, 2.1, E.out3(clamp((t - yr) / 1.2)));
  pose(SN.you, { pos: [6.6, 0.14, -1.5], ry: t > dr ? lerp(Math.PI, 0.78, E.io2(clamp((t - dr) / 0.5))) : Math.PI, T: S.T, face: t > dr ? 'shocked' : 'neutral', pose: t > dr ? 'facepalm' : 'relax' });
  SN.you.root.scale.set(g, 1 + (g - 1) * 0.75, g);
  if (t < yr - 0.1) return C(S, { p: [7.6, 1.6, 2.0], l: [6.6, 1.2, -1.6], f: 40, dof: [0.002, 0.004] });
  return C(S, { p: [9.0, 1.7, 0.9], p2: [8.9, 1.68, 0.8], l: [6.6, 1.4, -2.2], f: 48, t0: yr, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const yr = S.c('year', 3.76), dr = S.c('door', 5.19);
  if (t < yr) tag(ctx, 330, 230, 'End of the month', 'time', tagIn(t, 0.3), { rot: -0.03 });
  else tag(ctx, 110, 200, 'End of the year', 'time', tagIn(t, yr + 0.1), { rot: 0.03 });
  if (t > dr + 0.8) { ctx.save(); const k = E.outBack(clamp((t - dr - 0.8) / 0.5)); ctx.translate(960, 700); ctx.scale(k, k); ctx.fillStyle = 'rgba(16,10,6,0.82)'; rr(ctx, -520, -70, 1040, 140, 24); ctx.fill(); label(ctx, 0, -6, 'What if you gained a pound of muscle every day?', 40, '#fffdf7', 'center', 'Montserrat', 800); label(ctx, 0, 46, 'New video on Friday', 40, '#FFD23F', 'center', 'Caveat', 700); ctx.restore(); }
} });
sfx('thump', at('z_tease', 'door', 0.3), -22, { a: { f0: 70, f1: 40, d: 0.35 } }); sfx('thump', at('z_tease', 'door', 0.8), -24, { a: { f0: 70, f1: 40, d: 0.3 } });
{ const r0 = SN.reset; SN.reset = () => { r0(); SN.you.root.scale.setScalar(1); }; }
