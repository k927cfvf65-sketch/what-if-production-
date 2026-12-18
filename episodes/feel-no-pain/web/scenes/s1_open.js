// COLD OPEN: Saturday football in the park, the header, the ankle that bends the wrong way, the smile.
// Then the rule and the catch (the alarm that was never connected), the promise (worn-out joints by the teens), and the rewind to day five.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk } from '../common.js';
import { FI, LV, SOFA_SEAT } from './world.js';
import { AGE, pose, ankle, LVX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, alarmLamp, ankleXray, INK, RED } from './pfx.js';
import { sparkles, headTop } from './zfx.js';

// ---------------------------------------------------------------- a shot that cuts between two sets part-way
export function multi(first) {
  const M = { scene: first.scene, grade: first.grade, reset() {}, use(st) { if (st.reset) st.reset(); M.scene = st.scene; M.grade = st.grade; M.onCam = st.onCam; return st; } };
  return M;
}
// ---------------------------------------------------------------- the park: the field with the school taken away
export const P0 = [1.5, 0, -2];                                  // where YOU lands
const TEAM = [[-3, -6.5], [3.6, -7.2], [-1.2, -9.5], [4.6, -3.2], [-5.2, -1.4], [0.2, -5.2], [6.2, -6]];
const THEO0 = [-4.2, 0, -4.2];
export const park = (S) => { FI.school.visible = false; FI.shadowArea(16, [0, 0, -4]); };
// teammates: older (teen scale), drifting about, or gasping
export function team(S, mode = 'play', look = P0, n = 7, avoid = []) {
  FI.kids.slice(0, n).forEach((K, i) => {
    const [x, z] = TEAM[i], ph = S.T * 0.6 + i * 1.7, run = mode === 'play';
    const ga = -3.55 + i * 0.32, gr = 2.4 + (i % 3) * 0.5;
    let pos = run ? [x + Math.sin(ph) * 0.8, 0, z + Math.cos(ph * 0.8) * 0.5] : [P0[0] + Math.sin(ga) * gr, 0, P0[2] + Math.cos(ga) * gr];
    for (const [ax, az, ar] of avoid) { const dx = pos[0] - ax, dz = pos[2] - az, d = Math.hypot(dx, dz); if (d < ar) pos = [ax + dx / (d || 1) * ar, 0, az + dz / (d || 1) * ar]; }
    const ry = run ? Math.cos(ph) > 0 ? 1.4 : -1.4 : Math.atan2(look[0] - pos[0], look[2] - pos[2]);
    pose(K, AGE.teen * (0.95 + (i % 3) * 0.03), { pos, ry, T: S.T + i, walk: run ? S.T * 9 + i : undefined, pose: mode === 'gasp' ? (i % 2 ? 'cheeks' : 'facepalm') : 'relax',
      face: mode === 'gasp' ? 'shocked' : mode === 'watch' ? 'surprised' : 'happy', headPitch: 0.05 });
  });
}
// the ball: kicked by Theo at the 'foot' cue, a lofted cross to YOU's head, headed away towards the far goal, rolling to a stop
const KICK = () => START('o_park') + CUE_REL('o_park', 'foot', 2.0), HEAD = () => START('o_jump') + 1.3;
function CUE_REL(id, c, fb) { return CUE(id, c, START(id) + fb) - START(id); }
export function ballAt(T) {
  const k0 = KICK(), h = HEAD(), hp = [P0[0] - 0.05, 2.02, P0[2] + 0.1];
  if (T < k0) return [THEO0[0] + 0.25, 0.11, THEO0[2] + 0.15];
  if (T < h) { const u = (T - k0) / (h - k0); return [lerp(THEO0[0] + 0.25, hp[0], u), lerp(0.11, hp[1], u) + Math.sin(u * Math.PI) * 4.5, lerp(THEO0[2] + 0.15, hp[2], u)]; }
  const u = T - h, d = 9 * (1 - Math.exp(-u * 0.9));
  const y = Math.max(0.11, 2.02 + 3.2 * u - 4.9 * u * u) + (u > 1.1 ? Math.abs(Math.sin((u - 1.1) * 5)) * 0.4 * Math.exp(-(u - 1.1) * 3) : 0);
  return [hp[0] - d, y, hp[2] - d * 0.55];
}
const putBall = (S) => { const b = ballAt(S.T); FI.ball.visible = true; FI.ball.position.set(...b); FI.ball.rotation.set(S.T * 7, S.T * 3, 0); FI.ball.scale.setScalar(1.15); };
// YOU at fifteen, at P0, ankle rolled by k
export function teen(S, st, k = 0) { pose(FI.you, AGE.teen, { pos: P0, ry: 0.4, T: S.T, ...st }); if (k > 0) ankle(FI.you, k, 1); return FI.you; }
const theo = (S, st) => pose(FI.theo, AGE.teen * 1.02, { pos: THEO0, ry: angTo3(THEO0, P0), T: S.T, pose: 'relax', face: 'happy', ...st });
const angTo3 = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const shoeAt = (P = FI.you, side = 1) => { P.root.updateMatrixWorld(true); return toScreen(worldOf(P.legs[side].shoe)); };

