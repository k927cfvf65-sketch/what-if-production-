// ============================================================================
//  lib_v2 — house style v2 "Story Room" (STYLE.md). Diorama rooms, pebble people, scrapbook graphics, grades.
//  Everything draws in screen/world space at 1920x1080. Static rooms are baked once with cached().
// ============================================================================
const PAL = {
  cream: '#F3E6CF', oat: '#E4CFAE', terra: '#C8643C', walnut: '#8A5A3A', sage: '#8FB39A',
  ink: '#2A1D14', paper: '#F7EEDB', night: '#1B2448', amber: '#FFB65C', gold: '#E9B949',
  blue: '#4F86C6', green: '#4E9A62', red: '#C9473A', skin: '#0c0b0d',
  you: '#D8432F', nana: '#8FB39A', mum: '#C8643C', theo: '#4F7FC9',
};
const TAGCOL = { time: '#4F86C6', fact: '#4E9A62', problem: '#C9473A', money: '#E0A93A' };

// ---------------------------------------------------------------- small drawing helpers
function rr(ctx, x, y, w, h, r) {           // rounded-rect path
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
function lg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rg(ctx, x, y, r0, r1, stops, x1, y1) { const g = ctx.createRadialGradient(x, y, r0, x1 ?? x, y1 ?? y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
// soft contact shadow under an object
function contactShadow(ctx, x, y, rx, ry = rx * 0.18, a = 0.38) {
  ctx.save(); ctx.fillStyle = rg(ctx, x, y, 0, rx, [[0, `rgba(30,18,10,${a})`], [0.6, `rgba(30,18,10,${a * 0.45})`], [1, 'rgba(30,18,10,0)']]);
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
}
// paper/fabric speckle texture inside the current path's bounding box (used when baking)
function speckle(ctx, x, y, w, h, n, col, a, seed = 1, sz = 2) {
  const r = mulberry(seed); ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { ctx.globalAlpha = a * (0.4 + r() * 0.6); ctx.fillRect(x + r() * w, y + r() * h, sz * (0.5 + r()), sz * (0.5 + r())); }
  ctx.restore();
}
function textFit(ctx, text, maxW, font, size) {   // shrink a single line to fit maxW; returns size used
  let s = size; ctx.font = font.replace('{s}', s);
  while (ctx.measureText(text).width > maxW && s > 8) { s -= 1; ctx.font = font.replace('{s}', s); }
  return s;
}
function wrapText(ctx, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

// ---------------------------------------------------------------- grades (STYLE §3)
function grade(ctx, mode, amt = 1) {
  if (amt <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (mode === 'day') {
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.35 * amt; ctx.fillStyle = '#ffcf8a'; ctx.fillRect(0, 0, W, H);
  } else if (mode === 'night') {
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.78 * amt; ctx.fillStyle = '#3b4a86'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.5 * amt; ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, W, H);
  } else if (mode === 'memory') {
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.75 * amt; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.45 * amt; ctx.fillStyle = '#e8c38f'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.12 * amt; ctx.fillStyle = '#ffe2b0'; ctx.fillRect(0, 0, W, H);
  } else if (mode === 'tension') {
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.55 * amt; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35 * amt; ctx.fillStyle = '#86a6a8'; ctx.fillRect(0, 0, W, H);
  } else if (mode === 'payoff') {
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.55 * amt; ctx.fillStyle = '#ffab4a'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35 * amt;
    ctx.fillStyle = rg(ctx, W * 0.85, -H * 0.1, 0, H * 1.1, [[0, '#ffd08a'], [1, 'rgba(255,208,138,0)']]); ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
// warm light bloom disc (lamps, screens, window glow)
function bloom(ctx, x, y, r, col = '#ffd59a', a = 0.5) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a;
  ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, col], [0.35, hexA(col, 0.45)], [1, hexA(col, 0)]]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

// ---------------------------------------------------------------- diorama room builder (STYLE §3)
// spec: { key, back: {x0,y0,x1,y1}, vp: {x,y}?, wall, side, ceil, floor: {type: 'wood'|'tile'|'carpet', c1, c2},
//         window: {x, y, w, h, sky: 'morning'|'day'|'night'|'dusk', street?: true}, light: 'day'|'night',
//         back_fn(x), floor_fn(x), front_fn(x) }  — the *_fn callbacks bake static props in the right layer.
const RM = 60;                                   // bake margin so camera drift never shows an edge
function roomGeom(spec) {
  const b = spec.back, vp = spec.vp || { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
  const top = -RM, bot = H + RM, lef = -RM, rig = W + RM;
  const atY = (px, py, y) => ({ x: vp.x + (px - vp.x) * (y - vp.y) / (py - vp.y), y });
  const atX = (px, py, x) => ({ x, y: vp.y + (py - vp.y) * (x - vp.x) / (px - vp.x) });
  // outward rays from the back-wall corners, clipped to the frame
  const ray = (px, py, ys, xs) => { const a = atY(px, py, ys); return (a.x < lef || a.x > rig) ? atX(px, py, xs) : a; };
  return {
    vp, b, top, bot, lef, rig,
    bl: ray(b.x0, b.y1, bot, lef), br: ray(b.x1, b.y1, bot, rig), tl: ray(b.x0, b.y0, top, lef), tr: ray(b.x1, b.y0, top, rig),
    atY, atX,
  };
}
function bakeRoom(spec) {
  return cached('room|' + spec.key, W + RM * 2, H + RM * 2, (x) => {
    x.translate(RM, RM);
    const g = roomGeom(spec), b = g.b, L = g.lef, R = g.rig, T0 = g.top, B0 = g.bot;
    // ceiling
    poly(x, [[L, T0], [R, T0], [g.tr.x, g.tr.y], [b.x1, b.y0], [b.x0, b.y0], [g.tl.x, g.tl.y]]);
    x.fillStyle = lg(x, 0, T0, 0, b.y0, [[0, shade(spec.ceil || PAL.cream, -0.28)], [1, shade(spec.ceil || PAL.cream, -0.08)]]); x.fill();
    // side walls
    const sideL = [[L, T0], [g.tl.x, g.tl.y], [b.x0, b.y0], [b.x0, b.y1], [g.bl.x, g.bl.y], [L, B0]];
    const sideR = [[R, T0], [g.tr.x, g.tr.y], [b.x1, b.y0], [b.x1, b.y1], [g.br.x, g.br.y], [R, B0]];
    // keep only the wall part (between ceiling ray and floor ray)
    poly(x, [[L, g.tl.x <= L ? g.tl.y : T0], ...(g.tl.x > L ? [[g.tl.x, g.tl.y]] : []), [b.x0, b.y0], [b.x0, b.y1], ...(g.bl.x > L ? [[g.bl.x, g.bl.y]] : []), [L, g.bl.x <= L ? g.bl.y : B0]]);
    x.fillStyle = lg(x, L, 0, b.x0, 0, [[0, shade(spec.side || spec.wall, -0.22)], [1, shade(spec.side || spec.wall, -0.06)]]); x.fill();
    poly(x, [[R, g.tr.x >= R ? g.tr.y : T0], ...(g.tr.x < R ? [[g.tr.x, g.tr.y]] : []), [b.x1, b.y0], [b.x1, b.y1], ...(g.br.x < R ? [[g.br.x, g.br.y]] : []), [R, g.br.x >= R ? g.br.y : B0]]);
    x.fillStyle = lg(x, R, 0, b.x1, 0, [[0, shade(spec.side || spec.wall, -0.3)], [1, shade(spec.side || spec.wall, -0.1)]]); x.fill();
    // back wall
    x.fillStyle = lg(x, 0, b.y0, 0, b.y1, [[0, shade(spec.wall, 0.04)], [1, shade(spec.wall, -0.06)]]);
    x.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    speckle(x, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 2500, '#000', 0.035, 11, 3);
    // floor
    const fl = [[b.x0, b.y1], [b.x1, b.y1], [g.br.x, g.br.y], ...(g.br.x >= R ? [[R, B0]] : []), ...(g.bl.x <= L ? [[L, B0]] : []), [g.bl.x, g.bl.y]];
    x.save(); poly(x, fl); x.clip();
    drawFloor(x, g, spec.floor || { type: 'wood' });
    x.restore();
    // skirting boards
    x.fillStyle = shade(spec.wall, -0.18); x.fillRect(b.x0, b.y1 - 14, b.x1 - b.x0, 14);
    // window + light
    if (spec.window) drawWindow(x, spec.window, spec);
    if (spec.back_fn) spec.back_fn(x, g);
    // ambient occlusion along the corners
    ao(x, g, spec);
    if (spec.floor_fn) spec.floor_fn(x, g);
    if (spec.light !== 'night' && spec.window) lightShaft(x, spec.window, g);
    if (spec.front_fn) spec.front_fn(x, g);
  });
}
function drawFloor(x, g, f) {
  const b = g.b, vp = g.vp, c1 = f.c1 || '#B07A4E', c2 = f.c2 || shade(c1, -0.12);
  x.fillStyle = lg(x, 0, b.y1, 0, g.bot, [[0, shade(c1, -0.12)], [1, shade(c1, 0.06)]]); x.fillRect(g.lef, b.y1, g.rig - g.lef, g.bot - b.y1);
  const rowY = (k, q) => vp.y + (b.y1 - vp.y) / (1 - k * q);           // perspective rows (k = 0 at the back wall)
  const fanX = (bx, y) => vp.x + (bx - vp.x) * (y - vp.y) / (b.y1 - vp.y);
  if (f.type === 'tile') {
    const tw = f.size || 70, q = f.q || 0.085;
    for (let k = 0; k < 40; k++) {
      const y0 = rowY(k, q), y1 = rowY(k + 1, q); if (y0 > g.bot || y1 < 0) break;
      for (let i = -40; i < 40; i++) {
        const bx0 = b.x0 + i * tw, bx1 = bx0 + tw;
        poly(x, [[fanX(bx0, y0), y0], [fanX(bx1, y0), y0], [fanX(bx1, y1), y1], [fanX(bx0, y1), y1]]);
        x.fillStyle = (i + k) % 2 ? c1 : c2; x.fill();
      }
    }
    x.strokeStyle = 'rgba(40,25,15,0.18)'; x.lineWidth = 1.5;
    for (let k = 0; k < 40; k++) { const y = rowY(k, q); if (y > g.bot) break; x.beginPath(); x.moveTo(g.lef, y); x.lineTo(g.rig, y); x.stroke(); }
  } else if (f.type === 'carpet') {
    speckle(x, g.lef, b.y1, g.rig - g.lef, g.bot - b.y1, 9000, shade(c1, -0.3), 0.18, 5, 2.5);
    speckle(x, g.lef, b.y1, g.rig - g.lef, g.bot - b.y1, 6000, shade(c1, 0.25), 0.14, 6, 2);
  } else {                                   // wood planks
    const pw = f.size || 46, r = mulberry(7);
    for (let i = -60; i < 60; i++) {
      const bx0 = b.x0 + i * pw, bx1 = bx0 + pw;
      const tone = (r() - 0.5) * 0.12;
      poly(x, [[fanX(bx0, b.y1), b.y1], [fanX(bx1, b.y1), b.y1], [fanX(bx1, g.bot), g.bot], [fanX(bx0, g.bot), g.bot]]);
      x.fillStyle = shade(c1, tone); x.fill();
      x.strokeStyle = 'rgba(50,28,14,0.35)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(fanX(bx0, b.y1), b.y1); x.lineTo(fanX(bx0, g.bot), g.bot); x.stroke();
      for (let k = 0; k < 14; k++) {                    // staggered plank ends
        const y = rowY(k + ((i % 3) + 3) % 3 * 0.33, 0.06); if (y > g.bot) break;
        x.beginPath(); x.moveTo(fanX(bx0, y), y); x.lineTo(fanX(bx1, y), y); x.stroke();
      }
    }
    x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,230,190,0.25)'; x.fillRect(g.lef, b.y1, g.rig - g.lef, g.bot - b.y1); x.globalCompositeOperation = 'source-over';
  }
}
function ao(x, g, spec) {
  const b = g.b, d = 'rgba(35,20,10,';
  x.fillStyle = lg(x, 0, b.y1, 0, b.y1 - 70, [[0, d + '0.4)'], [1, d + '0)']]); x.fillRect(b.x0, b.y1 - 70, b.x1 - b.x0, 70);
  x.fillStyle = lg(x, 0, b.y1, 0, b.y1 + 60, [[0, d + '0.45)'], [1, d + '0)']]); x.fillRect(g.lef, b.y1, g.rig - g.lef, 60);
  x.fillStyle = lg(x, 0, b.y0, 0, b.y0 + 60, [[0, d + '0.3)'], [1, d + '0)']]); x.fillRect(b.x0, b.y0, b.x1 - b.x0, 60);
  x.fillStyle = lg(x, b.x0, 0, b.x0 + 60, 0, [[0, d + '0.32)'], [1, d + '0)']]); x.fillRect(b.x0, b.y0, 60, b.y1 - b.y0);
  x.fillStyle = lg(x, b.x1, 0, b.x1 - 60, 0, [[0, d + '0.32)'], [1, d + '0)']]); x.fillRect(b.x1 - 60, b.y0, 60, b.y1 - b.y0);
}
const SKIES = {
  morning: ['#9cc6e8', '#f6dcb4'], day: ['#7fb3e3', '#cfe4f2'], dusk: ['#5d5f9e', '#f2a46b'], night: ['#0f1530', '#2b3466'],
};
function drawWindow(x, w, spec) {
  const [s0, s1] = SKIES[w.sky || 'morning'];
  x.save();
  // reveal / frame depth
  x.fillStyle = shade(spec.wall, -0.25); rr(x, w.x - 16, w.y - 16, w.w + 32, w.h + 32, 6); x.fill();
  x.fillStyle = lg(x, 0, w.y, 0, w.y + w.h, [[0, s0], [1, s1]]); x.fillRect(w.x, w.y, w.w, w.h);
  x.save(); x.beginPath(); x.rect(w.x, w.y, w.w, w.h); x.clip();
  if ((w.sky || 'morning') !== 'night') {
    x.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [cx, cy, s] of [[0.25, 0.25, 1], [0.7, 0.18, 0.8], [0.55, 0.4, 0.6]]) {
      const X = w.x + w.w * cx, Y = w.y + w.h * cy, R = 26 * s * (w.w / 300);
      x.beginPath(); x.arc(X, Y, R, 0, TAU); x.arc(X + R, Y + 6, R * 0.8, 0, TAU); x.arc(X - R, Y + 8, R * 0.7, 0, TAU); x.fill();
    }
  } else {
    const r = mulberry(3); x.fillStyle = '#fff8d0';
    for (let i = 0; i < 30; i++) { x.globalAlpha = 0.4 + r() * 0.6; x.fillRect(w.x + r() * w.w, w.y + r() * w.h * 0.6, 2, 2); }
    x.globalAlpha = 1;
  }
  if (w.street !== false) {                            // a row of rooftops opposite (2006 suburb)
    const r = mulberry(9), base = w.y + w.h;
    let hx = w.x - 20;
    while (hx < w.x + w.w + 20) {
      const hw = 90 + r() * 70, hh = w.h * (0.28 + r() * 0.12), col = (w.sky === 'night') ? '#232a4a' : mix('#b98d6e', s0, 0.35);
      x.fillStyle = col; x.fillRect(hx, base - hh, hw, hh);
      poly(x, [[hx - 8, base - hh], [hx + hw / 2, base - hh - 40], [hx + hw + 8, base - hh]]); x.fillStyle = shade(col, -0.25); x.fill();
      x.fillStyle = (w.sky === 'night') ? '#ffd27a' : 'rgba(255,255,255,0.35)';
      x.fillRect(hx + hw * 0.25, base - hh * 0.7, 14, 16); x.fillRect(hx + hw * 0.6, base - hh * 0.7, 14, 16);
      hx += hw + 14;
    }
  }
  x.restore();
  // frame + mullions
  x.strokeStyle = '#f4efe6'; x.lineWidth = 14; x.strokeRect(w.x, w.y, w.w, w.h);
  x.lineWidth = 9; x.beginPath(); x.moveTo(w.x + w.w / 2, w.y); x.lineTo(w.x + w.w / 2, w.y + w.h); x.moveTo(w.x, w.y + w.h * 0.45); x.lineTo(w.x + w.w, w.y + w.h * 0.45); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,0.15)'; x.lineWidth = 2; x.strokeRect(w.x + 7, w.y + 7, w.w - 14, w.h - 14);
  // sill
  x.fillStyle = '#f7f1e6'; x.fillRect(w.x - 30, w.y + w.h + 8, w.w + 60, 16);
  x.fillStyle = 'rgba(40,25,15,0.25)'; x.fillRect(w.x - 30, w.y + w.h + 24, w.w + 60, 8);
  // glass sheen
  x.globalAlpha = 0.18; x.fillStyle = '#fff'; poly(x, [[w.x + w.w * 0.1, w.y + w.h], [w.x + w.w * 0.3, w.y], [w.x + w.w * 0.42, w.y], [w.x + w.w * 0.22, w.y + w.h]]); x.fill();
  x.restore();
}
function lightShaft(x, w, g) {
  x.save(); x.globalCompositeOperation = 'screen';
  const fy = g.b.y1 + 130, spread = 1.7;
  const p = [[w.x, w.y], [w.x + w.w, w.y], [w.x + w.w + (w.w * spread - w.w) / 2 + 120, fy + 140], [w.x - (w.w * spread - w.w) / 2 + 40, fy + 140]];
  poly(x, p); x.fillStyle = lg(x, 0, w.y, 0, fy + 140, [[0, 'rgba(255,226,170,0.22)'], [1, 'rgba(255,226,170,0)']]); x.fill();
  // floor patch
  x.globalAlpha = 0.55; x.fillStyle = rg(x, w.x + w.w / 2 + 60, fy + 60, 0, w.w * 0.9, [[0, 'rgba(255,220,160,0.6)'], [1, 'rgba(255,220,160,0)']]);
  x.save(); x.translate(w.x + w.w / 2 + 60, fy + 60); x.scale(1, 0.32); x.beginPath(); x.arc(0, 0, w.w * 0.9, 0, TAU); x.restore(); x.fill();
  x.restore();
}
// draw a baked room with a camera; blur > 0 gives the depth-of-field background (cached)
function drawRoom(ctx, spec, cam, blur = 0) {
  let c = bakeRoom(spec);
  if (blur > 0) c = blurred('room|' + spec.key, c, blur);
  withCam(ctx, cam, (x) => x.drawImage(c, -RM, -RM));
}

// ---------------------------------------------------------------- pebble people v2 (STYLE §3)
// o: { x, y (feet), s, col, iris, acc: ['bun','glasses','cap','ponytail','drawstrings','buttons'], face, look:{x,y},
//      T (global time for blink/breath), seed, sq (squash/stretch, 1 = rest), lean, arms: {l:[dx,dy], r:[dx,dy]} hand
//      targets relative to the shoulders, seated, legs: 'jeans'|'skirt'|..., talk: true (animate mouth), lids, back }
const FACES = {
  neutral: { b: [0.0, 0.0, 0], m: 'smile', e: 1 },
  happy: { b: [-0.12, 0.12, 6], m: 'grin', e: 1 },
  laugh: { b: [-0.15, 0.15, 8], m: 'laugh', e: 1, closed: true },
  surprised: { b: [-0.05, 0.05, 18], m: 'o', e: 1.15 },
  shocked: { b: [-0.08, 0.08, 24], m: 'O', e: 1.22 },
  worried: { b: [0.32, -0.32, 6], m: 'sad', e: 1.0 },
  sad: { b: [0.38, -0.38, 2], m: 'sad', e: 0.95, lids: 0.25 },
  tender: { b: [0.18, -0.18, 2], m: 'smile', e: 0.95, lids: 0.32 },
  smug: { b: [-0.2, 0.15, 4], m: 'smirk', e: 1, lids: 0.25, asym: true },
  confused: { b: [0.25, 0.2, 8], m: 'flat', e: 1, asym: true },
  determined: { b: [-0.3, 0.3, -4], m: 'flat', e: 1, lids: 0.15 },
  sleepy: { b: [0.05, -0.05, -2], m: 'flat', e: 1, lids: 0.7 },
  asleep: { b: [0.05, -0.05, -4], m: 'flat', e: 1, closed: true },
  talk: { b: [-0.05, 0.05, 4], m: 'talk', e: 1 },
};
function blinkAmt(T, seed) {                     // 0 = open, 1 = shut; a blink every 3-5 s
  const per = 3.2 + hash(seed) * 1.8, ph = ((T + hash(seed + 3) * per) % per);
  return ph < 0.14 ? Math.sin(ph / 0.14 * Math.PI) : 0;
}
function crescent(R0, S, col, dx, dy, blurK) {      // soft crescent: circle minus an offset circle, blurred
  const a = mkCanvas(S, S), x = a.getContext('2d'), c = S / 2;
  x.fillStyle = col; x.beginPath(); x.arc(c, c, R0, 0, TAU); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(c + dx * R0, c + dy * R0, R0 * 0.97, 0, TAU); x.fill();
  const b = mkCanvas(S, S), y = b.getContext('2d'); y.filter = `blur(${Math.max(1, R0 * blurK)}px)`; y.drawImage(a, 0, 0); y.filter = 'none';
  return b;
}
function headSprite(R0) {
  const S = Math.ceil(R0 * 2 + 8);
  return cached('head|' + R0, S, S, (x) => {
    const c = S / 2;
    x.fillStyle = rg(x, c - R0 * 0.35, c - R0 * 0.4, R0 * 0.05, R0 * 1.15, [[0, '#3a3a40'], [0.45, '#151518'], [1, '#040405']]);
    x.beginPath(); x.arc(c, c, R0, 0, TAU); x.fill();
    x.save(); x.beginPath(); x.arc(c, c, R0, 0, TAU); x.clip();
    x.globalCompositeOperation = 'screen';
    x.globalAlpha = 0.62; x.drawImage(crescent(R0, S, 'rgb(255,165,85)', -0.12, 0.05, 0.045), 0, 0);
    x.globalAlpha = 0.32; x.drawImage(crescent(R0, S, 'rgb(110,150,255)', 0.1, -0.1, 0.045), 0, 0);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.fillStyle = rg(x, c - R0 * 0.42, c - R0 * 0.5, 0, R0 * 0.55, [[0, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]);
    x.save(); x.translate(c - R0 * 0.42, c - R0 * 0.5); x.rotate(-0.6); x.scale(1, 0.62); x.beginPath(); x.arc(0, 0, R0 * 0.55, 0, TAU); x.restore(); x.fill();
    x.restore();
    x.fillStyle = 'rgba(255,255,255,0.85)'; ellipse(x, c - R0 * 0.5, c - R0 * 0.58, R0 * 0.09, R0 * 0.055, -0.6); x.fill();
  });
}
function head(ctx, hx, hy, R, o) {
  // hair behind (bun / ponytail)
  const acc = o.acc || [];
  if (acc.includes('ponytail')) {
    ctx.save(); ctx.fillStyle = lg(ctx, hx + R * 0.6, hy - R * 0.5, hx + R * 1.5, hy + R * 0.6, [[0, '#4a2e1f'], [1, '#2b1a11']]);
    ctx.beginPath(); ctx.moveTo(hx + R * 0.55, hy - R * 0.75);
    ctx.bezierCurveTo(hx + R * 1.5, hy - R * 0.7, hx + R * 1.45, hy + R * 0.4, hx + R * 1.15, hy + R * 0.95);
    ctx.bezierCurveTo(hx + R * 1.05, hy + R * 0.4, hx + R * 0.95, hy - R * 0.1, hx + R * 0.6, hy - R * 0.35); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,150,0.25)'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(hx + R * 0.9, hy - R * 0.6); ctx.quadraticCurveTo(hx + R * 1.3, hy - R * 0.2, hx + R * 1.15, hy + R * 0.6); ctx.stroke();
    ctx.restore();
  }
  // sphere (cached sprite: soft warm rim right, cool bounce lower-left, key highlight, specular dot)
  const m = ctx.getTransform(), eff = R * Math.hypot(m.a, m.b);
  const R0 = eff <= 60 ? 64 : eff <= 120 ? 128 : eff <= 240 ? 256 : 400;
  const spr = headSprite(R0), k = R / R0;
  ctx.save(); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(spr, hx - spr.width / 2 * k, hy - spr.height / 2 * k, spr.width * k, spr.height * k);
  ctx.restore();
  // bun on top
  if (acc.includes('bun')) {
    ctx.save();
    // silver hair cap over the top of the head
    ctx.fillStyle = lg(ctx, hx - R, hy - R, hx + R, hy - R * 0.3, [[0, '#f4f1ec'], [0.6, '#d9d4cc'], [1, '#b3ada4']]);
    ctx.beginPath(); ctx.arc(hx, hy, R * 1.02, Math.PI * 1.04, Math.PI * 1.96); ctx.arc(hx, hy + R * 0.16, R * 0.9, Math.PI * 1.93, Math.PI * 1.07, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,130,120,0.55)'; ctx.lineWidth = R * 0.022;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(hx + k * R * 0.2, hy - R * 0.97); ctx.quadraticCurveTo(hx + k * R * 0.32, hy - R * 0.85, hx + k * R * 0.42, hy - R * 0.72); ctx.stroke(); }
    const bx = hx + R * 0.04, by = hy - R * 1.0, br = R * 0.3;
    ctx.fillStyle = rg(ctx, bx - br * 0.4, by - br * 0.4, br * 0.1, br * 1.1, [[0, '#ffffff'], [0.6, '#e2ddd5'], [1, '#aaa49b']]);
    ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(140,130,120,0.6)'; ctx.lineWidth = R * 0.022;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(bx, by, br * (0.3 + k * 0.22), -2.6 + k * 0.5, -0.5 + k * 0.4); ctx.stroke(); }
    ctx.restore();
  }
  if (acc.includes('cap')) {                       // backwards cap
    ctx.save(); const cc = o.capCol || '#E0A93A';
    ctx.fillStyle = lg(ctx, hx - R, hy - R, hx + R, hy - R * 0.2, [[0, shade(cc, 0.15)], [1, shade(cc, -0.2)]]);
    ctx.beginPath(); ctx.arc(hx, hy - R * 0.08, R * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(cc, -0.3); rr(ctx, hx + R * 0.55, hy - R * 0.42, R * 0.62, R * 0.2, R * 0.08); ctx.fill();   // peak to the back
    ctx.fillStyle = shade(cc, 0.3); ctx.beginPath(); ctx.arc(hx, hy - R * 1.08, R * 0.08, 0, TAU); ctx.fill();
    ctx.restore();
  }
  face(ctx, hx, hy, R, o);
}
function face(ctx, hx, hy, R, o) {
  if (o.back) return;
  const F = FACES[o.face || 'neutral'] || FACES.neutral, T = o.T || 0, seed = o.seed || 1;
  const look = o.look || { x: 0, y: 0 }, turn = o.turn || 0;
  const ex = R * 0.36, ey = hy - R * 0.05, erx = R * 0.27 * F.e, ery = R * 0.34 * F.e;
  const shut = F.closed ? 1 : Math.max(blinkAmt(T, seed), o.lids ?? F.lids ?? 0);
  for (const side of [-1, 1]) {
    const cx = hx + side * ex + turn * R * 0.18, cy = ey;
    if (F.closed) {                                  // happy closed eyes ^ ^
      ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy + ery * 0.25, erx * 0.75, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.restore();
    } else {
      ctx.save(); ellipse(ctx, cx, cy, erx, ery); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
      const ix = cx + look.x * erx * 0.42 + turn * erx * 0.3, iy = cy + look.y * ery * 0.35 + ery * 0.08, ir = erx * 0.62;
      ctx.fillStyle = rg(ctx, ix, iy - ir * 0.3, ir * 0.2, ir, [[0, shade(o.iris || '#6b4a2b', 0.25)], [0.75, o.iris || '#6b4a2b'], [1, shade(o.iris || '#6b4a2b', -0.45)]]);
      ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0a0a0c'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.48, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix + ir * 0.32, iy - ir * 0.36, ir * 0.24, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(ix - ir * 0.3, iy + ir * 0.3, ir * 0.1, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      // lids (same black as the head)
      if (shut > 0.01) { ctx.fillStyle = '#0d0d10'; ctx.fillRect(cx - erx - 2, cy - ery - 2, erx * 2 + 4, (ery * 2 + 4) * shut); }
      ctx.restore();
    }
    // brows
    const [bl, br, raise] = F.b, ang = side < 0 ? bl : br;
    const by = cy - ery - R * 0.13 - raise * R / 85 + (o.browY || 0);
    ctx.save(); ctx.translate(cx + side * R * 0.02, by); ctx.rotate(-ang * side);
    ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = R * 0.11;
    ctx.beginPath(); ctx.moveTo(-erx * 0.85, 2); ctx.quadraticCurveTo(0, -R * 0.06, erx * 0.85, 2); ctx.stroke(); ctx.restore();
  }
  if (o.acc && o.acc.includes('glasses')) {
    ctx.save(); ctx.strokeStyle = '#d8b36a'; ctx.lineWidth = R * 0.045;
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + side * ex + turn * R * 0.18, ey, erx * 1.25, 0, TAU); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(hx - ex + erx * 1.25 + turn * R * 0.18, ey - 2); ctx.quadraticCurveTo(hx + turn * R * 0.18, ey - R * 0.08, hx + ex - erx * 1.25 + turn * R * 0.18, ey - 2); ctx.stroke();
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; ellipse(ctx, hx - ex - erx * 0.4, ey - ery * 0.5, erx * 0.35, ery * 0.12, -0.5); ctx.fill();
    ctx.restore();
  }
  // mouth
  const mx = hx + turn * R * 0.2, my = hy + R * 0.42, mw = R * 0.22;
  let m = F.m; if (o.talk) m = (Math.sin(T * 17 + seed) + Math.sin(T * 11.3)) > 0.2 ? 'talkO' : 'talkC';
  ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = R * 0.07;
  if (m === 'smile') { ctx.beginPath(); ctx.arc(mx, my - mw * 0.6, mw, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  else if (m === 'grin' || m === 'laugh') { ctx.beginPath(); ctx.moveTo(mx - mw * 1.1, my - mw * 0.2); ctx.quadraticCurveTo(mx, my - mw * 0.35, mx + mw * 1.1, my - mw * 0.2); ctx.quadraticCurveTo(mx + mw * 0.9, my + mw * (m === 'laugh' ? 1.4 : 1.05), mx, my + mw * (m === 'laugh' ? 1.5 : 1.1)); ctx.quadraticCurveTo(mx - mw * 0.9, my + mw * (m === 'laugh' ? 1.4 : 1.05), mx - mw * 1.1, my - mw * 0.2); ctx.fill(); }
  else if (m === 'o') { ellipse(ctx, mx, my + mw * 0.2, mw * 0.42, mw * 0.55); ctx.fill(); }
  else if (m === 'O') { ellipse(ctx, mx, my + mw * 0.35, mw * 0.62, mw * 0.85); ctx.fill(); }
  else if (m === 'sad') { ctx.beginPath(); ctx.arc(mx, my + mw * 0.9, mw * 0.85, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke(); }
  else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - mw * 0.7, my + mw * 0.1); ctx.quadraticCurveTo(mx + mw * 0.2, my + mw * 0.35, mx + mw * 0.9, my - mw * 0.25); ctx.stroke(); }
  else if (m === 'flat') { ctx.beginPath(); ctx.moveTo(mx - mw * 0.6, my + mw * 0.15); ctx.lineTo(mx + mw * 0.6, my + mw * 0.15); ctx.stroke(); }
  else if (m === 'talkO') { ellipse(ctx, mx, my + mw * 0.2, mw * 0.55, mw * 0.5); ctx.fill(); }
  else if (m === 'talkC') { ellipse(ctx, mx, my + mw * 0.15, mw * 0.6, mw * 0.2); ctx.fill(); }
  if (o.braces && (m === 'grin' || m === 'laugh')) {           // train-track braces across the grin
    const y = my + mw * 0.32; ctx.strokeStyle = '#8f98a6'; ctx.lineWidth = R * 0.028; ctx.beginPath(); ctx.moveTo(mx - mw * 0.95, y - mw * 0.08); ctx.quadraticCurveTo(mx, y + mw * 0.12, mx + mw * 0.95, y - mw * 0.08); ctx.stroke();
    ctx.fillStyle = '#b8c0cc'; for (let k = -3; k <= 3; k++) { const bx = mx + k * mw * 0.27, by = y + mw * 0.06 * (1 - (k / 3.5) ** 2) - mw * 0.03; ctx.fillRect(bx - R * 0.022, by - R * 0.022, R * 0.044, R * 0.044); }
  }
  ctx.restore();
}
// mitten hand
function hand(ctx, x, y, r) {
  ctx.save(); ctx.fillStyle = rg(ctx, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.1, [[0, '#3a3a40'], [1, '#060607']]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, x - r * 0.35, y - r * 0.45, r * 0.25, r * 0.14, -0.6); ctx.fill(); ctx.restore();
}
function arm(ctx, sx, sy, hx, hy, w, col, bend = 1) {
  const mx = (sx + hx) / 2 + (hy - sy) * 0.12 * bend, my = (sy + hy) / 2 - (hx - sx) * 0.12 * bend + 10;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = w + 4;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
  ctx.strokeStyle = shade(col, 0.18); ctx.lineWidth = w * 0.3; ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.moveTo(sx - w * 0.15, sy - w * 0.1); ctx.quadraticCurveTo(mx - w * 0.15, my - w * 0.15, hx - w * 0.1, hy - w * 0.2); ctx.stroke();
  ctx.restore();
}
const ARMS = {          // hand targets relative to each shoulder, at s = 1
  down: { l: [-14, 118], r: [14, 118] }, hips: { l: [-48, 70], r: [48, 70] }, up: { l: [-60, -110], r: [60, -110] },
  wave: { l: [-14, 118], r: [70, -95] }, hug: { l: [70, 40], r: [-70, 40] }, table: { l: [20, 70], r: [-10, 75] },
  point: { l: [-14, 118], r: [120, -20] }, shrug: { l: [-80, 0], r: [80, 0] }, think: { l: [-14, 118], r: [-30, -62] },
  hold: { l: [30, 60], r: [-30, 60] }, cheer: { l: [-55, -120], r: [55, -120] },
};
function person(ctx, o) {
  const s = o.s ?? 1, T = o.T || 0, seed = o.seed || 1;
  const breath = Math.sin(T * 2.1 + seed) * 0.012;
  const sq = (o.sq ?? 1) * (1 + breath);
  ctx.save();
  ctx.translate(o.x, o.y);
  if (!o.noShadow) contactShadow(ctx, 0, 0, 105 * s, 20 * s, 0.4);
  ctx.scale(s / Math.sqrt(sq), s * sq);
  if (o.lean) ctx.rotate(o.lean);
  const col = o.col || PAL.you, acc = o.acc || [];
  // legs + shoes
  if (!o.seated) {
    const lc = o.legCol || '#3d4b66';
    for (const side of [-1, 1]) {
      const sw = o.walk !== undefined ? Math.sin(o.walk + (side > 0 ? Math.PI : 0)) * 0.45 : 0;
      ctx.save(); ctx.translate(side * 34, -92); ctx.rotate(sw);
      ctx.fillStyle = lc; rr(ctx, -20, 0, 40, 86, 18); ctx.fill();
      ctx.fillStyle = shade(lc, -0.25); ctx.fillRect(-20, 0, 40, 12);
      ctx.fillStyle = o.shoeCol || '#f2ede4'; ellipse(ctx, side * 4 + (o.dir || 1) * 6, 84, 30, 15); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, side * 4 + (o.dir || 1) * 6, 90, 28, 6); ctx.fill();
      ctx.restore();
    }
  }
  // arms behind the body for some poses are drawn after; shoulders
  const shL = [-70, -228], shR = [70, -228];
  const pose = typeof o.arms === 'string' ? ARMS[o.arms] : (o.arms || ARMS.down);
  // body: rounded hoodie/jumper
  const bt = -258, bb = -78;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-62, bt); ctx.quadraticCurveTo(-92, bt + 6, -96, bt + 60); ctx.lineTo(-100, bb - 18); ctx.quadraticCurveTo(-100, bb, -80, bb);
  ctx.lineTo(80, bb); ctx.quadraticCurveTo(100, bb, 100, bb - 18); ctx.lineTo(96, bt + 60); ctx.quadraticCurveTo(92, bt + 6, 62, bt); ctx.closePath();
  ctx.fillStyle = lg(ctx, -100, bt, 100, bb, [[0, shade(col, 0.12)], [0.55, col], [1, shade(col, -0.28)]]); ctx.fill();
  ctx.clip();
  // fabric folds
  ctx.strokeStyle = shade(col, -0.3); ctx.lineWidth = 4; ctx.globalAlpha = 0.55; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, bb - 10); ctx.quadraticCurveTo(-52, bb - 40, -64, bb - 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(48, bb - 6); ctx.quadraticCurveTo(58, bb - 30, 50, bb - 48); ctx.stroke();
  ctx.globalAlpha = 1;
  // hem band
  ctx.fillStyle = shade(col, -0.18); ctx.fillRect(-110, bb - 16, 220, 16);
  if (acc.includes('buttons')) {          // cardigan: V-neck blouse + buttons
    ctx.fillStyle = '#F4ECDD'; poly(ctx, [[-30, bt - 4], [30, bt - 4], [0, bt + 70]]); ctx.fill();
    ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, bt - 2); ctx.lineTo(0, bt + 72); ctx.lineTo(30, bt - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, bt + 72); ctx.lineTo(0, bb); ctx.stroke();
    ctx.fillStyle = '#efe6d2'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-9, bt + 92 + k * 28, 5.5, 0, TAU); ctx.fill(); }
  } else if (acc.includes('jumper')) {
    ctx.fillStyle = shade(col, -0.15); ctx.beginPath(); ctx.ellipse(0, bt + 2, 44, 16, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = shade(col, -0.3); ctx.lineWidth = 2; for (let k = -40; k <= 40; k += 8) { ctx.beginPath(); ctx.moveTo(k, bb - 16); ctx.lineTo(k, bb); ctx.stroke(); }
  } else {                                 // hoodie: pocket + drawstrings
    ctx.strokeStyle = shade(col, -0.28); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-52, bb - 16); ctx.lineTo(-40, bb - 62); ctx.lineTo(40, bb - 62); ctx.lineTo(52, bb - 16); ctx.stroke();
    if (acc.includes('drawstrings') || !acc.includes('nostrings')) {
      ctx.strokeStyle = '#f6f1ea'; ctx.lineWidth = 5;
      for (const sx of [-16, 16]) { ctx.beginPath(); ctx.moveTo(sx, bt + 4); ctx.quadraticCurveTo(sx + sx * 0.2, bt + 40, sx * 0.8, bt + 62); ctx.stroke(); ctx.fillStyle = '#f6f1ea'; ctx.beginPath(); ctx.arc(sx * 0.8, bt + 64, 5, 0, TAU); ctx.fill(); }
    }
  }
  ctx.restore();
  // hood behind the neck
  if (!acc.includes('buttons') && !acc.includes('jumper')) {
    ctx.fillStyle = shade(col, -0.22); ellipse(ctx, 0, bt + 4, 78, 22); ctx.fill();
  }
  // head
  const R = 84, hy = -352 + (o.headDy || 0);
  ctx.save(); if (o.headTilt) { ctx.translate(0, hy + R); ctx.rotate(o.headTilt); ctx.translate(0, -(hy + R)); }
  head(ctx, (o.headDx || 0), hy, R, o);
  ctx.restore();
  // arms + hands in front
  const aw = 34;
  for (const [sh, tgt, side] of [[shL, pose.l, -1], [shR, pose.r, 1]]) {
    const hx = sh[0] + tgt[0], hyy = sh[1] + tgt[1];
    arm(ctx, sh[0], sh[1] + 12, hx, hyy, aw, col, side * (tgt[1] < 0 ? -1 : 1));
    if (!o.noHands) hand(ctx, hx, hyy + 6, 22);
  }
  ctx.restore();
}
// head-only close-up (wide-lens reaction shot): head fills the frame, slight fisheye via scale
function closeUp(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y);
  const s = o.s || 4; ctx.scale(s, s * 0.98);
  // shoulders
  const col = o.col || PAL.you;
  ctx.fillStyle = lg(ctx, -150, 40, 150, 160, [[0, shade(col, 0.1)], [1, shade(col, -0.3)]]);
  ctx.beginPath(); ctx.ellipse(0, 150, 160, 90, 0, Math.PI, 0); ctx.fill();
  if (!(o.acc || []).includes('buttons') && !(o.acc || []).includes('jumper')) { ctx.fillStyle = shade(col, -0.22); ellipse(ctx, 0, 70, 86, 26); ctx.fill(); }
  else if ((o.acc || []).includes('buttons')) { ctx.fillStyle = '#F4ECDD'; poly(ctx, [[-28, 66], [28, 66], [0, 140]]); ctx.fill(); }
  head(ctx, 0, 0, 84, o);
  ctx.restore();
}

