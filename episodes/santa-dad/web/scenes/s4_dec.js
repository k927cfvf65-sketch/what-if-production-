// 1 DECEMBER: letters in sacks, the hallway disappears, the garage full of toys, Mum wrapping, 'Santa isn't real', you start to wonder.
// CHRISTMAS EVE: the maths (two billion children, Christmas Island, fifty hours, 4,600 a second, mince pies), the radar, the suit, take-off.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { LV, GD, CL, BR, TW, KI, DESK_SEAT } from './world.js';
import { LVX, KIX, FP, pose, D, KID, SEAT, headTop, headAt, handAt, scr } from './sx.js';
import { carMesh } from '../sets.js';
import * as F from './fx2d.js';
import { stageCard } from './pfx.js';
import { sparkles } from './zfx.js';
import { darkBg, label, board, counter, iconField, worldMap, radar, phone, DOO, INK, RED, GREEN, GOLD, CREAM } from './sd2d.js';
import { multi, gardenTeam } from './s1_open.js';

// ======================================================================= DECEMBER THE FIRST. The post.
const sackDrop = (t, t0, i) => { const k = clamp((t - t0) / 0.35); return 2.6 * (1 - k * k); };
const SACKS = [[-1.2, 1.2], [-0.5, 1.5], [0.3, 1.1], [1.0, 1.6], [1.6, 1.0]];
function sacks(t, t0, n = 5, dt = 0.25) { LVX.sacks.forEach((s, i) => { if (i >= n || t < t0 + i * dt) return; s.visible = true; s.scale.setScalar(0.62); s.position.set(SACKS[i][0], sackDrop(t, t0 + i * dt), SACKS[i][1]); s.rotation.set(0, i * 1.3, (i % 2 ? 0.1 : -0.1)); }); }
shot('d_label', LV, (S, t) => {
  LV.mood('day'); sacks(t, 0.4, 3, 0.35);
  return C(S, { p: [-1.2, 1.7, 3.4], p2: [-1.0, 1.6, 3.0], l: [0.4, 0.6, 0.8], f: 42, dof: [0.002, 0.004] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, '1 DECEMBER', 'the post', { out: (t - S.dur + 0.35) / 0.35, col: GREEN });
} });
sfx('paper', at('d_label', null, 0.15), -24, { seed: 501 }); for (let i = 0; i < 3; i++) sfx('thump', at('d_label', null, 0.75 + i * 0.35), -25, { a: { f0: 90, f1: 45, d: 0.22 } });

