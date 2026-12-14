// BIG IDEAS: pitching Theo, the ideas that became real (not yours), the channel with nine views.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking } from '../common.js';
import { LV, SOFA_SEAT } from './world.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

const THEO = SOFA_SEAT(0.1), ME = [-0.55, 0, 0.05];
function pitch(S, t, o = {}) {
  LV.mood('day');
  LV.theo.root.visible = true;
  LV.theo.set({ pos: THEO, ry: -Math.PI / 2, seated: true, T: S.T, pose: o.theoPose || 'cross', face: o.theoFace || 'confused', talk: !!o.theoTalk, headYaw: o.theoYaw ?? 0.1, look: { x: 0.1, y: 0 } });
  LV.you.root.visible = true;
  LV.you.set({ pos: ME, ry: angTo(ME, THEO) + (o.youTurn || 0), T: S.T, pose: o.youPose || 'present', face: o.youFace || 'happy', talk: !!o.youTalk, sq: o.sq || 1, headYaw: o.youYaw || 0, look: { x: 0, y: 0 } });
}
const wide = (S) => C(S, { p: [-0.15, 1.35, 1.75], p2: [-0.12, 1.3, 1.5], l: [0.25, 0.95, -0.05], f: 40, dof: [0.006, 0.008] });
const onYou = (S) => C(S, { p: [0.45, 1.2, 0.75], p2: [0.4, 1.19, 0.65], l: [-0.55, 1.05, 0.05], f: 32, dof: [0.01, 0.012] });
const onTheo = (S) => C(S, { p: [-0.35, 1.08, 0.55], p2: [-0.25, 1.07, 0.48], l: [1.0, 0.98, -0.05], f: 30, dof: [0.01, 0.012] });

shot('u_roll', LV, (S, t) => {
  const pc = S.c('pitch', 1.67);
  pitch(S, t, { youPose: t < pc ? 'cheer' : 'present', youFace: 'laugh', sq: KF(t, [[0.2, 1], [0.35, 0.9], [0.6, 1.08], [0.8, 1]]), theoFace: 'neutral', theoPose: 'relax' });
  return wide(S);
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'On a roll', 'money', tagIn(t, 0.4), { rot: -0.05 }) });

shot('u_rooms', LV, (S, t) => {
  pitch(S, t, { youTalk: talking(S, 'you'), youFace: talking(S, 'you') ? 'talk' : 'happy' });
  return onYou(S);
}, { trans: WHIP(-1), over: (ctx, S, t) => F.sketch(ctx, 1440, 480, 380, 380, 0.05, (t - 0.2) / 2.2, F.DRAW.house, 'spare room') });
for (let i = 0; i < 4; i++) sfx('scribble', at('u_rooms', null, 0.35 + i * 0.45), -27, { seed: 220 + i });

shot('u_scary', LV, (S, t) => {
  const th = talking(S, 'theo');
  pitch(S, t, { theoTalk: th, theoFace: th ? 'talk' : 'shocked', theoPose: 'cross', theoYaw: 0.2 });
  return onTheo(S);
}, { trans: WHIP(1), over: (ctx, S, t) => F.sketch(ctx, 420, 470, 340, 340, -0.06, 1, F.DRAW.house, 'spare room') });

shot('u_taxi', LV, (S, t) => {
  pitch(S, t, { youTalk: talking(S, 'you'), youFace: talking(S, 'you') ? 'talk' : 'happy', youPose: 'phone' });
  return onYou(S);
}, { trans: WHIP(-1), over: (ctx, S, t) => F.sketch(ctx, 1440, 480, 380, 340, -0.04, (t - 0.1) / 1.5, F.DRAW.taxi, 'call it by phone') });
for (let i = 0; i < 3; i++) sfx('scribble', at('u_taxi', null, 0.25 + i * 0.4), -27, { seed: 230 + i });

shot('u_photo', LV, (S, t) => {
  const th = talking(S, 'theo');
  pitch(S, t, { theoTalk: th, theoFace: th ? 'talk' : 'smug', theoPose: 'phone', theoYaw: 0.2 });
  const h = worldOf(LV.theo.arms[1].hand); place(LV.scene, LV.phone, [h.x - 0.03, h.y + 0.01, h.z], [0, -Math.PI / 2, 0]); LV.phone.open(1);
  LV.phone.screen('pix', (x, w, h2) => { const r = mulberry(4); for (let i = 0; i < 64; i++) { x.fillStyle = ['#8a7a6a', '#6a5a4a', '#b8a890', '#4a3a2a'][Math.floor(r() * 4)]; x.fillRect((i % 8) * w / 8, Math.floor(i / 8) * h2 / 8, w / 8 + 1, h2 / 8 + 1); } });
  return onTheo(S);
}, { trans: WHIP(1), over: (ctx, S, t) => F.sketch(ctx, 420, 470, 340, 340, -0.05, (t - 0.3) / 1.2, F.DRAW.pixel, 'a photo?') });

shot('u_real', LV, (S, t) => {
  pitch(S, t, { youFace: 'smug', youPose: 'cross', theoFace: 'neutral' });
  return wide(S);
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  F.sketch(ctx, 430, 450, 330, 330, -0.06, 1, F.DRAW.house, 'spare room');
  F.sketch(ctx, 820, 470, 330, 300, 0.05, 1, F.DRAW.taxi, 'taxi');
  stamp(ctx, 430, 470, 'REAL', (t - 0.4) / 0.4, PAL.green, -0.15, 0.9); stamp(ctx, 820, 490, 'REAL', (t - 0.8) / 0.4, PAL.green, 0.1, 0.9);
} });
window.FACTS.push({ s: at('u_real', 'bil', -0.1), e: START('u_yours') + 0.3, big: 'BILLIONS', line: 'A room-sharing site (2008) and a phone taxi app (2009) both grew into giant companies.', src: 'Company histories', x: 1400, y: 640, w: 620, h: 330 });
sfx('thump', at('u_real', null, 0.42), -24, { a: { f0: 150, f1: 70, d: 0.12 } }); sfx('thump', at('u_real', null, 0.82), -24, { a: { f0: 140, f1: 70, d: 0.12 } });

