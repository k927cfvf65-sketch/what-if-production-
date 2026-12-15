// THE MACHINES: looking it up, the 2023 brain-scan decoder, the 2025 inner-speech implant and its password.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { BR, LB } from './world.js';
import { chair } from '../sets.js';
import { headTop, headAt, think } from './s1_open.js';
import * as F from './fx2d.js';
const { mat, box, cyl, sph } = W3;

// ---------------------------------------------------------------- YOU on the bed with the laptop
const SEAT = [-0.55, 0.18, -0.55], SEAT_RY = 0.5;
function youLaptop(S, o = {}) {
  BR.you.root.visible = true; BR.clock.visible = false; BR.clocks['5:30'].visible = true;
  BR.you.set({ pos: SEAT, ry: SEAT_RY, seated: true, T: S.T, pose: 'type', face: 'neutral', headPitch: 0.3, look: { x: 0, y: 0.5 }, ...o });
  BR.you.root.updateMatrixWorld(true);
  const p = worldOf(BR.you.hips, [0, 0.08, 0.3]); place(BR.scene, BR.laptop, [p.x, p.y, p.z], [0, SEAT_RY + Math.PI, 0]); BR.laptop.lid.rotation.x = 0.35;
}
const searchScreen = (q, n) => BR.laptop.screen('q|' + n, (x, w, h) => {
  x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#dfe5ee'; x.fillRect(0, 0, w, 36);
  x.fillStyle = '#fff'; x.strokeStyle = '#9aa8bc'; x.lineWidth = 3; rr(x, 40, 110, w - 80, 56, 28); x.fill(); x.stroke();
  x.fillStyle = '#26324f'; x.font = '600 26px Inter'; x.fillText(q.slice(0, n) + (n < q.length ? '|' : ''), 70, 147);
  if (n >= q.length) { x.fillStyle = '#4F7FC9'; for (let i = 0; i < 4; i++) { x.fillRect(60, 200 + i * 28, 260 + (i % 2) * 90, 10); } }
});
const Q1 = 'can anyone really read minds?';

shot('m_strange', BR, (S, t) => {
  const cn = S.c('can', 1.97), st = S.c('strange', 4.86), tr = S.c('trying', 5.89);
  youLaptop(S, { face: t < st ? 'neutral' : 'surprised', armsAdd: t < cn + 1.6 ? { r: [Math.sin(S.T * 22) * 0.05, 0, 0], l: [Math.sin(S.T * 19) * 0.05, 0, 0] } : undefined, headPitch: t < st ? 0.3 : 0.15 });
  searchScreen(Q1, Math.floor(clamp((t - cn + 0.4) / 1.6) * Q1.length));
  return CK(S, [[0, { p: [1.45, 1.45, 1.35], l: [-0.45, 0.95, -0.55], f: 38 }], [st - 0.05, { p: [1.25, 1.4, 1.15], l: [-0.45, 1.0, -0.55], f: 36 }]], { dof: [0.006, 0.008] });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  const cn = S.c('can', 1.97), st = S.c('strange', 4.86), tr = S.c('trying', 5.89);
  tag(ctx, 380, 260, 'Looking it up', 'time', tagIn(t, 0.5), { rot: -0.05 });
  // the search, big, as a paper card
  const n = Math.floor(clamp((t - cn + 0.4) / 1.6) * Q1.length);
  if (t > cn - 0.4) F.sketch(ctx, 1400, 250, 640, 150, 0.03, clamp((t - cn + 0.4) / 0.4), (c, w, h) => { c.fillStyle = '#26324f'; c.font = '700 40px Inter'; c.textAlign = 'left'; c.fillText(Q1.slice(0, n) + (n < Q1.length && Math.floor(t * 3) % 2 ? '|' : ''), -w / 2 + 30, 14); }, '');
  if (t > tr) stamp(ctx, 1420, 450, 'SCIENTISTS ARE TRYING', (t - tr - 0.1) / 0.45, PAL.red, -0.08, 1.0);
} });
for (let i = 0; i < 9; i++) sfx('click', at('m_strange', 'can', -0.3 + i * 0.17), -34, { a: { f: 2400 + (i % 3) * 300, d: 0.012 } });
sfx('thump', at('m_strange', 'trying', 0.2), -24, { a: { f0: 150, f1: 70, d: 0.12 } });

