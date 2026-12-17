// THE EVENING (Mum home, the washing up), CARDS WITH NANA (the hundred minutes) and MIDNIGHT (every zero goes, the minutes stay).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { BR, KI } from './world.js';
import * as PR from '../props.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, thinkZero, zero, zNum, zsfx, zoffsfx, sparkles, DOODLE, doodle, sayBubble } from './zfx.js';
import { KSEAT, KSEAT_RY, NANA, TIMER, handsAt, youSeat, nanaSit, kidBed, BED } from './s1_open.js';
const { mat, box, cyl } = W3;
const grey = { fill: '#d5d9de', ink: '#5a6470' };

// ---------------------------------------------------------------- kitchen bits for the evening
const eve = () => { KI.mood('eve'); KI.paper.mesh.visible = false; KI.pen.visible = false; };
const night = () => { KI.mood('night'); KI.fairy.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false; };
const cards = () => { KI.tableCards.visible = true; };
// Nana's glasses come off when she laughs
const NGLASS = KI.nana.headG.children.filter(m => m.isMesh && m.material && m.material.metalness === 0.9);
const glasses = (on) => NGLASS.forEach(m => (m.visible = on));
// a stack of plates and a bowl of suds at the sink
const SINK = [0.55, 0, -1.5];
const DISHES = new THREE.Group(); KI.scene.add(DISHES);
for (let i = 0; i < 4; i++) DISHES.add(W3.at(cyl(0.11, 0.08, 0.014, mat('#f4f1ea', 0.3), 28), 0, 0.007 + i * 0.016, 0));
const kiReset = KI.reset; KI.reset = () => { kiReset(); glasses(true); DISHES.visible = false; };
const mumSeat = (S, o = {}) => { KI.mum.root.visible = true; KI.mum.set({ pos: NANA, seated: true, T: S.T, pose: 'table', face: 'neutral', ...o }); };
const timerOn = (txt = '10:00') => { place(KI.scene, TIMER, [0.62, 0.81, -0.12], [-0.35, -0.5, 0, 'YXZ']); TIMER.setText(txt, 'MINUTES'); };

