// THE PHONE: the secret, the stage (anonymous silhouette, generic phone), Theo finds out, the kid who knows things.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { CA, ST, LV, CANTEEN_SEAT, SOFA_SEAT } from './world.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

const YOUSEAT = CANTEEN_SEAT(-0.3), THEOSEAT = CANTEEN_SEAT(0.32);
function kidsAround(S, o = {}) {
  [['k1', [-0.75, 0.06, -2.52], 0], ['k2', [0.45, 0.06, -2.52], 0], ['k3', [-0.4, 0.06, -1.28], Math.PI], ['k4', [-1.05, 0.06, -0.42], 0], ['k5', [1.95, 0.06, -2.52], 0]].forEach(([k, p, ry], i) => {
    const P = CA[k]; P.root.visible = true;
    const look = o.look ? yawTo(p, ry, YOUSEAT) * o.look : Math.sin(S.T * 0.7 + i) * 0.3;
    P.set({ pos: p, ry, seated: true, T: S.T + i * 1.3, pose: 'table', face: o.face || (i % 2 ? 'happy' : 'talk'), talk: !o.look && i % 2 === 0, headYaw: look });
  });
}
const flipAt = (P, o = {}) => { const h = worldOf(P.arms[1].hand); place(CA.scene, CA.flip, [h.x, h.y + (o.dy ?? 0), h.z + (o.dz ?? 0.04)], [o.tilt ?? -0.1, o.ry ?? -0.2, 0, 'YXZ']); CA.flip.open(o.open ?? 1); return CA.flip; };

// ---------------------------------------------------------------- the secret
shot('i_tell', CA, (S, t) => {
  kidsAround(S);
  const yt = talking(S, 'you');
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0.55, seated: true, T: S.T, pose: t > 0.4 ? 'ear' : 'table', face: yt ? 'talk' : 'smug', talk: yt, lean: 0.12, headYaw: 0.2, look: { x: 0.5, y: 0 } });
  CA.theo.root.visible = true; CA.theo.set({ pos: THEOSEAT, ry: -0.15, seated: true, T: S.T, pose: 'table', face: t < S.c('phone', 4.75) ? 'confused' : 'surprised', headYaw: -0.45, headRoll: -0.1, look: { x: -0.4, y: 0 } });
  return C(S, { p: [0.05, 1.08, 1.25], p2: [0.02, 1.06, 1.05], l: [0.01, 0.98, -0.42], f: 30, dof: [0.01, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'A secret', 'fact', tagIn(t, 0.6), { rot: -0.05 }) });

shot('i_glass', CA, (S, t) => {
  kidsAround(S);
  const yt = talking(S, 'you');
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0.45, seated: true, T: S.T, pose: 'present', pose2: 'hold', mix: 0.6, face: yt ? 'talk' : 'smug', talk: yt, headYaw: 0.15, look: { x: 0.4, y: 0 } });
  CA.theo.root.visible = true; CA.theo.set({ pos: THEOSEAT, ry: -0.15, seated: true, T: S.T, pose: 'cross', face: 'confused', headYaw: -0.45, look: { x: -0.4, y: 0 } });
  return C(S, { p: [-0.35, 1.08, 1.15], p2: [-0.3, 1.06, 1.0], l: [-0.1, 0.98, -0.42], f: 32, dof: [0.01, 0.012] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  F.sketch(ctx, 1450, 520, 360, 460, 0.04, (t - 0.1) / 2.6, F.DRAW.slab, 'no keys!');
  tag(ctx, 1190, 860, 'One button', 'fact', tagIn(t, S.c('button', 1.59)), { rot: -0.04 });
  tag(ctx, 1640, 250, 'Glass screen', 'fact', tagIn(t, S.c('glass', 2.45)), { rot: 0.05 });
} });
for (let i = 0; i < 5; i++) sfx('scribble', at('i_glass', null, 0.35 + i * 0.42), -27, { seed: 140 + i });

shot('i_snake', CA, (S, t) => {
  kidsAround(S);
  const th = talking(S, 'theo');
  CA.theo.root.visible = true; CA.theo.set({ pos: THEOSEAT, ry: -0.35, seated: true, T: S.T, pose: 'phone', face: th ? 'talk' : 'confused', talk: th, headYaw: -0.2, look: { x: -0.4, y: 0 } });
  const ph = flipAt(CA.theo, { ry: -0.5, tilt: -0.1 }); ph.screen('snake' + Math.floor(t * 6), PR.snakeScreen(Math.floor(t * 6)));
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0.45, seated: true, T: S.T, pose: 'table', face: t < 2.2 ? 'neutral' : 'confused', headYaw: 0.25, look: { x: 0.5, y: 0 } });
  return C(S, { p: [0.62, 1.06, 0.8], p2: [0.58, 1.04, 0.68], l: [0.3, 0.96, -0.42], f: 32, dof: [0.01, 0.012] });
}, { trans: WHIP(-1) });
for (let i = 0; i < 4; i++) sfx('beep', at('i_snake', null, 0.2 + i * 0.3), -32, { a: { f: 1900 + (i % 2) * 300, d: 0.05 } });

