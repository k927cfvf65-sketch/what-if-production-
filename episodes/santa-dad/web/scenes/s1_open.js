// COLD OPEN: Christmas Eve, two minutes to midnight. You creep downstairs and stop: big black boots, wriggling in the fireplace.
// Then the rule (your dad is Santa, the real one), the catch (the strangest family, and you can never tell), the promise, and back to January.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { LV, GD, TW, KI } from './world.js';
import { LVX, FP, chimneyDad, pose, D, KID, SEAT, headTop, headAt, scr } from './sx.js';
import * as F from './fx2d.js';
import { stageCard } from './pfx.js';
import { sparkles } from './zfx.js';
import { bigWords, zzz, soot, darkBg, counter, iconField, label, INK, RED, GOLD, CREAM } from './sd2d.js';

// ---------------------------------------------------------------- a shot that cuts between sets part-way
export function multi(first) {
  const M = { scene: first.scene, grade: first.grade, reset() {}, use(st) { if (st.reset) st.reset(); M.scene = st.scene; M.grade = st.grade; M.onCam = st.onCam; return st; } };
  return M;
}
// the rewind look: scan bands, a slight colour wash and the two triangles
export function rewind(ctx, k, T, word = 'REWIND') {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#2a3a5a'; ctx.fillRect(0, 0, W, H); ctx.restore();
  F.noise(ctx, T, k, 7);
  ctx.save(); const r = mulberry(Math.floor(T * 30));
  for (let i = 0; i < 5; i++) { const y = ((T * 900 + i * 260) % (H + 80)) - 40; ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, y, W, 6 + r() * 10); }
  ctx.globalAlpha = k; ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.moveTo(150 + j * 58, 140); ctx.lineTo(210 + j * 58, 105); ctx.lineTo(210 + j * 58, 175); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.font = '900 44px Montserrat'; ctx.textAlign = 'left'; ctx.lineWidth = 8; ctx.strokeText(word, 340, 157); ctx.fillText(word, 340, 157);
  ctx.restore();
}
// the night living room: tree lights on, embers low
export const night = () => { LV.mood('night'); };
// the kid in pyjamas on step i of the stairs (facing down the stairs, towards the fireplace)
export function kidStairs(S, i, st = {}) { return pose(LV.kid, KID, { pos: LVX.stepPos(i), ry: 3.04, T: S.T, pose: 'relax', face: 'neutral', ...st }); }
// the thumbnail frame: boots in the fireplace, the kid on the stairs, the big words
const THUMB_CAM = { p: [-0.15, 1.3, -0.75], p2: [-0.05, 1.28, -0.65], l: [2.55, 0.85, -0.05], f: 44 };
const bootsAt = () => scr(LV.dad.legs[0].shoe);