// ---------------------------------------------------------------- the scanner (2023)
const PAT = LB.patient, SCI = LB.scientist, SCI_AT = [2.45, 0, 0.5];
const MON = [1.95, 1.2, -0.28], MONCAM = [1.3, 1.22, 0.7];
function scanner(S, slide, o = {}) {
  LB.bed.position.z = 0.2 - slide * 1.0;
  PAT.root.visible = true;
  PAT.set({ pos: [-0.3, 0.49, LB.bed.position.z - 0.05], inBed: true, recline: 1.45, T: S.T, face: o.pface || 'neutral', look: { x: 0, y: -0.4 }, pose: 'down', lids: o.lids });
  SCI.root.visible = true;
  SCI.set({ pos: SCI_AT, ry: angTo(SCI_AT, [1.95, 0, -0.28]) + 0.35, T: S.T, pose: o.spose || 'type', face: o.sface || 'neutral', headYaw: o.syaw || 0, look: { x: 0.2, y: 0.2 } });
}
// monitor: a brain scan on the left, decoded words on the right
const brain = (x, cx, cy, r, T) => {
  x.save(); x.translate(cx, cy);
  x.fillStyle = '#26324f'; x.beginPath(); x.ellipse(0, 0, r, r * 0.8, 0, 0, TAU); x.fill();
  const rr2 = mulberry(4); for (let i = 0; i < 26; i++) { const a = rr2() * TAU, d = rr2() * r * 0.7; x.fillStyle = ['#f2c14e', '#e0613a', '#7fc4ff'][i % 3]; x.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(T * 2 + i)); x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, r * (0.08 + rr2() * 0.1), 0, TAU); x.fill(); }
  x.globalAlpha = 1; x.strokeStyle = '#9fb8e8'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -r * 0.8); x.bezierCurveTo(r * 0.1, -r * 0.3, -r * 0.1, r * 0.3, 0, r * 0.8); x.stroke();
  x.restore();
};
function screen(key, lines, T, film) {
  LB.screen.draw(key + '|' + Math.floor(T * 6), (x, w, h) => {
    x.fillStyle = '#0f1a2a'; x.fillRect(0, 0, w, h);
    if (film) { x.fillStyle = '#e9e2cf'; x.fillRect(40, 120, 420, 300); film(x, 40, 120, 420, 300, T); } else brain(x, 250, 270, 190, T);
    x.fillStyle = '#9fb8e8'; x.font = '700 30px Montserrat'; x.fillText('DECODER', 520, 110);
    x.fillStyle = '#f4f6fa'; x.font = '600 34px Inter'; lines.forEach((l, i) => x.fillText(l, 520, 190 + i * 56));
  });
}
const filmDog = (x, ox, oy, w, h, T) => {
  const p = (T * 0.35) % 1;
  x.fillStyle = '#5a4a3a'; x.fillRect(ox, oy + h * 0.8, w, h * 0.2);
  x.fillStyle = '#2a1d14'; const dx = ox + p * w * 0.8; x.beginPath(); x.ellipse(dx + 40, oy + h * 0.68, 40, 22, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(dx + 82, oy + h * 0.6, 18, 0, TAU); x.fill();
  x.fillStyle = '#C9473A'; x.beginPath(); x.arc(dx + 150 + Math.sin(T * 9) * 6, oy + h * 0.72 - Math.abs(Math.sin(T * 6)) * 40, 14, 0, TAU); x.fill();
};

shot('m_texas', LB, (S, t) => {
  const sc = S.c('scans', 2.18);
  scanner(S, E.io2(clamp((t - 0.2) / 2.0)), { pface: 'neutral' });
  screen('tx', t > sc ? ['brain scan', '  -> sentences'] : ['reading...'], S.T);
  return C(S, { p: [-0.9, 1.7, 2.9], p2: [-0.6, 1.62, 2.55], l: [0.7, 0.95, -0.8], f: 34 });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 380, 260, 'Texas, 2023', 'time', tagIn(t, 0.3), { rot: -0.05 });
} });
window.FACTS.push({ s: at('m_texas', 'scans', 0.2), e: START('m_films') + 3.4, big: 'BRAIN SCANS TO WORDS', bigSize: 62, line: 'A decoder got the gist of what people heard, after about 16 hours of scans each.', src: 'Tang, LeBel, Jain and Huth, Nature Neuroscience, May 2023', x: 1400, y: 770, w: 640, h: 320 });
sfx('whoosh', at('m_texas', null, 0.3), -30, { a: { d: 1.6, lo: 100, hi: 900 } }); sfx('thump', at('m_texas', 'scans', 0.62), -24, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('m_gist', LB, (S, t) => {
  const gi = S.c('giant', 1.23), sx = S.c('sixteen', 3.26);
  scanner(S, 1, { pface: t < sx ? 'neutral' : 'sleepy', lids: t > sx ? 0.5 : undefined, sface: 'happy' });
  screen('gist', ['HEARD:', '"I left my keys at home"', 'GIST:', '"forgot something"'], S.T);
  return gi > t + 0.0 ? C(S, { p: MONCAM, p2: [1.34, 1.22, 0.6], l: MON, f: 30 }) : C(S, { p: [-2.3, 1.55, 1.5], p2: [-2.1, 1.5, 1.2], l: [-0.3, 0.95, -0.9], f: 34 });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const sx = S.c('sixteen', 3.26);
  if (t > sx) F.bigNum(ctx, 1460, 280, '16 HOURS', (t - sx) / 0.4, '#C9473A', 70, 0.04);
  tag(ctx, 1460, 420, 'Just the gist', 'problem', tagIn(t, 0.5), { rot: -0.04 });
} });
sfx('beep', at('m_gist', 'sixteen', 0.05), -32, { a: { f: 990, d: 0.08 } });

