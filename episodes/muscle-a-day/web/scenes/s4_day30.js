// DAY 30 (late January): more than two stone. The blazer won't go on; only the shoes still fit. Strong: the week's shopping
// in one trip, every jar, the pull-up bar bends. The bed, the stairs and the house creak. The first warning: every pound of
// body weight adds about four pounds of force on the knee with every step (30 lb -> 120 lb). For now, the knees cope.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk } from '../common.js';
import { SN, CL, KI, FI, BR, HL, MS } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, inHand, multi, darkBg, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM, SNX } from './mx.js';
import { stairAt } from './s1_open.js';
const { mat, box, sph, cyl, tex } = W3;

// ---------------------------------------------------------------- extras: bags in each hand, a row of jars, the pull-up bar on the field
const D30 = {};
{
  const trio = () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = MS.bag(['#d8b88a', '#c9a878', '#e0c49a'][i]); b.position.set((i - 1) * 0.09, -0.34 - (i % 2) * 0.03, (i - 1) * 0.06); b.rotation.y = (i - 1) * 0.5; g.add(b); } return g; };
  D30.bagsL = trio(); D30.bagsR = trio(); SN.scene.add(D30.bagsL); SN.scene.add(D30.bagsR);
  D30.jars = []; for (let i = 0; i < 7; i++) { const j = MS.jar(['#b8343a', '#e0a93a', '#6a3a7a', '#c86a3a', '#4e9a62', '#b8343a', '#e0a93a'][i]); KI.scene.add(j); D30.jars.push(j); }
  D30.bar = MS.pullBar(); FI.scene.add(D30.bar);
  const rS = SN.reset; SN.reset = () => { rS(); for (const g of [D30.bagsL, D30.bagsR]) { if (g.parent !== SN.scene) SN.scene.add(g); g.visible = false; } };
  const rK = KI.reset; KI.reset = () => { rK(); D30.jars.forEach(j => { j.visible = false; j.userData.lid.position.set(0, 0.112, 0); j.userData.lid.rotation.set(0, 0, 0); }); };
  const rF = FI.reset; FI.reset = () => { rF(); D30.bar.visible = false; D30.bar.userData.bend(0); if (FI.chart) FI.chart.visible = false; };
}
const street = (S) => { SN.mood('day'); SNX.snow.visible = true; };