shot('u_yours', LV, (S, t) => {
  pitch(S, t, { youFace: t < 0.4 ? 'smug' : 'sad', youPose: 'down', theoFace: 'smug', sq: KF(t, [[0.4, 1], [0.7, 0.94]]) });
  return C(S, { p: [0.3, 1.15, 0.7], p2: [0.2, 1.12, 0.55], l: [-0.55, 1.05, 0.05], f: 30, f2: 27, dof: [0.012, 0.014] });
}, { trans: WHIP(1), over: (ctx, S, t) => stamp(ctx, 470, 300, 'NOT YOURS', (t - 0.6) / 0.45, PAL.red, -0.12, 0.9) });
sfx('thump', at('u_yours', null, 0.63), -22, { a: { f0: 120, f1: 55, d: 0.2 } });

// ---------------------------------------------------------------- the channel
const SEAT = SOFA_SEAT(0);
shot('u_channel', LV, (S, t) => {
  const vc = S.c('viral', 2.44);
  LV.mood('day');
  LV.cam.visible = true; LV.cam.position.set(-0.4, 0.47, -0.1); LV.cam.rotation.set(0, Math.PI / 2, 0);
  LV.you.root.visible = true; LV.you.set({ pos: SEAT, ry: -Math.PI / 2, seated: true, T: S.T, pose: t < vc ? 'wave' : 'cross', face: t < vc ? 'laugh' : 'smug', talk: t < vc, sq: 1 + Math.sin(S.T * 7) * 0.012 });
  return C(S, { p: [-0.75, 0.82, -0.12], p2: [-0.65, 0.84, -0.11], l: [1.0, 0.95, -0.1], f: 34, dof: [0.008, 0.01] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  ctx.save(); ctx.fillStyle = Math.floor(S.T * 2) % 2 ? '#e8392a' : 'rgba(232,57,42,0.35)'; ctx.beginPath(); ctx.arc(150, 120, 18, 0, TAU); ctx.fill();
  ctx.font = '800 40px Montserrat'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8; ctx.fillText('REC', 182, 134); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; for (const [x, y, sx, sy] of [[90, 80, 1, 1], [1830, 80, -1, 1], [90, 1000, 1, -1], [1830, 1000, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + 60 * sy); ctx.lineTo(x, y); ctx.lineTo(x + 60 * sx, y); ctx.stroke(); } ctx.restore();
  tag(ctx, 1450, 280, 'My channel', 'fact', tagIn(t, 0.6), { rot: 0.05 });
  tag(ctx, 1450, 420, 'Viral? Easy.', 'money', tagIn(t, S.c('viral', 2.44) + 0.3), { rot: -0.04 });
} });
sfx('beep', at('u_channel', null, 0.3), -26, { a: { f: 1200, d: 0.12 } });

const PCSEAT = [2.34, 0.11, -1.6];
const viewsScreen = (n) => (x, w, h) => {
  x.fillStyle = '#e8ecf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h * 0.1);
  x.fillStyle = '#6f8f7a'; x.fillRect(w * 0.08, h * 0.16, w * 0.6, h * 0.5); x.fillStyle = '#D8432F'; x.beginPath(); x.arc(w * 0.38, h * 0.42, h * 0.14, 0, TAU); x.fill();
  x.fillStyle = '#1a1d22'; x.font = `800 ${h * 0.07}px Inter`; x.fillText('MY FIRST VIDEO', w * 0.08, h * 0.76); x.font = `700 ${h * 0.065}px Inter`; x.fillStyle = '#5a6470'; x.fillText(n + ' views', w * 0.08, h * 0.86);
};
shot('u_views', LV, (S, t) => {
  const sx = S.c('six', 2.8);
  LV.mood('eve'); LV.pcLight.intensity = 0.6;
  const views = t < sx ? 9 : 9;
  LV.monitor.screen('v' + views, viewsScreen(views));
  LV.nana.root.visible = true; LV.nana.set({ pos: PCSEAT, ry: angTo(PCSEAT, [2.1, 0, -2.2]), seated: true, T: S.T, pose: t < sx ? 'type' : 'cheer', face: t < sx ? 'happy' : 'laugh', headPitch: -0.05 });
  return C(S, { p: [1.3, 1.32, -1.05], p2: [1.4, 1.28, -1.18], l: [2.1, 1.0, -2.05], f: 38, f2: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const sx = S.c('six', 2.8);
  F.bigNum(ctx, 620, 300, '9 views', (t - 0.6) / 0.4, PAL.ink, 90, 0.04);
  tag(ctx, 1540, 660, 'Nana', 'fact', tagIn(t, sx - 0.4), { rot: -0.05 });
  if (t > sx) F.tally(ctx, 330, 480, clamp(Math.floor((t - sx) / 0.32) + 1, 0, 6));
} });
for (let i = 0; i < 6; i++) sfx('click', at('u_views', 'six', i * 0.32), -28, { a: { f: 2600, d: 0.015 }, seed: 240 + i });
