// THE MONEY: the note grows, the whole school gets a zero, the corner shop changes its prices (inflation, 1923, 2009), and every zero comes back off.
import { W3, THREE, CAST, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { SN, SH, FI } from './world.js';
import * as PR from '../props.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, thinkZero, zero, zNum, zsfx, zoffsfx, sparkles, DOODLE, doodle } from './zfx.js';
import { handsAt } from './s1_open.js';
const { mat, box, cyl, sph } = W3;
const grey = { fill: '#d5d9de', ink: '#5a6470' };

// ---------------------------------------------------------------- street: your note, a wallet, the corner shop front, more kids
const SNOTE = PR.banknote(); SN.scene.add(SNOTE);
const WALLET = new THREE.Group(); SN.scene.add(WALLET);
WALLET.add(W3.at(box(0.11, 0.085, 0.02, mat('#6b4a32', 0.6), 0.008), 0, 0, 0)); WALLET.add(W3.at(box(0.112, 0.012, 0.022, mat('#8a6040', 0.5), 0.004), 0, 0.03, 0));
const RUN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => { const P = CAST.kid(i + 11, { acc: i % 4 === 1 ? ['ponytail'] : i % 5 === 2 ? ['glasses'] : [] }); SN.scene.add(P.root); return P; });
const snReset = SN.reset; SN.reset = () => { snReset(); SNOTE.visible = false; WALLET.visible = false; RUN.forEach(P => (P.root.visible = false)); };
// note held up in both hands, facing the way the holder faces
const noteHeld = (P, n, o = {}) => { const h = handsAt(P, -1, [0, 0.02, 0.03]); P.root.updateMatrixWorld(true); place(SN.scene, SNOTE, [h.x, h.y + 0.03, h.z], [-0.12, P.root.rotation.y, 0, 'YXZ']); SNOTE.setZeros(n, o); };
const noteEnd = (N) => { N.updateMatrixWorld(true); return toScreen(worldOf(N, [N.len / 2 - 0.022, 0, 0])); };
const YW = [12.2, 0.14, -1.0];
const youSt = (S, o = {}) => { SN.you.root.visible = true; SN.you.set({ pos: YW, ry: 0.25, T: S.T, pose: 'hold', face: 'happy', ...o }); };