// ======================================================================= o_stairs: the thumbnail moment, then the house at midnight, creeping down, and stop
shot('o_stairs', LV, (S, t) => {
  night();
  const cr = S.c('creep', 4.19), sp = S.c('stop', 7.88);
  if (t < 1.4) {
    chimneyDad(S.T, 0.8);
    kidStairs(S, 2, { pose: 'cheeks', face: 'shocked', headYaw: 0.55, headPitch: 0.05, look: { x: -0.4, y: 0.1 } });
    return C(S, { ...THUMB_CAM, t1: 1.4, dof: [0.004, 0.008] });
  }
  if (t < cr - 0.1) {                                   // the house at midnight (the fireplace empty, just the pie and the milk)
    return C(S, { p: [-1.6, 1.7, 2.4], p2: [-1.2, 1.55, 2.0], l: [1.6, 0.9, -0.9], f: 42, t0: 1.4, t1: cr, dof: [0.003, 0.006] });
  }
  // down the stairs on tiptoe, from the top (step 10) to step 3; stop
  const k = clamp((t - cr) / (sp - cr - 0.25)), step = lerp(10, 3, E.io2(k)), moving = k > 0 && k < 1;
  const frozen = t > sp - 0.05;
  kidStairs(S, step, { walk: moving ? t * 5.5 : undefined, pose: frozen ? 'cheeks' : { l: [0.25, 0.1, -0.3], r: [0.25, 0.1, -0.3] }, face: frozen ? 'shocked' : 'neutral',
    headPitch: frozen ? 0.05 : 0.25, headYaw: frozen ? -0.1 : 0, look: { x: 0, y: frozen ? 0 : 0.4 }, sq: frozen ? KF(t, [[sp - 0.05, 1], [sp + 0.05, 1.06], [sp + 0.3, 1]]) : 1 });
  if (t < sp - 0.05) { const kp = LVX.stepPos(step); return C(S, { p: [1.55, 1.05, -0.35], p2: [1.6, 1.0, -0.15], l: [kp[0], kp[1] + 0.9, kp[2]], f: 38, t0: cr, t1: sp, dof: [0.004, 0.008] }); }
  const kp = LVX.stepPos(3);
  return C(S, { p: [kp[0] - 0.75, kp[1] + 1.15, kp[2] - 1.35], p2: [kp[0] - 0.65, kp[1] + 1.12, kp[2] - 1.2], l: [kp[0], kp[1] + 0.98, kp[2]], f: 34, t0: sp, dof: [0.006, 0.01], kick: [sp, 8, 0.3] });
}, { vig: 0.45, over: (ctx, S, t) => {
  const tw = S.c('two', 2.13), sp = S.c('stop', 7.88);
  if (t < 1.4) {
    const b = bootsAt(); ring(ctx, b.x + 40, b.y - 30, 150, 110, (t - 0.25) / 0.4);
    bigWords(ctx, [['MY DAD IS', '#ffffff', 150], ['SANTA.', '#FFD23F', 190]], 1, 70, 200);       // same words as the thumbnail
  }
  rewind(ctx, t < 1.4 ? clamp((t - 1.12) / 0.3) : clamp(1 - (t - 1.4) / 0.25), S.T, 'EARLIER');
  if (t > 1.4) { tag(ctx, 330, 760, 'Christmas Eve', 'time', tagIn(t, 1.75), { rot: -0.04 }); if (t > tw) tag(ctx, 330, 860, '11:58 pm', 'time', tagIn(t, tw), { rot: 0.03 }); }
  if (t > sp) { const h = headTop(LV.kid, 0.2); F.flash(ctx, clamp(1 - (t - sp) / 0.15) * 0.25); ctx.save(); ctx.globalAlpha = clamp((t - sp) / 0.2); ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.font = '900 120px Montserrat'; ctx.textAlign = 'center'; ctx.strokeText('!', h.x + 150, h.y - 20); ctx.fillText('!', h.x + 150, h.y - 20); ctx.restore(); }
} });
sfx('thump', at('o_stairs', null, 0.05), -24, { a: { f0: 110, f1: 55, d: 0.2 } });
sfx('whoosh', at('o_stairs', null, 1.12), -24, { a: { d: 0.4, lo: 2000, hi: 300, peak: 0.6 } });
sfx('click', at('o_stairs', 'two', 0), -30, { a: { f: 2400, d: 0.02 } }); sfx('click', at('o_stairs', 'two', 1.0), -32, { a: { f: 2200, d: 0.02 } });
for (let i = 0; i < 6; i++) sfx('footstep', at('o_stairs', 'creep', 0.3 + i * 0.55), -36, { a: { surface: 'wood' }, seed: 11 + i });
sfx('thump', at('o_stairs', 'stop', 0), -25, { a: { f0: 90, f1: 45, d: 0.25 } });

