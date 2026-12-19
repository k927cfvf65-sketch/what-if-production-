// HOUR 1 (9:00 am): nobody moves. The cashier says it'll be back in a minute. Phones, watches, a man shaking his card. Two in three payments
// are cards; cash fewer than one in ten. It has happened before, a little (1 June 2018). This time it isn't coming back. Everyone walks out.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SM, TILL_X } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, rewind, declinedPop, machine2d, darkBg, counter, comma, pie, bar, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { LANE, queues, frontOfLane, cmAt, tapCard, declinedSfx, scanSfx } from './s1_open.js';

const allDeclined = () => SM.tills.forEach(T => { T.cm.setState('declined'); T.cm.glow.intensity *= 0.3; });

// ======================================================================= h_label: nobody moves. The cashier smiles: it'll be back in a minute. It's always back in a minute
shot('h_label', SM, (S, t) => {
  const cs = S.c('cashier', 1.96);
  allDeclined(); queues(S, { n: 5, face: () => 'neutral', yaw: () => 0 });
  frontOfLane(S, { you: { face: 'neutral', pose: 'cross' }, cashier: { face: t > cs ? 'happy' : 'neutral', pose: t > cs ? 'shrug' : 'table', talk: t > cs && t < cs + 2.4 } });
  return C(S, { p: [TILL_X[1] + 0.25, 1.5, 1.35], p2: [TILL_X[1] + 0.2, 1.48, 1.25], l: [TILL_X[1] - 0.72, 1.25, -0.15], f: 36, dof: [0.005, 0.008] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const cs = S.c('cashier', 1.96), al = S.c('always', 5.06);
  if (t > cs) F.speech(ctx, headAt(SM.cashier, [0, 0.05, 0.2]), 'It\'ll be back in a minute!', t - cs, { dx: -260, dy: -230, size: 46 });
  if (t > al) tag(ctx, 1450, 850, 'It\'s always back in a minute', 'fact', tagIn(t, al + 0.2), { rot: 0.03 });
} });
sfx('pop', at('h_label', 'cashier', 0.05), -28, { a: { f0: 500, f1: 900, d: 0.06 } });

// ======================================================================= h_phone: someone tries their phone, their watch; a man in a reindeer jumper shakes his card
shot('h_phone', SM, (S, t) => {
  const wt = S.c('watch', 1.85), sh = S.c('shake', 3.63);
  allDeclined(); queues(S, { n: 4, lanes: [0, 1, 3], face: (i) => (i % 2 ? 'neutral' : 'sad') });
  const x = TILL_X[2];
  const a = SM.crowd[20], b = SM.crowd[21];                        // lane 3 front: phone, then watch
  pose(a, { pos: [x + 0.72, 0, 0.12], ry: -Math.PI / 2 + 0.2, T: S.T, pose: t < wt ? 'phone' : 'relax', face: t > 0.9 && t < wt ? 'sad' : 'neutral', headPitch: 0.25 });
  if (t < wt) { inHand(a, SM.held.phone, 1, [0, -0.02, 0.06], [0.6, 0, 0]); SM.held.phone.setScreen('declined', CP.SCR.declined); }
  pose(b, { pos: t < wt ? [x + 0.9, 0, 1.1] : [x + 0.72, 0, 0.3], ry: t < wt ? Math.PI : -Math.PI / 2 + 0.3, T: S.T, pose: t > wt ? { l: [1.0, 0.2, -0.5], r: [0.1, 0, -0.1] } : 'relax', face: t > wt + 1.0 ? 'shocked' : 'determined', headPitch: 0.2 });
  if (t > wt) { inHand(b, SM.held.watch, 0, [0, -0.01, 0], [0, 0, Math.PI / 2]); SM.held.watch.scale.setScalar(1.3); }
  SM.tills[2].cm.setState(t > wt + 0.9 ? 'declined' : t > wt ? 'wait' : t > 0.9 ? 'declined' : 'wait', '£23.10', t * 2); SM.tills.forEach(T => (T.cm.glow.intensity = 0));
  // the reindeer jumper man, shaking his card
  const dx = TILL_X[3];
  pose(SM.deer, { pos: [dx + 0.75, 0, 0.15], ry: -Math.PI / 2 + 0.4, T: S.T, pose: t > sh ? { l: [0.2, 0, -0.2], r: [1.4 + Math.sin(t * 22) * 0.25, 0.2, -0.6] } : 'relax', face: t > sh ? 'determined' : 'sad', headPitch: 0.15 });
  if (t > sh) inHand(SM.deer, SM.held.card3, 1, [0, -0.03, 0.05], [0.2, Math.sin(t * 22) * 0.4, 0]);
  if (t < sh - 0.1) return C(S, { p: [x - 0.55, 1.5, -1.0], p2: [x - 0.5, 1.48, -0.9], l: [x + 0.75, 1.15, 0.45], f: 38, dof: [0.004, 0.008] });
  return C(S, { p: [dx - 0.5, 1.55, -0.85], p2: [dx - 0.45, 1.52, -0.75], l: [dx + 0.75, 1.28, 0.2], f: 36, t0: sh, dof: [0.004, 0.008] });
}, { trans: DISS(0.25), vig: 0.35, over: (ctx, S, t) => {
  const wt = S.c('watch', 1.85), sh = S.c('shake', 3.63), hp = S.c('help', 6.6);
  if (t < sh - 0.1) { const m = cmAt(SM.tills[2].cm); if (t > 0.9 && t < wt) declinedPop(ctx, m.x, m.y - 150, t - 0.9, 0.95); if (t > wt + 0.9) declinedPop(ctx, m.x, m.y - 150, t - wt - 0.9, 0.95, { rot: 0.04 }); }
  if (t > sh) { const h = handAt(SM.deer, 1); ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6, w = Math.sin(t * 22 + i) * 6; ctx.beginPath(); ctx.arc(h.x, h.y, 70 + i * 16 + w, a - 0.25, a + 0.25); ctx.stroke(); } ctx.restore(); }
  if (t > hp) tag(ctx, 1450, 860, 'Does not help', 'problem', tagIn(t, hp + 0.3), { rot: -0.03 });
} });
declinedSfx(at('h_phone', null, 0.9), -26); declinedSfx(at('h_phone', 'watch', 0.9), -26);
for (let i = 0; i < 8; i++) sfx('rustle', at('h_phone', 'shake', 0.1 + i * 0.28), -38, { seed: 70 + i });

