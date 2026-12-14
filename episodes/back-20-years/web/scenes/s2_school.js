// SCHOOL: maths, Theo's phone, the family computer, Christmas Day.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, talking, walk } from '../common.js';
import { CL, CA, LV, DESK_SEAT, CANTEEN_SEAT, SOFA_SEAT } from './world.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

// ---------------------------------------------------------------- classroom staging
const KIDS = [['k1', 0, 0], ['k2', 0, 2], ['k3', 1, 0], ['k4', 1, 2], ['k5', 2, 1]];
function classroom(S, t, o = {}) {
  CL.chalk('frac', [['1/3  +  1/4  =  ?', 150, 220]]);
  KIDS.forEach(([k, r, c], i) => {
    const P = CL[k]; P.root.visible = true;
    P.set({ pos: DESK_SEAT(r, c), ry: Math.PI, seated: true, T: S.T + i, pose: i % 2 ? 'write' : 'table', face: o.kidFace || (i % 3 ? 'neutral' : 'sleepy'),
      headPitch: o.kidLook ? 0 : 0.3, headYaw: o.kidLook ? o.kidLook(i) : 0, look: { x: 0, y: o.kidLook ? 0 : 0.5 } });
  });
  CL.you.root.visible = true;
  CL.you.set({ pos: DESK_SEAT(1, 1), ry: Math.PI, seated: true, T: S.T, pose: o.youPose || 'table', face: o.youFace || 'worried', headPitch: o.youPitch ?? 0.05, look: o.youLook || { x: 0, y: 0 }, sq: o.youSq || 1, lids: o.lids });
  const tp = [-0.85, 0, -2.55];
  CL.teacher.root.visible = true;
  CL.teacher.set({ pos: tp, ry: o.teachRy ?? 0.35, T: S.T, pose: o.teachPose || 'point', face: o.teachFace || 'neutral', talk: !!o.teachTalk, look: { x: 0.2, y: 0 } });
}

shot('s_school', CL, (S, t) => {
  classroom(S, t, { teachPose: t < 1.2 ? 'present' : 'point', teachRy: t < 1.2 ? Math.PI - 0.3 : 0.35, youFace: t < 1.0 ? 'confused' : 'worried', youPose: 'think' });
  return C(S, { p: [2.75, 2.25, 2.9], p2: [2.3, 2.05, 2.35], l: [-0.1, 0.95, -0.9], f: 44, f2: 40 });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 250, 'School', 'problem', tagIn(t, 0.5), { rot: -0.05 }) });

