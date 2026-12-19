// JULY: sports day in a cap and sunglasses (it doesn't work), then the summer holidays at the North Pole: no land, thin ice, 4 km of ocean, the drifting workshop.
// OCTOBER: the list, the homework, parents' evening, Halloween.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { FI, NP, KI, CL, SN, SHOP_POS, DESK_SEAT } from './world.js';
import { KIX, SNX, CLX, FIX, pose, D, KID, headTop, headAt, handAt, scr, openDoor } from './sx.js';
import * as F from './fx2d.js';
import { stageCard } from './pfx.js';
import { sparkles } from './zfx.js';
import { darkBg, label, iceCut, arcticMap, theList, hotDay, DOO, INK, RED, GREEN, GOLD, CREAM } from './sd2d.js';
import { multi } from './s1_open.js';

// ---------------------------------------------------------------- sports day on the field
const DAD_F = [0.6, 0, -1.6];
function sports(S, o = {}) {
  FI.school.visible = true; FI.chart.visible = false; FI.shadowArea(14, [0, 0, -3]);
  const cap = o.cap ?? true; FI.dad.setOutfit('summer'); FI.dad.cap.visible = cap; FI.dad.shades.visible = cap;
  D(FI.dad, { pos: DAD_F, ry: o.dadRy ?? 0.1, T: S.T, pose: o.dadPose || 'relax', face: o.dadFace || 'happy', headPitch: 0.05 });
}
const kidsAround = (S, n, look, o = {}) => FI.kids.slice(0, n).forEach((K, i) => {
  const a = (o.ang || [-1.9, 1.5, -1.2, 2.1])[i], r = o.r ?? 1.25, p = [DAD_F[0] + Math.sin(a) * r, 0, DAD_F[2] + Math.cos(a) * r];
  pose(K, K.baseScale, { pos: p, ry: Math.atan2(look[0] - p[0], look[2] - p[2]), T: S.T + i, pose: (o.poses && o.poses[i]) || 'point', face: (o.faces && o.faces[i]) || 'surprised', headPitch: -0.2 });
});