// ======================================================================= THE NOTE
shot('m_still', SN, (S, t) => {
  const mo = S.c('more', 2.9);
  const w = walk(t, 0, 2.2, [16.4, 0.14, -2.4], YW, 9);
  SN.you.root.visible = true; SN.you.set({ pos: w.pos, ry: w.moving ? w.ry : 0.25, T: S.T, walk: w.walk, pose: 'hold', face: t < mo ? 'happy' : 'determined', headPitch: 0.15 });
  noteHeld(SN.you, 1);
  for (let i = 0; i < 4; i++) { const P = RUN[i]; P.root.visible = true; P.set({ pos: [16.3 + i * 0.5 - t * 0.5 * (i % 2 ? 1 : -0.6), 0.14, -2.0 + (i % 2) * 0.7], ry: i % 2 ? -Math.PI / 2 : Math.PI / 2, T: S.T + i, walk: t * 8 + i, face: 'happy' }); }
  return C(S, { p: [11.0, 1.5, 2.4], p2: [11.3, 1.45, 2.1], l: [13.2, 1.05, -1.2], f: 36, dof: [0.004, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const mo = S.c('more', 2.9);
  tag(ctx, 360, 260, 'After school', 'time', tagIn(t, 0.4), { rot: -0.05 });
  zNum(ctx, 1480, 300, '5', 1, (t - 0.6) / 0.4, { prefix: '£', size: 100, rot: 0.04 });
  if (t > mo) tag(ctx, 1480, 460, 'More', 'money', tagIn(t, mo + 0.1), { rot: -0.04 });
} });
for (let i = 0; i < 5; i++) sfx('footstep', at('m_still', null, 0.2 + i * 0.42), -31, { seed: 900 + i, a: { surface: 'stone' } });

shot('m_more', SN, (S, t) => {
  const th = S.c('thousand', 1.3), ff = S.c('fifty', 2.6), n = t < th ? 2 : t < ff ? 3 : 4;
  youSt(S, { face: n < 4 ? 'determined' : 'laugh', headPitch: 0.2, look: { x: 0, y: 0.3 } });
  noteHeld(SN.you, n);
  const h = handsAt(SN.you, -1);
  return C(S, { p: [h.x - 0.35, h.y + 0.22, h.z + 1.25], p2: [h.x - 0.3, h.y + 0.22, h.z + 1.4], l: [h.x - 0.05, h.y + 0.18, h.z], f: 36, dof: [0.008, 0.01] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const th = S.c('thousand', 1.3), ff = S.c('fifty', 2.6), n = t < th ? 2 : t < ff ? 3 : 4, t0 = n === 2 ? 0.05 : n === 3 ? th : ff;
  zNum(ctx, 1460, 330, '5', n, 1, { prefix: '£', size: 100, rot: 0.03, width: 4, pNew: (t - t0) / 0.45 });
  const e = noteEnd(SNOTE); sparkles(ctx, e.x, e.y, 120, (t - t0) / 0.7, 910 + n);
} });
zsfx(at('m_more', null, 0.05), -23, 920); zsfx(at('m_more', 'thousand', 0), -22, 921); zsfx(at('m_more', 'fifty', 0), -21, 922);

shot('m_long', SN, (S, t) => {
  const wl = S.c('wallet', 3.0);
  youSt(S, { pose: t < wl ? 'hold' : 'phone2', face: t < wl ? 'happy' : 'confused', headPitch: 0.3, look: { x: 0, y: 0.4 } });
  if (t < wl) noteHeld(SN.you, 4);
  else { const h = handsAt(SN.you, 1); const ry = SN.you.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    const w = [h.x + fx * 0.07, h.y + 0.04, h.z + fz * 0.07]; place(SN.scene, WALLET, w, [0, ry, 0], 1.6);
    place(SN.scene, SNOTE, [w[0] + rx * 0.1, w[1] + 0.035, w[2] + rz * 0.1], [0, ry, 0.08]); SNOTE.setZeros(4); }
  return C(S, { p: [12.65, 1.2, 0.2], p2: [12.62, 1.18, 0.1], l: [12.2, 1.0, -1.0], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const wl = S.c('wallet', 3.0);
  if (t < wl) { const a = noteEnd(SNOTE); SNOTE.updateMatrixWorld(true); const b = toScreen(worldOf(SNOTE, [-SNOTE.len / 2, 0, 0]));
    F.arrow(ctx, b.x, b.y + 70, a.x, a.y + 70, (t - 0.6) / 0.5, '#fffdf7', 8); tag(ctx, 1460, 300, 'Longer', 'fact', tagIn(t, 0.9), { rot: 0.04 }); }
  else tag(ctx, 1460, 300, "Doesn't fit", 'problem', tagIn(t, wl + 0.3), { rot: 0.04 });
} });
sfx('paper', at('m_long', null, 0.5), -28, { seed: 930 }); sfx('rustle', at('m_long', 'wallet', 0.1), -26, { a: { d: 0.6 } });

shot('m_idea', SN, (S, t) => {
  const wy = S.c('why', 2.0);
  youSt(S, { pose: t < wy ? 'think' : 'present', face: t < wy ? 'determined' : 'laugh', headPitch: -0.1, lids: t < wy ? 0.3 : undefined });
  return C(S, { p: [12.7, 1.3, 0.6], p2: [12.65, 1.28, 0.45], l: [12.2, 1.15, -1.0], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const wy = S.c('why', 2.0);
  think(ctx, SN.you, (c, R) => { c.fillStyle = '#ffd34d'; c.strokeStyle = '#2A1D14'; c.lineWidth = 5; c.beginPath(); c.arc(0, -R * 0.1, R * 0.32, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#8a8e96'; c.fillRect(-R * 0.14, R * 0.2, R * 0.28, R * 0.18); c.strokeRect(-R * 0.14, R * 0.2, R * 0.28, R * 0.18);
    c.strokeStyle = '#E0A93A'; for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.42, -R * 0.1 + Math.sin(a) * R * 0.42); c.lineTo(Math.cos(a) * R * 0.55, -R * 0.1 + Math.sin(a) * R * 0.55); c.stroke(); } },
    (t - 0.3) / 0.4, { dx: 220, dy: -80, r: 100 });
  if (t > wy) tag(ctx, 380, 300, 'Why stop at you?', 'problem', tagIn(t, wy + 0.1), { rot: -0.05 });
} });
sfx('pop', at('m_idea', null, 0.3), -26, { seed: 940 });

shot('m_all', FI, (S, t) => {
  return C(S, { p: [0, 3.2, 6], p2: [0, 4.2, 3], l: [0, 4.6, -27], f: 46 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wh = S.c('whole', 2.6);
  const r = mulberry(950), n = Math.floor(clamp((t - 0.3) / 2.4) * 60);
  for (let i = 0; i < n; i++) { const x0 = r() * W, sp = 0.4 + r() * 0.5, y = ((t - 0.3) * 380 * sp + r() * H) % (H + 200) - 100, s = 40 + r() * 50;
    zero(ctx, x0 + Math.sin(t * 2 + i) * 30, y, s, 1, { spark: false, glow: 0.5, rot: Math.sin(t + i) * 0.3 }); }
  tag(ctx, 360, 260, 'Pocket money', 'money', tagIn(t, 0.4), { rot: -0.05 });
  if (t > wh) { F.bigNum(ctx, 960, 470, 'THE WHOLE SCHOOL', (t - wh) / 0.45, '#C9473A', 92, -0.02); }
} });
for (let i = 0; i < 12; i++) sfx('twinkle', at('m_all', null, 0.4 + i * 0.18), -33 + (i % 3), { seed: 960 + i, pan: -0.7 + (i % 6) * 0.28 });
sfx('whoosh', at('m_all', 'whole', -0.2), -24, { a: { d: 0.6, lo: 300, hi: 5000 } });

// ======================================================================= THE CORNER SHOP
const SHOPX = 0.0;
shot('m_shop', SN, (S, t) => {
  const wa = S.c('want', 2.3), qu = S.c('queue', 4.0);
  RUN.forEach((P, i) => { P.root.visible = true;
    if (t < qu) { const x = 10 + i * 0.55 - (t + 0.4) * 3.2, z = -0.6 - (i % 4) * 0.45; P.set({ pos: [Math.max(x, 0.9 + i * 0.45), 0.14, z], ry: -Math.PI / 2, T: S.T + i, walk: t * 18 + i, lean: 0.15, face: i % 2 ? 'laugh' : 'happy' }); }
    else { const k = i, x = k < 7 ? -0.6 - k * 0.55 : -4.4, z = k < 7 ? -2.3 : -2.3 + (k - 6) * 0.5; P.set({ pos: [x, 0.14, z], ry: k < 7 ? Math.PI / 2 : Math.PI, T: S.T + i, pose: i % 3 ? 'hold' : 'down', face: i % 2 ? 'happy' : 'talk', talk: i % 2 === 0 }); } });
  if (t < qu) return C(S, { p: [4.5, 1.5, 3.6], p2: [3.0, 1.45, 3.4], l: [2.0, 1.0, -1.4], f: 38, t1: qu });
  return C(S, { p: [-2.2, 2.4, 4.0], p2: [-2.6, 2.6, 4.4], l: [-2.6, 0.9, -1.6], f: 40, t0: qu });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wa = S.c('want', 2.3), qu = S.c('queue', 4.0);
  tag(ctx, 360, 260, '300 kids', 'fact', tagIn(t, 0.4), { rot: -0.05 });
  if (t > wa && t < qu) tag(ctx, 1460, 300, 'Sweets', 'money', tagIn(t, wa + 0.1), { rot: 0.05 });
  if (t > qu) tag(ctx, 1460, 300, 'Round the corner', 'problem', tagIn(t, qu + 0.3), { rot: 0.05 });
} });
for (let i = 0; i < 14; i++) sfx('footstep', at('m_shop', null, 0.1 + i * 0.16), -30, { seed: 970 + i, pan: -0.5 + (i % 5) * 0.25, a: { surface: 'stone' } });
sfx('whoosh', at('m_shop', null, 0.2), -26, { a: { d: 1.0, lo: 200, hi: 2000 } });

// inside: the queue, the shopkeeper by the till, the price card on the wall behind him
const QPOS = (i, dz = 0) => ({ pos: [0.85 - Math.max(0, i - 4) * 0.42, 0, (i > 4 ? 1.55 + (i - 5) * 0.05 : -0.55 + i * 0.5) + dz], ry: i > 4 ? Math.PI / 2 - 0.4 : Math.PI / 2 + 0.25 });
const queue = (S, o = {}) => SH.queue.forEach((k, i) => { k.root.visible = !(o.skip && o.skip.includes(i)); const q = QPOS(i, o.dz || 0); k.set({ ...q, T: S.T + i, pose: o.pose ? o.pose(i) : i % 3 === 0 ? 'hold' : 'down', face: o.face || (i % 2 ? 'happy' : 'talk'), talk: !o.face && i % 2 === 0 }); });
const KP = [2.35, 0, -0.95];
const keeper = (S, o = {}) => { SH.keeper.root.visible = true; SH.keeper.set({ pos: KP, ry: -Math.PI / 2, T: S.T, pose: 'table', face: 'neutral', ...o }); };
// a heap of notes on the counter
const CASH = new THREE.Group(); SH.counter.add(CASH);
{ const r = mulberry(5); for (let i = 0; i < 18; i++) { const n = PR.banknote(); n.setZeros(1); n.position.set(-0.05 + r() * 0.12, 0.85 + i * 0.004, -0.05 + r() * 0.25); n.rotation.set(-Math.PI / 2, 0, r() * 0.8); n.scale.setScalar(0.9); CASH.add(n); } }
// a loaf of bread: an oval with three cuts on top
const LOAF = new THREE.Group(); SH.scene.add(LOAF);
{ const b = sph(0.1, mat('#b06a2c', 0.55), 24, 16); b.scale.set(1.4, 0.78, 0.74); b.position.y = 0.06; b.castShadow = true; LOAF.add(b);
  for (let i = 0; i < 3; i++) { const c = box(0.016, 0.01, 0.1, mat('#e2b06e', 0.7), 0.004); c.position.set(-0.07 + i * 0.07, 0.132, 0); c.rotation.y = 0.5; LOAF.add(c); } }
const BIG = PR.banknote(); SH.scene.add(BIG);
const shReset = SH.reset; SH.reset = () => { shReset(); CASH.visible = false; LOAF.visible = false; BIG.visible = false; };
const shopNow = (S, price, o = {}) => { SH.setPrice(price); SH.tillScreen.setText(price + '.00'); CASH.visible = o.cash ?? true; };
// wide from behind the counter: the whole queue's faces
const WIDE = { p: [2.75, 2.0, 1.45], l: [0.6, 1.0, -0.1], f: 42 };

shot('m_prices', SH, (S, t) => {
  const ch = S.c('changes', 2.0), on = S.c('one', 4.0), sw = ch + 1.0;
  shopNow(S, t < sw ? '£1' : '£10'); queue(S);
  keeper(S, { pose: t < ch ? 'table' : t < sw + 0.4 ? 'present' : 'cross', face: t < ch ? 'surprised' : 'smug', headYaw: t > ch && t < sw + 0.4 ? -1.0 : 0, headPitch: t < ch ? 0.2 : 0, look: { x: 0, y: t < ch ? 0.4 : 0 } });
  if (t < on - 0.3) return C(S, { p: [0.55, 1.72, -1.75], p2: [0.65, 1.7, -1.7], l: [2.35, 1.22, -0.8], f: 40, t1: on - 0.3, dof: [0.006, 0.008] });
  return C(S, { p: [0.75, 1.55, 0.55], p2: [0.85, 1.55, 0.45], l: [2.55, 1.55, -0.7], f: 40, t0: on - 0.3, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ch = S.c('changes', 2.0), on = S.c('one', 4.0), tn = S.c('ten', 6.6);
  if (t < ch + 0.6) think(ctx, SH.keeper, (c, R) => DOODLE.money(c, R * 1.2), (t - 0.3) / 0.4, { dx: 230, dy: -40, r: 90 });
  if (t > on) zNum(ctx, 430, 300, '1', t < tn ? 0 : 1, (t - on) / 0.4, { prefix: '£', size: 110, width: 1, rot: -0.04, pNew: (t - tn) / 0.5, under: 'A BAG OF SWEETS' });
} });
sfx('paper', at('m_prices', 'changes', 0.9), -25, { seed: 980 }); sfx('beep', at('m_prices', 'changes', 1.0), -29, { a: { f: 1800, d: 0.08 } }); zsfx(at('m_prices', 'ten', 0), -24, 981);

shot('m_same', SH, (S, t) => {
  const ex = S.c('exactly', 3.0);
  shopNow(S, '£10');
  queue(S, { pose: (i) => i === 0 ? 'hold' : i % 2 ? 'down' : 'hold', face: t > ex ? 'confused' : undefined });
  keeper(S, { pose: 'table', face: 'smug' });
  const h = handsAt(SH.queue[0], -1, [0, 0.02, 0.04]); place(SH.scene, SH.bag, [h.x, h.y - 0.04, h.z], [0, Math.PI / 2, 0]);
  return C(S, { p: [2.05, 1.5, 0.35], p2: [2.0, 1.48, 0.45], l: [0.8, 1.15, -0.1], f: 40, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ex = S.c('exactly', 3.0);
  F.sketch(ctx, 420, 300, 400, 280, -0.04, (t - 0.2) / 0.7, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); DOODLE.money(c, 200); c.globalAlpha = 1; }, 'Money: x10');
  if (t > ex) F.sketch(ctx, 1500, 300, 400, 280, 0.04, (t - ex) / 0.7, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); DOODLE.sweets(c, 220); c.globalAlpha = 1; }, 'Sweets: the same');
} });
sfx('paper', at('m_same', null, 0.2), -27, { seed: 990 }); sfx('paper', at('m_same', 'exactly', 0), -27, { seed: 991 });

shot('m_name', SH, (S, t) => {
  shopNow(S, '£10'); queue(S, { face: 'confused' }); keeper(S, { pose: 'cross', face: 'smug' });
  return C(S, { ...WIDE, p2: [2.7, 2.05, 1.6] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const up = S.c('up', 3.6), inf = S.c('inflation', 5.4);
  ctx.save(); ctx.globalAlpha = clamp(t / 0.4) * 0.35; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  F.sketch(ctx, 560, 330, 400, 280, -0.04, (t - 0.2) / 0.7, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); DOODLE.money(c, 260); c.globalAlpha = 1; }, 'Lots more money');
  F.sketch(ctx, 1360, 330, 400, 280, 0.04, (t - 1.2) / 0.7, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); DOODLE.sweets(c, 220); c.globalAlpha = 1; }, 'Same stuff');
  if (t > up) F.bigNum(ctx, 960, 600, 'PRICES GO UP', (t - up) / 0.45, PAL.ink, 76, -0.02);
  if (t > inf) stamp(ctx, 960, 780, 'INFLATION', (t - inf - 0.1) / 0.45, PAL.red, -0.08, 1.1);
} });
sfx('thump', at('m_name', 'inflation', 0.25), -21, { a: { f0: 130, f1: 60, d: 0.2 } }); sfx('pop', at('m_name', 'up', 0.05), -26, { seed: 995 });

