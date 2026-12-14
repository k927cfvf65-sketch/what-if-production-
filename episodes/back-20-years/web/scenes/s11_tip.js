// THE CLEAR-OUT (2013): university, Mum's phone call, the tip, the backup that went too, the real story.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { SN, LV, DM, TP } from './world.js';
import * as F from './fx2d.js';

// ---------------------------------------------------------------- leaving home
shot('x_skip', SN, (S, t) => {
  SN.mood('day'); SN.car.visible = true; SN.car.position.set(4.4, 0, 0.6); SN.car.rotation.y = 0;
  SN.adultYou.root.visible = true; SN.adultYou.set({ pos: [5.9, 0.14, -1.1], ry: 0.4, T: S.T, pose: 'wave', face: 'happy' });
  SN.mum.root.visible = true; SN.mum.set({ pos: [6.6, 0.14, -2.4], ry: 0.1, T: S.T + 1, pose: 'wave', face: 'tender' });
  return C(S, { p: [5.3, 1.6, 4.2], p2: [5.4, 1.55, 3.6], l: [5.6, 1.0, -1.4], f: 38 });
}, { trans: FADE(0.4), over: (ctx, S, t) => tag(ctx, 380, 240, 'University', 'time', tagIn(t, S.c('uni', 1.15)), { rot: -0.05 }) });

shot('x_clear', LV, (S, t) => {
  LV.mood('day'); LV.bags.visible = true;
  LV.mum.root.visible = true; LV.mum.set({ pos: [-0.2, 0, -0.9], ry: 0.25, T: S.T, pose: 'hips', face: 'smug', sq: KF(t, [[0.3, 1], [0.45, 1.06], [0.7, 1]]) });
  return C(S, { p: [0.6, 1.5, 2.6], p2: [0.4, 1.45, 2.3], l: [-0.4, 0.8, -0.2], f: 40, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 1460, 250, 'Clear out', 'problem', tagIn(t, 0.4), { rot: 0.05 }) });
sfx('rustle', at('x_clear', null, 1.6), -25, { a: { d: 0.6 } });

// ---------------------------------------------------------------- the phone call (dorm)
function dormCall(S, o = {}) {
  DM.you.root.visible = true; DM.phone.open(1);
  DM.you.set({ pos: [0.2, 0, -0.3], ry: 0.25, T: S.T, pose: 'ear', face: o.face || 'happy', talk: !!o.talk, sq: o.sq || 1, headRoll: o.roll || 0 });
}
shot('x_call', DM, (S, t) => {
  const tp = S.c('tip', 3.45);
  dormCall(S, { face: t < tp + 0.1 ? 'happy' : 'shocked', sq: KF(t, [[tp, 1], [tp + 0.1, 1.12], [tp + 0.35, 1]]) });
  return C(S, { p: [0.6, 1.62, 1.7], p2: [0.5, 1.6, 1.45], l: [0.2, 1.35, -0.3], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'Mum, very proud', 'fact', tagIn(t, S.c('proud', 0.94)), { rot: -0.05 });
  tag(ctx, 1450, 280, 'The tip!', 'problem', tagIn(t, S.c('tip', 3.45) + 0.1), { rot: 0.05 });
} });
sfx('beep', at('x_call', null, 0.2), -28, { a: { f: 440, d: 0.3 } });

shot('x_laptop', DM, (S, t) => {
  const mc = S.c('say_mum', 1.72), yt = talking(S, 'you');
  dormCall(S, { face: yt ? 'talk' : t < mc ? 'worried' : 'shocked', talk: yt, roll: t > mc ? -0.1 : 0 });
  return C(S, { p: [0.6, 1.56, 1.35], p2: [0.5, 1.53, 1.1], l: [0.2, 1.38, -0.3], f: 34, f2: 31, dof: [0.01, 0.012], kick: [mc, 6, 0.35] });
}, { trans: WHIP(1), over: (ctx, S, t) => stamp(ctx, 1450, 300, 'GONE', (t - S.c('say_mum', 1.72)) / 0.4, PAL.red, -0.12, 1.1) });
sfx('thump', at('x_laptop', 'say_mum', 0.05), -18, { a: { f0: 110, f1: 50, d: 0.25 } });

// ---------------------------------------------------------------- the tip
const CARSTOP = [-1.5, 0, 1.2];
shot('x_drive', TP, (S, t) => {
  const pc = S.c('pile', 2.76);
  TP.tick(S.T);
  const k = E.out3(clamp(t / 1.5));
  TP.car.position.set(lerp(-16, CARSTOP[0], k), 0, lerp(3.5, CARSTOP[2], k)); TP.car.rotation.y = lerp(0.05, 0.3, k);
  const out = clamp((t - 1.6) / 0.4), w = walk(t, 1.7, pc, [-1.0, 0, 2.3], [-0.2, 0, 1.4], 13);
  TP.you.root.visible = out > 0; TP.you.set({ pos: w.pos, ry: w.moving ? w.ry : Math.PI + 0.1, walk: w.walk, T: S.T, pose: t < pc ? 'down' : 'cheeks', face: t < pc ? 'determined' : 'shocked', headPitch: t > pc ? -0.35 : 0 });
  return CK(S, [[0, { p: [-6, 1.4, 6.5], l: [-8, 0.8, 3.0], f: 34 }], [1.4, { p: [-3.5, 1.5, 5.6], l: [-1.6, 0.8, 1.4], f: 36 }], [pc, { p: [0.35, 1.35, 3.1], l: [-0.2, 1.3, 0.8], f: 38 }], [pc + 1.5, { p: [0.9, 0.95, 3.0], l: [0.0, 2.2, -4.0], f: 44 }]]);
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'Record time', 'time', tagIn(t, 0.4), { rot: -0.05 });
  tag(ctx, 1450, 260, 'A mountain of rubbish', 'problem', tagIn(t, S.c('pile', 2.76) + 0.4), { rot: 0.05 });
} });
sfx('whoosh', at('x_drive', null, 0.0), -20, { a: { d: 1.2, lo: 120, hi: 1800, peak: 0.6 } });
sfx('thump', at('x_drive', null, 1.45), -24, { a: { f0: 90, f1: 50, d: 0.2 } });
sfx('thump', at('x_drive', null, 1.8), -26, { a: { f0: 200, f1: 120, d: 0.08, click_amt: 0.5 } });