// the rewind look: scan bands, a slight colour wash and the two triangles
export function rewind(ctx, k, T) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#2a3a5a'; ctx.fillRect(0, 0, W, H); ctx.restore();
  F.noise(ctx, T, k, 7);
  ctx.save(); const r = mulberry(Math.floor(T * 30));
  for (let i = 0; i < 5; i++) { const y = ((T * 900 + i * 260) % (H + 80)) - 40; ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, y, W, 6 + r() * 10); }
  ctx.globalAlpha = k; ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.moveTo(150 + j * 58, 140); ctx.lineTo(210 + j * 58, 105); ctx.lineTo(210 + j * 58, 175); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.font = '900 44px Montserrat'; ctx.textAlign = 'left'; ctx.lineWidth = 8; ctx.strokeText('REWIND', 340, 157); ctx.fillText('REWIND', 340, 157);
  ctx.restore();
}
// the big outlined words of the thumbnail (first frame matches it)
export function bigWords(ctx, lines, p, x = 90, y = 230) {
  if (p <= 0) return;
  ctx.save(); ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  lines.forEach(([txt, col, size], i) => {
    const e = E.outBack(clamp(p * 1.4 - i * 0.2)); if (e <= 0) return;
    ctx.save(); ctx.translate(x, y + i * size * 1.02); ctx.rotate(-0.04); ctx.scale(e, e);
    ctx.font = `900 ${size}px Rubik, Montserrat`; ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#120c08'; ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
  });
  ctx.restore();
}

