// DAY 3: food. "Nine meals from anarchy." Three meals a day, three days: today is day three. The supermarkets open again, cash only,
// the queue goes round the car park, two loaves each. Then the idea: your money isn't in your card, it's in your account, and bank transfers
// run on a different system. Shops tape their account number to the till. A grandad finds a chequebook. Nana June becomes the bank of the street.
import { W3, THREE, V, C, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SN, RP, KI, SH, RPP } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, darkBg, snow, counter, comma, F, label, board, SNX, SHX, KIX, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { stageCard } from './pfx.js';

const scr = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return toScreen(worldOf(obj, off)); };
const carry = (P, obj, side = 1, dy = -0.04, s = 1, ry = 0) => { P.root.updateMatrixWorld(true); const h = worldOf(P.arms[side].tip); if (obj.parent !== P.root.parent) P.root.parent.add(obj); obj.visible = true; obj.position.set(h.x, h.y + dy, h.z); obj.rotation.set(0, P.root.rotation.y + ry, 0); obj.scale.setScalar(s); return obj; };
const plate2d = (ctx, x, y, r, crossed, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(42,29,20,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.stroke();
  if (!crossed) { ctx.fillStyle = '#c9864a'; ctx.beginPath(); ctx.ellipse(-r * 0.15, -r * 0.05, r * 0.3, r * 0.2, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#5f9a3a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(r * 0.2 + (i % 2) * r * 0.14, r * 0.12 - (i >> 1) * r * 0.16, r * 0.08, 0, TAU); ctx.fill(); } }
  if (crossed) { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; const a = r * 0.75 * k; ctx.beginPath(); ctx.moveTo(-a, -a); ctx.lineTo(a, a); ctx.stroke(); if (k > 0.5) { ctx.beginPath(); ctx.moveTo(a, -a); ctx.lineTo(-a, a); ctx.stroke(); } }
  ctx.restore(); };

// the cash-only queue right round the car park: from the doors, out across the car park and back along the petrol station side
function rpQueue(S, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const P = RP.q[i], s = i * 0.62 + (o.shift || 0); let pos, ry;
    if (s < 8.6) { pos = [-0.6 + (i % 2) * 0.08, 0, -5.0 + s]; ry = Math.PI; }
    else if (s < 17.6) { pos = [-0.6 + (s - 8.6), 0, 3.75 + (i % 2) * 0.08]; ry = -Math.PI / 2; }
    else { pos = [8.4 + (i % 2) * 0.08, 0, 3.75 - (s - 17.6)]; ry = 0; }
    const st = o.each ? o.each(i, pos) : {};
    pose(P, { pos, ry: ry + Math.sin(i * 1.7) * 0.25, T: S.T, face: 'neutral', headYaw: Math.sin(S.T * 0.4 + i) * 0.25, ...st });
  }
}
// a loaf for the corner shop counter
const LOAF = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#c9864a', roughness: 0.7 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.16, 6, 12), m); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.9); LOAF.add(b);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.1), new THREE.MeshStandardMaterial({ color: '#e9c27a', roughness: 0.8 })); c.position.set(-0.06 + i * 0.06, 0.06, 0); c.rotation.z = 0.4; LOAF.add(c); } }
SH.scene.add(LOAF);
const ACC = CP.paperSign(['PAY BY BANK', 'SORT 00-00-00', 'ACC 1234 5678'], 0.34, 0.26, { col: '#1a2a6a' }); SH.scene.add(ACC);
{ const r0 = SH.reset; SH.reset = () => { r0(); LOAF.visible = false; ACC.visible = false; if (LOAF.parent !== SH.scene) SH.scene.add(LOAF); }; }

// ======================================================================= t_label: Day three. Food.
shot('t_label', KI, (S, t) => {
  pose(KI.you, { pos: [0.15, 0.11, -0.66], ry: 0, seated: true, T: S.T, face: 'sad', pose: 'table', headPitch: 0.2 });
  return C(S, { p: [1.3, 1.6, 2.4], p2: [1.0, 1.55, 2.1], l: [0.1, 0.9, -0.4], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.1) / 0.6, 'DAY 3', 'Food', { out: (t - 1.8) / 0.3 });
} });
sfx('paper', at('t_label', null, 0.05), -24, { seed: 601 }); sfx('thump', at('t_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// ======================================================================= t_nine: a line people in Parliament like to quote. Britain is only ever nine meals from anarchy
shot('t_nine', KI, (S, t) => {
  pose(KI.you, { pos: [0.15, 0.11, -0.66], ry: 0, seated: true, T: S.T, face: 'neutral', pose: 'table' });
  return C(S, { p: [1.6, 1.7, 2.6], p2: [1.4, 1.65, 2.4], l: [0.1, 0.9, -0.4], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const an = S.c('anarchy', 3.05);
  darkBg(ctx, 0.5 * clamp(t / 0.4));
  if (board(ctx, 960, 470, 1300, 640, (t - 0.1) / 0.5, { title: 'A line MPs like to quote' })) {
    ctx.fillStyle = INK; ctx.font = '700 70px Caveat'; ctx.textAlign = 'center'; ctx.fillText('"Nine meals from anarchy"', 0, -120);
    for (let i = 0; i < 9; i++) { const p = clamp((t - 1.0 - i * 0.12) / 0.3); if (p <= 0) continue; ctx.save(); ctx.translate(-480 + i * 120, 60); ctx.scale(E.outBack(p), E.outBack(p)); plate2d(ctx, 0, 0, 48, false); ctx.restore(); }
    ctx.restore();
  }
  if (t > an) stamp(ctx, 960, 700, 'ANARCHY?', (t - an - 0.1) / 0.35, RED, -0.06, 1.3);
} });
for (let i = 0; i < 9; i++) sfx('pop', at('t_nine', null, 1.0 + i * 0.12), -32, { a: { f0: 500 + i * 40, f1: 900, d: 0.05 } });
sfx('thump', at('t_nine', 'anarchy', 0.2), -22, { a: { f0: 80, f1: 40, d: 0.3 } });

// ======================================================================= t_count: three meals a day. Three days. Today is day three.
shot('t_count', KI, (S, t) => {
  pose(KI.you, { pos: [0.15, 0.11, -0.66], ry: 0, seated: true, T: S.T, face: 'sad', pose: 'table', headPitch: 0.15 });
  return C(S, { p: [1.6, 1.7, 2.6], l: [0.1, 0.9, -0.4], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.2), vig: 0.4, over: (ctx, S, t) => {
  const th = S.c('three', 1.62), td = S.c('today', 3.22);
  darkBg(ctx, 0.5);
  if (board(ctx, 960, 470, 1300, 640, 1, { title: 'Three meals a day' })) {
    for (let d = 0; d < 3; d++) {
      ctx.save(); ctx.globalAlpha = d === 2 && t > td ? 1 : t > th ? 0.85 : 1;
      label(ctx, -470, -95 + d * 150, 'Day ' + (d + 1), 50, d === 2 && t > td ? RED : INK, 'left', 'Montserrat', 900); ctx.restore();
      for (let m = 0; m < 3; m++) { const i = d * 3 + m, k = clamp((t - th - i * 0.12) / 0.25); plate2d(ctx, -120 + m * 170, -110 + d * 150, 52, d < 2 && k > 0, k); }
    }
    if (t > td) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 8; const p = clamp((t - td) / 0.4); rr(ctx, -500, 165, 1000 * p, 130, 20); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  if (t > td) tag(ctx, 1450, 860, 'Today', 'time', tagIn(t, td + 0.2), { rot: 0.03 });
} });
for (let i = 0; i < 6; i++) sfx('pen', at('t_count', 'three', i * 0.12), -32, { seed: 611 + i });

// ======================================================================= t_shops: open again, cash only. The queue goes round the car park. Two loaves each.
shot('t_shops', RP, (S, t) => {
  const co = S.c('cashonly', 1.77), cr = S.c('car', 3.73), lv = S.c('loaves', 6.01);
  RP.mood('day'); RP.doorSign.visible = true;
  rpQueue(S, 44, { each: (i) => ({ face: i % 5 === 0 ? 'sad' : 'neutral', pose: i % 4 === 0 ? 'cross' : i % 7 === 3 ? 'phone' : 'relax' }) });
  if (t < co - 0.1) return C(S, { p: [4.0, 1.7, 0.5], p2: [3.4, 1.65, 0.0], l: [-0.5, 1.6, -5.9], f: 40, dof: [0.002, 0.004] });
  if (t < lv - 0.1) { const k = E.io2(clamp((t - cr + 0.6) / 2.5)); return C(S, { p: [lerp(6, 16, k), lerp(9, 12, k), lerp(14, 15, k)], l: [lerp(2, 4, k), 0.5, -1.0], f: 42, t0: co, dof: [0.001, 0.002] }); }
  return C(S, { p: [-2.0, 1.65, -4.2], p2: [-2.05, 1.63, -4.4], l: [-2.2, 1.6, -5.9], f: 32, t0: lv, dof: [0.006, 0.01] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const co = S.c('cashonly', 1.77), cr = S.c('car', 3.73), lv = S.c('loaves', 6.01);
  if (t < co - 0.1) tag(ctx, 330, 230, 'Open again', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  if (t > co && t < lv - 0.1) tag(ctx, 330, 230, 'Cash only', 'problem', tagIn(t, co + 0.1), { rot: -0.03 });
  if (t > cr && t < lv - 0.1) tag(ctx, 1300, 860, 'Right round the car park', 'fact', tagIn(t, cr + 0.2), { rot: 0.03 });
} });
sfx('crowd', at('t_shops', null, 0.0), -32, { a: { d: 9.0 } }); sfx('whoosh', at('t_shops', 'loaves', -0.15), -28, { a: { d: 0.3, lo: 300, hi: 2500, peak: 0.6 } });

// ======================================================================= t_idea: someone has an idea. Your money isn't inside your card. It's in your bank account.
shot('t_idea', RP, (S, t) => {
  const cd = S.c('card', 2.11);
  RP.mood('day'); RP.doorSign.visible = true;
  rpQueue(S, 44, { each: (i) => (i === 9 ? { face: 'surprised', pose: t > 0.4 ? 'point' : 'think', headPitch: -0.15, ry: 1.25, headYaw: 0 } : { face: 'neutral' }) });
  const P = RP.q[9];
  return C(S, { p: [0.95, 1.55, 1.75], p2: [0.88, 1.53, 1.6], l: [-0.5, 1.4, 0.55], f: 36, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  const cd = S.c('card', 2.11), ac = S.c('account', 4.44);
  if (t < cd - 0.1) { const h = headTop(RP.q[9], 0.35); const p = clamp((t - 0.3) / 0.35); if (p > 0) { ctx.save(); ctx.translate(h.x, h.y - 70); ctx.scale(E.outBack(p), E.outBack(p)); ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9a9aa0'; ctx.fillRect(-20, 40, 40, 26); ctx.strokeRect(-20, 40, 40, 26); for (let i = 0; i < 6; i++) { const a = i * 0.6 - 1.5 - Math.PI / 2 + 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); ctx.lineTo(Math.cos(a) * 86, Math.sin(a) * 86); ctx.stroke(); } ctx.restore(); } }
  if (t > cd) {
    darkBg(ctx, 0.5 * clamp((t - cd) / 0.3));
    if (board(ctx, 960, 470, 1300, 620, (t - cd) / 0.5, { title: 'Where your money actually is' })) {
      // the card: empty inside
      ctx.save(); ctx.translate(-330, 40); ctx.fillStyle = BLUE; rr(ctx, -150, -95, 300, 190, 18); ctx.fill(); ctx.fillStyle = '#e8c86a'; rr(ctx, -110, -40, 60, 44, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,253,247,0.9)'; ctx.font = '900 44px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('£0 inside', 30, 70); ctx.restore();
      label(ctx, -330, 230, 'Your card', 46, INK, 'center', 'Montserrat', 800);
      if (t > ac) {
        const p = clamp((t - ac) / 0.4); F.arrow(ctx, -130, 40, -130 + 260 * p, 40, p, INK, 10);
        ctx.save(); ctx.globalAlpha = p; ctx.translate(330, 40); ctx.fillStyle = '#e9e2d0'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-150, -50); ctx.lineTo(0, -130); ctx.lineTo(150, -50); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-140, -50, 280, 160); ctx.strokeRect(-140, -50, 280, 160);
        ctx.fillStyle = '#cfc4ae'; for (let i = 0; i < 4; i++) { ctx.fillRect(-110 + i * 66, -30, 28, 120); } ctx.fillStyle = GREEN; ctx.font = '900 60px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('£', 0, -62); ctx.restore();
        ctx.save(); ctx.globalAlpha = p; label(ctx, 330, 230, 'Your bank account', 46, GREEN, 'center', 'Montserrat', 800); ctx.restore();
      }
      ctx.restore();
    }
  }
} });
sfx('twinkle', at('t_idea', null, 0.35), -26, { seed: 621 }); sfx('whoosh', at('t_idea', 'card', -0.1), -28, { a: { d: 0.4, lo: 300, hi: 2000, peak: 0.6 } }); sfx('pop', at('t_idea', 'account', 0.2), -28, { seed: 622 });

// ======================================================================= t_other: bank transfers run on a completely different system. Wages arrive. Bills go out. Only the cards stopped.
shot('t_other', RP, (S, t) => {
  RP.mood('day'); RP.doorSign.visible = true; rpQueue(S, 44);
  return C(S, { p: [1.6, 1.55, 1.2], l: [-0.6, 1.45, 0.6], f: 36, dof: [0.003, 0.006] });
}, { trans: DISS(0.2), vig: 0.4, over: (ctx, S, t) => {
  const wg = S.c('wages', 3.7), bl = S.c('bills', 5.27), on = S.c('only', 6.77);
  darkBg(ctx, 0.5);
  if (board(ctx, 960, 470, 1400, 660, 1, { title: 'Two different systems' })) {
    const pipe = (y, col, txt, broken, flow) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 34; ctx.lineCap = 'round';
      if (broken) { ctx.beginPath(); ctx.moveTo(-560, y); ctx.lineTo(-60, y); ctx.moveTo(60, y + 14); ctx.lineTo(560, y + 14); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-560, y); ctx.lineTo(560, y); ctx.stroke(); if (flow) { ctx.fillStyle = '#fffdf7'; for (let i = 0; i < 8; i++) { const x = -560 + ((S.T * 260 + i * 150) % 1120); ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); } } }
      ctx.restore(); label(ctx, -560, y - 40, txt, 42, col, 'left', 'Montserrat', 900);
    };
    pipe(-60, GREEN, 'BANK TRANSFERS', false, true);
    pipe(170, t > on ? RED : '#8a7a6a', 'CARD PAYMENTS', t > on, false);
    if (t > wg) { ctx.save(); ctx.globalAlpha = clamp((t - wg) / 0.3); label(ctx, -300, 40, 'Wages arrive  ✓', 40, GREEN, 'center', 'Montserrat', 800); ctx.restore(); }
    if (t > bl) { ctx.save(); ctx.globalAlpha = clamp((t - bl) / 0.3); label(ctx, 300, 40, 'Bills go out  ✓', 40, GREEN, 'center', 'Montserrat', 800); ctx.restore(); }
    ctx.restore();
  }
  if (t > on) stamp(ctx, 960, 760, 'STOPPED', (t - on - 0.1) / 0.35, RED, -0.06, 1.1);
} });
sfx('pop', at('t_other', 'wages', 0.05), -28, { seed: 631 }); sfx('pop', at('t_other', 'bills', 0.05), -28, { seed: 632 }); sfx('thump', at('t_other', 'only', 0.2), -24, { a: { f0: 90, f1: 45, d: 0.2 } });

// ======================================================================= t_sort: shops tape their account number to the till. Pay for bread like paying back a friend. Slow. But it works.
shot('t_sort', SH, (S, t) => {
  const fr = S.c('friend', 3.52), sl = S.c('slow', 6.53), wk = S.c('works', 7.34);
  SHX.bare(0.85); SHX.cm.setState('declined'); SHX.cm.glow.intensity = 0.08;
  ACC.visible = true; ACC.position.set(1.3, 1.02, -1.1); ACC.rotation.set(0, -Math.PI / 2 + 0.05, 0);
  pose(SHX.keeper, { pos: [2.3, 0, -1.1], ry: -Math.PI / 2, T: S.T, face: t > wk ? 'happy' : 'neutral', pose: t < 1.6 ? 'reach' : t > wk ? 'present' : 'table' });
  pose(SH.you, { pos: [0.9, 0, 0.1], ry: 2.58, T: S.T, face: t > wk ? 'happy' : t > sl ? 'neutral' : 'neutral', pose: t > fr - 0.3 ? 'phone' : 'relax', headPitch: t > fr && t < wk ? 0.3 : 0 });
  if (t > fr - 0.3) { inHand(SH.you, SHX.held.phone, 1, [0, -0.02, 0.06], [0, 0, 0]); SHX.held.phone.setScreen(t > wk ? 'sent' : 'bank', t > wk ? CP.SCR.sent('£1.50') : CP.SCR.spinner(((t - fr) * 0.7) % 1)); }
  LOAF.visible = true; if (t > wk) carry(SHX.keeper, LOAF, 1, -0.02, 1); else { LOAF.position.set(1.55, 0.93, -0.55); LOAF.rotation.set(0, 0.3, 0); }
  if (t < fr - 0.1) return C(S, { p: [0.25, 1.45, -0.2], p2: [0.32, 1.43, -0.28], l: [1.5, 1.1, -1.1], f: 36, dof: [0.004, 0.008] });
  return C(S, { p: [2.75, 2.0, -2.15], p2: [2.7, 1.98, -2.05], l: [0.95, 1.0, 0.1], f: 40, t0: fr, dof: [0.003, 0.006] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const fr = S.c('friend', 3.52), sl = S.c('slow', 6.53), wk = S.c('works', 7.34);
  if (t > 0.6 && t < fr - 0.1) tag(ctx, 330, 230, 'Taped to the till', 'fact', tagIn(t, 0.7), { rot: -0.03 });
  if (t > fr) tag(ctx, 330, 230, 'Like paying back a friend', 'fact', tagIn(t, fr + 0.2), { rot: -0.03 });
  if (t > sl && t < wk) tag(ctx, 1450, 860, 'Slow...', 'time', tagIn(t, sl + 0.1), { rot: 0.03 });
  if (t > wk) tag(ctx, 1450, 860, '...but it works', 'fact', tagIn(t, wk + 0.1), { rot: -0.03 });
} });
sfx('tape', at('t_sort', null, 0.6), -26, { seed: 641 }); sfx('tape', at('t_sort', null, 1.1), -28, { seed: 642 });
for (let i = 0; i < 5; i++) sfx('type', at('t_sort', 'friend', 0.3 + i * 0.25), -32, { seed: 643 + i });
sfx('chime', at('t_sort', 'works', 0.05), -26, { seed: 649 });

// ======================================================================= t_cheque: somebody's grandad finds a chequebook. 79 million cheques in 2025: fewer than one payment in six hundred.
shot('t_cheque', KI, (S, t) => {
  const fw = S.c('fewer', 7.45);
  pose(KIX.grandad, { pos: [-0.6, 0, 0.6], ry: 0.5, T: S.T, face: 'smug', pose: 'hold' });
  carry(KIX.grandad, KIX.cheque, 1, 0.02, 2.0, 0); KIX.cheque.rotation.x = 1.1;
  return C(S, { p: [0.4, 1.55, 2.4], p2: [0.3, 1.53, 2.2], l: [-0.6, 1.25, 0.6], f: 40, dof: [0.003, 0.006] });
}, { trans: WHIP(-1), vig: 0.35, over: (ctx, S, t) => {
  const y5 = S.c('2025', 2.64), fw = S.c('fewer', 7.45);
  if (t < y5) tag(ctx, 330, 230, 'Found in a drawer', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > fw) {
    darkBg(ctx, 0.5 * clamp((t - fw) / 0.3));
    if (board(ctx, 700, 500, 1000, 640, (t - fw) / 0.5, { title: 'Out of 600 payments' })) {
      const k = clamp((t - fw - 0.3) / 1.0);
      for (let i = 0; i < 600; i++) { if (i / 600 > k) break; const cx = -430 + (i % 30) * 29.5, cy = -170 + Math.floor(i / 30) * 19; ctx.fillStyle = i === 299 ? RED : 'rgba(42,29,20,0.22)'; ctx.beginPath(); ctx.arc(cx, cy, i === 299 ? 10 : 6, 0, TAU); ctx.fill(); }
      if (k >= 1) { ctx.save(); ctx.globalAlpha = clamp((t - fw - 1.3) / 0.3); label(ctx, 0, 270, 'fewer than 1 was a cheque', 44, RED, 'center', 'Montserrat', 800); ctx.restore(); }
      ctx.restore();
    }
  }
} });
sfx('drawer', at('t_cheque', null, 0.1), -28, { seed: 651 }); sfx('paper', at('t_cheque', null, 0.5), -28, { seed: 652 }); for (let i = 0; i < 8; i++) sfx('tick', at('t_cheque', 'fewer', 0.3 + i * 0.12), -34, { seed: 653 + i });

// ======================================================================= t_never: you've never even seen one.
shot('t_never', KI, (S, t) => {
  pose(KI.you, { pos: [-0.75, 0, -0.6], ry: -0.14, T: S.T, face: 'surprised', pose: 'think', headPitch: 0.2 });
  pose(KIX.grandad, { pos: [-0.9, 0, 0.45], ry: 3.0, T: S.T, face: 'happy', pose: 'hold' });
  carry(KIX.grandad, KIX.cheque, 1, 0.02, 2.0, 0); KIX.cheque.rotation.x = 1.1;
  return C(S, { p: [0.35, 1.3, 1.6], p2: [0.3, 1.29, 1.5], l: [-0.8, 1.0, -0.2], f: 36, dof: [0.004, 0.008] });
}, { trans: DISS(0.2), vig: 0.35, over: (ctx, S, t) => {
  const h = headAt(KI.you); for (let i = 0; i < 2; i++) { const p = clamp((t - 0.3 - i * 0.2) / 0.3); if (p <= 0) continue; ctx.save(); ctx.translate(h.x + 170 + i * 80, h.y - 100 - i * 60); ctx.scale(E.outBack(p), E.outBack(p)); ctx.font = '900 90px Rubik, Montserrat'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#120c08'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFD23F'; ctx.fillText('?', 0, 0); ctx.restore(); }
} });
sfx('pop', at('t_never', null, 0.3), -30, { seed: 661 });

// ======================================================================= t_bank: Nana June is the bank of your street. Lends twenty pounds at a time, writes every one in the back of her diary.
shot('t_bank', SN, (S, t) => {
  const ln = S.c('lends', 3.36), dy = S.c('diary', 5.67);
  SN.mood('day');
  pose(SNX.nana, { pos: [-6.8, 0.14, -2.35], ry: 0.25, T: S.T, face: 'happy', pose: t > ln && t < dy ? 'present' : 'hold' });
  carry(SNX.nana, SNX.tin, 1, -0.02, 1.3);
  SNX.nb.forEach((P, i) => pose(P, { pos: [-6.05 + i * 0.62, 0.14, -2.0 + (i % 2) * 0.12], ry: -Math.PI / 2 + 0.2, T: S.T, face: i === 0 && t > ln ? 'happy' : 'neutral', pose: i === 0 && t > ln ? 'reach' : 'relax' }));
  if (t < ln - 0.1) return C(S, { p: [-8.6, 1.6, 1.3], p2: [-8.3, 1.58, 1.1], l: [-5.6, 1.1, -2.0], f: 42, dof: [0.002, 0.004] });
  return C(S, { p: [-7.6, 1.45, -0.1], p2: [-7.5, 1.44, -0.2], l: [-6.4, 1.2, -2.2], f: 38, t0: ln, dof: [0.004, 0.007] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  const ln = S.c('lends', 3.36), dy = S.c('diary', 5.67);
  snow(ctx, S.T, 0.4, 40);
  if (t < ln - 0.1) tag(ctx, 330, 230, 'The Bank of Nana', 'fact', tagIn(t, 0.5), { rot: -0.03 });
  if (t > ln && t < dy) { const h = handAt(SNX.nana, 1), p = clamp((t - ln - 0.1) / 0.5); ctx.save(); ctx.translate(lerp(h.x, h.x + 260, E.io2(p)), lerp(h.y - 40, h.y - 120, E.io2(p))); ctx.rotate(-0.15); ctx.fillStyle = '#c9a0d0'; ctx.strokeStyle = '#6a4a7a'; ctx.lineWidth = 5; rr(ctx, -90, -40, 180, 80, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6a4a7a'; ctx.font = '900 40px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('£20', 0, 2); ctx.restore(); }
  if (t > dy) {                                                       // the back page of her diary
    if (board(ctx, 1380, 470, 640, 640, (t - dy) / 0.45, { title: 'Lent', rot: 0.03, fill: '#fbf6e6' })) {
      ctx.strokeStyle = 'rgba(79,134,198,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-290, -170 + i * 56); ctx.lineTo(290, -170 + i * 56); ctx.stroke(); }
      const rows = ['No. 10 - £20', 'No. 12 - £20', 'Mrs P - £20', 'The shop - £20', 'No. 14 - £20', 'Bus driver - £20'];
      rows.forEach((r, i) => { const p = clamp((t - dy - 0.4 - i * 0.35) / 0.3); if (p <= 0) return; ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = '#1a2a6a'; ctx.font = '700 46px Caveat'; ctx.textAlign = 'left'; ctx.fillText(r, -260, -125 + i * 56); ctx.restore(); });
      ctx.restore();
    }
  }
} });
sfx('paper', at('t_bank', 'lends', 0.2), -28, { seed: 671 }); for (let i = 0; i < 6; i++) sfx('pen', at('t_bank', 'diary', 0.4 + i * 0.35), -32, { seed: 672 + i });

// ======================================================================= t_none: nine meals come and go. No anarchy. Just very long queues... and a lot of people being unusually patient.
shot('t_none', RP, (S, t) => {
  const no = S.c('no', 2.14), qs = S.c('queues', 3.58), pt = S.c('patient', 5.34);
  RP.mood('dusk'); RP.doorSign.visible = true;
  rpQueue(S, 44, { shift: -t * 0.05, each: (i) => ({ face: t > pt ? (i % 3 ? 'happy' : 'laugh') : 'neutral', pose: t > pt && i % 4 === 1 ? 'hug' : i % 5 === 0 ? 'cross' : 'relax', talk: t > pt && i % 3 === 0 }) });
  if (t < pt - 0.1) { const k = E.io2(clamp(t / pt)); return C(S, { p: [lerp(12, 14, k), lerp(7, 9, k), 12], l: [3.0, 0.4, -1.0], f: 44, dof: [0.001, 0.002] }); }
  return C(S, { p: [5.0, 1.6, 1.4], p2: [5.15, 1.58, 1.5], l: [6.6, 1.2, 3.75], f: 38, t0: pt, dof: [0.003, 0.006] });
}, { trans: DISS(0.4), vig: 0.4, over: (ctx, S, t) => {
  const no = S.c('no', 2.14), qs = S.c('queues', 3.58), pt = S.c('patient', 5.34);
  if (t > 0.3 && t < pt) { for (let i = 0; i < 9; i++) { const k = clamp((t - 0.3 - i * 0.15) / 0.2); plate2d(ctx, 360 + (i % 9) * 70, 210, 26, true, k); } }
  if (t > no && t < pt - 0.1) stamp(ctx, 1450, 330, 'NO ANARCHY', (t - no - 0.1) / 0.35, GREEN, -0.08, 1.0);
  if (t > qs && t < pt - 0.1) tag(ctx, 1400, 860, 'Very long queues', 'fact', tagIn(t, qs + 0.1), { rot: 0.03 });
  if (t > pt) tag(ctx, 1150, 860, 'Unusually patient', 'fact', tagIn(t, pt + 0.2), { rot: -0.03 });
} });
sfx('crowd', at('t_none', null, 0.0), -32, { a: { d: 8.3 } }); sfx('thump', at('t_none', 'no', 0.2), -26, { a: { f0: 90, f1: 45, d: 0.2 } }); sfx('laugh', at('t_none', 'patient', 0.3), -32, { seed: 681 });
