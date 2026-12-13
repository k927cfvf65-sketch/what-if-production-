// ============================================================================
//  props_v2 — reusable sets and props for v2 episodes (rooms are specs for bakeRoom/drawRoom in lib_v2.js)
// ============================================================================
// ---- small props (world coordinates; x, y = bottom centre unless noted)
function alarmClock(ctx, x, y, s = 1, txt = '7:02') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 0, 46, 8, 0.35);
  rr(ctx, -42, -52, 84, 52, 10); ctx.fillStyle = lg(ctx, 0, -52, 0, 0, [[0, '#5a5f6a'], [1, '#2e323a']]); ctx.fill();
  rr(ctx, -34, -44, 68, 32, 5); ctx.fillStyle = '#1a0606'; ctx.fill();
  ctx.font = '700 24px "Courier Prime"'; ctx.fillStyle = '#ff4a3a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -27);
  ctx.restore();
  bloom(ctx, x, y - 27 * s, 40 * s, '#ff5a40', 0.25);
}
function flipPhone(ctx, x, y, s = 1, open = 0, col = '#8d96a6') {   // closed flip phone lying flat-ish, or open (open = 1)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (open < 0.5) {
    contactShadow(ctx, 0, 0, 40, 7, 0.3);
    rr(ctx, -28, -20, 56, 20, 8); ctx.fillStyle = lg(ctx, -28, -20, 28, 0, [[0, shade(col, 0.2)], [1, shade(col, -0.25)]]); ctx.fill();
    ctx.fillStyle = '#20262e'; rr(ctx, -10, -16, 20, 9, 3); ctx.fill();
  } else {
    rr(ctx, -30, -150, 60, 72, 10); ctx.fillStyle = shade(col, -0.05); ctx.fill();
    rr(ctx, -22, -142, 44, 54, 4); ctx.fillStyle = '#9fd0ff'; ctx.fill();
    rr(ctx, -30, -76, 60, 76, 10); ctx.fillStyle = shade(col, 0.1); ctx.fill();
    ctx.fillStyle = '#e6e9ee'; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { rr(ctx, -20 + c * 15, -62 + r * 14, 11, 9, 3); ctx.fill(); }
  }
  ctx.restore();
}
function mug(ctx, x, y, s = 1, col = '#C8643C', steam = 0, T = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 0, 34, 7, 0.35);
  ctx.strokeStyle = shade(col, -0.2); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(28, -30, 14, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = lg(ctx, -26, 0, 26, 0, [[0, shade(col, 0.15)], [1, shade(col, -0.3)]]); rr(ctx, -26, -58, 52, 58, 8); ctx.fill();
  ctx.fillStyle = shade(col, -0.45); ellipse(ctx, 0, -56, 24, 6); ctx.fill();
  ctx.fillStyle = '#6b3d22'; ellipse(ctx, 0, -55, 20, 4.5); ctx.fill();
  if (steam > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); for (let i = 0; i < 12; i++) { const yy = -64 - i * 7, xx = k * 10 + Math.sin(T * 2 + i * 0.6 + k) * 5; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.globalAlpha = 0.6 * steam; ctx.stroke(); } }
  ctx.restore();
}
function toastPlate(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 0, 70, 12, 0.3);
  ctx.fillStyle = '#f6f2ea'; ellipse(ctx, 0, -8, 68, 18); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,0.3)'; ctx.lineWidth = 2; ellipse(ctx, 0, -8, 50, 12); ctx.stroke();
  for (const [dx, rot] of [[-14, -0.15], [16, 0.12]]) {
    ctx.save(); ctx.translate(dx, -20); ctx.rotate(rot);
    rr(ctx, -26, -22, 52, 40, 12); ctx.fillStyle = '#c98a45'; ctx.fill();
    rr(ctx, -20, -16, 40, 30, 8); ctx.fillStyle = '#e8b56c'; ctx.fill();
    ctx.fillStyle = 'rgba(70,35,10,0.55)'; ctx.beginPath(); ctx.arc(6, -2, 8, 0, TAU); ctx.fill();          // burnt bit
    ctx.restore();
  }
  ctx.restore();
}
function lavender(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#d98d62'], [1, '#9c5532']]); poly(ctx, [[-24, -44], [24, -44], [18, 0], [-18, 0]]); ctx.fill();
  ctx.fillStyle = '#b86a42'; ctx.fillRect(-27, -50, 54, 9);
  const r = mulberry(4);
  for (let i = 0; i < 9; i++) {
    const a = -0.5 + i * 0.12, L = 60 + r() * 30, ex = Math.sin(a) * L, ey = -50 - Math.cos(a) * L;
    ctx.strokeStyle = '#6f8f5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#9b84c9'; for (let k = 0; k < 5; k++) { ellipse(ctx, ex - Math.sin(a) * k * 6, ey + Math.cos(a) * k * 6, 5, 7, a); ctx.fill(); }
  }
  ctx.restore();
}
function newspaper(ctx, x, y, s = 1, rot = -0.08) {      // folded newspaper open at the crossword (on a table, top-down-ish)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * 0.55);
  ctx.shadowColor = 'rgba(40,20,5,0.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#efe9db'; ctx.fillRect(-130, -95, 260, 190); ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(60,50,40,0.35)'; for (let i = 0; i < 9; i++) ctx.fillRect(-118, -80 + i * 14, 92, 5);
  const gx = -10, gy = -80, c = 17;
  ctx.fillStyle = '#fff'; ctx.fillRect(gx, gy, c * 7, c * 7);
  const r = mulberry(12); ctx.fillStyle = '#222';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (r() < 0.22) ctx.fillRect(gx + i * c, gy + j * c, c, c);
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1; for (let i = 0; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(gx + i * c, gy); ctx.lineTo(gx + i * c, gy + 7 * c); ctx.moveTo(gx, gy + i * c); ctx.lineTo(gx + 7 * c, gy + i * c); ctx.stroke(); }
  ctx.fillStyle = '#1f3f8a'; ctx.font = '700 13px Caveat'; ['N', 'A', 'N', 'A'].forEach((ch, i) => ctx.fillText(ch, gx + 4 + i * c, gy + c * 2 - 3));
  ctx.restore();
}
function pen(ctx, x, y, rot = -0.6, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(ctx, -5, -70, 10, 70, 4); ctx.fillStyle = '#1f3f8a'; ctx.fill(); ctx.fillStyle = '#d8b36a'; ctx.fillRect(-5, -70, 10, 8);
  poly(ctx, [[-5, 0], [5, 0], [0, 12]]); ctx.fillStyle = '#c9c4b8'; ctx.fill(); ctx.restore();
}
function wallClock(ctx, x, y, r = 46, T = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40,20,5,0.25)'; ctx.beginPath(); ctx.arc(5, 7, r + 6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8A5A3A'; ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fbf5e8'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a2a1c'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillRect(Math.cos(a) * r * 0.8 - 2, Math.sin(a) * r * 0.8 - 2, 4, 4); }
  ctx.strokeStyle = '#2a1d14'; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-1.2) * r * 0.5, Math.sin(-1.2) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 3; const a = -Math.PI / 2 + T * 0.35; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75); ctx.stroke();
  ctx.restore();
}
function glowStars(ctx, pts, T, a = 0.5) {
  ctx.save();
  pts.forEach(([x, y, s], i) => {
    const tw = 0.7 + 0.3 * Math.sin(T * 1.7 + i * 1.3);
    bloom(ctx, x, y, 34 * s, '#d8ff9c', 0.18 * a * tw);
    ctx.save(); ctx.translate(x, y); ctx.rotate(i * 0.7); ctx.globalAlpha = 0.85 * a + 0.15;
    ctx.fillStyle = '#e9ffb8'; ctx.beginPath();
    for (let k = 0; k < 10; k++) { const rr2 = (k % 2 ? 7 : 17) * s, an = k / 10 * TAU - Math.PI / 2; k ? ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2) : ctx.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  });
  ctx.restore();
}

