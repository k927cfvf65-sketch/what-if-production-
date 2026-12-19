// DAY 365 (Christmas Eve, a year on): 365 lb of new muscle, 26 stone. Heavier than a wild silverback; four-fifths of you is new.
// About 2,000 kcal a day just to keep the new muscle alive; more water in it than in a full bath. Two mattresses on the floor,
// a rugby players' shop for the uniform. That evening: the front door is about 84 cm wide. Your shoulders are not. Stuck.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk, toScreen } from '../common.js';
import { LV, KI, BR, HL, MS } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, inHand, darkBg, pie, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM } from './mx.js';
import { bodyOutline } from './pfx.js';
import { snowFx } from './s1_open.js';
import { flame } from './s5_day100.js';
const { mat, box, sph, cyl, tex } = W3;

// ---------------------------------------------------------------- extras: two mattresses, a pile of plates, the rugby shirt
const D365 = {};
{
  D365.mats = [MS.mattress('#e9eef5'), MS.mattress('#f2e9dc')]; D365.mats.forEach(m => BR.scene.add(m));
  D365.plates = []; for (let i = 0; i < 10; i++) { const p = MS.plateOf(['breakfast', 'pasta', 'roast'][i % 3]); KI.scene.add(p); D365.plates.push(p); }
  TOPS.rugby = { col: '#1f3f6a', tex: tex('rugbyshirt', 512, 256, (x, w, h) => { x.fillStyle = '#1f3f6a'; x.fillRect(0, 0, w, h); x.fillStyle = '#E0A93A'; for (let yy = 20; yy < h; yy += 56) x.fillRect(0, yy, w, 22); x.fillStyle = '#f4f2ee'; x.fillRect(w / 2 - 50, 0, 100, 26); }) };
  const rB = BR.reset; BR.reset = () => { rB(); D365.mats.forEach(m => (m.visible = false)); BR.bed.visible = true; };
  const rK = KI.reset; KI.reset = () => { rK(); D365.plates.forEach(p => (p.visible = false)); };
}
// Christmas Eve again in the living room: the tree up, you huge in Nana's Christmas jumper
function eve(S, o = {}) {
  LV.mood(o.mood || 'eve'); LV.tree.visible = true; LV.presents.visible = true;
  dress(LV.you, TOPS.xmas);
  kid(LV.you, { pos: o.pos || [-0.4, 0, 0.5], ry: o.ry ?? 0.3, T: S.T, face: o.face || 'happy', pose: o.pose || 'relax', headYaw: o.yaw || 0 }, 1);
}

