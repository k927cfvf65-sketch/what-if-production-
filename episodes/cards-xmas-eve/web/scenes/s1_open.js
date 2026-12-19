// COLD OPEN: Christmas Eve, 9 am, a packed supermarket. You tap your card: declined. Again: declined. The man with the turkey: declined.
// Every till in the shop. The rule (every card payment in Britain stopped, until the new year), the catch, the promise, and Hour one.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SM, HS, SN, NR, TILL_X } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, bigWords, rewind, declinedPop, machine2d, darkBg, F, label, board, INK, RED, GREEN, CP } from './cx.js';
import { stageCard } from './pfx.js';

// ---------------------------------------------------------------- shared staging in the supermarket (exported for Hour 1)
export const LANE = (l) => TILL_X[l] + 0.75;                       // customers stand on the +x side of each counter
const CM_RY = Math.PI / 2 - 0.3;
{ const r0 = SM.reset; SM.reset = () => { r0(); for (const T of SM.tills) { T.cm.rotation.y = CM_RY; T.cm.glow.intensity = 0; } }; }
// queues in every lane: k-th person behind lane l. skip: names of lanes/slots to leave empty
export function queues(S, o = {}) {
  const n = o.n ?? 5, faces = o.faces || ['neutral', 'happy', 'neutral', 'talk'], lanes = o.lanes || [0, 1, 2, 3];
  let i = 0;
  for (const l of lanes) for (let k = 0; k < n; k++) {
    const P = SM.crowd[i++]; if (!P) return;
    if (l === 1 && k < (o.skip1 ?? 2)) continue;                    // your lane: you and the turkey man stand at the front
    const z = 1.25 + k * 0.82 + (l % 2) * 0.12, sway = Math.sin(S.T * 0.6 + i) * 0.03;
    pose(P, { pos: [LANE(l) + sway, 0, z], ry: Math.PI + (i % 3 - 1) * 0.12, T: S.T, face: o.face ? o.face(i, l, k) : faces[i % faces.length], pose: o.pose ? o.pose(i, l, k) : (i % 4 === 1 ? 'hold' : 'relax'),
      headYaw: o.yaw ? o.yaw(i) : (i % 5 - 2) * 0.12, look: o.look });
    if (o.trolleys !== false && k < 3) { const t = SM.trolleys[1 + (i % 9)]; if (t && !t.visible) { t.visible = true; t.position.set(LANE(l) - 0.05, 0, z - 0.45); t.rotation.y = Math.PI; } }
  }
}
// you at the front of lane 2, the cashier, the turkey man behind you, your full trolley
export function frontOfLane(S, st = {}) {
  const x = TILL_X[1];
  pose(SM.you, { pos: [x + 0.72, 0, 0.12], ry: -Math.PI / 2 + 0.25, T: S.T, face: 'neutral', pose: 'relax', ...st.you });
  pose(SM.cashier, { pos: [x - 0.72, 0, -0.15], ry: Math.PI / 2, T: S.T, face: 'happy', pose: 'table', ...st.cashier });
  pose(SM.turkeyMan, { pos: [x + 0.85, 0, 1.15], ry: Math.PI - 0.15, T: S.T, face: 'neutral', pose: 'hold', ...st.turkey });
  const t = SM.myTrolley; t.visible = true; t.position.set(x + 0.88, 0, 0.75); t.rotation.y = Math.PI;
  inHand(SM.turkeyMan, SM.held.turkey, 0, [0.05, -0.12, 0.12], [0, 0.4, 0]); SM.held.turkey.scale.setScalar(0.85);
}
export const cmAt = (cm, off = [0, 0.04, 0.02]) => { cm.updateMatrixWorld(true); return toScreen(worldOf(cm.head, off)); };
// a card held up to the machine: in the right hand; tapping (k 0..1 = moving in)
export function tapCard(P, card, side = 1) { inHand(P, card, side, [0, -0.03, 0.05], [0.2, 0, 0]); }
// low two-tone buzz for DECLINED, a bright chirp for APPROVED
export const declinedSfx = (t, g = -22) => { sfx('beep', t, g, { a: { f: 440, d: 0.14 } }); sfx('beep', t + 0.17, g, { a: { f: 330, d: 0.26 } }); };
export const approvedSfx = (t, g = -22) => { sfx('beep', t, g, { a: { f: 1320, d: 0.08 } }); sfx('beep', t + 0.1, g - 2, { a: { f: 1760, d: 0.12 } }); };
export const scanSfx = (t, n, gap = 0.42, g = -32) => { for (let i = 0; i < n; i++) sfx('beep', t + i * gap, g + (i % 2), { a: { f: 2100, d: 0.05 } }); };