shot('m_1923', SH, (S, t) => {
  place(SH.scene, LOAF, [1.5, 0.87, -0.42], [0, Math.PI / 2 + 0.35, 0]);
  return C(S, { p: [0.85, 1.1, -0.16], p2: [0.93, 1.08, -0.22], l: [1.5, 0.95, -0.42], f: 34, dof: [0.008, 0.012] });
}, { trans: FADE(0.5), grade: 'memory', gamt: 0.6, over: (ctx, S, t) => {
  const br = S.c('bread', 5.5);
  if (t > br) { ctx.save(); ctx.font = '900 64px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = '#FBF6EA'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 10;
    const s = '200,000,000,000', k = Math.floor(clamp((t - br) / 1.6) * s.length); ctx.strokeText(s.slice(0, k), 1300, 260); ctx.fillText(s.slice(0, k), 1300, 260);
    ctx.font = '900 40px Montserrat'; ctx.globalAlpha = clamp((t - br - 1.6) / 0.3); ctx.strokeText('MARKS FOR A LOAF', 1300, 330); ctx.fillText('MARKS FOR A LOAF', 1300, 330); ctx.restore(); }
} });
window.FACTS.push({ s: at('m_1923', 'germany', 0.2), e: START('m_2009') - 0.2, big: '1923', line: 'Prices in Germany rose so fast that by late 1923 a loaf of bread in Berlin cost about 200 billion marks.', src: 'German Bundestag; Historisches Lexikon Bayerns', x: 470, y: 720, w: 640, h: 330 });
for (let i = 0; i < 12; i++) sfx('click', at('m_1923', 'bread', i * 0.13), -32, { seed: 1000 + i, a: { f: 2400, d: 0.015 } });