// memory-stick and maths-book sketches
const DRAWX = {
  stick: (c, w, h, k) => { pathK(c, [[-90, -30], [60, -30], [60, 30], [-90, 30], [-90, -30]], k * 1.6); if (k > 0.6) pathK(c, [[60, -18], [100, -18], [100, 18], [60, 18]], (k - 0.6) * 3); },
  book: (c, w, h, k) => { pathK(c, [[-100, -110], [100, -110], [100, 110], [-100, 110], [-100, -110]], k * 1.6); if (k > 0.5) { c.save(); c.strokeStyle = '#C9473A'; pathK(c, [[-40, -10], [40, -10], [40, 20], [-40, 20], [-40, -10]], (k - 0.5) * 3); c.restore(); }
    if (k > 0.8) { c.save(); c.strokeStyle = '#b8a890'; c.lineWidth = 14; c.beginPath(); c.moveTo(-60, -10); c.lineTo(-20, -10); c.moveTo(20, 20); c.lineTo(60, 20); c.stroke(); c.restore(); c.font = '700 40px Caveat'; c.textAlign = 'center'; c.fillText('MATHS', 0, -60); } },
};
function pathK(ctx, pts, k) { F.pathK(ctx, pts, k); }
shot('x_backup', TP, (S, t) => {
  const fc = S.c('future', 1.35), bc = S.c('backup', 3.18);
  TP.tick(S.T); TP.car.position.set(...CARSTOP); TP.car.rotation.y = 0.3;
  TP.you.root.visible = true; TP.you.set({ pos: [-0.2, 0, 1.4], ry: -0.3, T: S.T, pose: t < bc ? 'think' : 'cheer', face: t < fc ? 'sad' : t < bc ? 'surprised' : 'laugh', sq: KF(t, [[bc, 1], [bc + 0.12, 0.88], [bc + 0.35, 1.1], [bc + 0.6, 1]]) });
  return C(S, { p: [-0.55, 1.62, 3.5], p2: [-0.5, 1.6, 3.3], l: [0.35, 1.45, 1.4], f: 36, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  F.thought(ctx, 1450, 260, 'BACKUP!', clamp((t - S.c('backup', 3.18)) / 0.4), { size: 60, r: 140 });
  F.sketch(ctx, 1260, 650, 300, 220, -0.05, (t - S.c('stick', 4.85)) / 1.0, DRAWX.stick, 'memory stick');
  F.sketch(ctx, 1640, 660, 300, 320, 0.06, (t - S.c('book', 5.7)) / 1.0, DRAWX.book, 'taped inside');
} });
sfx('pop', at('x_backup', 'backup', 0.0), -20, { a: { f0: 500, f1: 1100, d: 0.09 } });
sfx('scribble', at('x_backup', 'stick', 0.2), -24, { a: { d: 0.4 } }); sfx('scribble', at('x_backup', 'book', 0.2), -24, { a: { d: 0.4 }, seed: 31 });

shot('x_book', TP, (S, t) => {
  TP.tick(S.T); TP.car.position.set(...CARSTOP); TP.car.rotation.y = 0.3;
  TP.mathsBook.visible = true; TP.mathsBook.position.set(0.9, 2.75, -5.4); TP.mathsBook.rotation.set(0.5, 0.4, 0.2);
  TP.you.root.visible = true; TP.you.set({ pos: [-0.2, 0, 1.4], ry: Math.PI + 0.1, T: S.T, pose: 'down', face: t < 0.6 ? 'surprised' : 'sad', headPitch: -0.3, sq: KF(t, [[0.6, 1], [1.0, 0.94]]) });
  return C(S, { p: [0.2, 1.4, 3.6], p2: [0.25, 1.6, 3.0], l: [0.5, 2.2, -5.0], f: 34, f2: 26 });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const b = toScreen(TP.mathsBook.position); tag(ctx, b.x + 260, b.y - 200, 'Maths book', 'problem', tagIn(t, 1.0), { rot: 0.05, to: { x: b.x, y: b.y } });
  stamp(ctx, 420, 320, 'GONE TOO', (t - 1.6) / 0.45, PAL.red, -0.12, 0.9);
} });
sfx('thump', at('x_book', null, 1.62), -22, { a: { f0: 110, f1: 50, d: 0.25 } });