// ======================================================================= o_till: the thumbnail frame, then the packed supermarket at 9 am
shot('o_till', SM, (S, t) => {
  const pk = S.c('packed', 3.36);
  if (t < 1.4) {                                                     // the thumbnail: a huge red DECLINED machine, the queue behind
    SM.cm.rotation.y = Math.PI / 2 + 0.95; SM.cm.setState('declined');
    queues(S, { n: 4, skip1: 0, lanes: [1, 2], trolleys: false, face: (i) => (i % 3 === 0 ? 'shocked' : 'surprised'), pose: (i) => (i % 3 === 1 ? 'cheeks' : i % 3 === 2 ? 'hips' : 'relax'), yaw: () => 0, look: { x: 0, y: 0 } });
    return C(S, { p: [TILL_X[1] + 0.7, 1.12, -1.05], p2: [TILL_X[1] + 0.71, 1.12, -1.0], l: [TILL_X[1] + 0.62, 1.12, 1.6], f: 46, dof: [0.012, 0.012] });
  }
  queues(S, { n: 6 });
  frontOfLane(S, { you: { pos: [TILL_X[1] + 0.8, 0, 1.4], ry: Math.PI, pose: 'relax' }, turkey: { pos: [TILL_X[1] + 0.85, 0, 2.3] } });
  SM.myTrolley.position.set(TILL_X[1] + 0.85, 0, 0.95);
  return C(S, { p: [5.6, 3.3, 9.0], p2: [3.2, 2.6, 6.4], l: [0.4, 1.2, -0.6], l2: [-0.4, 1.0, 0.2], f: 44, f2: 40, t0: 1.4, dof: [0.003, 0.005] });
}, { vig: 0.3, over: (ctx, S, t) => {
  const nn = S.c('nine', 1.76);
  if (t < 1.4) { declinedPop(ctx, cmAt(SM.cm).x - 60, cmAt(SM.cm).y - 200, 1, 1.25); bigWords(ctx, [['EVERY CARD', '#ffffff', 140], ['DECLINED.', '#FFD23F', 180]], 1, 70, 190); }
  rewind(ctx, t < 1.4 ? clamp((t - 1.12) / 0.3) : clamp(1 - (t - 1.4) / 0.25), S.T);
  if (t > 1.4) { tag(ctx, 330, 760, 'Christmas Eve', 'time', tagIn(t, 1.6), { rot: -0.04 }); if (t > nn) tag(ctx, 330, 860, '9:00 am', 'time', tagIn(t, nn), { rot: 0.03 }); }
} });
declinedSfx(at('o_till', null, 0.1), -20);
sfx('whoosh', at('o_till', null, 1.12), -24, { a: { d: 0.4, lo: 2000, hi: 300, peak: 0.6 } });
scanSfx(at('o_till', null, 1.8), 8, 0.5, -36);