shot('s_maths', CL, (S, t) => {
  classroom(S, t, { teachTalk: t > 0.3 && t < 2.6, teachFace: 'talk', youFace: t < 1.6 ? 'neutral' : 'surprised', youLook: { x: -0.1, y: 0.05 } });
  return C(S, { p: [0.75, 1.62, 1.35], p2: [0.7, 1.58, 1.15], l: [-0.45, 1.3, -2.9], f: 38, f2: 34, dof: [0.006, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const b = toScreen([0.3, 1.62, -3.2]); ring(ctx, b.x, b.y, 300, 95, (t - 1.7) / 0.6);
  tag(ctx, 1460, 250, 'Maths', 'fact', tagIn(t, 0.4), { rot: 0.05 });
} });
sfx('click', atW('s_maths', 'fractions', 0, 0.1), -26, { a: { f: 1800, d: 0.03 } });

shot('s_blank', CL, (S, t) => {
  const id = S.c('idea', 2.28);
  classroom(S, t, { youFace: t < id ? 'confused' : 'worried', youPitch: -0.05, youSq: KF(t, [[id, 1], [id + 0.1, 0.92], [id + 0.3, 1.04], [id + 0.5, 1]]),
    youLook: t < id ? { x: 0.3, y: -0.3 } : { x: 0, y: 0 }, teachPose: 'cross', teachFace: 'smug' });
  return C(S, { p: [0.08, 1.06, -0.8], p2: [0.06, 1.04, -0.62], l: [0, 0.98, 0.52], f: 34, f2: 31, dof: [0.012, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const id = S.c('idea', 2.28);
  tag(ctx, 330, 250, 'Age 32 inside', 'time', tagIn(t, 0.5), { rot: -0.05 });
  F.thought(ctx, 1440, 300, t < id ? '1/3 + 1/4' : '???', clamp((t - 0.9) / 0.5), { size: t < id ? 58 : 80, r: 150 });
} });
sfx('pop', at('s_blank', null, 0.95), -24);
sfx('pop', at('s_blank', 'idea'), -22, { a: { f0: 700, f1: 380, d: 0.09 } });

// ---------------------------------------------------------------- canteen: Theo's new phone
const YOUSEAT = CANTEEN_SEAT(-0.3), THEOSEAT = CANTEEN_SEAT(0.32);
function canteenKids(S) {
  [['k1', [-0.75, 0.06, -2.52], 0], ['k2', [0.45, 0.06, -2.52], 0], ['k3', [-0.4, 0.06, -1.28], Math.PI], ['k4', [-0.95, 0.06, -0.42], 0], ['k5', [1.95, 0.06, -2.52], 0]].forEach(([k, p, ry], i) => {
    const P = CA[k]; P.root.visible = true; P.set({ pos: p, ry, seated: true, T: S.T + i * 1.3, pose: 'table', face: i % 2 ? 'happy' : 'talk', talk: i % 2 === 0, headYaw: Math.sin(S.T * 0.7 + i) * 0.3 });
  });
}
// the flip phone in a hand, screen facing direction `ry` (world), tilted back by `tilt`
function flipIn(P, k, o = {}) {
  const h = worldOf(P.arms[1].hand, [0, 0, 0]);
  place(CA.scene, CA.flip, [h.x + (o.dx || 0), h.y + (o.dy ?? -0.02), h.z + (o.dz ?? 0.02)], [-(o.tilt ?? 0.25), o.ry ?? 0, 0, 'YXZ']);
  CA.flip.open(k);
  return CA.flip;
}
shot('s_theo', CA, (S, t) => {
  const ph = S.c('phone', 1.94);
  canteenKids(S);
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0, seated: true, T: S.T, pose: 'table', face: t < ph + 0.2 ? 'neutral' : 'surprised', headYaw: t > ph ? 0.55 : 0.15, look: { x: t > ph ? 0.6 : 0.2, y: 0 }, lean: t > ph ? 0.08 : 0 });
  CA.theo.root.visible = true;
  const up = E.outBack(clamp((t - ph + 0.25) / 0.45));
  CA.theo.set({ pos: THEOSEAT, ry: -0.25, seated: true, T: S.T, pose: up > 0.02 ? 'phone' : 'table', face: t < ph ? 'smug' : 'laugh', look: { x: -0.3, y: 0 }, headYaw: -0.3, sq: KF(t, [[ph, 1], [ph + 0.12, 1.08], [ph + 0.35, 1]]) });
  if (up > 0.02) flipIn(CA.theo, 0, { ry: -0.2, tilt: -0.1, dy: 0.0, dz: 0.04 }); else CA.flip.visible = false;
  return C(S, { p: [0.15, 1.18, 2.25], p2: [0.1, 1.15, 1.95], l: [0.05, 1.0, -0.2], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => { tag(ctx, 1470, 240, 'Theo', 'fact', tagIn(t, 0.4), { rot: 0.05 }); tag(ctx, 380, 250, 'Lunch', 'time', tagIn(t, 0.2), { rot: -0.05 }); } });
sfx('rustle', at('s_theo', 'phone', -0.25), -24, { a: { d: 0.35 } });

const homeScreen = (x, w, h) => { x.fillStyle = '#b8d0e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.font = '700 44px "Courier Prime"'; x.textAlign = 'center'; x.fillText('12:41', w / 2, 90); x.font = '700 20px Inter'; x.fillText('MENU', w / 2, h - 20); x.fillStyle = '#4F86C6'; x.fillRect(20, 112, w - 40, 6); };
shot('s_flip', CA, (S, t) => {
  const sn = S.c('snake', 1.84);
  canteenKids(S);
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0.4, seated: true, T: S.T, pose: 'table', face: t < sn ? 'surprised' : 'happy', headYaw: 0.4, look: { x: 0.6, y: -0.2 } });
  CA.theo.root.visible = true; CA.theo.set({ pos: THEOSEAT, ry: -0.25, seated: true, T: S.T, pose: 'present', pose2: 'phone', mix: 0.35, face: 'smug', headYaw: -0.3, look: { x: -0.3, y: 0 } });
  const k = E.outBack(clamp((t - 0.35) / 0.4));
  const ph = flipIn(CA.theo, k, { ry: -0.4, tilt: 0.1 });
  ph.screen(t < sn ? 'home' : 'snake' + Math.floor((t - sn) * 7), t < sn ? homeScreen : PR.snakeScreen(Math.floor((t - sn) * 7)));
  const c = ph.localToWorld(V([0, 0.1, 0])), n = ph.localToWorld(V([0, 0.1, 1])).sub(c).normalize();
  const d = lerp(0.42, 0.3, E.io2(clamp(t / S.dur)));
  return C(S, { p: [c.x + n.x * d + 0.04, c.y + n.y * d + 0.03, c.z + n.z * d], l: [c.x, c.y, c.z], f: 34, dof: [0.006, 0.012], kick: [0.55, 4, 0.25] });
}, { trans: DISS(0.25), vig: 0.45, over: (ctx, S, t) => tag(ctx, 1450, 260, 'Snake', 'fact', tagIn(t, S.c('snake', 1.84) + 0.2), { rot: 0.05 }) });
sfx('click', at('s_flip', null, 0.5), -18, { a: { f: 1500, d: 0.04, noise: 0.6 } });
for (let i = 0; i < 6; i++) sfx('beep', at('s_flip', 'snake', 0.1 + i * 0.28), -30, { a: { f: 1800 + (i % 3) * 300, d: 0.05 } });

// "hello" on a keypad: 4-4, 3-3, 5-5-5, 5-5-5, 6-6-6 = 13 presses
const PRESS = [['g', 'h'], ['d', 'e'], ['j', 'k', 'l'], ['j', 'k', 'l'], ['m', 'n', 'o']];
const pressText = (n) => { let s = '', k = n; for (const seq of PRESS) { if (k <= 0) break; const m = Math.min(k, seq.length); s += seq[m - 1]; k -= m; } return s; };
const T0 = 0.55, RATE = 0.235;
const thumb = (() => { const g = new THREE.Group(); const h = W3.sph(0.021, W3.glossBlack, 20, 16); h.scale.set(1, 0.8, 1.3); g.add(h);
  const sl = W3.shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 12), W3.mat('#D8432F', 0.9))); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, -0.1); g.add(sl);
  g.visible = false; CA.scene.add(g); return g; })();
