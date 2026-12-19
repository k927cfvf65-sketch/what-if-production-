// HOUR 3 (12:00 pm): the cash machine. It still works (its own network). The queue goes past the bakery and round the corner.
// £350 million on a normal Christmas Eve; the busiest minute, 12:13, almost 8,000 withdrawals. 42,000 machines for nearly 70 million people.
// Just after midday: Sorry. Temporarily out of service. Forty people start walking very fast.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { HS, ATM_POS, queueSlot } from './world.js';
import { pose, headTop, headAt, handAt, inHand, darkBg, counter, comma, breath, snow, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { stageCard } from './pfx.js';
import { machine2d } from './cx.js';

// the queue from the cash machine: n people, slot 0 at the machine. o.face(i), o.from (first slot index)
export function hsQueue(S, n, o = {}) {
  const from = o.from ?? 0;
  for (let i = 0; i < n; i++) {
    const P = HS.q[i]; if (!P) break;
    const [x, z, ry] = queueSlot(i + from), sway = Math.sin(S.T * 0.7 + i * 1.3) * 0.02;
    pose(P, { pos: [x + sway, 0.14, z], ry: ry + (i % 3 - 1) * 0.1, T: S.T, face: o.face ? o.face(i) : (i % 3 ? 'neutral' : 'sad'), pose: o.pose ? o.pose(i) : (i % 4 === 1 ? 'cross' : 'relax'), headYaw: (i % 5 - 2) * 0.1 });
  }
}
const ATM_S = (off = [0, 1.47, 0.09]) => { HS.atm.updateMatrixWorld(true); return toScreen(worldOf(HS.atm, off)); };
// breath puffs from a few heads in the queue (screen space)
function breaths(ctx, S, idx) { for (const i of idx) { const P = HS.q[i]; if (!P || !P.root.visible) continue; const h = headAt(P, [0.05, -0.05, 0.25]); breath(ctx, h.x, h.y, ((S.T * 0.45 + i * 0.37) % 1), 0.8); } }

// ======================================================================= a_label: Hour three. The cash machine.
shot('a_label', HS, (S, t) => {
  hsQueue(S, 36);
  return C(S, { p: [6.5, 3.2, 7.5], p2: [5.5, 2.8, 6.6], l: [-4.0, 1.2, -2.4], f: 42, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.3, over: (ctx, S, t) => {
  snow(ctx, S.T, 0.6, 60);
  stageCard(ctx, (t - 0.1) / 0.6, 'HOUR 3', '12:00 pm', { out: (t - 1.35) / 0.3 });
} });
sfx('paper', at('a_label', null, 0.05), -24, { seed: 201 }); sfx('thump', at('a_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// ======================================================================= a_still: cash machines run on their own network, so they still work
shot('a_still', HS, (S, t) => {
  const lk = S.c('link', 1.83), wk = S.c('works', 5.04);
  hsQueue(S, 20, { from: 1 });
  pose(HS.you, { pos: [-1.05, 0.14, -2.25], ry: 2.72, T: S.T, face: t > wk ? 'happy' : 'neutral', pose: t > wk ? 'reach' : 'relax', headPitch: 0.1 });
  HS.atm.setScreen(t > wk ? 'cash' : 'welcome');
  HS.atm.cash.visible = t > wk; if (t > wk) HS.atm.cash.position.z = 0.08 + 0.05 * E.out2(clamp((t - wk) / 0.4));
  if (t < lk - 0.1 || t > wk - 0.2) return C(S, { p: [0.4, 1.7, -0.6], p2: [0.2, 1.65, -0.9], l: [-0.6, 1.45, -2.9], f: 38, t1: lk, dof: [0.005, 0.008] });
  return C(S, { p: [0.4, 1.7, -0.6], l: [-0.6, 1.45, -2.9], f: 38 });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const lk = S.c('link', 1.83), wk = S.c('works', 5.04);
  if (t > lk - 0.1 && t < wk - 0.2) {
    const k = clamp((t - lk + 0.1) / 0.4); darkBg(ctx, 0.6 * k);
    if (board(ctx, 960, 500, 1440, 620, k, {})) {
      // two separate wires: card machines -> card networks (cut), cash machines -> their own network (live)
      const g = clamp((t - lk) / 1.4);
      machine2d(ctx, -460, -110, 0.9, 'declined', 1);
      label(ctx, -460, 70, 'Card payments', 50, INK, 'center', 'Montserrat', 900);
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(-460, 110); ctx.lineTo(-460, 110 + 70 * g); ctx.stroke(); ctx.restore();
      F.cross(ctx, -460, 220, 40, (t - lk - 0.8) / 0.4);
      // a little cash machine
      ctx.save(); ctx.translate(420, -110); ctx.fillStyle = '#3a3f48'; rr(ctx, -80, -100, 160, 200, 14); ctx.fill(); ctx.fillStyle = '#0f2a4a'; rr(ctx, -56, -76, 112, 70, 6); ctx.fill(); ctx.fillStyle = GREEN; ctx.fillRect(-40, 30, 80, 10); ctx.restore();
      label(ctx, 420, 70, 'Cash machines', 50, INK, 'center', 'Montserrat', 900);
      ctx.save(); ctx.strokeStyle = GREEN; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(420, 110); ctx.lineTo(420, 110 + 55 * g); ctx.stroke(); ctx.restore();
      if (t > lk + 1.0) { ctx.save(); ctx.globalAlpha = clamp((t - lk - 1.0) / 0.4); ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(420, 200, 34, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(404, 200); ctx.lineTo(416, 212); ctx.lineTo(438, 186); ctx.stroke(); ctx.restore();
        label(ctx, 420, 268, 'their own network', 44, GREEN, 'center', 'Caveat', 700); }
      ctx.restore();
    }
  }
  if (t > wk) { const a = ATM_S([0, 1.66, 0.1]); tag(ctx, a.x + 250, a.y - 60, 'Still works', 'fact', tagIn(t, wk + 0.2), { rot: -0.03 }); }
} });
sfx('click', at('a_still', 'works', 0), -28, { a: { f: 1600, d: 0.03 } }); for (let i = 0; i < 5; i++) sfx('rustle', at('a_still', 'works', 0.15 + i * 0.07), -34, { seed: 211 + i });

// ======================================================================= a_queue: past the bakery and round the corner. It's freezing. Nobody leaves.
shot('a_queue', HS, (S, t) => {
  const cn = S.c('corner', 3.43);
  hsQueue(S, 40, { face: (i) => (i % 3 === 0 ? 'sad' : 'neutral'), pose: (i) => (i % 3 === 1 ? 'cross' : i % 5 === 2 ? 'hips' : 'relax') });
  pose(HS.you, { pos: queueSlot(26).slice(0, 1).concat([0.14, queueSlot(26)[1] + 0.02]), ry: queueSlot(26)[2], T: S.T, face: 'sad', pose: 'cross' });
  HS.q[26] && (HS.q[26].root.visible = false);
  if (t < cn - 0.1) return C(S, { p: [-1.0, 1.6, 2.8], p2: [-5.5, 1.7, 2.4], l: [-2.0, 1.2, -2.2], l2: [-7.0, 1.1, -2.2], f: 40, dof: [0.003, 0.005] });
  return C(S, { p: [-7.0, 2.2, 1.6], p2: [-8.2, 2.4, 1.2], l: [-11.0, 1.1, -5.0], l2: [-11.0, 1.0, -7.5], f: 40, t0: cn, dof: [0.003, 0.005] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const cn = S.c('corner', 3.43), cd = S.c('cold', 4.96), nb = S.c('nobody', 6.3);
  snow(ctx, S.T, 0.8, 90); breaths(ctx, S, [2, 5, 9, 14, 21, 26, 30, 33, 37]);
  if (t < cn - 0.1 && t > 1.0) tag(ctx, 330, 230, 'Past the bakery', 'fact', tagIn(t, 1.0), { rot: -0.03 });
  if (t > cn) tag(ctx, 330, 230, '...and round the corner', 'fact', tagIn(t, cn + 0.2), { rot: -0.03 });
  if (t > cd) tag(ctx, 330, 340, 'Freezing', 'problem', tagIn(t, cd), { rot: 0.03 });
  if (t > nb) tag(ctx, 1500, 860, 'Nobody leaves', 'fact', tagIn(t, nb + 0.1), { rot: -0.03 });
} });
sfx('whoosh', at('a_queue', 'corner', -0.1), -30, { a: { d: 0.5, lo: 200, hi: 1200, peak: 0.5 } });

// ======================================================================= a_fact: on a normal Christmas Eve Britain takes out about £350 million; one of the busiest days for cash
shot('a_fact', HS, (S, t) => {
  const bs = S.c('busy', 7.26);
  hsQueue(S, 20, { from: 1 });
  const P = HS.q[39]; pose(P, { pos: [ATM_POS[0] - 0.55, 0.14, -2.15], ry: Math.PI, T: S.T, face: 'happy', pose: 'reach' });
  const cyc = (t % 2.2) / 2.2; HS.atm.setScreen(cyc > 0.4 ? 'cash' : 'welcome'); HS.atm.cash.visible = cyc > 0.4 && cyc < 0.9; HS.atm.cash.position.z = 0.08 + 0.05 * clamp((cyc - 0.4) / 0.2);
  return C(S, { p: [2.2, 1.8, 1.4], p2: [1.8, 1.75, 1.0], l: [-0.9, 1.35, -2.6], f: 40, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const bs = S.c('busy', 7.26);
  snow(ctx, S.T, 0.5, 50);
  // notes flying out of the machine and up
  const a = ATM_S([0, 1.66, 0.1]); const r = mulberry(5);
  for (let i = 0; i < 8; i++) { const k = ((t * 0.45 + i / 8) % 1); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); F.banknote2d(ctx, a.x + (r() - 0.5) * 60 - k * (200 + r() * 300), a.y - k * (300 + r() * 200), 0.9 + r() * 0.25, (r() - 0.5) * 1.2 + k * 1.5); ctx.restore(); }
  if (t > bs) tag(ctx, 330, 860, 'One of the busiest days for cash', 'fact', tagIn(t, bs + 0.1), { rot: -0.03 });
} });
for (let i = 0; i < 4; i++) sfx('rustle', at('a_fact', null, 0.9 + i * 2.2), -34, { seed: 221 + i });

// ======================================================================= a_minute: the busiest minute of the year was predicted: 12:13 on Christmas Eve, almost 8,000 withdrawals
function clock(ctx, x, y, R, hh, mm, p, o = {}) {
  if (p <= 0) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = R * 0.08; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.moveTo(Math.sin(a) * R * 0.78, -Math.cos(a) * R * 0.78); ctx.lineTo(Math.sin(a) * R * 0.9, -Math.cos(a) * R * 0.9); ctx.stroke(); }
  const ha = ((hh % 12) + mm / 60) / 12 * TAU, ma = mm / 60 * TAU;
  ctx.lineCap = 'round'; ctx.lineWidth = R * 0.09; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * R * 0.5, -Math.cos(ha) * R * 0.5); ctx.stroke();
  ctx.lineWidth = R * 0.06; ctx.strokeStyle = o.min || RED; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * R * 0.78, -Math.cos(ma) * R * 0.78); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, R * 0.07, 0, TAU); ctx.fill();
  ctx.restore();
}
shot('a_minute', HS, (S, t) => {
  hsQueue(S, 36);
  return C(S, { p: [3.5, 2.4, 6.0], p2: [2.5, 2.2, 5.2], l: [-4.0, 1.2, -2.4], f: 42, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const tm = S.c('time', 5.72), n8 = S.c('8000', 9.17);
  darkBg(ctx, 0.6 * clamp(t / 0.4));
  label(ctx, 960, 190, 'The busiest minute of the year (forecast)', 56, '#fffdf7', 'center', 'Montserrat', 900);
  const mm = t < tm ? 13 * clamp(t / tm) : 13;
  clock(ctx, 600, 520, 200, 12, mm, t / 0.5);
  if (t > tm) { ctx.save(); ctx.globalAlpha = clamp((t - tm) / 0.3); counter(ctx, 600, 790, 0, () => '12:13', 100, '#FFD23F'); ctx.restore(); label(ctx, 600, 862, 'Christmas Eve', 48, '#fffdf7', 'center', 'Caveat', 700); }
  if (t > n8 - 0.6) {
    const k = clamp((t - n8 + 0.6) / 2.0); counter(ctx, 1340, 520, 8000 * E.out2(k), (v) => comma(v), 170, '#fffdf7');
    label(ctx, 1340, 640, 'withdrawals in one minute', 54, '#fffdf7', 'center', 'Caveat', 700);
    // a minute ring around the number
    ctx.save(); ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(1340, 520, 260, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.restore();
  }
  ctx.font = '600 24px Inter'; ctx.fillStyle = 'rgba(255,253,247,0.6)'; ctx.textAlign = 'center'; ctx.fillText('LINK forecast for Christmas Eve, December 2025', 960, 250);
} });
for (let i = 0; i < 13; i++) sfx('click', at('a_minute', null, 0.4 + i * (5.2 / 13)), -34, { a: { f: 2400, d: 0.01 } });
sfx('thump', at('a_minute', 'time', 0.05), -24, { a: { f0: 100, f1: 50, d: 0.2 } }); sfx('twinkle', at('a_minute', '8000', 1.4), -28, { seed: 231 });

// ======================================================================= a_today: today, that minute lasts all morning
shot('a_today', HS, (S, t) => {
  hsQueue(S, 40, { face: () => 'sad' });
  return C(S, { p: [1.8, 2.0, 2.8], p2: [1.2, 2.1, 3.4], l: [-3.0, 1.2, -2.4], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  snow(ctx, S.T, 0.8, 80); breaths(ctx, S, [1, 4, 8, 12, 17]);
  const k = clamp(t / 3.0), hh = 9 + 3 * k, mm = (hh % 1) * 60;
  clock(ctx, 1600, 300, 150, Math.floor(hh), mm, t / 0.4, { min: INK });
  tag(ctx, 1600, 500, 'All morning', 'time', tagIn(t, 0.4), { rot: -0.03 });
} });
sfx('whoosh', at('a_today', null, 0.2), -32, { a: { d: 2.8, lo: 300, hi: 900, peak: 0.4 } });

// ======================================================================= a_hold: a machine only holds so many notes. About 42,000 of them, for nearly 70 million people
shot('a_hold', HS, (S, t) => {
  const pp = S.c('people', 6.76);
  hsQueue(S, 24, { from: 1 });
  pose(HS.q[38], { pos: [-1.05, 0.14, -2.25], ry: 2.72, T: S.T, face: 'neutral', pose: 'reach' });
  HS.atm.setScreen('cash');
  if (t < pp - 0.1) return C(S, { p: [0.6, 1.75, -1.0], p2: [0.4, 1.7, -1.25], l: [-0.6, 1.45, -2.9], f: 38, dof: [0.005, 0.008] });
  return C(S, { p: [5.5, 5.5, 8.0], p2: [6.5, 7.0, 9.0], l: [-4.0, 0.8, -3.0], f: 44, t0: pp });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const ct = S.c('count', 3.2), pp = S.c('people', 6.76);
  if (t < pp - 0.1) {
    // the cassette gauge inside the machine, draining
    const k = 1 - clamp(t / 3.0) * 0.85, x = 1500, y = 560;
    ctx.save(); ctx.fillStyle = 'rgba(16,10,6,0.8)'; rr(ctx, x - 130, y - 220, 260, 440, 24); ctx.fill();
    ctx.fillStyle = 'rgba(255,253,247,0.15)'; rr(ctx, x - 90, y - 170, 180, 330, 12); ctx.fill();
    ctx.fillStyle = k > 0.3 ? GREEN : RED; rr(ctx, x - 90, y + 160 - 330 * k, 180, 330 * k, 12); ctx.fill();
    for (let i = 0; i < Math.floor(k * 10); i++) F.banknote2d(ctx, x, y + 135 - i * 30, 1.05, 0);
    label(ctx, x, y + 200, 'notes inside', 42, '#fffdf7', 'center', 'Caveat', 700); ctx.restore();
  } else {
    darkBg(ctx, 0.45 * clamp((t - pp) / 0.4));
    counter(ctx, 960, 540, 69300000 * E.out2(clamp((t - pp) / 1.4)), (v) => comma(v), 140, '#fffdf7');
    label(ctx, 960, 650, 'people in the UK', 54, '#fffdf7', 'center', 'Caveat', 700);
  }
} });
for (let i = 0; i < 5; i++) sfx('rustle', at('a_hold', null, 0.3 + i * 0.6), -36, { seed: 241 + i });
sfx('whoosh', at('a_hold', 'people', -0.1), -28, { a: { d: 0.6, lo: 300, hi: 2400, peak: 0.6 } });

// ======================================================================= a_empty: just after midday the screen changes. Sorry. Temporarily out of service.
shot('a_empty', HS, (S, t) => {
  const ot = S.c('out', 3.79);
  hsQueue(S, 20, { from: 1, face: (i) => (t > ot + 0.4 ? (i % 2 ? 'shocked' : 'sad') : 'neutral') });
  pose(HS.you, { pos: [ATM_POS[0] - 0.55, 0.14, -2.15], ry: Math.PI, T: S.T, face: t > ot ? 'shocked' : 'neutral', pose: t > ot ? 'cheeks' : 'reach', headPitch: 0.1 });
  HS.atm.setScreen(t > ot ? 'out' : t > ot - 1.2 ? 'wait' : 'welcome', t * 2); HS.atm.slotLight.visible = t < ot;
  return C(S, { p: [-0.25, 1.62, -1.85], p2: [-0.35, 1.58, -2.15], l: [-0.6, 1.47, -2.95], f: 38, dof: [0.006, 0.01], kick: [ot, 6, 0.4] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const ot = S.c('out', 3.79);
  if (t > 0.4) tag(ctx, 330, 230, 'Just after midday', 'time', tagIn(t, 0.4), { rot: -0.03 });
  if (t > ot) F.flash(ctx, clamp(1 - (t - ot) / 0.25) * 0.2, '#ff3a2a');
} });
sfx('beep', at('a_empty', 'out', 0), -22, { a: { f: 400, d: 0.35 } }); sfx('thump', at('a_empty', 'out', 0.02), -24, { a: { f0: 80, f1: 40, d: 0.4 } });

// ======================================================================= a_groan: the whole queue groans. Another machine by the station. Forty people start walking very fast
shot('a_groan', HS, (S, t) => {
  const nx = S.c('next', 2.91), rn = S.c('run', 5.67);
  HS.atm.setScreen('out'); HS.atm.slotLight.visible = false;
  for (let i = 0; i < 40; i++) {
    const P = HS.q[i]; const [x, z, ry] = queueSlot(i);
    const t0 = rn - 0.2 + (i % 8) * 0.12, w = walk(t, t0, t0 + 4.0, [x, 0.14, z], [x + 9 + (i % 5) * 0.4, 0.14, -1.2 + (i % 3) * 0.5], 16);
    pose(P, { pos: w.pos, ry: t < t0 ? ry : w.ry, walk: w.walk, T: S.T, face: t < nx ? 'sad' : t > rn ? 'determined' : 'surprised', pose: t < nx ? 'facepalm' : 'relax', headYaw: t > nx && t < rn ? 0.6 : 0 });
  }
  const sp = HS.q[6]; if (t > nx - 0.2 && t < rn) pose(sp, { pos: queueSlot(6).slice(0, 1).concat([0.14, queueSlot(6)[1]]), ry: Math.PI / 2 + 1.0, T: S.T, face: 'talk', talk: true, pose: 'point' });
  return C(S, { p: [2.4, 2.2, 4.8], p2: [4.0, 2.4, 5.6], l: [-3.0, 1.2, -2.2], l2: [2.0, 1.2, -1.4], f: 42, t0: rn - 0.4, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const nx = S.c('next', 2.91), rn = S.c('run', 5.67);
  snow(ctx, S.T, 0.6, 60);
  if (t > 0.2 && t < nx) { ctx.save(); ctx.globalAlpha = clamp((t - 0.2) / 0.3) * clamp((nx - t) / 0.3); label(ctx, 960, 300, 'Groan.', 120, '#fffdf7', 'center', 'Montserrat', 900); ctx.restore(); }
  if (t > nx && t < rn + 0.6) F.speech(ctx, headAt(HS.q[6], [0, 0.1, 0.2]), 'There\'s another one by the station!', t - nx, { dx: 120, dy: -230, size: 44, maxW: 520 });
  if (t > rn) tag(ctx, 1450, 860, 'Forty people. Walking very fast.', 'fact', tagIn(t, rn + 0.3), { rot: -0.03 });
} });
sfx('whoosh', at('a_groan', null, 0.25), -30, { a: { d: 1.2, lo: 180, hi: 500, peak: 0.6 } });
for (let i = 0; i < 18; i++) sfx('footstep', at('a_groan', 'run', i * 0.16), -36 + (i % 3), { seed: 250 + i });
