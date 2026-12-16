// THE WALK TO SCHOOL: the weather, the ducks, the watch, the fastest walk ever, and Theo at the gate (sweets, bad ideas).
import { W3, THREE, CAST, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { SN } from './world.js';
import * as PR from '../props.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, thinkZero, zero, zNum, zsfx, sparkles, DOODLE, doodle } from './zfx.js';
import { handsAt } from './s1_open.js';
const { mat, box, cyl, sph } = W3;

const Q = SN.q;
const grey = { fill: '#d5d9de', ink: '#5a6470' };
// props on the street: your phone, a watch, three ducks, Theo's sweets
const SPHONE = PR.screenPhone(); SN.scene.add(SPHONE);
const WATCH = PR.readout({ w: 0.045, bg: '#1d2430', ink: '#7fe0ff', body: '#2a2d33', text: '5', small: 'KM/H' }); SN.scene.add(WATCH);
const DUCKS = [0, 1, 2].map(i => { const d = PR.duck(i); SN.scene.add(d); return d; });
const SWEETS = new THREE.Group(); SN.scene.add(SWEETS);
{ const cols = ['#C9473A', '#E0A93A', '#4E9A62', '#4F86C6', '#b8506a', '#7a5aa8']; const r = mulberry(77);
  for (let i = 0; i < 22; i++) { const s = sph(0.017, mat(cols[i % 6], 0.3), 10, 8); s.scale.set(1.3, 0.8, 1); s.castShadow = true; s.userData = { a: r() * TAU, d: Math.sqrt(r()), h: r(), fall: i >= 14, fx: (r() - 0.5) * 0.5, fz: (r() - 0.5) * 0.5 }; SWEETS.add(s); } }
// coats come off: four people in coats, then the same people in T-shirt colours
const COATS = [0, 1, 2, 3].map(i => CAST.adult(i * 2, { kind: 'coat', col: ['#4a5a7a', '#6d5a4a', '#3f4a3f', '#5a4a6a'][i], seed: 140 + i }));
const TEES = [0, 1, 2, 3].map(i => CAST.adult(i * 2, { kind: 'jumper', col: ['#f2c14e', '#e8a0a8', '#9fd0ff', '#b8e0a0'][i], seed: 140 + i }));
for (const P of [...COATS, ...TEES]) SN.scene.add(P.root);
const snReset = SN.reset;
SN.reset = () => { snReset(); for (const o of [SPHONE, WATCH, SWEETS, ...DUCKS]) o.visible = false; for (const P of [...COATS, ...TEES]) P.root.visible = false; };

// the school gate (Theo just inside the pavement) and the low wall
export const THEO_G = [16.5, 0.14, -2.2], YOU_G = [15.75, 0.14, -2.05];
export const theoG = (S, o = {}) => { SN.theo.root.visible = true; SN.theo.set({ pos: THEO_G, ry: -0.35, T: S.T, pose: 'down', face: 'neutral', ...o }); };
export const youG = (S, o = {}) => { SN.you.root.visible = true; SN.you.set({ pos: YOU_G, ry: angTo(YOU_G, THEO_G), T: S.T, pose: 'down', face: 'neutral', ...o }); };
const WALL_Y = 0.32, THEO_W = [13.55, WALL_Y, -1.6], YOU_W = [12.95, WALL_Y, -1.6];
const theoWall = (S, o = {}) => { SN.theo.root.visible = true; SN.theo.set({ pos: THEO_W, ry: -0.25, seated: true, T: S.T, pose: 'down', face: 'happy', ...o }); };
const youWall = (S, o = {}) => { SN.you.root.visible = true; SN.you.set({ pos: YOU_W, ry: 0.25, seated: true, T: S.T, pose: 'down', face: 'neutral', ...o }); };
function stroll(P, S, x0, z, dir, speed = 0.55, o = {}) {
  P.root.visible = true;
  P.set({ pos: [x0 + dir * S.t * speed, 0.14, z], ry: dir * Math.PI / 2, T: S.T, walk: S.t * 9 * speed / 0.55 + (o.ph || 0), face: 'neutral', ...o });
}
const phoneIn = (P, deg) => { const h = handsAt(P, 1, [0, 0.01, 0.04]); P.root.updateMatrixWorld(true); place(SN.scene, SPHONE, [h.x, h.y + 0.03, h.z], [-0.75, P.root.rotation.y + Math.PI, 0, 'YXZ']); SPHONE.setScreen('w' + deg, PR.PHONE.weather(deg)); };

// screens drawn flat on top of the shot (easier to read than the 3D phone in a hand)
function phone2d(ctx, x, y, s, draw, p) {
  if (p <= 0) return; const k = E.outBack(clamp(p / 0.4)) * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = '#2a2d33'; rr(ctx, -170, -305, 340, 610, 40); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rr(ctx, -150, -280, 300, 560, 24); ctx.clip(); ctx.translate(-150, -280); draw(ctx, 300, 560); ctx.restore(); ctx.restore();
}
function watch2d(ctx, x, y, val, p) {
  if (p <= 0) return; const k = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); ctx.scale(k, k);
  ctx.fillStyle = '#3a3f48'; rr(ctx, -70, -250, 140, 500, 30); ctx.fill();
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = '#2a2d33'; rr(ctx, -150, -150, 300, 300, 60); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#1d2430'; rr(ctx, -125, -125, 250, 250, 44); ctx.fill();
  ctx.fillStyle = '#7fe0ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 120px Montserrat'; ctx.fillText(val, 0, -12);
  ctx.font = '800 34px Montserrat'; ctx.fillText('KM/H', 0, 80); ctx.restore();
}
// ======================================================================= THE WALK
shot('w_walk', SN, (S, t) => {
  const D = [6.6, 0.14, -2.6], w = walk(t, 0.15, 3.6, D, [10.2, 0.14, -1.2], 16);
  SN.you.root.visible = true; SN.you.set({ pos: w.pos, ry: w.moving ? w.ry : 0.6, T: S.T, walk: w.walk, lean: 0.12, pose: 'down', face: 'worried' });
  stroll(Q[1], S, 9.5, -2.1, -1, 0.5, { ph: 1 }); stroll(Q[4], S, 3.5, -0.9, 1, 0.45, { ph: 2 });
  const x = lerp(6.6, 9.5, E.io2(clamp(t / 3.6)));
  return C(S, { p: [x + 1.2, 1.45, 2.6], l: [x + 0.1, 1.0, -1.6], f: 36 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 360, 260, '20 minute walk', 'time', tagIn(t, 0.5), { rot: -0.05 });
  tag(ctx, 1470, 300, 'Late', 'problem', tagIn(t, S.c('late', 1.9) + 0.1), { rot: 0.05 });
} });
sfx('thump', at('w_walk', null, 0.1), -26, { a: { f0: 90, f1: 50, d: 0.2 } });
for (let i = 0; i < 8; i++) sfx('footstep', at('w_walk', null, 0.3 + i * 0.36), -30, { seed: 500 + i, a: { surface: 'stone' } });

