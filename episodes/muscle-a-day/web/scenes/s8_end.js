// THE ANSWER and the end: what breaks first? Not your muscles. Everything else: the clothes in a week, the chair by summer,
// and inside you the slow parts (tendons, knees, bones). Muscle is the fast part of you; everything that holds it together is
// slow. Maybe that's why the body keeps a brake on muscle. Nana knits one last jumper; Mum phones a builder. Which day would you
// stop it on? See you on Sunday.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk } from '../common.js';
import { LV, HL, NR } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, inHand, multi, bigWords, darkBg, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM } from './mx.js';
import { bodyOutline } from './pfx.js';
import { snowFx, raceBoard } from './s1_open.js';
import { brakeDiagram } from './s2_day1.js';
const { mat, box, sph, cyl, tex } = W3;

// you, stuck sideways in the front doorway (seen from the garden), Christmas Eve evening
function stuck(S, o = {}) {
  HL.mood('evening'); HL.setDoor(1); dress(HL.you, TOPS.xmas);
  const push = Math.sin(S.T * (o.wiggle ? 9 : 2)) * (o.wiggle ? 0.015 : 0.004);
  kid(HL.you, { pos: [push, 0, -0.04], ry: Math.PI / 2, T: S.T, face: o.face || 'worried', pose: o.pose || POSE.wide, headYaw: 1.1 }, 1);
}