const caReset = CA.reset; CA.reset = () => { caReset(); thumb.visible = false; };
const KEYPOS = [[0, 1], [-1, 1], [1, 1], [1, 1], [-1, 2], [-1, 2]];
shot('s_text', CA, (S, t) => {
  canteenKids(S);
  const n = clamp(Math.floor((t - T0) / RATE) + 1, 0, 13);
  const P = [-0.3, 0.9, 0.08], cam = [-0.25, 1.22, -0.2];
  place(CA.scene, CA.flip, P); CA.flip.lookAt(cam[0], cam[1], cam[2]); CA.flip.rotateX(-0.25); CA.flip.open(1);
  CA.flip.screen('txt' + n, PR.textScreen(pressText(n), n));
  // thumb on the key being pressed (4, 3, 5, 5, 6)
  let k = n, key = 0; for (let i = 0; i < 5 && k > PRESS[i].length; i++) { k -= PRESS[i].length; key = i + 1; }
  const kp = [[0, 1], [-1, 1], [1, 1], [1, 1], [-1, 2]][Math.min(4, key)], ph = ((t - T0) / RATE) % 1, dip = t > T0 && n < 13 ? Math.max(0, Math.sin(ph * Math.PI)) * 0.008 : 0;
  const tp = CA.flip.localToWorld(V([kp[0] * 0.013, 0.05 - kp[1] * 0.012, 0.022 - dip]));
  thumb.visible = true; thumb.position.copy(tp); const bk = CA.flip.localToWorld(V([0.08, -0.1, 0.05])); thumb.lookAt(2 * tp.x - bk.x, 2 * tp.y - bk.y, 2 * tp.z - bk.z);
  const lc = CA.flip.localToWorld(V([0, 0.095, 0]));
  return C(S, { p: cam, p2: [cam[0] + 0.01, cam[1] - 0.03, cam[2] + 0.03], l: [lc.x, lc.y, lc.z], f: 23, dof: [0.008, 0.012], amp: 0.6 });
}, { trans: WHIP(-1), vig: 0.45, over: (ctx, S, t) => {
  const n = clamp(Math.floor((t - T0) / RATE) + 1, 0, 13);
  F.tally(ctx, 1300, 160, n, clamp(t / 0.3));
  F.bigNum(ctx, 1500, 420, '13', (t - S.w('thirteen', 0, 3.6)) / 0.5, PAL.red, 110, 0.05);
  tag(ctx, 330, 240, '"hello"', 'fact', tagIn(t, S.c('presses', 1.73)), { rot: -0.05 });
} });
for (let i = 0; i < 13; i++) sfx('click', at('s_text', null, T0 + i * RATE), -27, { a: { f: 3200, d: 0.012 }, seed: 70 + i });

