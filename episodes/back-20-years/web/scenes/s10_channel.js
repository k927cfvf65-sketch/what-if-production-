// THE CHANNEL (2012): a music video hits a billion views; yours has 41 subscribers.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf } from '../common.js';
import { BR } from './world.js';
import { BRSCREEN as scr, atDesk } from './s9_coin.js';
import * as F from './fx2d.js';

const counter = (n, label) => (x, w, h) => {
  x.fillStyle = '#e8ecf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h * 0.1);
  x.fillStyle = '#1a1d22'; x.fillRect(w * 0.08, h * 0.16, w * 0.84, h * 0.46); x.fillStyle = '#E0A93A'; x.beginPath(); x.moveTo(w * 0.46, h * 0.3); x.lineTo(w * 0.46, h * 0.48); x.lineTo(w * 0.57, h * 0.39); x.fill();
  x.fillStyle = '#1a1d22'; x.textAlign = 'center'; x.font = `900 ${h * 0.1}px Montserrat`; x.fillText(n, w / 2, h * 0.8); x.font = `700 ${h * 0.065}px Inter`; x.fillStyle = '#5a6470'; x.fillText(label, w / 2, h * 0.92);
};
const fmt = (v) => Math.floor(v).toLocaleString('en-US');

shot('v_skip', BR, (S, t) => {
  atDesk(S, { mood: 'day', pose: 'type', face: 'neutral' });
  scr.draw('v0', counter('999,999,000', 'views'));
  return C(S, { p: [0.2, 1.5, 1.4], p2: [0.4, 1.42, 1.1], l: [1.75, 1.0, -0.4], f: 40, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => tag(ctx, 380, 240, 'Age 18', 'time', tagIn(t, 0.8), { rot: -0.05 }) });

shot('v_bil', BR, (S, t) => {
  const vc = S.c('views', 2.33), k = clamp((t - 0.2) / (vc + 0.2));
  const n = k < 1 ? 999999000 + Math.floor(E.out3(k) * 999) : 1000000000;
  atDesk(S, { mood: 'day', pose: k < 1 ? 'type' : 'cheeks', face: k < 1 ? 'neutral' : 'shocked' });
  scr.draw('v' + n, counter(fmt(n), 'views: a music video'));
  return C(S, { p: [1.6, 1.12, -0.15], p2: [1.7, 1.08, -0.25], l: [2.07, 0.97, -0.4], f: 32, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => F.flash(ctx, t > S.c('views', 2.33) + 0.2 ? 0.25 * (1 - (t - S.c('views', 2.33) - 0.2) / 0.3) : 0, '#fff6d8') });
window.FACTS.push({ s: at('v_bil', 'views', 0.4), e: START('v_yours') + 0.4, big: '1 BILLION VIEWS', line: 'A music video is the first ever to pass one billion views.', src: 'Video platform announcement, 21 December 2012', x: 1380, y: 560, w: 640, h: 320 });
for (let i = 0; i < 10; i++) sfx('click', at('v_bil', null, 0.3 + i * 0.2), -32, { a: { f: 2500, d: 0.012 }, seed: 350 + i });
sfx('pop', at('v_bil', 'views', 0.2), -22);

shot('v_yours', BR, (S, t) => {
  const nc = S.c('nana', 3.2);
  atDesk(S, { mood: 'day', pose: t < nc ? 'type' : 'facepalm', face: t < nc ? 'happy' : 'smug', yaw: t > nc ? -0.5 : 0 });
  scr.draw('subs', counter('41', 'subscribers'));
  return C(S, { p: [1.98, 1.26, 0.6], p2: [1.95, 1.22, 0.45], l: [1.78, 1.02, -0.45], f: 36, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const nc = S.c('nana', 3.2);
  F.bigNum(ctx, 1460, 280, '41 subscribers', (t - 0.4) / 0.4, PAL.ink, 70, 0.04);
  ['Nana', 'Nana 2', 'Nana (tablet)'].forEach((s, i) => tag(ctx, 1380 + i * 25, 470 + i * 110, s, 'fact', tagIn(t, nc + 0.2 + i * 0.35), { rot: (i % 2 ? 1 : -1) * 0.05 }));
} });
for (let i = 0; i < 3; i++) sfx('pop', at('v_yours', 'nana', 0.25 + i * 0.35), -26, { a: { f0: 520 + i * 100, f1: 900 + i * 120, d: 0.06 } });