// ======================================================================= g_what: So... what breaks first?
shot('g_what', HL, (S, t) => {
  stuck(S, { face: 'confused' });
  return C(S, { p: [1.3, 1.4, -4.6], p2: [1.2, 1.4, -4.3], l: [0, 1.4, 0], f: 40, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), vig: 0.45, over: (ctx, S, t) => {
  darkBg(ctx, 0.35 * clamp((t - S.c('what', 0.7) + 0.2) / 0.3));
  bigWords(ctx, [['WHAT BREAKS', '#fffdf7', 120], ['FIRST?', '#FFD23F', 150]], (t - S.c('what', 0.7)) / 0.7, 110, 300);
  snowFx(ctx, S.T, 0.7);
} });
sfx('whoosh', at('g_what', 'what', -0.05), -22); sfx('thump', at('g_what', 'what', 0.25), -22, { a: { f0: 90, f1: 45, d: 0.3 } }); sfx('wind', at('g_what', null, 0), -32, { a: { dur: 3 } });

// ======================================================================= g_not: Not your muscles. Your muscles work perfectly.
shot('g_not', HL, (S, t) => {
  const wk = S.c('work', 1.2);
  stuck(S, { face: t > wk ? 'smug' : 'neutral', pose: t > wk ? POSE.flex : POSE.wide });
  return C(S, { p: [0.8, 1.35, -2.6], p2: [0.7, 1.35, -2.4], l: [0, 1.45, 0], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const wk = S.c('work', 1.2);
  tag(ctx, 120, 210, 'Not your muscles', 'fact', tagIn(t, 0.2), { rot: -0.03 });
  if (t > wk) { ctx.save(); const k = E.outBack(clamp((t - wk) / 0.35)); ctx.translate(1450, 380); ctx.scale(k, k); ctx.strokeStyle = GREEN; ctx.lineWidth = 28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-15, 60); ctx.lineTo(90, -70); ctx.stroke(); ctx.restore(); }
  snowFx(ctx, S.T, 0.7);
} });
sfx('creak', at('g_not', 'work', 0.1), -22, { a: { f: 110 } }); sfx('ding', at('g_not', 'work', 0.2), -24);

// ======================================================================= g_first: The first things to break are everything else. Your clothes, in a week. Your chair, by summer. And inside you, the slow parts... tendons, knees, bones... that can't grow fast enough to keep up.
function hoodieIcon(ctx, s) { ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#D8432F'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(-100, 10); ctx.lineTo(-80, 26); ctx.lineTo(-56, -6); ctx.lineTo(-56, 70); ctx.lineTo(56, 70); ctx.lineTo(56, -6); ctx.lineTo(80, 26); ctx.lineTo(100, 10); ctx.lineTo(60, -50); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -46); for (let i = 1; i <= 6; i++) ctx.lineTo(i % 2 ? 10 : -10, -46 + i * 18); ctx.stroke(); ctx.restore(); }
function chairIcon(ctx, s) { ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#2E4A7A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -60, -90, 120, 90, 14); ctx.fill(); ctx.stroke(); rr(ctx, -66, 10, 132, 22, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 32); ctx.lineTo(0, 66); ctx.moveTo(-50, 80); ctx.lineTo(50, 80); ctx.stroke(); ctx.restore(); }
shot('g_first', LV, (S, t) => {
  LV.mood('eve'); LV.tree.visible = true; dress(LV.you, TOPS.xmas);
  kid(LV.you, { pos: [-0.4, 0, 0.5], ry: 0.3, T: S.T, face: 'neutral', pose: 'relax' }, 1);
  return C(S, { p: [1.8, 1.5, 3.0], l: [-0.5, 1.0, 0.2], f: 42, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const cl = S.c('clothes', 2.6), ch = S.c('chair', 4.6), ins = S.c('inside', 6.8), tn = S.c('tendons', 8.8), kp = S.c('keep', 12.8);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  if (t < ins) {
    if (board(ctx, 960, 540, 1300, 620, t / 0.45, { rot: -0.01 })) {
      label(ctx, 0, -220, 'Everything else breaks first', 60, INK, 'center', 'Caveat', 700);
      if (t > cl) { ctx.save(); ctx.translate(-300, 20); ctx.scale(E.outBack(clamp((t - cl) / 0.35)), E.outBack(clamp((t - cl) / 0.35))); hoodieIcon(ctx, 1.4); ctx.restore(); label(ctx, -300, 230, 'clothes: day 7', 50, RED, 'center', 'Caveat', 700); }
      if (t > ch) { ctx.save(); ctx.translate(300, 20); ctx.scale(E.outBack(clamp((t - ch) / 0.35)), E.outBack(clamp((t - ch) / 0.35))); ctx.rotate(0.25 * clamp((t - ch - 0.4) / 0.6)); chairIcon(ctx, 1.3); ctx.restore(); label(ctx, 300, 230, 'chair: day 180', 50, RED, 'center', 'Caveat', 700); }
      ctx.restore();
    }
  } else {
    // inside you: the slow parts light up one by one
    const x = 760, y = 560, s = 1.25;
    bodyOutline(ctx, x, y, s, (t - ins) / 0.4, { fill: '#f3e6cf' });
    const spot = (px, py, nm, k, lx) => { if (k <= 0) return; const p = 0.6 + 0.4 * Math.sin(S.T * 6); ctx.save(); ctx.globalAlpha = clamp(k) * (0.5 + 0.4 * p); ctx.fillStyle = '#ff5a3a'; ctx.beginPath(); ctx.arc(x + px * s, y + py * s, 26 * s, 0, TAU); ctx.fill(); ctx.restore(); if (k > 0.3) { ctx.save(); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + px * s + 30, y + py * s); ctx.lineTo(lx - 20, y + py * s); ctx.stroke(); ctx.restore(); label(ctx, lx, y + py * s + 16, nm, 54, '#fffdf7', 'left', 'Caveat', 700); } };
    spot(60, 270, 'tendons', (t - tn) / 0.4, 1080); spot(-60, 160, 'knees', (t - tn - 0.7) / 0.4, 1080); spot(-150, -60, 'bones', (t - tn - 1.4) / 0.4, 1080);
    if (t > kp) tag(ctx, 1080, 900, 'Too slow to keep up', 'problem', tagIn(t, kp + 0.1), { rot: -0.03 });
  }
} });
sfx('whoosh', at('g_first', null, 0.05), -26); sfx('rip', at('g_first', 'clothes', 0.1), -24); sfx('hiss', at('g_first', 'chair', 0.3), -26, { a: { d: 0.8 } });
for (let i = 0; i < 3; i++) sfx('pop', at('g_first', 'tendons', i * 0.7), -24, { a: { f0: 400 + i * 120 } });

// ======================================================================= g_point: Muscle is the fast part of you. Everything that has to hold it together is slow. Maybe that's why your body keeps a brake on muscle... so the rest of you has time to catch up.
shot('g_point', LV, (S, t) => {
  LV.mood('eve'); LV.tree.visible = true; dress(LV.you, TOPS.xmas);
  kid(LV.you, { pos: [-0.4, 0, 0.5], ry: 0.3, T: S.T, face: 'tender', pose: 'relax' }, 1);
  return C(S, { p: [1.8, 1.5, 3.0], l: [-0.5, 1.0, 0.2], f: 42, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const hd = S.c('hold', 2.6), br = S.c('brake', 6.0), tm = S.c('time', 9.6);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  if (t < br) {
    raceBoard(ctx, 960, 560, 1400, 720, t / 0.45, S.T, 0.95, { lanes: t > hd ? ['MUSCLE', 'TENDONS', 'BONES', 'KNEES', 'CLOTHES'] : ['MUSCLE', '', '', '', ''], speeds: [1, 0.4, 0.3, 0.36, 0.2], finish: 'FAST  vs  SLOW' });
  } else {
    // the brake comes back: the muscle waits; the others close the gap
    const k = clamp((t - tm) / 2.0);
    brakeDiagram(ctx, 960, 460, 1.0, (t - br) / 0.5, S.T, { go: 0, name: true });
    if (t > tm) raceBoard(ctx, 960, 900, 1100, 300, (t - tm) / 0.4, S.T, 0.6, { lanes: ['MUSCLE', 'THE REST'], speeds: [1, lerp(0.4, 0.95, E.io2(k))], finish: 'TOGETHER', rot: 0.01 });
  }
} });
sfx('whoosh', at('g_point', null, 0.05), -26); sfx('run', at('g_point', null, 0.4), -32, { a: { d: 5 } }); sfx('whoosh', at('g_point', 'brake', -0.1), -24); sfx('chime', at('g_point', 'time', 0.4), -26);

// ======================================================================= g_end: Nana June starts knitting one last jumper. And Mum phones a builder about a bigger front door.
const GE = multi(NR);
shot('g_end', GE, (S, t) => {
  const bd = S.c('builder', 2.8);
  if (t < bd) {
    GE.use(NR);
    pose(NR.nana, { pos: [1.09, 0.1, -0.74], ry: -0.6, seated: true, T: S.T, face: 'tender', pose: 'hold', headPitch: -0.3, armsAdd: { r: [0, Math.sin(S.T * 8) * 0.08, 0], l: [0, Math.sin(S.T * 8 + 1) * 0.08, 0] } });
    return C(S, { p: [-0.2, 1.2, 1.4], p2: [0.0, 1.15, 1.2], l: [1.05, 0.86, -0.7], f: 40, t1: bd, dof: [0.002, 0.004] });
  }
  GE.use(HL); HL.mood('evening'); HL.setDoor(1); dress(HL.you, TOPS.xmas);
  kid(HL.you, { pos: [0, 0, -0.04], ry: Math.PI / 2, T: S.T, face: 'worried', pose: POSE.wide, headYaw: -1.0 }, 1);
  pose(HL.people.mum, { pos: [-0.85, 0, 1.7], ry: 0.5, T: S.T, face: 'worried', pose: 'ear' });
  return C(S, { p: [-0.5, 1.5, 4.0], p2: [-0.45, 1.45, 3.75], l: [-0.1, 1.15, 0.6], f: 46, t0: bd, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), over: (ctx, S, t) => {
  const bd = S.c('builder', 2.8);
  if (t < bd) tag(ctx, 120, 210, 'One last jumper', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  else { const h = headTop(HL.people.mum, 0.3); F.speech(ctx, h, 'A bigger door, please', (t - bd - 0.3) / 0.3, { side: -1 }); }
} });
sfx('knit', at('g_end', null, 0.1), -28, { a: { d: 2.6 } }); sfx('dial', at('g_end', 'builder', 0.1), -28); sfx('ring', at('g_end', 'builder', 0.8), -30);

// ======================================================================= z_q: So here's my question. If you could make it stop on any day you chose... which day would you pick? Tell me in the comments.
shot('z_q', LV, (S, t) => {
  LV.mood('eve'); LV.tree.visible = true; dress(LV.you, TOPS.xmas);
  kid(LV.you, { pos: [-0.9, 0, 0.6], ry: 0.55, T: S.T, face: 'happy', pose: S.c('which', 5.6) < t ? 'shrug' : 'relax' }, 1);
  return C(S, { p: [0.4, 1.4, 3.2], p2: [0.35, 1.35, 3.0], l: [-1.35, 1.0, 0.4], f: 42, dof: [0.002, 0.005] });
}, { trans: DISS(0.4), vig: 0.45, over: (ctx, S, t) => {
  const sp = S.c('stop', 1.4), wh = S.c('which', 5.6), cm = S.c('comments', 7.6);
  // the days to choose from, left half of the frame (the end screen goes on the right)
  const days = [1, 7, 30, 100, 180, 365], k = clamp((t - sp) / 0.5);
  if (k > 0) days.forEach((d, i) => {
    const x = 130 + (i % 3) * 270, y = 620 + Math.floor(i / 3) * 230, p = clamp((t - sp - i * 0.15) / 0.35); if (p <= 0) return;
    const e = E.outBack(p), hi = t > wh && Math.floor(S.T * 2.5) % 6 === i;
    ctx.save(); ctx.translate(x + 110, y); ctx.scale(e * (hi ? 1.08 : 1), e * (hi ? 1.08 : 1)); ctx.fillStyle = hi ? '#FFD23F' : '#fbf8f1'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -110, -90, 220, 180, 20); ctx.fill(); ctx.stroke();
    label(ctx, 0, -32, 'DAY', 34, INK, 'center', 'Montserrat', 900); label(ctx, 0, 40, String(d), 72, RED, 'center', 'Rubik', 900); ctx.restore();
  });
  if (t > 0.2 && t < sp + 0.4) tag(ctx, 120, 210, 'My question', 'fact', tagIn(t, 0.2), { rot: -0.03 });
  if (t > sp) label(ctx, 520, 470, 'Which day would you stop it?', 60, '#fffdf7', 'center', 'Caveat', 700);
  if (t > cm) tag(ctx, 160, 210, 'Tell me in the comments', 'fact', tagIn(t, cm), { rot: -0.03 });
} });
sfx('pop', at('z_q', 'stop', 0.1), -26); for (let i = 1; i < 6; i++) sfx('pop', at('z_q', 'stop', 0.1 + i * 0.15), -28, { a: { f0: 500 + i * 60 } }); sfx('tick', at('z_q', 'which', 0.2), -30); sfx('ding', at('z_q', 'comments', 0.1), -26);

// ======================================================================= z_next: See you on Sunday.
shot('z_next', LV, (S, t) => {
  LV.mood('eve'); LV.tree.visible = true; dress(LV.you, TOPS.xmas);
  kid(LV.you, { pos: [-0.9, 0, 0.6], ry: 0.55, T: S.T, face: 'happy', pose: 'wave' }, 1);
  return C(S, { p: [0.8, 1.35, 3.0], p2: [0.75, 1.32, 2.9], l: [-0.9, 1.0, 0.4], f: 42, dof: [0.002, 0.005] });
}, { trans: DISS(0.3), vig: 0.42, over: (ctx, S, t) => {
  tag(ctx, 120, 210, 'See you on Sunday', 'time', tagIn(t, 0.3), { rot: -0.03 });
  snowFx(ctx, S.T, 0.25);
} });
sfx('chime', at('z_next', null, 0.3), -26);
