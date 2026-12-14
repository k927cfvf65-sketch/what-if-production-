// THE DIGITAL COIN (2009-2011): it switches on, the first price, birthday money, the pizzas, a billion.
// Generic coin design only: no real logos or symbols.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking } from '../common.js';
import { BR, KI, LV, TB, CL, ST, DESK_SEAT, SOFA_SEAT } from './world.js';
import { NANA, KSEAT, KSEAT_RY, nanaSit } from './s1_open.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

// ---------------------------------------------------------------- bedroom desk: a chair and a live screen
const chair = (() => { const g = new THREE.Group(), m = W3.mat('#4F7FC9', 0.6);
  g.add(W3.at(W3.box(0.42, 0.05, 0.42, m, 0.015), 0, 0.46, 0)); g.add(W3.at(W3.box(0.04, 0.36, 0.42, m, 0.02), -0.2, 0.68, 0));
  for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) g.add(W3.at(W3.cyl(0.018, 0.018, 0.46, W3.mat('#6d7480', 0.4), 8), dx, 0.23, dz));
  g.position.set(1.62, 0, -0.4); BR.scene.add(g); return g; })();
const scr = PR.liveTex(512, 400); BR.screen.material.map = scr.tex; BR.screen.material.color.set('#ffffff'); BR.screen.material.toneMapped = false; BR.screen.material.needsUpdate = true;
scr.draw('blank', (x, w, h) => { x.fillStyle = '#263a52'; x.fillRect(0, 0, w, h); });
export const BRSCREEN = scr;
const DESKSEAT = [1.62, 0.11, -0.4];
export function atDesk(S, o = {}) {
  BR.mood(o.mood || 'night');
  BR.you.root.visible = true;
  BR.you.set({ pos: DESKSEAT, ry: Math.PI / 2, seated: true, T: S.T, pose: o.pose || 'type', face: o.face || 'neutral', talk: !!o.talk, headPitch: o.pitch ?? 0, headYaw: o.yaw || 0, sq: o.sq || 1, look: o.look || { x: 0, y: 0 } });
}
// screen pictures
const coin = (x, cx, cy, r, glow = 0) => {
  if (glow) { x.fillStyle = rg(x, cx, cy, r * 0.5, r * 2.2, [[0, 'rgba(255,210,90,0.55)'], [1, 'rgba(255,210,90,0)']]); x.fillRect(cx - r * 2.5, cy - r * 2.5, r * 5, r * 5); }
  x.fillStyle = '#d9a83a'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.fillStyle = '#f0c860'; x.beginPath(); x.arc(cx, cy, r * 0.82, 0, TAU); x.fill();
  x.strokeStyle = '#b8862a'; x.lineWidth = r * 0.07; x.beginPath(); x.moveTo(cx - r * 0.4, cy); x.lineTo(cx + r * 0.4, cy); x.moveTo(cx, cy - r * 0.4); x.lineTo(cx, cy + r * 0.4); x.stroke();
  for (const [a, b] of [[-0.4, 0], [0.4, 0], [0, -0.4], [0, 0.4]]) { x.fillStyle = '#b8862a'; x.beginPath(); x.arc(cx + a * r, cy + b * r, r * 0.09, 0, TAU); x.fill(); }
};
export const coinScreen = (title, sub, on = 1) => (x, w, h) => {
  x.fillStyle = '#141b2b'; x.fillRect(0, 0, w, h); if (on) coin(x, w / 2, h * 0.4, h * 0.2, 1);
  x.fillStyle = '#f3f6fb'; x.textAlign = 'center'; x.font = `900 ${h * 0.09}px Montserrat`; x.fillText(title, w / 2, h * 0.78); x.font = `700 ${h * 0.06}px Inter`; x.fillStyle = '#9fb8d8'; x.fillText(sub, w / 2, h * 0.9);
};