// ---------------------------------------------------------------- scrapbook layer (STYLE §4)
function paperFill(x, w, h, seed = 1, base = PAL.paper) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  speckle(x, 0, 0, w, h, Math.floor(w * h / 60), '#8a6a40', 0.08, seed, 1.6);
  x.fillStyle = lg(x, 0, 0, w, h, [[0, 'rgba(255,255,255,0.25)'], [1, 'rgba(120,90,50,0.12)']]); x.fillRect(0, 0, w, h);
}
// luggage tag on a string. p: 0..1 appear progress. kind: time | fact | problem | money
function tag(ctx, x, y, text, kind = 'fact', p = 1, opt = {}) {
  if (p <= 0) return;
  ctx.save();
  ctx.font = `800 ${opt.size || 30}px Montserrat`;
  const tw = ctx.measureText(text.toUpperCase()).width, w = tw + 92, h = (opt.size || 30) * 1.9;
  const swing = (1 - E.out2(clamp(p * 1.4))) * 0.35 * Math.cos(p * 9);
  const sc = E.outBack(clamp(p * 1.6));
  if (opt.to) {                                       // string to the object
    ctx.strokeStyle = 'rgba(60,40,25,0.8)'; ctx.lineWidth = 2.2; ctx.globalAlpha = clamp(p * 3);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + opt.to.x) / 2, Math.max(y, opt.to.y) + 30, opt.to.x, opt.to.y); ctx.stroke();
    ctx.fillStyle = 'rgba(60,40,25,0.8)'; ctx.beginPath(); ctx.arc(opt.to.x, opt.to.y, 4, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.translate(x, y); ctx.rotate((opt.rot ?? -0.04) + swing); ctx.scale(sc, sc);
  const spr = cached('tag|' + text + '|' + kind + '|' + (opt.size || 30), w + 20, h + 20, (c) => {
    c.translate(10, 10);
    const cut = h * 0.32;
    poly(c, [[cut, 0], [w, 0], [w, h], [cut, h], [0, h - cut], [0, cut]]);
    c.save(); c.clip(); paperFill(c, w, h, strHash(text) % 97); c.fillStyle = TAGCOL[kind] || kind; c.fillRect(0, 0, 30, h); c.restore();
    c.strokeStyle = 'rgba(90,60,30,0.35)'; c.lineWidth = 2; poly(c, [[cut, 0], [w, 0], [w, h], [cut, h], [0, h - cut], [0, cut]]); c.stroke();
    // eyelet
    c.fillStyle = '#d9c9a5'; c.beginPath(); c.arc(16, h / 2, 10, 0, TAU); c.fill();
    c.fillStyle = '#3b2a1c'; c.beginPath(); c.arc(16, h / 2, 5.5, 0, TAU); c.fill();
    c.font = `800 ${opt.size || 30}px Montserrat`; c.fillStyle = PAL.ink; c.textBaseline = 'middle';
    c.fillText(text.toUpperCase(), 52, h / 2 + 2);
  });
  ctx.shadowColor = 'rgba(40,20,5,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  ctx.drawImage(spr, -26, -h / 2 - 10);
  ctx.restore();
}
// speaker tag above captions (engine calls window.speakerTag)
function speakerTag(ctx, x, y, label, col, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = E.outBack(clamp(p)); ctx.scale(sc, sc); ctx.rotate(-0.035);
  ctx.font = '800 22px Montserrat'; const tw = ctx.measureText(label).width, w = tw + 48, h = 38, cut = 12;
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  poly(ctx, [[cut, -h / 2], [w, -h / 2], [w, h / 2], [cut, h / 2], [0, h / 2 - cut], [0, -h / 2 + cut]]); ctx.fillStyle = col; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(13, 0, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, 28, 1);
  ctx.restore();
}
window.speakerTag = speakerTag;