// ======================================================================= o_boots: big black boots sticking out of the fireplace. Wriggling.
shot('o_boots', LV, (S, t) => {
  night();
  const wr = S.c('wriggle', 4.18);
  chimneyDad(S.T, t < wr - 0.1 ? 0.15 + 0.1 * Math.sin(t * 2) : 1);
  return C(S, { p: [1.25, 0.6, -0.15], p2: [1.55, 0.62, -0.4], l: [2.75, 0.8, -0.9], f: 40, dof: [0.006, 0.01], kick: [wr, 6, 0.6] });
}, { trans: DISS(0.25), vig: 0.45, over: (ctx, S, t) => {
  const wr = S.c('wriggle', 4.18);
  // soot trickling down
  const b = bootsAt(); ctx.save(); const r = mulberry(4); for (let i = 0; i < 26; i++) { const x = b.x - 120 + r() * 300, y = (b.y - 380 + ((S.T * (90 + r() * 80) + r() * 500) % 520)); ctx.globalAlpha = 0.5; ctx.fillStyle = '#1a1614'; ctx.beginPath(); ctx.arc(x, y, 3 + r() * 4, 0, TAU); ctx.fill(); } ctx.restore();
  tag(ctx, 1450, 250, 'Big black boots', 'fact', tagIn(t, 0.9), { rot: 0.03 });
  if (t > wr) { tag(ctx, 1450, 370, 'Wriggling', 'problem', tagIn(t, wr), { rot: -0.04 }); soot(ctx, b.x + 30, b.y - 160, (t - wr) / 1.3, 0.8, 5); }
} });
sfx('rustle', at('o_boots', null, 0.6), -32, { seed: 21 });
sfx('thump', at('o_boots', 'wriggle', 0.0), -24, { a: { f0: 120, f1: 60, d: 0.12, click_amt: 0.4 } }); sfx('thump', at('o_boots', 'wriggle', 0.3), -26, { a: { f0: 110, f1: 55, d: 0.12 } });
sfx('rustle', at('o_boots', 'wriggle', 0.05), -27, { seed: 22 });

// ======================================================================= o_stuck: your dad is stuck in your own chimney (x-ray of the chimney breast)
function stuckXray(ctx, k, T) {
  if (k <= 0) return;
  LVX.fire.updateMatrixWorld(true);
  const a = toScreen(LVX.fire.localToWorld(V([-0.75, 2.6, 0.72]))), b = toScreen(LVX.fire.localToWorld(V([0.75, 1.1, 0.72])));
  const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = a.y, y1 = b.y, cx = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0;
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(14,22,40,0.82)'; rr(ctx, x0, y0, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(160,200,255,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(cx - w * 0.2, y0); ctx.lineTo(cx - w * 0.2, y1); ctx.moveTo(cx + w * 0.2, y0); ctx.lineTo(cx + w * 0.2, y1); ctx.stroke(); ctx.setLineDash([]);
  const wob = Math.sin(T * 9) * 4, bx = cx + wob, by = y1 - h * 0.28;
  ctx.fillStyle = '#C42F2A'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(bx, by, w * 0.26, h * 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke();                    // the belly, wider than the flue
  ctx.fillStyle = '#1a1a1e'; ctx.fillRect(bx - w * 0.26, by + h * 0.02, w * 0.52, h * 0.05);
  ctx.fillStyle = '#C42F2A'; ctx.beginPath(); ctx.arc(bx, by - h * 0.3, w * 0.12, 0, TAU); ctx.fill(); ctx.fillStyle = '#f6f2ea'; ctx.beginPath(); ctx.ellipse(bx, by - h * 0.25, w * 0.1, h * 0.06, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#C42F2A'; ctx.beginPath(); ctx.moveTo(bx - w * 0.12, by - h * 0.36); ctx.lineTo(bx + w * 0.05, by - h * 0.55); ctx.lineTo(bx + w * 0.12, by - h * 0.36); ctx.fill();
  for (const sx of [-1, 1]) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + sx * w * 0.2, by - 18); ctx.lineTo(cx + sx * w * 0.2 + sx * 28, by - 34); ctx.moveTo(cx + sx * w * 0.2, by); ctx.lineTo(cx + sx * w * 0.2 + sx * 34, by); ctx.moveTo(cx + sx * w * 0.2, by + 18); ctx.lineTo(cx + sx * w * 0.2 + sx * 28, by + 34); ctx.stroke(); }
  ctx.restore();
}
shot('o_stuck', LV, (S, t) => {
  night(); chimneyDad(S.T, 0.9);
  kidStairs(S, 3, { pose: 'cheeks', face: 'shocked', headYaw: 0.1 });
  return C(S, { p: [0.55, 1.45, 0.9], p2: [0.65, 1.45, 0.75], l: [2.6, 1.25, -0.8], f: 46, dof: [0.003, 0.006] });
}, { trans: WHIP(1), vig: 0.45, over: (ctx, S, t) => {
  stuckXray(ctx, clamp((t - 0.35) / 0.3), S.T);
  tag(ctx, 380, 250, 'Your dad', 'fact', tagIn(t, 0.8), { rot: -0.04 }); tag(ctx, 380, 360, 'Stuck', 'problem', tagIn(t, 1.9), { rot: 0.03 });
} });
sfx('whoosh', at('o_stuck', null, 0.0), -27, { a: { d: 0.3, lo: 500, hi: 3000 } });
sfx('thump', at('o_stuck', null, 0.6), -27, { a: { f0: 80, f1: 50, d: 0.2 } }); sfx('thump', at('o_stuck', null, 1.4), -28, { a: { f0: 80, f1: 50, d: 0.2 } });

