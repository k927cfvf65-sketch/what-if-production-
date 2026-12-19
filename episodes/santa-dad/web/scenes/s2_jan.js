// JANUARY: everyone else's dad goes back to work; yours sleeps for nine days, eats four breakfasts and starts on next year's letters.
// MARCH: the stable at the bottom of the garden, nine reindeer, the antler year, the red noses, the hedge, the washing, the roses, next door.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { SN, BR, KI, LV, GD, STABLE } from './world.js';
import { KIX, BED, pose, D, KID, SEAT, headTop, headAt, handAt, scr } from './sx.js';
import * as F from './fx2d.js';
import { stageCard } from './pfx.js';
import { sparkles } from './zfx.js';
import { zzz, darkBg, label, wishCard, addressEnvelope, antlerYear, microscope, barsCompare, DOO, INK, RED, GREEN, GOLD, CREAM } from './sd2d.js';
import { multi } from './s1_open.js';
const { mat, sph, box } = W3;

// ---------------------------------------------------------------- kitchen helpers: Dad at the table (Nana's seat), facing +z
const DSEAT = [0.15, 0.11, -0.66];
function dadTable(S, st = {}) { KI.dad.setOutfit('jumper'); return D(KI.dad, { pos: DSEAT, ry: 0, seated: true, T: S.T, pose: 'table', face: 'neutral', headPitch: 0.25, look: { x: 0, y: 0.4 }, ...st }); }
const tableCam = (S, o = {}) => C(S, { p: [0.55, 1.45, 1.55], p2: [0.45, 1.4, 1.3], l: [0.1, 1.05, -0.4], f: 36, dof: [0.004, 0.008], ...o });
// a letter held up in Dad's hands, in front of his face
function holdLetter(L, P, k = 1) { P.root.updateMatrixWorld(true); const h = worldOf(P.headG, [0, -0.32, 0.42]); L.visible = true; L.position.copy(h); L.rotation.set(-0.35 * k, 0, 0); }

