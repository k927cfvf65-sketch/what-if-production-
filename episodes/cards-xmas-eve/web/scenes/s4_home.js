// HOUR 6 (3:00 pm): getting home. Almost everyone taps on the bus; London buses haven't taken cash since July 2014. Tap, or nothing.
// The driver shakes his head; the doors close. Mum comes instead: the car park barrier wants a card, so does the petrol pump, and the fuel
// light is on. The taxi rank: card only. So you walk home, and by four it's dark.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SN, RP, RPP } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, darkBg, snow, declinedPop, F, label, board, SNX, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { stageCard } from './pfx.js';
import { declinedSfx } from './s1_open.js';

const STOP = [-6.4, 0.14, -2.3];
const busAt = (x) => { const b = SN.bus; b.visible = true; b.position.set(x, 0, 1.6); b.rotation.y = 0; };
const driver = (S, st = {}) => { SN.driver.root.visible = true; SN.driver.set({ pos: [3.62, 0.52, 0.45], ry: Math.PI / 2, seated: true, T: S.T, face: 'neutral', pose: 'table', headYaw: -0.55, ...st }); };
const scr = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return toScreen(worldOf(obj, off)); };

// ======================================================================= b_label: Hour six. Getting home.
shot('b_label', SN, (S, t) => {
  SN.mood('day');
  pose(SN.you, { pos: [-1.0 - t * 0.5, 0.14, -0.9], ry: -Math.PI / 2, walk: t * 12, T: S.T, face: 'neutral' });
  return C(S, { p: [2.5, 1.8, 5.0], p2: [1.8, 1.7, 4.6], l: [-2.5, 1.2, -1.2], f: 42, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.3, over: (ctx, S, t) => {
  snow(ctx, S.T, 0.5, 50);
  stageCard(ctx, (t - 0.1) / 0.6, 'HOUR 6', '3:00 pm', { out: (t - 1.85) / 0.3 });
} });
sfx('paper', at('b_label', null, 0.05), -24, { seed: 301 }); sfx('thump', at('b_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// ======================================================================= b_bus: you head for the bus. These days, almost everyone just taps on
shot('b_bus', SN, (S, t) => {
  const tp = S.c('tap', 1.74);
  SN.mood('day');
  const w = walk(t, 0, 1.6, [-3.4, 0.14, -0.9], [STOP[0] + 0.8, 0.14, -1.1], 12);
  pose(SN.you, { pos: w.pos, ry: t < 1.6 ? w.ry : lerp(-Math.PI / 2, -0.9, E.io2(clamp((t - 1.6) / 0.5))), walk: w.walk, T: S.T, face: 'neutral', pose: t > tp ? 'hold' : 'relax' });
  if (t > tp) inHand(SN.you, SNcard(), 1, [0, -0.03, 0.05], [0.2, 0, 0]);
  SN.q.slice(0, 3).forEach((P, i) => pose(P, { pos: [STOP[0] - 0.6 + i * 0.5, 0.14, -1.5], ry: -0.9 + i * 0.25, T: S.T, face: 'neutral', pose: i === 1 ? 'phone' : 'relax' }));
  return C(S, { p: [-2.0, 1.6, 3.2], p2: [-2.8, 1.55, 2.8], l: [-6.2, 1.1, -1.4], f: 40, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.3, over: (ctx, S, t) => {
  const tp = S.c('tap', 1.74);
  snow(ctx, S.T, 0.5, 50);
  if (t > tp) { const h = handAt(SN.you, 1); tag(ctx, h.x + 160, h.y - 120, 'Tap on', 'fact', tagIn(t, tp + 0.1), { rot: -0.03 }); }
} });
const SNcard = () => SNX.card;
sfx('footstep', at('b_bus', null, 0.1), -36, { seed: 311 }); sfx('footstep', at('b_bus', null, 0.6), -36, { seed: 312 }); sfx('footstep', at('b_bus', null, 1.1), -36, { seed: 313 });

// ======================================================================= b_fact: in London, no cash bus fares since July 2014. Tap, or nothing. Today, it's nothing.
shot('b_fact', SN, (S, t) => {
  const nt = S.c('nothing', 8.41);
  SN.mood('day');
  pose(SN.you, { pos: [STOP[0] + 0.8, 0.14, -1.1], ry: 0.35, T: S.T, face: t > nt ? 'sad' : 'neutral', pose: 'hold', headPitch: t > nt ? 0.25 : 0 });
  inHand(SN.you, SNcard(), 1, [0, -0.03, 0.05], [0.2, 0, 0]);
  return C(S, { p: [-4.3, 1.4, 1.9], p2: [-4.55, 1.38, 1.6], l: [-5.6, 1.15, -1.1], f: 38, dof: [0.004, 0.007] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const t2 = S.c('tap2', 6.07), nt = S.c('nothing', 8.41);
  snow(ctx, S.T, 0.5, 50);
  // a little sign: a coin, crossed out
  const x = 400, y = 400, p = clamp((t - 0.4) / 0.4);
  if (p > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(E.outBack(p), E.outBack(p)); ctx.fillStyle = '#fffdf7'; rr(ctx, -150, -150, 300, 300, 30); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -150, -150, 300, 300, 30); ctx.stroke();
    ctx.fillStyle = '#d9a83a'; ctx.beginPath(); ctx.arc(0, -20, 70, 0, TAU); ctx.fill(); ctx.fillStyle = '#b8862a'; ctx.font = '900 70px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('£', 0, -16);
    ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, -20, 96, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-68, -88); ctx.lineTo(68, 48); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '900 34px Montserrat'; ctx.fillText('NO CASH FARES', 0, 112); ctx.restore(); }
  if (t > t2) { tag(ctx, 250, 670, 'Tap', 'fact', tagIn(t, t2), { rot: -0.03 }); tag(ctx, 250, 770, '...or nothing', 'problem', tagIn(t, t2 + 0.8), { rot: 0.03 }); }
  if (t > nt) stamp(ctx, 1480, 560, 'NOTHING', (t - nt - 0.1) / 0.35, RED, -0.08, 1.1);
} });
sfx('thump', at('b_fact', 'nothing', 0.15), -22, { a: { f0: 90, f1: 45, d: 0.25 } });

// ======================================================================= b_driver: the bus pulls up anyway. The driver looks at your card, shakes his head; no coins either. The doors close.
shot('b_driver', SN, (S, t) => {
  const dv = S.c('driver', 2.1), sh = S.c('shake', 3.9), cn = S.c('coins', 5.43), dr = S.c('doors', 7.88);
  SN.mood('day');
  const arrive = E.out3(clamp(t / 1.9)), leave = E.in2(clamp((t - dr - 0.3) / 1.6));
  const bx = lerp(-22, -9.6, arrive) + leave * 14; busAt(bx);
  driver(S, { headYaw: t > sh && t < cn + 0.8 ? Math.sin(t * 9) * 0.35 : t > dv ? -0.5 : 0, face: t > sh ? 'sad' : 'neutral', headPitch: t > dv && t < sh ? 0.2 : 0 });
  pose(SN.you, { pos: t < dv - 0.1 ? [STOP[0] + 0.8, 0.14, -1.1] : [-6.75, 0.14, -0.3], ry: t < dv - 0.1 ? -0.9 : t > dr ? lerp(0.75, 1.9, E.io2(clamp((t - dr - 0.6) / 0.6))) : 0.75, T: S.T, face: t > dr ? 'sad' : t > sh ? 'surprised' : 'neutral', pose: t > dv && t < dr ? { l: [0.2, 0, -0.2], r: [1.2, 0.2, -0.5] } : 'relax' });
  if (t > dv && t < dr) inHand(SN.you, SNcard(), 1, [0, -0.03, 0.05], [0.2, 0, 0]);
  if (t < dv - 0.1) return C(S, { p: [-2.2, 1.5, 4.2], p2: [-3.0, 1.5, 3.8], l: [-7.5, 1.4, 0.6], f: 40, dof: [0.002, 0.004] });
  if (t < dr - 0.2) return C(S, { p: [-3.3, 1.4, -1.15], p2: [-3.5, 1.4, -1.0], l: [-6.4, 1.32, 0.85], f: 31, t0: dv, dof: [0.004, 0.007] });
  return C(S, { p: [-2.7, 1.5, -2.1], p2: [-3.0, 1.48, -2.0], l: [-6.6, 1.1, 0.1], f: 36, t0: dr, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const dv = S.c('driver', 2.1), sh = S.c('shake', 3.9), cn = S.c('coins', 5.43), dr = S.c('doors', 7.88);
  snow(ctx, S.T, 0.5, 50);
  if (t > cn && t < dr - 0.2) { const h = headAt(SN.driver, [0, 0.1, 0.1]); F.speech(ctx, h, 'Sorry. No cash either.', t - cn, { dx: -300, dy: -150, size: 44 }); }
  if (t > dr) tag(ctx, 1450, 860, 'Doors close', 'problem', tagIn(t, dr + 0.1), { rot: -0.03 });
} });
sfx('whoosh', at('b_driver', null, 0.0), -26, { a: { d: 1.9, lo: 120, hi: 400, peak: 0.6 } }); sfx('thump', at('b_driver', null, 1.85), -30, { a: { f0: 60, f1: 40, d: 0.3 } });
sfx('whoosh', at('b_driver', 'doors', 0), -24, { a: { d: 0.45, lo: 2500, hi: 600, peak: 0.6 } }); sfx('thump', at('b_driver', 'doors', 0.4), -26, { a: { f0: 120, f1: 60, d: 0.15 } });
sfx('whoosh', at('b_driver', 'doors', 0.4), -28, { a: { d: 1.6, lo: 120, hi: 400, peak: 0.6 } });

// ======================================================================= b_car: so Mum comes. The barrier wants a card. So does the petrol pump. And the fuel light is already on.
shot('b_car', RP, (S, t) => {
  const br = S.c('barrier', 2.61), pm = S.c('pump', 4.96), lt = S.c('light', 6.52);
  RP.mood('day'); RP.mumCar.visible = true;
  if (t < pm - 0.15) {
    RP.mumCar.position.set(RPP.barrier[0] - 2.4, 0, RPP.barrier[2] + 1.6); RP.mumCar.rotation.y = 0;
    RP.barrier.setScreen(t > br ? 'CARD/ONLY' : 'INSERT CARD', t > br ? '#ff8a7a' : '#e8f0fa');
    if (t < br - 0.1) return C(S, { p: [2.0, 1.8, 9.5], p2: [3.0, 1.7, 8.8], l: [7.0, 1.0, 4.5], f: 42, dof: [0.002, 0.004] });
    return C(S, { p: [RPP.barrier[0] - 1.75, 1.2, RPP.barrier[2] - 0.75], p2: [RPP.barrier[0] - 1.6, 1.18, RPP.barrier[2] - 0.65], l: [RPP.barrier[0] - 0.18, 0.95, RPP.barrier[2] + 0.05], f: 32, t0: br, dof: [0.005, 0.008] });
  }
  RP.mumCar.position.set(16.6, 0, 3.2); RP.mumCar.rotation.y = Math.PI;
  RP.pump.setScreen(['CARD ONLY'], '#ff8a7a');
  pose(RP.mum, { pos: [15.1, 0, 2.9], ry: -0.55, T: S.T, face: 'sad', pose: t > lt ? 'facepalm' : 'shrug' });
  return C(S, { p: [12.6, 1.7, 5.6], p2: [12.9, 1.65, 5.2], l: [15.4, 1.2, 1.6], f: 40, t0: pm, dof: [0.003, 0.006] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const pm = S.c('pump', 4.96), lt = S.c('light', 6.52);
  if (t > 0.3 && t < 2.4) tag(ctx, 330, 230, 'Mum to the rescue', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  if (t > lt) {                                                     // the fuel gauge, needle on empty, amber light
    const x = 400, y = 700, p = clamp((t - lt) / 0.35); ctx.save(); ctx.translate(x, y); ctx.scale(E.outBack(p), E.outBack(p));
    ctx.fillStyle = 'rgba(16,10,6,0.88)'; rr(ctx, -200, -150, 400, 260, 30); ctx.fill();
    ctx.strokeStyle = '#e8f0fa'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 40, 130, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = '#e8f0fa'; ctx.font = '900 34px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('E', -122, 6); ctx.fillText('F', 122, 6);
    const a = Math.PI * 1.2 + Math.sin(S.T * 3) * 0.02; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(Math.cos(a) * 118, 40 + Math.sin(a) * 118); ctx.stroke();
    const on = Math.floor(S.T * 2) % 2 === 0; ctx.fillStyle = on ? AMBER : '#5a4010'; ctx.beginPath(); ctx.arc(0, 60, 26, 0, TAU); ctx.fill(); if (on) { ctx.shadowColor = AMBER; ctx.shadowBlur = 30; ctx.fill(); }
    ctx.restore();
  }
} });
sfx('beep', at('b_car', 'barrier', 0.1), -26, { a: { f: 520, d: 0.2 } }); sfx('beep', at('b_car', 'pump', 0.2), -26, { a: { f: 520, d: 0.2 } });
for (let i = 0; i < 3; i++) sfx('beep', at('b_car', 'light', 0.1 + i * 0.5), -30, { a: { f: 880, d: 0.08 } });

// ======================================================================= b_taxi: the taxi rank has a sign. Card only. So you walk home... and by four o'clock, it's dark
const MT = multi(RP);
shot('b_taxi', MT, (S, t) => {
  const co = S.c('cardonly', 2.07), wk = S.c('walk', 3.65), dk = S.c('dark', 5.12);
  if (t < wk - 0.15) {
    MT.use(RP); RP.mood('dusk');
    pose(RP.you, { pos: [RPP.taxi[0] + 0.9, 0, RPP.taxi[2] + 1.0], ry: 0.55, headPitch: t < co ? -0.25 : 0.15, T: S.T, face: t > co ? 'sad' : 'neutral' });
    pose(RP.mum, { pos: [RPP.taxi[0] + 1.65, 0, RPP.taxi[2] + 1.25], ry: 0.45, T: S.T, face: t > co ? 'sad' : 'neutral', pose: 'cross' });
    return C(S, { p: [RPP.taxi[0] + 2.7, 1.6, RPP.taxi[2] + 3.5], p2: [RPP.taxi[0] + 2.5, 1.58, RPP.taxi[2] + 3.3], l: [RPP.taxi[0] + 0.6, 1.45, RPP.taxi[2] + 0.2], f: 36, dof: [0.003, 0.006] });
  }
  MT.use(SN); SN.mood(t > dk ? 'night' : 'day');
  const px = 7.5 - (t - wk) * 1.1;
  pose(SN.you, { pos: [px, 0.14, -0.6], ry: -Math.PI / 2 + 0.25, walk: t * 12, T: S.T, face: 'sad' });
  pose(SN.mum, { pos: [px + 0.55, 0.14, -1.0], ry: -Math.PI / 2 + 0.25, walk: t * 11, T: S.T, face: 'sad', pose: 'down' });
  return C(S, { p: [px - 3.4, 1.45, 2.6], l: [px - 0.1, 1.05, -0.8], f: 40, dof: [0.003, 0.005] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const co = S.c('cardonly', 2.07), wk = S.c('walk', 3.65), dk = S.c('dark', 5.12);
  if (t > co && t < wk - 0.15) { const s = scr(RP.taxi, [0, 2.0, 0.1]); ring(ctx, s.x, s.y, 190, 110, (t - co) / 0.4); }
  if (t > wk) snow(ctx, S.T, 0.7, 70);
  if (t > dk) tag(ctx, 330, 230, '4:00 pm', 'time', tagIn(t, dk), { rot: -0.03 });
} });
for (let i = 0; i < 9; i++) sfx('footstep', at('b_taxi', 'walk', i * 0.42), -36, { seed: 330 + i });