// counter plate with flip digits, top right. fields: [{label, value}], prev: previous values, fp: flip progress 0..1
function plate(ctx, x, y, fields, prev, fp = 1, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = E.outBack(clamp(p)); ctx.scale(sc, sc);
  const cw = 34, ch = 50, gap = 4, pad = 16;
  const widths = fields.map(f => Math.max(String(f.value).length * (cw + gap) - gap, 60));
  const w = widths.reduce((a, b) => a + b, 0) + pad * 2 + (fields.length - 1) * 34, h = 104;
  ctx.translate(-w, 0);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rr(ctx, 0, 0, w, h, 14); ctx.fillStyle = lg(ctx, 0, 0, w, h, [[0, '#e8c77a'], [0.5, '#b8873e'], [1, '#e2bd6a']]); ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, 5, 5, w - 10, h - 10, 10); ctx.fillStyle = lg(ctx, 0, 0, 0, h, [[0, '#3a2a1e'], [1, '#22170f']]); ctx.fill();
  ctx.fillStyle = '#d6b066'; for (const [rx, ry] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) { ctx.beginPath(); ctx.arc(rx, ry, 3, 0, TAU); ctx.fill(); }
  let fx = pad;
  fields.forEach((f, i) => {
    ctx.font = '700 14px Montserrat'; ctx.fillStyle = '#d9b46a'; ctx.textBaseline = 'alphabetic'; ctx.fillText(f.label, fx, 26);
    const val = String(f.value), old = String(prev && prev[i] !== undefined ? prev[i] : f.value).padStart(val.length, ' ');
    for (let k = 0; k < val.length; k++) flipChar(ctx, fx + k * (cw + gap), 36, cw, ch, val[k], old[k], val[k] === old[k] ? 1 : clamp(fp * 1.4 - k * 0.12));
    fx += widths[i] + 34;
    if (i < fields.length - 1) { ctx.fillStyle = '#d9b46a'; ctx.beginPath(); ctx.arc(fx - 17, 61, 3.5, 0, TAU); ctx.fill(); }
  });
  ctx.restore();
}
function flipChar(ctx, x, y, w, h, ch, old, p) {
  const card = (c, top, bottom) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, top ? y : y + h / 2, w, h / 2); ctx.clip();
    rr(ctx, x, y, w, h, 5); ctx.fillStyle = '#F1E4C8'; ctx.fill();
    ctx.font = '800 36px Montserrat'; ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c, x + w / 2, y + h / 2 + 2);
    ctx.restore();
  };
  card(ch, true, false); card(p >= 1 ? ch : old, false, true);
  if (p < 1) {
    ctx.save();
    if (p < 0.5) {                     // old top half folding down
      const k = 1 - p * 2; ctx.translate(0, y + h / 2); ctx.scale(1, k); ctx.translate(0, -(y + h / 2));
      ctx.beginPath(); ctx.rect(x, y, w, h / 2); ctx.clip(); rr(ctx, x, y, w, h, 5); ctx.fillStyle = shade('#F1E4C8', -0.15 * (1 - k)); ctx.fill();
      ctx.font = '800 36px Montserrat'; ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(old, x + w / 2, y + h / 2 + 2);
    } else {                           // new bottom half landing
      const k = (p - 0.5) * 2; ctx.translate(0, y + h / 2); ctx.scale(1, k); ctx.translate(0, -(y + h / 2));
      ctx.beginPath(); ctx.rect(x, y + h / 2, w, h / 2); ctx.clip(); rr(ctx, x, y, w, h, 5); ctx.fillStyle = shade('#F1E4C8', -0.15 * (1 - k)); ctx.fill();
      ctx.font = '800 36px Montserrat'; ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x + w / 2, y + h / 2 + 2);
    }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y + h / 2 - 1, w, 2);
}
// time-skip strip: calendar pages tearing off one by one. labels: ['DEC 2006', 'JUL 2007'], p: 0..1
function timeSkip(ctx, x, y, labels, p) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.translate(x, y);
  const n = labels.length, pw = 132, ph = 112;
  const appear = E.outBack(clamp(p / 0.12)), leave = clamp((p - 0.88) / 0.12);
  ctx.globalAlpha = 1 - leave; ctx.scale(appear, appear);
  for (let i = n - 1; i >= 0; i--) {
    const tear = clamp((p - 0.15 - i * (0.7 / Math.max(1, n - 1)) ) / 0.14);
    if (i < n - 1 && tear >= 1) continue;
    ctx.save();
    if (i < n - 1 && tear > 0) { ctx.translate(-pw / 2 + tear * 160, tear * tear * 260); ctx.rotate(tear * 0.9); ctx.globalAlpha *= 1 - tear; ctx.translate(pw / 2, 0); }
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    rr(ctx, -pw, 0, pw, ph, 6); ctx.fillStyle = PAL.paper; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = PAL.red; rr(ctx, -pw, 0, pw, 30, 6); ctx.fill(); ctx.fillRect(-pw, 18, pw, 12);
    ctx.fillStyle = '#5a4535'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(-pw + 18 + k * 24, 6, 3, 0, TAU); ctx.fill(); }
    const [a, b] = labels[i].split(' ');
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '800 17px Montserrat'; ctx.textBaseline = 'middle'; ctx.fillText(a, -pw / 2, 18);
    ctx.fillStyle = PAL.ink; ctx.font = '900 40px Montserrat'; ctx.fillText(b || '', -pw / 2, 72);
    ctx.restore();
  }
  ctx.restore();
}
// index-card Fact Card with a red pin and a REAL stamp. p: 0..1 (slides in), out: 0..1 (slides away)
function factCard(ctx, f, p, out = 0) {
  if (p <= 0 || out >= 1) return;
  const w = f.w || 600, h = f.h || 340;
  const tx = f.x ?? (W - w / 2 - 90), ty = f.y ?? 330;
  const e = E.outBack(clamp(p)), o = E.in3(clamp(out));
  const x = lerp(W + w, tx, e) + o * (w + 200), y = ty - o * 40;
  const spr = cached('fact|' + f.big + '|' + f.line, w + 40, h + 40, (c) => {
    c.translate(20, 20);
    paperFill(c, w, h, strHash(f.big) % 89, '#FBF6EA');
    c.strokeStyle = 'rgba(80,120,190,0.35)'; c.lineWidth = 1.5;
    for (let yy = 78; yy < h; yy += 34) { c.beginPath(); c.moveTo(0, yy); c.lineTo(w, yy); c.stroke(); }
    c.strokeStyle = 'rgba(210,70,60,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 62); c.lineTo(w, 62); c.stroke();
    c.fillStyle = PAL.ink; c.textBaseline = 'alphabetic';
    const bs = textFit(c, f.big, w - 70, '900 {s}px Montserrat', f.bigSize || 92); c.fillText(f.big, 34, 62 + bs * 0.95);
    c.font = '800 34px Nunito'; c.fillStyle = '#3a2a1c';
    const lines = wrapText(c, f.line, w - 70); lines.slice(0, 3).forEach((l, i) => c.fillText(l, 34, 62 + bs * 0.95 + 52 + i * 40));
    c.font = '500 18px Inter'; c.fillStyle = 'rgba(60,45,30,0.7)'; c.fillText(f.src || '', 34, h - 20);
  });
  ctx.save(); ctx.translate(x, y); ctx.rotate((f.rot ?? 0.035) + (1 - e) * 0.08);
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
  ctx.drawImage(spr, -w / 2 - 20, -h / 2 - 20);
  ctx.shadowColor = 'transparent';
  // REAL stamp
  const sp = clamp((p - 0.35) / 0.25);
  if (sp > 0) stamp(ctx, w / 2 - 92, -h / 2 + 58, f.stamp || 'REAL', sp, f.stampCol || PAL.green, 0.2, 0.8);
  // pin
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 6, -h / 2 + 16, 12, 6); ctx.fill();
  ctx.fillStyle = rg(ctx, -5, -h / 2 + 2, 2, 18, [[0, '#ff8a7a'], [1, '#a8261c']]); ctx.beginPath(); ctx.arc(0, -h / 2 + 8, 16, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-5, -h / 2 + 2, 4.5, 0, TAU); ctx.fill();
  ctx.restore();
}
// rubber stamp that thumps in. p: 0..1
function stamp(ctx, x, y, text, p, col = PAL.red, rot = -0.18, scale = 1) {
  if (p <= 0) return;
  const k = E.outExpo(clamp(p / 0.35)), sc = lerp(1.9, 1, k) * scale;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p / 0.12) * 0.9;
  const spr = cached('stamp|' + text + '|' + col, 420, 140, (c) => {
    c.font = '900 64px Montserrat'; const tw = Math.min(380, c.measureText(text).width);
    c.translate(210, 70); c.strokeStyle = col; c.lineWidth = 7; rr(c, -tw / 2 - 22, -46, tw + 44, 92, 10); c.stroke();
    c.lineWidth = 2.5; rr(c, -tw / 2 - 12, -36, tw + 24, 72, 6); c.stroke();
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 4, 380);
    c.globalCompositeOperation = 'destination-out'; const r = mulberry(strHash(text));
    for (let i = 0; i < 900; i++) { c.globalAlpha = r() * 0.8; c.fillRect(-210 + r() * 420, -70 + r() * 140, 1 + r() * 3, 1 + r() * 2); }
  });
  ctx.drawImage(spr, -210, -70); ctx.restore();
}
// hand-drawn red dashed ring that draws itself on. p: 0..1
function ring(ctx, x, y, rx, ry, p, col = PAL.red) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([18, 12]);
  ctx.beginPath(); const n = 64, end = Math.floor(n * 1.08 * E.out3(clamp(p)));
  for (let i = 0; i <= end; i++) { const a = -2.2 + i / n * TAU, wob = 1 + noise1(i * 0.4 + 3) * 0.04; const px = x + Math.cos(a) * rx * wob, py = y + Math.sin(a) * ry * wob; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
}
// wobbly speech bubble. tail: {x, y} point it aims at
function bubble(ctx, x, y, text, p, opt = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = `800 ${opt.size || 36}px Nunito`;
  const maxW = opt.maxW || 420, lines = wrapText(ctx, text, maxW), lh = (opt.size || 36) * 1.2;
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width)), w = tw + 64, h = lines.length * lh + 44;
  const sc = E.outBack2(clamp(p / 0.6));
  ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(opt.rot ?? -0.02);
  const pts = [], r = mulberry(strHash(text)), n = 28;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; const k = 1 + (r() - 0.5) * 0.05; pts.push([Math.cos(a) * (w / 2 + 14) * k, Math.sin(a) * (h / 2 + 10) * k]); }
  ctx.shadowColor = 'rgba(30,15,5,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([px, py], i) => { const [qx, qy] = pts[(i + 1) % n]; const mx = (px + qx) / 2, my = (py + qy) / 2; i ? ctx.quadraticCurveTo(px, py, mx, my) : ctx.moveTo(mx, my); }); ctx.closePath();
  ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
  if (opt.tail) {
    const tx = (opt.tail.x - x) / sc, ty = (opt.tail.y - y) / sc, ang = Math.atan2(ty, tx), bx = Math.cos(ang) * (w / 2) * 0.55, by = Math.sin(ang) * (h / 2) * 0.7;
    ctx.beginPath(); ctx.moveTo(bx - 18 * Math.sin(ang), by + 18 * Math.cos(ang)); ctx.quadraticCurveTo((bx + tx) / 2, (by + ty) / 2 - 10, tx * 0.85, ty * 0.85); ctx.lineTo(bx + 18 * Math.sin(ang), by - 18 * Math.cos(ang)); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.arc(bx, by, 22, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const shown = opt.type ? Math.floor(text.length * clamp(p * 1.4)) : text.length; let used = 0;
  lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown - used)); used += l.length + 1; ctx.fillText(s, 0, (i - (lines.length - 1) / 2) * lh + 2); });
  ctx.restore();
}
// polaroid with any picture inside. drawFn(x, w, h) draws the photo (clipped)
function polaroid(ctx, x, y, w, rot, drawFn, caption = '', key = null) {
  const h = w * 1.18, pw = w - 36, ph = pw;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#fbf8f1'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.rect(-pw / 2, -h / 2 + 18, pw, ph); ctx.clip(); ctx.translate(-pw / 2, -h / 2 + 18); drawFn(ctx, pw, ph); ctx.restore();
  if (caption) { ctx.font = `600 ${Math.round(w * 0.09)}px Caveat`; ctx.fillStyle = '#3b2b1d'; ctx.textAlign = 'center'; ctx.fillText(caption, 0, h / 2 - w * 0.07); }
  ctx.restore();
}
// round magnifier lens. drawFn(ctx) draws the world; the lens shows it zoomed around (fx, fy)
function lens(ctx, x, y, r, fx, fy, zoom, drawFn, p = 1) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.save(); ctx.rotate(0.75); ctx.fillStyle = lg(ctx, r, -12, r + 150, 12, [[0, '#6a4a2c'], [1, '#3e2a18']]); rr(ctx, r - 6, -16, 160, 32, 14); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.scale(zoom, zoom); ctx.translate(-fx, -fy); drawFn(ctx); ctx.restore();
  ctx.fillStyle = rg(ctx, -r * 0.4, -r * 0.4, 0, r, [[0, 'rgba(255,255,255,0.22)'], [0.5, 'rgba(255,255,255,0.04)'], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.lineWidth = 16; ctx.strokeStyle = lg(ctx, -r, -r, r, r, [[0, '#f3d58e'], [0.5, '#b07f35'], [1, '#e8c47a']]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(60,40,10,0.6)'; ctx.beginPath(); ctx.arc(0, 0, r - 8, 0, TAU); ctx.stroke();
  ctx.restore();
}
// dark blurred foreground object sliding past the lens (depth). kind: 'plant' | 'lamp' | 'chair'
function foreground(ctx, kind, x, y, s = 1) {
  const spr = cached('fg|' + kind, 700, 900, (c) => {
    c.translate(350, 900); c.fillStyle = '#1a120c';
    if (kind === 'plant') { for (let i = 0; i < 9; i++) { c.save(); c.rotate(-0.9 + i * 0.22); ellipse(c, 0, -360, 60, 260); c.fill(); c.restore(); } c.fillRect(-90, -140, 180, 140); }
    else if (kind === 'lamp') { c.fillRect(-12, -700, 24, 700); poly(c, [[-160, -700], [160, -700], [100, -880], [-100, -880]]); c.fill(); }
    else { rr(c, -220, -520, 440, 80, 30); c.fill(); c.fillRect(-200, -460, 30, 460); c.fillRect(170, -460, 30, 460); }
  });
  const bl = blurred('fg|' + kind, spr, 18);
  ctx.save(); ctx.globalAlpha = 0.92; ctx.drawImage(bl, x - 350 * s, y - 900 * s, 700 * s, 900 * s); ctx.restore();
}

// ---------------------------------------------------------------- global overlay schedule (plate, skips, fact cards)
// Episodes fill these: PLATE = { x, y, labels: ['YEAR', 'AGE'], keys: [{ t, vals: ['2006', '12'] }], show: [[t0, t1]] }
//                      SKIPS = [{ t, d, labels: ['DEC 2006', 'JUL 2007'] }]   FACTS = [{ s, e, big, line, src, ... }]
window.PLATE = null; window.SKIPS = []; window.FACTS = [];
window.OVERLAY = function (ctx, T) {
  const PL = window.PLATE;
  if (PL && (!PL.show || PL.show.some(([a, b]) => T >= a && T <= b))) {
    let cur = PL.keys[0], prev = null;
    for (const k of PL.keys) if (T >= k.t) { prev = cur; cur = k; }
    const fp = prev && prev !== cur ? Math.min(3, Math.max(0, (T - cur.t) / 0.45)) : 3;  // runs past 1 so long words finish flipping
    const app = PL.show ? Math.min(...PL.show.filter(([a, b]) => T >= a && T <= b).map(([a, b]) => Math.min((T - a) / 0.35, (b - T) / 0.25))) : 1;
    plate(ctx, PL.x ?? W - 46, PL.y ?? 40, PL.labels.map((l, i) => ({ label: l, value: cur.vals[i] })), prev ? prev.vals : null, fp, clamp(app));
  }
  for (const sk of window.SKIPS) if (T >= sk.t && T <= sk.t + sk.d) timeSkip(ctx, (PL && PL.x) ?? W - 46, ((PL && PL.y) ?? 40) + 124, sk.labels, (T - sk.t) / sk.d);
  for (const f of window.FACTS) if (T >= f.s && T <= f.e + 0.6) factCard(ctx, f, (T - f.s) / 0.55, (T - f.e) / 0.5);
};