// ======================================================================= o_tap: the front of the queue, a trolley full of Christmas dinner. Tap... declined.
shot('o_tap', SM, (S, t) => {
  const tp = S.c('tap', 3.97), dc = S.c('declined', 6.02);
  queues(S, { n: 4 });
  const reach = t > tp - 0.4;
  frontOfLane(S, { you: { pose: reach ? { l: [0.2, 0, -0.2], r: [1.1, 0.25, -0.5] } : 'relax', face: t > dc ? 'shocked' : t > tp ? 'neutral' : 'happy', headPitch: reach ? 0.25 : 0.05, headYaw: reach ? -0.2 : 0 },
    cashier: { pose: t < tp - 0.6 ? 'type' : 'table', face: t > dc ? 'surprised' : 'happy' } });
  if (reach) tapCard(SM.you, SM.held.card);
  SM.cm.setState(t > dc ? 'declined' : t > tp + 0.2 ? 'wait' : 'tap', '£86.40', t * 2);
  if (t < tp - 0.5) return C(S, { p: [TILL_X[1] + 2.6, 1.55, 1.7], p2: [TILL_X[1] + 2.2, 1.5, 1.4], l: [TILL_X[1] + 0.3, 1.0, 0.1], f: 38, dof: [0.004, 0.007] });
  const m = SM.cm.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [m.x + 0.64, m.y + 0.44, m.z - 0.14], p2: [m.x + 0.56, m.y + 0.4, m.z - 0.12], l: [m.x, m.y + 0.16, m.z], f: 36, t0: tp - 0.5, dof: [0.01, 0.012], kick: [dc, 7, 0.4] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const tp = S.c('tap', 3.97), dc = S.c('declined', 6.02);
  if (t > 0.5 && t < tp - 0.5) { const h = headTop(SM.you, 0.3); tag(ctx, h.x + 120, h.y - 40, '£86.40', 'fact', tagIn(t, 1.0), { rot: -0.04 }); }
  if (t > dc) { const m = cmAt(SM.cm); declinedPop(ctx, m.x, m.y - 190, t - dc, 1.3); F.flash(ctx, clamp(1 - (t - dc) / 0.2) * 0.18, '#ff3a2a'); }
} });
scanSfx(at('o_tap', null, 0.3), 6, 0.45, -34);
sfx('click', at('o_tap', 'tap', 0.1), -28, { a: { f: 2600, d: 0.02 } }); sfx('beep', at('o_tap', 'tap', 0.25), -32, { a: { f: 1800, d: 0.06 } });
declinedSfx(at('o_tap', 'declined', 0));

// ======================================================================= o_again: you try again (declined); the man with the turkey tries his (declined)
shot('o_again', SM, (S, t) => {
  const ag = S.c('again', 1.41), bh = S.c('behind', 2.53), hs = S.c('his', 5.72);
  queues(S, { n: 4, face: (i) => (t > bh && i % 2 ? 'surprised' : 'neutral') });
  const manGoes = t > bh;
  frontOfLane(S, {
    you: manGoes ? { pos: [TILL_X[1] + 0.95, 0, 0.55], ry: -Math.PI / 2 - 0.6, face: 'sad', pose: 'shrug', headYaw: -0.3 } : { pose: { l: [0.2, 0, -0.2], r: [1.1, 0.25, -0.5] }, face: t > ag + 0.3 ? 'shocked' : 'determined', headPitch: 0.25 },
    turkey: manGoes ? { pos: [TILL_X[1] + 0.72, 0, 0.1], ry: -Math.PI / 2 + 0.2, pose: t > hs - 0.6 ? { l: [0.6, 0.2, -0.4], r: [1.1, 0.25, -0.5] } : 'hold', face: t > hs ? 'shocked' : 'determined', headPitch: 0.2 } : {},
    cashier: { face: 'surprised' } });
  if (!manGoes) tapCard(SM.you, SM.held.card); else tapCard(SM.turkeyMan, SM.held.card2);
  SM.cm.setState(!manGoes ? (t > ag ? 'declined' : 'wait') : (t > hs ? 'declined' : t > hs - 0.8 ? 'wait' : 'tap'), '£86.40', t * 2);
  return C(S, { p: [TILL_X[1] + 2.5, 1.45, -0.9], p2: [TILL_X[1] + 2.3, 1.42, -0.75], l: [TILL_X[1] + 0.5, 1.05, 0.35], f: 38, dof: [0.004, 0.007] });
}, { trans: DISS(0.25), vig: 0.35, over: (ctx, S, t) => {
  const ag = S.c('again', 1.41), bh = S.c('behind', 2.53), hs = S.c('his', 5.72), m = cmAt(SM.cm);
  if (t > ag && t < bh) declinedPop(ctx, m.x, m.y - 170, t - ag, 1.1);
  if (t > hs) declinedPop(ctx, m.x, m.y - 170, t - hs, 1.25, { rot: 0.04 });
} });
declinedSfx(at('o_again', 'again', 0)); declinedSfx(at('o_again', 'his', 0));
sfx('footstep', at('o_again', 'behind', 0.1), -34, { seed: 21 }); sfx('rustle', at('o_again', 'behind', 0.4), -32, { seed: 22 });