shot('b_skip', BR, (S, t) => {
  const nx = S.c('next', 2.07);
  atDesk(S, { pose: t < nx ? 'type' : 'cross', face: t < nx ? 'neutral' : 'smug', yaw: t > nx ? -0.6 : 0, look: t > nx ? { x: -0.4, y: 0 } : { x: 0, y: 0 } });
  scr.draw('news', (x, w, h) => { x.fillStyle = '#e8ecf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.fillRect(0, 0, w, 40); x.fillStyle = '#9aa3ad'; for (let i = 0; i < 7; i++) x.fillRect(30, 70 + i * 44, w - 60 - (i % 3) * 90, 18); });
  return C(S, { p: [1.98, 1.26, 0.6], p2: [1.95, 1.22, 0.45], l: [1.78, 1.02, -0.45], f: 36, dof: [0.008, 0.01] });
}, { trans: FADE(0.4), over: (ctx, S, t) => tag(ctx, 380, 240, 'Age 15', 'time', tagIn(t, 0.6), { rot: -0.05 }) });

shot('b_launch', BR, (S, t) => {
  const oc = S.c('on', 1.68);
  atDesk(S, { pose: 'type', face: t < oc ? 'neutral' : 'surprised', sq: KF(t, [[oc, 1], [oc + 0.1, 1.08], [oc + 0.3, 1]]) });
  scr.draw(t < oc ? 'off' : 'on', t < oc ? coinScreen('', 'loading...', 0) : coinScreen('DIGITAL COIN', 'switched on'));
  BR.rig.fills[0].intensity = t < oc ? 0.15 : 0.6;
  return C(S, { p: [1.88, 1.08, 0.05], p2: [1.9, 1.05, -0.05], l: [2.07, 0.97, -0.4], f: 34, dof: [0.006, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => F.flash(ctx, t > S.c('on', 1.68) ? 0.3 * (1 - (t - S.c('on', 1.68)) / 0.35) : 0, '#ffe2a0') });
window.FACTS.push({ s: at('b_launch', 'on', 0.4), e: START('b_satoshi') + 1.0, big: '3 JAN 2009', line: 'The first block of a new digital coin is made.', src: 'Genesis block, 3 January 2009', x: 480, y: 560, w: 600, h: 320 });
sfx('beep', at('b_launch', 'on', 0.0), -22, { a: { f: 880, d: 0.18 } });

// the anonymous creator: a hooded silhouette under a spotlight, a question mark on the screen
const hood = W3.makePerson({ col: '#111111', kind: 'hoodie', silhouette: true, s: 1.2, seed: 93 }); hood.root.visible = false; ST.scene.add(hood.root);
const stR = ST.reset; ST.reset = () => { stR(); hood.root.visible = false; ST.man.root.visible = false; ST.slab.visible = false; ST.slabLight.intensity = 0; };
shot('b_satoshi', ST, (S, t) => {
  const cc = S.c('care', 3.81);
  ST.screen.draw('q', (x, w, h) => { x.fillStyle = rg(x, w / 2, h / 2, 0, w * 0.6, [[0, '#2a2a30'], [1, '#05060a']]); x.fillRect(0, 0, w, h); x.fillStyle = '#c9ced8'; x.font = '900 420px Montserrat'; x.textAlign = 'center'; x.fillText('?', w / 2, h * 0.78); });
  ST.flashes.forEach((f) => (f.visible = false));
  ST.rig.fills[0].intensity = t < cc ? 3 : 1.2;
  hood.root.visible = true; hood.set({ pos: [0, 0.5, -2.35], ry: 0, T: S.T, pose: t < cc ? 'cross' : 'shrug', stance: 1 });
  return C(S, { p: [0.0, 1.5, 2.2], p2: [0.0, 1.55, 1.4], l: [0, 1.5, -2.6], f: 34 });
}, { trans: WHIP(1), vig: 0.6, over: (ctx, S, t) => {
  tag(ctx, 380, 260, 'A made-up name', 'fact', tagIn(t, S.c('name', 1.58) + 0.2), { rot: -0.05 });
  tag(ctx, 1450, 300, 'Almost nobody cares', 'problem', tagIn(t, S.c('care', 3.81) + 0.2), { rot: 0.05 });
} });

shot('b_oct', BR, (S, t) => {
  atDesk(S, { pose: 'type', face: 'smug' });
  scr.draw('oct', coinScreen('FIRST PRICE', 'October 2009'));
  return C(S, { p: [1.98, 1.26, 0.6], p2: [1.95, 1.22, 0.45], l: [1.78, 1.02, -0.45], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => F.calendar(ctx, 1450, 540, (t - 0.3) / 0.5, 'OCTOBER', '2009', 5, (t - S.c('rate', 0.86) - 0.2) / 0.5, { first: 3, days: 31, rot: 0.05, w: 380 }) });

// ---------------------------------------------------------------- the table: one dollar, 1,309 coins
const Y = TB.Y;
const goldStacks = (k, n = 5, hmax = 0.16) => TB.coins.forEach((c, i) => { c.visible = i < n; c.position.set(-0.4 + i * 0.2, Y, 0.12); c.setH(Math.max(0.001, hmax * k * (0.6 + 0.4 * ((i * 7) % 5) / 4))); });
shot('b_rate', TB, (S, t) => {
  TB.notes.visible = true; TB.notes.children.forEach((n, i) => (n.visible = i === 0)); TB.notes.children[0].position.set(0, Y + 0.001, -0.15);
  goldStacks(E.out2(clamp((t - S.c('num', 1.25)) / 1.4)));
  return C(S, { p: [0.0, Y + 0.48, 0.85], p2: [0.0, Y + 0.44, 0.75], l: [0, Y + 0.05, 0], f: 36, dof: [0.004, 0.006] });
}, { trans: WHIP(1), vig: 0.45, over: (ctx, S, t) => F.bigNum(ctx, 420, 300, '$1', clamp(t / 0.4), PAL.green, 110, -0.04) });
window.FACTS.push({ s: at('b_rate', 'num', 0.0), e: START('b_bday') - 0.1, big: '$1 = 1,309', line: 'The first published price: one dollar bought 1,309 coins.', src: 'First exchange rate, 5 October 2009', x: 1400, y: 560, w: 600, h: 320 });
for (let i = 0; i < 8; i++) sfx('click', at('b_rate', 'num', i * 0.15), -30, { a: { f: 4000 + i * 100, d: 0.02, noise: 0.2 }, seed: 330 + i });

shot('b_bday', TB, (S, t) => {
  TB.notes.visible = true; TB.notes.children.forEach((n, i) => { n.visible = i < 2; }); TB.notes.children[0].position.set(-0.06, Y + 0.001, 0.0); TB.notes.children[1].position.set(0.05, Y + 0.002, 0.04);
  return C(S, { p: [0.0, Y + 0.38, 0.4], p2: [0.0, Y + 0.33, 0.34], l: [0, Y, 0.02], f: 34, dof: [0.005, 0.006] });
}, { trans: WHIP(-1), vig: 0.45, over: (ctx, S, t) => { F.bigNum(ctx, 1450, 330, '$20', (t - 0.3) / 0.4, PAL.green, 120, 0.04); tag(ctx, 380, 240, 'Birthday money', 'money', tagIn(t, 0.2), { rot: -0.05 }); } });

// Nana pays with her card
shot('b_card', KI, (S, t) => {
  const gc = S.c('game', 1.77);
  KI.mood('day'); KI.laptop.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false;
  KI.laptop.screen('pay', (x, w, h) => { x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.font = '800 30px Montserrat'; x.fillText('PAYMENT', 30, 50); x.fillStyle = '#ffffff'; x.fillRect(30, 90, w - 60, 50); x.fillRect(30, 160, w - 60, 50); x.fillStyle = '#9aa3ad'; x.font = '700 26px Inter'; x.fillText('**** **** **** 1936', 44, 125); x.fillStyle = '#4E9A62'; x.fillRect(30, 240, 200, 50); x.fillStyle = '#fff'; x.fillText('PAY $20', 52, 275); });
  nanaSit(S.T, { pose: 'phone', face: t < gc ? 'neutral' : 'happy', headPitch: 0.25, look: { x: 0.2, y: 0.4 } });
  const h = worldOf(KI.nana.arms[1].hand); place(KI.scene, KI.bankCard, [h.x, h.y + 0.02, h.z + 0.03], [-0.9, 0.3, 0]);
  KI.you.root.visible = true; KI.you.set({ pos: [0.72, 0, -0.38], ry: angTo([0.72, 0, -0.38], NANA), T: S.T, pose: 'cross', face: 'smug', headPitch: 0.1 });
  return C(S, { p: [0.05, 1.3, 0.75], p2: [0.08, 1.28, 0.62], l: [0.28, 1.0, -0.45], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => F.thought(ctx, 1440, 300, 'a video game!', clamp((t - S.c('game', 1.77)) / 0.4), { size: 50, r: 150 }) });
sfx('beep', at('b_card', null, 1.2), -26, { a: { f: 1700, d: 0.08 } });

// about 26,000 coins on the family laptop
shot('b_total', LV, (S, t) => {
  const lc = S.c('laptop', 3.0);
  LV.mood('eve'); LV.laptop.visible = true;
  LV.laptop.screen('wallet', coinScreen('26,180 COINS', 'saved on this laptop'));
  LV.you.root.visible = true; LV.you.set({ pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'type', face: t < lc ? 'smug' : 'happy', headPitch: 0.3, look: { x: 0, y: 0.4 } });
  const c = LV.laptop.screenMesh.localToWorld(V([0, 0, 0]));
  return CK(S, [[0, { p: [c.x - 0.45, c.y + 0.22, c.z + 0.12], l: [c.x, c.y, c.z], f: 32 }], [lc - 0.2, { p: [c.x - 0.55, c.y + 0.28, c.z + 0.15], l: [c.x, c.y, c.z], f: 34 }], [lc + 0.8, { p: [-1.4, 1.35, 1.0], l: [0.3, 0.6, -0.05], f: 40 }]], { dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  F.bigNum(ctx, 1460, 300, '$20 x 1,309', (t - 0.5) / 0.4, PAL.ink, 70, 0.04);
  F.bigNum(ctx, 1460, 440, '= 26,180', (t - 1.3) / 0.4, PAL.green, 80, -0.03);
  const p = toScreen(LV.laptop.localToWorld(V([0, 0.12, -0.1]))); tag(ctx, 420, 300, 'Family laptop', 'fact', tagIn(t, S.c('laptop', 3.0) + 0.6), { rot: -0.05, to: { x: p.x, y: p.y } });
} });

// the pizzas
shot('b_pizza', TB, (S, t) => {
  const mc = S.c('man', 1.3);
  TB.pizzas.visible = true; TB.pizzas.children.forEach((p, i) => { p.visible = t > mc - 0.2 + i * 0.25; p.scale.setScalar(E.outBack(clamp((t - mc + 0.2 - i * 0.25) / 0.35))); });
  return C(S, { p: [0.05, Y + 0.6, 0.75], p2: [0.04, Y + 0.52, 0.62], l: [0, Y + 0.02, 0], f: 36, dof: [0.004, 0.006] });
}, { trans: WHIP(1), vig: 0.45, over: (ctx, S, t) => F.bigNum(ctx, 1450, 330, '10,000 coins', (t - S.c('pays', 3.05) - 0.1) / 0.4, PAL.red, 80, 0.04) });
window.FACTS.push({ s: at('b_pizza', null, 0.3), e: at('b_pizza', 'pays', 0.0), big: '22 MAY 2010', line: 'A man pays 10,000 coins for two pizzas (about $41 then).', src: 'Pizza Day, 22 May 2010', x: 420, y: 600, w: 600, h: 320, rot: -0.04 });
sfx('thump', at('b_pizza', 'man', -0.1), -24, { a: { f0: 120, f1: 80, d: 0.1 } }); sfx('thump', at('b_pizza', 'man', 0.15), -24, { a: { f0: 120, f1: 80, d: 0.1 } });

shot('b_today', TB, (S, t) => {
  TB.pizzas.visible = true; TB.pizzas.children.forEach((p) => { p.visible = true; p.scale.setScalar(1); });
  return C(S, { p: [0.45, Y + 0.32, 0.45], p2: [0.38, Y + 0.28, 0.38], l: [0, Y + 0.03, 0], f: 32, dof: [0.006, 0.008] });
}, { trans: DISS(0.2), vig: 0.45 });
window.FACTS.push({ s: at('b_today', 'cost', 0.0), e: START('b_dollar') - 0.1, big: '~$468 MILLION', line: '10,000 coins at about $46,800 each (11 Dec 2026).', src: 'Our estimate, Dec 2026', stamp: 'ESTIMATE', stampCol: '#4F86C6', x: 1380, y: 560, w: 640, h: 320 });
sfx('paper', at('b_today', 'cost', 0.0), -22);

// one coin hits one dollar
shot('b_dollar', BR, (S, t) => {
  const oc = S.c('one', 1.34), nw = S.c('now', 4.1);
  atDesk(S, { mood: 'day', pose: t < nw ? 'type' : 'cheer', face: t < oc ? 'neutral' : t < nw ? 'surprised' : 'laugh', sq: KF(t, [[nw, 1], [nw + 0.12, 0.88], [nw + 0.35, 1.1], [nw + 0.6, 1]]) });
  scr.draw(t < oc ? 'p99' : 'p100', coinScreen(t < oc ? '$0.99' : '$1.00', 'price of one coin'));
  return C(S, { p: [1.98, 1.26, 0.6], p2: [1.95, 1.22, 0.45], l: [1.78, 1.02, -0.45], f: 36, dof: [0.008, 0.01] });
}, { trans: FADE(0.4), over: (ctx, S, t) => F.bigNum(ctx, 1460, 640, '$26,000', (t - S.c('now', 4.1) - 0.3) / 0.4, PAL.green, 110, 0.04) });
window.FACTS.push({ s: at('b_dollar', 'one', 0.2), e: at('b_dollar', 'now', 0.1), big: '9 FEB 2011', line: 'One coin trades at $1 for the first time.', src: 'Exchange records, 9 February 2011', x: 1400, y: 380, w: 580, h: 300 });
sfx('pop', at('b_dollar', 'one', 0.05), -22); sfx('applause', at('b_dollar', 'now', 0.2), -30, { a: { d: 1.4, size: 0.3 } });

shot('b_yours', BR, (S, t) => {
  atDesk(S, { mood: 'day', pose: 'cheeks', face: 'shocked', yaw: -0.9, look: { x: -0.3, y: 0 }, sq: KF(t, [[0.9, 1], [1.05, 1.12], [1.3, 1]]) });
  scr.draw('p100', coinScreen('$1.00', 'price of one coin'));
  return C(S, { p: [1.78, 1.2, 0.5], p2: [1.75, 1.18, 0.4], l: [1.62, 1.08, -0.4], f: 34, dof: [0.01, 0.012] });
}, { trans: WHIP(1) });
window.FACTS.push({ s: at('b_yours', 'bil', -0.2), e: START('b_school') + 0.6, big: '~$1.2 BILLION', line: '26,180 coins at about $46,800 each (11 Dec 2026).', src: 'Our estimate, Dec 2026', stamp: 'ESTIMATE', stampCol: '#4F86C6', x: 480, y: 560, w: 620, h: 320, rot: -0.04 });
sfx('whoosh', at('b_yours', 'bil', -0.3), -24, { a: { d: 0.5, lo: 300, hi: 5000 } });

// still at school
const KIDS = [['k1', 0, 0], ['k2', 0, 2], ['k3', 1, 0], ['k4', 1, 2], ['k5', 2, 1]];
shot('b_school', CL, (S, t) => {
  KIDS.forEach(([k, r, c], i) => { const P = CL[k]; P.root.visible = true; P.set({ pos: DESK_SEAT(r, c), ry: Math.PI, seated: true, T: S.T + i, pose: i % 2 ? 'write' : 'table', face: 'neutral', headPitch: 0.3 }); });
  CL.you.root.visible = true; CL.you.set({ pos: DESK_SEAT(1, 1), ry: Math.PI, seated: true, T: S.T, pose: 'cross', face: 'smug', headPitch: -0.05, lean: -0.1 });
  CL.teacher.root.visible = true; CL.teacher.set({ pos: [-0.85, 0, -2.55], ry: 0.35, T: S.T, pose: 'point', face: 'neutral', talk: true });
  CL.chalk('b', [['Homework: page 42', 110, 200]]);
  return C(S, { p: [0.15, 1.15, -0.55], p2: [0.12, 1.12, -0.4], l: [0, 1.02, 0.52], f: 36, dof: [0.012, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => { tag(ctx, 380, 240, 'Still at school', 'time', tagIn(t, 0.3), { rot: -0.05 }); stamp(ctx, 1450, 300, 'FUTURE BILLIONAIRE', (t - S.c('future', 1.45) - 0.2) / 0.45, PAL.green, -0.1, 0.65); } });
sfx('thump', at('b_school', 'future', 0.22), -22, { a: { f0: 150, f1: 70, d: 0.12 } });