// a generic long note lying on the counter, reading left to right for a camera on the customer side
shot('m_2009', SH, (S, t) => {
  place(SH.scene, BIG, [1.55, 0.876, -0.5], [-Math.PI / 2, -Math.PI / 2, 0, 'YXZ']); BIG.setZeros(14, { lead: '1', sym: '$', col: '#8fbf98', ink: '#2f5a3a', text: '#1d3a24' });
  return C(S, { p: [0.95, 1.3, -0.95], p2: [0.95, 1.3, -0.15], l: [1.55, 0.88, -0.8], l2: [1.55, 0.88, -0.2], f: 36 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ft = S.c('fourteen', 3.6);
  if (t > ft) { const n = Math.min(14, Math.floor((t - ft) / 0.12) + 1); zNum(ctx, 1200, 300, '1', n, (t - ft) / 0.3, { size: 78, width: 14, rot: -0.03, pNew: (t - ft - (n - 1) * 0.12) / 0.25, under: n === 14 ? 'FOURTEEN ZEROS' : undefined }); }
} });
window.FACTS.push({ s: at('m_2009', null, 0.4), e: at('m_2009', 'fourteen', -0.1), big: '100 trillion', line: 'Zimbabwe brings out a one hundred trillion dollar note.', src: 'Reserve Bank of Zimbabwe, issued 16 January 2009', x: 470, y: 720, w: 600, h: 300 });
for (let i = 0; i < 14; i++) sfx('pop', at('m_2009', 'fourteen', i * 0.12), -32, { seed: 1020 + i, a: { f0: 500 + i * 30, f1: 900 + i * 40, d: 0.04 } });

shot('m_bigger', SH, (S, t) => {
  shopNow(S, '£10'); queue(S, { face: 'confused' }); keeper(S, { pose: 'cross', face: 'smug' });
  return C(S, { p: [2.55, 1.75, 1.25], p2: [2.5, 1.7, 1.05], l: [0.7, 1.05, -0.2], f: 40, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const nb = S.c('numbers', 2.4);
  stamp(ctx, 480, 300, 'NOT RICHER', (t - 0.8) / 0.45, PAL.red, -0.1, 0.9);
  if (t > nb) F.bigNum(ctx, 1380, 300, 'JUST BIGGER NUMBERS', (t - nb) / 0.45, PAL.ink, 60, 0.03);
} });
sfx('thump', at('m_bigger', null, 0.95), -23, { a: { f0: 130, f1: 60, d: 0.15 } });

shot('m_back', SH, (S, t) => {
  const yo = S.c('yours', 1.9), gr = S.c('grumble', 3.6), hp = S.c('happy', 6.0), sw = gr + 0.9;
  shopNow(S, t < sw ? '£10' : '£1', { cash: t < 0.8 });
  queue(S, { face: t < sw ? 'neutral' : 'happy', dz: 0.45, skip: [0] });
  keeper(S, { pose: t < gr ? 'table' : t < sw + 0.4 ? 'present' : 'cross', face: t < gr ? 'shocked' : 'sad', talk: t > gr && t < hp + 0.8, headYaw: t > gr && t < sw + 0.4 ? -1.0 : 0, lids: t > sw ? 0.4 : undefined });
  const YP = [1.0, 0, -0.5]; SH.you.root.visible = true; SH.you.set({ pos: YP, ry: 1.4, T: S.T, pose: 'hold', face: t < yo ? 'determined' : 'tender', headPitch: 0.1, headYaw: t < gr - 0.2 ? -0.3 : 0.2 });
  const h = handsAt(SH.you, -1, [0, 0.02, 0.03]); place(SH.scene, SH.note, [h.x, h.y + 0.03, h.z], [-0.12, 1.4, 0, 'YXZ']); SH.note.setZeros(t < yo + 0.3 ? 1 : 0);
  if (t < gr - 0.2) return C(S, { p: [2.1, 1.5, 0.15], p2: [2.05, 1.48, 0.1], l: [1.0, 0.95, -0.5], f: 44, t1: gr - 0.2, dof: [0.006, 0.008] });
  return C(S, { p: [0.55, 1.55, 0.35], p2: [0.65, 1.55, 0.3], l: [2.55, 1.5, -0.75], f: 40, t0: gr - 0.2, dof: [0.004, 0.006] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const yo = S.c('yours', 1.9), gr = S.c('grumble', 3.6), hp = S.c('happy', 6.0);
  if (t < gr - 0.2) { const r = mulberry(1030); for (let i = 0; i < 14; i++) zero(ctx, 200 + r() * 1500, 160 + r() * 560, 60 + r() * 40, 1, { out: (t - 0.2 - i * 0.08) / 0.5, seed: 1030 + i, spark: false, glow: 0.5 });
    zNum(ctx, 1480, 300, '5', t < yo + 0.35 ? 1 : 0, 1, { prefix: '£', size: 100, width: 1, rot: 0.04, off: (t - yo) / 0.35 }); }
  if (t > hp) tag(ctx, 380, 300, 'Not happy', 'problem', tagIn(t, hp + 0.1), { rot: -0.05 });
} });
for (let i = 0; i < 8; i++) sfx('twinkle', at('m_back', null, 0.25 + i * 0.1), -32, { seed: 1040 + i, a: { down: 1 }, pan: -0.6 + (i % 5) * 0.3 });
zoffsfx(at('m_back', 'yours', 0), -23, 1050); sfx('paper', at('m_back', 'grumble', 0.85), -25, { seed: 1051 });

shot('m_walk', SN, (S, t) => {
  const fe = S.c('feels', 2.4);
  SN.you.root.visible = true; const x = 4.0 + t * 0.5;
  SN.you.set({ pos: [x, 0.14, -1.0], ry: Math.PI / 2 - 0.3, T: S.T, walk: t * 8, pose: 'hold', face: t < fe ? 'happy' : 'tender', headPitch: 0.15 });
  noteHeld(SN.you, 0);
  return C(S, { p: [x + 2.4, 1.35, 1.6], p2: [x + 2.6, 1.32, 1.4], l: [x + 0.3, 1.0, -1.1], f: 36, dof: [0.004, 0.006] });
}, { trans: FADE(0.5), grade: 'payoff', gamt: 0.4, over: (ctx, S, t) => {
  const fe = S.c('feels', 2.4);
  zNum(ctx, 1480, 300, '5', 0, (t - 0.4) / 0.4, { prefix: '£', size: 100, rot: 0.04 });
  if (t > fe) tag(ctx, 1480, 460, 'Feels like more', 'fact', tagIn(t, fe + 0.2), { rot: -0.04 });
} });
for (let i = 0; i < 6; i++) sfx('footstep', at('m_walk', null, 0.3 + i * 0.6), -32, { seed: 1060 + i, a: { surface: 'stone' } });