// ======================================================================= o_shop: and across the whole shop... every till says the same word
shot('o_shop', SM, (S, t) => {
  const ev = S.c('every', 2.11);
  queues(S, { n: 6, face: (i) => (t > ev + 0.3 + (i % 4) * 0.15 ? (i % 2 ? 'shocked' : 'surprised') : 'neutral'), yaw: (i) => (t > ev ? Math.sin(i) * 0.5 : 0) });
  frontOfLane(S, { you: { face: 'sad' }, cashier: { face: 'surprised' }, turkey: { face: 'shocked' } });
  SM.tills.forEach((T, i) => T.cm.setState(t > ev + i * 0.18 ? 'declined' : 'tap'));
  return C(S, { p: [0, 2.6, 6.8], p2: [0, 3.0, 8.0], l: [0, 1.1, -0.2], f: 46, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const ev = S.c('every', 2.11);
  SM.tills.forEach((T, i) => { const m = cmAt(T.cm); declinedPop(ctx, m.x, m.y - 110, t - ev - i * 0.18, 0.75, { rot: (i % 2 ? 0.04 : -0.04) }); });
} });
for (let i = 0; i < 4; i++) declinedSfx(at('o_shop', 'every', i * 0.18), -26 - i);

// ======================================================================= o_rule: at 9 this morning every card payment in Britain stopped. Debit. Credit. Phones and watches.
shot('o_rule', SM, (S, t) => {
  SM.lineup.visible = true; SM.lineup.position.set(TILL_X[1] + 0.05, 0.87, 0.55); SM.lineup.rotation.set(0, 0, 0);
  SM.lineup.items.forEach((m, i) => { m.position.set(0, 0, 0.3 - i * 0.2); });
  SM.tills.forEach(T => T.cm.setState('declined'));
  const p = SM.lineup.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [p.x + 0.55, p.y + 0.55, p.z + 0.2], p2: [p.x + 0.5, p.y + 0.5, p.z + 0.1], l: [p.x, p.y, p.z + 0.02], f: 34, dof: [0.006, 0.01] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const ls = S.c('list', 4.83), cr = S.c('credit', 5.69), ph = S.c('phones', 6.8);
  const box = (k) => { const it = SM.lineup.items[k]; it.updateMatrixWorld(true); return toScreen(worldOf(it, [0, 0.01, 0])); };
  if (board(ctx, 960, 180, 1320, 170, clamp(t / 0.4))) { label(ctx, 0, 22, 'Every card payment in Britain: stopped', 56, INK, 'center', 'Montserrat', 900); ctx.restore(); }
  [[ls, 0], [cr, 1], [ph, 2], [ph + 0.45, 3]].forEach(([c, k]) => { if (t > c) { const b = box(k); F.cross(ctx, b.x, b.y, 90, (t - c) / 0.3); } });
  if (t > 0.6) tag(ctx, 330, 860, '9:00 am', 'time', tagIn(t, 0.6), { rot: -0.03 });
} });
for (const [c, o] of [['list', 0], ['credit', 0], ['phones', 0], ['phones', 0.45]]) sfx('scribble', at('o_rule', c, o), -28, { seed: 31 + o * 10 });
sfx('thump', at('o_rule', null, 0.3), -24, { a: { f0: 100, f1: 50, d: 0.2 } });

