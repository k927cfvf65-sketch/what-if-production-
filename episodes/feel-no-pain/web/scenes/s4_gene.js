// AGE 3: the diagnosis (one gene, the Nav1.7 gate, the doorbell with the wires cut, one in a million, 2006, the boy),
// then the smell test (2011), flavour, two alarms missing, and Dad's smoke alarms.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, walk, angTo } from '../common.js';
import { DR, LB, LV, KI } from './world.js';
import { AGE, pose, lapBaby, faceCam, DRX, LBX, LVX } from './pset.js';
import * as F from './fx2d.js';
import { stageCard, alarmLamp, board, label, nerve, INK, RED, BLUE, GREEN, AMBER, CREAM } from './pfx.js';
import { headTop, headAt, sparkles } from './zfx.js';
import { burstText } from './s2_baby.js';

const tw = (id, w, n = 0) => atW(id, w, n) - START(id);
const scr = (v) => toScreen(v);
const darkBg = (ctx, a = 0.5) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const KID = DRX.kid, MUM_SEAT = [-0.45, 0, -1.0], DOC_SEAT = [1.5, 0, -1.15];
// the surgery at age three: Mum with you on her lap, the consultant across the desk
function surgery(S, o = {}) {
  lapBaby(DRX.mum, KID, MUM_SEAT, Math.PI / 2, S, { s: AGE.three, recline: 0.12, babyFace: o.kidFace || 'happy', mumFace: o.mumFace || 'worried', mumPose: o.mumPose, babyLook: o.kidLook, babyPose: o.kidPose || 'relax', babyYaw: o.kidYaw ?? 0, babyPitch: o.kidPitch ?? 0.1 });
  if (o.doc !== false) pose(DR.doctor, DR.doctor.baseScale, { pos: o.docPos || DOC_SEAT, ry: o.docRy ?? -Math.PI / 2, seated: !o.docPos, T: S.T, pose: o.docPose || 'table', face: o.docFace || 'neutral', headPitch: 0.15, look: { x: 0, y: 0.1 }, ...(o.doc || {}) });
}
const surgCam = (S, o = {}) => C(S, { p: [0.5, 1.3, 1.5], p2: [0.5, 1.26, 1.3], l: [0.5, 0.88, -1.1], f: 38, dof: [0.004, 0.008], ...o });

