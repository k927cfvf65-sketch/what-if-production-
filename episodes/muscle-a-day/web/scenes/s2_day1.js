// DAY 1 (Christmas Day): a pound of muscle is the size of a small bottle of water; nobody notices. Faster than a newborn baby.
// The weight-training studies (about 1.5 kg; you'll have it by Sunday). The brake on muscle: myostatin. Double-muscled cattle,
// the boy in Berlin (2004). In this story, your brake is gone.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk } from '../common.js';
import { LV, FA, MS } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, lbPop, headTop, headAt, darkBg, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM } from './mx.js';
const { mat, box, sph, cyl, tex } = W3;

// ---------------------------------------------------------------- living room extras: a pound of muscle, a bottle, a baby in a basket, a visiting aunt
const LX = {};
{
  const sc = LV.scene;
  LX.bottle = MS.bottle(); sc.add(LX.bottle);
  const mm = mat('#ffffff', 0.55, { map: tex('musclelump', 256, 128, (x, w, h) => { x.fillStyle = '#c8504a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,220,210,0.45)'; x.lineWidth = 3; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(0, 6 + i * 7); x.bezierCurveTo(w * 0.3, i * 7 - 4, w * 0.7, i * 7 + 14, w, 6 + i * 7); x.stroke(); } }) });
  LX.lump = new THREE.Group(); const l = sph(0.06, mm, 24, 16); l.scale.set(1.25, 0.8, 0.95); l.position.y = 0.048; LX.lump.add(l); sc.add(LX.lump);
  LX.basket = new THREE.Group(); sc.add(LX.basket);
  const wick = mat('#c9a06a', 0.9, { map: tex('wicker', 128, 128, (x, w, h) => { x.fillStyle = '#c9a06a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,60,30,0.4)'; x.lineWidth = 3; for (let i = 0; i < w; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 5, h); x.stroke(); } for (let j = 0; j < h; j += 12) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } }) });
  LX.basket.add(W3.at(box(0.4, 0.2, 0.75, wick, 0.08), 0, 0.1, 0)); LX.basket.add(W3.at(box(0.34, 0.06, 0.66, mat('#f4f0e8', 0.95), 0.03), 0, 0.19, 0));
  LX.baby = W3.makePerson({ col: '#f2e6d0', kind: 'jumper', legCol: '#f2e6d0', shoeCol: '#e9dcc4', iris: '#6b4a2b', seed: 33, s: 0.42 }); sc.add(LX.baby.root);
  LX.aunt = W3.makePerson({ col: '#7a5aa8', kind: 'cardigan', acc: ['glasses'], legCol: '#3a3f55', shoeCol: '#4a3a30', iris: '#5a7a9a', seed: 61, s: 1.15 }); sc.add(LX.aunt.root);
  LV.people = { ...LV.people, aunt: LX.aunt, baby: LX.baby };
  const r0 = LV.reset; LV.reset = () => { r0(); for (const k of ['bottle', 'lump', 'basket']) LX[k].visible = false; };
}
// Christmas Day in the living room: you by the tree, Mum and Nana on the sofa side
function xmasDay(S, o = {}) {
  dress(LV.you, TOPS.pyjamas);
  kid(LV.you, { pos: o.youPos || [-1.15, 0, -0.75], ry: o.youRy ?? 0.6, T: S.T, face: o.face || 'happy', pose: o.pose || 'hold', headYaw: o.yaw || 0 }, o.m ?? M[1]);
  pose(LV.people.mum, { pos: [0.25, 0, -1.35], ry: 0.2, T: S.T, face: o.mumFace || 'happy', pose: 'relax', headYaw: o.mumYaw ?? -0.4 });
  pose(LV.people.nana, { pos: [1.0, 0.11, -0.55], ry: -1.57, T: S.T, seated: true, face: 'tender', pose: 'table', headYaw: -0.3 });
}