// ======================================================================= c_label: Day thirty. More than two stone of new muscle.
shot('c_label', SN, (S, t) => {
  street(S);
  const w = walk(t, 0, S.dur + 1, [-2.4, 0.14, -1.0], [0.6, 0.14, -0.95], 9);
  kid(SN.you, { ...w, T: S.T, face: 'happy', pose: 'relax' }, M[30]);
  return C(S, { p: [1.4, 1.3, 2.6], p2: [1.6, 1.25, 2.4], l: [-0.6, 0.85, -0.9], f: 40, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  const st = S.c('stone', 1.4);
  tag(ctx, 120, 210, 'Late January', 'time', tagIn(t, 0.5), { rot: -0.03 });
  if (t > st) { const h = headTop(SN.you, 0.45); lbPop(ctx, h.x, h.y - 40, (t - st) / 0.4, '+30 lb: over two stone', { size: 44 }); }
} });
sfx('wind', at('c_label', null, 0), -36, { a: { dur: 4 } }); for (let i = 0; i < 6; i++) sfx('step', at('c_label', null, 0.3 + i * 0.62), -30, { seed: 10 + i, a: { snow: 1 } }); sfx('pop', at('c_label', 'stone', 0.05), -22);

// ======================================================================= c_blazer: At school, your blazer won't go over your shoulders any more. Your shoes still fit. They're the only thing that does.
shot('c_blazer', CL, (S, t) => {
  const sh = S.c('shoes', 4.2), on = S.c('only', 6.4);
  dress(CL.you, TOPS.blazer);
  const tug = Math.sin(S.T * 6) * 0.5 + 0.5;
  kid(CL.you, { pos: [0.6, 0, 1.4], ry: -0.35, T: S.T, face: t > on ? 'sad' : 'worried', pose: t < sh ? POSE.wide : 'relax', pose2: t < sh ? 'cross' : undefined, mix: t < sh ? 0.25 + tug * 0.25 : 0, headPitch: t > sh && t < on ? -0.6 : 0 }, M[30]);
  ['k1', 'k2', 'k3'].forEach((k, i) => pose(CL.people[k], { pos: [-0.8 + i * 0.55, 0, 0.3 - i * 0.25], ry: 0.6 - i * 0.2, T: S.T, face: i % 2 ? 'laugh' : 'happy', pose: i === 1 ? 'cheeks' : 'relax' }));
  if (t < sh) return C(S, { p: [1.6, 1.25, 3.3], p2: [1.45, 1.2, 3.05], l: [0.4, 1.0, 1.1], f: 40, t1: sh, dof: [0.002, 0.004] });
  if (t < on) return C(S, { p: [1.05, 0.35, 2.1], p2: [1.0, 0.32, 2.0], l: [0.6, 0.08, 1.45], f: 34, t0: sh, t1: on, dof: [0.003, 0.008] });
  return C(S, { p: [1.9, 1.3, 3.7], p2: [1.8, 1.25, 3.5], l: [0.4, 0.9, 1.1], f: 42, t0: on, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sh = S.c('shoes', 4.2), on = S.c('only', 6.4);
  if (t < sh) { tag(ctx, 120, 210, 'School', 'time', tagIn(t, 0.3), { rot: -0.03 }); const h = headAt(CL.you, [0, -0.42, 0]); strain(ctx, h.x - 140, h.y, 1.3, (t - 0.6) / 0.4, S.T); strain(ctx, h.x + 140, h.y, -1.3, (t - 0.7) / 0.4, S.T); }
  else if (t < on) { ctx.save(); const k = E.outBack(clamp((t - sh - 0.4) / 0.35)); ctx.translate(1300, 380); ctx.scale(k, k); ctx.strokeStyle = GREEN; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-15, 60); ctx.lineTo(90, -70); ctx.stroke(); ctx.restore(); tag(ctx, 1150, 560, 'Shoes: still fit', 'fact', tagIn(t, sh + 0.6), { rot: 0.03 }); }
  else { const h = headAt(CL.you, [0, -0.45, 0]); for (const [dx, dy, i] of [[-170, 0, 0], [170, 0, 1], [-120, 200, 2], [120, 200, 3]]) strain(ctx, h.x + dx, h.y + dy, dx < 0 ? 1.2 : -1.2, (t - on - 0.2 - i * 0.12) / 0.3, S.T); }
} });
sfx('stretch', at('c_blazer', null, 0.6), -22); sfx('stretch', at('c_blazer', null, 2.0), -24); sfx('laugh', at('c_blazer', null, 1.4), -32, { seed: 5 }); sfx('ding', at('c_blazer', 'shoes', 0.5), -26); sfx('rip', at('c_blazer', 'only', 0.4), -24);

// ======================================================================= c_strong: But you are strong. The whole week's shopping home in one trip. Every jar in the house. In PE, the teacher asks you to stop doing pull-ups... because the bar is bending.
const STR = multi(SN);
shot('c_strong', STR, (S, t) => {
  const bg = S.c('bags', 1.4), jr = S.c('jars', 5.0), pe = S.c('pe', 7.4), br = S.c('bar', 11.0);
  if (t < jr) {
    STR.use(SN); street(S);
    const w = walk(t, 0, jr, [4.6, 0.14, -0.9], [6.3, 0.14, -1.6], 7);
    kid(SN.you, { ...w, ry: w.ry, T: S.T, face: 'smug', pose: POSE.carry }, M[30]);
    inHand(SN.you, D30.bagsL, 0, [0, -0.05, 0], [0, 0, 0]); inHand(SN.you, D30.bagsR, 1, [0, -0.05, 0], [0, 0, 0]);
    return C(S, { p: [7.6, 1.2, 1.6], p2: [7.3, 1.15, 1.3], l: [5.6, 0.8, -1.2], f: 40, t1: jr, dof: [0.002, 0.004] });
  }
  if (t < pe) {
    STR.use(KI); KI.mood('day');
    D30.jars.forEach((j, i) => { j.visible = true; j.position.set(-1.55 + i * 0.16, 0.92, -1.72); const open = t > jr + 0.25 + i * 0.22; if (open) { j.userData.lid.position.set(0.06, 0.13, 0.06); j.userData.lid.rotation.set(1.2, 0, 0.4); } });
    kid(KI.you, { pos: [-1.0, 0, -1.15], ry: Math.PI, T: S.T, face: 'happy', pose: 'table', armsAdd: { r: [0, 0, Math.sin(S.T * 14) * 0.2] } }, M[30]);
    return C(S, { p: [-0.6, 1.35, 0.2], p2: [-0.7, 1.3, 0.05], l: [-1.05, 0.95, -1.7], f: 40, t0: jr, t1: pe, dof: [0.002, 0.004] });
  }
  STR.use(FI); FI.mood && FI.mood('day');
  D30.bar.visible = true; D30.bar.position.set(0, 0, 0); D30.bar.rotation.y = 0;
  const bend = E.out3(clamp((t - br) / 1.2)); D30.bar.userData.bend(bend);
  const by = D30.bar.userData.barY(bend), cyc = (Math.sin((t - pe) * 4.2) * 0.5 + 0.5) * (t < br + 0.5 ? 1 : 0.2);
  dress(FI.you, TOPS.vest);
  kid(FI.you, { pos: [0, by - 1.62 - cyc * 0.28, 0.02], ry: 0, T: S.T, face: t > br ? 'shocked' : 'determined', pose: POSE.hang, pose2: POSE.pull, mix: cyc }, M[30], { spread: 0 });
  pose(FI.pe, { pos: [1.4, 0, 0.9], ry: -0.9, T: S.T, face: t > br - 1.4 ? 'shocked' : 'neutral', pose: t > br - 1.4 ? 'wave' : 'cross' });
  return C(S, { p: [1.8, 1.6, 4.2], p2: [1.5, 1.6, 3.8], l: [0.3, 1.4, 0], f: 42, t0: pe, dof: [0.002, 0.004] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const bg = S.c('bags', 1.4), jr = S.c('jars', 5.0), pe = S.c('pe', 7.4), br = S.c('bar', 11.0);
  if (t < jr) { if (t < bg) tag(ctx, 120, 210, 'Strong', 'fact', tagIn(t, 0.2), { rot: -0.03 }); else tag(ctx, 120, 210, 'A week of shopping, one trip', 'fact', tagIn(t, bg + 0.1), { rot: -0.03 }); }
  else if (t < pe) { tag(ctx, 120, 210, 'Every jar', 'fact', tagIn(t, jr + 0.15), { rot: -0.03 }); for (let i = 0; i < 7; i++) { const tt = t - (jr + 0.25 + i * 0.22); if (tt > 0 && tt < 0.4) { ctx.save(); ctx.globalAlpha = 1 - tt / 0.4; label(ctx, 760 + i * 70, 420 - tt * 200, 'POP', 48, '#FFD23F', 'center', 'Rubik', 900); ctx.restore(); } } }
  else { tag(ctx, 120, 210, 'PE', 'time', tagIn(t, pe + 0.15), { rot: -0.03 }); if (t > br - 1.4) { const h = headTop(FI.pe, 0.3); F.speech ? F.speech(ctx, h, 'Stop!', (t - br + 1.4) / 0.3, { side: 1 }) : null; } }
} });
sfx('rustle', at('c_strong', 'bags', 0.0), -26, { a: { d: 3 } }); for (let i = 0; i < 7; i++) sfx('pop', at('c_strong', 'jars', 0.25 + i * 0.22), -26 + (i % 2), { a: { f0: 900 + i * 60 } });
sfx('whistle', at('c_strong', 'bar', -1.4), -22); sfx('creak', at('c_strong', 'bar', 0.1), -18, { a: { f: 90 } }); sfx('bend', at('c_strong', 'bar', 0.3), -20);

// ======================================================================= c_creak: Your bed creaks when you roll over. The stairs creak when you come down them. The whole house has started to creak.
const CRK = multi(BR);
shot('c_creak', CRK, (S, t) => {
  const st = S.c('stairs', 2.6), ho = S.c('house', 5.0);
  if (t < st) {
    CRK.use(BR); BR.mood('night');
    const roll = Math.sin(clamp(t / st) * Math.PI) * 1.3;
    kid(BR.you, { pos: [-0.95, 0.62, -1.3], ry: 0, lean: -1.5, leanZ: roll * 0.5, T: S.T, face: 'asleep', pose: 'down' }, M[30]);
    BR.duvet.position.set(0, 0.66, 0.25);
    return C(S, { p: [0.4, 1.5, 0.9], l: [-0.95, 0.6, -1.1], f: 42, t1: st, dof: [0.002, 0.004] });
  }
  if (t < ho) {
    CRK.use(HL); HL.mood('day');
    const u = 1 - clamp((t - st) / (ho - st - 0.2));
    kid(HL.you, { pos: stairAt(u), ry: Math.PI, T: S.T, walk: u > 0 && u < 1 ? t * 7 : undefined, face: 'worried', pose: 'relax' }, M[30]);
    return C(S, { p: [-0.9, 1.0, 0.35], l: [1.0, 0.9, 1.6], f: 44, t0: st, t1: ho, dof: [0.002, 0.004] });
  }
  CRK.use(HL); HL.mood('day'); HL.ceil.visible = true;
  return C(S, { p: [0.6, 1.8, -7.5], p2: [0.4, 2.0, -6.6], l: [0, 2.6, 0], f: 44, t0: ho, dof: [0.001, 0.002] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const st = S.c('stairs', 2.6), ho = S.c('house', 5.0);
  const creak = (x, y, p, rot = -0.08) => { if (p <= 0 || p > 1.2) return; ctx.save(); ctx.globalAlpha = clamp((1.2 - p) / 0.4); ctx.translate(x, y); ctx.rotate(rot); const k = E.outBack(clamp(p / 0.3)); ctx.scale(k, k); ctx.font = '900 86px Rubik'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#120c08'; ctx.strokeText('CREAK', 0, 0); ctx.fillStyle = '#FFD23F'; ctx.fillText('CREAK', 0, 0); ctx.restore(); };
  if (t < st) creak(1150, 330, (t - 0.7) / 1.0);
  else if (t < ho) { creak(700, 300, (t - st - 0.5) / 1.0, 0.06); creak(1250, 500, (t - st - 1.3) / 1.0, -0.06); }
  else { creak(560, 260, (t - ho - 0.2) / 1.0, -0.1); creak(1400, 380, (t - ho - 0.7) / 1.0, 0.08); creak(900, 640, (t - ho - 1.2) / 1.0, -0.04); }
} });
sfx('creak', at('c_creak', null, 0.7), -20, { a: { f: 140 } }); sfx('creak', at('c_creak', 'stairs', 0.5), -20, { a: { f: 200 } }); sfx('creak', at('c_creak', 'stairs', 1.3), -20, { a: { f: 170 } });
sfx('creak', at('c_creak', 'house', 0.2), -19, { a: { f: 110 } }); sfx('creak', at('c_creak', 'house', 0.7), -21, { a: { f: 150 } }); sfx('creak', at('c_creak', 'house', 1.2), -20, { a: { f: 95 } });

// ======================================================================= c_knees: The first little warning. Researchers measured people's knees as they walked: every pound of body weight adds about four pounds of force on the knee... with every step.
export function kneeBoard(ctx, x, y, p, T, o = {}) {
  if (!board(ctx, x, y, 1240, 660, p, { rot: o.rot ?? -0.012 })) return;
  ctx.globalAlpha = clamp(p * 2 - 0.6);
  // a walking leg, side on: hip, knee (highlighted), foot
  const ph = T * 3.2, sw = Math.sin(ph) * 0.35;
  const hip = [-300, -170], knee = [hip[0] + Math.sin(sw) * 170, hip[1] + Math.cos(sw) * 170], foot = [knee[0] + Math.sin(sw - 0.25) * 170, knee[1] + Math.cos(sw - 0.25) * 170];
  ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(...knee); ctx.lineTo(...foot); ctx.stroke();
  ctx.strokeStyle = '#3d4b66'; ctx.lineWidth = 34; ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(knee[0], knee[1], 34 + Math.max(0, Math.sin(ph * 2)) * 8, 0, TAU); ctx.fill();
  label(ctx, knee[0] - 90, knee[1] + 14, 'knee', 44, RED, 'right', 'Caveat', 700);
  // the sum: 1 lb of you -> 4 lb on the knee
  const k1 = clamp((o.k || 0) / 0.5), k2 = clamp(((o.k || 0) - 0.5) / 0.5);
  const wt = (cx, cy, s, txt, col, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-50, 40); ctx.lineTo(50, 40); ctx.lineTo(38, -30); ctx.lineTo(-38, -30); ctx.closePath(); ctx.fill(); ctx.fillStyle = INK; rr(ctx, -16, -48, 32, 20, 8); ctx.fill(); label(ctx, 0, 24, txt, 34, '#fffdf7', 'center', 'Montserrat', 900); ctx.restore(); };
  wt(80, 0, 1, '1 lb', BLUE, k1); label(ctx, 80, 100, 'body weight', 40, INK, 'center', 'Caveat', 700);
  if (k2 > 0) { F.arrow(ctx, 170, 0, 290, 0, k2, INK, 10); wt(440, 0, 1.5, '4 lb', RED, k2); label(ctx, 440, 120, 'on the knee', 40, INK, 'center', 'Caveat', 700); }
  if (o.step) label(ctx, 200, -230, 'every step', 60, RED, 'center', 'Caveat', 700);
  ctx.restore();
}
shot('c_knees', FI, (S, t) => {
  FI.mood && FI.mood('day');
  const w = walk(t, 0, S.dur, [-3, 0, 1.0], [1.5, 0, 1.0], 9);
  dress(FI.you, TOPS.vest);
  kid(FI.you, { ...w, T: S.T, face: 'neutral', pose: 'relax' }, M[30]);
  return C(S, { p: [0, 1.0, 5.0], l: [-0.6, 0.6, 1.0], f: 40, dof: [0.005, 0.014] });
}, { trans: WHIP(1), vig: 0.5, over: (ctx, S, t) => {
  const sd = S.c('study', 2.0), fo = S.c('four', 5.2), sp = S.c('step', 10.8);
  if (t < sd) tag(ctx, 120, 210, 'The first warning', 'problem', tagIn(t, 0.3), { rot: -0.03 });
  darkBg(ctx, 0.4 * clamp((t - sd + 0.3) / 0.4));
  if (t > sd - 0.2) kneeBoard(ctx, 820, 560, (t - sd + 0.2) / 0.5, S.T, { k: (t - fo) / 1.4, step: t > sp });
} });
sfx('whoosh', at('c_knees', 'study', -0.2), -26); sfx('thunk', at('c_knees', 'four', 0.1), -24); sfx('thunk', at('c_knees', 'four', 0.8), -20); for (let i = 0; i < 4; i++) sfx('thump', at('c_knees', 'step', i * 0.5), -26, { a: { f0: 70, f1: 40, d: 0.2 } });

// ======================================================================= c_thirty: You've added thirty pounds. That's about 120 extra pounds of force through your knees, every time you put a foot down.
shot('c_thirty', SN, (S, t) => {
  street(S);
  const w = walk(t, 0, S.dur + 2, [-2.6, 0.14, -1.0], [1.2, 0.14, -1.0], 6);
  kid(SN.you, { ...w, T: S.T, face: 'neutral', pose: 'relax' }, M[30]);
  return C(S, { p: [-0.8, 0.45, 1.6], p2: [0.4, 0.45, 1.6], l: [-1.4, 0.45, -1.0], l2: [0.2, 0.45, -1.0], f: 38, dof: [0.002, 0.004] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const tw = S.c('120', 2.4);
  lbPop(ctx, 1500, 260, (t - 0.3) / 0.4, '+30 lb', { size: 56 });
  if (t > tw - 0.2) { F.arrow(ctx, 1500, 330, 1500, 430, (t - tw + 0.2) / 0.3, '#fffdf7', 10); lbPop(ctx, 1500, 500, (t - tw) / 0.4, '+120 lb on the knees', { size: 50, bg: '#ff8a6a' }); }
  // a thud ring at each footfall (every 0.5 s, phase of the walk)
  const ph = (t * 6) % Math.PI; if (t > tw && ph < 0.6) { const h = headAt(SN.you, [0, -0.95, 0]); ctx.save(); ctx.globalAlpha = 1 - ph / 0.6; ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(h.x, h.y + 70, 60 + ph * 120, 18 + ph * 30, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
} });
for (let i = 0; i < 16; i++) sfx('thump', at('c_thirty', null, 0.25 + i * 0.52), -28 + (i > 4 ? 4 : 0), { a: { f0: 60, f1: 35, d: 0.22 } }); sfx('pop', at('c_thirty', '120', 0.05), -22);

// ======================================================================= c_fine: For now, your knees cope. You're young. Knees are tough.
shot('c_fine', FI, (S, t) => {
  FI.mood && FI.mood('day');
  const hop = Math.max(0, Math.sin((t - 1.2) * 6)) * (t > 1.2 ? 0.25 : 0);
  dress(FI.you, TOPS.vest);
  kid(FI.you, { pos: [0, hop, 1.0], ry: 0.25, T: S.T, face: 'happy', pose: t > 1.2 ? 'cheer' : 'hips' }, M[30]);
  return C(S, { p: [0.9, 1.1, 3.6], p2: [0.8, 1.05, 3.3], l: [0, 0.8, 1.0], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const yg = S.c('young', 1.8), tg = S.c('tough', 3.2);
  tag(ctx, 120, 210, 'For now: coping', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  if (t > tg) { ctx.save(); const k = E.outBack(clamp((t - tg) / 0.35)); ctx.translate(1450, 420); ctx.scale(k, k); ctx.strokeStyle = GREEN; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-15, 60); ctx.lineTo(90, -70); ctx.stroke(); ctx.restore(); }
} });
for (let i = 0; i < 5; i++) sfx('thump', at('c_fine', null, 1.45 + i * 1.05), -28, { a: { f0: 80, f1: 45, d: 0.18 } }); sfx('ding', at('c_fine', 'tough', 0.1), -26);