// ======================================================================= AGE 3: the diagnosis
shot('g_label', DR, (S, t) => { surgery(S, { kidFace: 'happy' }); return surgCam(S, { dof: [0.02, 0.02] }); }, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.15) / 0.6, 'AGE 3', 'the diagnosis', { out: (t - S.dur + 0.35) / 0.35 });
} });
sfx('paper', at('g_label', null, 0.15), -24, { seed: 91 }); sfx('thump', at('g_label', null, 0.25), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

// one gene out of about twenty thousand, on the lab screen
function geneScreen(k, hit) {
  LB.screen.draw('gene' + Math.round(k * 50) + (hit ? 'h' : ''), (x, w, h) => {
    x.fillStyle = '#0f1a24'; x.fillRect(0, 0, w, h); x.fillStyle = '#2E4A7A'; x.fillRect(0, 0, w, 70);
    x.fillStyle = '#fff'; x.font = '800 38px Montserrat'; x.fillText('GENETIC TEST', 26, 48);
    const cols = 80, rows = 22, n = Math.floor(cols * rows * k);
    for (let i = 0; i < n; i++) { const cx = 40 + (i % cols) * 12, cy = 100 + Math.floor(i / cols) * 23; x.fillStyle = '#4f7f9a'; x.fillRect(cx, cy, 8, 16); }
    if (hit) { const cx = 40 + 37 * 12, cy = 100 + 11 * 23; x.strokeStyle = '#ff5a4a'; x.lineWidth = 5; x.strokeRect(cx - 10, cy - 10, 28, 36); x.fillStyle = '#ff5a4a'; x.fillRect(cx, cy, 8, 16); }
  });
}
shot('g_test', LB, (S, t) => {
  const gn = S.c('gene', 1.9);
  geneScreen(clamp((t - 0.2) / 1.5), t > gn);
  pose(LB.scientist, LB.scientist.baseScale, { pos: [1.45, 0, 0.42], ry: 2.54, T: S.T, pose: t > gn ? 'point' : 'type', face: t > gn ? 'surprised' : 'neutral', headPitch: 0.15 });
  return C(S, { p: [2.75, 1.55, 1.25], p2: [2.7, 1.5, 1.1], l: [1.95, 1.15, -0.3], l2: [1.9, 1.15, -0.45], f: 34, f2: 44, dof: [0.004, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 330, 860, 'A genetic test', 'fact', tagIn(t, 0.3), { rot: -0.04 });
} });
sfx('beep', at('g_test', 'gene', 0.05), -28, { a: { f: 1300, d: 0.1 } }); sfx('beep', at('g_test', 'gene', 0.22), -29, { a: { f: 1300, d: 0.1 } });

// ======================================================================= the gate: Nav1.7 lets a pain signal start
// a stretch of nerve membrane with one gate in it; open 0..1; ions (dots) pass when open; a pulse heads off along the nerve
export function gateBoard(ctx, S, t, o = {}) {
  if (!board(ctx, 960, 540, 1500, 800, o.p ?? 1, { title: o.title ?? 'inside a nerve cell' })) return;
  const open = clamp(o.open ?? 0);
  // the membrane: two wavy bands
  ctx.fillStyle = '#f2d9a8'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (const y of [-40, 40]) { ctx.beginPath(); ctx.moveTo(-660, y - 22); for (let x = -660; x <= 660; x += 20) ctx.lineTo(x, y - 22 + Math.sin(x * 0.02) * 4); ctx.lineTo(660, y + 22); for (let x = 660; x >= -660; x -= 20) ctx.lineTo(x, y + 22 + Math.sin(x * 0.02) * 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // the gate: two pillars and a door that swings up
  ctx.fillStyle = '#f2f2f2'; ctx.clearRect(-70, -70, 140, 140); ctx.fillStyle = CREAM; ctx.fillRect(-70, -70, 140, 140);
  ctx.fillStyle = '#7a5aa8'; for (const x of [-70, 40]) { rr(ctx, x, -80, 30, 160, 10); ctx.fill(); ctx.stroke(); }
  ctx.save(); ctx.translate(-40, 0); ctx.rotate(-open * 1.3); ctx.fillStyle = o.broken ? '#9a9a9a' : RED; rr(ctx, 0, -10, 80, 20, 6); ctx.fill(); ctx.stroke(); ctx.restore();
  if (o.lock > 0) { ctx.save(); ctx.translate(0, -150); F.padlock(ctx, 0, 0, false, o.lock, 1.1); ctx.restore(); }
  if (o.name > 0) { ctx.save(); ctx.globalAlpha = clamp(o.name); ctx.fillStyle = '#7a5aa8'; ctx.font = '900 70px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('Nav1.7', 0, -200); ctx.restore(); }
  // ions outside (top) waiting; when open they stream through
  const r = mulberry(5);
  for (let i = 0; i < 26; i++) { const bx = -600 + r() * 1200, by = -150 - r() * 160; let x = bx, y = by;
    if (open > 0.4) { const u = ((S.T * 0.8 + r()) % 1); x = lerp(bx, 0, clamp(u * 2)) ; y = u < 0.5 ? lerp(by, -60, u * 2) : lerp(-60, 260, (u - 0.5) * 2); }
    ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  label(ctx, -560, -250, 'outside', 44, '#8a7a6a', 'left'); label(ctx, -560, 300, 'inside', 44, '#8a7a6a', 'left');
  if (o.pulse > 0) { nerve(ctx, [[0, 120], [200, 200], [640, 200]], 1, clamp(o.pulse), RED, 6); if (o.pulse > 0.3) label(ctx, 420, 290, 'pain signal starts', 54, RED); }
  ctx.restore();
}
shot('g_gate', LB, (S, t) => { geneScreen(1, true); return C(S, { p: [2.75, 1.55, 1.25], l: [1.95, 1.15, -0.3], f: 34, dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const nv = S.c('nav', 2.8), st = S.c('start', 4.8);
  darkBg(ctx);
  gateBoard(ctx, S, t, { p: (t - 0.1) / 0.5, name: (t - nv + 0.1) / 0.4, open: clamp((t - st + 0.4) / 0.5), pulse: (t - st) / 1.6 });
} });
sfx('click', at('g_gate', 'start', -0.3), -27, { a: { f: 1200, d: 0.03 } }); sfx('whoosh', at('g_gate', 'start', 0.1), -27, { a: { d: 0.6, lo: 500, hi: 4000 } });

// a broken copy from each parent: two little DNA bars with a crack, passed down to you
function dna(ctx, x, y, s, broken, p) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * E.outBack(clamp(p / 0.4)), s); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  for (let i = 0; i < 9; i++) { const yy = -120 + i * 30, a = Math.sin(i * 0.7) * 40; ctx.strokeStyle = i === 4 && broken ? RED : ['#4F86C6', '#E0A93A', '#4E9A62', '#C9473A'][i % 4]; ctx.beginPath(); ctx.moveTo(-a, yy); ctx.lineTo(a, yy); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const yy = -120 + i * 10, a = Math.sin(i * 0.7 / 3) * 40; i ? ctx.lineTo(a, yy) : ctx.moveTo(a, yy); } ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const yy = -120 + i * 10, a = -Math.sin(i * 0.7 / 3) * 40; i ? ctx.lineTo(a, yy) : ctx.moveTo(a, yy); } ctx.stroke();
  if (broken) { ctx.strokeStyle = RED; ctx.lineWidth = 8; F.pathK(ctx, [[-60, 10], [-20, -6], [10, 14], [60, -4]], 1); }
  ctx.restore(); }
shot('g_parents', DR, (S, t) => { surgery(S, { kidFace: 'happy' }); return surgCam(S, { dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const nv = S.c('never', 3.5);
  darkBg(ctx);
  if (board(ctx, 960, 540, 1400, 820, (t - 0.1) / 0.5, { title: 'one broken copy from each parent' })) {
    head(ctx, -420, -170, 90, { face: 'tender', T: S.T, seed: 11, acc: ['ponytail'] }); label(ctx, -420, -40, 'Mum', 50);
    head(ctx, 420, -170, 90, { face: 'tender', T: S.T, seed: 13, acc: ['beard', 'glasses'] }); label(ctx, 420, -40, 'Dad', 50);
    const k = clamp((t - 0.7) / 1.2);
    dna(ctx, lerp(-420, -90, E.io2(k)), lerp(80, 150, k), 0.8, true, (t - 0.5) / 0.4); dna(ctx, lerp(420, 90, E.io2(k)), lerp(80, 150, k), 0.8, true, (t - 0.5) / 0.4);
    head(ctx, 0, -120, 70, { face: 'happy', T: S.T, seed: 3 }); label(ctx, 0, -20, 'you', 50, RED);
    ctx.restore();
  }
  if (t > nv - 0.3) { ctx.save(); ctx.translate(1250, 690); F.padlock(ctx, 0, 0, false, (t - nv + 0.3) / 0.4, 0.9); ctx.restore(); ctx.save(); ctx.globalAlpha = clamp((t - nv) / 0.3); label(ctx, 1250, 830, 'gate stays shut', 48, RED); ctx.restore(); }
} });
sfx('paper', at('g_parents', null, 0.2), -27, { seed: 93 }); sfx('click', at('g_parents', 'never', -0.1), -26, { a: { f: 700, d: 0.04 } });

// ======================================================================= the doorbell with the wires cut
function doorbell(ctx, S, t, o = {}) {
  if (!board(ctx, 960, 540, 1400, 800, o.p ?? 1, { title: 'like a doorbell...' })) return;
  // the button on a door frame, left; the bell in the hall, right; the wire between them, cut in the middle
  ctx.fillStyle = '#8A5A3A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -560, -260, 240, 520, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efe6d6'; rr(ctx, -470, -70, 60, 100, 10); ctx.fill(); ctx.stroke();
  const press = o.press ? Math.max(0, Math.sin(S.T * 7)) : 0;
  ctx.fillStyle = '#E0A93A'; ctx.beginPath(); ctx.arc(-440, -20, 18 - press * 4, 0, TAU); ctx.fill(); ctx.stroke();
  if (o.press) { ctx.save(); ctx.translate(-440 + 70 - press * 26, -20); ctx.fillStyle = '#0c0b0d'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill(); ctx.fillStyle = '#C8643C'; rr(ctx, 30, -26, 120, 52, 20); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-410, 40); ctx.bezierCurveTo(-250, 140, -120, 120, -40, 110); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, 90); ctx.bezierCurveTo(140, 60, 260, -40, 380, -90); ctx.stroke();
  ctx.fillStyle = AMBER; for (const [x, y] of [[-40, 110], [40, 90]]) { ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(0, 100); ctx.rotate(0.3); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-20, -40); ctx.lineTo(20, 40); ctx.stroke(); ctx.restore(); label(ctx, 0, 190, 'wires cut', 48, RED);
  // the bell (dome) on the wall
  ctx.fillStyle = '#c9ccd1'; ctx.beginPath(); ctx.arc(460, -110, 90, Math.PI, TAU); ctx.lineTo(550, -100); ctx.lineTo(370, -100); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(460, -90, 14, 0, TAU); ctx.fill();
  if (o.silent > 0) { ctx.save(); ctx.globalAlpha = clamp(o.silent); ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(460, -120, 120 + i * 40, -0.9, -0.1); ctx.stroke(); } F.cross(ctx, 640, -220, 90, o.silent); label(ctx, 460, 80, 'nothing rings', 58, RED); ctx.restore(); }
  ctx.restore();
}
shot('g_bell', DR, (S, t) => { surgery(S, { kidFace: 'happy' }); return surgCam(S, { dof: [0.03, 0.03] }); }, { trans: WHIP(-1), over: (ctx, S, t) => {
  const pr = S.c('press', 2.6), rg2 = S.c('ring', 5.3);
  darkBg(ctx);
  doorbell(ctx, S, t, { p: (t - 0.1) / 0.5, press: t > pr - 0.3, silent: (t - rg2 + 0.1) / 0.4 });
} });
for (let i = 0; i < 4; i++) sfx('click', at('g_bell', 'press', -0.2 + i * 0.9), -30, { a: { f: 1500, d: 0.02 } });

// ======================================================================= one in a million
let _crowd = null;
function crowdPattern(ctx) {
  if (_crowd) return _crowd;
  const c = document.createElement('canvas'); c.width = 34 * 6; c.height = 40 * 6; const x = c.getContext('2d');
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { x.fillStyle = ['#8a8e96', '#9aa3ad', '#7a7e86'][(i * 7 + j * 3) % 3]; x.beginPath(); x.arc(17 + i * 34, 12 + j * 40, 9, 0, TAU); x.fill(); x.fillRect(8 + i * 34, 22 + j * 40, 18, 16); }
  return (_crowd = ctx.createPattern(c, 'repeat'));
}
shot('g_rare', DR, (S, t) => { surgery(S, { kidFace: 'happy' }); return surgCam(S, { dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  darkBg(ctx, 0.94);
  const z = lerp(1, 0.22, E.io3(clamp((t - 0.2) / 2.4)));
  ctx.save(); ctx.translate(800, 540); ctx.scale(z, z); ctx.fillStyle = crowdPattern(ctx);
  ctx.fillRect(-17 - 34 * Math.ceil(800 / z / 34), -20 - 40 * Math.ceil(540 / z / 40), 34 * (2 * Math.ceil(1120 / z / 34) + 1), 40 * (2 * Math.ceil(540 / z / 40) + 1));
  ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(17, 12, 10.5, 0, TAU); ctx.fill(); ctx.fillRect(7.5, 21.5, 19, 17);
  ctx.restore();
  { const rx = 800 + 17 * z, ry2 = 540 + 20 * z, k = Math.max(z, 0.7); ctx.save(); ctx.translate(rx, ry2); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(255,90,74,0.25)'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(0, -8, 10.5, 0, TAU); ctx.fill(); ctx.fillRect(-9.5, 1.5, 19, 17); ctx.restore(); }
  ring(ctx, 800 + 17 * z, 540 + 20 * z, 50, 50, (t - 1.0) / 0.4);
} });

// ======================================================================= 2006: families in northern Pakistan who had never felt pain
shot('g_2006', DR, (S, t) => { surgery(S, { kidFace: 'happy' }); return surgCam(S, { dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pk = S.c('pak', 3.6), nv = S.c('never', 6.3);
  darkBg(ctx);
  F.calendar(ctx, 420, 470, (t - 0.1) / 0.5, 'DEC', 2006, 14, 0, { first: 4 });
  if (board(ctx, 1260, 520, 940, 700, (t - pk + 0.3) / 0.5, { title: 'northern Pakistan', rot: 0.02 })) {
    ctx.fillStyle = '#e9dcc0'; rr(ctx, -420, -260, 840, 560, 14); ctx.fill();
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-380 + i * 160, 120); ctx.lineTo(-300 + i * 160, -100 - (i % 2) * 40); ctx.lineTo(-220 + i * 160, 120); ctx.stroke(); }
    ctx.fillStyle = '#fbf8f1'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-325 + i * 160, -60 - (i % 2) * 40 + 30); ctx.lineTo(-300 + i * 160, -100 - (i % 2) * 40); ctx.lineTo(-275 + i * 160, -60 - (i % 2) * 40 + 30); ctx.fill(); }
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(40, 40, 22, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(22, 52); ctx.lineTo(40, 100); ctx.lineTo(58, 52); ctx.fill();
    // families: little pebble figures
    const fk = clamp((t - nv + 0.6) / 0.6); if (fk > 0) for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha = clamp(fk * 2 - i * 0.15); ctx.translate(-300 + i * 100, 230); ctx.fillStyle = ['#C8643C', '#4F86C6', '#4E9A62', '#E0A93A', '#7a5aa8', '#C9473A', '#5E9CCB'][i]; rr(ctx, -22, -10, 44, 50, 14); ctx.fill(); ctx.fillStyle = '#0c0b0d'; ctx.beginPath(); ctx.arc(0, -34, 26 - (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  tag(ctx, 330, 900, 'Cracked in 2006', 'fact', tagIn(t, 0.6), { rot: -0.04 });
} });
sfx('paper', at('g_2006', null, 0.15), -26, { seed: 95 }); sfx('paper', at('g_2006', 'pak', -0.2), -27, { seed: 96 });

// ======================================================================= the boy who performed in the street (never drawn); he died before he was fourteen
function dusk(ctx, T, k = 1) {
  ctx.save(); ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a2f5a'], [0.55, '#b0607a'], [0.8, '#f0a070'], [1, '#3a2a2a']]); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1a1420'; ctx.beginPath(); ctx.moveTo(0, H);
  const roofs = [[0, 640], [180, 640], [180, 560], [420, 560], [420, 600], [640, 600], [640, 520], [900, 520], [900, 590], [1180, 590], [1180, 540], [1460, 540], [1460, 610], [1700, 610], [1700, 560], [1920, 560], [1920, H]];
  for (const [x, y] of roofs) ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,140,0.85)'; for (const [x, y] of [[260, 600], [520, 640], [760, 570], [1040, 630], [1300, 590], [1560, 650]]) ctx.fillRect(x, y, 26, 34);
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(1520, 200, 4, 0, TAU); ctx.fill();
  ctx.restore();
}
shot('g_boy', LB, (S, t) => C(S, { p: [0, 1.6, 3], l: [0, 1, 0], f: 35 }), { trans: FADE(0.5), grade: 'none', vig: 0.5, over: (ctx, S, t) => {
  const co = S.c('coals', 3.3), kn = S.c('knives', 5.0), no = S.c('nothing', 7.1);
  dusk(ctx, S.T);
  // the empty performing spot: a chalk circle on the ground, a few glowing coals
  ctx.save(); ctx.translate(960, 880); ctx.scale(1, 0.3); ctx.strokeStyle = 'rgba(255,250,235,0.85)'; ctx.lineWidth = 10; ctx.setLineDash([30, 18]); ctx.beginPath(); ctx.arc(0, 0, 360, 0, TAU); ctx.stroke(); ctx.restore();
  const ck = clamp((t - co + 0.2) / 0.5); if (ck > 0) { const r = mulberry(3); for (let i = 0; i < 16; i++) { const x = 760 + r() * 400, y = 860 + r() * 50, g = 0.6 + 0.4 * Math.sin(S.T * 5 + i); ctx.fillStyle = `rgba(255,${Math.round(90 + 80 * g)},40,${ck})`; ctx.beginPath(); ctx.ellipse(x, y, 22, 10, 0, 0, TAU); ctx.fill(); } }
  F.sketch(ctx, 420, 330, 360, 260, -0.06, (t - co + 0.1) / 0.6, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); for (let i = 0; i < 6; i++) { c.fillStyle = ['#f08a24', '#ff5a3a'][i % 2]; c.beginPath(); c.ellipse(-90 + i * 36, 20, 24, 12, 0, 0, TAU); c.fill(); } }, 'burning coals');
  F.sketch(ctx, 1500, 330, 360, 260, 0.05, (t - kn + 0.1) / 0.6, (c, w, h, k) => { c.globalAlpha = clamp(k * 2); c.fillStyle = '#c9ccd1'; c.beginPath(); c.moveTo(-100, 10); c.lineTo(60, -6); c.lineTo(80, 10); c.lineTo(60, 26); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5a3a2a'; rr(c, -140, 0, 44, 22, 6); c.fill(); }, 'knives');
  tag(ctx, 960, 200, 'Felt nothing', 'problem', tagIn(t, no), { rot: -0.03 });
} });
sfx('crackle', at('g_boy', 'coals', 0), -30, { a: { dur: 2.5 } });

shot('g_died', LB, (S, t) => C(S, { p: [0, 1.6, 3], l: [0, 1, 0], f: 35 }), { trans: DISS(0.4), grade: 'none', vig: 0.55, over: (ctx, S, t) => {
  dusk(ctx, S.T);
  ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * clamp(t / 3); ctx.fillStyle = '#0a0810'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ring(ctx, 1040, 525, 210, 60, (S.c('roof', 2.9) - 0.1 < t) ? (t - S.c('roof', 2.9)) / 0.6 : 0, '#fff6d8');
  tag(ctx, 330, 880, 'Before his 14th birthday', 'fact', tagIn(t, 0.6), { rot: -0.03 });
} });

// ======================================================================= one more test nobody thought to run
shot('g_more', DR, (S, t) => {
  const on = S.c('one', 2.1);
  surgery(S, { kidFace: 'happy', docPose: t > on ? { l: [0.12, 0.05, -0.15], r: [0.35, -1.0, -1.6] } : 'table', docFace: t > on ? 'determined' : 'neutral' });
  return surgCam(S, { p: [0.85, 1.32, 1.25], p2: [1.0, 1.28, 0.9], l: [1.1, 0.95, -1.15] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const on = S.c('one', 2.1);
  if (t > on) { const h = headTop(DR.doctor, 0.3); F.bubbleAt(ctx, h, (c, R) => { c.fillStyle = INK; c.font = `900 ${R * 0.42}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1 more', 0, -10); c.font = `800 ${R * 0.36}px Montserrat`; c.fillText('test', 0, 30); }, (t - on) / 0.4, { r: 120, dx: 170, dy: -110 }); }
} });

// ======================================================================= the smell test: coffee, an orange, something burnt
const JAR_NAMES = ['coffee', 'orange', 'burnt toast'];
// three-quarter close-up from between the kid and the doctor (the doctor stays just out of frame, right)
const smellCam = (S, n) => C(S, { p: [n.x + 0.85, n.y + 0.06, n.z + 0.5], p2: [n.x + 0.78, n.y + 0.05, n.z + 0.46], l: [n.x - 0.02, n.y - 0.1, n.z], f: 36, dof: [0.006, 0.01] });
const JAR_TAG = (i) => [520 + i * 440, 150];
function noseAt(P) { P.root.updateMatrixWorld(true); return worldOf(P.headG, [0, -0.05, 0.36]); }
shot('s_jar', DR, (S, t) => {
  const tj = [0.2, S.c('orange', 2.9), S.c('burnt', 4.1)];
  let j = 0; for (let i = 0; i < 3; i++) if (t > tj[i] - 0.15) j = i;
  surgery(S, { kidFace: 'neutral', kidLook: { x: 0, y: 0.3 }, kidPitch: 0.15, mumPose: { l: [0.5, -0.6, -0.65], r: [0.25, -1.35, -0.5] }, mumFace: 'tender', docFace: 'happy' });
  const n = noseAt(KID), lift = clamp((t - tj[j] + 0.15) / 0.3);
  DRX.jars.forEach((jr, i) => { jr.visible = true; if (i === j) place(DR.scene, jr, [n.x + 0.1, lerp(0.8, n.y - 0.14, E.out3(lift)), n.z + 0.02], [0, 0, 0], 1.1); else place(DR.scene, jr, [0.6 + i * 0.16, 0.775, -1.3], [0, 0, 0], 1); });
  return smellCam(S, n);
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const tj = [0.2, S.c('orange', 2.9), S.c('burnt', 4.1)];
  let j = 0; for (let i = 0; i < 3; i++) if (t > tj[i] - 0.15) j = i;
  const jr = scr(DRX.jars[j].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.16, 0))), n = scr(noseAt(KID));
  // smell wisps rise from the jar and fade out before they reach the nose
  ctx.save(); ctx.strokeStyle = ['#8a5a3a', '#f08a24', '#5a5a5a'][j]; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const u = (S.T * 0.7 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8 * clamp(1 - u * 1.2); ctx.beginPath(); for (let s2 = 0; s2 <= 12; s2++) { const f = s2 / 12 * u; const x = lerp(jr.x, n.x, f) + Math.sin(f * 12 + i) * 14, y = lerp(jr.y, n.y + 20, f); s2 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
  for (let i = 0; i <= j; i++) { const [x, y] = JAR_TAG(i); tag(ctx, x, y, JAR_NAMES[i], 'fact', i === j ? tagIn(t, tj[j]) : 1, { rot: 0.04 - i * 0.03 }); }
} });
sfx('click', at('s_jar', null, 0.25), -30, { a: { f: 800, d: 0.03 } }); sfx('click', at('s_jar', 'orange', -0.1), -30, { a: { f: 800, d: 0.03 } }); sfx('click', at('s_jar', 'burnt', -0.1), -30, { a: { f: 800, d: 0.03 } });

shot('s_none', DR, (S, t) => {
  surgery(S, { kidFace: 'confused', kidLook: { x: 0.3, y: 0 }, mumFace: 'worried', docFace: 'surprised' });
  DRX.jars.forEach((jr, i) => place(DR.scene, jr, [0.6 + i * 0.16, 0.775, -1.3], [0, 0, 0], 1));
  return smellCam(S, noseAt(KID));
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  JAR_NAMES.forEach((n, i) => { const [x, y] = JAR_TAG(i); tag(ctx, x, y, n, 'fact', 1, { rot: 0.04 - i * 0.03 }); F.cross(ctx, x, y, 60, (t - 0.2 - i * 0.25) / 0.3); });
} });
for (let i = 0; i < 3; i++) sfx('scribble', at('s_none', null, 0.2 + i * 0.25), -30, { seed: 40 + i });

// ======================================================================= 2011: the same broken gate sits in the nose
function noseBoard(ctx, S, t, o = {}) {
  if (!board(ctx, 760, 560, 1100, 820, o.p ?? 1, { title: o.title ?? 'inside your nose' })) return;
  // a side view of a face, the nose cavity, nerve endings reaching up to the smell bulb
  ctx.fillStyle = '#f3d2c0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-260, -300); ctx.quadraticCurveTo(-40, -330, 60, -200); ctx.lineTo(140, -60); ctx.lineTo(200, 40); ctx.lineTo(110, 60); ctx.quadraticCurveTo(120, 160, 40, 300); ctx.lineTo(-260, 300); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e9a8a0'; ctx.beginPath(); ctx.moveTo(-160, -80); ctx.quadraticCurveTo(40, -110, 150, 30); ctx.lineTo(60, 40); ctx.quadraticCurveTo(-20, -20, -160, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2b8c0'; ctx.beginPath(); ctx.ellipse(-60, -150, 90, 30, -0.1, 0, TAU); ctx.fill(); ctx.stroke(); label(ctx, -60, -200, 'smell', 44, INK);
  for (let i = 0; i < 6; i++) { const x = -130 + i * 30; nerve(ctx, [[x, -125], [x + 8, -100], [x + 2, -75]], 1, -1, '#7a5aa8', 5); }
  for (let i = 0; i < 6; i++) { const x = -128 + i * 30; ctx.save(); ctx.translate(x + 2, -70); F.padlock(ctx, 0, 0, false, clamp((o.lock ?? 0) * 3 - i * 0.3), 0.18); ctx.restore(); }
  ctx.restore();
}
shot('s_2011', DR, (S, t) => { surgery(S, { kidFace: 'happy', docPos: [0.42, 0, -0.95], docRy: -Math.PI / 2, docPose: 'relax' }); return surgCam(S, { dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  darkBg(ctx);
  noseBoard(ctx, S, t, { p: (t - 0.1) / 0.5, lock: clamp((t - 3.6) / 1.6) });
  F.bigNum(ctx, 1530, 330, '2011', (t - 0.3) / 0.5, '#FFD23F', 170, -0.04);
} });
sfx('paper', at('s_2011', null, 0.15), -27, { seed: 97 });

// ======================================================================= no gate, no smell: smoke, gas, food gone off
shot('s_nogate', DR, (S, t) => { surgery(S, { kidFace: 'happy', docPos: [0.42, 0, -0.95], docRy: -Math.PI / 2, docPose: 'relax' }); return surgCam(S, { dof: [0.03, 0.03] }); }, { trans: DISS(0.25), over: (ctx, S, t) => {
  const ns = S.c('nosmell', 1.0), sm = S.c('smoke', 2.2), gs = S.c('gas', 3.0), of = S.c('off', 3.7);
  darkBg(ctx, 0.55);
  stamp(ctx, 960, 200, 'NO SMELL', (t - ns) / 0.4, RED, -0.06, 1.0);
  const items = [[sm, 'smoke', (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = ['#8a8e96', '#9aa3ad'][i % 2]; c.beginPath(); c.arc(-40 + i * 26, 20 - i * 26, 36, 0, TAU); c.fill(); } }],
    [gs, 'gas', (c) => { c.fillStyle = '#3a3e45'; rr(c, -90, 20, 180, 40, 8); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = '#5E9CCB'; c.beginPath(); c.moveTo(-60 + i * 30, 20); c.quadraticCurveTo(-48 + i * 30, -30, -60 + i * 30 + 12, -50); c.quadraticCurveTo(-36 + i * 30, -10, -60 + i * 30 + 24, 20); c.fill(); } }],
    [of, 'food gone off', (c) => { c.fillStyle = '#e9c27a'; rr(c, -80, -50, 160, 110, 20); c.fill(); c.stroke(); c.fillStyle = '#6fae4a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-50 + (i % 3) * 50, -20 + Math.floor(i / 3) * 30, 12, 0, TAU); c.fill(); } }]];
  items.forEach(([tt, n, fn], i) => { F.sketch(ctx, 480 + i * 480, 560, 400, 330, (i - 1) * 0.05, (t - tt + 0.1) / 0.6, (c, w, h, k) => { c.save(); c.translate(0, -30); c.globalAlpha = clamp(k * 2); fn(c); c.restore(); }, n);
    alarmLamp(ctx, 480 + i * 480 + 150, 420, 0.32, (t - tt - 0.2) / 0.4, { on: 0, plug: 0, T: S.T }); });
} });
for (const c of ['smoke', 'gas', 'off']) sfx('paper', at('s_nogate', c, -0.05), -28, { seed: c.length + 60 });

// ======================================================================= flavour is mostly smell: dinner tastes of sweet, salty, sour, bitter... and not much else
shot('s_taste', KI, (S, t) => {
  KI.mood('eve'); KI.plates.visible = true;
  lapBaby(KI.mum, KI.you, [0.15 - 0.62, 0.0, 0.05], Math.PI / 2, S, { s: AGE.three, recline: 0.05, babyFace: t > S.c('else', 8.3) ? 'neutral' : 'happy', mumFace: 'happy', mumPose: 'table', babyPose: 'table' });
  return C(S, { p: [1.55, 1.35, 0.8], p2: [1.45, 1.32, 0.72], l: [-0.45, 0.82, 0.05], f: 36, dof: [0.02, 0.02] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const fl = S.c('flavour', 1.8), gt = S.c('get', 4.8), el = S.c('else', 8.3);
  darkBg(ctx, 0.35);
  // the flavour pie: most of it is smell
  const pk = clamp((t - fl + 0.2) / 0.5);
  if (pk > 0) { ctx.save(); ctx.translate(430, 520); const e = E.outBack(pk) * 0.85; ctx.scale(e, e);
    ctx.fillStyle = '#fbf8f1'; ctx.beginPath(); ctx.arc(0, 0, 270, 0, TAU); ctx.fill();
    const smellA = TAU * 0.8, gone = clamp((t - el + 0.2) / 0.5);
    ctx.fillStyle = gone > 0 ? `rgba(154,163,173,${0.3 + 0.7 * (1 - gone)})` : '#7a5aa8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 250, -Math.PI / 2, -Math.PI / 2 + smellA); ctx.closePath(); ctx.fill();
    const cols = ['#E0A93A', '#5E9CCB', '#4E9A62', '#8A5A3A'];
    for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 250, -Math.PI / 2 + smellA + i * (TAU - smellA) / 4, -Math.PI / 2 + smellA + (i + 1) * (TAU - smellA) / 4); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 250, 0, TAU); ctx.stroke();
    label(ctx, -20, 20, gone > 0.5 ? 'gone' : 'smell', 80, '#fffdf7'); label(ctx, 0, 330, 'flavour', 70, '#fffdf7');
    ctx.restore(); }
  const names = ['sweet', 'salty', 'sour', 'bitter'], cols = ['#E0A93A', '#5E9CCB', '#4E9A62', '#8A5A3A'];
  names.forEach((n, i) => { const tt = tw('s_taste', n); if (t > tt - 0.1) { tag(ctx, 1330 + (i % 2) * 260, 380 + Math.floor(i / 2) * 120, n, 'fact', tagIn(t, tt - 0.1), { rot: (i % 2 ? 0.04 : -0.03) }); } });
  if (t > el) tag(ctx, 1460, 680, '...and not much else', 'problem', tagIn(t, el), { rot: -0.03 });
} });
sfx('click', at('s_taste', null, 0.5), -32, { a: { f: 3000, d: 0.02 } });

// ======================================================================= two alarms missing; Dad fits three more smoke alarms
shot('s_two', LV, (S, t) => { LV.mood('eve'); return C(S, { p: [-1.1, 1.3, 1.2], l: [0.8, 0.9, -0.1], f: 34, dof: [0.03, 0.03] }); }, { trans: DISS(0.3), over: (ctx, S, t) => {
  darkBg(ctx, 0.5);
  alarmLamp(ctx, 640, 480, 1.25, (t - 0.1) / 0.5, { on: 0, plug: 0, T: S.T, label: 'PAIN' });
  alarmLamp(ctx, 1260, 480, 1.25, (t - 0.5) / 0.5, { on: 0, plug: 0, T: S.T, label: 'SMELL' });
  label(ctx, 960, 870, 'two alarms missing', 76, '#FFD23F');
} });
sfx('click', at('s_two', null, 0.2), -27, { a: { f: 900, d: 0.03 } }); sfx('click', at('s_two', null, 0.6), -27, { a: { f: 900, d: 0.03 } });

shot('s_alarms', LV, (S, t) => {
  LV.mood('night'); LV.rig.fills[2].intensity = 1.6; LVX.ceiling.visible = true; LVX.ladder.visible = true; LVX.drill.visible = true;
  const n = Math.min(3, 1 + Math.floor(t / 1.25));
  LVX.alarms.forEach((a, i) => { a.visible = i < n; a.led.visible = Math.sin(S.T * 4 + i) > 0.6; });
  const A = LVX.alarms[Math.min(2, n - 1)].position;
  LVX.ladder.position.set(A.x - 0.35, 0, A.z); LVX.ladder.rotation.y = -Math.PI / 2;
  pose(LVX.dad, LVX.dad.baseScale, { pos: [A.x - 0.42, 0.62, A.z], ry: Math.PI / 2 - 0.75, T: S.T, pose: 'present', face: 'determined', headPitch: -0.6, look: { x: 0, y: -0.5 } });
  LVX.dad.root.updateMatrixWorld(true); const h = worldOf(LVX.dad.arms[1].hand); place(LV.scene, LVX.drill, [h.x, h.y + 0.05, h.z], [0, 0, 0]);
  return C(S, { p: [A.x + 0.35, 1.55, A.z + 3.1], p2: [A.x + 0.3, 1.55, A.z + 2.9], l: [A.x - 0.15, 2.0, A.z], f: 30, dof: [0.004, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  tag(ctx, 330, 230, 'That night', 'time', tagIn(t, 0.3), { rot: -0.04 });
  const n = Math.min(3, 1 + Math.floor(t / 1.25)); tag(ctx, 1450, 260, `${n} more smoke alarm${n > 1 ? 's' : ''}`, 'fact', tagIn(t, 0.5), { rot: 0.04 });
} });
for (let i = 0; i < 3; i++) sfx('click', at('s_alarms', null, 0.4 + i * 1.25), -26, { a: { f: 1000, d: 0.08, noise: 0.9 } });
for (let i = 0; i < 3; i++) sfx('beep', at('s_alarms', null, 0.9 + i * 1.25), -31, { a: { f: 3100, d: 0.07 } });