// ======================================================================= o_rule: your dad is Santa Claus. Not a man in a costume. The real one.
function costumeSanta(ctx, x, y, s, p, cross) {
  if (p <= 0) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * e, s * e); ctx.rotate(0.04);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fbf8f1'; rr(ctx, -200, -240, 400, 480, 18); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#e9e2d6'; ctx.fillRect(-170, -210, 340, 330);
  ctx.fillStyle = '#d8594a'; rr(ctx, -80, -20, 160, 150, 30); ctx.fill();                              // a thin man in a baggy suit
  ctx.fillStyle = '#f0c8a8'; ctx.beginPath(); ctx.arc(0, -70, 48, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.moveTo(-40, -60); ctx.quadraticCurveTo(0, 10, 40, -60); ctx.fill();
  ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -62); ctx.lineTo(-52, -84); ctx.moveTo(40, -62); ctx.lineTo(52, -84); ctx.stroke();   // the elastic
  ctx.fillStyle = '#d8594a'; ctx.beginPath(); ctx.moveTo(-50, -100); ctx.lineTo(10, -170); ctx.lineTo(50, -100); ctx.fill();
  ctx.fillStyle = INK; ctx.font = '700 44px Caveat'; ctx.textAlign = 'center'; ctx.fillText('a man in a costume', 0, 190);
  if (cross > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'round'; const c = E.out3(clamp(cross)); ctx.beginPath(); ctx.moveTo(-150, -190); ctx.lineTo(-150 + 300 * c, -190 + 300 * c); ctx.stroke(); if (cross > 0.5) { const c2 = E.out3(clamp(cross * 2 - 1)); ctx.beginPath(); ctx.moveTo(150, -190); ctx.lineTo(150 - 300 * c2, -190 + 300 * c2); ctx.stroke(); } }
  ctx.restore();
}
export function gardenTeam(S, o = {}) {                // the sleigh and the nine reindeer, parked in the back garden at night
  GD.team.visible = true; GD.team.position.set(o.x ?? -3.6, o.y ?? 0, o.z ?? -4.3); GD.team.rotation.y = o.ry ?? 0.25; GD.team.setT(S.T, o.fly ?? 0, o.nose ?? 0.6);
  if (!o.fly) GD.team.deer.forEach((d, i) => { const p = d.position.clone(); d.set({ T: S.T + i, harness: true, nose: i === 8 ? (o.nose ?? 0.6) : 0, eat: i % 3 === 1 ? 0.3 : 0 }); d.position.copy(p); });
}
shot('o_rule', GD, (S, t) => {
  GD.mood('night'); gardenTeam(S);
  const nt = S.c('not', 2.28), rl = S.c('real', 5.14);
  GD.dad.setOutfit('suit'); D(GD.dad, { pos: [0.6, 0, -1.4], ry: -0.15, T: S.T, pose: t > rl ? 'hips' : 'wave', face: t > rl ? 'smug' : 'happy' });
  pose(GD.you, KID, { pos: [1.6, 0, -0.9], ry: -0.6, T: S.T, pose: t > rl ? 'cheer' : 'relax', face: 'happy', headYaw: 0.4 });
  return C(S, { p: [1.3, 1.25, 2.3], p2: [1.1, 1.2, 1.9], l: [0.2, 1.25, -2.2], f: 40, dof: [0.003, 0.006] });
}, { trans: WHIP(-1), grade: 'night', gamt: 0.2, over: (ctx, S, t) => {
  const nt = S.c('not', 2.28), rl = S.c('real', 5.14);
  tag(ctx, 380, 240, 'Your dad', 'fact', tagIn(t, 0.3), { rot: -0.04 }); tag(ctx, 380, 350, 'Santa Claus', 'fact', tagIn(t, 0.9), { rot: 0.03 });
  if (t > nt - 0.1 && t < rl + 0.3) costumeSanta(ctx, 1450, 520, 0.95, (t - nt + 0.1) / 0.5, (t - nt - 1.6) / 0.5);
  if (t > rl) { stamp(ctx, 1450, 520, 'THE REAL ONE', (t - rl) / 0.35, '#E0A93A', -0.08, 1.4); const h = headTop(GD.dad, 0.4); sparkles(ctx, h.x, h.y, 1.4, (t - rl) / 0.8, 3); }
} });
sfx('whoosh', at('o_rule', null, 0), -26, { a: { d: 0.3, lo: 3000, hi: 500 } }); sfx('twinkle', at('o_rule', null, 0.4), -30, { seed: 31 });
sfx('paper', at('o_rule', 'not', 0), -26, { seed: 32 }); sfx('scribble', at('o_rule', 'not', 1.6), -28, { seed: 33 });
sfx('thump', at('o_rule', 'real', 0.05), -23, { a: { f0: 120, f1: 60, d: 0.18, click_amt: 0.5 } }); sfx('twinkle', at('o_rule', 'real', 0.1), -27, { seed: 34 });