// ======================================================================= o_long: and they won't come back until the new year
shot('o_long', SM, (S, t) => {
  queues(S, { n: 5, face: () => 'sad' }); frontOfLane(S, { you: { face: 'sad' } });
  SM.tills.forEach(T => T.cm.setState('declined'));
  return C(S, { p: [4.2, 2.0, 5.6], p2: [4.6, 2.2, 6.2], l: [0, 1.2, 0], f: 42, dof: [0.002, 0.004] });
}, { trans: DISS(0.25), vig: 0.4, over: (ctx, S, t) => {
  darkBg(ctx, 0.35 * clamp(t / 0.3));
  F.calendar(ctx, 720, 520, t / 0.5, 'DECEMBER', '2026', 24, 0, { first: 1, days: 31, w: 440, rot: -0.04 });
  if (t > 0.6) { const k = clamp((t - 0.6) / 1.0); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let d = 24; d <= 31; d++) { if ((d - 24) / 8 > k) break; const i = d - 1 + 1, cx = 720 - 220 + 440 / 7 * (i % 7 + 0.5), cy = 520 - 231 + 462 * 0.2 + 30 + (462 * 0.8 - 30) / 6 * (Math.floor(i / 7) + 0.5);
      ctx.beginPath(); ctx.moveTo(cx - 20, cy - 16); ctx.lineTo(cx + 20, cy + 16); ctx.moveTo(cx + 20, cy - 16); ctx.lineTo(cx - 20, cy + 16); ctx.stroke(); } ctx.restore(); }
  F.calendar(ctx, 1260, 520, (t - 1.5) / 0.5, 'JANUARY', '2027', 1, (t - 1.9) / 0.6, { first: 4, days: 31, w: 440, rot: 0.04 });
  if (t > 2.0) tag(ctx, 1260, 860, 'Back on 1 January', 'fact', tagIn(t, 2.0), { rot: -0.03 });
} });
sfx('paper', at('o_long', null, 0.1), -26, { seed: 41 }); sfx('paper', at('o_long', null, 1.5), -26, { seed: 42 });