// ======================================================================= a_label: A pound of muscle is about the size of a small bottle of water. Spread over your whole body, nobody even notices.
shot('a_label', LV, (S, t) => {
  const sp = S.c('spread', 4.6);
  LV.mood && LV.mood('day');
  if (t < sp) {
    const c = [-0.4, 0.44, -0.1];
    LX.bottle.visible = true; LX.bottle.position.set(c[0] + 0.09, c[1], c[2] + 0.05); LX.lump.visible = true; LX.lump.position.set(c[0] - 0.08, c[1], c[2] + 0.02);
    xmasDay(S, { face: 'neutral' });
    return C(S, { p: [c[0] + 0.05, 0.72, c[2] + 0.62], p2: [c[0] + 0.02, 0.66, c[2] + 0.52], l: [c[0], 0.5, c[2]], f: 34, t1: sp, dof: [0.0025, 0.008] });
  }
  xmasDay(S, { face: 'happy', pose: t > sp + 1 ? 'cheer' : 'hold' });
  return C(S, { p: [1.6, 1.4, 2.6], p2: [1.4, 1.35, 2.35], l: [-0.6, 0.9, -0.6], f: 40, t0: sp, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), over: (ctx, S, t) => {
  const sp = S.c('spread', 4.6);
  if (t < sp) { tag(ctx, 1210, 330, '1 lb of muscle', 'fact', tagIn(t, 0.6), { rot: -0.04 }); tag(ctx, 1150, 760, 'Small bottle of water', 'fact', tagIn(t, 1.6), { rot: 0.03 }); }
  else {
    // the pound spreads out: little dots fly from the top of the frame onto the kid
    const h = headAt(LV.you, [0, -0.3, 0]), k = clamp((t - sp) / 1.2), r = mulberry(5);
    if (k < 1) for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 220 * (1 - E.out3(k)) + 20; ctx.globalAlpha = 1 - k; ctx.fillStyle = '#e0605a'; ctx.beginPath(); ctx.arc(h.x + Math.cos(a) * d * 1.6, h.y + Math.sin(a) * d, 8, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (t > sp + 1.4) tag(ctx, 160, 220, 'Nobody notices', 'fact', tagIn(t, sp + 1.4), { rot: -0.03 });
  }
} });
sfx('thunk', at('a_label', null, 0.7), -26); sfx('sparkle', at('a_label', 'spread', 0.1), -26); sfx('laugh', at('a_label', 'spread', 1.0), -34, { seed: 3 });

// ======================================================================= a_baby: Even a newborn baby ... only puts on about 150 to 200 grams a week. You're putting on more than twice that... every single day.
shot('a_baby', LV, (S, t) => {
  const mo = S.c('more', 8.6);
  LX.basket.visible = true; LX.basket.position.set(-0.3, 0, 0.55); LX.basket.rotation.y = 0.3;
  pose(LX.baby, { pos: [-0.3 + Math.sin(0.3) * -0.05, 0.16, 0.55 + 0.08], ry: 0.3, lean: -1.42, T: S.T, face: (Math.floor(S.T / 3) % 3) ? 'asleep' : 'happy', pose: 'down' });
  pose(LX.aunt, { pos: [0.2, 0, 0.05], ry: -0.8, T: S.T, face: 'tender', pose: 'beg', headPitch: -0.4 });
  xmasDay(S, { youPos: [-1.0, 0, 0.3], youRy: 1.0, face: t > mo ? 'smug' : 'happy', pose: 'relax', yaw: t > mo ? 0.6 : -0.3 });
  pose(LV.people.mum, { pos: [0.85, 0, -0.55], ry: -0.81, T: S.T, face: 'tender', pose: 'relax', headPitch: -0.35 });
  return C(S, { p: [0.5, 1.3, 2.9], p2: [0.4, 1.2, 2.55], l: [-0.35, 0.5, 0.45], f: 42, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const mo = S.c('more', 8.6), ev = S.c('every', 11.0);
  if (t > 1.0 && t < mo) tag(ctx, 120, 210, 'Newborn baby', 'fact', tagIn(t, 1.0), { rot: -0.03 });
  // bars: a baby in a week vs you in a day
  if (t > mo - 0.3) {
    darkBg(ctx, 0.3 * clamp((t - mo + 0.3) / 0.4));
    if (board(ctx, 1320, 520, 860, 640, (t - mo + 0.3) / 0.5, { rot: 0.012 })) {
      const kb = E.out3(clamp((t - mo) / 0.8)), ky = E.out3(clamp((t - mo - 0.9) / 0.9));
      const bar = (x, k, hMax, col, lab, val) => { ctx.fillStyle = 'rgba(42,29,20,0.12)'; rr(ctx, x - 90, 200 - 420, 180, 420, 12); ctx.fill(); const hh = hMax * k; ctx.fillStyle = col; rr(ctx, x - 90, 200 - hh, 180, Math.max(1, hh), 12); ctx.fill(); label(ctx, x, 260, lab, 44, INK); if (k > 0.1) label(ctx, x, 200 - hh - 22, val, 50, col, 'center', 'Montserrat', 900); };
      bar(-190, kb, 175 / 454 * 400, BLUE, 'Baby: a week', '150–200 g'); bar(190, ky, 400, RED, 'You: a day', '454 g');
      label(ctx, 0, -250, 'More than twice', 56, RED, 'center', 'Caveat', 700);
      ctx.restore();
    }
    if (t > ev) stamp(ctx, 1560, 860, 'EVERY DAY', (t - ev) / 0.5, RED, -0.1, 0.9);
  }
} });
sfx('coo', at('a_baby', null, 1.2), -32); sfx('whoosh', at('a_baby', 'more', -0.2), -24); sfx('pop', at('a_baby', 'more', 0.3), -26); sfx('pop', at('a_baby', 'more', 1.2), -24); sfx('stamp', at('a_baby', 'every', 0.2), -20);

// ======================================================================= a_fact: Scientists once pooled more than a hundred weight-training studies... about one and a half kilos of muscle... over the whole study. Weeks, or months, of lifting.
export function lifter(ctx, x, y, s, T, up = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const k = (Math.sin(T * 3.2) * 0.5 + 0.5) * up, by = -150 - k * 60;
  ctx.beginPath(); ctx.moveTo(-26, 120); ctx.lineTo(-18, 40); ctx.lineTo(18, 40); ctx.lineTo(26, 120); ctx.stroke();
  ctx.fillStyle = '#4F86C6'; rr(ctx, -34, -60, 68, 104, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0b0b0e'; ctx.beginPath(); ctx.arc(0, -92, 30, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30, -46); ctx.lineTo(-62, by + 46); ctx.lineTo(-70, by); ctx.moveTo(30, -46); ctx.lineTo(62, by + 46); ctx.lineTo(70, by); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-130, by); ctx.lineTo(130, by); ctx.stroke();
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { rr(ctx, sx * 112 - 12, by - 40, 24, 80, 6); ctx.fill(); rr(ctx, sx * 140 - 10, by - 30, 20, 60, 6); ctx.fill(); }
  ctx.restore();
}
shot('a_fact', LV, (S, t) => {
  xmasDay(S, { face: 'neutral', pose: 'relax' });
  return C(S, { p: [1.6, 1.4, 2.6], l: [-0.6, 0.9, -0.6], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.4), vig: 0.5, over: (ctx, S, t) => {
  const av = S.c('avg', 3.6), wh = S.c('whole', 7.6), wk = S.c('weeks', 9.6);
  darkBg(ctx, 0.5 * clamp(t / 0.4));
  if (board(ctx, 700, 560, 1000, 740, (t - 0.1) / 0.5, { rot: -0.012 })) {
    // a stack of 111 papers growing
    const n = Math.floor(111 * E.out3(clamp((t - 0.4) / 2.0)));
    for (let i = 0; i < Math.min(n, 40); i++) { ctx.fillStyle = i % 2 ? '#fbf8f1' : '#efe9dc'; ctx.strokeStyle = 'rgba(42,29,20,0.4)'; ctx.lineWidth = 2; ctx.save(); ctx.translate(-300 + Math.sin(i * 1.7) * 6, 230 - i * 9); ctx.rotate(Math.sin(i * 2.3) * 0.03); rr(ctx, -120, -8, 240, 14, 3); ctx.fill(); ctx.stroke(); ctx.restore(); }
    label(ctx, -300, 300, `${n} studies`, 54, INK, 'center', 'Caveat', 700);
    lifter(ctx, 200, 80, 1.15, S.T, t > av ? 1 : 0.4);
    if (t > wk) { label(ctx, 200, -260, 'Weeks... or months', 56, RED, 'center', 'Caveat', 700); }
    ctx.restore();
  }
  if (t > wh) { lbPop(ctx, 1500, 360, (t - wh) / 0.4, '≈ 1.5 kg', { size: 62 }); label(ctx, 1500, 450, 'over the whole study', 46, '#fffdf7', 'center', 'Caveat', 700); }
} });
sfx('paper', at('a_fact', null, 0.5), -26, { a: { d: 2 } }); sfx('clank', at('a_fact', 'avg', 0.2), -28); sfx('pop', at('a_fact', 'whole', 0.05), -22); sfx('tick', at('a_fact', 'weeks', 0), -28);

// ======================================================================= a_you: That's about three pounds. You'll have it by Sunday.
shot('a_you', LV, (S, t) => {
  const su = S.c('sunday', 1.6);
  xmasDay(S, { youPos: [-0.6, 0, 0.4], youRy: 0.4, face: 'smug', pose: t > su ? POSE.flex : 'relax', m: M[3] });
  return C(S, { p: [0.4, 1.05, 2.3], p2: [0.3, 1.0, 2.1], l: [-0.6, 0.95, 0.4], f: 38, dof: [0.002, 0.005] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const su = S.c('sunday', 1.6);
  lbPop(ctx, 1180, 300, (t - 0.3) / 0.4, '≈ 3 lb', { size: 60 });
  if (t > su - 0.2) F.calendar(ctx, 1500, 640, (t - su + 0.2) / 0.4, 'DEC', 2026, 27, (t - su - 0.2) / 0.6, { w: 380 });
} });
sfx('pop', at('a_you', null, 0.35), -22); sfx('scribble', at('a_you', 'sunday', 0.3), -26);

// ======================================================================= a_brake: So why can't anyone else do this? Because your body has a brake on muscle. A protein called myostatin.
// a muscle shaped like a car on a road, held back by a brake labelled MYOSTATIN (broken: the brake snaps; gone: it vanishes)
export function brakeDiagram(ctx, x, y, s, p, T, o = {}) {
  if (!board(ctx, x, y, 1100 * s, 640 * s, p, { rot: o.rot ?? 0.01 })) return;
  ctx.scale(s, s);
  const ga = clamp(p * 2 - 0.6);
  ctx.globalAlpha = ga;
  // road
  ctx.fillStyle = '#d9d2c4'; ctx.fillRect(-500, 120, 1000, 60); ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 6; ctx.setLineDash([30, 24]); ctx.beginPath(); ctx.moveTo(-500, 150); ctx.lineTo(500, 150); ctx.stroke(); ctx.setLineDash([]);
  // the muscle: a striped red oval with arms, rolling forward by o.go px
  const gx = -200 + (o.go || 0);
  ctx.save(); ctx.translate(gx, 40);
  ctx.fillStyle = '#c8504a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 150, 80, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,210,0.6)'; ctx.lineWidth = 4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-130, i * 18); ctx.bezierCurveTo(-40, i * 18 - 12, 40, i * 18 + 12, 130, i * 18); ctx.stroke(); }
  ctx.fillStyle = '#0b0b0e'; for (const sx of [-90, 90]) { ctx.beginPath(); ctx.arc(sx, 80, 34, 0, TAU); ctx.fill(); }
  label(ctx, 0, 14, 'MUSCLE', 42, '#fffdf7', 'center', 'Montserrat', 900);
  ctx.restore();
  // the brake: a block on a rope behind the muscle
  if (!o.gone) {
    const bx = -440, broken = o.broken || 0;
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx + 60, 60); ctx.lineTo(gx - 150, 40 + broken * 40); ctx.stroke();
    ctx.fillStyle = AMBER; ctx.save(); ctx.translate(bx, 80); ctx.rotate(-broken * 0.4); rr(ctx, -78, -50, 156, 100, 14); ctx.fill(); ctx.stroke();
    label(ctx, 0, 12, 'BRAKE', 34, INK, 'center', 'Montserrat', 900); ctx.restore();
    if (o.name) label(ctx, bx + 10, 196 + 40, 'MYOSTATIN', 44, RED, 'center', 'Montserrat', 900);
  }
  ctx.restore();
}
shot('a_brake', LV, (S, t) => {
  xmasDay(S, { face: 'confused', pose: 'think', yaw: 0.3 });
  return C(S, { p: [1.6, 1.4, 2.6], l: [-0.6, 0.9, -0.6], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const br = S.c('brake', 2.0), nm = S.c('name', 4.6);
  darkBg(ctx, 0.45 * clamp(t / 0.4));
  if (t < br) tag(ctx, 640, 520, 'Why can\'t anyone else?', 'problem', tagIn(t, 0.3), { rot: -0.03 });
  else { const strain_ = Math.sin(S.T * 18) * 4; brakeDiagram(ctx, 960, 560, 1.15, (t - br + 0.1) / 0.6, S.T, { go: strain_, name: t > nm }); }
  if (t > nm + 0.4) label(ctx, 960, 1000, 'say: my-oh-STAT-in', 40, '#fffdf7', 'center', 'Caveat', 700);
} });
sfx('whoosh', at('a_brake', 'brake', -0.1), -24); sfx('creak', at('a_brake', 'brake', 0.6), -28, { a: { f: 120 } }); sfx('pop', at('a_brake', 'name', 0.05), -24);

// ======================================================================= a_cattle: Some cattle are born with a broken version of that brake. They grow so much muscle that farmers call them double-muscled.
shot('a_cattle', FA, (S, t) => {
  const db = S.c('double', 3.8);
  FA.cows.forEach((c, i) => { c.userData.head.rotation.z = -0.25 + Math.sin(S.T * 0.7 + i) * 0.12; });
  if (t < db) return C(S, { p: [-4.6, 1.6, 4.2], p2: [-3.6, 1.5, 4.0], l: [-0.8, 0.9, -2.0], f: 40, t1: db, dof: [0.0015, 0.003] });
  return C(S, { p: [0.4, 1.15, 1.1], p2: [0.2, 1.1, 0.9], l: [-1.4, 0.95, -1.2], f: 38, t0: db, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const db = S.c('double', 3.8);
  if (t < db) tag(ctx, 120, 210, 'Broken brake', 'problem', tagIn(t, 0.8), { rot: -0.03 });
  else stamp(ctx, 1360, 300, 'DOUBLE-MUSCLED', (t - db - 0.2) / 0.5, RED, -0.08, 0.95);
} });
sfx('moo', at('a_cattle', null, 1.0), -28); sfx('birds', at('a_cattle', null, 0.1), -34, { a: { d: 6 } }); sfx('stamp', at('a_cattle', 'double', 0.4), -20);

// ======================================================================= a_boy: And in 2004, doctors in Berlin described a baby boy born with no working myostatin at all. His muscles were about twice the usual size.
shot('a_boy', LV, (S, t) => {
  xmasDay(S, { face: 'surprised', pose: 'relax' });
  return C(S, { p: [1.6, 1.4, 2.6], l: [-0.6, 0.9, -0.6], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.4), vig: 0.5, over: (ctx, S, t) => {
  const tw = S.c('twice', 7.0);
  darkBg(ctx, 0.55 * clamp(t / 0.4));
  F.sketch(ctx, 700, 520, 820, 620, -0.02, (t - 0.2) / 0.6, (c, w, h) => {
    // a hospital cot with a baby, a doctor's clipboard, the city name
    c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round';
    c.strokeRect(-260, 40, 520, 160); for (let i = -240; i <= 240; i += 40) { c.beginPath(); c.moveTo(i, 40); c.lineTo(i, 200); c.stroke(); }
    c.fillStyle = '#f2e6d0'; c.beginPath(); c.ellipse(0, 30, 120, 50, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0b0b0e'; c.beginPath(); c.arc(-120, 0, 44, 0, TAU); c.fill();
    c.fillStyle = '#fffdf7'; c.beginPath(); c.arc(-132, -8, 6, 0, TAU); c.arc(-108, -8, 6, 0, TAU); c.fill();
    // chunky little legs
    c.fillStyle = '#f2e6d0'; for (const dy of [-18, 22]) { c.beginPath(); c.ellipse(140, 30 + dy, 52, 22, 0, 0, TAU); c.fill(); c.stroke(); }
    label(c, 0, -190, 'A baby boy in Berlin', 66, RED, 'center', 'Caveat', 700);
    label(c, 0, -120, 'no working myostatin', 48, INK, 'center', 'Caveat', 700);
  }, '');
  if (t > tw) {
    if (board(ctx, 1470, 560, 520, 520, (t - tw) / 0.45, { rot: 0.02 })) {
      const k = E.out3(clamp((t - tw - 0.3) / 0.8));
      ctx.fillStyle = 'rgba(42,29,20,0.12)'; rr(ctx, -190, 160 - 300, 140, 300, 12); ctx.fill(); rr(ctx, 50, 160 - 300, 140, 300, 12); ctx.fill();
      ctx.fillStyle = BLUE; rr(ctx, -190, 160 - 140, 140, 140, 12); ctx.fill(); ctx.fillStyle = RED; const hh = 140 + 140 * k; rr(ctx, 50, 160 - hh, 140, hh, 12); ctx.fill();
      label(ctx, -120, 210, 'usual', 44, INK); label(ctx, 120, 210, 'him', 44, INK); if (k > 0.6) label(ctx, 120, 160 - hh - 20, '×2', 62, RED, 'center', 'Montserrat', 900);
      ctx.restore();
    }
  }
} });
sfx('paper', at('a_boy', null, 0.25), -26, { a: { d: 0.8 } }); sfx('scribble', at('a_boy', null, 0.8), -28); sfx('pop', at('a_boy', 'twice', 0.1), -22); sfx('rise', at('a_boy', 'twice', 0.35), -28);

// ======================================================================= a_story: In this story, your brake hasn't just broken. It's gone.
shot('a_story', LV, (S, t) => {
  const g = S.c('gone', 2.6);
  xmasDay(S, { youPos: [-0.6, 0, 0.4], youRy: 0.35, face: t > g + 0.3 ? 'shocked' : 'neutral', pose: t > g ? 'shrug' : 'relax', m: M[1] });
  return C(S, { p: [0.3, 1.1, 2.2], p2: [0.2, 1.05, 1.95], l: [-0.6, 1.0, 0.4], f: 36, dof: [0.003, 0.008] });
}, { trans: DISS(0.35), vig: 0.48, over: (ctx, S, t) => {
  const g = S.c('gone', 2.6);
  darkBg(ctx, 0.35 * clamp(t / 0.3) * (1 - clamp((t - g - 0.8) / 0.5)));
  const p = clamp(t / 0.45) * (1 - clamp((t - g - 0.9) / 0.4));
  if (p > 0) brakeDiagram(ctx, 960, 470, 0.85, p, S.T, { broken: t > 0.8 ? E.outBack(clamp((t - 0.8) / 0.5)) : 0, gone: t > g, go: t > g ? E.in2(clamp((t - g) / 0.8)) * 500 : 0, name: true });
  if (t > g) { const k = clamp((t - g) / 0.5); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fffdf7'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.arc(960 - 380 * 0.85 + Math.cos(a) * 80 * k, 470 + 70 + Math.sin(a) * 60 * k, 20 * (1 - k) + 6, 0, TAU); ctx.fill(); } ctx.restore(); }
} });
sfx('snap', at('a_story', null, 0.85), -22); sfx('poof', at('a_story', 'gone', 0.05), -22); sfx('whoosh', at('a_story', 'gone', 0.2), -26);
