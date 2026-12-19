// HOUR 8 (5:00 pm): the corner shop. A new sign in the window, in marker pen: cash only. Inside, the shelves are nearly bare: two jars
// of cranberry sauce, a box of mince pies, and a queue with empty pockets. She's running out of change, so everything costs a round number.
// About 6 in 100 adults still use cash for most of their shopping. Then Nana June, and the biscuit tin on top of her wardrobe.
import { W3, THREE, V, C, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk, place } from '../common.js';
import { SN, SH, NR, WARD } from './world.js';
import { pose, headTop, headAt, handAt, inHand, multi, darkBg, snow, F, label, board, SNX, SHX, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR } from './cx.js';
import { stageCard } from './pfx.js';

const scr = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return toScreen(worldOf(obj, off)); };
const TILLW = [1.65, 0.87, -1.1];                                    // the till on the counter (world)
const KEEP = [2.3, 0, -1.1];
// the shop: shelves nearly bare, the last stock in place, the keeper at the till and a queue along the counter
function shop(S, o = {}) {
  SHX.bare(o.bare ?? 0.9); SHX.cm.setState('declined');
  SHX.cran.forEach((j, i) => { j.visible = o.cran !== false; j.position.set(-1.25 + i * 0.2, 1.27, -2.13); j.rotation.set(0, 0.3 * i, 0); });
  SHX.mince.visible = o.mince !== false; SHX.mince.position.set(-0.45, 0.82, -2.12); SHX.mince.rotation.set(0, 0.15, 0);
  pose(SHX.keeper, { pos: KEEP, ry: -Math.PI / 2, T: S.T, face: 'neutral', pose: 'table', ...(o.keeper || {}) });
  const n = o.n ?? 6;
  SHX.q.slice(0, n).forEach((P, i) => pose(P, { pos: [0.85 - i * 0.12, 0, -0.75 + i * 0.6], ry: Math.PI / 2 + 0.5 + i * 0.05, T: S.T, face: 'neutral', ...(o.q ? o.q(i) : {}) }));
}