// ======================================================================= j_label: everyone else's dad goes back to work... yours goes to bed
const M_JL = multi(SN);
shot('j_label', M_JL, (S, t) => {
  const bd = S.c('bed', 3.4);
  if (t < bd - 0.1) {
    M_JL.use(SN); SN.mood('day');
    [0, 2, 4, 6, 8].forEach((qi, i) => { const P = SN.q[qi]; const x = -9 + ((t * 1.3 + i * 3.6) % 18); pose(P, P.root.scale.x, { pos: [x, 0.14, -1.0 - (i % 2) * 0.6], ry: Math.PI / 2, T: S.T + i, walk: S.T * 8 + i, pose: i % 2 ? 'hold' : 'relax', face: 'neutral' }); });
    return C(S, { p: [1.5, 1.6, 6.0], p2: [0.5, 1.5, 5.4], l: [0.5, 1.2, -2.0], f: 40, dof: [0.002, 0.004] });
  }
  M_JL.use(BR); BR.mood('day');
  const k = E.io2(clamp((t - bd) / 1.0));
  pose(BR.dad, 1.18, { pos: [BED.x, 0.16 + 0.12 * (1 - k), -1.22], inBed: true, recline: 1.38 * k, T: S.T, face: k > 0.8 ? 'asleep' : 'happy', headRoll: 0.25 * k, headPitch: -0.2 * k, pose: 'relax' }); BR.duvet.position.set(0, 0.74 + 0.08 * k, 0.3); BR.duvet.scale.set(1, 1 + 1.6 * k, 1);
  return C(S, { p: [0.75, 1.45, -0.6], p2: [0.6, 1.4, -0.75], l: [-1.0, 0.75, -1.75], f: 40, t0: bd, dof: [0.004, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  const bd = S.c('bed', 3.4);
  stageCard(ctx, (t - 0.15) / 0.6, 'JANUARY', 'the long nap', { out: (t - 2.3) / 0.35 });
  if (t > 2.4 && t < bd) tag(ctx, 380, 250, 'Back to work', 'fact', tagIn(t, 2.4), { rot: -0.04 });
  if (t > bd + 0.3) tag(ctx, 1460, 250, 'Back to bed', 'problem', tagIn(t, bd + 0.3), { rot: 0.03 });
} });
sfx('paper', at('j_label', null, 0.15), -24, { seed: 61 }); sfx('thump', at('j_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });
for (let i = 0; i < 4; i++) sfx('footstep', at('j_label', null, 2.4 + i * 0.4), -36, { a: { surface: 'stone' }, seed: 70 + i });
sfx('rustle', at('j_label', 'bed', 0.2), -28, { seed: 75 }); sfx('thump', at('j_label', 'bed', 0.8), -30, { a: { f0: 80, f1: 50, d: 0.25 } });

// ======================================================================= j_sleep: nine days straight; Mum calls it the long nap; the quietest week
shot('j_sleep', BR, (S, t) => {
  const mm = S.c('mum', 2.65), qu = S.c('quiet', 4.85);
  BR.mood(Math.floor(t * 1.3) % 2 ? 'night' : 'day');
  pose(BR.dad, 1.18, { pos: [BED.x, 0.16, -1.22], inBed: true, recline: 1.38, T: S.T, face: 'asleep', headRoll: 0.25 + Math.sin(t * 0.7) * 0.05, headPitch: -0.2, pose: 'relax', sq: 1 + Math.sin(S.T * 1.6) * 0.015 });
  BR.duvet.position.set(0, 0.82 + Math.sin(S.T * 1.6) * 0.01, 0.3); BR.duvet.scale.set(1, 2.6, 1);
  if (t > mm - 0.2) pose(BR.mum, BR.mum.root.scale.x, { pos: [1.5, 0, -1.6], ry: -1.3, T: S.T, pose: 'think', face: 'tender', headPitch: 0.1 });
  return C(S, { p: [1.3, 1.6, 0.2], p2: [1.1, 1.55, 0.0], l: [-0.9, 0.8, -1.6], f: 40, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const mm = S.c('mum', 2.65), qu = S.c('quiet', 4.85);
  const h = headTop(BR.dad, 0.1); zzz(ctx, h.x + 30, h.y - 10, S.T, clamp(t / 0.4), 1.2);
  const day = 1 + Math.min(8, Math.floor(t * 1.3));
  F.calendar(ctx, 1500, 440, (t - 0.1) / 0.4, 'January', 2026, day, clamp((t * 1.3) % 1 * 2), { w: 380 });
  if (t > 0.6) tag(ctx, 1500, 790, 'Day ' + day, 'time', tagIn(t, 0.6), { rot: 0.03 });
  if (t > mm) tag(ctx, 380, 250, 'The long nap', 'fact', tagIn(t, mm), { rot: -0.04 });
  if (t > qu) tag(ctx, 380, 360, 'Shhh', 'problem', tagIn(t, qu), { rot: 0.03 });
} });
for (let i = 0; i < 5; i++) sfx('whoosh', at('j_sleep', null, 0.6 + i * 1.4), -38, { a: { d: 0.9, lo: 200, hi: 500, peak: 0.6 } });
for (let i = 0; i < 9; i++) sfx('paper', at('j_sleep', null, 0.05 + i / 1.3), -36, { seed: 80 + i });

// ======================================================================= j_wake: four breakfasts, then the letters for next Christmas
shot('j_wake', KI, (S, t) => {
  const lt = S.c('letters', 3.93);
  KI.mood('day');
  const n = Math.min(4, 1 + Math.floor(t / 0.8));
  KIX.plates.visible = true; KIX.plates.children.forEach((p, i) => (p.visible = i < n));
  KIX.tea.visible = true;
  if (t > lt - 0.2) { KIX.letters.visible = true; KIX.letters.scale.setScalar(E.outBack(clamp((t - lt + 0.2) / 0.5))); }
  dadTable(S, { pose: t < lt ? 'hold' : 'table', face: t < lt ? 'happy' : 'tender', talk: false, bob: t < lt ? Math.abs(Math.sin(S.T * 7)) * 0.01 : 0 });
  if (t > lt + 0.3) { KIX.letter.visible = true; holdLetter(KIX.letter, KI.dad); }
  return tableCam(S);
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const lt = S.c('letters', 3.93), n = Math.min(4, 1 + Math.floor(t / 0.8));
  tag(ctx, 380, 250, 'Breakfast ' + n, 'fact', tagIn(t, 0.2), { rot: -0.04 }); F.tally(ctx, 300, 380, n, clamp(t / 0.3));
  if (t > lt) tag(ctx, 1460, 250, 'Next Christmas', 'time', tagIn(t, lt), { rot: 0.03 });
} });
for (let i = 0; i < 4; i++) sfx('click', at('j_wake', null, 0.1 + i * 0.8), -30, { a: { f: 1300 + i * 100, d: 0.03 } });
sfx('paper', at('j_wake', 'letters', 0.0), -26, { seed: 91 }); sfx('rustle', at('j_wake', 'letters', 0.3), -30, { seed: 92 });

// ======================================================================= j_fact: the letters never stop; Royal Mail's address; hundreds of thousands
shot('j_fact', KI, (S, t) => {
  const ad = S.c('address', 2.9), ev = S.c('every', 9.97);
  KI.mood('day'); KIX.letters.visible = true; KIX.letters.scale.setScalar(1 + 0.4 * clamp(t / S.dur)); KIX.tea.visible = true;
  dadTable(S, { pose: 'table', face: 'tender' }); KIX.letter.visible = true; holdLetter(KIX.letter, KI.dad);
  return C(S, { p: [-0.7, 1.9, 1.7], p2: [-0.5, 1.75, 1.35], l: [0.15, 0.9, -0.2], f: 38, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const ad = S.c('address', 2.9), gr = S.c('grotto', 7.0), ev = S.c('every', 9.97);
  // letters falling through the frame
  const r = mulberry(12); ctx.save(); for (let i = 0; i < 18; i++) { const x = r() * W, sp = 120 + r() * 120, y = ((t * sp + r() * H) % (H + 200)) - 100; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.4); ctx.globalAlpha = 0.85 * clamp(t / 0.6) * (t > ad - 0.2 && t < ev ? 0.3 : 1); ctx.fillStyle = '#f6efe0'; ctx.fillRect(-36, -22, 72, 44); ctx.fillStyle = RED; ctx.fillRect(18, -16, 12, 14); ctx.restore(); } ctx.restore();
  if (t > ad - 0.2 && t < ev + 0.2) { const k = clamp((t - ad + 0.2) / 0.3) * clamp((ev + 0.2 - t) / 0.3); darkBg(ctx, 0.45 * k); addressEnvelope(ctx, 960, 520, (t - ad + 0.2) / 0.5, (t - ad) / 2.6); if (t > gr) ring(ctx, 760, 552, 300, 90, (t - gr) / 0.5, GOLD); }
} });
sfx('paper', at('j_fact', null, 0.3), -30, { seed: 101 }); for (let i = 0; i < 6; i++) sfx('paper', at('j_fact', null, 0.8 + i * 0.35), -36, { seed: 102 + i });
sfx('pop', at('j_fact', 'address', 0.0), -27, { a: { f0: 400, f1: 900, d: 0.08 } }); sfx('scribble', at('j_fact', 'address', 0.4), -32, { seed: 110 });
sfx('twinkle', at('j_fact', 'grotto', 0.1), -30, { seed: 111 }); sfx('rustle', at('j_fact', 'every', 0.2), -30, { seed: 112 });

// ======================================================================= j_read: every single one, with a cup of tea and a very small pair of glasses
shot('j_read', KI, (S, t) => {
  const te = S.c('tea', 3.58), gl = S.c('glasses', 4.91);
  KI.mood('day'); KIX.letters.visible = true; KIX.letters.scale.setScalar(1.4); KIX.tea.visible = true;
  dadTable(S, { pose: 'table', face: 'tender', headPitch: 0.15 }); KI.dad.reading.visible = true;
  if (t < gl - 0.2) { KIX.letter.visible = true; holdLetter(KIX.letter, KI.dad); }
  if (t < te - 0.15) return tableCam(S, { p: [0.9, 1.35, 1.2], p2: [0.75, 1.3, 1.0], l: [0.15, 1.15, -0.5] });
  if (t < gl - 0.15) return C(S, { p: [1.25, 1.3, 1.05], p2: [1.15, 1.25, 0.95], l: [0.5, 0.86, 0.15], f: 34, t0: te, dof: [0.006, 0.01] });
  KI.dad.root.updateMatrixWorld(true); const h = worldOf(KI.dad.headG, [0, -0.08, 0.3]);
  return C(S, { p: [h.x + 0.15, h.y + 0.05, h.z + 0.75], p2: [h.x + 0.1, h.y + 0.04, h.z + 0.6], l: [h.x, h.y, h.z], f: 30, t0: gl, dof: [0.012, 0.016] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const te = S.c('tea', 3.58), gl = S.c('glasses', 4.91);
  tag(ctx, 380, 250, 'Every single one', 'fact', tagIn(t, 0.5), { rot: -0.04 });
  if (t > te && t < gl - 0.15) { const m = scr(KIX.tea, [0, 0.06, 0]); ring(ctx, m.x, m.y, 130, 120, (t - te) / 0.4); F.smoke ? F.smoke(ctx, S.T, m.x, m.y - 80, 0.8) : 0; }
  if (t > gl) { const g = headAt(KI.dad, [0, -0.085, 0.27]); ring(ctx, g.x, g.y, 190, 90, (t - gl) / 0.4); tag(ctx, 1460, 260, 'Very small', 'fact', tagIn(t, gl + 0.2), { rot: 0.03 }); }
} });
sfx('paper', at('j_read', null, 0.4), -31, { seed: 121 }); sfx('click', at('j_read', 'tea', 0.1), -30, { a: { f: 1900, d: 0.03 } }); sfx('twinkle', at('j_read', 'glasses', 0.2), -31, { seed: 122 });

// ======================================================================= j_easy: some letters are easy. A bike. A puppy. A football.
shot('j_easy', KI, (S, t) => {
  KI.mood('day'); KIX.letters.visible = true; KIX.letters.scale.setScalar(1.4); KIX.tea.visible = true;
  dadTable(S, { pose: 'table', face: 'happy', headPitch: 0.15 }); KI.dad.reading.visible = true;
  return C(S, { p: [0.4, 1.4, 1.5], l: [0.15, 1.1, -0.5], f: 38, dof: [0.02, 0.02] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const bk = S.c('bike', 1.83), dg = S.c('dog', 2.63), bl = S.c('ball', 3.45);
  darkBg(ctx, 0.3 * clamp(t / 0.4));
  wishCard(ctx, 440, 540, 'a bike', 'bike', (t - bk + 0.15) / 0.4, { rot: -0.06, tick: (t - bk - 0.4) / 0.3 });
  wishCard(ctx, 960, 520, 'a puppy', 'puppy', (t - dg + 0.15) / 0.4, { rot: 0.03, tick: (t - dg - 0.4) / 0.3 });
  wishCard(ctx, 1480, 540, 'a football', 'ball', (t - bl + 0.15) / 0.4, { rot: 0.06, tick: (t - bl - 0.4) / 0.3 });
  if (t > 0.3 && t < bk - 0.1) tag(ctx, 960, 200, 'Easy', 'fact', tagIn(t, 0.3), { rot: -0.02 });
} });
for (const [c, s] of [['bike', 131], ['dog', 132], ['ball', 133]]) { sfx('pop', at('j_easy', c, -0.1), -27, { a: { f0: 500, f1: 1100, d: 0.07 } }); sfx('scribble', at('j_easy', c, 0.4), -32, { seed: s }); }

// ======================================================================= j_hard: some are harder. One girl asks for her grandad to get better. Your dad reads that one twice.
shot('j_hard', KI, (S, t) => {
  const gd = S.c('grandad', 1.64), tw = S.c('twice', 4.66);
  KI.mood('eve'); KIX.letters.visible = true; KIX.letters.scale.setScalar(1.4); KIX.tea.visible = true;
  dadTable(S, { pose: 'table', face: t > tw ? 'sad' : 'tender', headPitch: 0.3, look: { x: t > tw ? Math.sin(t * 3) * 0.3 : 0, y: 0.5 } }); KI.dad.reading.visible = true;
  KIX.letterHard.visible = true; holdLetter(KIX.letterHard, KI.dad);
  KI.dad.root.updateMatrixWorld(true); const h = worldOf(KI.dad.headG, [0, -0.1, 0.3]);
  return C(S, { p: [h.x + 0.35, h.y + 0.1, h.z + 1.2], p2: [h.x + 0.25, h.y + 0.08, h.z + 0.95], l: [h.x, h.y - 0.05, h.z], f: 32, dof: [0.008, 0.012] });
}, { trans: DISS(0.4), grade: 'memory', gamt: 0.3, over: (ctx, S, t) => {
  const gd = S.c('grandad', 1.64), tw = S.c('twice', 4.66);
  if (t > gd - 0.2) { const out = clamp((t - tw + 0.1) / 0.4); ctx.save(); ctx.translate(out * -260, 0); wishCard(ctx, 1420, 520, 'get better', 'heart', (t - gd + 0.2) / 0.4, { rot: 0.04, size: 58 }); ctx.restore(); }
  if (t > gd + 0.4) { ctx.save(); ctx.globalAlpha = clamp((t - gd - 0.4) / 0.4); label(ctx, 1420, 860, 'my grandad', 48, CREAM); ctx.restore(); }
  if (t > tw) tag(ctx, 380, 250, 'Twice', 'fact', tagIn(t, tw), { rot: -0.04 });
} });
sfx('paper', at('j_hard', 'grandad', -0.1), -28, { seed: 141 }); sfx('paper', at('j_hard', 'twice', 0.1), -30, { seed: 142 });

// ======================================================================= j_diet: every January, Dad tries to lose the mince pies. Every January, it's over by Tuesday.
shot('j_diet', KI, (S, t) => {
  const ev = S.c('every', 2.17), tu = S.c('tuesday', 6.26);
  KI.mood('day');
  KIX.scales.visible = true; KIX.scales.position.set(-0.9, 0, 0.9);
  KIX.pies.visible = true; KIX.pies.position.set(0.15, 0.78, 0.05);
  KI.dad.setOutfit('jumper');
  if (t < tu - 0.1) { D(KI.dad, { pos: [-0.9, 0.05, 0.9], ry: 0.4, T: S.T, pose: t < ev ? 'stretch' : 'facepalm', face: t < ev ? 'determined' : 'sad', headPitch: t < ev ? -0.1 : 0.45, look: { x: 0, y: 0.6 } });
    return C(S, { p: [0.4, 1.4, 3.0], p2: [0.2, 1.35, 2.7], l: [-0.6, 0.9, 0.3], f: 40, dof: [0.003, 0.006] }); }
  const pie = KIX.pies.children[0]; dadTable(S, { pose: 'hold', face: 'happy', headPitch: 0.05, look: { x: 0, y: 0.1 } });
  KI.dad.root.updateMatrixWorld(true); const hp = worldOf(KI.dad.arms[1].tip); pie.position.copy(KIX.pies.worldToLocal(hp.clone().add(V([0, 0.02, 0.04]))));
  return tableCam(S, { t0: tu });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ev = S.c('every', 2.17), tu = S.c('tuesday', 6.26);
  tag(ctx, 380, 250, 'The diet', 'fact', tagIn(t, 0.4), { rot: -0.04 });
  if (t > ev && t < tu) { const g = scr(KIX.scales, [0, 0.06, 0]); ctx.save(); ctx.globalAlpha = clamp((t - ev) / 0.3); label(ctx, g.x + 120, g.y - 30, '?', 120, RED, 'center', 'Caveat', 700); ctx.restore(); }
  F.calendar(ctx, 1500, 450, (t - tu + 0.1) / 0.4, 'January', 2026, 6, (t - tu - 0.3) / 0.6, { w: 360 });
  if (t > tu + 0.5) tag(ctx, 1500, 790, 'Tuesday', 'problem', tagIn(t, tu + 0.5), { rot: 0.03 });
} });
sfx('whoosh', at('j_diet', null, 0.3), -32, { a: { d: 0.4, lo: 600, hi: 2000 } }); sfx('beep', at('j_diet', 'every', 0.2), -32, { a: { f: 660, d: 0.12 } });
sfx('paper', at('j_diet', 'tuesday', 0.0), -29, { seed: 151 }); sfx('pop', at('j_diet', 'tuesday', 0.6), -29, { a: { f0: 300, f1: 700, d: 0.07 } });

// ======================================================================= MARCH. The garden.
// a hedge along the right fence (the reindeer eat it)
const HEDGE = new THREE.Group(); GD.scene.add(HEDGE);
const hedgeM = mat('#3f6b3a', 0.9), bites = [];
for (let i = 0; i < 18; i++) { const b = sph(0.42, hedgeM, 12, 10); b.position.set(4.55 + (i % 2) * 0.1, 0.55 + (i % 3) * 0.15, -0.4 - i * 0.33); HEDGE.add(b); bites.push(b); }
const herd = (S, n = 9, o = {}) => GD.deer.slice(0, n).forEach((d, i) => { d.visible = true; const ph = S.T * 0.3 + i * 1.7; d.set({ pos: [-3.2 + (i % 5) * 1.5 + Math.sin(ph) * 0.3, 0, -5.2 + Math.floor(i / 5) * 1.6 + Math.cos(ph) * 0.2], ry: Math.sin(ph * 0.7) * 1.5 + (i % 2 ? Math.PI : 0), T: S.T + i, eat: (Math.sin(ph * 1.3) > 0.3 ? 0.8 : 0) * (o.eat ?? 1), nose: o.nose || 0 }); });

shot('m_label', GD, (S, t) => { GD.mood('day'); herd(S); return C(S, { p: [0.5, 2.4, 2.6], p2: [0.4, 2.3, 2.3], l: [0, 1.1, -5.5], f: 42, dof: [0.002, 0.004] }); }, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'MARCH', 'the garden', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('m_label', null, 0.15), -24, { seed: 161 }); sfx('thump', at('m_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } }); sfx('chirp', at('m_label', null, 0.6), -34, { seed: 162 });

// ======================================================================= m_stable: most families have a shed. You have a stable. Nine reindeer, not quiet neighbours.
function shedCard(ctx, x, y, p, cross) {
  if (p <= 0) return; const e = E.outBack(clamp(p / 0.4)); ctx.save(); ctx.translate(x, y); ctx.scale(e, e); ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(20,10,0,0.4)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; ctx.fillStyle = CREAM; rr(ctx, -190, -170, 380, 340, 16); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#9a7a5a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(-110, -40, 220, 140); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6a4a3a'; ctx.beginPath(); ctx.moveTo(-130, -40); ctx.lineTo(0, -120); ctx.lineTo(130, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a3a2a'; ctx.fillRect(-30, 20, 60, 80); label(ctx, 0, 150, 'a shed', 48, INK);
  if (cross > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 18; ctx.lineCap = 'round'; const c = E.out3(clamp(cross)); ctx.beginPath(); ctx.moveTo(-140, -130); ctx.lineTo(-140 + 280 * c, -130 + 260 * c); ctx.stroke(); }
  ctx.restore();
}
shot('m_stable', GD, (S, t) => {
  const yo = S.c('you', 2.12), ni = S.c('nine', 3.71), qu = S.c('quiet', 6.44);
  GD.mood('day');
  if (t > ni - 0.3) herd(S, Math.min(9, Math.floor(1 + (t - ni + 0.3) * 6)));
  pose(GD.you, KID, { pos: [0.9, 0, -1.4], ry: Math.PI, T: S.T, pose: t > qu ? 'cheeks' : 'relax', face: t > qu ? 'surprised' : 'happy' });
  if (t > qu) { D(GD.nb, { pos: [6.0, 0.5, -2.0], ry: -Math.PI / 2, T: S.T, pose: 'facepalm', face: 'sad' }); GD.ndWin.material.color.set('#ffe2b0'); }
  if (t < yo - 0.1) return C(S, { p: [0.9, 1.3, 1.8], l: [0.6, 1.1, -3.0], f: 40, dof: [0.02, 0.02] });
  if (t < qu - 0.1) return C(S, { p: [1.0, 1.5, 0.6], p2: [0.5, 1.9, 1.6], l: [0, 1.3, -6.5], f: 40, t0: yo, t1: qu, dof: [0.002, 0.004] });
  return C(S, { p: [2.0, 1.7, 1.8], p2: [2.4, 1.75, 1.6], l: [4.6, 1.4, -3.0], f: 42, t0: qu, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const yo = S.c('you', 2.12), ni = S.c('nine', 3.71), qu = S.c('quiet', 6.44);
  if (t < yo + 0.2) shedCard(ctx, 960, 470, (t - 0.2) / 0.4, (t - yo + 0.6) / 0.4);
  if (t > yo + 0.2) tag(ctx, 380, 250, 'A stable', 'fact', tagIn(t, yo + 0.2), { rot: -0.04 });
  if (t > ni) { const n = Math.min(9, Math.floor(1 + (t - ni + 0.3) * 6)); tag(ctx, 380, 360, n + ' reindeer', 'fact', tagIn(t, ni), { rot: 0.03 }); }
  if (t > qu) { for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = clamp((t - qu - i * 0.3) / 0.3); label(ctx, 420 + i * 180, 760 - i * 70, ['GRUNT', 'SNORT', 'CLICK'][i], 64, '#fffdf7', 'center', 'Montserrat', 900); ctx.restore(); } tag(ctx, 1460, 250, 'Not quiet', 'problem', tagIn(t, qu + 0.3), { rot: 0.03 }); }
} });
sfx('paper', at('m_stable', null, 0.2), -28, { seed: 171 }); sfx('scribble', at('m_stable', 'you', -0.6), -30, { seed: 172 }); sfx('whoosh', at('m_stable', 'you', 0), -30, { a: { d: 0.4, lo: 400, hi: 2000 } });
for (let i = 0; i < 9; i++) sfx('footstep', at('m_stable', 'nine', i * 0.17), -36, { a: { surface: 'grass' }, seed: 173 + i });
for (let i = 0; i < 3; i++) sfx('thump', at('m_stable', 'quiet', i * 0.3), -30 - i, { a: { f0: 160 - i * 30, f1: 70, d: 0.18, click_amt: 0.2 } });

// ======================================================================= m_antlers: males lose theirs in late autumn; most females keep theirs all winter
shot('m_antlers', GD, (S, t) => {
  GD.mood('day'); herd(S, 5, { eat: 0.4 });
  return C(S, { p: [0.0, 1.5, -1.0], p2: [-0.2, 1.45, -1.4], l: [-0.6, 1.2, -5.0], f: 36, dof: [0.02, 0.02] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const ml = S.c('males', 2.61), fe = S.c('females', 7.12);
  darkBg(ctx, 0.35 * clamp((t - 0.4) / 0.4));
  const k = t < fe ? 0.5 * clamp((t - ml) / 1.8) : 0.5 + 0.5 * clamp((t - fe) / 2.0);
  antlerYear(ctx, (t - 0.5) / 0.5, k);
  if (t < ml) tag(ctx, 960, 140, "Most people don't know", 'fact', tagIn(t, 0.4), { rot: -0.02 });
} });
sfx('pop', at('m_antlers', null, 0.5), -28, { a: { f0: 400, f1: 900, d: 0.08 } });
for (let i = 0; i < 12; i++) sfx('click', at('m_antlers', 'males', i * 0.14), -36, { a: { f: 1500 + i * 30, d: 0.02 } });
for (let i = 0; i < 12; i++) sfx('click', at('m_antlers', 'females', i * 0.16), -36, { a: { f: 1700 + i * 30, d: 0.02 } });

// ======================================================================= m_girls: the reindeer pulling the sleigh, antlers still on, are probably girls
shot('m_girls', GD, (S, t) => {
  GD.mood('night');
  GD.team.visible = true; GD.team.position.set(-3.6, 0, -4.3); GD.team.rotation.y = 0.25; GD.team.deer.forEach((d, i) => { const p = d.position.clone(); d.set({ T: S.T + i, harness: true, nose: i === 8 ? 0.5 : 0 }); d.position.copy(p); });
  return C(S, { p: [3.4, 1.6, 0.4], p2: [3.0, 1.55, 0.0], l: [2.6, 1.3, -3.8], f: 40, dof: [0.003, 0.006] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pr = S.c('probably', 4.99);
  tag(ctx, 380, 250, 'Christmas Eve', 'time', tagIn(t, 0.3), { rot: -0.04 }); tag(ctx, 380, 360, 'Antlers on', 'fact', tagIn(t, 1.6), { rot: 0.03 });
  if (t > pr) { GD.team.deer.slice(2, 8).forEach((d, i) => { d.updateMatrixWorld(true); const h = toScreen(d.antlers.localToWorld(V([0, 0.5, 0]))); sparkles(ctx, h.x, h.y, 0.8, (t - pr - i * 0.08) / 0.6, 180 + i); }); tag(ctx, 1460, 250, 'Probably girls', 'fact', tagIn(t, pr), { rot: 0.03 }); }
} });
sfx('twinkle', at('m_girls', null, 0.3), -32, { seed: 181 }); sfx('twinkle', at('m_girls', 'probably', 0.0), -27, { seed: 182 });

// ======================================================================= m_nose: the noses really do go a bit red; BMJ 2012: packed with blood vessels, about a quarter more; stops them freezing
shot('m_nose', GD, (S, t) => {
  GD.mood('night'); const d = GD.deer[4]; d.visible = true; d.set({ pos: [0, 0, -3.0], ry: -1.2, T: S.T, nose: 0.3 + 0.7 * clamp(t / 1.5) });
  d.updateMatrixWorld(true);
  return C(S, { p: [1.45, 1.75, -0.55], p2: [1.3, 1.72, -0.75], l: [0.4, 1.6, -1.9], f: 34, dof: [0.008, 0.012] });
}, { trans: WHIP(1), grade: 'night', gamt: 0.18, over: (ctx, S, t) => {
  const yr = S.c('2012', 3.39), pk = S.c('packed', 10.13), qt = S.c('quarter', 12.4), wm = S.c('warm', 15.06);
  if (t < yr) tag(ctx, 1460, 250, 'A bit red', 'fact', tagIn(t, 0.6), { rot: 0.03 });
  if (t > yr - 0.1) {
    darkBg(ctx, 0.5 * clamp((t - yr + 0.1) / 0.4));
    const mk = t < pk ? 0.12 : clamp((t - pk) / 1.8);
    microscope(ctx, t < qt ? 960 : 640, 520, 300, (t - yr) / 0.5, mk, S.T);
    tag(ctx, 380, 180, 'Norway, 2012', 'time', tagIn(t, yr + 0.3), { rot: -0.04 }); if (t > yr + 1.2) tag(ctx, 380, 290, 'A tiny microscope', 'fact', tagIn(t, yr + 1.2), { rot: 0.03 });
    if (t > pk) tag(ctx, 1380, 180, 'Packed with blood vessels', 'problem', tagIn(t, pk + 0.2), { rot: -0.02 });
    if (t > wm) { ctx.save(); ctx.globalAlpha = clamp((t - wm) / 0.3); label(ctx, 1380, 600, 'stops them', 72, '#fffdf7', 'center', 'Montserrat', 900); label(ctx, 1380, 700, 'freezing', 96, '#9fd8ff', 'center', 'Montserrat', 900); ctx.restore(); }
  }
} });
sfx('twinkle', at('m_nose', null, 0.4), -31, { seed: 191 }); sfx('pop', at('m_nose', '2012', 0.0), -27, { a: { f0: 300, f1: 800, d: 0.09 } });
sfx('click', at('m_nose', '2012', 1.2), -30, { a: { f: 2200, d: 0.03 } }); for (let i = 0; i < 8; i++) sfx('pop', at('m_nose', 'packed', i * 0.2), -36, { a: { f0: 500, f1: 900, d: 0.04 } });
sfx('whoosh', at('m_nose', 'quarter', 0.1), -30, { a: { d: 0.5, lo: 600, hi: 2400 } }); sfx('twinkle', at('m_nose', 'warm', 0.1), -30, { seed: 192, a: { down: 1 } });

// ======================================================================= m_eat: they eat everything. The hedge. The washing. Mum's roses.
shot('m_eat', GD, (S, t) => {
  const hd = S.c('hedge', 1.85), wa = S.c('washing', 2.74), ro = S.c('roses', 3.76);
  GD.mood('day');
  bites.forEach((b, i) => (b.visible = !(t > hd && i >= 5 && i < 9 && t > hd + (i - 5) * 0.18)));
  GD.clothes.forEach((c, i) => (c.visible = !(t > wa && i >= 2 && t > wa + (i - 2) * 0.22)));
  GD.roseHeads.forEach((r, i) => (r.visible = !(t > ro && t > ro + i * 0.1)));
  const a = GD.deer[0], b = GD.deer[1], c = GD.deer[2]; [a, b, c].forEach(d => (d.visible = true));
  a.set({ pos: [3.55, 0, -2.2], ry: 0, T: S.T, eat: 0.35 + 0.15 * Math.sin(S.T * 6) });
  b.set({ pos: [-2.0, 0, -2.25], ry: 0, T: S.T + 1, eat: 0.12 + 0.08 * Math.sin(S.T * 5) });
  c.set({ pos: [-3.25, 0, 0.75], ry: Math.PI, T: S.T + 2, eat: 0.9 + 0.1 * Math.sin(S.T * 6) });
  if (t < wa - 0.1) return C(S, { p: [1.7, 1.5, 0.2], p2: [1.9, 1.45, -0.1], l: [4.2, 1.0, -2.6], f: 40, dof: [0.004, 0.008] });
  if (t < ro - 0.1) return C(S, { p: [-1.3, 1.6, 0.3], p2: [-1.2, 1.6, 0.1], l: [-1.6, 1.4, -2.2], f: 40, t0: wa, dof: [0.004, 0.008] });
  return C(S, { p: [-2.2, 1.2, 2.6], p2: [-2.4, 1.15, 2.4], l: [-3.9, 0.6, 0.8], f: 40, t0: ro, dof: [0.004, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const hd = S.c('hedge', 1.85), wa = S.c('washing', 2.74), ro = S.c('roses', 3.76);
  tag(ctx, 380, 250, 'Everything', 'problem', tagIn(t, 0.4), { rot: -0.04 });
  if (t > hd && t < wa) tag(ctx, 1460, 250, 'The hedge', 'fact', tagIn(t, hd), { rot: 0.03 });
  if (t > wa && t < ro) tag(ctx, 1460, 250, 'The washing', 'fact', tagIn(t, wa), { rot: 0.03 });
  if (t > ro) tag(ctx, 1460, 250, "Mum's roses", 'fact', tagIn(t, ro), { rot: 0.03 });
} });
for (const c of ['hedge', 'washing', 'roses']) { sfx('rustle', at('m_eat', c, 0.05), -28, { seed: 200 + c.length }); sfx('whoosh', at('m_eat', c, -0.12), -32, { a: { d: 0.25, lo: 500, hi: 3000 } }); }
for (let i = 0; i < 6; i++) sfx('click', at('m_eat', 'hedge', 0.2 + i * 0.4), -36, { a: { f: 700, d: 0.03, noise: 0.7 } });

// ======================================================================= m_next: next door complains about the smell. Every Christmas, they get a very nice present.
const NB_GIFT = (() => { const g = new THREE.Group(); const p = W3.box(0.5, 0.36, 0.45, W3.mat('#C9473A', 0.5), 0.02); p.position.y = 0.18; g.add(p); const rb = W3.box(0.52, 0.37, 0.08, W3.mat('#E0A93A', 0.4), 0.01); rb.position.y = 0.18; g.add(rb); const rb2 = W3.box(0.08, 0.37, 0.47, W3.mat('#E0A93A', 0.4), 0.01); rb2.position.y = 0.18; g.add(rb2); GD.scene.add(g); g.visible = false; return g; })();
GD.extras = GD.extras || [];
shot('m_next', GD, (S, t) => {
  const pr = S.c('present', 2.91);
  GD.mood(t < pr ? 'day' : 'snow'); herd(S, 3, { eat: 0.8 });
  NB_GIFT.visible = false;
  if (t < pr - 0.1) { D(GD.nb, { pos: [5.7, 0.5, -1.4], ry: -Math.PI / 2 + 0.2, T: S.T, pose: 'facepalm', face: 'sad', headPitch: 0.1 }); return C(S, { p: [3.6, 1.65, 0.2], p2: [3.8, 1.65, 0.0], l: [5.9, 1.55, -1.5], f: 38, dof: [0.004, 0.008] }); }
  D(GD.nb, { pos: [6.0, 0.5, -1.2], ry: -Math.PI / 2 + 0.3, T: S.T, pose: 'present', face: 'laugh', headPitch: 0.15 });
  GD.nb.root.updateMatrixWorld(true); const hp = worldOf(GD.nb.arms[1].tip); NB_GIFT.visible = true; NB_GIFT.position.set(hp.x - 0.2, hp.y - 0.25, hp.z + 0.15);
  return C(S, { p: [3.7, 1.6, 0.4], p2: [3.9, 1.6, 0.2], l: [6.0, 1.35, -1.3], f: 38, t0: pr, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pr = S.c('present', 2.91);
  if (t < pr) { tag(ctx, 380, 250, 'Next door', 'fact', tagIn(t, 0.3), { rot: -0.04 }); tag(ctx, 380, 360, 'The smell', 'problem', tagIn(t, 1.0), { rot: 0.03 });
    ctx.save(); ctx.strokeStyle = 'rgba(150,190,90,0.7)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = 700 + i * 110, ph = S.T * 1.5 + i; ctx.beginPath(); for (let k = 0; k < 10; k++) { const y = 900 - k * 40; ctx.lineTo(x + Math.sin(ph + k * 0.6) * 18, y); } ctx.stroke(); } ctx.restore(); }
  else { tag(ctx, 1460, 250, 'Every Christmas', 'time', tagIn(t, pr), { rot: 0.03 }); const g = scr(NB_GIFT, [0, 0.4, 0]); sparkles(ctx, g.x, g.y, 1.2, (t - pr) / 0.7, 211); }
} });
sfx('whoosh', at('m_next', null, 0.5), -34, { a: { d: 0.6, lo: 300, hi: 900 } }); sfx('twinkle', at('m_next', 'present', 0.0), -27, { seed: 212 }); sfx('pop', at('m_next', 'present', 0.1), -29, { a: { f0: 500, f1: 1100, d: 0.07 } });
