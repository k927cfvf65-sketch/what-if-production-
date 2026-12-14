// THE CRASH (2008): Mum's savings, the felt-tip charts, the bank, the fall, the house kept, the book found.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { LV, KI, SN, BR, SOFA_SEAT } from './world.js';
import { KSEAT, KSEAT_RY, BED } from './s1_open.js';
import * as F from './fx2d.js';

// TV pictures (generic news: no channel names or logos)
const newsDown = (x, w, h) => {
  x.fillStyle = '#1b2333'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, i * h / 6); x.lineTo(w, i * h / 6); x.stroke(); }
  x.strokeStyle = '#e8483a'; x.lineWidth = 12; x.lineJoin = 'round'; x.beginPath(); x.moveTo(w * 0.06, h * 0.2); [[0.2, 0.26], [0.32, 0.22], [0.45, 0.4], [0.55, 0.36], [0.7, 0.62], [0.82, 0.58], [0.92, 0.78]].forEach(([a, b]) => x.lineTo(w * a, h * b)); x.stroke();
  x.fillStyle = '#C8643C'; x.fillRect(0, h * 0.82, w, h * 0.13); x.fillStyle = '#fff'; x.font = `800 ${h * 0.07}px Montserrat`; x.fillText('MARKETS FALL', w * 0.04, h * 0.91);
};
const newsBank = (x, w, h) => {
  x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fb8d8'; x.fillRect(w * 0.35, h * 0.12, w * 0.3, h * 0.66);
  x.fillStyle = '#26324f'; for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) x.fillRect(w * (0.37 + c * 0.07), h * (0.15 + r * 0.068), w * 0.045, h * 0.04);
  x.fillStyle = '#C9473A'; x.fillRect(0, h * 0.8, w, h * 0.15); x.fillStyle = '#fff'; x.font = `900 ${h * 0.075}px Montserrat`; x.fillText('GIANT BANK COLLAPSES', w * 0.04, h * 0.9);
};
const fallChart = (k) => (x, w, h) => {
  x.fillStyle = '#121826'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.1)'; x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, i * h / 6); x.lineTo(w, i * h / 6); x.stroke(); }
  const pts = [[0.05, 0.18], [0.12, 0.2], [0.2, 0.17], [0.28, 0.27], [0.36, 0.3], [0.44, 0.36], [0.52, 0.5], [0.58, 0.62], [0.66, 0.6], [0.74, 0.72], [0.82, 0.78], [0.9, 0.84]];
  const n = Math.max(2, Math.floor(pts.length * k)); x.strokeStyle = '#e8483a'; x.lineWidth = 10; x.lineJoin = 'round'; x.beginPath(); pts.slice(0, n).forEach(([a, b], i) => (i ? x.lineTo(w * a, h * b) : x.moveTo(w * a, h * b))); x.stroke();
  x.fillStyle = '#9fb8d8'; x.font = `700 ${h * 0.06}px Inter`; x.fillText('OCT 2007', w * 0.04, h * 0.95); x.fillText('MAR 2009', w * 0.78, h * 0.95);
};
function tvRoom(S, o = {}) { LV.mood(o.mood || 'night'); LV.tvLight.intensity = 1.8; LV.rig.fills[2].intensity = 0.6; }