shot('m_films', LB, (S, t) => {
  const ds = S.c('describe', 2.08);
  scanner(S, 1, { pface: 'happy', sface: t > ds ? 'surprised' : 'neutral' });
  screen('film', t > ds ? ['"a dog runs after', '  something"'] : ['watching...'], S.T, filmDog);
  return C(S, { p: MONCAM, p2: [1.36, 1.22, 0.58], l: MON, f: 30 });
}, { trans: WHIP(-1), over: (ctx, S, t) => tag(ctx, 380, 260, 'Silent films', 'fact', tagIn(t, 0.3), { rot: -0.05 }) });

// ---------------------------------------------------------------- the implant (2025): a small device on the head, a password
const implant = new THREE.Group(); { implant.add(W3.at(cyl(0.05, 0.05, 0.018, mat('#c9ccd1', 0.25, { metalness: 0.7 }), 20), 0, 0, 0)); implant.add(W3.at(cyl(0.02, 0.02, 0.02, mat('#4F7FC9', 0.4), 12), 0, 0.016, 0)); }
implant.position.set(0.12, 0.25, -0.05); implant.rotation.z = -0.5; implant.scale.setScalar(1 / 1.15); PAT.headG.add(implant);
const labReset = LB.reset; LB.reset = () => { labReset(); implant.visible = false; pch.visible = false; };
const PCHAIR = [0.1, 0, 0.6], PRY = 0.45;
const pch = chair('#4F7FC9', '#6d7480'); pch.position.set(PCHAIR[0], 0, PCHAIR[2]); pch.rotation.y = PRY; LB.scene.add(pch);
function implantScene(S, o = {}) {
  LB.bed.position.z = 0.2;
  PAT.root.visible = true; implant.visible = true; pch.visible = true;
  PAT.set({ pos: [PCHAIR[0], 0.11, PCHAIR[2]], ry: PRY, seated: true, T: S.T, pose: 'down', face: o.pface || 'neutral', look: o.plook || { x: 0, y: 0 }, headYaw: o.pyaw ?? -0.15, lids: o.lids });
  SCI.root.visible = true; SCI.set({ pos: [1.05, 0, 0.3], ry: -1.15, T: S.T, pose: o.spose || 'hold', face: o.sface || 'happy', look: { x: -0.2, y: 0 } });
}
const pwScreen = (key, lines, T, open = 0) => LB.screen.draw(key + '|' + open.toFixed(1), (x, w, h) => {
  x.fillStyle = '#0f1a2a'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#9fb8e8'; x.font = '700 30px Montserrat'; x.fillText('INNER SPEECH', 60, 90);
  x.fillStyle = '#f4f6fa'; x.font = '600 40px Inter'; lines.forEach((l, i) => x.fillText(l, 60, 190 + i * 64));
  x.fillStyle = open > 0.5 ? '#4E9A62' : '#C9473A'; rr(x, w - 260, 40, 200, 70, 16); x.fill(); x.fillStyle = '#fff'; x.font = '800 30px Montserrat'; x.fillText(open > 0.5 ? 'ON' : 'LOCKED', w - 230, 87);
});