// ======================================================================= o_park: flash-forward to the grin on the bent ankle, rewind, Saturday morning
shot('o_park', FI, (S, t) => {
  park(S);
  const ff = t < 1.42;
  if (ff) {                                                       // the moment from the thumbnail
    teen(S, { pose: 'shrug', face: 'laugh', headPitch: -0.04, headYaw: -0.2, look: { x: 0.25, y: 0 }, leanZ: -0.05 }, 1);
    team(S, 'gasp');
    FI.ball.visible = true; FI.ball.position.set(P0[0] - 1.6, 0.11, P0[2] - 1.2);
    return C(S, { p: [P0[0] + 1.25, 0.62, P0[2] + 2.7], p2: [P0[0] + 1.15, 0.64, P0[2] + 2.5], l: [P0[0] - 0.62, 0.86, P0[2]], f: 36, t1: 1.4, dof: [0.006, 0.01] });
  }
  teen(S, { pose: 'relax', face: 'happy', headYaw: -0.6, walk: S.T * 8, pos: [P0[0] + 2.2 - (t - 1.4) * 0.5, 0, P0[2] + 1.8 - (t - 1.4) * 0.6], ry: -2.3 });
  team(S, 'play');
  const kk = S.c('foot', 2.0);
  theo(S, { pose: t > kk - 0.3 && t < kk + 0.4 ? 'point' : 'relax', lean: t > kk - 0.2 && t < kk + 0.2 ? -0.12 : 0 });
  if (t > kk - 0.25 && t < kk + 0.1) FI.theo.legs[1].hip.rotation.x = -0.9 * Math.sin(clamp((t - kk + 0.25) / 0.35) * Math.PI);
  putBall(S);
  return C(S, { p: [9, 2.6, 7], p2: [7.6, 2.3, 5.8], l: [-0.5, 0.9, -4], l2: [-1, 1.4, -4], f: 40, f2: 38, t0: 1.42, dof: [0.002, 0.004] });
}, { vig: 0.42, over: (ctx, S, t) => {
  if (t < 1.42) {
    const s = shoeAt(); ring(ctx, s.x, s.y, 70, 44, (t - 0.25) / 0.4);
    bigWords(ctx, [['FEELS', '#ffffff', 150], ['NOTHING', '#FFD23F', 170]], 1, 70, 200);
  }
  rewind(ctx, t < 1.42 ? clamp((t - 1.12) / 0.3) : clamp(1 - (t - 1.42) / 0.25), S.T);
  if (t > 1.42) tag(ctx, 330, 860, 'Saturday morning', 'time', tagIn(t, 1.75), { rot: -0.04 });
} });
sfx('thump', at('o_park', null, 0.05), -22, { a: { f0: 120, f1: 55, d: 0.2 } });
sfx('whoosh', at('o_park', null, 1.12), -22, { a: { d: 0.4, lo: 2000, hi: 300, peak: 0.6 } });
sfx('click', at('o_park', null, 1.42), -26, { a: { f: 1800, d: 0.03 } });
sfx('thump', at('o_park', 'foot', 0), -24, { a: { f0: 160, f1: 80, d: 0.1, click_amt: 0.5 } });

