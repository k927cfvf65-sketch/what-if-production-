// THE END: Saturday morning, what the zeros did, someone to notice, time with someone you love, and the question.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { BR, KI } from './world.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, zero, zNum, zsfx, sparkles, DOODLE, doodle } from './zfx.js';
import { KSEAT, KSEAT_RY, NANA, TIMER, handsAt, youSeat, nanaSit, kidBed } from './s1_open.js';
const { mat, box, cyl } = W3;

const clockShow = (k) => { BR.clock.visible = false; for (const [s, c] of Object.entries(BR.clocks)) c.visible = s === k; };
const morning = (S, o = {}) => { clockShow('7:00'); kidBed(1, S.T, { face: 'happy', look: { x: 0.2, y: 0 }, headYaw: 0.1, ...o }); BR.duvet.position.z = 0.3; };
// a mug of tea for Mum
const TEA = new THREE.Group(); KI.scene.add(TEA);
TEA.add(W3.at(cyl(0.042, 0.036, 0.095, mat('#4F86C6', 0.35), 24), 0, 0.0475, 0));
TEA.add(W3.at(cyl(0.036, 0.036, 0.004, mat('#9a6a3e', 0.4), 20), 0, 0.088, 0));
{ const h = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16, Math.PI), mat('#4F86C6', 0.35)); h.position.set(0.045, 0.05, 0); h.rotation.z = -Math.PI / 2; TEA.add(h); }
const kiReset = KI.reset; KI.reset = () => { kiReset(); TEA.visible = false; };
const mumSeat = (S, o = {}) => { KI.mum.root.visible = true; KI.mum.set({ pos: NANA, seated: true, T: S.T, pose: 'table', face: 'neutral', ...o }); };

shot('f_day', BR, (S, t) => {
  morning(S);
  return C(S, { p: [0.45, 1.25, 0.75], p2: [0.3, 1.27, 0.55], l: [-0.75, 0.95, -1.4], f: 34, dof: [0.004, 0.006] });
}, { trans: FADE(0.8), vig: 0.45, grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  tag(ctx, 1450, 300, 'Saturday', 'time', tagIn(t, 0.4), { rot: 0.05 });
  const r = mulberry(1300); for (let i = 0; i < 10; i++) zero(ctx, 300 + r() * 1320, 250 + r() * 500 - t * 30, 40 + r() * 30, 1, { out: (t - 0.5 - i * 0.12) / 0.6, seed: 1300 + i, spark: false, glow: 0.4 });
} });
sfx('beep', at('f_day', null, 0.2), -32, { a: { f: 1100, d: 0.06 } });

shot('f_list', BR, (S, t) => {
  morning(S, { face: 'neutral', headPitch: 0.2 });
  return C(S, { p: [0.6, 1.5, 1.1], p2: [0.5, 1.48, 0.95], l: [-0.6, 0.85, -1.4], f: 38 });
}, { trans: DISS(0.3), vig: 0.6, over: (ctx, S, t) => {
  const ta = S.c('taller', 2.4), sc = S.c('score', 4.8), ch = S.c('chips', 7.2);
  ctx.save(); ctx.globalAlpha = clamp(t / 0.4) * 0.4; ctx.fillStyle = '#120c08'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const C4 = [[0.15, 'Bigger prices', (c) => { DOODLE.money(c, 170); c.fillStyle = '#C9473A'; c.font = '900 40px Montserrat'; c.textAlign = 'center'; c.fillText('£10', 0, 70); }],
    [ta, 'Wobbly knees', (c) => DOODLE.knees(c, 200)], [sc, 'A bigger mystery', (c) => DOODLE.paper(c, 200, '60/10')], [ch, 'Feeling sick', (c) => DOODLE.chips(c, 190)]];
  C4.forEach(([c0, lb, fn], i) => { const x = i % 2 ? 1380 : 540, y = i < 2 ? 300 : 680;
    F.sketch(ctx, x, y, 400, 290, i % 2 ? 0.04 : -0.04, (t - c0) / 0.6, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); fn(c); c.globalAlpha = 1; }, lb); });
} });
for (const [i, c] of [null, 'taller', 'score', 'chips'].entries()) sfx('paper', at('f_list', c, c ? 0 : 0.15), -27, { seed: 1310 + i });

shot('f_notice', KI, (S, t) => {
  const so = S.c('someone', 2.0);
  KI.mood('eve'); KI.paper.mesh.visible = false; KI.pen.visible = false;
  const k = E.io2(clamp((t - 0.3) / 0.9));
  mumSeat(S, { face: t < so ? 'sleepy' : 'tender', lids: t < so ? 1 : lerp(1, 0.2, clamp((t - so) / 0.4)), headPitch: 0.12, headYaw: t > so ? 0.35 : 0, look: { x: 0.3, y: 0 } });
  const YP = [lerp(1.2, 0.75, k), 0, lerp(0.2, -0.3, k)];
  KI.you.root.visible = true; KI.you.set({ pos: YP, ry: angTo(YP, NANA), T: S.T, walk: k < 1 ? t * 7 : 0, pose: t < 1.3 ? 'reach' : 'down', face: 'happy' });
  if (t < 1.3) { const h = handsAt(KI.you, 1, [0, -0.03, 0.03]); place(KI.scene, TEA, [h.x, h.y - 0.05, h.z], [0, 0, 0]); }
  else place(KI.scene, TEA, [0.42, 0.785, -0.42], [0, -0.6, 0]);
  return C(S, { p: [-0.6, 1.45, 1.2], p2: [-0.5, 1.43, 1.05], l: [0.3, 1.02, -0.45], f: 38, dof: [0.006, 0.008] });
}, { trans: WHIP(1), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const so = S.c('someone', 2.0);
  const tp = toScreen(worldOf(TEA, [0, 0.12, 0])); F.smoke(ctx, t, tp.x, tp.y, 0.7);
  tag(ctx, 380, 260, 'No zeros', 'fact', tagIn(t, 0.4), { rot: -0.05 });
  if (t > so) tag(ctx, 1460, 300, 'Someone noticed', 'fact', tagIn(t, so + 0.2), { rot: 0.05 });
} });
sfx('click', at('f_notice', null, 1.3), -28, { a: { f: 900, d: 0.03 } });

