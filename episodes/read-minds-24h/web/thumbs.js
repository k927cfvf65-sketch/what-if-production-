// YouTube thumbnails for this episode, drawn with the episode's own sets and cast (open thumbs.html?render=1, call renderThumb(id)).
// Style (same as back-20-years): one big expressive character, saturated colour and glow, 2-3 huge outlined words. No brands, logos or real people.
await window.SCENES_READY;
import { W3, THREE, V, C, shot, place, toScreen, worldOf, angTo } from './common.js';
import { KI, CA } from './scenes/world.js';
import { NANA, nanaSit, headAt, headTop } from './scenes/s1_open.js';
import { crowd, youSit, theoEnd, SEATS } from './scenes/s4_canteen.js';
import * as F from './scenes/fx2d.js';

const S0 = (id) => ({ id, t: 1.0, T: 3.0, dur: 2.0, c: (c, fb) => fb, w: (w, n, fb) => fb, words: [] });
const lightsFor = (set) => { const g = new THREE.Group(); set.scene.add(g); g.visible = false; return g; };
const pt = (g, col, I, p) => { const l = new THREE.PointLight(col, I, 4, 2); l.position.set(...p); g.add(l); return l; };

// ---------------------------------------------------------------- text and 2D finishing
function bigWords(ctx, x, y, lines, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.transform(1, 0, -0.12, 1, 0, 0);
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  let yy = 0;
  for (const L of lines) {
    yy += L.size * 0.86;
    ctx.font = `900 ${L.size}px Montserrat`;
    ctx.fillStyle = '#07060a'; ctx.strokeStyle = '#07060a'; ctx.lineWidth = L.size * 0.2;
    ctx.strokeText(L.t, L.size * 0.05, yy + L.size * 0.07); ctx.fillText(L.t, L.size * 0.05, yy + L.size * 0.07);
    ctx.lineWidth = L.size * 0.17; ctx.strokeText(L.t, 0, yy);
    if (L.col === 'gold') { const g = ctx.createLinearGradient(0, yy - L.size * 0.75, 0, yy); g.addColorStop(0, '#FFF27A'); g.addColorStop(0.55, '#FFD21A'); g.addColorStop(1, '#FFA800'); ctx.fillStyle = g; }
    else ctx.fillStyle = L.col || '#ffffff';
    ctx.fillText(L.t, 0, yy);
    yy += L.gap ?? L.size * 0.12;
  }
  ctx.restore();
}
function glow(ctx, x, y, r, col, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function vignette(ctx, a = 0.55) {
  const g = ctx.createRadialGradient(960, 540, 420, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
}
function punch(ctx, sat = 1.3, con = 1.08, bri = 1.0) {
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; c.getContext('2d').drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.filter = `saturate(${sat}) contrast(${con}) brightness(${bri})`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// a playing card (ace of hearts) drawn flat, for the cardigan
function ace(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = s * 0.03;
  rr(ctx, -s * 0.36, -s * 0.5, s * 0.72, s, s * 0.07); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
  ctx.fillStyle = '#C9473A'; ctx.font = `900 ${s * 0.22}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('A', -s * 0.22, -s * 0.36); ctx.save(); ctx.rotate(Math.PI); ctx.fillText('A', -s * 0.22, -s * 0.36); ctx.restore();
  F.ICON.heart(ctx, s * 0.62);
  ctx.restore();
}
// grey storm cloud with a broken heart (Theo's secret)
function brokenHeart(c, R) {
  const s = R * 1.45;
  c.save(); c.fillStyle = '#e0524a'; c.strokeStyle = '#2A1D14'; c.lineWidth = 6; c.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    c.save(); c.translate(sd * s * 0.06, sd * s * 0.02); c.rotate(sd * 0.12);
    c.beginPath(); c.moveTo(0, s * 0.3);
    if (sd < 0) c.bezierCurveTo(-s * 0.5, -s * 0.05, -s * 0.25, -s * 0.42, 0, -s * 0.15); else c.bezierCurveTo(s * 0.5, -s * 0.05, s * 0.25, -s * 0.42, 0, -s * 0.15);
    c.lineTo(sd * 0.06 * s, -s * 0.04); c.lineTo(-sd * 0.04 * s, s * 0.06); c.lineTo(sd * 0.03 * s, s * 0.16); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- A: I HEAR EVERYTHING (canteen, hands on cheeks, bubbles everywhere)
const LA = lightsFor(CA);
pt(LA, '#ff4fd8', 3.2, [-1.05, 1.6, -1.15]); pt(LA, '#4fd8ff', 2.8, [0.35, 1.55, -1.1]); pt(LA, '#ffcf6a', 0.6, [-0.3, 1.15, 0.25]);
const CAMA = [0.12, 1.22, 1.3];
shot('thumb_a', CA, (S) => {
  LA.visible = true;
  crowd(S, { close: true, skip: ['k1', 'k3', 'k12', 'k13'] });
  youSit(S, { pose: 'cheeks', face: 'shocked', headRoll: 0.06, headPitch: -0.03, look: { x: 0, y: 0 }, sq: 0.97 });
  return C(S, { p: CAMA, l: [-0.74, 1.0, -0.42], f: 29, dof: [0.006, 0.01] });
}, { vig: 0 });

// ---------------------------------------------------------------- B: NANA CHEATS?! (smug Nana, cards, glowing ace in the cardigan)
const LB = lightsFor(KI);
pt(LB, '#ff6fa8', 2.6, [-0.45, 1.7, -1.45]); pt(LB, '#6f8bff', 2.2, [0.85, 1.6, -1.35]); pt(LB, '#ffd36a', 0.5, [0.5, 1.2, 0.2]);
const CAMB = [0.95, 1.38, 0.95];
shot('thumb_b', KI, (S) => {
  KI.mood('eve'); LB.visible = true; KI.pen.visible = false; KI.paper.mesh.visible = false;
  nanaSit(3, { pose: 'hold', face: 'smug', headPitch: 0.04, headYaw: 0.35, headRoll: -0.08, look: { x: 0.5, y: 0 } });
  KI.fanN.visible = true;
  return C(S, { p: CAMB, l: [-0.32, 0.95, -0.66], f: 32, dof: [0.006, 0.01] });
}, { grade: 'payoff', gamt: 0.25, vig: 0 });

// ---------------------------------------------------------------- C: HIS SECRET (Theo laughing, a dark cloud inside)
const LC = lightsFor(CA);
pt(LC, '#6f5bff', 3.0, [2.1, 1.75, -0.5]); pt(LC, '#4fd8ff', 2.0, [1.9, 1.6, 0.9]); pt(LC, '#ffcf6a', 0.5, [1.0, 1.3, 0.5]);
const CAMC = [0.38, 1.3, 1.2];
shot('thumb_c', CA, (S) => {
  LC.visible = true;
  crowd(S, { close: true, laugh: true, lookAt: [1.55, 1.1, 0.2], skip: ['k1', 'k3'] });
  theoEnd(S, { face: 'laugh', pose: 'down', headYaw: 0.35, headRoll: 0.05 });
  return C(S, { p: CAMC, l: [1.12, 1.04, 0.25], f: 30, dof: [0.006, 0.01] });
}, { vig: 0 });

// ---------------------------------------------------------------- finishing per thumbnail
const ICONS = ['@sandwich', '@beach', '@chips', '@nuggets', '@q4', '@heart', '@house', '@card', '@castle', '@mower'];
const FIN = {
  thumb_a: (ctx) => {
    punch(ctx, 1.4, 1.16, 0.97);
    const h = headAt(CA.you); glow(ctx, h.x, h.y, 420, 'rgba(255,120,220,0.35)', 0.45);
    // a ring of thought clouds around the head, more behind it
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1920, 1080); ctx.arc(h.x, h.y, 300, 0, TAU, true); ctx.clip('evenodd'); F.swarm(ctx, 1.0, h.x, h.y, 26, 1, 91, 1.25); ctx.restore();
    const spots = [[-560, 60, 105, '@beach'], [-430, 380, 95, '@chips'], [-760, 330, 90, '@sandwich'], [420, -330, 100, '@q4'], [560, 40, 105, '@heart'], [430, 400, 95, '@nuggets'], [150, -470, 85, '@house']];
    spots.forEach(([dx, dy, r, ic], i) => F.bubbleAt(ctx, { x: h.x + dx * 0.45, y: h.y + dy * 0.45 }, ic, 1, { dx: dx * 0.55, dy: dy * 0.55, r, iconK: 1.25, rot: (i % 3 - 1) * 0.08 }));
    vignette(ctx, 0.68);
    bigWords(ctx, 70, 90, [{ t: 'I HEAR', size: 170, col: '#ffffff' }, { t: 'EVERYTHING', size: 170, col: 'gold' }], { rot: -0.05 });
  },
  thumb_b: (ctx) => {
    punch(ctx, 1.35, 1.1, 1.04);
    const c = toScreen(worldOf(KI.nana.hips, [0.09, 0.3, 0.17]));
    glow(ctx, c.x, c.y, 260, 'rgba(255,215,90,0.7)', 0.6);
    ace(ctx, c.x, c.y - 20, 170, 0.25);
    ring(ctx, c.x, c.y - 20, 165, 135, 1);
    vignette(ctx, 0.5);
    bigWords(ctx, 70, 90, [{ t: 'NANA', size: 210, col: '#ffffff' }, { t: 'CHEATS?!', size: 210, col: 'gold' }], { rot: -0.05 });
  },
  thumb_c: (ctx) => {
    punch(ctx, 1.4, 1.16, 0.97);
    const h = headAt(CA.theo); glow(ctx, h.x, h.y, 380, 'rgba(120,110,255,0.4)', 0.4);
    F.bubbleAt(ctx, { x: h.x - 400, y: h.y + 40 }, brokenHeart, 1, { dx: -210, dy: 190, r: 215, fill: '#5d6672', ink: '#2a3038' });
    vignette(ctx, 0.68);
    bigWords(ctx, 70, 90, [{ t: 'HIS', size: 180, col: '#ffffff' }, { t: 'SECRET', size: 230, col: 'gold' }], { rot: -0.05 });
  },
};
window.renderThumb = (id) => {
  for (const g of [LA, LB, LC]) g.visible = false;
  const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  SHOTS[id].draw(ctx, S0(id)); ctx.setTransform(1, 0, 0, 1, 0, 0);
  FIN[id](ctx);
};
window.THUMBS_READY = true;