// ======================================================================= f_label: Day three hundred and sixty-five. Christmas Eve, again.
shot('f_label', LV, (S, t) => {
  eve(S, { face: 'happy', pose: 'wave' });
  return C(S, { p: [1.8, 1.5, 3.0], p2: [1.5, 1.45, 2.7], l: [-0.5, 1.0, 0.2], f: 42, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), over: (ctx, S, t) => { tag(ctx, 120, 210, 'Christmas Eve, again', 'time', tagIn(t, S.c('xmas', 2.2)), { rot: -0.03 }); snowFx(ctx, S.T, 0.25); } });
sfx('chime', at('f_label', null, 0.2), -26); sfx('fire', at('f_label', null, 0), -36, { a: { d: 4 } });

// ======================================================================= f_total: Three hundred and sixty-five pounds of new muscle. That's twenty-six stone.
shot('f_total', LV, (S, t) => {
  const st = S.c('stone', 2.8);
  eve(S, { face: 'smug', pose: t > 0.6 ? POSE.flex : 'relax', ry: 0.15 });
  return C(S, { p: [0.2, 0.55, 2.4], p2: [0.15, 0.6, 2.2], l: [-0.4, 1.3, 0.5], f: 44, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const st = S.c('stone', 2.8);
  lbPop(ctx, 1450, 280, (t - 0.3) / 0.4, '+365 lb', { size: 70 });
  if (t > st) lbPop(ctx, 1450, 400, (t - st) / 0.4, '= 26 stone', { size: 58, bg: '#ff8a6a' });
} });
sfx('whoosh', at('f_total', null, 0.5), -24); sfx('pop', at('f_total', null, 0.35), -20); sfx('pop', at('f_total', 'stone', 0.05), -20);

// ======================================================================= f_gorilla: You're heavier than the average wild silverback gorilla. And four-fifths of you didn't exist last Christmas.
function gorilla(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#2b2a2e';
  ctx.beginPath(); ctx.ellipse(0, -40, 110, 90, 0, 0, TAU); ctx.fill();                 // body
  ctx.beginPath(); ctx.arc(10, -150, 50, 0, TAU); ctx.fill();                             // head
  ctx.fillStyle = '#9a9aa2'; ctx.beginPath(); ctx.ellipse(-20, -60, 70, 40, 0, 0, TAU); ctx.fill();   // silver back
  ctx.fillStyle = '#2b2a2e'; for (const sx of [-1, 1]) { rr(ctx, sx * 100 - 24, -60, 48, 150, 22); ctx.fill(); rr(ctx, sx * 46 - 22, 20, 44, 80, 18); ctx.fill(); }
  ctx.fillStyle = '#5a4a44'; ctx.beginPath(); ctx.ellipse(22, -140, 26, 20, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
shot('f_gorilla', LV, (S, t) => {
  eve(S, { face: 'surprised', pose: 'relax' });
  return C(S, { p: [1.8, 1.5, 3.0], l: [-0.5, 1.0, 0.2], f: 42, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const nw = S.c('new', 3.6);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  if (t < nw + 0.2) {
    if (board(ctx, 700, 600, 1040, 640, t / 0.45, { rot: -0.01 })) {   // left of the fact card (top right)
      const tilt = -0.1 * E.outBack(clamp((t - 0.9) / 0.8));
      ctx.save(); ctx.translate(0, 150); ctx.rotate(tilt); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-430, 0); ctx.lineTo(430, 0); ctx.stroke();
      gorilla(ctx, 270, -100, 0.85); bodyOutline(ctx, -280, -150, 0.36, 1, { fill: '#B8322A' }); ctx.restore();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-40, 260); ctx.lineTo(40, 260); ctx.lineTo(0, 160); ctx.closePath(); ctx.fill();
      label(ctx, -260, -250, 'you: 204 kg', 46, RED, 'center', 'Montserrat', 900); label(ctx, 260, -250, 'gorilla: 169 kg', 42, INK, 'center', 'Montserrat', 900);
      ctx.restore();
    }
  } else if (board(ctx, 760, 580, 820, 640, (t - nw - 0.2) / 0.4, { rot: 0.01 })) {
    pie(ctx, 0, -30, 220, 0.8, clamp((t - nw - 0.3) / 0.9), RED); label(ctx, 0, 270, '4/5 of you is new since last Christmas', 48, INK, 'center', 'Caveat', 700);
    ctx.restore();
  }
} });
sfx('whoosh', at('f_gorilla', null, 0.1), -26); sfx('thunk', at('f_gorilla', null, 1.0), -22); sfx('pop', at('f_gorilla', 'new', 0.3), -22);

// ======================================================================= f_food: Just keeping all that new muscle alive burns about two thousand calories a day... before you build a single new pound.
shot('f_food', KI, (S, t) => {
  KI.mood('day');
  D365.plates.forEach((p, i) => { p.visible = true; const a = (i / 10) * TAU; p.position.set(0.15 + Math.sin(a) * 0.36, 0.78 + (i > 6 ? 0.03 : 0), Math.cos(a) * 0.36); });
  dress(KI.you, TOPS.xmas);
  kid(KI.you, { pos: [0.15, 0.11, -0.78], ry: 0, T: S.T, seated: true, face: 'happy', pose: POSE.eat, armsAdd: { r: [0, Math.sin(S.T * 7) * 0.3, 0] } }, 1);
  return C(S, { p: [0.25, 1.8, 2.3], p2: [0.25, 1.7, 2.05], l: [0.15, 0.85, -0.3], f: 42, dof: [0.002, 0.005] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const bf = S.c('before', 4.4);
  flame(ctx, 1500, 860, lerp(1.0, 2.6, E.out3(clamp((t - 0.3) / 1.4))), S.T, clamp(t / 0.4));
  lbPop(ctx, 1500, 300, (t - 0.8) / 0.4, '≈ 2,000 kcal a day', { size: 56, bg: '#ff8a6a' });
  if (t > bf) tag(ctx, 120, 210, 'Before a single new pound', 'problem', tagIn(t, bf + 0.1), { rot: -0.03 });
} });
sfx('fire', at('f_food', null, 0.2), -26, { a: { d: 8 } }); sfx('chew', at('f_food', null, 0.4), -30, { a: { d: 7 } }); sfx('pop', at('f_food', null, 0.85), -22);

// ======================================================================= f_water: Because muscle is mostly water, there's more water in your new muscle than in a full bath.
shot('f_water', LV, (S, t) => {
  eve(S, { face: 'neutral', pose: 'relax' });
  return C(S, { p: [1.8, 1.5, 3.0], l: [-0.5, 1.0, 0.2], f: 42, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const bt = S.c('bath', 2.4);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  if (board(ctx, 960, 540, 1300, 640, t / 0.45, { rot: -0.01 })) {
    // a bath (80 litres) and your new muscle's water (about 124 litres), as two tanks
    const tank = (x, w, hMax, lv, col, nm, val) => { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(x - w / 2, 220 - hMax, w, hMax); const hh = hMax * lv; ctx.fillStyle = col; ctx.fillRect(x - w / 2 + 4, 220 - hh, w - 8, hh - 4); label(ctx, x, 280, nm, 44, INK); if (lv > 0.1) label(ctx, x, 220 - hh - 18, val, 52, '#2E6AA8', 'center', 'Montserrat', 900); };
    // the bath: a rounded tub shape
    const kb = E.out3(clamp((t - 0.4) / 0.9)), kw = E.out3(clamp((t - bt) / 1.0));
    ctx.save(); ctx.fillStyle = '#f4f2ee'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rr(ctx, -520, 60, 420, 160, 60); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(-510, 220 - 150 * kb, 400, 150 * kb); ctx.clip(); ctx.fillStyle = 'rgba(79,134,198,0.75)'; rr(ctx, -516, 64, 412, 152, 56); ctx.fill(); ctx.restore();
    label(ctx, -310, 280, 'a full bath', 44, INK); if (kb > 0.5) label(ctx, -310, 30, '≈ 80 litres', 52, '#2E6AA8', 'center', 'Montserrat', 900);
    if (t > bt - 0.2) tank(310, 220, 380, kw * 0.95, 'rgba(79,134,198,0.75)', 'water in your new muscle', '≈ 124 litres');
    ctx.restore();
  }
} });
sfx('water', at('f_water', null, 0.4), -28, { a: { d: 1.5 } }); sfx('water', at('f_water', 'bath', 0.0), -26, { a: { d: 1.6 } });

// ======================================================================= f_bed: Two mattresses on the floor. Your school uniform comes from a shop that makes clothes for rugby players. It's still tight.
shot('f_bed', BR, (S, t) => {
  const un = S.c('uniform', 3.6), sl = S.c('still', 8.6);
  if (t < un) {
    BR.mood('night'); BR.bed.visible = false;
    D365.mats.forEach((m, i) => { m.visible = true; m.position.set(-1.45 + i * 0.97, 0, -1.1); });
    dress(BR.you, TOPS.xmas);
    kid(BR.you, { pos: [-0.98, 0.26, -1.0], ry: Math.PI / 2, lean: -1.5, T: S.T, face: 'asleep', pose: 'down' }, 1, { height: true });
    return C(S, { p: [0.6, 1.9, 1.4], p2: [0.5, 1.8, 1.2], l: [-0.9, 0.2, -1.1], f: 44, t1: un, dof: [0.002, 0.004] });
  }
  BR.mood('day');
  dress(BR.you, TOPS.rugby);
  kid(BR.you, { pos: [0.3, 0, 0.3], ry: 0.2, T: S.T, face: t > sl ? 'sad' : 'neutral', pose: t > sl ? POSE.wide : 'relax' }, 1);
  return C(S, { p: [0.8, 1.45, 3.4], p2: [0.7, 1.4, 3.1], l: [0.2, 1.1, 0.2], f: 44, t0: un, dof: [0.002, 0.004] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const un = S.c('uniform', 3.6), sl = S.c('still', 8.6);
  if (t < un) tag(ctx, 120, 210, 'Two mattresses', 'fact', tagIn(t, 0.4), { rot: -0.03 });
  else { tag(ctx, 120, 210, 'From the rugby shop', 'fact', tagIn(t, un + 0.4), { rot: -0.03 }); if (t > sl) { const h = headAt(BR.you, [0, -0.5, 0]); for (const [dx, dy, i] of [[-220, 0, 0], [220, 0, 1], [-160, 220, 2], [160, 220, 3]]) strain(ctx, h.x + dx, h.y + dy, dx < 0 ? 1.4 : -1.4, (t - sl - 0.2 - i * 0.1) / 0.3, S.T); } }
} });
sfx('snore', at('f_bed', null, 0.5), -28, { a: { d: 2.6 } }); sfx('whoosh', at('f_bed', 'uniform', -0.1), -26); sfx('stretch', at('f_bed', 'still', 0.2), -20);

// ======================================================================= f_door: That evening, you go to step outside into the snow. A typical front door is about 84 cm wide. Your shoulders are not.
shot('f_door', HL, (S, t) => {
  const wd = S.c('wide', 3.0), sh = S.c('shoulders', 7.6);
  HL.mood('evening'); HL.setDoor(E.io2(clamp((t - 0.3) / 1.0)));
  dress(HL.you, TOPS.xmas);
  const w = walk(t, 0.6, wd, [-0.2, 0, 2.6], [0, 0, 0.75], 7);
  kid(HL.you, { ...w, ry: Math.PI, T: S.T, face: t > sh ? 'worried' : 'happy', pose: 'relax' }, 1);
  pose(HL.people.mum, { pos: [-1.1, 0, 3.2], ry: Math.PI - 0.3, T: S.T, face: 'neutral', pose: 'relax' });
  if (t < wd) return C(S, { p: [0.4, 1.6, 3.9], p2: [0.3, 1.55, 3.6], l: [0, 1.2, 0], f: 46, t1: wd, dof: [0.002, 0.004] });
  return C(S, { p: [0.15, 1.55, 2.9], p2: [0.1, 1.5, 2.7], l: [0, 1.25, 0.2], f: 44, t0: wd, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), over: (ctx, S, t) => {
  const wd = S.c('wide', 3.0), sh = S.c('shoulders', 7.6);
  if (t < wd) tag(ctx, 120, 210, 'That evening', 'time', tagIn(t, 0.4), { rot: -0.03 });
  // measuring lines: the door, then your shoulders
  const line = (a, b, p, col, txt) => { if (p <= 0) return; const k = E.out3(clamp(p)); const ex = lerp(a.x, b.x, k); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(ex, b.y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(a.x, a.y - 22); ctx.lineTo(a.x, a.y + 22); ctx.moveTo(ex, b.y - 22); ctx.lineTo(ex, b.y + 22); ctx.stroke(); if (k > 0.8) label(ctx, (a.x + ex) / 2, a.y - 30, txt, 52, col, 'center', 'Montserrat', 900); ctx.restore(); };
  if (t > wd + 0.3) { HL.scene.updateMatrixWorld(true); const a = toScreen([-0.42, 2.12, 0]), b = toScreen([0.42, 2.12, 0]); line(a, b, (t - wd - 0.3) / 0.6, '#FFD23F', '84 cm'); }
  if (t > sh) { const L = headAt(HL.you, [-0.75, -0.5, 0]), R = headAt(HL.you, [0.75, -0.5, 0]); line({ x: Math.min(L.x, R.x), y: L.y }, { x: Math.max(L.x, R.x), y: L.y }, (t - sh) / 0.6, '#ff6a4a', 'not 84 cm'); }
  snowFx(ctx, S.T, 0.3);
} });
sfx('door', at('f_door', null, 0.3), -22); sfx('wind', at('f_door', null, 0.8), -30, { a: { dur: 10 } }); for (let i = 0; i < 4; i++) sfx('thump', at('f_door', null, 0.7 + i * 0.6), -28, { a: { f0: 55, f1: 32, d: 0.25 } }); sfx('tape', at('f_door', 'wide', 0.3), -26); sfx('tape', at('f_door', 'shoulders', 0.0), -24);

// ======================================================================= f_stuck: You turn sideways. You're stuck.
shot('f_stuck', HL, (S, t) => {
  const st = S.c('stuck', 1.2);
  HL.mood('evening'); HL.setDoor(1);
  dress(HL.you, TOPS.xmas);
  const turn = E.io2(clamp(t / 0.6)), push = t > st ? Math.sin(S.T * 9) * 0.015 : 0;
  kid(HL.you, { pos: [push, 0, lerp(0.3, -0.04, E.io2(clamp(t / 1.0)))], ry: Math.PI - turn * Math.PI / 2, T: S.T, face: t > st ? 'shocked' : 'worried', pose: t > st ? POSE.wide : 'relax', headYaw: turn * 1.1 }, 1);
  return C(S, { p: [0.9, 1.3, -3.2], p2: [0.75, 1.32, -2.9], l: [0, 1.25, 0], f: 42, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const st = S.c('stuck', 1.2);
  if (t > st) stamp(ctx, 1400, 300, 'STUCK', (t - st) / 0.4, RED, -0.12, 1.3);
  snowFx(ctx, S.T, 0.8);
} });
sfx('thump', at('f_stuck', null, 0.6), -18, { a: { f0: 70, f1: 36, d: 0.4 } }); sfx('creak', at('f_stuck', 'stuck', 0.0), -18, { a: { f: 100 } }); sfx('stamp', at('f_stuck', 'stuck', 0.2), -18);