// ---------------------------------------------------------------- the family computer
const PCSEAT = [2.34, 0.11, -1.6];
const bootScreen = (k) => (x, w, h) => {
  x.fillStyle = '#0d1a2e'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fb8d8'; x.font = `700 ${h * 0.09}px Inter`; x.textAlign = 'center'; x.fillText('Starting up...', w / 2, h * 0.42);
  x.strokeStyle = '#9fb8d8'; x.lineWidth = 4; x.strokeRect(w * 0.2, h * 0.55, w * 0.6, h * 0.08); x.fillStyle = '#4F86C6'; x.fillRect(w * 0.2 + 4, h * 0.55 + 4, (w * 0.6 - 8) * k, h * 0.08 - 8);
};
const videoScreen = (k) => (x, w, h) => {
  x.fillStyle = '#e8ecf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h * 0.1);
  x.fillStyle = '#1a1d22'; x.fillRect(w * 0.08, h * 0.16, w * 0.6, h * 0.5);
  x.fillStyle = '#E0A93A'; x.beginPath(); x.arc(w * 0.38, h * 0.41, h * 0.12, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.36, h * 0.35); x.lineTo(w * 0.36, h * 0.47); x.lineTo(w * 0.42, h * 0.41); x.fill();
  x.fillStyle = '#9aa3ad'; x.fillRect(w * 0.08, h * 0.7, w * 0.6, h * 0.02); x.fillStyle = '#C8643C'; x.fillRect(w * 0.08, h * 0.7, w * 0.6 * k, h * 0.02);
  for (let i = 0; i < 4; i++) { x.fillStyle = ['#8FB39A', '#C8643C', '#4F86C6', '#E0A93A'][i]; x.fillRect(w * 0.73, h * (0.16 + i * 0.13), w * 0.2, h * 0.1); }
};
function pcScene(S, t, o = {}) {
  LV.mood('eve'); LV.pcLight.intensity = 0.6;
  LV.you.root.visible = true; LV.you.set({ pos: PCSEAT, ry: angTo(PCSEAT, [2.1, 0, -2.2]), seated: true, T: S.T, pose: o.pose || 'type', face: o.face || 'neutral', headPitch: -0.05, lids: o.lids, look: { x: 0, y: 0 } });
}
shot('s_pc', LV, (S, t) => {
  const fc = S.c('four', 1.8);
  const k = clamp(t / (S.dur + 6));
  pcScene(S, t, { pose: t < 1.2 ? 'type' : 'think', face: t < 1.2 ? 'neutral' : 'sleepy', lids: t > fc ? 0.55 : undefined });
  LV.monitor.screen('boot' + Math.floor(k * 30), bootScreen(k));
  return C(S, { p: [1.3, 1.25, -1.05], p2: [1.4, 1.22, -1.18], l: [2.1, 0.98, -2.05], f: 38, f2: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const fc = S.c('four', 1.8), m = clamp((t - fc + 0.6) / 1.4);
  F.bigNum(ctx, 1480, 300, `${Math.floor(m * 4)}:${String(Math.floor((m * 240) % 60)).padStart(2, '0')}`, (t - fc + 0.6) / 0.4, PAL.ink, 100, 0.04);
  tag(ctx, 360, 240, 'Home', 'time', tagIn(t, 0.3), { rot: -0.05 });
} });
sfx('beep', at('s_pc', null, 0.3), -26, { a: { f: 900, d: 0.25 } });

shot('s_yt', LV, (S, t) => {
  const gc = S.c('google', 2.81);
  pcScene(S, t, { pose: 'type', face: t < gc ? 'happy' : 'smug' });
  LV.monitor.screen('vid' + Math.floor(t * 4), videoScreen(clamp(t / S.dur)));
  return C(S, { p: [1.62, 1.16, -1.72], p2: [1.7, 1.12, -1.8], l: [2.1, 1.0, -2.08], f: 34, f2: 30, dof: [0.006, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  tag(ctx, 360, 250, 'Not even 2 years old', 'time', tagIn(t, 0.7), { rot: -0.05 });
} });
window.FACTS.push({ s: at('s_yt', 'price', -0.1), e: START('s_crazy') + 1.6, big: '$1.65 BILLION', line: 'Paid in stock for a video site that was 20 months old.', src: 'Oct 9, 2006 announcement', x: 1350, y: 560, w: 640, h: 330 });
sfx('paper', at('s_yt', 'price', -0.05), -20); sfx('thump', at('s_yt', 'price', 0.18), -22, { a: { f0: 160, f1: 80, d: 0.12 } });

shot('s_crazy', LV, (S, t) => {
  LV.tvLight.intensity = 1.4;
  LV.tv.screen('news', (x, w, h) => { x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8643C'; x.fillRect(0, h * 0.72, w, h * 0.16); x.fillStyle = '#fff'; x.font = `900 ${h * 0.11}px Montserrat`; x.fillText('$1.65bn?!', w * 0.06, h * 0.84); x.fillStyle = '#9fb8d8'; x.beginPath(); x.arc(w * 0.5, h * 0.38, h * 0.18, 0, TAU); x.fill(); x.fillRect(w * 0.38, h * 0.5, w * 0.24, h * 0.22); });
  LV.mum.root.visible = true; LV.mum.set({ pos: SOFA_SEAT(0.3), ry: -Math.PI / 2, seated: true, T: S.T, pose: t > 0.5 ? 'shrug' : 'relax', face: t > 0.5 ? 'laugh' : 'smug', sq: 1 + Math.max(0, Math.sin(S.T * 18)) * 0.025 * clamp(t - 0.5), headRoll: 0.1 });
  LV.nana.root.visible = true; LV.nana.set({ pos: SOFA_SEAT(-0.7), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'confused', headYaw: 0.2 });
  return C(S, { p: [-1.9, 1.15, 0.5], p2: [-1.75, 1.12, 0.35], l: [1.0, 0.95, -0.15], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 1460, 250, 'Crazy!', 'problem', tagIn(t, 0.6), { rot: 0.05 }) });

// ---------------------------------------------------------------- Christmas Day
const GUESS = [['Socks', 0], ['Jumper', 2], ['More socks', 4], ['Board game', 1]];
const HELD = PR.present(0.26, 0.18, 0.22, '#C9473A'); LV.scene.add(HELD);
const lvReset = LV.reset; LV.reset = () => { lvReset(); HELD.visible = false; };
shot('s_xmas', LV, (S, t) => {
  const ev = S.c('every', 1.84), ac = S.c('act', 3.85);
  LV.tree.visible = true; LV.presents.visible = true; LV.presents.position.set(0.55, 0, 0.95); LV.mood('day'); LV.rig.fills[2].intensity = 1.2;
  const n = t < ac ? 0 : clamp(Math.floor((t - ac) / 0.24) + 1, 0, 11), ph = t < ac ? 0 : ((t - ac) / 0.24) % 1;
  const pos = [-1.4, 0, -1.2];
  LV.you.root.visible = true;
  LV.you.set({ pos, ry: t < ac - 0.3 ? 0.15 : angTo(pos, [0.6, 0, 0.6]), T: S.T, pose: t < ac ? 'think' : ph < 0.5 ? 'cheer' : 'hold', pose2: 'hold', mix: t < ac ? 0 : 0.4,
    face: t < ev ? 'happy' : t < ac ? 'smug' : ph < 0.5 ? 'surprised' : 'shocked', sq: t < ac ? 1 : 1 + Math.sin(ph * Math.PI) * 0.06, look: { x: 0, y: t < ac ? 0.45 : 0 }, headPitch: t < ac ? 0.3 : 0 });
  HELD.visible = t > ac - 0.3; if (HELD.visible) { const h = worldOf(LV.you.arms[1].hand); place(LV.scene, HELD, [h.x - 0.1, h.y - 0.05, h.z], [0, n * 0.6, 0]); }
  LV.mum.root.visible = true; LV.mum.set({ pos: SOFA_SEAT(-0.5), ry: -Math.PI / 2 + 0.3, seated: true, T: S.T, pose: t > ac ? 'cheer' : 'relax', face: 'happy' });
  LV.nana.root.visible = true; LV.nana.set({ pos: SOFA_SEAT(0.55), ry: -Math.PI / 2 + 0.2, seated: true, T: S.T + 2, pose: t > ac ? 'hips' : 'relax', face: t > ac + 1.4 ? 'smug' : 'happy', headRoll: 0.1 });
  return CK(S, [[0, { p: [-0.55, 1.3, 1.35], l: [-1.4, 0.7, -0.85], f: 40 }], [ac - 0.2, { p: [-0.65, 1.25, 1.1], l: [-1.4, 0.72, -0.9], f: 36 }], [ac + 0.4, { p: [-0.2, 1.5, 2.3], l: [-0.4, 0.8, -0.6], f: 48 }]], { dof: [0.006, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  const ev = S.c('every', 1.84), ac = S.c('act', 3.85);
  tag(ctx, 330, 230, 'Christmas Day', 'time', tagIn(t, 0.3), { rot: -0.05 });
  if (t < ac + 0.1) GUESS.forEach(([s, i], j) => { const p = LV.presents.children[i].getWorldPosition(V([0, 0, 0])); const q = toScreen([p.x, p.y + 0.3, p.z]); tag(ctx, q.x + 30 + j * 10, Math.min(q.y - 150, 640) - (j % 2) * 75, s, 'fact', tagIn(t, ev + 0.15 + j * 0.3), { rot: (j % 2 ? 1 : -1) * 0.06, size: 24 }); });
  const n = t < ac ? 0 : clamp(Math.floor((t - ac) / 0.24) + 1, 0, 11);
  if (n) F.tally(ctx, 230, 330, n);
  F.bigNum(ctx, 600, 560, 'x11', (t - S.w('eleven', 0, ac + 2.2)) / 0.4, PAL.red, 100, 0.05);
} });
for (let i = 0; i < 11; i++) sfx(i % 2 ? 'paper' : 'rustle', at('s_xmas', 'act', i * 0.24), -27, { seed: 90 + i, a: i % 2 ? { d: 0.15 } : { d: 0.2 } });