// ---------------------------------------------------------------- the stage
let stageKey = '';
function stageScreen(mode) {
  if (mode === stageKey) return; stageKey = mode;
  if (mode === 'glow') { ST.screen.draw('glow0', ST.screen.__glow || (() => {})); }
  if (mode === 'dark') ST.screen.draw('dark', (x, w, h) => { x.fillStyle = rg(x, w / 2, h / 2, 0, w * 0.6, [[0, '#141a26'], [1, '#05070d']]); x.fillRect(0, 0, w, h); });
  if (mode === 'june') ST.screen.draw('june', (x, w, h) => { x.fillStyle = rg(x, w / 2, h / 2, 0, w * 0.6, [[0, '#3a4e78'], [1, '#05070d']]); x.fillRect(0, 0, w, h); x.fillStyle = '#f3f6fb'; x.font = '900 120px Montserrat'; x.textAlign = 'center'; x.fillText('JUNE', w / 2, h * 0.5); x.font = '700 46px Montserrat'; x.fillStyle = '#9fb8d8'; x.fillText('IN SHOPS', w / 2, h * 0.64); });
}
// remember the phone picture the set drew at start-up, so it can be shown again after other screens
{ const c = document.createElement('canvas'); c.width = ST.screen.canvas.width; c.height = ST.screen.canvas.height; c.getContext('2d').drawImage(ST.screen.canvas, 0, 0); ST.screen.__glow = (x) => x.drawImage(c, 0, 0); }
const MAN = { y: 0.5, z: -2.35 };
function audience(S, rate = 0.03) { ST.flashes.forEach((f) => { const k = Math.sin(S.T * 23.7 + f.userData.ph * 41.3); f.visible = k > 1 - rate * 2; }); }
function man(S, t, o = {}) {
  ST.man.root.visible = o.show !== false;
  ST.man.set({ pos: o.pos || [0, MAN.y, MAN.z], ry: o.ry ?? 0, T: S.T, walk: o.walk, pose: o.pose || 'down', stance: 1 });
  ST.slab.visible = !!o.slab; ST.slabLight.intensity = o.slab ? 0.6 : 0;
  if (o.slab) { const p = worldOf(ST.slab); ST.slabLight.position.set(p.x, p.y + 0.1, p.z + 0.6); }
}
shot('i_stage', ST, (S, t) => {
  const yc = S.c('year', 1.84);
  stageScreen(t < yc ? 'dark' : 'glow'); audience(S, t < yc ? 0.004 : 0.02); man(S, t, { show: false });
  ST.rig.fills[0].intensity = t < yc ? 1.5 : 6;
  return C(S, { p: [0.0, 1.75, 4.6], p2: [0.0, 1.62, 3.6], l: [0, 1.75, -3.0], f: 42, f2: 38 });
}, { trans: FADE(0.5), vig: 0.6, over: (ctx, S, t) => { const k = t - S.c('year', 1.84); if (k > 0) F.flash(ctx, 0.35 * (1 - k / 0.4)); } });
sfx('thump', at('i_stage', 'year'), -18, { a: { f0: 70, f1: 40, d: 0.6, click_amt: 0.05 } });

shot('i_jobs', ST, (S, t) => {
  const fc = S.c('first', 1.82);
  stageScreen('glow'); audience(S, t < fc ? 0.02 : 0.08);
  const w = walk(t, 0.0, 1.5, [-2.6, MAN.y, MAN.z], [0, MAN.y, MAN.z], 12);
  const up = clamp((t - fc + 0.25) / 0.35);
  man(S, t, { pos: w.pos, ry: w.moving ? w.ry : lerp(w.ry, 0, clamp((t - 1.5) / 0.3)), walk: w.walk, pose: up > 0 ? 'present' : 'down', slab: up > 0.3 });
  return CK(S, [[0, { p: [0.9, 1.55, 2.6], l: [-0.8, 1.5, -2.4], f: 36 }], [fc, { p: [0.6, 1.5, 1.9], l: [0, 1.7, -2.4], f: 32 }], [fc + 1.8, { p: [0.4, 1.5, 1.3], l: [0, 1.95, -2.35], f: 26 }]]);
}, { trans: DISS(0.3), vig: 0.55 });
window.FACTS.push({ s: at('i_jobs', 'first', 0.3), e: START('i_sale') - 0.2, big: '9 JAN 2007', line: 'A phone with one button and a glass screen is shown on stage.', src: 'Keynote, San Francisco, 9 January 2007', x: 1450, y: 700, w: 640, h: 330 });
for (let i = 0; i < 6; i++) sfx('footstep', at('i_jobs', null, 0.15 + i * 0.25), -27, { a: { surface: 'wood' }, seed: 160 + i });
sfx('applause', at('i_jobs', 'first', 0.25), -22, { a: { d: 3.2, size: 1.2 } });
for (let i = 0; i < 5; i++) sfx('click', at('i_jobs', 'first', 0.3 + i * 0.37), -28, { a: { f: 5200, d: 0.01 }, seed: 170 + i });

