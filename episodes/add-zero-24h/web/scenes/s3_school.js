// THE MATHS TEST (six out of ten, sixty out of ten, the countdown to the holidays) and LUNCH (a thousand chips).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { CL, CA, DESK_SEAT, CANTEEN_SEAT } from './world.js';
import * as PR from '../props.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, thinkZero, zero, zNum, zsfx, zoffsfx, sparkles, DOODLE, doodle } from './zfx.js';
import { handsAt } from './s1_open.js';
const { mat, box, cyl, sph } = W3;
const grey = { fill: '#d5d9de', ink: '#5a6470' };

// ---------------------------------------------------------------- the classroom
const PAPER = PR.scorePaper(); CL.scene.add(PAPER);
const BOARD40 = PR.countdownBoard(); BOARD40.position.set(2.2, 1.72, -3.22); CL.scene.add(BOARD40);
const theoC = W3.makePerson({ col: '#4F7FC9', iris: '#4f8a4a', kind: 'hoodie', acc: ['cap'], capCol: '#E0A93A', seed: 5, s: 0.98, legCol: '#2f3a4f' }); CL.scene.add(theoC.root);
const clReset = CL.reset;
CL.reset = () => { clReset(); PAPER.visible = false; theoC.root.visible = false; BOARD40.setDays(40); };
const SEATS = { you: [1, 1], k8: [1, 2], k6: [1, 0], k7: [2, 1], k5: [2, 2], k3: [0, 2], k2: [0, 1], k1: [0, 0], k4: [2, 0] };
function sit(k, S, o = {}) {
  const P = CL[k], [r, c] = SEATS[k]; P.root.visible = true;
  P.set({ pos: DESK_SEAT(r, c), ry: Math.PI, seated: true, T: S.T + (r * 3 + c) * 1.3, pose: 'write', face: 'neutral', headPitch: 0.3, look: { x: 0, y: 0.5 }, ...o });
}
const klass = (S, over = {}, skip = []) => { for (const k of Object.keys(SEATS)) if (!skip.includes(k)) sit(k, S, over[k] || {}); };
const YS = DESK_SEAT(1, 1), DESK_Y = 0.703;
const paperOnDesk = (s) => { place(CL.scene, PAPER, [0.02, DESK_Y + 0.002, 0.13], [-Math.PI / 2, 0, 0.05]); PAPER.setScore(s); };
const TP = [-0.85, 0, -2.55];
const teacher = (S, o = {}) => { CL.teacher.root.visible = true; CL.teacher.set({ pos: TP, ry: 0.35, T: S.T, pose: 'down', face: 'neutral', look: { x: 0.2, y: 0 }, ...o }); };
const paperScreen = () => { PAPER.updateMatrixWorld(true); return toScreen(worldOf(PAPER, [0.05, 0.08, 0])); };