// ---- rooms
const ROOMS = {};
ROOMS.bedroom = {
  key: 'bedroom', back: { x0: 430, y0: 175, x1: 1490, y1: 705 }, vp: { x: 960, y: 470 },
  wall: '#AFC3B3', side: '#A3B9A7', ceil: '#EFE6D3', floor: { type: 'carpet', c1: '#C7AE8A' },
  window: { x: 1110, y: 250, w: 300, h: 270, sky: 'morning' },
  back_fn(x) {
    // posters (generic shapes, no real bands or brands)
    x.save(); x.translate(560, 260); x.rotate(-0.04);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(6, 8, 170, 230); x.fillStyle = '#26324f'; x.fillRect(0, 0, 170, 230);
    for (let i = 0; i < 9; i++) { x.fillStyle = ['#f2c14e', '#e8a87c', '#7fb3e3', '#c96f53', '#e2d6b5', '#d9a441', '#7aa6c2', '#9ec6e0', '#b8b0a0'][i]; x.beginPath(); x.arc(30 + i * 15, 115 + Math.sin(i) * 20, 5 + (i === 4 || i === 5 ? 9 : i === 8 ? 2.5 : 4), 0, TAU); x.fill(); }
    x.font = '800 20px Montserrat'; x.fillStyle = '#F3E6CF'; x.fillText('9 PLANETS', 26, 205); x.restore();
    x.save(); x.translate(780, 300); x.rotate(0.05);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(6, 8, 150, 110); x.fillStyle = '#C8643C'; x.fillRect(0, 0, 150, 110);
    x.fillStyle = '#F3E6CF'; x.font = '900 30px Montserrat'; x.fillText('ROCK', 22, 52); x.font = '800 20px Montserrat'; x.fillText('LIVE 06', 30, 84); x.restore();
    // shelf with trophies
    x.fillStyle = '#8A5A3A'; x.fillRect(1120, 585, 260, 14); x.fillStyle = '#e0b84a'; rr(x, 1150, 545, 22, 40, 4); x.fill(); rr(x, 1190, 555, 18, 30, 4); x.fill();
    x.fillStyle = '#4F7FC9'; x.fillRect(1240, 540, 30, 45); x.fillStyle = '#C8643C'; x.fillRect(1272, 548, 26, 37); x.fillStyle = '#8FB39A'; x.fillRect(1300, 536, 22, 49);
  },
  floor_fn(x) {
    // rug
    x.save(); x.translate(980, 905); x.scale(1, 0.28); x.fillStyle = '#C8643C'; x.beginPath(); x.arc(0, 0, 380, 0, TAU); x.fill();
    x.strokeStyle = '#F3E6CF'; x.lineWidth = 18; x.beginPath(); x.arc(0, 0, 320, 0, TAU); x.stroke(); x.restore();
  },
};
ROOMS.kitchen = {
  key: 'kitchen', back: { x0: 380, y0: 160, x1: 1540, y1: 690 }, vp: { x: 960, y: 440 },
  wall: '#EFE0C4', side: '#E6D2B0', ceil: '#F3E9D6', floor: { type: 'tile', c1: '#E9DCC3', c2: '#B9926A', size: 74 },
  window: { x: 1010, y: 215, w: 330, h: 235, sky: 'morning' },
  back_fn(x) {
    // tile backsplash band
    x.save(); x.beginPath(); x.rect(380, 470, 1160, 110); x.clip();
    for (let i = 0; i < 40; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f7f3ea' : '#efe8d8'; x.fillRect(380 + i * 36, 470 + j * 36, 34, 34); }
    x.restore();
    // upper cabinets
    for (let i = 0; i < 3; i++) { const cx = 440 + i * 170; x.fillStyle = 'rgba(40,20,5,0.25)'; x.fillRect(cx + 6, 206, 160, 220);
      x.fillStyle = lg(x, cx, 0, cx + 160, 0, [[0, '#9a6a47'], [1, '#7c5034']]); x.fillRect(cx, 200, 160, 220);
      x.strokeStyle = 'rgba(30,15,5,0.4)'; x.lineWidth = 3; x.strokeRect(cx + 14, 214, 132, 192); x.fillStyle = '#d8b36a'; x.fillRect(cx + 130, 380, 8, 22); }
    // counter + lower cabinets
    x.fillStyle = lg(x, 0, 580, 0, 690, [[0, '#8f603f'], [1, '#6e472e']]); x.fillRect(380, 590, 1160, 100);
    for (let i = 0; i < 7; i++) { x.strokeStyle = 'rgba(30,15,5,0.4)'; x.lineWidth = 3; x.strokeRect(392 + i * 164, 604, 150, 76); x.fillStyle = '#d8b36a'; x.fillRect(452 + i * 164, 612, 30, 6); }
    x.fillStyle = '#E4CFAE'; x.fillRect(370, 574, 1180, 20); x.fillStyle = 'rgba(40,20,5,0.3)'; x.fillRect(370, 594, 1180, 6);
    // sink under window
    x.fillStyle = '#c9ccd1'; rr(x, 1080, 566, 190, 14, 4); x.fill(); x.strokeStyle = '#9aa0a8'; x.lineWidth = 8; x.beginPath(); x.moveTo(1175, 566); x.lineTo(1175, 520); x.quadraticCurveTo(1175, 505, 1195, 505); x.stroke();
    // fridge (retro, cream) at the right
    x.fillStyle = 'rgba(40,20,5,0.25)'; rr(x, 1388, 248, 150, 450, 18); x.fill();
    x.fillStyle = lg(x, 1380, 0, 1530, 0, [[0, '#f8f2e4'], [1, '#d9cfbb']]); rr(x, 1380, 240, 150, 450, 18); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(1380, 400, 150, 4); x.fillStyle = '#b9b2a2'; x.fillRect(1395, 290, 8, 70); x.fillRect(1395, 420, 8, 90);
    // magnets + a child's drawing
    x.save(); x.translate(1440, 450); x.rotate(0.06); x.fillStyle = '#fff'; x.fillRect(-36, -40, 72, 80);
    x.fillStyle = '#9fd0ff'; x.fillRect(-36, -40, 72, 34); x.fillStyle = '#8fc47a'; x.fillRect(-36, 22, 72, 18);
    x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(22, -26, 9, 0, TAU); x.fill();
    x.fillStyle = '#C8643C'; x.fillRect(-24, -2, 28, 24); poly(x, [[-28, -2], [-10, -16], [8, -2]]); x.fillStyle = '#8A5A3A'; x.fill();
    x.fillStyle = '#222'; x.beginPath(); x.arc(18, 6, 4, 0, TAU); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(18, 10); x.lineTo(18, 22); x.moveTo(12, 14); x.lineTo(24, 14); x.moveTo(18, 22); x.lineTo(14, 30); x.moveTo(18, 22); x.lineTo(22, 30); x.stroke();
    x.fillStyle = '#4F7FC9'; x.beginPath(); x.arc(0, -38, 6, 0, TAU); x.fill(); x.restore();
    x.fillStyle = '#E0A93A'; x.beginPath(); x.arc(1470, 300, 8, 0, TAU); x.fill(); x.fillStyle = '#8FB39A'; x.fillRect(1412, 330, 16, 16);
    // windowsill lavender + calendar
    lavender(x, 1080, 466, 0.8);
    x.save(); x.translate(860, 300); x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(4, 6, 96, 120); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 96, 120);
    x.fillStyle = PAL.red; x.fillRect(0, 0, 96, 28); x.fillStyle = '#fff'; x.font = '800 16px Montserrat'; x.textAlign = 'center'; x.fillText('DEC 2006', 48, 20);
    x.fillStyle = '#6b5a4a'; for (let i = 0; i < 20; i++) x.fillRect(10 + (i % 5) * 16, 40 + Math.floor(i / 5) * 18, 9, 9); x.restore();
  },
};
// round kitchen table with a gingham cloth and wooden legs (draw in front of seated people)
function kitchenTable(ctx, x, y, rx = 330, ry = 92) {
  ctx.save(); ctx.translate(x, y);
  contactShadow(ctx, 0, ry + 150, rx * 0.95, 34, 0.4);
  // legs
  for (const [lx, top, w] of [[-rx * 0.62, ry * 0.7, 26], [rx * 0.62, ry * 0.7, 26], [-rx * 0.2, ry + 30, 30], [rx * 0.24, ry + 30, 30]]) {
    ctx.fillStyle = lg(ctx, lx - w / 2, 0, lx + w / 2, 0, [[0, '#9a6a47'], [1, '#5e3b24']]); rr(ctx, lx - w / 2, top, w, ry + 150 - top, 8); ctx.fill();
  }
  // cloth drape with a scalloped hem
  const drop = 52;
  ctx.fillStyle = lg(ctx, 0, 0, 0, ry + drop, [[0, '#efe3cc'], [1, '#d9c8aa']]);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
  const n = 14; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI, px = Math.cos(a) * rx * 1.01, py = Math.sin(a) * ry + drop + (i % 2 ? 10 : 0); ctx.lineTo(px, py); }
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(200,100,60,0.28)'; for (let i = -14; i < 14; i++) ctx.fillRect(i * 48, 0, 24, ry + drop + 20); ctx.restore();
  // top
  ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(200,100,60,0.3)'; for (let i = -14; i < 14; i++) ctx.fillRect(i * 48, -ry, 24, ry * 2);
  for (let j = -5; j < 5; j++) ctx.fillRect(-rx, j * 34, rx * 2, 17);
  ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.beginPath(); ctx.ellipse(-rx * 0.2, -ry * 0.3, rx * 0.6, ry * 0.45, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
}
// wooden chair back seen behind a seated person (x = centre, y = seat height)
function chairBack(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#7c5034';
  for (const px of [-120, 120]) { rr(ctx, px - 11, -300, 22, 300, 8); ctx.fill(); }
  ctx.fillStyle = lg(ctx, 0, -320, 0, -260, [[0, '#a3714c'], [1, '#7c5034']]); rr(ctx, -138, -322, 276, 56, 20); ctx.fill();
  ctx.fillStyle = '#8A5A3A'; for (const px of [-60, 0, 60]) ctx.fillRect(px - 8, -266, 16, 200);
  ctx.restore();
}
function bed(ctx, x, y, s = 1, duvet = '#C8643C') {      // bed seen from the foot end: x, y = front-centre on the floor
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 0, 320, 34, 0.4);
  ctx.fillStyle = '#7c5034'; rr(ctx, -250, -330, 500, 120, 20); ctx.fill();                       // headboard
  ctx.fillStyle = lg(ctx, 0, -230, 0, -60, [[0, '#f3efe6'], [1, '#e2dccf']]); rr(ctx, -270, -240, 540, 190, 30); ctx.fill();     // mattress
  ctx.fillStyle = '#fbf8f1'; rr(ctx, -200, -250, 160, 60, 26); ctx.fill(); rr(ctx, 40, -250, 160, 60, 26); ctx.fill();          // pillows
  ctx.fillStyle = '#8A5A3A'; rr(ctx, -290, -70, 580, 70, 14); ctx.fill();                           // frame front
  ctx.restore();
}
function duvet(ctx, x, y, s = 1, col = '#C8643C', lift = 0) {   // duvet draped over the bed and the sitter's legs
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = lg(ctx, 0, -190, 0, -40, [[0, shade(col, 0.12)], [1, shade(col, -0.2)]]);
  ctx.beginPath(); ctx.moveTo(-285, -170 - lift * 10); ctx.quadraticCurveTo(-120, -205 - lift * 30, 0, -185 - lift * 18); ctx.quadraticCurveTo(140, -165, 285, -175);
  ctx.lineTo(292, -40); ctx.quadraticCurveTo(0, -20, -292, -40); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 10;
  for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * 50, -220); ctx.lineTo(i * 50 + 30, -20); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(60,20,5,0.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-200, -110); ctx.quadraticCurveTo(-120, -150, -40, -120); ctx.stroke(); ctx.restore();
  ctx.restore();
}
function bedsideTable(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  contactShadow(ctx, 0, 0, 80, 14, 0.4);
  ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#9a6a47'], [1, '#704529']]); rr(ctx, -70, -150, 140, 150, 8); ctx.fill();
  ctx.fillStyle = '#b07f5a'; ctx.fillRect(-76, -158, 152, 14); ctx.strokeStyle = 'rgba(30,15,5,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(-56, -126, 112, 50); ctx.fillStyle = '#d8b36a'; ctx.fillRect(-10, -104, 20, 6);
  ctx.restore();
}