shot('w_cold', SN, (S, t) => {
  const tw = S.c('twenty', 2.1), co = S.c('coats', 3.5), du = S.c('ducks', 6.3);
  const deg = t < tw ? 2 : 20;
  const yx = 9.2 + t * 0.35;
  SN.you.root.visible = true; SN.you.set({ pos: [yx, 0.14, -1.25], ry: Math.PI / 2, T: S.T, walk: t * 8, pose: 'phone', face: t < tw ? 'worried' : 'happy', headPitch: 0.35, look: { x: 0, y: 0.4 } });
  phoneIn(SN.you, deg);
  const off = t > co + 0.3;
  [[10.9, -2.3, -1], [12.6, -2.0, -1], [8.4, -2.5, 1], [13.8, -1.7, -1]].forEach(([x0, z, d], i) => {
    const P = (off ? TEES : COATS)[i]; P.root.visible = true;
    P.set({ pos: [x0 + d * t * 0.35, 0.14, z], ry: d * Math.PI / 2 + (off ? 0.8 * -d : 0), T: S.T + i, walk: off ? undefined : t * 7 + i, pose: off ? (i % 2 ? 'cheer' : 'stretch') : 'down',
      face: off ? 'happy' : 'sleepy', headPitch: off ? -0.2 : 0.1 });
  });
  DUCKS.forEach((d, i) => { place(SN.scene, d, [12.0 + i * 0.35 + Math.sin(t * 2 + i) * 0.04, 0.14, -0.35 - i * 0.12], [0, -1.3 + Math.sin(t * 3 + i * 2) * 0.25, 0]); d.head.rotation.y = Math.sin(t * 4 + i) * 0.5; });
  if (t < co) return C(S, { p: [yx + 1.7, 1.3, 0.55], p2: [yx + 1.55, 1.28, 0.45], l: [yx + 0.15, 1.05, -1.25], f: 34, dof: [0.004, 0.006], t1: co });
  if (t < du) return C(S, { p: [yx + 0.2, 1.7, 3.4], p2: [yx + 0.6, 1.65, 3.2], l: [yx + 1.6, 1.0, -1.4], f: 38, t0: co, t1: du });
  return C(S, { p: [12.9, 0.55, 1.1], p2: [12.8, 0.5, 0.95], l: [12.3, 0.25, -0.45], f: 36, t0: du, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const tw = S.c('twenty', 2.1), co = S.c('coats', 3.5), du = S.c('ducks', 6.3);
  if (t < co) phone2d(ctx, 470, 520, 0.95, PR.PHONE.weather(t < tw ? 2 : 20), (t - 0.15) / 0.4);
  if (t < co) zNum(ctx, 1480, 300, '2', t < tw ? 0 : 1, (t - 0.3) / 0.4, { suffix: '°', size: 110, width: 1, rot: 0.04, pNew: (t - tw) / 0.5 });
  else if (t < du) { F.flash(ctx, (1 - (t - co) / 0.12) * 0.6); if (t > co + 0.25 && t < co + 1.2) for (let i = 0; i < 4; i++) { const P = TEES[i], h = headAt(P); sparkles(ctx, h.x, h.y + 60, 120, (t - co - 0.25) / 0.9, 600 + i); }
    tag(ctx, 380, 260, 'Coats: off', 'fact', tagIn(t, co + 0.4), { rot: -0.05 }); }
  else DUCKS.forEach((d, i) => { const h = toScreen(worldOf(d, [0, 0.32, 0.1])); F.bubbleAt(ctx, h, '?', (t - du - 0.3 - i * 0.2) / 0.4, { dx: (i - 1) * 60, dy: -120, r: 60, size: 70, ...grey }); });
} });
zsfx(at('w_cold', 'twenty', 0), -23, 510); sfx('whoosh', at('w_cold', 'coats', 0.2), -26, { a: { d: 0.5, lo: 400, hi: 4000 } });
for (let i = 0; i < 4; i++) sfx('flap', at('w_cold', 'coats', 0.3 + i * 0.12), -28, { seed: 520 + i, pan: -0.5 + i * 0.33 });
for (let i = 0; i < 3; i++) sfx('pop', at('w_cold', 'ducks', 0.3 + i * 0.2), -30, { seed: 530 + i, a: { f0: 700, f1: 500, d: 0.06 } });

shot('w_watch', SN, (S, t) => {
  const ff = S.c('fifty', 3.2);
  const yx = 11.2 + t * (t < ff ? 0.45 : 0.45);
  SN.you.root.visible = true; SN.you.set({ pos: [yx, 0.14, -1.25], ry: Math.PI / 2, T: S.T, walk: t * 8, pose: 'phone', face: t < ff ? 'neutral' : 'determined', headPitch: 0.3, look: { x: 0, y: 0.4 } });
  const h = handsAt(SN.you, 1, [0, 0.0, -0.02]); SN.you.root.updateMatrixWorld(true);
  place(SN.scene, WATCH, [h.x, h.y + 0.02, h.z], [-0.8, Math.PI / 2 + Math.PI, 0, 'YXZ']); WATCH.setText(t < ff ? '5' : '50', 'KM/H');
  return C(S, { p: [yx + 1.7, 1.3, 0.55], p2: [yx + 1.55, 1.28, 0.45], l: [yx + 0.15, 1.05, -1.25], f: 34, dof: [0.004, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ff = S.c('fifty', 3.2);
  watch2d(ctx, 470, 560, t < ff ? '5' : '50', (t - 0.15) / 0.4);
  zNum(ctx, 1470, 300, '5', 1, (t - 0.3) / 0.4, { suffix: ' km/h', size: 96, width: 1, rot: 0.04, pNew: t < ff ? 0 : (t - ff) / 0.5 });
  tag(ctx, 380, 260, 'Walking', 'fact', tagIn(t, 0.4), { rot: -0.05 });
} });
zsfx(at('w_watch', 'fifty', 0), -23, 540); sfx('beep', at('w_watch', null, 0.4), -32, { a: { f: 2200, d: 0.05 } });

shot('w_fast', SN, (S, t) => {
  const hr = S.c('hair', 2.7), go = 0.25, arr = 1.25;
  const k = clamp((t - go) / (arr - go)), x = lerp(9.0, 15.75, E.io2(k));
  SN.you.root.visible = true;
  SN.you.set({ pos: t < arr ? [x, 0.14, -1.25] : YOU_G, ry: t < arr ? Math.PI / 2 : angTo(YOU_G, THEO_G), T: S.T, walk: t < arr ? t * 30 : undefined, lean: t < arr ? 0.25 : 0, pose: 'down',
    face: t < arr ? 'determined' : t < hr ? 'surprised' : 'shocked', sq: KF(t, [[arr, 1], [arr + 0.1, 0.9], [arr + 0.3, 1.05], [arr + 0.5, 1]]) });
  stroll(Q[0], S, 12.5, -2.3, -1, 0.4); stroll(Q[3], S, 10.5, -0.6, 1, 0.4, { ph: 2 });
  return C(S, { p: [12.4, 1.6, 4.4], p2: [13.2, 1.55, 4.0], l: [13.6, 1.0, -1.5], f: 40 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const hr = S.c('hair', 2.7), go = 0.25, arr = 1.25;
  if (t > go && t < arr + 0.4) { ctx.save(); ctx.strokeStyle = 'rgba(255,253,247,0.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const p = headAt(SN.you, [0, -0.25, 0]), a = clamp(1 - (t - arr) / 0.4);
    ctx.globalAlpha = a; for (let i = 0; i < 6; i++) { const y = p.y - 60 + i * 34, L = 180 + (i % 3) * 90; ctx.beginPath(); ctx.moveTo(p.x - 80 - L, y); ctx.lineTo(p.x - 80, y); ctx.stroke(); } ctx.restore(); }
  tag(ctx, 380, 260, '2 minutes', 'time', tagIn(t, arr + 0.2), { rot: -0.05 });
  if (t > hr) { const h = headTop(SN.you, 0.3), k = E.out3(clamp((t - hr) / 0.9)), x = lerp(-120, h.x, k), y = lerp(h.y - 80, h.y, k);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.3 + k * 0.3); ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 18, 10); ctx.quadraticCurveTo(-30 + i * 18, -40, -10 + i * 22, -30); ctx.stroke(); } ctx.restore();
    if (k < 1) { ctx.save(); ctx.strokeStyle = 'rgba(255,253,247,0.7)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 60 - 140, y - 20 + i * 18); ctx.lineTo(x - 60, y - 20 + i * 18); ctx.stroke(); } ctx.restore(); }
    tag(ctx, 1470, 300, 'Hair: arriving', 'problem', tagIn(t, hr + 0.5), { rot: 0.05 }); }
} });
sfx('whoosh', at('w_fast', null, 0.25), -20, { a: { d: 0.9, lo: 200, hi: 6000 } }); sfx('thump', at('w_fast', null, 1.25), -24, { a: { f0: 110, f1: 55, d: 0.16 } });
sfx('whoosh', at('w_fast', 'hair', 0.1), -27, { a: { d: 0.6, lo: 900, hi: 7000 } }); sfx('flap', at('w_fast', 'hair', 0.95), -28, { seed: 9 });

shot('w_real', SN, (S, t) => {
  const sp = S.c('sprinter', 2.6);
  youG(S, { face: 'surprised', pose: 'hips', sq: 1 + Math.sin(t * 9) * 0.015, headPitch: -0.05 });
  return C(S, { p: [14.3, 1.45, 1.2], p2: [14.5, 1.42, 0.9], l: [15.8, 1.05, -2.0], f: 36, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const sp = S.c('sprinter', 2.6);
  const bars = [['YOU', 50, '#C9473A'], ['FASTEST SPRINTER', 44.72, '#4F86C6'], ['NORMAL WALK', 5, '#8a7a6a']];
  bars.forEach(([lab, v, col], i) => { const p = clamp((t - 0.3 - (i === 1 ? sp - 0.3 : i * 0.4)) / 0.7); if (p <= 0) return;
    const x = 1060, y = 210 + i * 104, w = 620 * v / 50 * E.out3(p);
    ctx.save(); ctx.shadowColor = 'rgba(20,10,0,0.4)'; ctx.shadowBlur = 12; ctx.fillStyle = '#FBF6EA'; rr(ctx, x - 20, y - 40, 820, 86, 12); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; rr(ctx, x, y - 6, Math.max(8, w), 36, 8); ctx.fill();
    ctx.fillStyle = '#2A1D14'; ctx.font = '800 22px Montserrat'; ctx.textAlign = 'left'; ctx.fillText(lab, x, y - 14);
    ctx.font = '900 26px Montserrat'; ctx.textAlign = 'right'; ctx.fillText((v === 44.72 ? 'about 44' : v) + ' km/h', x + 780, y - 14); ctx.restore(); });
} });
window.FACTS.push({ s: at('w_real', 'sprinter', 0.1), e: START('w_theo') - 0.2, big: '44.72 km/h', line: 'The fastest speed ever measured for a sprinter, in a 100 metre race in Berlin.', src: 'World Championships, Berlin, 16 August 2009', x: 470, y: 700, w: 640, h: 320 });

// ======================================================================= THEO AT THE GATE
shot('w_theo', SN, (S, t) => {
  const tl = S.c('tell', 1.6), bl = S.c('believe', 3.6);
  theoG(S, { pose: t < bl - 0.3 ? 'down' : 'cross', face: t < tl ? 'happy' : t < bl ? 'confused' : 'smug', lids: t > bl ? 0.35 : undefined, headYaw: t > bl ? -0.3 : 0 });
  youG(S, { pose: t > tl ? (Math.floor(t * 1.5) % 2 ? 'shrug' : 'present') : 'wave', face: t > tl ? 'talk' : 'happy', talk: t > tl && t < bl + 0.6 });
  return C(S, { p: [15.0, 1.5, 0.7], p2: [15.15, 1.47, 0.5], l: [16.2, 1.1, -2.1], f: 34, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const tl = S.c('tell', 1.6), bl = S.c('believe', 3.6);
  tag(ctx, 1480, 260, 'Theo', 'fact', tagIn(t, 0.3), { rot: 0.05 });
  if (t > tl) think(ctx, SN.you, (c, R) => zero(c, 0, 4, R * 0.9, 1, { spark: false, glow: 0.4 }), (t - tl) / 0.4, { dx: -200, dy: -70, r: 80 });
  if (t > bl) think(ctx, SN.theo, 'Yeah,\nright.', (t - bl - 0.1) / 0.4, { dx: 200, dy: -80, r: 100, size: 40, ...grey });
} });
sfx('pop', at('w_theo', 'tell', 0.05), -29, { seed: 4 }); sfx('pop', at('w_theo', 'believe', 0.15), -28, { seed: 5 });

const sweetsIn = (S, n, t0, t) => {
  const h = handsAt(SN.theo, -1, [0, 0.02, 0.06]);
  SWEETS.visible = true; SWEETS.position.set(0, 0, 0);
  SWEETS.children.forEach((s, i) => { const u = s.userData; s.visible = i < n;
    if (!s.visible) return;
    const pile = i < 2 ? 0 : 1, r = 0.02 + u.d * 0.05 * pile, hgt = pile * u.h * 0.04;
    let x = h.x + Math.cos(u.a) * r, y = h.y + 0.02 + hgt, z = h.z + Math.sin(u.a) * r * 0.7;
    if (u.fall && t > t0) { const k = t - t0 - 0.15 - (i - 14) * 0.05; if (k > 0) { x += u.fx * Math.min(k, 0.5); z += u.fz * Math.min(k, 0.5); y = Math.max(0.16, y - 4.9 * k * k); } }
    s.position.set(x, y, z); s.rotation.set(u.a, u.a * 2, 0); });
};
shot('w_sweets', SN, (S, t) => {
  const tw = S.c('twenty', 3.0);
  theoG(S, { pose: 'hold', face: t < tw ? 'smug' : 'shocked', headPitch: t < tw ? -0.05 : 0.3, look: { x: 0, y: t < tw ? 0 : 0.5 }, sq: KF(t, [[tw, 1], [tw + 0.1, 0.9], [tw + 0.3, 1.06], [tw + 0.5, 1]]) });
  youG(S, { face: t < tw ? 'determined' : 'smug', lids: t > 0.8 && t < tw ? 0.35 : undefined, headPitch: 0.15 });
  sweetsIn(S, t < tw ? 2 : 2 + Math.round(20 * E.out2(clamp((t - tw) / 0.5))), tw, t);
  const h = handsAt(SN.theo, -1);
  return C(S, { p: [h.x - 0.55, h.y + 0.3, h.z + 0.95], p2: [h.x - 0.45, h.y + 0.25, h.z + 0.85], l: [h.x + 0.05, h.y + 0.12, h.z], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const tw = S.c('twenty', 3.0);
  thinkZero(ctx, SN.you, (t - 1.0) / 0.4, { dx: -220, dy: -40, scale: t > tw ? 1 - clamp((t - tw) / 0.25) * 0.98 : 1 });
  zNum(ctx, 1480, 300, '2', 1, (t - 0.3) / 0.4, { size: 100, width: 1, under: 'SWEETS', rot: 0.04, pNew: t < tw ? 0 : (t - tw) / 0.5 });
} });
zsfx(at('w_sweets', 'twenty', 0), -22, 550); for (let i = 0; i < 6; i++) sfx('pop', at('w_sweets', 'twenty', 0.3 + i * 0.06), -32, { seed: 560 + i, a: { f0: 900, f1: 700, d: 0.03 } });

shot('w_ok', SN, (S, t) => {
  const tk = talking(S, 'theo');
  theoG(S, { pose: 'hold', face: tk ? 'surprised' : 'happy', talk: tk, headPitch: Math.sin(t * 8) * 0.12 * clamp(t - 0.6), look: { x: 0.3, y: 0 }, headYaw: -0.35 });
  youG(S, { face: 'smug' });
  sweetsIn(S, 22, -10, t);
  return C(S, { p: [16.05, 1.35, -0.5], p2: [16.0, 1.33, -0.65], l: [16.5, 1.15, -2.2], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.2) });

shot('w_ideas', SN, (S, t) => {
  const bd = S.c('bad', 1.4);
  theoG(S, { pose: t < bd ? 'cheer' : 'point', face: 'laugh', talk: true, bob: Math.abs(Math.sin(t * 7)) * 0.03 });
  youG(S, { face: t < bd ? 'neutral' : 'worried', headYaw: 0.2 });
  return C(S, { p: [14.9, 1.55, 0.6], p2: [15.05, 1.5, 0.4], l: [16.15, 1.2, -2.1], f: 34, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const bd = S.c('bad', 1.4);
  ['@car', '@q4', '@castle'].forEach((c, i) => think(ctx, SN.theo, i === 1 ? '?!' : c, (t - 0.2 - i * 0.25) / 0.35, { dx: 120 + i * 190, dy: -150 + (i % 2) * 120, r: 75, iconK: 1.2, size: 60, ...grey }));
  if (t > bd) stamp(ctx, 470, 560, 'ALL BAD', (t - bd - 0.1) / 0.45, PAL.red, -0.12, 0.95);
} });
for (let i = 0; i < 3; i++) sfx('pop', at('w_ideas', null, 0.2 + i * 0.25), -29, { seed: 570 + i }); sfx('thump', at('w_ideas', 'bad', 0.25), -23, { a: { f0: 130, f1: 60, d: 0.14 } });

shot('w_age', SN, (S, t) => {
  const dr = S.c('drive', 2.2), ot = S.c('120', 4.0), ol = S.c('oldest', 6.4);
  theoWall(S, { pose: t < ot ? 'present' : 'down', face: t < ot ? 'laugh' : 'happy', talk: t < ot, headYaw: 0.5, look: { x: -0.4, y: 0 } });
  youWall(S, { face: t < ot ? 'confused' : 'worried', headYaw: -0.3, look: { x: 0.3, y: 0 } });
  return C(S, { p: [13.25, 1.15, 0.9], p2: [13.25, 1.13, 0.75], l: [13.25, 0.95, -1.6], f: 36, dof: [0.006, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const dr = S.c('drive', 2.2), ot = S.c('120', 4.0), ol = S.c('oldest', 6.4);
  think(ctx, SN.theo, (c, R) => zNum(c, 0, 0, '12', 1, 1, { size: R * 0.5, paper: false, width: 1 }), (t - 0.3) / 0.4, { dx: 230, dy: -90, r: 105, ...grey });
  if (t > dr) think(ctx, SN.theo, '@car', (t - dr) / 0.4, { dx: 450, dy: 40, r: 80, iconK: 1.2, ...grey });
  if (t > ot) F.sketch(ctx, 430, 360, 360, 340, -0.05, (t - ot) / 0.8, (c, w, h, k) => { c.save(); c.globalAlpha = clamp(k * 2); DOODLE.old(c, 260); c.restore(); }, 'You at 120');
} });
window.FACTS.push({ s: at('w_age', 'oldest', 0.1), e: START('w_goals') - 0.2, big: '122 years', line: 'The oldest person ever recorded lived to 122 years and 164 days.', src: 'Guinness World Records', x: 1450, y: 700, w: 620, h: 300 });
sfx('pop', at('w_age', null, 0.3), -28, { seed: 580 }); sfx('pop', at('w_age', 'drive', 0), -29, { seed: 581 }); sfx('paper', at('w_age', '120', 0.05), -26, { seed: 582 });

shot('w_goals', SN, (S, t) => {
  const zr = S.c('zero', 4.1), st = S.c('still', 5.4);
  theoWall(S, { pose: t < zr ? 'present' : 'down', face: t < zr ? 'happy' : t < st ? 'sad' : 'confused', talk: t < zr - 0.4, headYaw: 0.4, headPitch: t > zr ? 0.2 : 0 });
  youWall(S, { face: t < st ? 'neutral' : 'tender', headYaw: -0.35, look: { x: 0.3, y: 0 }, pose: t > st ? 'shrug' : 'down' });
  return C(S, { p: [12.6, 1.25, 0.75], p2: [12.7, 1.22, 0.6], l: [13.35, 0.95, -1.6], f: 34, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const zr = S.c('zero', 4.1), st = S.c('still', 5.4);
  think(ctx, SN.theo, (c, R) => { c.fillStyle = '#2A1D14'; c.font = `900 ${R * 0.26}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GOALS', 0, -R * 0.2); c.fillText('THIS SEASON', 0, R * 0.12); },
    (t - 0.4) / 0.4, { dx: 250, dy: -80, r: 110, ...grey });
  if (t > zr) zNum(ctx, 1470, 330, '0', t < st ? 0 : 1, (t - zr) / 0.4, { size: 120, width: 1, rot: 0.04, pNew: (t - st) / 0.5, under: t > st ? 'STILL ZERO' : 'GOALS' });
} });
zsfx(at('w_goals', 'still', 0.0), -27, 590); sfx('thump', at('w_goals', 'zero', 0.1), -26, { a: { f0: 90, f1: 50, d: 0.2 } });