shot('s_label', FI, (S, t) => {
  sports(S, { cap: true });
  FI.kids.slice(0, 5).forEach((K, i) => pose(K, K.baseScale, { pos: [-4 + i * 1.4, 0, -6 - (i % 2)], ry: Math.PI / 2, T: S.T + i, walk: S.T * 10 + i, pose: 'relax', face: 'happy' }));
  return C(S, { p: [3.2, 1.8, 4.5], p2: [2.8, 1.7, 4.0], l: [-0.5, 1.0, -4.0], f: 42, dof: [0.002, 0.004] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'JULY', 'sports day', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('s_label', null, 0.15), -24, { seed: 301 }); sfx('thump', at('s_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } }); sfx('chirp', at('s_label', null, 0.8), -33, { seed: 302 });

// ======================================================================= s_beard: recognised everywhere; it's the beard; a cap and sunglasses in thirty degrees
shot('s_beard', FI, (S, t) => {
  const bd = S.c('beard', 3.53), so = S.c('so', 4.78), th = S.c('thirty', 8.32);
  const cap = t > so - 0.1;
  sports(S, { cap, dadFace: cap ? 'smug' : 'happy', dadPose: cap ? 'hips' : 'wave' });
  if (!cap) kidsAround(S, 4, [DAD_F[0], 1.5, DAD_F[2]], { r: 1.6, faces: ['surprised', 'laugh', 'surprised', 'happy'] });
  else FI.kids.slice(0, 3).forEach((K, i) => pose(K, K.baseScale, { pos: [DAD_F[0] - 2 + i * 1.6, 0, DAD_F[2] - 3.5], ry: 0.2, T: S.T + i, pose: 'relax', face: 'happy' }));
  if (t < bd - 0.1) return C(S, { p: [DAD_F[0] + 1.2, 1.6, DAD_F[2] + 3.6], p2: [DAD_F[0] + 1.0, 1.6, DAD_F[2] + 3.2], l: [DAD_F[0], 1.3, DAD_F[2]], f: 40, dof: [0.003, 0.006] });
  FI.dad.root.updateMatrixWorld(true); const h = worldOf(FI.dad.headG, [0, -0.05, 0]);
  if (t < so - 0.1) return C(S, { p: [h.x + 0.3, h.y + 0.05, h.z + 1.3], l: [h.x, h.y - 0.08, h.z], f: 32, t0: bd, dof: [0.01, 0.014] });
  return C(S, { p: [DAD_F[0] + 0.6, 1.5, DAD_F[2] + 2.6], p2: [DAD_F[0] + 0.5, 1.5, DAD_F[2] + 2.2], l: [DAD_F[0], 1.35, DAD_F[2]], f: 38, t0: so, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const bd = S.c('beard', 3.53), so = S.c('so', 4.78), th = S.c('thirty', 8.32);
  if (t < bd) tag(ctx, 380, 250, 'Recognised', 'problem', tagIn(t, 0.8), { rot: -0.04 });
  if (t > bd && t < so) { const b = headAt(FI.dad, [0, -0.17, 0.25]); ring(ctx, b.x, b.y, 300, 180, (t - bd) / 0.4); tag(ctx, 1460, 250, 'The beard', 'fact', tagIn(t, bd + 0.1), { rot: 0.03 }); }
  if (t > so) { tag(ctx, 380, 250, 'Cap', 'fact', tagIn(t, so + 0.3), { rot: -0.04 }); tag(ctx, 380, 360, 'Sunglasses', 'fact', tagIn(t, so + 0.9), { rot: 0.03 }); }
  if (t > th) hotDay(ctx, 1520, 300, (t - th) / 0.4, S.T);
} });
sfx('chirp', at('s_beard', null, 0.3), -34, { seed: 311 }); sfx('pop', at('s_beard', 'beard', 0.05), -28, { a: { f0: 400, f1: 900, d: 0.08 } });
sfx('whoosh', at('s_beard', 'so', -0.1), -29, { a: { d: 0.3, lo: 800, hi: 3000 } }); sfx('click', at('s_beard', 'so', 0.5), -30, { a: { f: 1800, d: 0.03 } }); sfx('twinkle', at('s_beard', 'thirty', 0.1), -31, { seed: 312, a: { down: 1 } });

// ======================================================================= s_photo: it doesn't work. Three children ask for a photo before the egg and spoon race. One asks for a bike.
shot('s_photo', FI, (S, t) => {
  const th = S.c('three', 1.67), bk = S.c('bike', 6.08);
  sports(S, { cap: true, dadFace: t > th ? 'happy' : 'smug', dadPose: t > th ? 'hug' : 'hips' });
  const n = t < th ? 0 : Math.min(3, 1 + Math.floor((t - th) * 2.5));
  [[-0.85, 0.3], [0.85, 0.3], [-1.6, 0.05]].forEach(([dx, dz], i) => { if (i >= n) return; const K = FI.kids[i]; pose(K, K.baseScale, { pos: [DAD_F[0] + dx, 0, DAD_F[2] + dz], ry: 0.1 - dx * 0.12, T: S.T + i, pose: ['phone', 'cheer', 'point'][i], face: ['laugh', 'happy', 'surprised'][i] }); });
  FIX.eggs.forEach((e, i) => { if (i >= n) return; const K = FI.kids[i]; K.root.updateMatrixWorld(true); const hp = worldOf(K.arms[0].tip); e.visible = i > 0; e.position.copy(hp); e.rotation.y = K.root.rotation.y; });
  return C(S, { p: [DAD_F[0] + 0.4, 1.45, DAD_F[2] + 3.2], p2: [DAD_F[0] + 0.3, 1.4, DAD_F[2] + 2.7], l: [DAD_F[0], 1.15, DAD_F[2]], f: 40, dof: [0.003, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const th = S.c('three', 1.67), bk = S.c('bike', 6.08);
  tag(ctx, 380, 250, "Doesn't work", 'problem', tagIn(t, 0.3), { rot: -0.04 });
  if (t > th) { const n = Math.min(3, 1 + Math.floor((t - th) * 2.5)); tag(ctx, 380, 360, n + ' photos', 'fact', tagIn(t, th), { rot: 0.03 }); }
  if (t > 3.2) tag(ctx, 1460, 250, 'Egg and spoon race', 'time', tagIn(t, 3.2), { rot: 0.03 });
  if (t > bk) { const h = headTop(FI.kids[2], 0.25); F.bubbleAt(ctx, h, (c, R) => DOO.bike(c, R * 1.4), (t - bk) / 0.4, { r: 90, dx: -170, dy: -110 }); }
} });
for (let i = 0; i < 3; i++) { sfx('click', at('s_photo', 'three', 0.3 + i * 0.4), -26, { a: { f: 2600, d: 0.02 } }); sfx('whoosh', at('s_photo', 'three', 0.32 + i * 0.4), -36, { a: { d: 0.08, lo: 4000, hi: 6000 } }); }
sfx('pop', at('s_photo', 'bike', 0.0), -27, { a: { f0: 500, f1: 1100, d: 0.07 } });

// ======================================================================= s_pole: in the summer holidays, you go to work with him. The North Pole.
const ice = (S) => { NP.dad.setOutfit('suit'); };
{ const base = NP.reset; NP.reset = () => { base(); NP.flag.position.set(0, 0, 0); }; }
shot('s_pole', NP, (S, t) => {
  const nt = S.c('north', 3.47); ice(S);
  const w = walk(t, 0.2, S.dur, [-1.5, 0, 6], [-0.6, 0, 0.5], 9);
  D(NP.dad, { pos: w.pos, ry: Math.PI + 0.15, walk: w.walk, T: S.T, pose: 'relax', face: 'happy' });
  pose(NP.you, KID, { pos: [w.pos[0] + 0.9, 0, w.pos[2] + 0.3], ry: Math.PI + 0.15, walk: w.walk, T: S.T, pose: 'relax', face: 'happy', headYaw: t > nt ? 0.4 : 0 });
  NP.deer.forEach((d, i) => { d.visible = true; d.set({ pos: [3 + i * 1.2, 0, -3 - (i % 2) * 1.5], ry: 2.5 + i, T: S.T + i, eat: i % 2 ? 0.5 : 0 }); });
  return C(S, { p: [1.0, 1.7, 9.5], p2: [0.4, 1.8, 8.5], l: [-0.6, 1.5, -2.0], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), over: (ctx, S, t) => {
  const nt = S.c('north', 3.47);
  tag(ctx, 380, 250, 'Summer holidays', 'time', tagIn(t, 0.4), { rot: -0.04 });
  if (t > nt) tag(ctx, 1460, 250, 'The North Pole', 'fact', tagIn(t, nt), { rot: 0.03 });
} });
sfx('whoosh', at('s_pole', null, 0.0), -30, { a: { d: 1.6, lo: 300, hi: 1200, peak: 0.5 } });
for (let i = 0; i < 7; i++) sfx('footstep', at('s_pole', null, 0.4 + i * 0.6), -36, { a: { surface: 'snow' }, seed: 321 + i });

// ======================================================================= s_ice: no land at all; a crust of sea ice; an ocean about four kilometres deep
shot('s_ice', NP, (S, t) => {
  ice(S); D(NP.dad, { pos: [-0.6, 0, 0.5], ry: 0.2, T: S.T, pose: 'point', face: 'happy' }); pose(NP.you, KID, { pos: [0.4, 0, 0.8], ry: -0.4, T: S.T, pose: 'relax', face: 'surprised', headPitch: 0.4, look: { x: 0, y: 0.6 } });
  return C(S, { p: [0.6, 1.2, 4.0], p2: [0.5, 0.8, 3.6], l: [0, 0.5, 0], f: 40 });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const nl = S.c('noland', 2.02), cr = S.c('crust', 4.67), oc = S.c('ocean', 7.94);
  if (t < nl) tag(ctx, 380, 250, 'The strange part', 'problem', tagIn(t, 0.4), { rot: -0.04 });
  const k = t < cr ? 0 : t < oc ? 0.1 + 0.3 * clamp((t - cr) / 1.0) : 0.45 + 0.55 * clamp((t - oc) / 1.5);
  iceCut(ctx, (t - nl + 0.3) / 0.5, k, S.T);
  if (t > nl && t < cr + 0.5) stamp(ctx, 960, 560, 'NO LAND', (t - nl) / 0.35, RED, -0.08, 1.6);
} });
sfx('whoosh', at('s_ice', 'noland', -0.3), -27, { a: { d: 0.6, lo: 2000, hi: 300 } }); sfx('thump', at('s_ice', 'noland', 0.05), -24, { a: { f0: 100, f1: 50, d: 0.25 } });
sfx('crackle', at('s_ice', 'crust', 0.1), -36, { a: { dur: 1.4 } }); sfx('whoosh', at('s_ice', 'ocean', 0.1), -28, { a: { d: 1.6, lo: 1500, hi: 120, peak: 0.6 } });

// ======================================================================= s_drift: the ice is always drifting; the workshop is never where he left it; halfway to Greenland
shot('s_drift', NP, (S, t) => {
  const wk = S.c('workshop', 2.67), gr = S.c('greenland', 5.98);
  ice(S);
  const dx = 9 * E.io2(clamp((t - 0.5) / (gr - 0.5)));
  NP.workshop.position.set(SHOP_POS[0] + dx, 0, SHOP_POS[2] - dx * 0.4);
  NP.flag.position.set(-2.0, 0, -4.5);
  D(NP.dad, { pos: [-2.6, 0, -3.6], ry: t > wk ? 1.4 : 2.6, T: S.T, pose: t > wk ? 'think' : 'relax', face: t > wk ? 'surprised' : 'neutral', headYaw: t > wk ? 0.3 : 0 });
  pose(NP.you, KID, { pos: [-1.7, 0, -3.1], ry: 1.2, T: S.T, pose: t > wk ? 'point' : 'relax', face: 'surprised' });
  return C(S, { p: [-5.0, 2.2, 3.5], p2: [-4.4, 2.6, 4.2], l: [1.5, 1.2, -6.0], f: 42, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const wk = S.c('workshop', 2.67), gr = S.c('greenland', 5.98);
  tag(ctx, 380, 250, 'Always drifting', 'fact', tagIn(t, 0.5), { rot: -0.04 });
  if (t > wk) { const w = scr(NP.workshop, [0, 4.5, 0]); ctx.save(); ctx.globalAlpha = clamp((t - wk) / 0.3); label(ctx, w.x, w.y, '?', 140, RED, 'center', 'Caveat', 700); ctx.restore(); }
  if (t > gr - 0.2) { darkBg(ctx, 0.4 * clamp((t - gr + 0.2) / 0.3)); arcticMap(ctx, 1380, 540, 330, (t - gr + 0.2) / 0.5, clamp((t - gr) / 2.2)); }
} });
sfx('whoosh', at('s_drift', null, 0.5), -33, { a: { d: 3.0, lo: 200, hi: 600, peak: 0.5 } }); sfx('crackle', at('s_drift', 'workshop', 0.0), -36, { a: { dur: 1.2 } }); sfx('pop', at('s_drift', 'greenland', -0.1), -28, { a: { f0: 400, f1: 900, d: 0.08 } });

// ======================================================================= OCTOBER. The list.
const DSEAT = [0.15, 0.11, -0.66];
const dadDesk = (S, st = {}) => D(KI.dad, { pos: DSEAT, ry: 0, seated: true, T: S.T, pose: 'write', face: 'neutral', headPitch: 0.3, look: { x: 0, y: 0.5 }, ...st });
function noteOnTable(write = 0) { KIX.note.visible = true; KIX.note.position.set(0.18, 0.79, -0.22); KIX.note.rotation.set(0, 0.1, 0); KIX.pen.visible = true; KIX.pen.position.set(0.28 + Math.sin(write * 20) * 0.02 * (write > 0 ? 1 : 0), 0.8, -0.2); KIX.pen.rotation.set(0.0, 0, -1.2); }
shot('l_label', KI, (S, t) => {
  KI.mood('eve'); KI.dad.reading.visible = true; dadDesk(S); noteOnTable(t);
  return C(S, { p: [0.7, 1.55, 1.6], p2: [0.6, 1.5, 1.35], l: [0.15, 1.0, -0.4], f: 38, dof: [0.003, 0.006] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'OCTOBER', 'the list', { out: (t - S.dur + 0.35) / 0.35, col: '#d9822b' });
} });
sfx('paper', at('l_label', null, 0.15), -24, { seed: 401 }); sfx('thump', at('l_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

shot('l_list', KI, (S, t) => {
  KI.mood('eve'); KI.dad.reading.visible = true; dadDesk(S, { face: 'smug' }); noteOnTable(t);
  return C(S, { p: [0.5, 1.5, 1.5], l: [0.15, 1.0, -0.4], f: 38, dof: [0.02, 0.02] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const na = S.c('naughty', 1.82), nm = S.c('name', 3.62);
  darkBg(ctx, 0.45 * clamp(t / 0.4));
  theList(ctx, 960, 560, (t - 0.1) / 0.5, (t - 0.2) / 2.6, { ring: (t - nm - 0.2) / 0.4 });
} });
sfx('paper', at('l_list', null, 0.1), -25, { seed: 411 }); sfx('whoosh', at('l_list', null, 0.3), -30, { a: { d: 1.8, lo: 300, hi: 1200, peak: 0.3 } }); sfx('scribble', at('l_list', 'name', 0.2), -28, { seed: 412 });

// ======================================================================= l_homework: you forget your homework; he doesn't get cross; he just writes something down
shot('l_homework', KI, (S, t) => {
  const wr = S.c('writes', 4.25);
  KI.mood('eve'); KI.dad.reading.visible = t > wr - 0.3;
  dadDesk(S, { pose: t > wr ? 'write' : 'relax', face: t > wr ? 'neutral' : 'happy', headPitch: t > wr ? 0.35 : 0, headYaw: t > wr ? 0 : 0.5, look: { x: t > wr ? 0 : 0.4, y: t > wr ? 0.5 : 0 } }); noteOnTable(t > wr ? t : 0);
  pose(KI.you, KID, { pos: [1.0, 0, -0.1], ry: -2.15, T: S.T, pose: t > wr ? 'facepalm' : 'shrug', face: t > wr ? 'shocked' : 'sad', headPitch: 0.1 });
  if (t < wr - 0.15) return C(S, { p: [-0.1, 1.45, 2.3], p2: [-0.05, 1.4, 2.05], l: [0.55, 1.0, -0.4], f: 40, dof: [0.003, 0.006] });
  return C(S, { p: [0.55, 1.35, 0.35], p2: [0.5, 1.32, 0.25], l: [0.2, 0.82, -0.25], f: 34, t0: wr, dof: [0.01, 0.014] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wr = S.c('writes', 4.25);
  if (t < wr) { F.sticky(ctx, 1460, 330, 'homework?', (t - 0.4) / 0.4, { rot: 0.05 }); tag(ctx, 380, 250, 'Not cross', 'fact', tagIn(t, 2.2), { rot: -0.04 }); }
  else { tag(ctx, 1460, 250, 'Writes it down', 'problem', tagIn(t, wr + 0.1), { rot: 0.03 }); }
} });
sfx('paper', at('l_homework', null, 0.4), -30, { seed: 421 }); sfx('scribble', at('l_homework', 'writes', 0.05), -24, { seed: 422 }); sfx('click', at('l_homework', 'writes', 1.4), -28, { a: { f: 1400, d: 0.03 } });

// ======================================================================= l_parents: parents' evening; you talk too much in class; your dad clicks his pen
const TEA_T = [-1.6, 0.05, -1.72], DAD_C = [-1.6, 0.05, -0.78], YOU_C = [-2.35, 0.05, -0.78];
shot('l_parents', CL, (S, t) => {
  const tk = S.c('talk', 2.36), pn = S.c('pen', 5.37);
  CL.chalk('parents', [["Parents' evening", 120, 200]]);
  D(CL.teacher, { pos: TEA_T, ry: 0, seated: true, T: S.T, pose: tk < t && t < pn ? 'point' : 'table', face: 'neutral', talk: t > tk - 0.3 && t < pn - 0.3 });
  CL.dad.setOutfit('jumper'); D(CL.dad, { pos: DAD_C, ry: Math.PI, seated: true, T: S.T, pose: t > pn - 0.2 ? { l: [0.2, -0.6, -0.9], r: [0.3, -0.9, -1.2] } : 'table', face: t > pn ? 'smug' : 'neutral', headYaw: t > pn + 0.4 ? -0.6 : 0, look: { x: t > pn + 0.4 ? -0.5 : 0, y: 0 } });
  pose(CL.you, KID, { pos: YOU_C, ry: Math.PI, seated: true, T: S.T, pose: 'table', face: t > pn + 0.4 ? 'shocked' : t > tk ? 'sad' : 'neutral', headYaw: t > pn + 0.4 ? 0.5 : 0, sq: t > pn + 0.4 ? 0.95 : 1 });
  CL.dad.root.updateMatrixWorld(true); const hp = worldOf(CL.dad.arms[1].tip); CLX.pen.visible = true; CLX.pen.position.copy(hp); CLX.pen.rotation.set(0.4, 0, 0.3);
  if (t < pn - 0.15) return C(S, { p: [0.6, 1.45, -1.25], p2: [0.45, 1.4, -1.2], l: [-1.5, 1.0, -1.25], f: 40, dof: [0.003, 0.006] });
  return C(S, { p: [hp.x + 0.45, hp.y + 0.3, hp.z - 0.75], p2: [hp.x + 0.38, hp.y + 0.28, hp.z - 0.65], l: [hp.x - 0.05, hp.y + 0.15, hp.z], f: 34, t0: pn, dof: [0.008, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const tk = S.c('talk', 2.36), pn = S.c('pen', 5.37);
  tag(ctx, 380, 250, "Parents' evening", 'time', tagIn(t, 0.3), { rot: -0.04 });
  if (t > tk && t < pn - 0.15) { const h = headTop(CL.teacher, 0.2); F.speech(ctx, h, 'talks too much', (t - tk) / 0.4, { dx: 120, dy: -90 }); }
  if (t > pn) { const p = handAt(CL.dad); ring(ctx, p.x, p.y, 120, 120, (t - pn) / 0.3); tag(ctx, 1460, 250, 'Click', 'problem', tagIn(t, pn + 0.05), { rot: 0.03 }); }
} });
sfx('click', at('l_parents', 'pen', 0.0), -20, { a: { f: 2800, d: 0.02 } }); sfx('click', at('l_parents', 'pen', 0.09), -24, { a: { f: 2000, d: 0.02 } });

// ======================================================================= l_hallo: every child dresses up; your dad just opens the front door; nobody believes it's not a costume
shot('l_hallo', SN, (S, t) => {
  const dr = S.c('door', 4.53), cs = S.c('costume', 7.33);
  SN.mood('night'); SNX.pumpkins.forEach(p => (p.visible = true));
  const arrive = clamp(t / (dr - 0.4));
  SNX.kids.forEach((K, i) => { const x0 = 0.6 + i * 0.6, x = lerp(x0 - 4.5, x0 + 4.4, E.io2(arrive)), z = -0.55 + (i % 2) * 0.35; const moving = arrive < 1;
    pose(K, K.baseScale, { pos: [x, 0.14, z], ry: moving ? Math.PI / 2 : Math.PI + 0.25 - i * 0.1, walk: moving ? S.T * 9 + i : undefined, T: S.T + i, pose: t > cs ? 'cheer' : t > dr ? 'cheeks' : 'relax', face: t > cs ? 'laugh' : t > dr ? 'surprised' : 'happy', headPitch: -0.15, bob: t > cs ? Math.abs(Math.sin(S.T * 7 + i)) * 0.05 : 0 }); });
  const op = E.io2(clamp((t - dr) / 0.6)); openDoor(op);
  if (t > dr - 0.1) D(SN.dad, { pos: [6.6, 0.14, -2.65 + 0.3 * op], ry: 0, T: S.T, pose: t > cs ? 'wave' : 'hips', face: 'happy' });
  if (t < dr - 0.15) return C(S, { p: [4.5, 1.3, 3.0], p2: [5.5, 1.35, 2.8], l: [4.6, 1.0, -1.5], f: 40, dof: [0.003, 0.006] });
  return C(S, { p: [6.1, 2.6, 2.8], p2: [6.2, 2.55, 2.5], l: [6.5, 1.5, -2.4], f: 40, t0: dr, dof: [0.003, 0.006] });
}, { trans: WHIP(-1), grade: 'night', gamt: 0.22, over: (ctx, S, t) => {
  const dr = S.c('door', 4.53), cs = S.c('costume', 7.33);
  tag(ctx, 380, 250, 'Halloween', 'time', tagIn(t, 0.4), { rot: -0.04 });
  if (t > cs) { const h = headTop(SNX.kids[3], 0.2); F.speech(ctx, h, 'Great costume!', (t - cs) / 0.4, { dx: -150, dy: -100 }); }
} });
for (let i = 0; i < 6; i++) sfx('footstep', at('l_hallo', null, 0.5 + i * 0.5), -36, { a: { surface: 'stone' }, seed: 431 + i });
sfx('click', at('l_hallo', 'door', 0.0), -27, { a: { f: 900, d: 0.05, noise: 0.6 } }); sfx('whoosh', at('l_hallo', 'door', 0.1), -31, { a: { d: 0.6, lo: 300, hi: 900 } });
sfx('applause', at('l_hallo', 'costume', 0.2), -33, { a: { dur: 1.6 } });