shot('f_time', KI, (S, t) => {
  const ad = S.c('added', 2.0);
  KI.mood('night'); KI.fairy.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false; KI.tableCards.visible = true; KI.fanN.visible = true; KI.fanY.visible = true;
  nanaSit(S, { pose: 'hold', face: 'laugh', headYaw: 0.4, look: { x: 0.3, y: 0 }, bob: Math.abs(Math.sin(t * 5)) * 0.02 });
  youSeat(S, { pose: 'hold', face: 'laugh', headYaw: -0.3, look: { x: -0.3, y: 0 }, bob: Math.abs(Math.sin(t * 5 + 1)) * 0.02 });
  return C(S, { p: [-0.25, 1.62, 2.05], p2: [-0.45, 1.85, 2.75], l: [0.3, 0.98, -0.2], f: 34, f2: 38 });
}, { trans: DISS(0.5), vig: 0.5, grade: 'payoff', gamt: 0.35, over: (ctx, S, t) => {
  const ad = S.c('added', 2.0);
  if (t > ad) zNum(ctx, 960, 230, '10', 1, (t - ad) / 0.4, { suffix: ' MINUTES', size: 96, rot: -0.03, pNew: (t - ad - 0.2) / 0.5, under: 'WITH SOMEONE YOU LOVE' });
} });
zsfx(at('f_time', 'added', 0.2), -24, 1320);

// the question
function questionCard(ctx, x, y, p) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.5)), w = 780, h = 300;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(79,134,198,0.25)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 20, -h / 2 + i * 50); ctx.lineTo(w / 2 - 20, -h / 2 + i * 50); ctx.stroke(); }
  ctx.fillStyle = '#2a1d14'; ctx.textAlign = 'center'; ctx.font = '800 50px Montserrat'; ctx.fillText('What would you', 0, -22); ctx.fillText('add a zero to?', -40, 46);
  zero(ctx, 205, 30, 62, 1, { glow: 0.6, seed: 1330 });
  ctx.fillStyle = '#C9473A'; ctx.fillRect(-170, 82, 340, 6);
  ctx.restore();
}
function commentBubble(ctx, x, y, p) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.5)), w = 720, h = 150;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.beginPath(); ctx.moveTo(-w / 2 + 70, h / 2 - 2); ctx.lineTo(-w / 2 + 50, h / 2 + 34); ctx.lineTo(-w / 2 + 120, h / 2 - 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#E0A93A'; ctx.beginPath(); ctx.arc(-w / 2 + 70, 0, 38, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a1d14'; ctx.beginPath(); ctx.arc(-w / 2 + 70, -8, 13, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-w / 2 + 70, 22, 22, 13, 0, Math.PI, 0); ctx.fill();
  ctx.textAlign = 'left'; ctx.font = '800 40px Montserrat'; ctx.fillText('Tell me in the comments', -w / 2 + 130, -4);
  ctx.fillStyle = '#d8d2c6'; ctx.fillRect(-w / 2 + 130, 26, 300, 12); ctx.fillRect(-w / 2 + 130, 48, 200, 10);
  ctx.restore();
}
shot('f_q', KI, (S, t) => {
  KI.mood('eve'); KI.paper.mesh.visible = false; KI.pen.visible = false; KI.tableCards.visible = true;
  nanaSit(S, { pose: 'cheer', face: 'laugh', headYaw: 0.3, bob: Math.abs(Math.sin(t * 5)) * 0.02 });
  youSeat(S, { pose: 'table', face: 'laugh', headYaw: -0.5, look: { x: -0.4, y: 0 }, bob: Math.abs(Math.sin(t * 5 + 1)) * 0.02 });
  const MP = [-0.55, 0, -1.0]; KI.mum.root.visible = true; KI.mum.set({ pos: MP, ry: angTo(MP, [0.6, 0, 0.2]), T: S.T, pose: 'hips', face: 'laugh', bob: Math.abs(Math.sin(t * 5 + 2)) * 0.015 });
  return C(S, { p: [1.3, 1.55, 2.35], p2: [1.45, 1.7, 2.85], l: [0.85, 1.0, -0.6], f: 36, f2: 34, dof: [0.003, 0.005] });
}, { trans: DISS(0.6), vig: 0.55, grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  questionCard(ctx, 1420, 340, (t - S.c('what', 2.6) + 1.2) / 0.6);
  commentBubble(ctx, 1430, 690, (t - S.c('tell', 4.2)) / 0.6);
  const f = clamp((t - (S.dur - 1.2)) / 1.0); if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
} });
sfx('paper', at('f_q', 'what', -1.2), -24);
sfx('pop', at('f_q', 'tell', 0.0), -24, { a: { f0: 500, f1: 1000, d: 0.08 } });