// ======================================================================= o_jump: the run up, the header, the landing, the ankle
shot('o_jump', FI, (S, t) => {
  park(S);
  const ld = S.c('land', 1.9), bd = S.c('bend', 3.1), j0 = 0.75, j1 = ld - 0.05;
  const jy = t > j0 && t < j1 ? Math.sin((t - j0) / (j1 - j0) * Math.PI) * 0.48 : 0;
  const runIn = clamp(t / j0), pos = [P0[0] + 0.9 * (1 - runIn), jy, P0[2] + 1.1 * (1 - runIn)];
  const k = clamp((t - bd + 0.05) / 0.22);
  teen(S, { pos, walk: t < j0 ? S.T * 11 : undefined, pose: t > j0 - 0.1 && t < j1 ? 'cheer' : 'relax', pose2: 'relax', mix: t > j1 ? clamp((t - j1) / 0.5) : 0,
    face: t < j1 ? 'determined' : t < bd ? 'surprised' : 'neutral', headPitch: t > j0 && t < j1 ? -0.35 : 0.1, look: { x: 0, y: t < j1 ? -0.4 : 0.3 },
    sq: KF(t, [[j1, 1], [j1 + 0.06, 0.88], [j1 + 0.3, 1]]), leanZ: -0.12 * E.out3(k) }, E.outBack(k));
  team(S, 'watch'); theo(S, { face: 'happy', pose: 'cheer' });
  putBall(S);
  if (t < 2.45) return C(S, { p: [P0[0] + 3.4, 1.25, P0[2] + 2.6], p2: [P0[0] + 2.9, 1.2, P0[2] + 2.2], l: [P0[0], 1.3, P0[2]], f: 34, t1: 2.45, dof: [0.004, 0.008] });
  return C(S, { p: [P0[0] + 0.62, 0.2, P0[2] + 0.85], p2: [P0[0] + 0.5, 0.18, P0[2] + 0.66], l: [P0[0] + 0.12, 0.14, P0[2]], f: 30, t0: 2.45, dof: [0.008, 0.012], kick: [bd + 0.05, 10, 0.4] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const bd = S.c('bend', 3.1);
  if (t > bd - 0.1 && t > 2.45) { const s = shoeAt(); ring(ctx, s.x, s.y, 190, 120, (t - bd) / 0.4); tag(ctx, 1370, 260, 'Wrong way', 'problem', tagIn(t, bd + 0.3), { rot: 0.05 }); }
  F.flash(ctx, 0.4 * (1 - clamp((t - S.c('bend', 3.1)) / 0.2)) * (t > S.c('bend', 3.1) ? 1 : 0));
} });
sfx('whoosh', at('o_jump', null, 0.75), -26, { a: { d: 0.35, lo: 400, hi: 3000 } });
sfx('thump', at('o_jump', null, 1.3), -20, { a: { f0: 180, f1: 90, d: 0.12, click_amt: 0.6 } });
sfx('thump', at('o_jump', 'land', -0.05), -21, { a: { f0: 90, f1: 45, d: 0.22 } });
sfx('click', at('o_jump', 'bend', 0.02), -22, { a: { f: 900, d: 0.04, noise: 0.8 } });
sfx('thump', at('o_jump', 'bend', 0.02), -23, { a: { f0: 70, f1: 40, d: 0.3 } });

// ======================================================================= o_gasp: everyone gasps; you smile and keep playing
shot('o_gasp', FI, (S, t) => {
  park(S);
  const sm = S.c('smile', 1.6), pl = S.c('play', 3.0);
  const w = walk(t, pl, pl + 2.2, P0, [P0[0] - 2.2, 0, P0[2] - 1.0], 10);
  teen(S, { pos: w.pos, ry: t < pl ? 0.4 : w.ry, walk: w.walk, pose: t < sm ? 'relax' : 'shrug', pose2: 'relax', mix: t > pl ? clamp((t - pl) / 0.4) : 0,
    face: t < sm - 0.1 ? 'neutral' : 'laugh', headYaw: t < sm ? -0.3 : 0, look: { x: 0, y: 0 }, bob: t > pl ? Math.abs(Math.sin(t * 9)) * 0.02 : 0, leanZ: t < pl ? -0.08 : -0.04 }, t < pl + 0.6 ? 1 : 0.4);
  team(S, 'gasp', [P0[0] + (t > pl ? -1.5 : 0), 0, P0[2]]); theo(S, { face: 'shocked', pose: 'cheeks' });
  FI.ball.visible = true; FI.ball.position.set(P0[0] - 2.6, 0.11, P0[2] - 1.3);
  if (t < sm - 0.15) return C(S, { p: [P0[0] + 0.75, 1.62, P0[2] + 1.15], p2: [P0[0] + 0.6, 1.6, P0[2] + 0.95], l: [P0[0] - 1.1, 1.05, P0[2] - 2.6], f: 38, t1: sm, dof: [0.004, 0.008] });
  return C(S, { p: [P0[0] + 1.2, 0.66, P0[2] + 2.6], p2: [P0[0] + 0.6, 0.8, P0[2] + 2.9], l: [P0[0] - 0.2, 0.9, P0[2]], l2: [P0[0] - 1.2, 0.9, P0[2] - 0.6], f: 36, t0: sm - 0.15, dof: [0.006, 0.01] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const sm = S.c('smile', 1.6);
  if (t < sm) FI.kids.slice(0, 4).forEach((K, i) => { const h = headTop(K, 0.42); if (h.x > 0 && h.x < W) { ctx.save(); ctx.globalAlpha = clamp((t - 0.2 - i * 0.12) / 0.2); ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.font = '900 64px Montserrat'; ctx.textAlign = 'center'; ctx.strokeText('!', h.x, h.y); ctx.fillText('!', h.x, h.y); ctx.restore(); } });
} });
sfx('rustle', at('o_gasp', null, 0.25), -26, { a: { d: 0.6 } });
sfx('pop', at('o_gasp', 'smile', 0.05), -27, { a: { f0: 500, f1: 900, d: 0.06 } });

// ======================================================================= o_rule: born unable to feel pain. Sounds like a superpower.
shot('o_rule', FI, (S, t) => {
  park(S);
  const su = S.c('super', 3.0);
  const mv = Math.min(t, su), pos = [P0[0] - 3.6 + mv * 0.32, 0, P0[2] - 2.6 + mv * 0.3];
  teen(S, { pos, ry: 0.55, walk: t < su ? S.T * 9 : undefined, pose: t < su ? 'relax' : 'hips', face: t < su ? 'happy' : 'smug', headYaw: 0, look: { x: 0, y: -0.1 } }, 0.35);
  team(S, 'play', P0, 7, [[pos[0] + 0.9, pos[2] + 1.6, 2.6]]);
  FI.ball.visible = true; FI.ball.position.set(pos[0] + 0.2 + (t < su ? Math.sin(S.T * 9) * 0.04 : 0), 0.11, pos[2] + 0.32); FI.ball.rotation.set(S.T * 6, 0, 0);
  return C(S, { p: [pos[0] + 1.25, 0.32, pos[2] + 2.3], p2: [pos[0] + 1.0, 0.28, pos[2] + 1.75], l: [pos[0] + 0.15, 1.05, pos[2]], f: 38, dof: [0.004, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const su = S.c('super', 3.0);
  tag(ctx, 330, 860, 'Born unable to feel pain', 'fact', tagIn(t, 0.4), { rot: -0.04 });
  if (t > su - 0.1) { const h = headTop(FI.you, 0.2); sparkles(ctx, h.x, h.y + 220, 420, (t - su) / 1.2, 7, 12); burst(ctx, 1440, 250, 'SUPERPOWER?', (t - su) / 0.4, false); }
} });
sfx('twinkle', at('o_rule', 'super', 0), -25, { seed: 31 });

// a comic burst (star-shaped speech balloon); crossed: a red line goes through it
export function burst(ctx, x, y, text, p, crossed = 0) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.06); const e = E.outBack(clamp(p)); ctx.scale(e, e);
  ctx.font = '900 76px Montserrat'; const w = ctx.measureText(text).width + 120;
  ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath();
  for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = i % 2 ? 1 : 1.22; ctx.lineTo(Math.cos(a) * w * 0.55 * r, Math.sin(a) * 120 * r); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  if (crossed > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 18; ctx.lineCap = 'round'; F.pathK(ctx, [[-w * 0.48, 40], [w * 0.48, -36]], crossed); }
  ctx.restore();
}

// ======================================================================= o_catch: one of the most dangerous conditions a person can be born with
shot('o_catch', FI, (S, t) => {
  park(S);
  const su = CUE('o_rule', 'super', START('o_rule') + 3.0) - START('o_rule'), pos = [P0[0] - 3.6 + su * 0.32, 0, P0[2] - 2.6 + su * 0.3];
  teen(S, { pos, ry: 0.55, pose: 'hips', face: 'smug', look: { x: 0, y: -0.1 } }, 0.5);
  team(S, 'play', P0, 7, [[pos[0] + 0.9, pos[2] + 1.6, 2.6]]);
  FI.ball.visible = true; FI.ball.position.set(pos[0] - 0.45, 0.11, pos[2] + 0.1);
  return C(S, { p: [pos[0] + 1.6, 1.05, pos[2] + 2.6], p2: [pos[0] + 0.62, 0.22, pos[2] + 0.95], l: [pos[0] + 0.1, 1.0, pos[2]], l2: [pos[0] + 0.1, 0.12, pos[2]], f: 34, f2: 30, e: E.io3, dof: [0.006, 0.012] });
}, { gamt: 0.25, over: (ctx, S, t) => {
  grade(ctx, 'tension', clamp((t - 0.6) / 1.2));
  const dg = atW('o_catch', 'dangerous') - START('o_catch');
  burst(ctx, 1440, 300, 'SUPERPOWER?', clamp(1 - (t - dg - 0.6) / 0.4) * 1, (t - 0.4) / 0.5);
  stamp(ctx, 960, 470, 'DANGEROUS', (t - dg) / 0.45, RED, -0.12, 1.2);
} });
sfx('thump', at('o_catch', null, 0.45), -27, { a: { f0: 60, f1: 35, d: 0.6 } });
sfx('thump', atW('o_catch', 'dangerous', 0, 0.05), -22, { a: { f0: 110, f1: 50, d: 0.2 } });

// ======================================================================= o_alarm: pain is the body's alarm. Yours was never connected.
shot('o_alarm', FI, (S, t) => {
  park(S);
  teen(S, { pos: [P0[0] - 3.8, 0, P0[2] - 1.9], ry: 0.4, pose: 'relax', face: 'happy', headYaw: 0.3 }, 0.5); team(S, 'play');
  return C(S, { p: [P0[0] - 1.0, 1.2, P0[2] + 3.4], p2: [P0[0] - 1.4, 1.2, P0[2] + 3.0], l: [P0[0] - 3.8, 0.9, P0[2] - 1.9], f: 36, dof: [0.03, 0.03] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const yo = S.c('yours', 2.8);
  ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const on = (Math.sin(S.T * 9) * 0.5 + 0.5) * 0.5 + 0.5;
  alarmLamp(ctx, 560, 520, 1.25, (t - 0.25) / 0.6, { on: t > 0.7 ? on : 0, plug: 1, T: S.T, label: 'PAIN' });
  if (t > 0.5) { ctx.save(); ctx.globalAlpha = clamp((t - 0.6) / 0.3); ctx.fillStyle = '#fffdf7'; ctx.font = '700 64px Caveat'; ctx.textAlign = 'center'; ctx.fillText('most people', 600, 850); ctx.restore(); }
  alarmLamp(ctx, 1320, 520, 1.25, (t - yo + 0.1) / 0.6, { on: 0, plug: clamp(1 - (t - yo - 0.3) / 0.5), T: S.T, label: 'PAIN' });
  if (t > yo) { ctx.save(); ctx.globalAlpha = clamp((t - yo - 0.2) / 0.3); ctx.fillStyle = '#FFD23F'; ctx.font = '700 64px Caveat'; ctx.textAlign = 'center'; ctx.fillText('you', 1360, 850); ctx.restore(); }
} });
sfx('beep', at('o_alarm', null, 0.75), -30, { a: { f: 880, d: 0.12 } }); sfx('beep', at('o_alarm', null, 1.1), -31, { a: { f: 880, d: 0.12 } });
sfx('click', at('o_alarm', 'yours', 0.35), -24, { a: { f: 1400, d: 0.03 } });

// ======================================================================= o_teens: by your teens, joints wearing out like a pensioner's, without feeling a thing
shot('o_teens', FI, (S, t) => {
  park(S);
  const w = walk(t, 0, 7.4, [P0[0] - 5.5, 0, P0[2] + 0.5], [P0[0] - 3.0, 0, P0[2] + 3.2], 9);
  teen(S, { pos: w.pos, ry: w.ry, walk: w.walk, pose: 'relax', face: 'happy', headYaw: -0.2, bob: Math.abs(Math.sin(t * 4.5)) * 0.03, leanZ: Math.sin(t * 4.5) * 0.04 }, 0.3);
  team(S, 'play');
  return C(S, { p: [w.pos[0] + 1.8, 1.05, w.pos[2] + 2.6], l: [w.pos[0] + 0.9, 0.85, w.pos[2]], f: 36, dof: [0.006, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const jt = S.c('joints', 1.6), nt = S.c('nothing', 5.3);
  ankleXray(ctx, 1460, 470, 0.95, (t - jt + 0.2) / 0.6, { wear: clamp((t - jt - 0.3) / 3.2), label: 'ANKLE, AGE 15' });
  if (t > jt + 1.5) F.sticky(ctx, 1110, 260, 'like age 80', (t - jt - 1.5) / 0.4, { rot: -0.08 });
  tag(ctx, 330, 860, 'Felt: nothing', 'problem', tagIn(t, nt), { rot: -0.04 });
} });
sfx('scribble', at('o_teens', 'joints', 0.2), -28, { seed: 4 });
sfx('click', at('o_teens', 'joints', 1.4), -30, { a: { f: 700, d: 0.03, noise: 0.9 } }); sfx('click', at('o_teens', 'joints', 2.6), -30, { a: { f: 650, d: 0.03, noise: 0.9 } });

// ======================================================================= o_start: back to the very start. Day five. The heel prick.
const OS = multi(FI);
export const MUM_SEAT = SOFA_SEAT(0.2), MID_POS = [0.42, 0, -0.72];
export function day5(S, o = {}) {                       // Mum on the sofa with the newborn, the midwife on a stool, Dad by the window
  pose(LV.mum, LV.mum.baseScale, { pos: MUM_SEAT, ry: -Math.PI / 2, seated: true, T: S.T, pose: 'hug', face: o.mumFace || 'tender', headPitch: 0.35, look: { x: 0, y: 0.4 } });
  LV.mum.root.updateMatrixWorld(true);
  const lap = worldOf(LV.mum.hips, [0, 0.08, 0.22]);
  pose(LVX.baby, AGE.baby, { pos: [lap.x - 0.02, lap.y - 0.05, lap.z - 0.12], ry: -Math.PI / 2 + 0.25, inBed: true, recline: 1.25, T: S.T, face: o.babyFace || 'neutral', pose: 'relax',
    look: o.babyLook || { x: 0, y: 0.1 }, headPitch: 0.25, headYaw: o.babyYaw ?? -0.3 });
  for (const L of LVX.baby.legs) L.shoe.visible = true;
  if (o.mid !== false) pose(LVX.midwife, LVX.midwife.baseScale, { pos: o.midPos || MID_POS, ry: o.midRy ?? 0.75, seated: true, T: S.T, pose: o.midPose || 'table', face: o.midFace || 'happy',
    headPitch: 0.25, look: { x: 0.2, y: 0.3 }, ...(o.mid || {}) });
  if (o.dad !== false) pose(LVX.dad, LVX.dad.baseScale, { pos: [1.75, 0, -1.25], ry: -0.95, T: S.T, pose: 'cross', face: 'happy', headYaw: -0.3, headPitch: 0.15 });
  LVX.bag.visible = true; LVX.bag.position.set(0.05, 0, -1.05);
}
shot('o_start', OS, (S, t) => {
  const cut = Math.min(2.6, S.c('day5', 3.1) - 0.45);
  if (t < cut) {
    OS.use(FI); park(S);
    const back = clamp((t - 0.3) / (cut - 0.3));
    const w = walk(1 - back, 0, 1, [P0[0] - 5.5, 0, P0[2] + 0.5], [P0[0] - 3.0, 0, P0[2] + 3.2], 9);
    teen(S, { pos: w.pos, ry: w.ry + Math.PI, walk: -S.T * 14, pose: 'relax', face: 'happy' }, 0.3); team(S, 'play');
    return C(S, { p: [P0[0] - 1.2, 1.3, P0[2] + 6.0], p2: [P0[0] - 0.4, 1.8, P0[2] + 8.0], l: [P0[0] - 3, 0.9, P0[2]], f: 38, t1: cut, dof: [0.004, 0.008] });
  }
  OS.use(LV);
  day5(S, { midPose: 'table' });
  return C(S, { p: [-1.7, 1.5, 1.6], p2: [-1.3, 1.38, 1.3], l: [0.75, 0.65, -0.2], f: 36, f2: 33, t0: cut, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const cut = Math.min(2.6, S.c('day5', 3.1) - 0.45);
  rewind(ctx, t < cut ? clamp((t - 0.2) / 0.3) : clamp(1 - (t - cut) / 0.25), S.T * 3);
  if (t > cut) tag(ctx, 330, 860, 'The heel prick', 'time', tagIn(t, S.c('heel', 4.2) - 0.1), { rot: -0.04 });
} });
sfx('whoosh', at('o_start', null, 0.3), -23, { a: { d: 1.6, lo: 3000, hi: 400, peak: 0.5 } });
sfx('click', at('o_start', null, Math.min(2.6, CUE('o_start', 'day5', START('o_start') + 3.1) - START('o_start') - 0.45)), -26, { a: { f: 1800, d: 0.03 } });