// a payslip with a pound sign (Mum's pay)
const payslip = (c, R, z = 0) => {
  const s = R * 0.9; c.save(); c.rotate(-0.08);
  c.fillStyle = '#fbf8f1'; c.strokeStyle = '#2A1D14'; c.lineWidth = 5; c.fillRect(-s * 0.36, -s * 0.42, s * 0.72, s * 0.84); c.strokeRect(-s * 0.36, -s * 0.42, s * 0.72, s * 0.84);
  c.fillStyle = '#c9c2b2'; for (let i = 0; i < 3; i++) c.fillRect(-s * 0.26, -s * 0.3 + i * s * 0.12, s * (0.5 - i * 0.1), s * 0.05);
  c.fillStyle = '#2A1D14'; c.font = `900 ${s * 0.3}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('£', -s * 0.12, s * 0.2);
  if (z > 0) zero(c, s * 0.14, s * 0.2, s * 0.28 * z, 1, { spark: false, glow: 0.4 });
  c.restore();
};

// ======================================================================= THE EVENING
shot('e_home', KI, (S, t) => {
  const si = S.c('since', 2.0), ey = S.c('eyes', 3.6);
  eve();
  if (t < ey) {
    const D = [-0.1, 0, -0.95], w = walk(t, 0.1, 1.7, [-2.0, 0, 0.9], D, 9);
    KI.mum.root.visible = true; KI.mum.set({ pos: w.pos, ry: w.moving ? w.ry : 0.3, T: S.T, walk: w.walk, pose: 'down', face: 'sleepy', lids: 0.35, headPitch: 0.15, lean: 0.06 });
    return C(S, { p: [2.0, 1.55, 1.85], p2: [1.85, 1.5, 1.65], l: [-0.6, 0.95, -0.4], f: 38, t1: ey });
  }
  const k = clamp((t - ey) / 0.8);
  mumSeat(S, { face: 'sleepy', lids: lerp(0.4, 1, E.io2(k)), headPitch: 0.15 * k, headRoll: 0.08 * k, lean: -0.04 });
  return C(S, { p: [1.15, 1.42, 1.25], p2: [1.05, 1.4, 1.1], l: [0.15, 1.15, -0.66], f: 34, t0: ey, dof: [0.006, 0.008] });
}, { trans: FADE(0.5), vig: 0.45, over: (ctx, S, t) => {
  const si = S.c('since', 2.0), ey = S.c('eyes', 3.6);
  tag(ctx, 380, 260, '7:00 pm', 'time', tagIn(t, 0.3), { rot: -0.05 });
  if (t > si && t < ey) tag(ctx, 1460, 300, 'Up since 6:00 am', 'problem', tagIn(t, si + 0.1), { rot: 0.05 });
  if (t > ey) { const h = headTop(KI.mum); F.battery(ctx, Math.min(W - 200, h.x + 300), Math.max(200, h.y + 60), 0.12, clamp((t - ey - 0.3) / 0.4), 1.2); }
} });
for (let i = 0; i < 5; i++) sfx('footstep', at('e_home', null, 0.2 + i * 0.32), -31, { seed: 1100 + i, a: { surface: 'tile' } });
sfx('thump', at('e_home', 'eyes', 0.1), -29, { a: { f0: 110, f1: 60, d: 0.2 } });

shot('e_pay', KI, (S, t) => {
  const rm = S.c('remember', 2.4);
  eve(); mumSeat(S, { face: 'sleepy', lids: 1, headPitch: 0.15, headRoll: 0.08 });
  youSeat(S, { pose: t < rm ? 'think' : 'table', face: t < rm ? 'determined' : 'worried', headYaw: 0.15, look: { x: 0.1, y: 0 }, lids: t < rm && t > 0.5 ? 0.3 : undefined });
  return C(S, { p: [-0.5, 1.22, 1.1], p2: [-0.42, 1.2, 1.0], l: [0.5, 1.0, 0.0], f: 42, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const rm = S.c('remember', 2.4);
  if (t < rm + 0.15) think(ctx, KI.you, (c, R) => payslip(c, R, E.outBack(clamp((t - 1.0) / 0.4))), (t - 0.3) / 0.4, { dx: 230, dy: -60, r: 100 });
  else think(ctx, KI.you, (c, R) => { DOODLE.sweets(c, R * 0.95); c.fillStyle = '#C9473A'; c.font = `900 ${R * 0.36}px Montserrat`; c.textAlign = 'center'; c.fillText('£10', R * 0.05, R * 0.62); }, 1, { dx: 230, dy: -60, r: 100 });
  if (t > rm) tag(ctx, 400, 300, 'Prices would go up', 'problem', tagIn(t, rm + 0.2), { rot: -0.05 });
} });
zsfx(at('e_pay', null, 1.0), -27, 1110); sfx('pop', at('e_pay', 'remember', 0.15), -26, { seed: 1111 }); 

shot('e_wash', KI, (S, t) => {
  const no = S.c('no', 1.9);
  eve(); mumSeat(S, { face: 'sleepy', lids: t < no + 0.4 ? 1 : 0.3, headPitch: 0.1, headYaw: t > no + 0.4 ? 0.7 : 0, look: { x: 0.4, y: 0 } });
  KI.you.root.visible = true; KI.you.set({ pos: SINK, ry: Math.PI - 0.35, T: S.T, pose: 'type', face: 'happy', headPitch: 0.12, look: { x: 0, y: 0.4 },
    armsAdd: { r: [Math.sin(S.T * 9) * 0.12, 0, 0], l: [Math.sin(S.T * 9 + 1.6) * 0.12, 0, 0] } });
  place(KI.scene, DISHES, [0.95, 0.91, -1.95], [0, 0, 0]);
  return C(S, { p: [1.65, 1.38, -2.15], p2: [1.6, 1.37, -2.1], l: [0.35, 1.08, -1.15], f: 44, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const no = S.c('no', 1.9);
  const s = toScreen([0.55, 0.98, -1.95]), r = mulberry(1120);
  for (let i = 0; i < 14; i++) { const ph = (t * (0.4 + r() * 0.3) + r()) % 1, x = s.x + (r() - 0.5) * 220 + Math.sin(t * 2 + i) * 14, y = s.y - ph * 260, rd = 8 + r() * 16;
    ctx.save(); ctx.globalAlpha = (1 - ph) * 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, rd, 0, TAU); ctx.stroke();
    ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(x - rd * 0.3, y - rd * 0.3, rd * 0.25, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); }
  tag(ctx, 380, 260, 'Washing up', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  if (t > no) stamp(ctx, 1450, 330, 'NO ZEROS', (t - no - 0.05) / 0.45, PAL.red, -0.08, 0.9);
} });
for (let i = 0; i < 6; i++) sfx('rustle', at('e_wash', null, 0.2 + i * 0.45), -33, { seed: 1130 + i, a: { d: 0.3 } });
sfx('click', at('e_wash', null, 1.2), -32, { a: { f: 2600, d: 0.02 } }); sfx('thump', at('e_wash', 'no', 0.15), -24, { a: { f0: 140, f1: 70, d: 0.14 } });

shot('e_mum', KI, (S, t) => {
  const sm = S.c('say_mum', 0.2), tk = talking(S, 'mum');
  eve();
  const MP = [-0.15, 0, -1.05];
  KI.mum.root.visible = true; KI.mum.set({ pos: MP, ry: angTo(MP, SINK) - 0.15, T: S.T, pose: 'hips', face: t < sm + 1.7 ? 'confused' : 'happy', talk: tk, headPitch: -0.05, headRoll: -0.1, lids: t < sm + 1.7 ? 0.15 : 0 });
  KI.you.root.visible = true; KI.you.set({ pos: SINK, ry: Math.PI - 1.9 * E.io2(clamp((t - 0.6) / 0.5)), T: S.T, pose: 'type', face: t < 1.0 ? 'surprised' : 'smug', headPitch: 0.0 });
  place(KI.scene, DISHES, [0.95, 0.91, -1.95], [0, 0, 0]);
  return C(S, { p: [1.65, 1.5, -0.25], p2: [1.6, 1.49, -0.32], l: [-0.15, 1.3, -1.05], f: 38, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  sayBubble(ctx, S, t, KI.mum, { dx: -60, dy: -270, maxW: 640, size: 52 });  // Mum's line, shown as a speech bubble
} });
sfx('pop', at('e_mum', 'say_mum', -0.1), -27, { seed: 3702, a: { f0: 520, f1: 380, d: 0.06 } });

// ======================================================================= CARDS WITH NANA
shot('n_cards', KI, (S, t) => {
  const tn = S.c('ten', 2.4);
  night(); cards(); KI.fanN.visible = true; KI.fanY.visible = true;
  nanaSit(S, { pose: 'hold', face: 'smug', headPitch: 0.05, headYaw: t > tn ? -0.7 : 0.2, look: { x: t > tn ? -0.4 : 0.3, y: 0 } });
  youSeat(S, { pose: 'hold', face: 'happy', headYaw: t > tn ? 0.6 : -0.2, look: { x: -0.2, y: 0 } });
  if (t > tn - 0.6) { const MP = [-0.85, 0, -0.7], w = walk(t, tn - 0.6, tn + 0.3, [-2.0, 0, -1.0], MP, 8);
    KI.mum.root.visible = true; KI.mum.set({ pos: w.pos, ry: w.moving ? w.ry : angTo(MP, [0.4, 0, -0.2]), T: S.T, walk: w.walk, pose: t > tn + 0.3 ? 'point' : 'down', face: 'smug', talk: false }); }
  timerOn('10:00'); TIMER.visible = t > tn;
  return C(S, { p: [-0.35, 1.7, 2.3], p2: [-0.25, 1.62, 2.05], l: [0.3, 0.98, -0.2], f: 36, dof: [0.005, 0.006] });
}, { trans: FADE(0.6), vig: 0.5, over: (ctx, S, t) => {
  const tn = S.c('ten', 2.4);
  tag(ctx, 380, 260, 'Cards with Nana', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  if (t > tn) zNum(ctx, 1460, 300, '10', 0, (t - tn - 0.2) / 0.4, { suffix: ' MIN', size: 92, rot: 0.04 });
} });
for (let i = 0; i < 5; i++) sfx('flap', at('n_cards', null, 0.5 + i * 0.35), -32, { seed: 1150 + i });
for (let i = 0; i < 3; i++) sfx('footstep', at('n_cards', 'ten', -0.6 + i * 0.3), -32, { seed: 1160 + i, a: { surface: 'tile' } });
sfx('click', at('n_cards', 'ten', 0.2), -27, { a: { f: 2200, d: 0.03 } });

shot('n_clock', KI, (S, t) => {
  const th = S.c('think', 1.2), hu = S.c('hundred', 2.6);
  night(); cards(); KI.fanY.visible = true; KI.fanN.visible = true;
  timerOn(t < hu ? '10:00' : '100:00');
  youSeat(S, { pose: 'hold', face: t < th ? 'neutral' : t < hu ? 'determined' : 'happy', headPitch: 0.3, headYaw: 0.1, look: { x: 0.1, y: 0.4 }, lids: t > th && t < hu ? 0.3 : undefined });
  nanaSit(S, { pose: 'hold', face: 'happy', headPitch: 0.05, headYaw: 0.3 });
  const tp = worldOf(TIMER, [0, 0, 0]);
  if (t < hu - 0.3) return C(S, { p: [0.15, 1.22, -0.45], p2: [0.2, 1.2, -0.4], l: [0.9, 1.0, 0.3], f: 38, t1: hu - 0.3, dof: [0.006, 0.008] });
  return C(S, { p: [tp.x - 0.05, tp.y + 0.12, tp.z + 0.3], p2: [tp.x - 0.04, tp.y + 0.11, tp.z + 0.26], l: [tp.x, tp.y, tp.z], f: 34, t0: hu - 0.3, dof: [0.01, 0.012] });
}, { trans: DISS(0.25), vig: 0.5, over: (ctx, S, t) => {
  const th = S.c('think', 1.2), hu = S.c('hundred', 2.6);
  if (t < hu - 0.3) thinkZero(ctx, KI.you, (t - th) / 0.4, { dx: 200, dy: -60 });
  else { zNum(ctx, 960, 250, '10', 1, (t - hu + 0.1) / 0.4, { suffix: ' MINUTES', size: 96, rot: -0.03, pNew: (t - hu) / 0.5 }); }
} });
zsfx(at('n_clock', 'hundred', 0), -21, 1170); sfx('beep', at('n_clock', 'hundred', 0.05), -29, { a: { f: 1500, d: 0.07 } });

shot('n_snow', KI, (S, t) => {
  const gd = S.c('grandad', 2.6), ft = S.c('feet', 5.2), gl = S.c('glasses', 7.0), st = S.c('stories', 9.4);
  night(); cards(); KI.fanN.visible = t < gl; KI.fanY.visible = true;
  const lf = t > gl - 0.1 && t < st + 0.6;
  glasses(!(t > gl + 0.4 && t < st + 0.4));
  nanaSit(S, { pose: lf ? 'cheeks' : t > gd && t < ft ? 'hug' : 'hold', face: t < gd ? 'happy' : t < ft ? 'tender' : t < gl ? 'laugh' : lf ? 'laugh' : 'happy', lids: t > gd && t < ft ? 0.35 : undefined,
    headPitch: lf ? -0.15 : 0.05, headYaw: 0.35, look: { x: 0.3, y: 0 }, bob: t > ft && t < st ? Math.abs(Math.sin(t * 8)) * 0.03 : 0 });
  youSeat(S, { pose: 'hold', face: t < ft ? 'happy' : 'laugh', headYaw: -0.3, look: { x: -0.3, y: 0 }, bob: t > ft + 0.3 && t < st ? Math.abs(Math.sin(t * 7 + 1)) * 0.02 : 0 });
  timerOn('100:00');
  if (t < st) return C(S, { p: [0.75, 1.38, 0.9], p2: [0.62, 1.36, 0.72], l: [0.15, 1.12, -0.66], f: 34, t1: st, dof: [0.008, 0.01] });
  return C(S, { p: [2.2, 1.9, 2.6], p2: [2.6, 2.1, 3.1], l: [0.3, 1.0, -0.4], f: 38, t0: st });
}, { trans: WHIP(1), vig: 0.5, grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const gd = S.c('grandad', 2.6), ft = S.c('feet', 5.2), gl = S.c('glasses', 7.0), st = S.c('stories', 9.4);
  const o = { dx: -330, dy: -20, r: 120 };
  if (t < gd) think(ctx, KI.nana, doodle('snow', 1.1), (t - 0.3) / 0.45, o);
  else if (t < gl) { think(ctx, KI.nana, doodle('dance', 1.1), 1, o); if (t > ft) tag(ctx, 1460, 300, 'On her feet all night', 'problem', tagIn(t, ft + 0.1), { rot: 0.05 }); }
  if (t > gl && t < st) { const h = headAt(KI.nana, [0, 0.02, 0.2]); F.tears(ctx, t - gl, h.x - 70, h.y, 1); F.tears(ctx, t - gl + 0.3, h.x + 70, h.y, 1); }
  if (t > st) tag(ctx, 1460, 300, 'Never heard before', 'fact', tagIn(t, st + 0.2), { rot: 0.05 });
} });
sfx('pop', at('n_snow', null, 0.3), -28, { seed: 1180 }); sfx('pop', at('n_snow', 'grandad', 0), -28, { seed: 1181 });
for (let i = 0; i < 5; i++) sfx('thump', at('n_snow', 'feet', 0.1 + i * 0.22), -33, { a: { f0: 160, f1: 90, d: 0.06 } });

shot('n_where', KI, (S, t) => {
  const tk = talking(S, 'nana');
  night(); cards(); KI.fanN.visible = true; KI.fanY.visible = true; timerOn('0:00');
  nanaSit(S, { pose: 'hold', face: 'tender', talk: tk, headPitch: 0.2, headYaw: 0.45, look: { x: 0.3, y: 0.3 }, lids: 0.15 });
  return C(S, { p: [0.62, 1.3, 0.62], p2: [0.58, 1.29, 0.55], l: [0.15, 1.14, -0.66], f: 32, dof: [0.008, 0.012] });
}, { trans: DISS(0.35), vig: 0.55, grade: 'payoff', gamt: 0.3 });

shot('n_keep', KI, (S, t) => {
  const on = S.c('only', 1.9);
  night(); cards(); KI.fanY.visible = true; KI.fanN.visible = true; timerOn('0:00');
  youSeat(S, { pose: 'hold', face: 'tender', headYaw: -0.35, look: { x: -0.3, y: 0 }, lids: 0.15 });
  nanaSit(S, { pose: 'hold', face: 'happy', headYaw: 0.4, look: { x: 0.3, y: 0 } });
  return C(S, { p: [0.0, 1.5, 1.6], p2: [0.1, 1.55, 1.85], l: [0.55, 1.05, -0.2], f: 36, dof: [0.004, 0.006] });
}, { trans: DISS(0.3), vig: 0.5, grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  const on = S.c('only', 1.9);
  // every zero of the day in a row; all but one fade to grey
  const L = ['PANCAKES', 'STEPS', 'BATTERY', 'COAT', 'WATCH', 'SWEETS', 'SCORE', 'BOARD', 'CHIPS', 'HEIGHT', 'MONEY', 'NANA'];
  ctx.save(); ctx.globalAlpha = clamp((t - 0.2) / 0.4) * 0.45; ctx.fillStyle = '#120c08'; ctx.fillRect(0, 700, W, 210); ctx.restore();
  L.forEach((lb, i) => { const x = 160 + i * 145, y = 790, last = i === L.length - 1, k = clamp((t - 0.2 - i * 0.07) / 0.3);
    if (k <= 0) return; const g = last ? 0 : clamp((t - on) / 0.5);
    ctx.save(); ctx.globalAlpha = 1 - g * 0.75; zero(ctx, x, y, last && t > on ? 88 + Math.sin(t * 3) * 4 : 70, k, { spark: last && t > on, glow: last && t > on ? 1 : 0.4, seed: 1190 + i, T: S.T });
    ctx.font = '800 20px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = last ? GOLD : '#FBF6EA'; ctx.fillText(lb, x, y + 80); ctx.restore(); });
  if (t > on) tag(ctx, 1450, 620, 'The one to keep', 'fact', tagIn(t, on + 0.4), { rot: 0.04 });
} });
for (let i = 0; i < 12; i++) sfx('click', at('n_keep', null, 0.2 + i * 0.07), -34, { seed: 1200 + i, a: { f: 1600 + i * 60, d: 0.015 } });
sfx('twinkle', at('n_keep', 'only', 0.1), -25, { seed: 1213 });

// ======================================================================= MIDNIGHT
const clockShow = (k) => { BR.clock.visible = false; for (const [s, c] of Object.entries(BR.clocks)) c.visible = s === k; };
shot('z_bed', BR, (S, t) => {
  clockShow('23:59'); BR.mood('night');
  kidBed(0, S.T, { face: 'tender', lids: 0.25, look: { x: 0, y: 0.3 }, headYaw: 0.1 });
  return C(S, { p: [-0.25, 2.1, 0.25], p2: [-0.4, 2.0, 0.0], l: [-0.95, 0.65, -1.3], f: 40 });
}, { trans: FADE(0.6), vig: 0.55, over: (ctx, S, t) => {
  tag(ctx, 380, 260, '11:59 pm', 'time', tagIn(t, 0.3), { rot: -0.05 });
} });

shot('z_click', BR, (S, t) => {
  const ck = 0.35;
  clockShow(t < ck ? '23:59' : '0:00'); BR.mood('night');
  kidBed(0, S.T, { face: 'tender', lids: 0.25, look: { x: 0, y: 0.3 } });
  const cp = worldOf(BR.clocks['0:00'], [0, 0, 0]);
  return C(S, { p: [cp.x + 0.25, cp.y + 0.08, cp.z + 0.45], p2: [cp.x + 0.2, cp.y + 0.07, cp.z + 0.36], l: [cp.x, cp.y + 0.02, cp.z], f: 34, dof: [0.01, 0.012] });
}, { trans: DISS(0.3), vig: 0.6 });
sfx('click', at('z_click', null, 0.35), -22, { a: { f: 1400, d: 0.03 } });

shot('z_gone', BR, (S, t) => {
  clockShow('0:00'); BR.mood('night');
  kidBed(0, S.T, { face: 'neutral', lids: 0.2, look: { x: 0, y: 0.3 } });
  return C(S, { p: [-0.3, 2.3, 0.6], p2: [-0.35, 2.5, 0.9], l: [-0.95, 0.6, -1.3], f: 40 });
}, { trans: DISS(0.3), vig: 0.6, over: (ctx, S, t) => {
  const cues = [['pancakes', 1.8, '3', '', 'PANCAKES'], ['steps', 4.2, '1000', '', 'STEPS'], ['phone', 7.0, '10', '%', 'BATTERY'], ['cold', 9.0, '2', '°C', 'OUTSIDE']];
  ctx.save(); ctx.globalAlpha = clamp((t - 0.2) / 0.5) * 0.35; ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H); ctx.restore();
  // all the zeros float up and fade at the start
  const r = mulberry(1220); for (let i = 0; i < 16; i++) zero(ctx, 200 + r() * 1520, 200 + r() * 600 - t * 40, 50 + r() * 40, 1, { out: (t - 0.3 - i * 0.05) / 0.6, seed: 1220 + i, spark: false, glow: 0.5 });
  cues.forEach(([cue, fb, base, suf, under], i) => { const c = S.c(cue, fb), x = i % 2 ? 1380 : 540, y = i < 2 ? 330 : 680;
    const off = (t - c - 0.5) / 0.4; zNum(ctx, x, y, base, off >= 1 ? 0 : 1, (t - c + 0.1) / 0.4, { suffix: suf, size: 100, rot: i % 2 ? 0.03 : -0.03, off, under }); });
} });
for (let i = 0; i < 6; i++) sfx('twinkle', at('z_gone', null, 0.3 + i * 0.12), -32, { seed: 1240 + i, a: { down: 1 }, pan: -0.5 + i * 0.2 });
for (const [i, c] of ['pancakes', 'steps', 'phone', 'cold'].entries()) { sfx('paper', at('z_gone', c, -0.1), -28, { seed: 1250 + i }); zoffsfx(at('z_gone', c, 0.5), -25, 1260 + i); }

shot('z_but', KI, (S, t) => {
  const hp = S.c('happened', 2.2), nb = S.c('nobody', 4.0);
  night(); cards(); KI.fanN.visible = true; KI.fanY.visible = true; timerOn('100:00');
  nanaSit(S, { pose: 'hold', face: 'laugh', headYaw: 0.4, look: { x: 0.3, y: 0 }, bob: Math.abs(Math.sin(t * 6)) * 0.02 });
  youSeat(S, { pose: 'hold', face: 'laugh', headYaw: -0.3, look: { x: -0.3, y: 0 }, bob: Math.abs(Math.sin(t * 6 + 1)) * 0.02 });
  return C(S, { p: [-0.2, 1.75, 2.5], p2: [-0.35, 1.62, 2.1], l: [0.3, 0.98, -0.2], f: 36 });
}, { trans: FADE(0.6), grade: 'memory', gamt: 0.45, vig: 0.55, over: (ctx, S, t) => {
  const hp = S.c('happened', 2.2), nb = S.c('nobody', 4.0);
  zNum(ctx, 960, 230, '10', 1, (t - 0.3) / 0.4, { suffix: ' MINUTES', size: 92, rot: -0.03, under: 'WITH NANA' });
  if (t > hp) tag(ctx, 380, 520, 'Already happened', 'time', tagIn(t, hp + 0.1), { rot: -0.05 });
  if (t > nb) stamp(ctx, 1460, 560, 'KEPT', (t - nb - 0.05) / 0.45, PAL.red, -0.08, 1.0);
} });
sfx('twinkle', at('z_but', null, 0.4), -26, { seed: 1270 }); sfx('thump', at('z_but', 'nobody', 0.2), -24, { a: { f0: 130, f1: 65, d: 0.16 } });