// ---------------------------------------------------------------- the real story (anonymous figure, no likeness)
shot('x_real', TP, (S, t) => {
  const dc = S.c('drive', 4.4);
  TP.tick(S.T); TP.car.visible = false;
  const p = [-3.2, 0, -0.4];
  TP.wales.root.visible = true; TP.wales.set({ pos: p, ry: Math.PI, T: S.T, pose: t < dc - 0.2 ? 'hold' : t < dc + 0.3 ? 'present' : 'down', face: 'neutral' });
  const h = worldOf(TP.wales.arms[1].hand), k = clamp((t - dc) / 0.8);
  if (t < dc) place(TP.scene, TP.drive, [h.x, h.y, h.z]);
  else place(TP.scene, TP.drive, [lerp(h.x, -4.0, k), lerp(h.y, 1.15, k) + Math.sin(k * Math.PI) * 0.9, lerp(h.z, -1.8, k)], [k * 6, k * 4, 0]);
  return CK(S, [[0, { p: [-2.0, 1.6, 3.2], l: [-3.4, 1.2, -1.2], f: 38 }], [dc - 0.3, { p: [-2.3, 1.5, 2.4], l: [-3.4, 1.3, -0.8], f: 34 }], [dc + 1.0, { p: [-2.6, 1.6, 2.2], l: [-3.9, 1.1, -1.7], f: 34 }]], { dof: [0.004, 0.006] });
}, { trans: FADE(0.4), grade: 'memory', gamt: 0.4, over: (ctx, S, t) => {
  stamp(ctx, 420, 300, 'TRUE STORY', (t - 0.4) / 0.45, PAL.green, -0.12, 0.9);
  tag(ctx, 1450, 250, 'Wales, 2013', 'time', tagIn(t, S.c('wales', 2.44)), { rot: -0.04 });
} });
window.FACTS.push({ s: at('x_real', 'btc', 0.0), e: START('x_still') + 1.2, big: 'ABOUT 8,000 COINS', line: 'On a hard drive thrown out in Wales in 2013. Never recovered.', src: 'Court reports, 2013 to 2025', x: 520, y: 640, w: 640, h: 330 });
sfx('thump', at('x_real', null, 0.42), -22, { a: { f0: 150, f1: 70, d: 0.12 } });
sfx('whoosh', at('x_real', 'drive', 0.0), -24, { a: { d: 0.6, lo: 400, hi: 3000 } }); sfx('thump', at('x_real', 'drive', 0.8), -22, { a: { f0: 180, f1: 90, d: 0.1, click_amt: 0.6 } });

shot('x_still', TP, (S, t) => {
  TP.tick(S.T); TP.car.visible = false;
  TP.arm.rotation.z = 0.5 + Math.sin(S.T * 0.8) * 0.25;
  return C(S, { p: [2.5, 1.3, 5.5], p2: [1.8, 1.8, 4.6], l: [1.0, 1.8, -7.0], f: 38, f2: 34 });
}, { trans: DISS(0.4), over: (ctx, S, t) => tag(ctx, 1450, 260, 'Still buried', 'problem', tagIn(t, S.c('landfill', 1.57) + 0.2), { rot: -0.05 }) });

shot('x_beat', TP, (S, t) => {
  const sp = S.c('spring', 3.64);
  TP.tick(S.T); TP.car.position.set(...CARSTOP); TP.car.rotation.y = 0.3;
  TP.you.root.visible = true; TP.you.set({ pos: [-0.65, 0, 1.75], ry: 0.5, seated: true, T: S.T, pose: t < sp ? 'think' : 'facepalm', face: t < sp ? 'sad' : 'smug', headPitch: 0.15 });
  return C(S, { p: [0.5, 1.15, 3.9], p2: [0.4, 1.12, 3.6], l: [-0.7, 1.05, 1.6], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 380, 240, '20 years of knowledge', 'money', tagIn(t, 0.5), { rot: -0.05 });
  stamp(ctx, 1430, 320, 'SPRING CLEAN 1  YOU 0', (t - S.c('spring', 3.64) - 0.3) / 0.45, PAL.red, -0.1, 0.62);
} });
sfx('thump', at('x_beat', 'spring', 0.32), -22, { a: { f0: 150, f1: 70, d: 0.12 } });