// ======================================================================= o_catch: the best thing ever... the strangest family on Earth... and you can never tell anyone
const M_CATCH = multi(LV);
shot('o_catch', M_CATCH, (S, t) => {
  const ac = S.c('actually', 4.02), sc = S.c('secret', 8.23);
  if (t < ac - 0.15) {                         // Christmas morning: presents everywhere
    M_CATCH.use(LV); LV.mood('day'); LVX.dadGift.visible = false;
    LVX.wrap.visible = true; LVX.wrap.position.set(-1.6, 0, -1.2);
    pose(LV.you, KID, { pos: [-1.2, 0, -0.5], ry: 0.5, T: S.T, pose: 'cheer', face: 'laugh', bob: Math.abs(Math.sin(S.T * 6)) * 0.05 });
    return C(S, { p: [0.6, 1.35, 1.9], p2: [0.4, 1.3, 1.6], l: [-1.5, 0.75, -1.1], f: 40, dof: [0.003, 0.006] });
  }
  M_CATCH.use(GD); GD.mood('day'); GD.washing.visible = false;
  // the family photo in the back garden: Dad (jumper), Mum, Nana June, you, a reindeer eating the washing behind them
  GD.dad.setOutfit('jumper'); D(GD.dad, { pos: [-0.6, 0, -2.6], ry: 0.15, T: S.T, pose: 'hips', face: 'happy' });
  D(GD.mum, { pos: [0.4, 0, -2.5], ry: -0.1, T: S.T, pose: 'relax', face: 'happy' }); D(GD.nana, { pos: [1.25, 0, -2.3], ry: -0.25, T: S.T, pose: 'relax', face: 'smug' });
  const secret = t > sc - 0.1;
  pose(GD.you, KID, { pos: [0.0, 0, -1.9], ry: secret ? 0.05 : 0.0, T: S.T, pose: secret ? { l: [0.2, 0.0, -0.1], r: [0.35, -1.95, -1.55] } : 'relax', face: secret ? 'determined' : 'happy', headYaw: 0 });
  const d = GD.deer[0]; d.visible = true; d.set({ pos: [-2.4, 0, -3.4], ry: 0.6, T: S.T, eat: 0.4 }); const d2 = GD.deer[1]; d2.visible = true; d2.set({ pos: [2.2, 0, -4.0], ry: -2.4, T: S.T + 1 });
  if (!secret) return C(S, { p: [0.2, 1.3, 1.6], p2: [0.25, 1.25, 1.2], l: [0.1, 1.1, -2.4], f: 40, t0: ac, t1: sc, dof: [0.003, 0.006] });
  return C(S, { p: [0.05, 1.12, -0.6], p2: [0.04, 1.1, -0.85], l: [0.0, 1.1, -1.9], f: 34, t0: sc, dof: [0.01, 0.014] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ac = S.c('actually', 4.02), sc = S.c('secret', 8.23);
  if (t < ac - 0.15) { tag(ctx, 1460, 250, 'The best thing ever?', 'fact', tagIn(t, 0.6), { rot: 0.03 }); const h = headTop(LV.you, 0.25); sparkles(ctx, h.x, h.y, 1.2, (t - 0.3) / 0.8, 41); }
  else if (t < sc - 0.1) { tag(ctx, 380, 240, 'The strangest family', 'problem', tagIn(t, ac + 0.3), { rot: -0.03 }); tag(ctx, 380, 350, 'on Earth', 'problem', tagIn(t, ac + 0.9), { rot: 0.03 }); }
  else { const m = headAt(GD.you, [0, -0.1, 0.26]); F.padlock(ctx, m.x + 170, m.y - 40, 0, (t - sc) / 0.4, 1.3); tag(ctx, 1460, 260, 'Top secret', 'problem', tagIn(t, sc + 0.2), { rot: 0.03 }); }
} });
sfx('twinkle', at('o_catch', null, 0.3), -29, { seed: 41 }); sfx('pop', at('o_catch', null, 0.5), -29, { a: { f0: 500, f1: 1100, d: 0.07 } });
sfx('click', at('o_catch', 'actually', 0.4), -27, { a: { f: 1500, d: 0.03 } });
sfx('click', at('o_catch', 'secret', 0.1), -24, { a: { f: 900, d: 0.05, noise: 0.6 } }); sfx('thump', at('o_catch', 'secret', 0.12), -27, { a: { f0: 90, f1: 50, d: 0.15 } });

// ======================================================================= o_promise: 4,000 homes a second, 8 million mince pies, and the only one who can save Christmas: you
const M_PROM = multi(TW);
shot('o_promise', M_PROM, (S, t) => {
  const pi = S.c('pies', 5.86), yo = S.c('you', 9.89);
  if (t < yo - 0.1) {
    M_PROM.use(TW);
    const u = t / (yo - 0.1); TW.team.position.set(lerp(-26, 14, u), 9 + Math.sin(t) * 0.3, lerp(-6, 4, u)); TW.team.rotation.y = -0.25; TW.team.setT(S.T, 1, 1);
    D(TW.dad, { pos: [-0.35, 0.62, 0], ry: Math.PI / 2, T: S.T, seated: true, pose: 'table', face: 'determined' });
    const tp = TW.team.position;
    return C(S, { p: [tp.x - 10, 15, tp.z + 14], l: [tp.x + 2, 7, tp.z], f: 40 });
  }
  M_PROM.use(LV); night();
  kidStairs(S, 1, { pose: 'hips', face: 'determined', headYaw: 0.35, headPitch: -0.05 });
  const kp = LVX.stepPos(1);
  return C(S, { p: [kp[0] + 0.05, kp[1] + 1.0, kp[2] - 1.3], p2: [kp[0] + 0.02, kp[1] + 1.02, kp[2] - 1.1], l: [kp[0], kp[1] + 1.0, kp[2]], f: 34, t0: yo, dof: [0.008, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pi = S.c('pies', 5.86), yo = S.c('you', 9.89);
  if (t < pi) { darkBg(ctx, 0.25); counter(ctx, 960, 520, 4000, (t - 1.0) / 2.2, (t - 0.6) / 0.4, { pre: 'more than ', sub: 'homes every second', size: 150 }); }
  else if (t < yo - 0.1) { darkBg(ctx, 0.45 * clamp((t - pi) / 0.3)); iconField(ctx, 960, 560, 1500, 520, 120, (t - pi) / 2.5, 'pie', { s: 0.9 }); counter(ctx, 960, 300, 8000000, (t - pi - 0.2) / 2.2, (t - pi) / 0.4, { sub: 'mince pies in Britain', size: 150 }); }
  else { const h = headTop(LV.kid, 0.25); sparkles(ctx, h.x, h.y, 1.6, (t - yo) / 0.8, 51); tag(ctx, 1460, 260, 'You', 'fact', tagIn(t, yo + 0.2), { rot: 0.03 }); }
} });
sfx('whoosh', at('o_promise', null, 0.2), -26, { a: { d: 1.2, lo: 300, hi: 1500, peak: 0.4 } });
for (let i = 0; i < 8; i++) sfx('click', at('o_promise', null, 1.0 + i * 0.26), -34 + (i % 2), { a: { f: 2600, d: 0.015 } });
sfx('pop', at('o_promise', 'pies', 0.1), -28, { a: { f0: 400, f1: 900, d: 0.08 } }); for (let i = 0; i < 6; i++) sfx('pop', at('o_promise', 'pies', 0.4 + i * 0.3), -36, { a: { f0: 600 + i * 80, f1: 1200, d: 0.05 } });
sfx('twinkle', at('o_promise', 'you', 0.1), -26, { seed: 52 }); sfx('thump', at('o_promise', 'you', 0.05), -26, { a: { f0: 100, f1: 50, d: 0.2 } });

// ======================================================================= o_start: so let's go back to the start of the year. January.
shot('o_start', LV, (S, t) => {
  const jn = S.c('jan', 2.51);
  if (t < jn) { night(); chimneyDad(S.T, 0.6); kidStairs(S, 3, { pose: 'cheeks', face: 'surprised' }); return C(S, { ...THUMB_CAM, p: [0.4, 1.35, -0.1], p2: [-0.2, 1.6, 0.4], t1: jn }); }
  LV.mood('day'); return C(S, { p: [-0.4, 1.7, 2.3], p2: [-0.2, 1.6, 2.0], l: [1.6, 0.9, -1.0], f: 42, t0: jn });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const jn = S.c('jan', 2.51);
  rewind(ctx, clamp(t / 0.3) * clamp((jn + 0.25 - t) / 0.3), S.T);
  const r = clamp((t - 0.3) / (jn - 0.3)), m = Math.max(0, 11 - Math.floor(r * 12));
  F.calendar(ctx, 960, 520, clamp((t - 0.2) / 0.4) * clamp((jn + 1.0 - t) / 0.3), ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m], 2026, m === 0 ? 1 : 24, 0, {});
} });
sfx('whoosh', at('o_start', null, 0.1), -25, { a: { d: 2.2, lo: 3000, hi: 400, peak: 0.5 } });
for (let i = 0; i < 11; i++) sfx('paper', at('o_start', null, 0.4 + i * 0.18), -33, { seed: 60 + i });
sfx('thump', at('o_start', 'jan', 0.0), -25, { a: { f0: 110, f1: 60, d: 0.15 } });