shot('c_skip', LV, (S, t) => {
  tvRoom(S); LV.tv.screen('down', newsDown);
  LV.mum.root.visible = true; LV.mum.set({ pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'worried' });
  return C(S, { p: [0.4, 1.25, 1.3], p2: [-0.6, 1.05, 0.5], l: [-2.6, 0.75, -0.2], f: 40, f2: 34, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), vig: 0.5 });
sfx('thump', at('c_skip', 'year'), -18, { a: { f0: 70, f1: 38, d: 0.7, click_amt: 0.05 } });

// Mum's savings, all in shares (kitchen, evening)
function mumAtLaptop(S, t, o = {}) {
  KI.mood('eve'); KI.laptop.visible = true;
  KI.laptop.screen(o.screen || 'up', o.draw || ((x, w, h) => { x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4E9A62'; x.lineWidth = 9; x.beginPath(); x.moveTo(30, h * 0.8); [[0.25, 0.7], [0.4, 0.62], [0.55, 0.5], [0.7, 0.42], [0.85, 0.3], [0.95, 0.22]].forEach(([a, b]) => x.lineTo(w * a, h * b)); x.stroke(); x.fillStyle = '#26324f'; x.font = '800 30px Montserrat'; x.fillText('MY SAVINGS', 30, 46); }));
  KI.mum.root.visible = true; KI.mum.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: o.pose || 'type', face: o.face || 'happy', headPitch: 0.15, look: { x: 0, y: 0.3 } });
}
shot('c_mum', KI, (S, t) => {
  mumAtLaptop(S, t);
  return C(S, { p: [-0.3, 1.48, 1.7], p2: [-0.2, 1.45, 1.55], l: [0.72, 1.05, 0.3], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'All of it in shares', 'money', tagIn(t, 0.5), { rot: -0.05 }) });

// first life: the house sold (memory)
shot('c_first', SN, (S, t) => {
  const hc = S.c('house', 2.2);
  SN.mood('day'); SN.car.visible = true; SN.car.position.set(5.0, 0, -0.5); SN.car.rotation.y = 0;
  SN.mum.root.visible = true; SN.mum.set({ pos: [6.2, 0.14, -1.8], ry: 0.3, T: S.T, pose: 'hold', face: 'sad', headPitch: 0.15 });
  SN.you.root.visible = true; SN.you.set({ pos: [6.9, 0.14, -1.6], ry: -0.3, T: S.T, pose: 'down', face: 'sad', headYaw: -0.4 });
  return C(S, { p: [6.4, 1.6, 3.2], p2: [6.4, 1.55, 2.6], l: [6.3, 1.2, -2.2], f: 38 });
}, { trans: FADE(0.5), grade: 'memory', gamt: 0.55, over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'First life', 'time', tagIn(t, 0.3), { rot: -0.05 });
  F.bigNum(ctx, 1480, 300, 'almost half', (t - S.c('half', 1.22)) / 0.4, PAL.red, 70, 0.04);
  const d = toScreen([6.6, 2.4, -2.9]); stamp(ctx, d.x, d.y - 40, 'SOLD', (t - S.c('house', 2.2)) / 0.45, PAL.red, -0.15, 1.1);
} });
sfx('thump', at('c_first', 'house', 0.05), -20, { a: { f0: 150, f1: 70, d: 0.14 } });

// begging, felt-tip charts (living room)
const ME = [-0.02, 0, 0.0];
shot('c_beg', LV, (S, t) => {
  const ch = S.c('charts', 1.84);
  LV.mood('eve'); LV.chart.visible = true;
  LV.mum.root.visible = true; LV.mum.set({ pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'cross', face: t < ch ? 'smug' : 'confused', headPitch: t > ch ? 0.25 : 0, look: { x: 0, y: t > ch ? 0.4 : 0 } });
  LV.you.root.visible = true; LV.you.set({ pos: ME, ry: angTo(ME, SOFA_SEAT(0)), T: S.T, pose: t < ch ? 'beg' : 'point', face: 'worried', talk: t < ch, headPitch: t > ch ? 0.3 : 0, sq: 1 + Math.sin(S.T * 9) * 0.015 });
  return CK(S, [[0, { p: [-1.5, 1.35, 1.0], l: [0.45, 0.95, -0.1], f: 36 }], [ch - 0.2, { p: [-1.35, 1.3, 0.85], l: [0.4, 0.9, -0.1], f: 36 }], [ch + 0.6, { p: [-0.62, 1.05, 0.35], l: [-0.4, 0.44, -0.2], f: 32 }]], { dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => tag(ctx, 1460, 250, 'Felt tip', 'fact', tagIn(t, S.c('charts', 1.84) + 0.5), { rot: 0.05 }) });
for (let i = 0; i < 4; i++) sfx('scribble', at('c_beg', 'charts', 0.2 + i * 0.35), -26, { seed: 300 + i });

shot('c_listen', LV, (S, t) => {
  const fc = S.c('finally', 1.74);
  LV.mood('eve'); LV.chart.visible = true;
  LV.mum.root.visible = true; LV.mum.set({ pos: SOFA_SEAT(0), ry: -Math.PI / 2, seated: true, T: S.T, pose: t < fc ? 'think' : 'table', face: t < fc ? 'confused' : 'determined', headPitch: t > fc ? Math.sin((t - fc) * 8) * 0.12 * clamp(2 - (t - fc)) : 0.05 });
  return C(S, { p: [-0.5, 1.4, 0.35], p2: [-0.4, 1.38, 0.3], l: [1.0, 1.28, -0.1], f: 32, dof: [0.01, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  F.sketch(ctx, 420, 470, 300, 380, -0.06, clamp(t / 0.6), F.DRAW.slab, 'he knew!');
  stamp(ctx, 1460, 300, 'LISTENING', (t - S.c('finally', 1.74) - 0.3) / 0.45, PAL.green, -0.1, 0.8);
} });

// warning everyone on the street with a felt-tip sign
const SIGN = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), W3.mat('#ffffff', 0.85, { side: THREE.DoubleSide, map: W3.tex('warnsign', 500, 360, (x, w, h) => {
  x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a1d14'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = '#C9473A'; x.font = '700 92px Caveat'; x.textAlign = 'center'; x.fillText('SELL NOW!!', w / 2, 140); x.fillStyle = '#1f3f8a'; x.font = '700 58px Caveat'; x.fillText('crash in Sept', w / 2, 240); x.fillText('trust me', w / 2, 315);
}) })); m.visible = false; SN.scene.add(m); return m; })();
const snR = SN.reset; SN.reset = () => { snR(); SIGN.visible = false; };
shot('c_warn', SN, (S, t) => {
  const fc = S.c('felt', 1.44);
  SN.mood('day');
  const me = [1.2, 0.14, -1.2];
  SN.you.root.visible = true; SN.you.set({ pos: me, ry: 0.2, T: S.T, pose: 'hold', face: t < fc ? 'determined' : 'sad', talk: t < fc + 0.5, headYaw: Math.sin(t * 2) * 0.3 });
  const h = worldOf(SN.you.arms[1].hand), h2 = worldOf(SN.you.arms[0].hand);
  place(SN.scene, SIGN, [(h.x + h2.x) / 2, (h.y + h2.y) / 2 + 0.16, (h.z + h2.z) / 2 + 0.06], [0, 0.2, 0]);
  [0, 1, 2, 3].forEach((i) => { const P = SN.q[i]; const z = -2.15 + (i % 2) * 0.35, dir = i % 2 ? 1 : -1, x0 = dir > 0 ? -2.5 : 5.0;
    const x = x0 + dir * ((t + i * 0.9) * 1.1); P.root.visible = true; P.set({ pos: [x, 0.14, z], ry: dir * Math.PI / 2, walk: t * 13 + i, T: S.T, pose: 'down', face: 'neutral', headYaw: Math.abs(x - 1.2) < 1 ? -dir * 0.2 : 0 }); });
  return C(S, { p: [1.45, 1.25, 1.6], p2: [1.4, 1.22, 1.35], l: [1.2, 1.0, -1.3], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 240, 'Age 14', 'time', tagIn(t, S.c('felt', 1.44) + 0.3), { rot: -0.05 }) });
for (let i = 0; i < 8; i++) sfx('footstep', at('c_warn', null, 0.2 + i * 0.5), -30, { a: { surface: 'tile' }, seed: 310 + i });

// the bank collapses, the market falls (TV)
shot('c_lehman', LV, (S, t) => {
  const bk = S.c('bank', 1.89);
  tvRoom(S); LV.tv.screen(t < bk ? 'down' : 'bank', t < bk ? newsDown : newsBank);
  LV.mum.root.visible = true; LV.mum.set({ pos: SOFA_SEAT(-0.3), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'worried' });
  LV.you.root.visible = true; LV.you.set({ pos: SOFA_SEAT(0.4), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'smug', headYaw: 0.25 });
  return C(S, { p: [-0.9, 1.0, 0.35], p2: [-1.6, 0.92, 0.05], l: [-2.6, 0.75, -0.2], f: 32, f2: 28 });
}, { trans: WHIP(-1), vig: 0.5 });
window.FACTS.push({ s: at('c_lehman', 'collapse', -0.3), e: START('c_fall') - 0.1, big: '15 SEP 2008', line: 'A giant bank files for bankruptcy, the largest in US history.', src: 'Bankruptcy filing, 15 September 2008', x: 1380, y: 560, w: 640, h: 330 });
sfx('paper', at('c_lehman', 'collapse', -0.25), -22);

shot('c_fall', LV, (S, t) => {
  tvRoom(S); const k = clamp((t - 0.2) / 2.0);
  LV.tv.screen('fall' + Math.floor(k * 12), fallChart(k));
  const c = LV.tv.screenMesh.localToWorld(V([0, 0, 0]));
  return C(S, { p: [c.x + 0.62, c.y + 0.02, c.z + 0.02], p2: [c.x + 0.5, c.y + 0.01, c.z], l: [c.x, c.y, c.z], f: 36 });
}, { trans: DISS(0.2), vig: 0.55, over: (ctx, S, t) => F.bigNum(ctx, 520, 760, '-57%', (t - S.c('pct', 2.2)) / 0.4, PAL.red, 120, -0.04) });
window.FACTS.push({ s: at('c_fall', 'pct', 0.3), e: START('c_safe') - 0.1, big: 'ABOUT -57%', line: 'The S&P 500 from its Oct 2007 peak to its Mar 2009 low.', src: 'Atlanta Fed, Notes from the Vault, Sept 2009', x: 1400, y: 380, w: 620, h: 320 });
for (let i = 0; i < 4; i++) sfx('whoosh', at('c_fall', null, 0.3 + i * 0.5), -30, { a: { d: 0.45, lo: 900 - i * 150, hi: 3000 - i * 400, peak: 0.6 }, seed: 320 + i });

// safe: Mum hugs you (kitchen, evening)
shot('c_safe', KI, (S, t) => {
  const hc = S.c('house', 2.13);
  KI.mood('eve');
  const a = [-0.44, 0, 0.75], b = [0.04, 0, 0.75];
  KI.mum.root.visible = true; KI.mum.set({ pos: a, ry: angTo(a, b), T: S.T, pose: 'hug', face: 'tender', lids: 1, headRoll: 0.1, headYaw: -0.75, sq: 1 + Math.sin(S.T * 1.3) * 0.01 });
  KI.you.root.visible = true; KI.you.set({ pos: b, ry: angTo(b, a), T: S.T, pose: 'hug', face: 'happy', headRoll: -0.1, headYaw: 0.75 });
  return C(S, { p: [-0.15, 1.42, 2.45], p2: [-0.17, 1.4, 2.2], l: [-0.2, 1.15, 0.75], f: 32, dof: [0.008, 0.01] });
}, { trans: FADE(0.4), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  stamp(ctx, 1480, 280, 'SAFE', (t - 0.6) / 0.45, PAL.green, -0.12, 1.0);
  tag(ctx, 1450, 520, 'House: kept', 'fact', tagIn(t, S.c('house', 2.13) + 0.2), { rot: 0.05 });
} });
sfx('thump', at('c_safe', null, 0.62), -22, { a: { f0: 150, f1: 70, d: 0.12 } });

// Mum asks you about everything (kitchen, day)
const ASKS = [['weather', 'The weather?'], ['lottery', 'The lottery?'], ['kettle', 'Which kettle?']];
shot('c_asks', KI, (S, t) => {
  KI.mood('day');
  const m = [-0.6, 0, 0.55], y = [0.55, 0, 0.9];
  const kt = S.c('kettle', 4.32);
  KI.mum.root.visible = true; KI.mum.set({ pos: m, ry: t < kt ? angTo(m, y) : angTo(m, [-1.3, 0, -1.95]), T: S.T, pose: t < kt ? 'present' : 'point', face: 'talk', talk: t > 2.6, headYaw: t > kt ? 0.4 : 0 });
  KI.you.root.visible = true; KI.you.set({ pos: y, ry: angTo(y, m), T: S.T, pose: 'cross', face: t < 3.5 ? 'smug' : 'confused', headPitch: -0.12 });
  return C(S, { p: [0.1, 1.5, 2.6], p2: [0.0, 1.45, 2.35], l: [-0.2, 1.05, 0.3], f: 38, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  ASKS.forEach(([c, s], i) => tag(ctx, 1420 + i * 30, 250 + i * 130, s, 'fact', tagIn(t, S.c(c, 3 + i * 0.6)), { rot: (i % 2 ? 1 : -1) * 0.05 }));
} });
ASKS.forEach(([c], i) => sfx('pop', at('c_asks', c, 0.05), -26, { a: { f0: 500 + i * 120, f1: 900 + i * 150, d: 0.06 } }));

// Mum finds the Future Book under the bed
shot('c_found', BR, (S, t) => {
  const nv = S.c('novel', 3.67), fr = S.c('far', 5.75);
  BR.mood('day');
  const mp = [-0.05, -0.32, -0.75];
  const pull = E.out2(clamp((t - 0.6) / 0.8)), op = E.io2(clamp((t - 1.8) / 0.5));
  BR.mum.root.visible = true; BR.mum.set({ pos: mp, ry: -Math.PI / 2 + pull * 0.9, T: S.T, pose: pull < 0.95 ? 'reach' : 'hold', face: t < nv ? 'surprised' : t < fr ? 'happy' : 'laugh', headPitch: pull > 0.9 ? 0.4 : 0.1, look: { x: 0, y: 0.5 } });
  BR.book.visible = true; BR.book.page('money'); BR.book.open(op);
  if (pull < 0.95) BR.book.position.set(lerp(-0.6, -0.25, pull), 0.02 + pull * 0.4, -0.75), BR.book.rotation.set(0, 0, 0);
  else { const h = worldOf(BR.mum.arms[1].hand), h2 = worldOf(BR.mum.arms[0].hand); BR.book.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 + 0.03, (h.z + h2.z) / 2); BR.book.rotation.set(0.5, BR.mum.root.rotation.y + Math.PI, 0); }
  return C(S, { p: [-0.4, 1.25, 0.55], p2: [-0.35, 1.22, 0.42], l: [-0.1, 0.85, -0.75], f: 38, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  F.thought(ctx, 1450, 300, 'a novel?', clamp((t - S.c('novel', 3.67)) / 0.4), { size: 56, r: 140 });
  tag(ctx, 420, 260, 'A bit far-fetched', 'problem', tagIn(t, S.c('far', 5.75) + 0.3), { rot: -0.05 });
} });
sfx('rustle', at('c_found', null, 0.6), -24, { a: { d: 0.6 } }); sfx('flap', at('c_found', null, 1.9), -24, { seed: 11 });