// ======================================================================= THE MATHS TEST
shot('c_test', CL, (S, t) => {
  const sx = S.c('six', 1.9);
  CL.chalk('test', [['MATHS TEST', 150, 190], ['Friday', 80, 320]]);
  klass(S, { you: { pose: 'table', face: t < sx ? 'worried' : 'neutral', headPitch: 0.4, look: { x: 0, y: 0.5 } } });
  teacher(S, { pose: 'hold', face: 'happy', talk: t < 1.5 });
  paperOnDesk('6/10');
  if (t < sx) return C(S, { p: [1.8, 1.9, 2.6], p2: [1.6, 1.85, 2.3], l: [-0.2, 0.85, -1.0], f: 36, t1: sx });
  return C(S, { p: [0.78, 1.42, 0.62], p2: [0.72, 1.38, 0.56], l: [0.03, 0.71, 0.1], f: 32, t0: sx, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sx = S.c('six', 1.9);
  tag(ctx, 360, 260, 'Maths test', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  if (t > sx) zNum(ctx, 1480, 300, '6', 0, (t - sx) / 0.4, { suffix: '/10', size: 110, width: 1, rot: 0.04 });
} });
sfx('paper', at('c_test', null, 0.3), -28, { seed: 600 }); sfx('paper', at('c_test', 'six', 0.0), -27, { seed: 601 });

shot('c_sixty', CL, (S, t) => {
  const sx = S.c('sixty', 1.2);
  klass(S, { you: { pose: 'table', face: t < sx ? 'determined' : 'surprised', headPitch: 0.4, look: { x: 0, y: 0.5 }, lids: t < sx ? 0.35 : undefined } });
  paperOnDesk(t < sx ? '6/10' : '60/10');
  return C(S, { p: [-0.76, 1.42, 0.62], p2: [-0.7, 1.38, 0.56], l: [0.02, 0.72, 0.1], f: 32, dof: [0.006, 0.008] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const sx = S.c('sixty', 1.2);
  thinkZero(ctx, CL.you, (t - 0.1) / 0.35, { dx: 220, dy: -50, scale: t > sx ? 1 - clamp((t - sx) / 0.25) * 0.98 : 1 });
  zNum(ctx, 1480, 300, '6', 1, 1, { suffix: '/10', size: 110, width: 1, rot: 0.04, pNew: t < sx ? 0 : (t - sx) / 0.5 });
  if (t > sx) { const p = paperScreen(); sparkles(ctx, p.x + 30, p.y - 20, 120, (t - sx) / 0.8, 610); }
} });
zsfx(at('c_sixty', 'sixty', 0), -22, 620);

shot('c_teacher', CL, (S, t) => {
  const sy = S.c('say_teacher', 1.8), tk = talking(S, 'teacher');
  const WP = [-3.0, 0, 0.55];
  CL.teacher.root.visible = true;
  CL.teacher.set({ pos: WP, ry: 0.05, T: S.T, pose: 'present', face: t < sy ? 'confused' : 'surprised', talk: tk, headPitch: -0.3, look: { x: -0.3, y: -0.5 }, headYaw: -0.25 });
  const h = handsAt(CL.teacher, 1, [0, 0.05, 0.02]);
  place(CL.scene, PAPER, [h.x, h.y + 0.12, h.z], [0, Math.atan2(-2.15 - h.x, 2.1 - h.z), 0.05]); PAPER.setScore('60/10');
  klass(S, { you: { pose: 'table', face: 'worried', headYaw: -0.5, headPitch: 0.1, look: { x: -0.5, y: 0 } } }, ['k1', 'k2', 'k3']);
  return C(S, { p: [-1.85, 1.5, 2.6], p2: [-1.9, 1.5, 2.45], l: [-3.0, 1.38, 0.55], f: 34, exp: 1.05, dof: [0.006, 0.008] });
}, { trans: WHIP(-1) });
sfx('paper', at('c_teacher', null, 0.3), -27, { seed: 630 });

shot('c_marks', CL, (S, t) => {
  const hd = S.c('head', 2.6);
  const D = [-2.0, 0, -1.75];
  const w = t < hd ? null : walk(t, hd, hd + 2.0, D, [1.4, 0, 2.6], 10);
  CL.teacher.root.visible = true;
  CL.teacher.set({ pos: w ? w.pos : D, ry: w ? w.ry : Math.PI, T: S.T, walk: w && w.walk, pose: t < hd ? 'write' : 'hold', face: 'confused', lean: t < hd ? 0.25 : 0, headPitch: t < hd ? 0.5 : 0.1, look: { x: 0, y: t < hd ? 0.6 : 0 } });
  if (t < hd) place(CL.scene, PAPER, [-2.0, 0.795, -2.15], [-Math.PI / 2, 0, Math.PI + 0.1]);
  else { const h = handsAt(CL.teacher, -1, [0, 0.03, 0.04]); place(CL.scene, PAPER, [h.x, h.y, h.z], [-1.2, CL.teacher.root.rotation.y, 0, 'YXZ']); }
  PAPER.setScore('60/10');
  klass(S, { you: { pose: 'table', face: 'worried', headYaw: -0.6, look: { x: -0.6, y: 0 } } });
  return C(S, { p: [1.6, 1.8, -2.6], p2: [1.4, 1.75, -2.4], l: [-1.2, 0.95, -0.9], l2: [-0.4, 0.95, 0.6], f: 38 });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const hd = S.c('head', 2.6);
  for (let i = 0; i < 3; i++) { const p = (t - 0.3 - i * 0.6) / 0.3; if (p > 0 && t < hd) { ctx.save(); ctx.globalAlpha = clamp(p); ctx.strokeStyle = '#C9473A'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    const x = 760 + i * 170, y = 330; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x - 10, y + 36); ctx.lineTo(x + 50, y - 40); ctx.stroke(); ctx.restore(); } }
  if (t < hd) tag(ctx, 1480, 260, 'Marked 3 times', 'fact', tagIn(t, 1.6), { rot: 0.05 });
  else tag(ctx, 1480, 260, 'To the head teacher', 'problem', tagIn(t, hd + 0.2), { rot: 0.05 });
} });
for (let i = 0; i < 3; i++) sfx('scribble', at('c_marks', null, 0.3 + i * 0.6), -27, { seed: 640 + i, a: { d: 0.25 } });
for (let i = 0; i < 5; i++) sfx('footstep', at('c_marks', 'head', 0.2 + i * 0.38), -30, { seed: 650 + i, a: { surface: 'wood' } });

shot('c_mystery', CL, (S, t) => {
  const my = S.c('mystery', 2.3);
  klass(S, { you: { pose: 'table', face: 'smug', lids: 0.3, headYaw: Math.sin(t * 1.3) * 0.3, headPitch: -0.1, look: { x: Math.sin(t * 1.3) * 0.4, y: -0.2 } } });
  return C(S, { p: [0.05, 1.25, -0.55], p2: [0.05, 1.23, -0.7], l: [0.0, 1.0, 0.52], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const my = S.c('mystery', 2.3);
  F.sketch(ctx, 430, 380, 360, 400, -0.06, (t - 0.2) / 0.7, (c, w, h, k) => { c.save(); c.globalAlpha = clamp(k * 2); DOODLE.paper(c, 300, '60/10'); c.restore(); }, '60 out of 10?');
  ['?', '?', '?'].forEach((q, i) => { const p = (t - 0.8 - i * 0.2) / 0.3; if (p > 0) { ctx.save(); ctx.globalAlpha = clamp(p); ctx.font = '900 90px Nunito'; ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 8; ctx.textAlign = 'center';
    const x = 1350 + i * 130, y = 330 + (i % 2) * 60; ctx.strokeText(q, x, y); ctx.fillText(q, x, y); ctx.restore(); } });
  if (t > my) stamp(ctx, 1480, 560, 'MYSTERY', (t - my - 0.1) / 0.45, PAL.red, -0.1, 0.95);
} });
sfx('thump', at('c_mystery', 'mystery', 0.25), -23, { a: { f0: 130, f1: 60, d: 0.15 } });

shot('c_off', CL, (S, t) => {
  const nv = S.c('never', 2.0), off = 0.5;
  klass(S, { you: { pose: 'table', face: t < off + 0.3 ? 'determined' : 'happy', headPitch: 0.4, look: { x: 0, y: 0.5 }, sq: KF(t, [[nv, 1], [nv + 0.15, 1.04], [nv + 0.4, 1]]) } });
  paperOnDesk(t < off + 0.25 ? '60/10' : '6/10');
  return C(S, { p: [0.78, 1.42, 0.62], p2: [0.72, 1.38, 0.56], l: [0.03, 0.71, 0.1], f: 32, dof: [0.006, 0.008] });
}, { trans: DISS(0.25), grade: 'payoff', gamt: 0.2, over: (ctx, S, t) => {
  const nv = S.c('never', 2.0), off = 0.5;
  zNum(ctx, 1480, 300, '6', t < off + 0.35 ? 1 : 0, 1, { suffix: '/10', size: 110, width: 1, rot: 0.04, off: (t - off) / 0.35 });
  if (t > nv) tag(ctx, 1480, 470, 'Never looked so good', 'fact', tagIn(t, nv + 0.4), { rot: -0.04 });
} });
zoffsfx(at('c_off', null, 0.5), -24, 660);

// break: Theo leans on your desk
const THEO_D = [0.62, 0, 0.05];
const theoDesk = (S, o = {}) => { theoC.root.visible = true; theoC.set({ pos: THEO_D, ry: angTo(THEO_D, YS), T: S.T, pose: 'hips', face: 'happy', ...o }); };
shot('c_break', CL, (S, t) => {
  const sy = S.c('say_theo', 1.5), tk = talking(S, 'theo');
  const tu = E.io2(clamp((t - sy + 0.35) / 0.5));         // turns half towards camera as he speaks, so we see his face
  theoDesk(S, { ry: lerp(angTo(THEO_D, YS), angTo(THEO_D, [1.75, 0, 1.35]) - 0.35, tu), pose: t < sy ? 'hips' : 'point', face: tk ? 'laugh' : 'smug', talk: tk, headYaw: 0 });
  sit('you', S, { pose: 'table', face: 'neutral', headYaw: 0.5, headPitch: -0.1, look: { x: 0.5, y: -0.2 } });
  for (const k of ['k1', 'k5', 'k7']) sit(k, S, { pose: 'table', face: 'talk', talk: true, headYaw: 0.6 });
  return C(S, { p: [1.75, 1.4, 1.35], p2: [1.65, 1.38, 1.2], l: [0.3, 1.05, 0.25], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 360, 260, 'Break', 'time', tagIn(t, 0.3), { rot: -0.05 });
  think(ctx, theoC, (c, R) => { c.fillStyle = '#26324f'; rr(c, -R * 0.55, -R * 0.4, R * 1.1, R * 0.8, 8); c.fill(); c.fillStyle = '#E0A93A'; c.font = `900 ${R * 0.42}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('40', 0, R * 0.02); },
    (t - S.c('say_theo', 1.5)) / 0.4, { dx: 240, dy: -60, r: 100, ...grey });
} });
sfx('pop', at('c_break', 'say_theo', 0.1), -29, { seed: 670 });

shot('c_board', CL, (S, t) => {
  const fo = S.c('forty', 1.5), ad = S.c('add', 3.4);
  BOARD40.setDays(t < ad + 0.45 ? 40 : 400);
  return C(S, { p: [1.55, 1.75, -1.4], p2: [1.65, 1.74, -1.6], l: [2.2, 1.72, -3.22], f: 36, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const fo = S.c('forty', 1.5), ad = S.c('add', 3.4);
  BOARD40.updateMatrixWorld(true); const b = toScreen(worldOf(BOARD40, [0.0, -0.03, 0.02]));
  if (t > fo) ring(ctx, b.x, b.y, 300, 190, (t - fo) / 0.5);
  if (t > ad) zero(ctx, b.x + 190, b.y - 10, 220, (t - ad) / 0.5, { T: S.T, seed: 680, out: (t - ad - 0.45) / 0.35 });
  tag(ctx, 360, 260, 'Days till the holidays', 'time', tagIn(t, fo + 0.1), { rot: -0.05 });
} });
zsfx(at('c_board', 'add', 0.05), -21, 690);

shot('c_400', CL, (S, t) => {
  const bl = S.c('balloon', 3.4);
  BOARD40.setDays(400);
  const dfl = clamp((t - bl) / 1.4);
  theoC.root.visible = true;
  theoC.set({ pos: [1.25, 0, -1.55], ry: -0.3, T: S.T, pose: t < bl ? 'cheeks' : 'down', face: t < bl ? 'shocked' : 'sad', headPitch: lerp(-0.1, 0.22, E.io2(dfl)), sq: lerp(1, 0.86, E.io2(dfl)), lean: dfl * 0.15 });
  sit('you', S, { pose: 'table', face: 'worried', headYaw: 0.7, look: { x: 0.6, y: 0 } });
  return C(S, { p: [0.5, 1.02, 0.6], p2: [0.55, 1.02, 0.45], l: [1.35, 1.0, -1.9], f: 36, dof: [0.004, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const bl = S.c('balloon', 3.4);
  zNum(ctx, 430, 300, '40', 1, (t - 0.1) / 0.4, { size: 110, under: 'DAYS TO GO', rot: -0.04 });
  if (t > bl) { const h = headAt(theoC, [0.2, 0.1, 0]); ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = clamp(1 - (t - bl - 0.8) / 0.6);
    for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.4, r0 = 150 + ((t - bl) * 220 + i * 30) % 120; ctx.beginPath(); ctx.moveTo(h.x + Math.cos(a) * r0, h.y + Math.sin(a) * r0); ctx.lineTo(h.x + Math.cos(a) * (r0 + 50), h.y + Math.sin(a) * (r0 + 50)); ctx.stroke(); } ctx.restore(); }
} });
sfx('deflate', at('c_400', 'balloon', 0.15), -22, { a: { d: 1.3 } });

shot('c_lesson', CL, (S, t) => {
  BOARD40.setDays(400);
  CL.chalk('lesson', [['bigger', 150, 230]]);
  return C(S, { p: [0.8, 1.6, 0.6], p2: [0.85, 1.62, 0.2], l: [1.2, 1.6, -3.2], f: 38, dof: [0.012, 0.02] });
}, { trans: DISS(0.4), vig: 0.55, over: (ctx, S, t) => {
  const bg = S.c('bigger', 2.6);
  ctx.save(); ctx.globalAlpha = clamp(t / 0.4) * 0.35; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  F.bigNum(ctx, 960, 400, "A zero doesn't make things better.", (t - 0.2) / 0.5, PAL.ink, 64, -0.02);
  if (t > bg) F.bigNum(ctx, 960, 600, 'It just makes them BIGGER.', (t - bg) / 0.5, '#C9473A', 78, 0.02);
} });
sfx('thump', at('c_lesson', 'bigger', 0.15), -22, { a: { f0: 120, f1: 55, d: 0.2 } });

// ======================================================================= LUNCH
const CHIPS = PR.chipsPile(1000, 0.745); CA.scene.add(CHIPS);
const caReset = CA.reset; CA.reset = () => { caReset(); CHIPS.visible = false; };
const CHIP_T = [-0.35, 0.752, 0.1];
const CSEATS = [['k1', [-0.95, 0.06, -0.42], 0], ['k2', [0.25, 0.06, -0.42], 0], ['k3', [0.85, 0.06, -0.42], 0],
  ['k8', [-1.2, 0.06, -2.52], 0], ['k9', [-0.6, 0.06, -2.52], 0], ['k10', [0.0, 0.06, -2.52], 0], ['k11', [0.6, 0.06, -2.52], 0],
  ['k12', [-0.9, 0.06, -1.28], Math.PI], ['k13', [-0.1, 0.06, -1.28], Math.PI], ['k14', [2.0, 0.06, -1.78], -0.08], ['k15', [2.6, 0.06, -1.82], -0.08], ['k16', [3.2, 0.06, -1.86], -0.08]];
function crowd(S, o = {}) {
  CSEATS.forEach(([k, p, ry], i) => { const P = CA[k]; if (!P) return; P.root.visible = true;
    const yaw = o.lookAt ? yawTo(p, ry, o.lookAt, 1.4) : Math.sin(S.T * 0.7 + i) * 0.3;
    P.set({ pos: p, ry, seated: true, T: S.T + i * 1.3, pose: 'table', face: o.face || (i % 3 ? 'talk' : 'happy'), talk: !o.lookAt && i % 2 === 0, headYaw: yaw }); });
}
const youC = (S, o = {}) => { CA.you.root.visible = true; CA.you.set({ pos: CANTEEN_SEAT(-0.35), ry: 0, seated: true, T: S.T, pose: 'table', face: 'neutral', headPitch: 0.35, look: { x: 0, y: 0.4 }, ...o }); };
const theoCa = (S, o = {}) => { CA.theo.root.visible = true; CA.theo.set({ pos: CANTEEN_SEAT(0.3), ry: -0.15, seated: true, T: S.T, pose: 'table', face: 'happy', ...o }); };

shot('l_chips', CA, (S, t) => {
  const hu = S.c('hundred', 2.2), th = S.c('thousand', 4.6);
  const n = t < hu ? 10 : t < th ? Math.round(lerp(10, 100, E.out2(clamp((t - hu) / 0.6)))) : Math.round(lerp(100, 1000, E.out2(clamp((t - th) / 0.8))));
  place(CA.scene, CHIPS, CHIP_T, [0, 0, 0]); CHIPS.setCount(n, t < th ? 0.15 : lerp(0.15, 0.35, clamp((t - th) / 0.8)));
  youC(S, { face: t < hu ? 'neutral' : t < th ? 'happy' : 'surprised' });
  theoCa(S, { face: t < th ? 'happy' : 'shocked', headYaw: -0.6, headPitch: 0.3 });
  crowd(S);
  return C(S, { p: [-0.1, 1.35, 1.05], p2: [-0.05, 1.5, 1.35], l: [-0.35, 0.78, 0.05], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const hu = S.c('hundred', 2.2), th = S.c('thousand', 4.6);
  tag(ctx, 360, 260, 'Lunch', 'time', tagIn(t, 0.3), { rot: -0.05 });
  zNum(ctx, 1480, 300, '10', t < th ? 1 : 2, (t - 0.3) / 0.4, { size: 100, width: 2, under: 'CHIPS', rot: 0.04, pNew: t < hu ? 0 : t < th ? (t - hu) / 0.5 : (t - th) / 0.5 });
} });
zsfx(at('l_chips', 'hundred', 0), -23, 700); zsfx(at('l_chips', 'thousand', 0), -22, 701);
for (let i = 0; i < 10; i++) sfx('rustle', at('l_chips', 'thousand', 0.1 + i * 0.07), -32, { seed: 710 + i, a: { d: 0.15 } });

shot('l_slide', CA, (S, t) => {
  const tb = S.c('table', 1.6), fl = S.c('floor', 2.8), sg = S.c('sighs', 4.6), wo = S.c('worse', 6.4);
  place(CA.scene, CHIPS, CHIP_T, [0, 0, 0]); CHIPS.setCount(1000, lerp(0.35, 1, E.out2(clamp((t - 0.1) / (fl + 0.3)))));
  youC(S, { face: 'shocked', pose: 'cheeks', headPitch: 0.3 });
  theoCa(S, { face: 'laugh', headYaw: -0.6, pose: 'cheeks' });
  crowd(S, { lookAt: [-0.35, 0.8, 0.1], face: 'surprised' });
  const LP = [-1.35, 0, 1.0];
  CA.lady.root.visible = true; CA.lady.set({ pos: LP, ry: angTo(LP, CHIP_T), T: S.T, pose: t > sg ? 'hips' : 'hold', face: t < sg ? 'neutral' : 'sleepy', lids: t > sg ? 0.5 : undefined,
    headPitch: 0.35, look: { x: 0, y: 0.5 }, sq: KF(t, [[sg, 1], [sg + 0.3, 1.04], [sg + 0.9, 0.96], [sg + 1.3, 1]]) });
  if (t < sg - 0.3) return C(S, { p: [0.35, 0.95, 1.4], p2: [0.45, 0.6, 1.5], l: [-0.35, 0.7, 0.2], l2: [-0.3, 0.2, 0.6], f: 38, t1: sg - 0.3 });
  return C(S, { p: [0.4, 1.45, 2.3], p2: [0.3, 1.42, 2.15], l: [-1.2, 1.1, 0.9], f: 36, t0: sg - 0.3, dof: [0.004, 0.006] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const tb = S.c('table', 1.6), fl = S.c('floor', 2.8), sg = S.c('sighs', 4.6), wo = S.c('worse', 6.4);
  if (t > sg) think(ctx, CA.lady, '...', (t - sg) / 0.4, { dx: 220, dy: -60, r: 80, size: 70 });
  if (t > wo) tag(ctx, 1460, 300, "She's seen worse", 'fact', tagIn(t, wo + 0.1), { rot: 0.05 });
} });
for (let i = 0; i < 14; i++) sfx('rustle', at('l_slide', null, 0.1 + i * 0.2), -31, { seed: 720 + i, a: { d: 0.2 } });
sfx('rustle', at('l_slide', 'floor', 0.1), -26, { seed: 740, a: { d: 0.8 } });

shot('l_sick', CA, (S, t) => {
  const af = S.c('after', 1.4);
  place(CA.scene, CHIPS, CHIP_T, [0, 0, 0]); CHIPS.setCount(940, 1);
  youC(S, { face: 'worried', pose: t < af ? 'table' : 'hug', lids: 0.35, headPitch: 0.2, headRoll: Math.sin(t * 1.5) * 0.08, sq: 1 + Math.sin(t * 2) * 0.015 });
  theoCa(S, { face: 'neutral', headYaw: -0.7 });
  return C(S, { p: [-0.4, 1.25, 0.85], p2: [-0.38, 1.22, 0.72], l: [-0.35, 1.05, -0.42], f: 34, exp: 0.95, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const af = S.c('after', 1.4);
  tag(ctx, 360, 260, 'Eaten: about 60', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  const h = headAt(CA.you, [0.18, 0.1, 0.1]); F.ICON.sweat && (() => { ctx.save(); ctx.translate(h.x + 60, h.y - 30 + ((t * 40) % 30)); F.ICON.sweat(ctx, 60); ctx.restore(); })();
  if (t > af) tag(ctx, 1460, 300, 'Sick all afternoon', 'problem', tagIn(t, af + 0.1), { rot: 0.05 });
} });
sfx('thump', at('l_sick', null, 0.3), -30, { a: { f0: 70, f1: 50, d: 0.3 } });