shot('i_sale', ST, (S, t) => {
  stageScreen(t < 0.25 ? 'glow' : 'june'); audience(S, 0.05);
  man(S, t, { pose: 'present', slab: true });
  return C(S, { p: [-1.6, 1.4, 1.6], p2: [-1.4, 1.42, 1.3], l: [0, 2.3, -3.5], f: 36 });
}, { trans: WHIP(1), vig: 0.5, over: (ctx, S, t) => F.calendar(ctx, 1470, 560, (t - 0.5) / 0.5, 'JUNE', '2007', 29, (t - 1.0) / 0.5, { first: 4, days: 30, rot: 0.05, w: 380 }) });
sfx('applause', at('i_sale', null, 0.1), -24, { a: { d: 2.0, size: 0.8 }, seed: 31 });

// ---------------------------------------------------------------- Theo finds out
const THEO_S = SOFA_SEAT(-0.5), YOU_S = SOFA_SEAT(0.5);
const clipScreen = (k) => (x, w, h) => {
  x.fillStyle = '#0a0d14'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(90,120,180,0.35)'; x.fillRect(w * 0.25, h * 0.05, w * 0.5, h * 0.45);
  x.fillStyle = '#050608'; x.beginPath(); x.arc(w * 0.5, h * 0.42, h * 0.07, 0, TAU); x.fill(); x.fillRect(w * 0.45, h * 0.5, w * 0.1, h * 0.3);
  x.fillStyle = '#dfe8ff'; x.fillRect(w * 0.53, h * 0.32 - k * h * 0.05, w * 0.035, h * 0.1);
  x.fillStyle = '#C8643C'; x.fillRect(0, h * 0.82, w, h * 0.12); x.fillStyle = '#fff'; x.font = `800 ${h * 0.07}px Montserrat`; x.fillText('NEWS', w * 0.04, h * 0.905);
};
function sofaTwo(S, t, o = {}) {
  LV.mood('eve'); LV.tvLight.intensity = 1.6;
  LV.tv.screen('clip' + Math.floor((t * 2) % 4), clipScreen(((t * 2) % 4) / 4));
  LV.theo.root.visible = true;
  LV.theo.set({ pos: THEO_S, ry: -Math.PI / 2, seated: true, T: S.T, pose: o.theoPose || 'relax', face: o.theoFace || 'shocked', headYaw: o.theoYaw || 0, talk: !!o.theoTalk, look: o.theoLook || { x: 0, y: 0 }, lean: o.lean || 0 });
  LV.you.root.visible = true;
  LV.you.set({ pos: YOU_S, ry: -Math.PI / 2, seated: true, T: S.T + 1, pose: 'relax', face: o.youFace || 'smug', headYaw: o.youYaw || 0, look: o.youLook || { x: 0, y: 0 } });
}
shot('i_watch', LV, (S, t) => {
  const sl = S.c('slow', 3.32), k = E.io2(clamp((t - sl) / 1.8));
  sofaTwo(S, t, { theoYaw: k * yawTo(THEO_S, -Math.PI / 2, YOU_S, 0.95), theoFace: t < sl ? 'shocked' : 'surprised', theoLook: { x: k * 0.6, y: 0 }, lean: t < sl ? 0.12 : 0.12 * (1 - k), youFace: t < sl ? 'smug' : 'worried', youYaw: t > sl + 1.2 ? 0.2 : 0 });
  return CK(S, [[0, { p: [-1.9, 1.05, -0.05], l: [1.0, 0.95, -0.1], f: 30 }], [sl, { p: [-1.6, 1.03, -0.12], l: [1.0, 0.95, -0.1], f: 28 }], [sl + 1.6, { p: [-0.9, 1.02, -0.2], l: [1.0, 0.97, -0.12], f: 24 }]], { dof: [0.01, 0.012] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  const sl = S.c('slow', 3.32);
  if (t < sl) tag(ctx, 1470, 240, 'Replay x' + clamp(Math.floor(t / (sl / 3)) + 1, 1, 3), 'time', tagIn(t, 0.3), { rot: 0.05 });
} });
sfx('whoosh', at('i_watch', 'slow', 0.2), -30, { a: { d: 1.6, lo: 150, hi: 900, peak: 0.4 } });

shot('i_how', LV, (S, t) => {
  const th = talking(S, 'theo');
  sofaTwo(S, t, { theoYaw: 0.75, theoFace: th ? 'talk' : 'shocked', theoTalk: th, theoLook: { x: 0.5, y: 0 }, lean: 0.1, youFace: 'worried', youYaw: -0.35, youLook: { x: -0.4, y: 0 } });
  return C(S, { p: [-0.55, 1.02, -0.05], p2: [-0.4, 1.01, -0.05], l: [1.0, 0.97, -0.1], f: 26, f2: 24, dof: [0.012, 0.014], kick: [0.2, 4, 0.3] });
}, { trans: WHIP(1) });

// ---------------------------------------------------------------- the kid who knows things
shot('i_word', CA, (S, t) => {
  const kc = S.c('kid', 1.73);
  kidsAround(S, { look: t > kc ? 1 : 0, face: t > kc ? 'surprised' : undefined });
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0, seated: true, T: S.T, pose: t > kc ? 'cross' : 'table', face: t > kc ? 'smug' : 'neutral' });
  CA.theo.root.visible = true; CA.theo.set({ pos: THEOSEAT, ry: -0.15, seated: true, T: S.T, pose: 'table', face: 'happy', headYaw: -0.4 });
  return C(S, { p: [2.2, 1.85, 2.4], p2: [1.7, 1.6, 1.8], l: [-0.3, 0.9, -0.7], f: 40, f2: 36 });
}, { trans: WHIP(-1), over: (ctx, S, t) => tag(ctx, 1380, 250, 'The kid who knows things', 'fact', tagIn(t, S.c('kid', 1.73) + 0.3), { rot: 0.04 }) });