// ======================================================================= h_fact: nearly two in every three payments were card; cash fewer than one in ten (2024)
shot('h_fact', SM, (S, t) => {
  allDeclined(); queues(S, { n: 5 });
  return C(S, { p: [-3.5, 2.6, 6.0], p2: [-3.0, 2.5, 5.4], l: [0, 1.2, 0], f: 44, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const cs = S.c('cash', 5.95);
  darkBg(ctx, 0.5 * clamp(t / 0.4));
  if (board(ctx, 960, 520, 1500, 720, t / 0.5, { title: 'How Britain paid in 2024' })) {
    // 30 coins of payment: about 19 card, 3 cash, the rest other ways (transfers, direct debits)
    const card = Math.round(30 * 0.64), cash = 3, kc = clamp((t - 0.8) / 2.4), kk = clamp((t - cs) / 1.0);
    for (let i = 0; i < 30; i++) {
      const cx = -560 + (i % 10) * 124, cy = -190 + Math.floor(i / 10) * 120, kind = i < card ? 'card' : i < card + cash ? 'cash' : 'other';
      const show = kind === 'card' ? kc * card > i : kind === 'cash' ? kk * cash > i - card : kk > 0.9;
      if (!show) continue;
      ctx.save(); ctx.translate(cx, cy);
      if (kind === 'card') { ctx.fillStyle = BLUE; rr(ctx, -46, -30, 92, 60, 10); ctx.fill(); ctx.fillStyle = '#e8c86a'; rr(ctx, -34, -12, 22, 16, 3); ctx.fill(); }
      else if (kind === 'cash') { ctx.fillStyle = GREEN; rr(ctx, -50, -26, 100, 52, 6); ctx.fill(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(42,29,20,0.18)'; rr(ctx, -46, -30, 92, 60, 10); ctx.fill(); }
      ctx.restore();
    }
    if (t > 1.6) { ctx.save(); ctx.globalAlpha = clamp((t - 1.6) / 0.4); label(ctx, -600, 200, 'Cards: nearly 2 in 3', 62, BLUE, 'left', 'Montserrat', 900); ctx.restore(); }
    if (t > cs + 0.4) { ctx.save(); ctx.globalAlpha = clamp((t - cs - 0.4) / 0.4); label(ctx, -600, 280, 'Cash: fewer than 1 in 10', 62, GREEN, 'left', 'Montserrat', 900); ctx.restore(); }
    ctx.font = '600 26px Inter'; ctx.fillStyle = '#8a7a6a'; ctx.textAlign = 'center'; ctx.fillText('UK Finance, UK Payment Markets Report 2025 (2024 data)', 0, 342);
    ctx.restore();
  }
} });
for (let i = 0; i < 6; i++) sfx('pop', at('h_fact', null, 0.9 + i * 0.4), -32, { a: { f0: 600 + i * 60, f1: 1000, d: 0.05 } });
sfx('pop', at('h_fact', 'cash', 0.2), -28, { a: { f0: 400, f1: 700, d: 0.06 } });

// ======================================================================= h_habit: most of the people in this queue haven't carried a banknote in months
shot('h_habit', SM, (S, t) => {
  allDeclined(); queues(S, { n: 5, lanes: [1, 2], skip1: 0, face: (i) => (i % 2 ? 'sad' : 'neutral'), pose: (i) => (i === 5 ? 'present' : 'relax') });
  const P = SM.crowd[5]; inHand(P, SM.held.wallet, 1, [0, -0.02, 0.06], [0.9, 0, 0]);
  const p = P.root.position;
  return C(S, { p: [p.x + 0.55, 1.3, p.z - 1.05], p2: [p.x + 0.5, 1.28, p.z - 0.95], l: [p.x, 1.05, p.z], f: 38, dof: [0.006, 0.009] });
}, { trans: DISS(0.25), vig: 0.35, over: (ctx, S, t) => {
  const h = handAt(SM.crowd[5], 1);
  if (t > 0.8) { tag(ctx, h.x + 140, h.y - 80, '£0.00 in cash', 'problem', tagIn(t, 0.8), { rot: -0.04 }); }
} });
sfx('rustle', at('h_habit', null, 0.5), -30, { seed: 81 });

// ======================================================================= h_before: it's happened before... a little. 1 June 2018: one faulty switch in one data centre
function racks(ctx, x, y, k, T, bad) {
  for (let r = 0; r < 4; r++) {
    const rx = x - 330 + r * 220; ctx.fillStyle = '#2a2d33'; rr(ctx, rx - 80, y - 210, 160, 420, 12); ctx.fill();
    for (let u = 0; u < 9; u++) { const uy = y - 190 + u * 44; ctx.fillStyle = '#3a3f48'; rr(ctx, rx - 66, uy, 132, 34, 5); ctx.fill();
      const isBad = bad > 0 && r === 1 && u === 4; const on = isBad ? (Math.sin(T * 30) > 0) : ((Math.floor(T * 4 + r * 3 + u * 7) % 5) !== 0);
      ctx.fillStyle = isBad ? (on ? '#ff3a2a' : '#5a1010') : on ? '#3aff7a' : '#1a5a2a'; ctx.beginPath(); ctx.arc(rx + 48, uy + 17, 6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#5a606a'; for (let j = 0; j < 4; j++) ctx.fillRect(rx - 56 + j * 18, uy + 12, 10, 10); }
  }
  if (bad > 0) { const bx = x - 110 + 48, by = y - 190 + 4 * 44 + 17; ring(ctx, bx, by, 70, 44, bad);
    ctx.save(); ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const a = i * 1.26 + T * 3; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * 20, by + Math.sin(a) * 20); ctx.lineTo(bx + Math.cos(a) * 46, by + Math.sin(a) * 46); ctx.stroke(); } ctx.restore(); }
}
shot('h_before', SM, (S, t) => {
  allDeclined(); queues(S, { n: 4 });
  return C(S, { p: [2.0, 2.2, 5.0], l: [0, 1.2, 0], f: 44 });
}, { trans: DISS(0.3), vig: 0.45, over: (ctx, S, t) => {
  const lt = S.c('little', 1.61), yr = S.c('2018', 2.54);
  darkBg(ctx, 0.75 * clamp((t - 0.2) / 0.4));
  rewind(ctx, clamp((t - 0.2) / 0.3) * clamp(1 - (t - 2.0) / 0.4), S.T);
  if (t > yr - 0.2) {
    F.calendar(ctx, 420, 520, (t - yr + 0.2) / 0.5, 'JUNE', '2018', 1, (t - yr - 0.4) / 0.6, { first: 4, days: 30, w: 400, rot: -0.04 });
    const k = clamp((t - yr - 1.2) / 0.5);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; racks(ctx, 1260, 520, k, S.T, clamp((t - yr - 3.2) / 0.4)); ctx.restore();
      label(ctx, 1260, 820, 'A card network data centre', 50, '#fffdf7', 'center', 'Caveat', 700); }
    if (t > yr + 3.6) tag(ctx, 1260, 220, 'One faulty switch', 'problem', tagIn(t, yr + 3.6), { rot: -0.03 });
  }
} });
sfx('whoosh', at('h_before', null, 0.2), -26, { a: { d: 0.4, lo: 2000, hi: 300, peak: 0.6 } }); sfx('paper', at('h_before', '2018', -0.1), -26, { seed: 91 });
for (let i = 0; i < 6; i++) sfx('click', at('h_before', '2018', 3.2 + i * 0.09), -30, { a: { f: 3000 - i * 200, d: 0.015 } });

// ======================================================================= h_failed: about five million card payments failed across Europe, almost half here; later that night it worked again
shot('h_failed', SM, (S, t) => {
  allDeclined(); queues(S, { n: 4 });
  return C(S, { p: [2.0, 2.2, 5.0], l: [0, 1.2, 0], f: 44 });
}, { vig: 0.45, over: (ctx, S, t) => {
  const uk = S.c('uk', 3.7), nt = S.c('night', 5.86);
  darkBg(ctx, 0.75);
  const k = clamp(t / 2.4), v = 5200000 * E.out3(k);
  counter(ctx, 960, 330, v, comma, 150, '#fffdf7');
  label(ctx, 960, 450, 'card payments failed across Europe', 58, '#fffdf7', 'center', 'Caveat', 700);
  // a bar: Europe, with the UK share coloured in
  const bx = 360, bw = 1200, by = 560, kk = clamp((t - uk) / 0.8);
  ctx.save(); ctx.fillStyle = 'rgba(255,253,247,0.25)'; rr(ctx, bx, by, bw * clamp(t / 1.0), 90, 16); ctx.fill();
  if (kk > 0) { ctx.fillStyle = RED; rr(ctx, bx, by, bw * (2.4 / 5.2) * kk, 90, 16); ctx.fill(); label(ctx, bx + 24, by + 62, 'UK: about 2.4 million', 50, '#fffdf7', 'left', 'Montserrat', 900); }
  ctx.restore();
  if (t > nt) { const p = clamp((t - nt) / 0.5); ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.arc(820, 820, 46, 0, TAU); ctx.fill(); ctx.fillStyle = '#0d0a08'; ctx.beginPath(); ctx.arc(842, 806, 42, 0, TAU); ctx.fill(); ctx.restore();
    tag(ctx, 1080, 820, 'Working again that night', 'fact', tagIn(t, nt + 0.2), { rot: -0.02 }); }
  ctx.font = '600 24px Inter'; ctx.fillStyle = 'rgba(255,253,247,0.6)'; ctx.textAlign = 'center'; ctx.fillText('Visa Europe letter to the Treasury Committee, June 2018', 960, 700);
} });
for (let i = 0; i < 10; i++) sfx('click', at('h_failed', null, 0.1 + i * 0.22), -34, { a: { f: 1800 + i * 40, d: 0.012 } });
sfx('thump', at('h_failed', 'uk', 0.1), -26, { a: { f0: 100, f1: 50, d: 0.2 } }); sfx('twinkle', at('h_failed', 'night', 0.2), -30, { seed: 92 });

// ======================================================================= h_back: this time, it isn't
shot('h_back', SM, (S, t) => {
  allDeclined(); queues(S, { n: 4, face: () => 'sad' }); frontOfLane(S, { you: { face: 'sad' } });
  const m = SM.cm.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [m.x + 0.9, m.y + 0.3, m.z + 0.5], p2: [m.x + 0.45, m.y + 0.22, m.z + 0.22], l: [m.x, m.y + 0.15, m.z], f: 36, dof: [0.01, 0.012] });
}, { trans: FADE(0.3), vig: 0.5, over: (ctx, S, t) => {
  const m = cmAt(SM.cm); declinedPop(ctx, m.x - 40, m.y - 230, t - 0.4, 1.2);
} });
declinedSfx(at('h_back', null, 0.4), -22); sfx('thump', at('h_back', null, 0.42), -24, { a: { f0: 70, f1: 32, d: 0.5, click_amt: 0.3 } });