shot('m_2025', LB, (S, t) => {
  const im = S.c('imagined', 3.74);
  implantScene(S, { pface: t < im ? 'neutral' : 'happy' });
  const word = 'hello'.slice(0, Math.floor(clamp((t - im) / 0.8) * 5));
  pwScreen('m25|' + word, [word ? '"' + word + '"' : '...'], S.T, 1);
  return C(S, { p: [-0.7, 1.5, 3.0], p2: [-0.5, 1.45, 2.7], l: [0.55, 1.0, 0.35], f: 36, dof: [0.005, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const im = S.c('imagined', 3.74);
  tag(ctx, 380, 260, 'Stanford, 2025', 'time', tagIn(t, 0.3), { rot: -0.05 });
  const c = toScreen(worldOf(PAT.headG, [0.12, 0.25, -0.05])); ring(ctx, c.x, c.y, 60, 50, (t - 1.2) / 0.5);
  tag(ctx, c.x + 90, c.y - 10, 'Implant', 'fact', tagIn(t, 1.4), { rot: 0.04 });
  think(ctx, PAT, 'HELLO', (t - im + 0.2) / 0.4, { dx: -300, dy: 60, r: 105, size: 40 });
} });
window.FACTS.push({ s: at('m_2025', 'imagined', 0.9), e: START('m_pass') + 2.0, big: 'INNER SPEECH', bigSize: 70, line: 'An implant picked up words people only imagined saying, for people who cannot speak.', src: 'Kunz, Willett and others, Stanford, Cell, August 2025', x: 1490, y: 790, w: 620, h: 320 });

shot('m_speak', LB, (S, t) => {
  implantScene(S, { pface: 'tender', sface: 'tender' });
  pwScreen('spk', ['"hello"'], S.T, 1);
  return C(S, { p: [0.55, 1.35, 2.35], p2: [0.5, 1.33, 2.2], l: [0.25, 1.15, 0.6], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.3), over: (ctx, S, t) => tag(ctx, 1460, 280, 'To help people talk', 'fact', tagIn(t, 0.2), { rot: 0.05 }) });

shot('m_pass', LB, (S, t) => {
  const on = S.c('only', 2.06), wn = S.c('when', 2.94);
  implantScene(S, { pface: t < wn ? 'neutral' : 'determined', lids: t > wn ? 0.3 : undefined });
  pwScreen('pass', ['private thoughts:', '  not recorded'], S.T, 0);
  return C(S, { p: [-0.4, 1.4, 2.75], p2: [-0.32, 1.38, 2.6], l: [0.25, 1.12, 0.6], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const wn = S.c('when', 2.94), h = headTop(PAT);
  F.padlock(ctx, Math.min(W - 160, h.x + 380), Math.max(160, h.y + 40), 0, (t - 0.4) / 0.45, 0.8);
  if (t > wn) think(ctx, PAT, (c, R) => { c.fillStyle = PAL.ink; c.font = `900 ${R * 0.4}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('* * * *', 0, R * 0.08); }, (t - wn) / 0.4, { dx: -280, dy: -40, r: 105 });
  tag(ctx, 380, 280, 'Private stays private', 'fact', tagIn(t, 0.6), { rot: -0.05 });
} });
sfx('click', at('m_pass', null, 0.5), -24, { a: { f: 1200, d: 0.03 } });

shot('m_chitty', LB, (S, t) => {
  implantScene(S, { pface: 'happy', sface: 'surprised' });
  pwScreen('ch', ['"chitty chitty', '  bang bang"'], S.T, t > 0.85 ? 1 : 0);
  return C(S, { p: [0.5, 1.35, 2.6], p2: [0.48, 1.35, 2.5], l: [0.2, 1.15, 0.6], f: 32, dof: [0.008, 0.01] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const h = headTop(PAT);
  F.padlock(ctx, Math.min(W - 160, h.x + 380), Math.max(160, h.y + 40), clamp((t - 0.85) / 0.25), 1, 0.8);
  think(ctx, PAT, (c, R) => { c.fillStyle = '#C9473A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${R * 0.19}px Nunito`; c.fillText('CHITTY CHITTY', 0, -R * 0.12); c.fillText('BANG BANG', 0, R * 0.16); }, 1, { dx: -290, dy: -40, r: 125 });
} });
sfx('click', at('m_chitty', null, 0.88), -20, { a: { f: 900, d: 0.05 } }); sfx('beep', at('m_chitty', null, 0.95), -30, { a: { f: 1320, d: 0.1 } });

shot('m_machine', BR, (S, t) => {
  const yu = S.c('you', 3.07);
  youLaptop(S, { pose: 'table', face: t < yu ? 'neutral' : 'worried', headPitch: t < yu ? 0.25 : 0.05, look: t < yu ? { x: 0, y: 0.5 } : { x: 0, y: 0 } });
  searchScreen(Q1, Q1.length);
  return C(S, { p: [1.15, 1.35, 1.1], p2: [0.95, 1.3, 0.9], l: [-0.5, 1.0, -0.55], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const yu = S.c('you', 3.07);
  F.padlock(ctx, 400, 330, 0, (t - 0.3) / 0.45, 0.7);
  tag(ctx, 420, 500, 'Machine: password', 'fact', tagIn(t, 0.6), { rot: 0.04 });
  if (t > yu) { const h = headTop(BR.you); F.cross(ctx, h.x + 260, Math.max(150, h.y - 40), 110, (t - yu - 0.05) / 0.35); tag(ctx, 1460, 640, 'You: no password', 'problem', tagIn(t, yu + 0.2), { rot: -0.04 }); }
} });

const DAY = ['@bread', '@card', '@q4', '@sandwich', '@beach', '@leaving', '@chips', '@nuggets'];
shot('m_heads', BR, (S, t) => {
  const iv = S.c('invited', 3.22);
  youLaptop(S, { pose: 'down', face: t < iv ? 'tender' : 'sad', headPitch: t < iv ? 0.05 : 0.25, look: { x: 0, y: t < iv ? 0 : 0.5 } });
  BR.laptop.lid.rotation.x = 1.2;
  return C(S, { p: [1.6, 1.45, 1.6], p2: [1.25, 1.4, 1.25], l: [-0.5, 1.15, -0.55], f: 38, dof: [0.006, 0.008] });
}, { trans: DISS(0.4), vig: 0.55, over: (ctx, S, t) => {
  const iv = S.c('invited', 3.22), h = headAt(BR.you);
  DAY.forEach((ic, i) => { const a = i / DAY.length * TAU + t * 0.25, rx = 470, ry = 270; const x = h.x + Math.cos(a) * rx, y = h.y - 60 + Math.sin(a) * ry * 0.8;
    F.bubbleAt(ctx, { x, y: y + 40 }, ic, 1, { dx: 0, dy: -40, r: 64, iconK: 1.2, a: clamp((t - 0.2 - i * 0.12) / 0.3) * (1 - clamp((t - iv - 0.4) / 0.6) * 0.8) }); });
  if (t > iv) stamp(ctx, 1420, 820, 'NOBODY INVITED YOU', (t - iv - 0.1) / 0.45, PAL.red, -0.08, 1.0);
} });
sfx('thump', at('m_heads', 'invited', 0.2), -24, { a: { f0: 120, f1: 60, d: 0.16 } });