// ======================================================================= o_catch: it sounds like a hassle. It's actually the quickest way to find out what Britain runs on
shot('o_catch', SM, (S, t) => {
  const ts = S.c('test', 2.1);
  queues(S, { n: 6, face: (i) => (i % 3 ? 'sad' : 'neutral'), pose: (i) => (i % 4 === 0 ? 'phone' : i % 4 === 2 ? 'cross' : 'relax') });
  frontOfLane(S, { you: { face: t > ts ? 'determined' : 'sad', pose: 'think' }, cashier: { face: 'neutral' } });
  SM.tills.forEach(T => T.cm.setState('declined'));
  return C(S, { p: [-5.4, 2.4, 5.8], p2: [-4.4, 1.9, 4.2], l: [0, 1.0, 0.2], f: 42, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const ts = S.c('test', 2.1);
  tag(ctx, 330, 230, 'A hassle?', 'problem', tagIn(t, 0.3), { rot: -0.04 });
  if (t > ts) { stamp(ctx, 1380, 330, 'THE TEST', (t - ts - 0.6) / 0.35, RED, -0.1, 1.1); tag(ctx, 1380, 480, 'What does Britain really run on?', 'fact', tagIn(t, ts + 0.9), { rot: 0.02 }); }
} });
sfx('thump', at('o_catch', 'test', 0.7), -22, { a: { f0: 90, f1: 45, d: 0.25 } });

// ======================================================================= o_promise: by New Year's Eve the cash machines will be empty, the buses won't let you on, and Nana is the richest on your street
const MP = multi(HS);
shot('o_promise', MP, (S, t) => {
  const am = S.c('atm', 1.28), bs = S.c('bus', 3.55), nn = S.c('nana', 5.94);
  if (t < bs - 0.15) {
    MP.use(HS); HS.mood('day'); HS.atm.setScreen(t > am + 1.0 ? 'out' : 'welcome');
    HS.q.slice(0, 12).forEach((P, i) => pose(P, { pos: [-0.8 - i * 0.62, 0.14, -2.05 + (i % 2) * 0.06], ry: Math.PI / 2, T: S.T, face: t > am + 1.0 ? 'sad' : 'neutral' }));
    return C(S, { p: [1.6, 1.6, 1.2], p2: [1.2, 1.55, 0.9], l: [-1.0, 1.4, -2.6], f: 40, dof: [0.004, 0.007] });
  }
  if (t < nn - 0.15) {
    MP.use(SN); SN.mood('day');
    const b = SN.bus; b.visible = true; b.position.set(-6.0, 0, 0.9);
    pose(SN.you, { pos: [-0.7, 0.14, -0.6], ry: -Math.PI / 2 - 0.2, T: S.T, face: t > bs + 1.0 ? 'sad' : 'neutral', pose: t > bs + 1.0 ? 'shrug' : 'relax' });
    return C(S, { p: [2.6, 1.5, 3.4], p2: [2.2, 1.45, 3.0], l: [-1.8, 1.15, -0.1], f: 42, t0: bs, dof: [0.003, 0.006] });
  }
  MP.use(NR);
  NR.tin.lid.position.set(0.05, 0.16, 0.06); NR.tin.lid.rotation.set(-0.5, 0, 0.2);
  pose(NR.nana, { pos: [-0.75, 0, -1.25], ry: 0.2, T: S.T, face: 'smug', pose: 'present' });
  return C(S, { p: [0.55, 1.6, 1.0], p2: [0.45, 1.62, 0.85], l: [-0.85, 1.55, -1.65], f: 40, t0: nn, dof: [0.004, 0.008] });
}, { trans: WHIP(-1), vig: 0.35, over: (ctx, S, t) => {
  const am = S.c('atm', 1.28), bs = S.c('bus', 3.55), nn = S.c('nana', 5.94);
  tag(ctx, 330, 200, 'By New Year\'s Eve', 'time', tagIn(t, 0.2), { rot: -0.04 });
  if (t < bs - 0.15 && t > am) tag(ctx, 1500, 860, 'Cash machines: empty', 'problem', tagIn(t, am + 0.2), { rot: 0.03 });
  if (t > bs && t < nn - 0.15) tag(ctx, 1500, 860, 'Buses: no way on', 'problem', tagIn(t, bs + 0.2), { rot: -0.03 });
  if (t > nn) { tag(ctx, 1500, 860, 'The richest person on your street', 'fact', tagIn(t, nn + 0.3), { rot: 0.03 }); }
} });
sfx('whoosh', at('o_promise', 'bus', -0.15), -26, { a: { d: 0.3, lo: 300, hi: 3000, peak: 0.7 } }); sfx('whoosh', at('o_promise', 'nana', -0.15), -26, { a: { d: 0.3, lo: 300, hi: 3000, peak: 0.7 } });
sfx('beep', at('o_promise', 'atm', 1.0), -28, { a: { f: 520, d: 0.2 } }); sfx('twinkle', at('o_promise', 'nana', 0.4), -28, { seed: 51 });

// ======================================================================= o_start: so... what breaks first? Let's start right here. Hour one.
shot('o_start', SM, (S, t) => {
  const hr = S.c('hour1', 2.34);
  queues(S, { n: 6, face: () => 'neutral' }); frontOfLane(S, { you: { face: 'neutral' } });
  SM.tills.forEach(T => T.cm.setState('declined'));
  if (t < hr) return C(S, { p: [0, 7.5, 4.0], p2: [0, 6.8, 4.4], l: [0, 0.5, -0.4], f: 46 });
  return C(S, { p: [TILL_X[1] + 3.6, 1.9, 3.8], p2: [TILL_X[1] + 2.6, 1.6, 2.6], l: [TILL_X[1] + 0.4, 1.1, 0.3], f: 40, t0: hr, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const wh = S.c('what', 0.84), hr = S.c('hour1', 2.34), tl = S.c('till', 3.83);
  if (t < hr) { darkBg(ctx, 0.35); label(ctx, 960, 540, 'What breaks first?', 120, '#fffdf7', 'center', 'Montserrat', 900); }
  if (t > tl - 0.1) stageCard(ctx, (t - tl + 0.1) / 0.6, 'HOUR 1', '9:00 am', { out: (t - tl - 0.85) / 0.3 });
} });
sfx('thump', at('o_start', 'what', 0), -22, { a: { f0: 90, f1: 45, d: 0.25 } }); sfx('paper', at('o_start', 'till', -0.1), -24, { seed: 61 }); sfx('thump', at('o_start', 'till', 0.1), -26, { a: { f0: 110, f1: 60, d: 0.15 } });