// ======================================================================= h_leave: people leave their trolleys in the aisles and walk out. All heading for the same place
const DOOR = [7.6, 0, 2.6];
shot('h_leave', SM, (S, t) => {
  const tr = S.c('trolley', 2.47), dr = S.c('door', 4.71), sm = S.c('same', 6.55);
  allDeclined();
  // the queues dissolve: each person turns and walks towards the doors, one after another
  let i = 0;
  for (const l of [0, 1, 2, 3]) for (let k = 0; k < 5; k++) {
    const P = SM.crowd[i]; const z = 1.25 + k * 0.82 + (l % 2) * 0.12; const start = [LANE(l), 0, z];
    const t0 = tr - 0.6 + (i % 7) * 0.35 + l * 0.2, end = [DOOR[0] - 0.3 - (i % 4) * 0.5, 0, DOOR[2] + (i % 5 - 2) * 0.5];
    const w = walk(t, t0, t0 + 3.6, start, end, 12);
    pose(P, { pos: w.pos, ry: t < t0 ? Math.PI : w.ry, walk: w.walk, T: S.T, face: 'determined' });
    if (k < 3) { const tt = SM.trolleys[1 + (i % 9)]; if (tt && !tt.visible) { tt.visible = true; tt.position.set(LANE(l) - 0.05, 0, z - 0.45); tt.rotation.y = Math.PI + (i % 3 - 1) * 0.3; } }
    i++;
  }
  const w = walk(t, dr - 0.6, dr + 2.8, [TILL_X[1] + 0.72, 0, 0.12], [DOOR[0] - 0.8, 0, DOOR[2] - 0.3], 12);
  pose(SM.you, { pos: w.pos, ry: t < dr - 0.6 ? -Math.PI / 2 + 0.25 : w.ry, walk: w.walk, T: S.T, face: 'neutral' });
  const mt = SM.myTrolley; mt.visible = true; mt.position.set(TILL_X[1] + 0.88, 0, 0.75); mt.rotation.y = Math.PI;
  pose(SM.cashier, { pos: [TILL_X[1] - 0.72, 0, -0.15], ry: Math.PI / 2, T: S.T, face: 'surprised', pose: 'shrug' });
  return C(S, { p: [-3.0, 2.8, 7.2], p2: [0.5, 2.4, 6.6], l: [1.0, 1.0, 0.8], l2: [4.5, 1.2, 2.0], f: 44, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const tr = S.c('trolley', 2.47), sm = S.c('same', 6.55);
  if (t > tr) tag(ctx, 330, 860, 'Trolleys left in the aisles', 'problem', tagIn(t, tr + 0.2), { rot: -0.03 });
  if (t > sm) { const d = toScreen(V([DOOR[0], 1.6, DOOR[2]])); F.arrow(ctx, d.x - 420, d.y - 160, d.x - 60, d.y - 40, (t - sm) / 0.5, '#FFD23F', 12); tag(ctx, d.x - 560, d.y - 220, 'All heading the same way', 'fact', tagIn(t, sm + 0.3), { rot: 0.03 }); }
} });
for (let i = 0; i < 16; i++) sfx('footstep', at('h_leave', 'trolley', -0.4 + i * 0.36), -36, { seed: 100 + i });
sfx('rustle', at('h_leave', 'trolley', 0), -30, { seed: 121 });