// ======================================================================= c_label: Hour eight. The corner shop.
shot('c_label', SN, (S, t) => {
  SN.mood('night');
  SNX.cashSign.visible = true;
  return C(S, { p: [2.4, 1.7, 5.2], p2: [1.8, 1.62, 4.6], l: [0.2, 1.6, -2.6], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(1), vig: 0.35, over: (ctx, S, t) => {
  snow(ctx, S.T, 0.7, 70);
  stageCard(ctx, (t - 0.1) / 0.6, 'HOUR 8', '5:00 pm', { out: (t - 1.6) / 0.3 });
} });
sfx('paper', at('c_label', null, 0.05), -24, { seed: 401 }); sfx('thump', at('c_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// ======================================================================= c_sign: a new sign in the window, in marker pen. Cash only.
shot('c_sign', SN, (S, t) => {
  const cs = S.c('cash', 5.39);
  SN.mood('night'); SNX.cashSign.visible = true;
  const w = walk(t, 0, 3.2, [4.4, 0.14, -0.3], [2.05, 0.14, -1.7], 11);
  pose(SN.you, { pos: w.pos, ry: t < 3.2 ? w.ry : -2.6, walk: w.walk, T: S.T, face: t > cs ? 'surprised' : 'neutral' });
  pose(SN.mum, { pos: [w.pos[0] + 0.6, 0.14, w.pos[2] + 0.35], ry: t < 3.2 ? w.ry : -2.75, walk: w.walk, T: S.T, face: t > cs ? 'sad' : 'neutral' });
  if (t < cs - 0.1) return C(S, { p: [3.8, 1.55, 3.6], p2: [3.0, 1.5, 2.8], l: [0.6, 1.25, -2.6], f: 40, dof: [0.003, 0.006] });
  return C(S, { p: [0.95, 1.28, -1.75], p2: [0.88, 1.25, -1.95], l: [0.7, 1.2, -2.97], f: 36, t0: cs, dof: [0.006, 0.01] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const cs = S.c('cash', 5.39);
  snow(ctx, S.T, 0.6, 60);
  if (t > 1.0 && t < cs - 0.1) { const s = scr(SNX.cashSign); ring(ctx, s.x, s.y, 120, 90, (t - 1.2) / 0.5); tag(ctx, s.x + 150, s.y - 170, 'Marker pen', 'fact', tagIn(t, 1.6), { rot: -0.03 }); }
} });
sfx('footstep', at('c_sign', null, 0.2), -36, { seed: 411 }); sfx('footstep', at('c_sign', null, 0.7), -36, { seed: 412 }); sfx('footstep', at('c_sign', null, 1.2), -36, { seed: 413 });
sfx('whoosh', at('c_sign', 'cash', -0.12), -28, { a: { d: 0.25, lo: 400, hi: 2500, peak: 0.6 } }); sfx('thump', at('c_sign', 'cash', 0.05), -24, { a: { f0: 90, f1: 45, d: 0.2 } });

// ======================================================================= c_queue: inside, nearly bare. Two jars of cranberry sauce. A box of mince pies. A queue with empty pockets
shot('c_queue', SH, (S, t) => {
  const cr = S.c('cranberry', 3.1), pi = S.c('pies', 5.24), em = S.c('empty', 6.99);
  const QC = [1.55, 1.55, 3.4];                                       // the queue turns to camera at 'empty'
  shop(S, { q: (i) => { const x = 0.85 - i * 0.12, z = -0.75 + i * 0.6; return t > em - 0.1 ? { face: 'sad', pose: i % 2 === 0 ? 'shrug' : 'down', ry: Math.atan2(QC[0] - x, QC[2] - z) + (i % 2 ? 0.25 : -0.2) } : { face: 'neutral' }; } });
  if (t < cr - 0.1) return C(S, { p: [-0.2, 1.6, 2.4], p2: [-0.6, 1.55, 1.9], l: [-1.2, 1.1, -2.2], f: 40, dof: [0.002, 0.004] });
  if (t < pi - 0.1) return C(S, { p: [-1.05, 1.3, -1.15], p2: [-1.1, 1.29, -1.25], l: [-1.15, 1.3, -2.15], f: 32, t0: cr, dof: [0.006, 0.01] });
  if (t < em - 0.1) return C(S, { p: [-0.35, 0.95, -1.25], p2: [-0.38, 0.94, -1.35], l: [-0.45, 0.88, -2.15], f: 32, t0: pi, dof: [0.006, 0.01] });
  return C(S, { p: QC, p2: [1.5, 1.53, 3.25], l: [0.5, 1.1, 0.2], f: 36, t0: em, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const cr = S.c('cranberry', 3.1), pi = S.c('pies', 5.24), em = S.c('empty', 6.99);
  if (t > 0.5 && t < cr - 0.1) tag(ctx, 330, 230, 'Nearly bare', 'problem', tagIn(t, 0.6), { rot: -0.03 });
  if (t > cr && t < pi - 0.1) tag(ctx, 1450, 860, 'Two jars', 'fact', tagIn(t, cr + 0.2), { rot: 0.03 });
  if (t > pi && t < em - 0.1) tag(ctx, 1450, 860, 'One box', 'fact', tagIn(t, pi + 0.2), { rot: -0.03 });
  if (t > em + 0.3) tag(ctx, 1450, 860, 'Empty pockets', 'problem', tagIn(t, em + 0.4), { rot: 0.03 });
} });
sfx('door', at('c_queue', null, 0.05), -26, { seed: 421 }); sfx('bell', at('c_queue', null, 0.15), -26, { seed: 422 });
sfx('pop', at('c_queue', 'cranberry', 0.1), -30, { seed: 423 }); sfx('pop', at('c_queue', 'pies', 0.1), -30, { seed: 424 });

// ======================================================================= c_change: she's running out of change. Everything costs a round number. Mince pies... a fiver
shot('c_change', SH, (S, t) => {
  const ch = S.c('change', 2.85), rd = S.c('round', 4.79), fv = S.c('fiver', 7.24);
  shop(S, { n: 0, mince: t < fv - 0.1, keeper: { face: t > ch ? 'sad' : 'neutral', pose: t > fv - 0.1 ? 'point' : 'table', headPitch: t > ch && t < rd ? 0.4 : 0 } });
  SHX.drawer.visible = true;
  const left = t < ch ? 6 : Math.max(1, 6 - Math.floor((t - ch) * 2.4));
  SHX.coinsIn.forEach((c, i) => (c.visible = i < left)); SHX.notesIn.visible = true;
  if (t > fv - 0.1) { const m = SHX.held.mince; m.visible = true; m.position.set(1.45, 0.93, -0.72); m.rotation.set(0, 0.5, 0); }
  if (t < ch - 0.1) return C(S, { p: [0.55, 1.5, -0.35], p2: [0.65, 1.48, -0.4], l: [2.2, 1.25, -1.0], f: 34, dof: [0.003, 0.006] });
  if (t < fv - 0.1) return C(S, { p: [1.15, 1.45, -0.75], p2: [1.2, 1.42, -0.82], l: [1.68, 0.9, -1.02], f: 32, t0: ch, dof: [0.005, 0.009] });
  return C(S, { p: [0.15, 1.62, 0.0], p2: [0.25, 1.6, -0.05], l: [1.85, 1.0, -0.85], f: 36, t0: fv, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const ch = S.c('change', 2.85), rd = S.c('round', 4.79), fv = S.c('fiver', 7.24);
  if (t > ch && t < fv - 0.1) tag(ctx, 330, 230, 'Running out of change', 'problem', tagIn(t, ch + 0.2), { rot: -0.03 });
  if (t > rd && t < fv - 0.1) {                                       // the old prices crossed out, the round numbers written in
    const rows = [['£1.85', '£2'], ['£3.40', '£3'], ['£4.65', '£5']];
    rows.forEach(([a, b], i) => {
      const p = clamp((t - rd - i * 0.35) / 0.35); if (p <= 0) return;
      const x = 1440, y = 420 + i * 140; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03 + i * 0.02); ctx.globalAlpha = p;
      ctx.fillStyle = '#fff6d8'; rr(ctx, -200, -55, 400, 110, 12); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, -200, -55, 400, 110, 12); ctx.stroke();
      ctx.fillStyle = '#8a7a6a'; ctx.font = '900 52px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a, -80, 4);
      const k = clamp((t - rd - i * 0.35 - 0.25) / 0.25); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-160, 8); ctx.lineTo(-160 + 160 * k, 0); ctx.stroke();
      if (k >= 1) { ctx.fillStyle = RED; ctx.font = '700 76px Caveat'; ctx.fillText(b, 100, 0); }
      ctx.restore();
    });
  }
  if (t > fv) { const h = scr(SHX.held.mince); stamp(ctx, h.x + 330, h.y - 170, '£5', (t - fv - 0.15) / 0.35, RED, -0.08, 1.3); }
} });
for (let i = 0; i < 5; i++) sfx('coin', at('c_change', 'change', 0.1 + i * 0.42), -32, { seed: 431 + i });
sfx('pen', at('c_change', 'round', 0.3), -30, { seed: 437 }); sfx('pen', at('c_change', 'round', 0.65), -30, { seed: 438 }); sfx('pen', at('c_change', 'round', 1.0), -30, { seed: 439 });
sfx('thump', at('c_change', 'fiver', 0.2), -24, { a: { f0: 90, f1: 45, d: 0.2 } });

// ======================================================================= c_fact: about 6 in 100 adults still use cash for most or all of their shopping. Yesterday: old-fashioned. Today: a plan
shot('c_fact', SH, (S, t) => {
  shop(S, { q: (i) => ({ face: 'neutral' }) });
  return C(S, { p: [-1.6, 1.9, 2.5], p2: [-1.2, 1.85, 2.2], l: [1.0, 1.0, -0.8], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), vig: 0.35, over: (ctx, S, t) => {
  const ys = S.c('yesterday', 6.62), td = S.c('today', 9.42);
  darkBg(ctx, 0.45 * clamp(t / 0.4));
  if (board(ctx, 640, 540, 1000, 760, (t - 0.1) / 0.5, { title: 'Out of every 100 adults' })) {
    const k = clamp((t - 0.9) / 1.6);
    for (let i = 0; i < 100; i++) {
      const cx = -405 + (i % 10) * 90, cy = -215 + Math.floor(i / 10) * 52, on = i < 6;
      if (k * 100 < i) continue;
      ctx.fillStyle = on ? GREEN : 'rgba(42,29,20,0.2)';
      ctx.beginPath(); ctx.arc(cx, cy - 10, 11, 0, TAU); ctx.fill(); rr(ctx, cx - 14, cy + 2, 28, 20, 8); ctx.fill();
    }
    if (t > 2.4) { ctx.save(); ctx.globalAlpha = clamp((t - 2.4) / 0.4); label(ctx, 0, 330, 'about 6 use cash for most of their shopping', 40, GREEN, 'center', 'Montserrat', 800); ctx.restore(); }
    ctx.restore();
  }
  if (t > ys && t < td) stamp(ctx, 640, 470, 'OLD-FASHIONED', (t - ys - 0.1) / 0.35, '#8a7a6a', -0.1, 1.0);
  if (t > td) stamp(ctx, 640, 470, 'A PLAN', (t - td - 0.1) / 0.35, GREEN, -0.08, 1.3);
} });
for (let i = 0; i < 6; i++) sfx('pop', at('c_fact', null, 0.9 + i * 0.12), -32, { a: { f0: 600 + i * 60, f1: 1000, d: 0.05 } });
sfx('thump', at('c_fact', 'yesterday', 0.2), -26, { a: { f0: 90, f1: 45, d: 0.2 } }); sfx('thump', at('c_fact', 'today', 0.2), -24, { a: { f0: 90, f1: 45, d: 0.2 } });

// ======================================================================= c_nana: and then there's Nana June. A biscuit tin on top of her wardrobe. She's never told anyone what's in it
const TINW = [WARD[0] + 0.15 * 1, 2.15, WARD[2] + 0.05];
// the lamp shade behind Nana's armchair flares on camera: dim it for her shots (restored on every reset)
const SHADES = []; NR.scene.traverse(m => { if (m.isMesh && m.material && m.material.emissiveIntensity === 3.0 && m.geometry.type === 'CylinderGeometry') SHADES.push(m); });
const dimLamp = (on) => SHADES.forEach(m => (m.material.emissiveIntensity = on ? 1.0 : 3.0));
// a tin packed with bundles of notes (for the reveal), on the tin's top
export const FILL = new THREE.Group(); NR.tin.add(FILL); FILL.visible = false;
{ const band = new THREE.MeshStandardMaterial({ color: '#C9473A', roughness: 0.5 }), r = mulberry(77);
  for (let layer = 0; layer < 2; layer++) for (let row = 0; row < 4; row++) for (let col = 0; col < 2; col++) {
    if (layer === 1 && (row + col) % 2) continue;
    const b = new THREE.Group(); for (let k = 0; k < 4; k++) { const n = PR.note(row * 2 + col + k); n.rotation.x = -Math.PI / 2; n.position.y = k * 0.0025; b.add(n); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.013, 0.07), band); bd.position.y = 0.005; b.add(bd);
    b.scale.setScalar(0.72); b.position.set(-0.052 + col * 0.104 + (r() - 0.5) * 0.01, 0.092 + layer * 0.011, -0.078 + row * 0.052 + (r() - 0.5) * 0.008); b.rotation.y = (r() - 0.5) * 0.25 + layer * 0.5; FILL.add(b);
  } }
{ const r0 = NR.reset; NR.reset = () => { r0(); dimLamp(false); NR.tin.lid.visible = true; NR.tin.scale.setScalar(1.6); NR.tinNotes.position.y = 0.01; FILL.visible = false; }; }
shot('c_nana', NR, (S, t) => {
  const tn = S.c('tin', 2.2), nv = S.c('never', 5.23);
  dimLamp(true);
  pose(NR.nana, { pos: [1.09, 0.1, -0.74], ry: -0.6, seated: true, T: S.T, face: t > nv ? 'smug' : 'tender', pose: 'table', headYaw: t > tn && t < nv ? 0.5 : 0, headPitch: t > tn && t < nv ? -0.35 : 0 });
  if (t < tn - 0.1) return C(S, { p: [-0.4, 1.3, 1.6], p2: [-0.25, 1.28, 1.35], l: [1.1, 0.95, -0.9], f: 38, dof: [0.003, 0.006] });
  if (t < nv - 0.1) return C(S, { p: [-0.55, 1.75, 0.2], p2: [-0.62, 1.82, 0.05], l: TINW, f: 34, t0: tn, dof: [0.005, 0.009] });
  return C(S, { p: [-0.05, 1.3, 1.0], p2: [0.05, 1.3, 0.85], l: [1.05, 1.05, -0.8], f: 34, t0: nv, dof: [0.005, 0.009] });
}, { trans: WHIP(1), vig: 0.4, over: (ctx, S, t) => {
  const tn = S.c('tin', 2.2), nv = S.c('never', 5.23);
  if (t < tn - 0.1) tag(ctx, 330, 230, 'Nana June', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > tn && t < nv - 0.1) { const s = toScreen(new THREE.Vector3(...TINW)); ring(ctx, s.x, s.y, 210, 130, (t - tn - 0.2) / 0.5); }
  if (t > nv) {                                                     // question marks over the tin, in her head
    const h = headAt(NR.nana);
    for (let i = 0; i < 3; i++) { const p = clamp((t - nv - 0.3 - i * 0.25) / 0.3); if (p <= 0) continue; ctx.save(); ctx.translate(h.x + 230 + i * 90, h.y + 40 - i * 70 + Math.sin(S.T * 3 + i) * 6); ctx.scale(E.outBack(p), E.outBack(p)); ctx.font = '900 90px Rubik, Montserrat'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#120c08'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFD23F'; ctx.fillText('?', 0, 0); ctx.restore(); }
  }
} });
sfx('whoosh', at('c_nana', null, -0.1), -26, { a: { d: 0.3, lo: 300, hi: 3000, peak: 0.7 } }); sfx('clock', at('c_nana', null, 0.3), -34, { seed: 441 });
sfx('twinkle', at('c_nana', 'tin', 0.3), -30, { seed: 442 });

// ======================================================================= c_notes: it's notes. Years of them.
shot('c_notes', NR, (S, t) => {
  const yr = S.c('years', 1.38);
  NR.tin.lid.visible = false; NR.tinNotes.visible = false; FILL.visible = true;
  return C(S, { p: [TINW[0] + 0.03, 2.52, TINW[2] + 0.48], p2: [TINW[0] + 0.02, 2.48, TINW[2] + 0.4], l: [TINW[0], TINW[1] - 0.08, TINW[2]], f: 30, dof: [0.006, 0.01] });
}, { trans: DISS(0.25), vig: 0.45, over: (ctx, S, t) => {
  const yr = S.c('years', 1.38);
  // a soft glow out of the tin
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(960, 560, 40, 960, 560, 520); g.addColorStop(0, `rgba(255,214,120,${0.22 * clamp(t / 0.4)})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t > yr) {
    ['1998', '2005', '2011', '2019'].forEach((y, i) => tag(ctx, i % 2 ? 1500 : 280, 300 + i * 150, y, 'time', tagIn(t, yr + 0.1 + i * 0.15), { rot: (i % 2 ? 0.03 : -0.03) }));
  }
} });
sfx('thump', at('c_notes', null, 0.0), -28, { a: { f0: 220, f1: 140, d: 0.08 } }); sfx('twinkle', at('c_notes', null, 0.15), -26, { seed: 451 });
for (let i = 0; i < 4; i++) sfx('paper', at('c_notes', 'years', 0.1 + i * 0.15), -32, { seed: 452 + i });

// ======================================================================= c_rich: tonight, the richest person on your street is wearing fluffy slippers
shot('c_rich', NR, (S, t) => {
  NR.tin.lid.visible = false; NR.tinNotes.visible = false; FILL.visible = true;
  pose(NR.nana, { pos: [-0.75, 0, -1.2], ry: 0.25, T: S.T, face: 'happy', pose: 'hold', headPitch: 0.1 });
  inHand(NR.nana, NR.tin, 1, [-0.1, -0.02, 0.1], [0.25, 0, 0]); NR.tin.scale.setScalar(1.2);
  const k = E.io2(clamp((t - 0.3) / 2.6));
  return C(S, { p: [-0.35, lerp(0.32, 1.35, k), 0.5], l: [-0.75, lerp(0.12, 1.25, k), -1.2], f: 34, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => {
  if (t > 0.2 && t < 2.2) { const P = NR.nana; P.root.updateMatrixWorld(true); const s = toScreen(worldOf(P.root, [0, 0.05, 0.12])); tag(ctx, s.x + 160, s.y - 120, 'Fluffy slippers', 'fact', tagIn(t, 0.3), { rot: -0.03 }); }
  if (t > 2.6) tag(ctx, 1150, 860, 'The richest person on your street', 'fact', tagIn(t, 2.7), { rot: 0.03 });
} });
sfx('twinkle', at('c_rich', null, 2.7), -28, { seed: 461 });