shot('d_sacks', LV, (S, t) => {
  const hl = S.c('hall', 3.52), cl = S.c('climb', 5.47);
  LV.mood('day'); sacks(t, 0.0, 5, 0.3);
  if (t > hl - 0.3) { LVX.letters.visible = true; LVX.letters.scale.set(1, E.out3(clamp((t - hl + 0.3) / 1.4)), 1); }
  if (t > cl - 0.3) { const u = clamp((t - cl + 0.3) / (S.dur - cl + 0.2)); const x = lerp(2.2, -1.8, u), y = 0.62 * Math.sin(Math.PI * u);
    pose(LV.you, KID, { pos: [x, y, 0.2], ry: -Math.PI / 2, walk: S.T * 7, T: S.T, pose: 'cheer', pose2: 'relax', mix: 0.5, face: 'determined', lean: y > 0.1 ? 0.15 : 0 }); }
  if (t < hl - 0.2) return C(S, { p: [-0.6, 1.5, 3.2], p2: [-0.4, 1.4, 2.8], l: [0.4, 0.4, 0.8], f: 40, dof: [0.003, 0.006] });
  return C(S, { p: [-0.2, 2.1, 3.9], p2: [0.0, 1.9, 3.5], l: [0.2, 0.5, -0.2], f: 44, t0: hl, dof: [0.002, 0.004] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const hl = S.c('hall', 3.52), cl = S.c('climb', 5.47);
  tag(ctx, 380, 250, 'Sacks', 'fact', tagIn(t, 0.5), { rot: -0.04 });
  if (t > hl) tag(ctx, 380, 360, 'No hallway', 'problem', tagIn(t, hl), { rot: 0.03 });
  if (t > cl) tag(ctx, 1460, 250, 'Off to school', 'time', tagIn(t, cl + 0.2), { rot: 0.03 });
} });
for (let i = 0; i < 5; i++) sfx('thump', at('d_sacks', null, 0.3 + i * 0.3), -25, { a: { f0: 90, f1: 45, d: 0.22 } });
sfx('rustle', at('d_sacks', 'hall', -0.2), -24, { seed: 511 }); sfx('paper', at('d_sacks', 'hall', 0.3), -27, { seed: 512 }); sfx('rustle', at('d_sacks', 'hall', 0.8), -29, { seed: 513 });
for (let i = 0; i < 6; i++) sfx('paper', at('d_sacks', 'climb', i * 0.5), -33, { seed: 514 + i });

// ======================================================================= d_toys: the garage is full of toys to the ceiling; the car hasn't been in since October
const CAR = carMesh('#4F86C6'); CAR.position.set(-8.4, 0, 6.6); CAR.rotation.y = Math.PI / 2; GD.scene.add(CAR); CAR.visible = false;
{ const base = GD.reset; GD.reset = () => { base(); CAR.visible = false; GD.dad.root.rotation.set(0, 0, 0); GD.team.rotation.set(0, 0, 0); }; }
shot('d_toys', GD, (S, t) => {
  const cr = S.c('car', 4.16);
  GD.mood('snow'); CAR.visible = true;
  if (t < cr - 0.1) return C(S, { p: [-8.5, 1.4, 4.4], p2: [-8.5, 1.5, 3.6], l: [-8.5, 1.5, -1.0], f: 46, dof: [0.002, 0.004] });
  return C(S, { p: [-5.2, 1.6, 10.2], p2: [-5.6, 1.6, 9.8], l: [-8.4, 1.0, 3.0], f: 40, t0: cr, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const cr = S.c('car', 4.16);
  tag(ctx, 380, 250, 'The garage', 'fact', tagIn(t, 0.4), { rot: -0.04 }); tag(ctx, 380, 360, 'Up to the ceiling', 'fact', tagIn(t, 1.6), { rot: 0.03 });
  if (t > cr) tag(ctx, 1460, 250, 'Since October', 'time', tagIn(t, cr + 0.1), { rot: 0.03 });
} });
sfx('whoosh', at('d_toys', null, 0.0), -27, { a: { d: 0.3, lo: 500, hi: 3000 } }); sfx('twinkle', at('d_toys', null, 0.6), -32, { seed: 521 }); sfx('click', at('d_toys', 'car', 0.0), -30, { a: { f: 1200, d: 0.03 } });

// ======================================================================= d_mum: Mum wraps presents in front of the telly every night; sticky tape in her hair in February
shot('d_mum', LV, (S, t) => {
  const tp = S.c('tape', 3.4);
  LV.mood('night'); LV.tvLight.intensity = 2.0 + Math.sin(S.T * 5) * 0.4;
  LVX.wrap.visible = true; LVX.wrap.position.set(-1.0, 0, 0.75); LVX.wrap.rotation.y = -Math.PI / 2;
  const sp = SEAT(0.3);
  D(LV.mum, { pos: sp, ry: -Math.PI / 2, seated: true, T: S.T, pose: t > tp ? 'facepalm' : 'table', face: t > tp ? 'surprised' : 'tender', headPitch: t > tp ? -0.1 : 0.35, look: { x: 0, y: t > tp ? -0.3 : 0.5 } });
  LV.mum.root.updateMatrixWorld(true);
  if (t > tp - 0.1) { LVX.tape.visible = true; const h = worldOf(LV.mum.headG, [0.05, 0.24, 0.1]); LVX.tape.position.copy(h); LVX.tape.rotation.set(0.5, 0.3, 0.4); }
  if (t < tp - 0.1) return C(S, { p: [-2.0, 1.3, 1.5], p2: [-1.85, 1.25, 1.3], l: [-0.35, 0.75, 0.0], f: 40, dof: [0.003, 0.006] });
  const h = worldOf(LV.mum.headG); return C(S, { p: [h.x - 1.7, h.y + 0.25, h.z + 0.9], p2: [h.x - 1.5, h.y + 0.22, h.z + 0.8], l: [h.x, h.y + 0.05, h.z], f: 34, t0: tp, dof: [0.008, 0.012] });
}, { trans: DISS(0.3), grade: 'night', gamt: 0.2, over: (ctx, S, t) => {
  const tp = S.c('tape', 3.4);
  tag(ctx, 380, 250, 'Every night', 'time', tagIn(t, 0.5), { rot: -0.04 });
  if (t > tp) { F.calendar(ctx, 1500, 440, (t - tp) / 0.4, 'February', 2027, 14, 0, { w: 360, first: 0, days: 28 }); const h = headAt(LV.mum, [0.05, 0.24, 0.1]); ring(ctx, h.x, h.y, 90, 70, (t - tp - 0.3) / 0.4); }
} });
for (let i = 0; i < 4; i++) sfx('paper', at('d_mum', null, 0.4 + i * 0.7), -32, { seed: 531 + i });
sfx('rustle', at('d_mum', 'tape', -0.1), -28, { seed: 535 }); sfx('pop', at('d_mum', 'tape', 0.3), -30, { a: { f0: 900, f1: 1400, d: 0.04 } });

// ======================================================================= d_school: someone says Santa isn't real; nobody looks at you; you still have to shrug
shot('d_school', CL, (S, t) => {
  const lk = S.c('looks', 3.56), sh = S.c('shrug', 5.51);
  CL.chalk('dec', [['December', 120, 160], ['Christmas play: Friday', 70, 290]]);
  const kids = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'], seats = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]];
  kids.forEach((k, i) => { const P = CL[k], [r, c] = seats[i]; const sp = DESK_SEAT(r, c); const speaker = i === 3;
    pose(P, P.root.scale.x, { pos: sp, ry: speaker ? Math.PI + 0.9 : Math.PI, seated: true, T: S.T + i, pose: speaker ? 'shrug' : 'table', face: speaker ? 'talk' : 'neutral', talk: speaker && t < lk - 0.3, headYaw: 0 }); });
  pose(CL.you, KID, { pos: DESK_SEAT(1, 1), ry: Math.PI, seated: true, T: S.T, pose: t > sh ? 'shrug' : 'table', face: t > sh ? 'smug' : t > lk ? 'neutral' : 'surprised', headYaw: t > sh ? 0.3 : 0, sq: t > sh ? KF(t, [[sh, 1], [sh + 0.15, 1.04], [sh + 0.4, 1]]) : 1 });
  const y = DESK_SEAT(1, 1);
  if (t < lk - 0.15) return C(S, { p: [-3.0, 1.6, 1.6], p2: [-2.8, 1.55, 1.3], l: [-1.2, 1.0, 0.1], f: 40, dof: [0.003, 0.006] });
  return C(S, { p: [y[0] + 1.15, 1.6, y[2] - 1.25], p2: [y[0] + 1.05, 1.55, y[2] - 1.1], l: [y[0], 0.95, y[2]], f: 38, t0: lk, dof: [0.006, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const lk = S.c('looks', 3.56), sh = S.c('shrug', 5.51);
  if (t > 0.5 && t < lk - 0.15) { const h = headTop(CL.k4, 0.2); F.speech(ctx, h, "Santa isn't real", (t - 0.5) / 0.4, { dx: 160, dy: -100 }); }
  if (t > lk) tag(ctx, 380, 250, 'Nobody looks', 'fact', tagIn(t, lk + 0.1), { rot: -0.04 });
  if (t > sh) tag(ctx, 1460, 250, 'Shrug', 'problem', tagIn(t, sh), { rot: 0.03 });
} });
sfx('pop', at('d_school', null, 0.5), -30, { a: { f0: 500, f1: 900, d: 0.06 } }); sfx('whoosh', at('d_school', 'shrug', 0.0), -31, { a: { d: 0.25, lo: 1200, hi: 3000 } });

// ======================================================================= d_wonder: for the first time, you start to wonder how he's going to do it
shot('d_wonder', BR, (S, t) => {
  BR.mood('night');
  pose(BR.you, KID, { pos: [1.0, 0, -0.95], ry: Math.PI - 0.25, T: S.T, pose: 'think', face: 'neutral', headPitch: -0.25, look: { x: 0.2, y: -0.5 } });
  return C(S, { p: [0.25, 1.35, -2.1], p2: [0.3, 1.33, -2.05], l: [1.0, 1.1, -0.95], f: 36, dof: [0.006, 0.01] });
}, { trans: DISS(0.4), grade: 'night', gamt: 0.2, over: (ctx, S, t) => {
  const h = headTop(BR.you, 0.2);
  F.bubbleAt(ctx, h, (c, R) => { c.fillStyle = INK; c.font = `900 ${R * 0.5}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('how?', 0, 0); }, (t - 0.6) / 0.5, { r: 110, dx: 200, dy: -130 });
} });
sfx('twinkle', at('d_wonder', null, 0.6), -32, { seed: 541, a: { down: 1 } });

// ======================================================================= CHRISTMAS EVE. The maths.
const flyOver = (S, u) => { TW.team.position.set(lerp(-30, 30, u), 10 + Math.sin(S.T * 0.8) * 0.4, lerp(-4, 4, u)); TW.team.rotation.y = -0.15; TW.team.setT(S.T, 1, 1); D(TW.dad, { pos: [-0.35, 0.62, 0], ry: Math.PI / 2, T: S.T, seated: true, pose: 'table', face: 'determined' }); };
const townCam = (S, o = {}) => { const tp = TW.team.position; return C(S, { p: [tp.x - 12, 18, tp.z + 18], l: [tp.x + 2, 6, tp.z], f: 40, ...o }); };
shot('e_label', TW, (S, t) => { flyOver(S, 0.2 + t / 30); return townCam(S); }, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'CHRISTMAS EVE', 'the maths', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('e_label', null, 0.15), -24, { seed: 601 }); sfx('thump', at('e_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

shot('e_kids', TW, (S, t) => { flyOver(S, 0.3 + t / 30); return townCam(S); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const hf = S.c('half', 3.73);
  darkBg(ctx, 0.55 * clamp(t / 0.4));
  if (t < hf) { iconField(ctx, 960, 640, 1600, 520, 160, (t - 0.3) / 2.2, 'kid', { s: 0.9 }); counter(ctx, 960, 300, 2000000000, (t - 0.2) / 2.0, (t - 0.1) / 0.4, { pre: 'more than ', sub: 'children in the world', size: 120 }); }
  else { iconField(ctx, 960, 640, 1600, 520, 120, (t - hf) / 2.2, 'house', { s: 0.85 }); counter(ctx, 960, 300, 500000000, (t - hf) / 1.8, (t - hf) / 0.4, { sub: 'homes (say)', size: 140 }); }
} });
sfx('whoosh', at('e_kids', null, 0.1), -30, { a: { d: 1.0, lo: 300, hi: 1500, peak: 0.4 } }); for (let i = 0; i < 8; i++) sfx('click', at('e_kids', null, 0.3 + i * 0.25), -36, { a: { f: 2400, d: 0.015 } });
sfx('pop', at('e_kids', 'half', 0.0), -28, { a: { f0: 400, f1: 900, d: 0.08 } }); for (let i = 0; i < 8; i++) sfx('click', at('e_kids', 'half', 0.2 + i * 0.22), -36, { a: { f: 2000, d: 0.015 } });

// ======================================================================= e_island: help from the planet; Christmas doesn't arrive everywhere at once; Christmas Island first
shot('e_island', TW, (S, t) => { flyOver(S, 0.45 + t / 40); return townCam(S); }, { trans: WHIP(1), over: (ctx, S, t) => {
  const on = S.c('once', 2.65), fi = S.c('first', 5.61), ca = S.c('called', 10.62);
  darkBg(ctx, 0.6 * clamp(t / 0.4));
  worldMap(ctx, 960, 540, 1500, (t - 0.2) / 0.5, { mid: t > on ? 202.6 : undefined, night: t > on, island: t > fi ? clamp((t - fi) / 0.6) * (t > ca ? 1 : 0.45) : 0, T: S.T });
  if (t < on) tag(ctx, 380, 140, 'Help from the planet', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  if (t > on && t < fi) tag(ctx, 1460, 140, 'Not all at once', 'fact', tagIn(t, on), { rot: 0.03 });
  if (t > fi) tag(ctx, 1460, 140, 'First to midnight', 'time', tagIn(t, fi), { rot: 0.03 });
} });
sfx('pop', at('e_island', null, 0.2), -28, { a: { f0: 400, f1: 900, d: 0.08 } }); sfx('whoosh', at('e_island', 'once', 0.0), -30, { a: { d: 0.5, lo: 400, hi: 1600 } });
sfx('twinkle', at('e_island', 'first', 0.1), -30, { seed: 611 }); sfx('twinkle', at('e_island', 'called', 0.1), -28, { seed: 612 });

// ======================================================================= e_sweep: midnight sweeps west around the world; about fifty hours somewhere on Earth
shot('e_sweep', TW, (S, t) => { flyOver(S, 0.6 + t / 40); return townCam(S); }, { trans: DISS(0.2), over: (ctx, S, t) => {
  const ff = S.c('fifty', 4.02);
  darkBg(ctx, 0.6);
  const mid = 202.6 - 330 * E.io2(clamp((t - 0.2) / (S.dur - 0.6)));
  worldMap(ctx, 960, 560, 1360, 1, { mid, night: true, island: 0.45, lit: clamp((t - 0.5) / 1.5) * 0.8, T: S.T });
  if (t > ff - 0.2) { const hrs = Math.round(50 * E.io2(clamp((t - 0.2) / (S.dur - 0.6)))); counter(ctx, 760, 170, hrs, 1, (t - ff + 0.2) / 0.4, { post: ' hours of Christmas Day', size: 66, col: GOLD }); }
} });
sfx('whoosh', at('e_sweep', null, 0.2), -31, { a: { d: 8.0, lo: 200, hi: 700, peak: 0.5 } }); for (let i = 0; i < 9; i++) sfx('twinkle', at('e_sweep', null, 0.8 + i * 1.0), -38, { seed: 621 + i });

// ======================================================================= e_rate: thirty hours of night; half a billion homes; more than four thousand a second
function sumBoard(ctx, p, rows, k) {
  if (!board(ctx, 960, 520, 1300, 620, p, { rot: -0.015 })) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(960, 520); ctx.scale(e, e);
  rows.forEach(([txt, col, size], i) => { const a = clamp(k * rows.length - i); if (a <= 0) return; ctx.globalAlpha = a; label(ctx, 0, -170 + i * 170, txt, size, col, 'center', 'Montserrat', 900); });
  ctx.restore();
}
shot('e_rate', TW, (S, t) => { flyOver(S, 0.7 + t / 50); return townCam(S, { f: 30 }); }, { trans: WHIP(-1), over: (ctx, S, t) => {
  const hm = S.c('homes', 3.34), fo = S.c('four', 6.65);
  darkBg(ctx, 0.45 * clamp(t / 0.4));
  const k = t < hm ? 0.33 * clamp((t - 0.3) / 0.4) : t < fo ? 0.33 + 0.34 * clamp((t - hm) / 0.4) : 0.67 + 0.33 * clamp((t - fo) / 0.4);
  sumBoard(ctx, (t - 0.1) / 0.4, [['30 hours of night', INK, 84], ['500,000,000 homes', INK, 84], ['= 4,600 every second', RED, 100]], k);
  if (t > fo + 0.4) ring(ctx, 960, 680, 560, 100, (t - fo - 0.4) / 0.5);
} });
sfx('pop', at('e_rate', null, 0.3), -28, { a: { f0: 400, f1: 900, d: 0.08 } }); sfx('scribble', at('e_rate', 'homes', 0.0), -29, { seed: 631 }); sfx('thump', at('e_rate', 'four', 0.0), -24, { a: { f0: 110, f1: 55, d: 0.2, click_amt: 0.5 } });

// ======================================================================= e_pies: eight million families; a mince pie each; about two billion calories
shot('e_pies', LV, (S, t) => {
  LV.mood('night'); LVX.treat.visible = true;
  LVX.fire.updateMatrixWorld(true); const p = LVX.treat.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [p.x - 0.75, p.y + 0.45, p.z + 0.35], p2: [p.x - 0.6, p.y + 0.38, p.z + 0.28], l: [p.x, p.y + 0.05, p.z], f: 34, dof: [0.012, 0.016] });
}, { trans: DISS(0.3), grade: 'night', gamt: 0.18, over: (ctx, S, t) => {
  const fa = S.c('families', 2.63), ea = S.c('each', 7.8), ca = S.c('cal', 10.44);
  if (t < fa) tag(ctx, 1460, 250, 'Mince pies', 'fact', tagIn(t, 0.5), { rot: 0.03 });
  if (t > fa - 0.2) darkBg(ctx, 0.55 * clamp((t - fa + 0.2) / 0.4));
  if (t > fa && t < ea) { iconField(ctx, 820, 640, 1300, 480, 120, (t - fa) / 2.4, 'house', { s: 0.85 }); counter(ctx, 820, 300, 8000000, (t - fa) / 2.0, (t - fa) / 0.4, { sub: 'families with children', size: 130 }); }
  if (t > ea && t < ca) { iconField(ctx, 820, 640, 1300, 480, 120, (t - ea) / 1.6, 'pie', { s: 0.9 }); counter(ctx, 820, 300, 8000000, 1, (t - ea) / 0.4, { sub: 'mince pies', size: 130 }); }
  if (t > ca) { counter(ctx, 960, 520, 2000000000, (t - ca) / 1.6, (t - ca) / 0.4, { sub: 'calories', size: 150, col: RED }); }
} });
sfx('click', at('e_pies', null, 0.3), -32, { a: { f: 1800, d: 0.02 } }); for (let i = 0; i < 8; i++) sfx('pop', at('e_pies', 'families', 0.2 + i * 0.25), -36, { a: { f0: 500 + i * 60, f1: 1000, d: 0.04 } });
for (let i = 0; i < 6; i++) sfx('pop', at('e_pies', 'each', 0.1 + i * 0.22), -35, { a: { f0: 700, f1: 1300, d: 0.04 } }); sfx('thump', at('e_pies', 'cal', 0.0), -24, { a: { f0: 100, f1: 50, d: 0.25 } });

// ======================================================================= e_years: enough food for a grown man... for more than two thousand years
shot('e_years', LV, (S, t) => {
  LV.mood('night'); LVX.treat.visible = true;
  LVX.fire.updateMatrixWorld(true); const p = LVX.treat.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [p.x - 0.6, p.y + 0.4, p.z + 0.3], l: [p.x, p.y + 0.05, p.z], f: 34, dof: [0.02, 0.02] });
}, { trans: DISS(0.2), grade: 'night', gamt: 0.18, over: (ctx, S, t) => {
  const yr = S.c('2000', 2.43);
  darkBg(ctx, 0.55);
  const r = mulberry(3); for (let i = 0; i < 14; i++) { const ph = ((t * 0.9 + r()) % 1); ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.8; F.calendar(ctx, 200 + r() * 1520, 950 - ph * 900, 1, ['January', 'March', 'June', 'October'][i % 4], 2026 + Math.floor(r() * 2000), 1, 0, { w: 140, rot: (r() - 0.5) * 0.6 }); ctx.restore(); }
  counter(ctx, 960, 560, 2000, (t - yr + 0.4) / 1.4, (t - 0.2) / 0.4, { pre: 'more than ', sub: 'years of food', size: 150 });
} });
for (let i = 0; i < 10; i++) sfx('paper', at('e_years', null, 0.2 + i * 0.4), -36, { seed: 641 + i }); sfx('thump', at('e_years', '2000', 0.9), -25, { a: { f0: 100, f1: 50, d: 0.2 } });

// ======================================================================= e_radar: America's military tracks Santa on radar; 1955, a wrong number, a military hotline
shot('e_radar', TW, (S, t) => { flyOver(S, 0.2 + t / 40); return townCam(S, { f: 46 }); }, { trans: WHIP(1), grade: 'night', gamt: 0.2, over: (ctx, S, t) => {
  const am = S.c('america', 2.54), y5 = S.c('1955', 7.87), ho = S.c('hotline', 13.11);
  if (t < am) tag(ctx, 1460, 250, 'Watching', 'problem', tagIn(t, 0.4), { rot: 0.03 });
  if (t > am - 0.2) darkBg(ctx, 0.6 * clamp((t - am + 0.2) / 0.4));
  if (t > am - 0.2 && t < y5) radar(ctx, 960, 540, 330, (t - am + 0.2) / 0.5, S.T, { label: 'SANTA', ba: -0.7 + t * 0.03 });
  if (t > y5 - 0.2) { tag(ctx, 380, 200, 'December 1955', 'time', tagIn(t, y5), { rot: -0.04 });
    phone(ctx, t < ho ? 960 : 640, 560, 1.6, (t - y5 + 0.2) / 0.4, { ring: t < ho ? 1 : 0, T: S.T });
    if (t > y5 + 1.6 && t < ho) { ctx.save(); ctx.globalAlpha = clamp((t - y5 - 1.6) / 0.4); label(ctx, 960, 880, 'the wrong number...', 70, CREAM); ctx.restore(); }
    if (t > ho) { phone(ctx, 1300, 560, 1.6, (t - ho) / 0.4, { ring: 1, T: S.T, col: '#c8202a' }); tag(ctx, 1300, 860, 'Military hotline', 'problem', tagIn(t, ho + 0.1), { rot: 0.03 }); } }
} });
sfx('whoosh', at('e_radar', 'america', -0.2), -29, { a: { d: 0.5, lo: 300, hi: 1500 } }); for (let i = 0; i < 4; i++) sfx('beep', at('e_radar', 'america', 0.6 + i * 1.3), -32, { a: { f: 1200, d: 0.12 } });
for (let i = 0; i < 4; i++) sfx('beep', at('e_radar', '1955', 0.2 + i * 1.1), -30, { a: { f: 700, d: 0.4 } }); sfx('beep', at('e_radar', 'hotline', 0.15), -27, { a: { f: 900, d: 0.3 } }); sfx('beep', at('e_radar', 'hotline', 0.55), -27, { a: { f: 900, d: 0.3 } });

// ======================================================================= e_colonel: the colonel played along; now volunteers answer hundreds of thousands of calls
shot('e_colonel', TW, (S, t) => { flyOver(S, 0.35 + t / 40); return townCam(S, { f: 46 }); }, { trans: DISS(0.3), grade: 'night', gamt: 0.2, over: (ctx, S, t) => {
  const nw = S.c('now', 2.71);
  darkBg(ctx, 0.6);
  if (t < nw) { phone(ctx, 760, 600, 1.6, 1, { ring: 0, T: S.T, col: '#c8202a' }); F.speech(ctx, { x: 980, y: 420 }, 'Santa is on his way', (t - 0.3) / 0.4, { dx: 160, dy: -60 }); radar(ctx, 1460, 640, 180, (t - 0.8) / 0.4, S.T, { ba: -0.6 }); tag(ctx, 380, 200, 'Played along', 'fact', tagIn(t, 0.6), { rot: -0.04 }); }
  else { iconField(ctx, 860, 600, 1300, 600, 96, (t - nw) / 2.2, 'phone', { s: 0.8 }); tag(ctx, 380, 200, 'Every year', 'time', tagIn(t, nw + 0.2), { rot: -0.04 }); }
} });
sfx('click', at('e_colonel', null, 0.3), -29, { a: { f: 900, d: 0.04, noise: 0.5 } }); for (let i = 0; i < 10; i++) sfx('beep', at('e_colonel', 'now', 0.2 + i * 0.32), -38 + (i % 3), { a: { f: 800 + (i % 4) * 120, d: 0.12 } });

// ======================================================================= e_ready: at six o'clock, the suit; Nana June's flask of tea and sandwiches; for a trip of half a billion houses
shot('e_ready', KI, (S, t) => {
  const na = S.c('nana', 3.42), jo = S.c('journey', 7.45);
  KI.mood('night'); KI.dad.setOutfit('suit');
  D(KI.dad, { pos: [0.45, 0, 0.9], ry: t < na ? -0.3 : -1.0, T: S.T, pose: t < na ? 'hips' : 'hold', face: t < na ? 'determined' : 'tender', headYaw: t > na ? -0.2 : 0 });
  if (t > na - 0.3) { D(KI.nana, { pos: [-0.55, 0, 0.75], ry: 1.2, T: S.T, pose: 'present', face: 'smug' });
    KI.nana.root.updateMatrixWorld(true); const hp = worldOf(KI.nana.arms[1].tip); KIX.flask.visible = true; KIX.flask.position.set(hp.x + 0.05, hp.y - 0.15, hp.z); KIX.sarnies.visible = true; KIX.sarnies.position.set(0.0, 0.78, 0.35); }
  return C(S, { p: [0.0, 1.55, 3.4], p2: [-0.05, 1.5, 3.0], l: [0.0, 1.15, 0.6], f: 40, dof: [0.003, 0.006] });
}, { trans: WHIP(-1), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  const na = S.c('nana', 3.42), jo = S.c('journey', 7.45);
  tag(ctx, 380, 250, '6:00 pm', 'time', tagIn(t, 0.3), { rot: -0.04 }); tag(ctx, 380, 360, 'The suit', 'fact', tagIn(t, 1.2), { rot: 0.03 });
  if (t > na) tag(ctx, 1460, 250, 'Tea and sandwiches', 'fact', tagIn(t, na + 0.3), { rot: 0.03 });
  if (t > jo) tag(ctx, 1460, 360, '500,000,000 houses', 'problem', tagIn(t, jo + 0.1), { rot: -0.03 });
  if (t < 1.4) { const h = headTop(KI.dad, 0.5); sparkles(ctx, h.x, h.y, 1.3, (t - 0.1) / 0.8, 651); }
} });
sfx('whoosh', at('e_ready', null, 0.1), -28, { a: { d: 0.4, lo: 3000, hi: 600 } }); sfx('twinkle', at('e_ready', null, 0.2), -29, { seed: 652 });
sfx('rustle', at('e_ready', 'nana', 0.1), -30, { seed: 653 }); sfx('click', at('e_ready', 'nana', 0.8), -32, { a: { f: 1100, d: 0.04 } });

// ======================================================================= e_off: at seven, the reindeer take off from your back garden; next door's cat watches
const SEAT_LOCAL = V([-0.35, 0.55, 0]);
export function teamFly(S, set, base, k, o = {}) {        // the team along its heading, k 0..1 into the take-off
  const T = set.team, ry = o.ry ?? 0.25, fwd = [Math.cos(ry), 0, -Math.sin(ry)];
  const d = 22 * k * k, hgt = 10 * Math.max(0, k - 0.12) ** 1.6;
  T.visible = true; T.rotation.set(0, ry, -0.25 * clamp(k * 4) * (1 - k)); T.position.set(base[0] + fwd[0] * d, base[1] + hgt, base[2] + fwd[2] * d); T.setT(S.T, clamp(k * 6), 1);
  T.updateMatrixWorld(true); const s = T.sleigh.localToWorld(SEAT_LOCAL.clone());
  D(set.dad, { pos: [s.x, s.y, s.z], ry: ry + Math.PI / 2, seated: true, T: S.T, pose: k > 0.05 ? 'cheer' : 'table', face: 'laugh' });
  set.dad.root.rotation.z = T.rotation.z;
  return T.position;
}
shot('e_off', GD, (S, t) => {
  const ct = S.c('cat', 3.85);
  GD.mood('night'); GD.dad.setOutfit('suit');
  const k = clamp((t - 0.8) / 4.5), p = teamFly(S, GD, [-3.6, 0, -4.3], k);
  GD.cat.visible = true; GD.cat.position.set(5.0, 1.72, -1.2); GD.cat.setT(S.T, lerp(-0.4, -1.6, clamp((t - ct) / 2)));
  pose(GD.you, KID, { pos: [0.3, 0, 0.3], ry: Math.PI + 0.3, T: S.T, pose: 'wave', face: 'happy', headPitch: -0.3 - k * 0.3, look: { x: 0, y: -0.5 } });
  if (t < ct - 0.1) return C(S, { p: [2.6, 1.3, 2.6], p2: [2.4, 1.6, 2.4], l: [p.x * 0.5, 1.5 + p.y * 0.6, p.z * 0.7], f: 44, dof: [0.002, 0.004] });
  return C(S, { p: [3.6, 1.95, 0.3], p2: [3.7, 1.95, 0.1], l: [5.0, 1.9, -1.2], f: 36, t0: ct, dof: [0.008, 0.012] });
}, { trans: DISS(0.3), grade: 'night', gamt: 0.22, over: (ctx, S, t) => {
  const ct = S.c('cat', 3.85);
  tag(ctx, 380, 250, '7:00 pm', 'time', tagIn(t, 0.3), { rot: -0.04 });
  if (t > 1.2 && t < ct) { const s = scr(GD.team.sleigh, [0, 1.2, 0]); sparkles(ctx, s.x, s.y, 1.2, ((t - 1.2) % 1.2) / 1.2, 660 + Math.floor((t - 1.2) / 1.2)); }
  if (t > ct) tag(ctx, 1460, 250, "Next door's cat", 'fact', tagIn(t, ct), { rot: 0.03 });
} });
for (let i = 0; i < 6; i++) sfx('footstep', at('e_off', null, 0.6 + i * 0.18), -32, { a: { surface: 'snow' }, seed: 661 + i });
sfx('whoosh', at('e_off', null, 1.4), -24, { a: { d: 1.6, lo: 200, hi: 2400, peak: 0.6 } }); for (let i = 0; i < 8; i++) sfx('twinkle', at('e_off', null, 1.6 + i * 0.3), -34, { seed: 670 + i });
sfx('chirp', at('e_off', 'cat', 0.3), -36, { seed: 680 });