const GRADES = [['A', 'D'], ['B', 'E'], ['A*', 'C']];
shot('i_exam', CA, (S, t) => {
  const pr = S.c('predict', 1.26), wr = S.c('wrong', 3.47);
  CA.sweets.visible = true; CA.sweets.children.forEach((s, i) => (s.visible = i < 6 + Math.floor(clamp((t - 0.3) / 2.5) * 16)));
  CA.you.root.visible = true; CA.you.set({ pos: YOUSEAT, ry: 0, seated: true, T: S.T, pose: t < wr ? 'think' : 'facepalm', face: t < wr ? 'smug' : 'worried', headPitch: t > wr ? 0.2 : 0 });
  [['k1', 0], ['k2', 1], ['k3', 2]].forEach(([k, i]) => {
    const P = CA[k], p = [-0.5 - 0.38 * i, 0, 0.98 + 0.42 * i]; P.root.visible = true;
    P.set({ pos: p, ry: angTo(p, YOUSEAT), T: S.T + i, pose: i === 0 ? 'reach' : 'down', face: t < wr ? 'happy' : 'sad', headYaw: i ? 0.35 * (i % 2 ? 1 : -1) : 0 });
  });
  return C(S, { p: [0.95, 1.35, 1.95], p2: [0.85, 1.3, 1.75], l: [-0.45, 0.9, 0.15], f: 38, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pr = S.c('predict', 1.26), wr = S.c('wrong', 3.47);
  tag(ctx, 380, 240, 'Paid in sweets', 'money', tagIn(t, 0.4), { rot: -0.05 });
  GRADES.forEach(([a, b], i) => {
    const x = 1240 + i * 210, y = 300 + (i % 2) * 70, p = (t - pr - 0.2 - i * 0.35) / 0.4;
    F.bigNum(ctx, x, y, t < wr + 0.3 + i * 0.25 ? a : b, p, t < wr + 0.3 + i * 0.25 ? PAL.green : PAL.red, 80, (i - 1) * 0.06);
    F.cross(ctx, x, y, 55, (t - wr - 0.1 - i * 0.25) / 0.3);
  });
} });
sfx('rustle', at('i_exam', null, 0.5), -26, { a: { d: 0.6 } });
for (let i = 0; i < 3; i++) sfx('scribble', at('i_exam', 'wrong', 0.12 + i * 0.25), -24, { seed: 180 + i, a: { d: 0.12 } });
