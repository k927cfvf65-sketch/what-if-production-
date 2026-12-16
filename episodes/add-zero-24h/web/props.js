// Props for "add a zero to anything for 24 hours" (copied from back-20-years and read-minds-24h, extended at the end). Generic designs only: no brands, logos or real products.
const W3 = await window.W3D_LOADED;
const { THREE, mat, glossBlack, tex, box, cyl, sph, at, shadowy } = W3;

const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: k <= 1 });
const planeM = (w, h, m) => shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), false, true);
// a canvas texture we can redraw (screens, pages): returns { tex, draw(key, fn) } — redraws only when key changes
export function liveTex(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let last = null;
  return { tex: t, canvas: c, draw(key, fn) { if (key === last) return; last = key; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); fn(x, w, h); t.needsUpdate = true; } };
}
function lined(x, w, h, seed = 1) {
  x.fillStyle = '#fbf6e9'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 2500, '#8a7a5a', 0.05, seed, 1.5);
  x.strokeStyle = 'rgba(80,120,190,0.35)'; x.lineWidth = 2; for (let y = 120; y < h - 20; y += 44) { x.beginPath(); x.moveTo(20, y); x.lineTo(w - 20, y); x.stroke(); }
  x.strokeStyle = 'rgba(210,70,60,0.5)'; x.beginPath(); x.moveTo(70, 0); x.lineTo(70, h); x.stroke();
}
const hand = (x, s, px, py, size = 40, col = '#1f3f8a', rot = -0.02) => { x.save(); x.translate(px, py); x.rotate(rot); x.font = `700 ${size}px Caveat`; x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); };

// ---------------------------------------------------------------- the Future Book (open: 0 closed .. 1 flat open)
export const PAGES = {
  blank: { l: (x, w, h) => lined(x, w, h, 3), r: (x, w, h) => lined(x, w, h, 4) },
  cover: { l: (x, w, h) => lined(x, w, h, 3), r: (x, w, h) => { lined(x, w, h, 4); hand(x, 'THE FUTURE BOOK', 110, 200, 64, '#2a1d14'); hand(x, 'top secret!!', 150, 300, 44, '#C9473A', -0.08); hand(x, 'do not read, Mum', 140, 390, 38, '#1f3f8a', 0.03); } },
  p1: { l: (x, w, h) => { lined(x, w, h, 3); }, r: (x, w, h) => { lined(x, w, h, 4); hand(x, 'Page 1', 100, 110, 48, '#2a1d14'); hand(x, 'March 2015.', 110, 290, 76, '#1f3f8a'); hand(x, 'Nana.', 160, 400, 96, '#1f3f8a'); x.strokeStyle = '#C9473A'; x.lineWidth = 5; x.beginPath(); x.moveTo(150, 420); x.quadraticCurveTo(260, 440, 360, 418); x.stroke(); } },
  p1tick: { l: (x, w, h) => { lined(x, w, h, 3); }, r: (x, w, h) => {
    PAGES.p1.r(x, w, h); x.strokeStyle = '#3f9a4e'; x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(110, 520); x.lineTo(200, 620); x.lineTo(420, 380); x.stroke(); } },
  money: { l: (x, w, h) => { lined(x, w, h, 5); hand(x, 'MONEY', 110, 100, 56, '#2a1d14');
      const L = ['9 Jan 07: phone, no keys!', 'buy shares in it!!', '2008: CRASH. tell Mum', 'Oct 09: digital coins', '   $1 = 1,309 of them', 'keep a BACKUP']; L.forEach((s, i) => hand(x, s, 90, 200 + i * 88, 40, i === 2 ? '#C9473A' : '#1f3f8a'));
    }, r: (x, w, h) => { lined(x, w, h, 6);
      x.strokeStyle = '#3f9a4e'; x.lineWidth = 6; x.beginPath(); x.moveTo(110, 560); for (let i = 0; i <= 10; i++) x.lineTo(110 + i * 34, 560 - Math.pow(i / 10, 2.4) * 380 + Math.sin(i * 2.1) * 14); x.stroke();
      x.strokeStyle = '#2a1d14'; x.lineWidth = 3; x.beginPath(); x.moveTo(100, 200); x.lineTo(100, 580); x.lineTo(470, 580); x.stroke();
      hand(x, '$$$', 330, 240, 64, '#E0A93A'); hand(x, 'up up up', 140, 650, 44, '#1f3f8a'); } },
  lotto: { l: (x, w, h) => { lined(x, w, h, 7); hand(x, 'LOTTERY', 110, 100, 56, '#2a1d14'); hand(x, '7?  14?  22??', 110, 260, 58, '#1f3f8a');
      x.strokeStyle = '#C9473A'; x.lineWidth = 6; x.beginPath(); x.moveTo(100, 250); x.lineTo(450, 230); x.stroke(); hand(x, '???', 150, 420, 90, '#C9473A'); },
    r: (x, w, h) => { lined(x, w, h, 8); hand(x, 'no idea.', 130, 300, 70, '#1f3f8a', 0.05); } },
};
export function futureBook(o = {}) {
  const Wd = o.w || 0.21, D = o.d || 0.29, th = 0.012, g = new THREE.Group();
  const cover = mat('#ffffff', 0.6, { map: tex('fbcover', 512, 720, (x, w, h) => {
    x.fillStyle = '#2E4A7A'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 6000, '#000', 0.08, 5, 2); speckle(x, 0, 0, w, h, 3000, '#fff', 0.05, 6, 2);
    x.fillStyle = '#efe2c2'; x.save(); x.translate(w / 2, h * 0.36); x.rotate(-0.04); x.fillRect(-190, -70, 380, 140); x.fillStyle = '#2a1d14'; x.font = '700 64px Caveat'; x.textAlign = 'center'; x.fillText('FUTURE', 0, -8); x.fillText('BOOK', 0, 50); x.restore();
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(w * 0.06, 0, 10, h);
  }) });
  const edge = mat('#f1e9d6', 0.9), spineM = mat('#24395f', 0.6);
  const pl = liveTex(512, 720), pr = liveTex(512, 720);
  const pmL = new THREE.MeshStandardMaterial({ map: pl.tex, roughness: 0.85 }), pmR = new THREE.MeshStandardMaterial({ map: pr.tex, roughness: 0.85 });
  // right half: lies flat, extends +x
  const R = new THREE.Group(); g.add(R);
  R.add(at(box(Wd + 0.006, 0.004, D + 0.008, cover, 0.002), Wd / 2, 0.002, 0));
  R.add(at(box(Wd - 0.004, th, D - 0.006, edge, 0.002), Wd / 2, 0.004 + th / 2, 0));
  const rp = planeM(Wd - 0.006, D - 0.008, pmR); rp.rotation.x = -Math.PI / 2; rp.position.set(Wd / 2, 0.0045 + th + 0.0003, 0); R.add(rp);
  // left half: hinged at the spine (top of the right half)
  const hingeY = 0.0045 + th; const Lg = new THREE.Group(); Lg.position.set(0, hingeY, 0); g.add(Lg);
  Lg.add(at(box(Wd + 0.006, 0.004, D + 0.008, cover, 0.002), -Wd / 2, -th - 0.0025, 0));
  Lg.add(at(box(Wd - 0.004, th, D - 0.006, edge, 0.002), -Wd / 2, -th / 2 - 0.0003, 0));
  const lp = planeM(Wd - 0.006, D - 0.008, pmL); lp.rotation.x = -Math.PI / 2; lp.position.set(-Wd / 2, 0.0003, 0); Lg.add(lp);
  g.add(at(box(0.012, hingeY + 0.004, D + 0.008, spineM, 0.004), 0, hingeY / 2, 0));
  g.userData = { Wd, D };
  g.open = (k) => { Lg.rotation.z = -Math.PI * (1 - clamp(k)); };
  g.page = (key) => { const P = PAGES[key] || PAGES.blank; pl.draw(key, P.l); pr.draw(key, P.r); };
  g.open(o.open ?? 0); g.page(o.page || 'cover');
  return g;
}

// ---------------------------------------------------------------- magazine with a mirror on the cover (generic, no masthead)
export function magazine() {
  const g = new THREE.Group();
  g.add(at(box(0.21, 0.006, 0.28, mat('#ffffff', 0.4, { map: tex('mag', 512, 680, (x, w, h) => {
    x.fillStyle = '#f4efe6'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#26324f'; x.font = '900 54px Montserrat'; x.textAlign = 'center'; x.fillText('THE WEEKLY', w / 2, 72);
    x.font = '800 26px Montserrat'; x.fillStyle = '#C8643C'; x.fillText('PERSON OF THE YEAR', w / 2, 590);
    x.font = '900 70px Montserrat'; x.fillStyle = '#26324f'; x.fillText('YOU.', w / 2, 655);
  }) }), 0.002), 0, 0.003, 0));
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshStandardMaterial({ color: '#dfe6ee', metalness: 1, roughness: 0.06, envMapIntensity: 1.4 }));
  mir.rotation.x = -Math.PI / 2; mir.position.set(0, 0.0065, 0.005); g.add(mir);
  return g;
}

// ---------------------------------------------------------------- playing cards: a fan held in a hand, or one card
const cardTex = (k) => tex('card' + k, 128, 180, (x, w, h) => {
  x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9c0ae'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4);
  const red = k % 2 === 0; x.fillStyle = red ? '#C9473A' : '#222';
  x.font = '800 38px Montserrat'; x.fillText(['A', '7', 'K', '3', 'Q', '9'][k % 6], 12, 42);
  x.beginPath(); if (red) { x.moveTo(w / 2, h * 0.72); x.bezierCurveTo(w * 0.1, h * 0.45, w * 0.3, h * 0.25, w / 2, h * 0.42); x.bezierCurveTo(w * 0.7, h * 0.25, w * 0.9, h * 0.45, w / 2, h * 0.72); } else { x.arc(w / 2, h / 2, 22, 0, TAU); } x.fill();
});
export function cardFan(n = 5) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const c = planeM(0.063, 0.088, new THREE.MeshStandardMaterial({ map: cardTex(i), roughness: 0.5, side: THREE.DoubleSide })); c.geometry.translate(0, 0.04, 0); c.rotation.z = (i - (n - 1) / 2) * -0.22; c.position.z = i * 0.0015; g.add(c); }
  return g;
}
export function cardsOnTable(n = 6, seed = 3) {
  const g = new THREE.Group(), r = mulberry(seed);
  for (let i = 0; i < n; i++) { const c = planeM(0.063, 0.088, new THREE.MeshStandardMaterial({ map: cardTex(i + 2), roughness: 0.5 })); c.rotation.set(-Math.PI / 2, 0, (r() - 0.5) * 1.2); c.position.set((r() - 0.5) * 0.25, 0.001 + i * 0.0006, (r() - 0.5) * 0.15); g.add(c); }
  const deck = box(0.065, 0.025, 0.09, mat('#2E4A7A', 0.5), 0.004); deck.position.set(0.2, 0.0125, -0.05); deck.rotation.y = 0.3; g.add(deck);
  return g;
}

// ---------------------------------------------------------------- phones
// flip phone: open 0..1; screen drawn by draw(x, w, h) when key changes
export function flipPhone() {
  const g = new THREE.Group(), body = mat('#8d96a6', 0.3, { metalness: 0.5 });
  const lower = new THREE.Group(); g.add(lower);
  lower.add(at(box(0.05, 0.095, 0.014, body, 0.006), 0, 0.0475, 0));
  const kp = planeM(0.04, 0.07, new THREE.MeshStandardMaterial({ roughness: 0.4, map: tex('keypad', 128, 224, (x, w, h) => {
    x.fillStyle = '#5c6472'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { x.fillStyle = '#d9dee6'; x.beginPath(); x.ellipse(22 + c * 42, 62 + r * 42, 16, 13, 0, 0, TAU); x.fill(); x.fillStyle = '#333'; x.font = '700 16px Inter'; x.textAlign = 'center'; x.fillText('123456789*0#'[r * 3 + c], 22 + c * 42, 68 + r * 42); }
    x.fillStyle = '#aab2bf'; x.beginPath(); x.ellipse(w / 2, 22, 30, 14, 0, 0, TAU); x.fill();
  }) }));
  kp.position.set(0, 0.05, 0.0072); lower.add(kp);
  const hinge = new THREE.Group(); hinge.position.set(0, 0.095, 0); g.add(hinge);
  const upper = new THREE.Group(); hinge.add(upper);
  upper.add(at(box(0.05, 0.09, 0.012, body, 0.006), 0, 0.045, 0));
  const scr = liveTex(160, 200);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.046), new THREE.MeshBasicMaterial({ map: scr.tex, color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false }));
  sm.position.set(0, 0.05, 0.0063); upper.add(sm);
  g.open = (k) => { hinge.rotation.x = lerp(Math.PI * 0.97, 0.12, clamp(k)); };
  g.screen = (key, fn) => scr.draw(key, fn);
  g.open(1); g.screen('snake0', snakeScreen(0));
  return g;
}
export const snakeScreen = (step) => (x, w, h) => {
  x.fillStyle = '#9fc07a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b3a1c';
  const path = []; let px = 3, py = 8; for (let i = 0; i < 40; i++) { path.push([px, py]); const d = Math.floor(i / 6) % 4; if (d === 0) px++; else if (d === 1) py--; else if (d === 2) px++; else py++; }
  const n = 7, s = 10, off = step % 30; for (let i = 0; i < n; i++) { const [a, b] = path[(off + i) % path.length]; x.fillRect(a * s, b * s, s - 1, s - 1); }
  x.fillRect(12 * s, 5 * s, s - 2, s - 2); x.strokeStyle = '#2b3a1c'; x.lineWidth = 3; x.strokeRect(3, 3, w - 6, h - 6);
  x.font = '700 18px "Courier Prime"'; x.fillText('SCORE ' + (10 + step * 5), 10, h - 10);
};
export const textScreen = (txt, presses) => (x, w, h) => {
  x.fillStyle = '#b8d0e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#26324f'; x.fillRect(0, 0, w, 28);
  x.fillStyle = '#fff'; x.font = '700 16px Inter'; x.fillText('New message', 8, 20);
  x.fillStyle = '#1a2233'; x.font = '700 30px "Courier Prime"'; x.fillText(txt + '|', 10, 80);
  x.font = '700 18px Inter'; x.fillStyle = '#C9473A'; x.fillText('presses: ' + presses, 10, h - 14);
};
// glass phone: one button, a glass screen of plain coloured tiles (our own design)
export function glassPhone() {
  const g = new THREE.Group();
  g.add(at(box(0.062, 0.115, 0.012, mat('#c4c8ce', 0.25, { metalness: 0.8 }), 0.008), 0, 0, 0));
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.111), glossBlack); fr.position.z = 0.0062; g.add(fr);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.075), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(2.2, 2.2, 2.2), map: tex('glassui', 200, 300, (x, w, h) => {
    x.fillStyle = lg(x, 0, 0, 0, h, [[0, '#2a5fa8'], [1, '#7a3fa8']]); x.fillRect(0, 0, w, h);
    const cols = ['#E0A93A', '#4E9A62', '#C9473A', '#4F86C6', '#f2f2f2', '#8FB39A', '#d98a3a', '#7aa6c2', '#b8506a', '#E9B949', '#5aa0a0', '#a87ac8', '#c96f53', '#9ec6e0', '#6f8f5a', '#e2d6b5'];
    cols.forEach((c, i) => { x.fillStyle = c; rr(x, 16 + (i % 4) * 46, 20 + Math.floor(i / 4) * 56, 34, 34, 9); x.fill(); });
  }) }));
  scr.position.z = 0.0064; g.add(scr);
  const btn = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 20), mat('#2a2a2e', 0.4)); btn.position.set(0, -0.047, 0.0064); g.add(btn);
  return g;
}

// ---------------------------------------------------------------- biscuit tin ("chicken fund")
export function biscuitTin() {
  const g = new THREE.Group();
  const side = mat('#ffffff', 0.35, { metalness: 0.3, map: tex('tinside', 512, 128, (x, w, h) => { x.fillStyle = '#2E5A9A'; x.fillRect(0, 0, w, h); x.fillStyle = '#E0B84A'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 32 + 16, h / 2, 10, 0, TAU); x.fill(); } x.fillRect(0, 8, w, 6); x.fillRect(0, h - 14, w, 6); }) });
  g.add(at(cyl(0.12, 0.12, 0.09, side, 40), 0, 0.045, 0));
  const lid = new THREE.Group(); lid.position.y = 0.09; g.add(lid);
  lid.add(at(cyl(0.123, 0.123, 0.02, mat('#2E5A9A', 0.3, { metalness: 0.35 }), 40), 0, 0.01, 0));
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.115, 40), mat('#ffffff', 0.4, { map: tex('tintop', 256, 256, (x, w, h) => {
    x.fillStyle = '#2E5A9A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E0B84A'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w * 0.42, 0, TAU); x.stroke();
    x.save(); x.translate(w / 2, h / 2); x.rotate(-0.12); x.fillStyle = '#efe2c2'; x.fillRect(-100, -26, 200, 52); x.fillStyle = '#2a1d14'; x.font = '700 34px Caveat'; x.textAlign = 'center'; x.fillText('CHICKEN FUND', 0, 11); x.restore();
  }) }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.0205; lid.add(top);
  // paperwork inside (visible when the lid is off)
  const paper = planeM(0.16, 0.12, mat('#ffffff', 0.8, { map: tex('share', 256, 192, (x, w, h) => { x.fillStyle = '#f3ead2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 5; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#5a4030'; x.font = '800 20px Montserrat'; x.textAlign = 'center'; x.fillText('SHARE CERTIFICATE', w / 2, 50); x.font = '600 16px Inter'; x.fillText('500.00', w / 2, 100); x.font = '700 22px Caveat'; x.fillText('for chicken', w / 2, 150); }) }));
  paper.rotation.x = -Math.PI / 2; paper.position.y = 0.075; paper.rotation.z = 0.2; g.add(paper);
  g.lid = lid;
  return g;
}

// ---------------------------------------------------------------- money: coin stack (height h metres), notes
const coinSide = () => mat('#ffffff', 0.3, { metalness: 0.85, map: tex('coinside', 64, 256, (x, w, h) => { x.fillStyle = '#d9a83a'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { x.fillStyle = y % 8 ? '#b8862a' : '#f0c860'; x.fillRect(0, y, w, 2); } }, { repeat: [8, 6] }) });
export function coinStack(r = 0.03) {
  const g = new THREE.Group();
  const s = cyl(r, r, 1, coinSide(), 32); s.position.y = 0.5; g.add(s);
  const top = cyl(r, r, 0.003, mat('#f0c860', 0.25, { metalness: 0.9 }), 32); g.add(top);
  g.setH = (h) => { s.scale.y = Math.max(h, 0.001); s.position.y = h / 2; top.position.y = h + 0.0015; g.visible = h > 0.0005; };
  g.setH(0.03); return g;
}
export function note(seed = 1) {
  return planeM(0.155, 0.066, mat('#ffffff', 0.85, { side: THREE.DoubleSide, map: tex('note', 310, 132, (x, w, h) => {
    x.fillStyle = '#b9d0a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4e7a4e'; x.lineWidth = 5; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#4e7a4e'; x.beginPath(); x.arc(w / 2, h / 2, 34, 0, TAU); x.fill(); x.fillStyle = '#e6efd8'; x.font = '900 34px Montserrat'; x.textAlign = 'center'; x.fillText('10', w / 2, h / 2 + 12);
    x.fillStyle = '#4e7a4e'; x.font = '900 24px Montserrat'; x.fillText('10', 34, 38); x.fillText('10', w - 34, h - 18);
  }) }));
}

// ---------------------------------------------------------------- screens and machines
export function laptop(col = '#b9bec6') {
  const g = new THREE.Group(), m = mat(col, 0.35, { metalness: 0.5 });
  g.add(at(box(0.34, 0.02, 0.24, m, 0.008), 0, 0.01, 0));
  const kb = planeM(0.3, 0.12, mat('#3a3e47', 0.6)); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.0205, -0.025); g.add(kb);
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.12); g.add(lid);
  lid.add(at(box(0.34, 0.23, 0.012, m, 0.008), 0, 0.115, 0));
  const scr = liveTex(512, 320);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshBasicMaterial({ map: scr.tex, color: new THREE.Color(1.3, 1.3, 1.3), toneMapped: false }));
  sm.position.set(0, 0.118, 0.0065); lid.add(sm);
  lid.rotation.x = -0.25;
  g.screen = (key, fn) => scr.draw(key, fn); g.lid = lid; g.screenMesh = sm;
  return g;
}
export function crtTV() {
  const g = new THREE.Group();
  g.add(at(box(0.7, 0.55, 0.55, mat('#2f3238', 0.45), 0.05), 0, 0.275, 0));
  const scr = liveTex(512, 384);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ map: scr.tex, color: new THREE.Color(1.5, 1.5, 1.5), toneMapped: false }));
  sm.position.set(-0.03, 0.29, 0.277); g.add(sm);
  for (let i = 0; i < 3; i++) { const k = cyl(0.012, 0.012, 0.01, mat('#888', 0.4), 12); k.rotation.x = Math.PI / 2; k.position.set(0.31, 0.38 - i * 0.05, 0.278); g.add(k); }
  g.screen = (key, fn) => scr.draw(key, fn); g.screenMesh = sm;
  return g;
}
export function crtMonitor() {
  const g = new THREE.Group();
  g.add(at(box(0.44, 0.38, 0.42, mat('#d9d4c8', 0.5), 0.05), 0, 0.21, 0));
  g.add(at(box(0.2, 0.03, 0.18, mat('#cfc9bc', 0.5), 0.01), 0, 0.015, 0.02));
  const scr = liveTex(400, 300);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ map: scr.tex, color: new THREE.Color(1.4, 1.4, 1.4), toneMapped: false }));
  sm.position.set(0, 0.22, 0.212); g.add(sm);
  g.screen = (key, fn) => scr.draw(key, fn); g.screenMesh = sm;
  return g;
}
export function pcTower() {
  const g = new THREE.Group();
  g.add(at(box(0.2, 0.44, 0.45, mat('#d9d4c8', 0.5), 0.02), 0, 0.22, 0));
  g.add(at(box(0.15, 0.04, 0.01, mat('#bfb8a8', 0.5), 0.004), 0, 0.36, 0.226));
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), basic('#6aff7a', 3)); led.position.set(0.05, 0.08, 0.227); g.add(led);
  g.led = led; return g;
}

// ---------------------------------------------------------------- Christmas
export function xmasTree() {
  const g = new THREE.Group(), gm = mat('#2f6b3e', 0.8), gm2 = mat('#3c7d4a', 0.8);
  g.add(at(cyl(0.18, 0.15, 0.25, mat('#C8643C', 0.6), 20), 0, 0.125, 0));
  g.add(at(cyl(0.035, 0.035, 0.3, mat('#5a3a22', 0.8), 8), 0, 0.35, 0));
  [[0.62, 0.55, 0.42], [0.5, 0.5, 0.82], [0.38, 0.45, 1.16], [0.24, 0.38, 1.45]].forEach(([r, h, y], i) => { const c = shadowy(new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), i % 2 ? gm2 : gm)); c.position.y = y; g.add(c); });
  const cols = ['#ff5a4a', '#ffd84a', '#5ab0ff', '#7aff8a', '#ff8ad8'], r = mulberry(4); g.bulbs = [];
  for (let i = 0; i < 46; i++) {
    const y = 0.25 + r() * 1.3, rad = (1 - (y - 0.2) / 1.5) * 0.58 * 0.95, a = r() * TAU;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), basic(cols[i % 5], 3.2)); b.position.set(Math.cos(a) * rad, y + 0.15, Math.sin(a) * rad); g.add(b); g.bulbs.push(b);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), basic('#ffd84a', 3.5)); star.position.y = 1.78; g.add(star);
  return g;
}
export function present(w, h, d, col, rib = '#F3E6CF') {
  const g = new THREE.Group();
  g.add(at(box(w, h, d, mat(col, 0.6), 0.008), 0, h / 2, 0));
  g.add(at(box(w + 0.004, h + 0.004, 0.025, mat(rib, 0.5), 0.004), 0, h / 2, 0)); g.add(at(box(0.025, h + 0.004, d + 0.004, mat(rib, 0.5), 0.004), 0, h / 2, 0));
  const bow = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 8, 16), mat(rib, 0.5))); bow.position.y = h + 0.02; g.add(bow);
  return g;
}

// ---------------------------------------------------------------- odds and ends
export function fruitBowl() {
  const g = new THREE.Group();
  const bw = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 16, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#e8dcc4', 0.3, { side: THREE.DoubleSide }))); bw.position.y = 0.15; bw.scale.y = 0.6; g.add(bw);
  [['#c9473a', 0.05, 0.07, 0.02], ['#8fc04a', -0.06, 0.07, 0.03], ['#e0a93a', 0.0, 0.08, -0.06], ['#c9473a', -0.02, 0.12, 0.0], ['#e8c44a', 0.06, 0.1, -0.04]].forEach(([c, x, y, z]) => g.add(at(sph(0.045, mat(c, 0.4), 16, 12), x, y, z)));
  return g;
}
export function pizzaBox(open = 1) {
  const g = new THREE.Group(), card = mat('#c9a77a', 0.85);
  g.add(at(box(0.36, 0.04, 0.36, card, 0.004), 0, 0.02, 0));
  const pz = cyl(0.16, 0.16, 0.012, mat('#ffffff', 0.7, { map: tex('pizza', 256, 256, (x, w, h) => {
    x.fillStyle = '#d99a4a'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, TAU); x.fill(); x.fillStyle = '#c9473a'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.42, 0, TAU); x.fill();
    x.fillStyle = '#f3d27a'; speckle(x, 30, 30, w - 60, h - 60, 300, '#f6dd8a', 0.9, 3, 9); const r = mulberry(8); x.fillStyle = '#8a2a1a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(60 + r() * 136, 60 + r() * 136, 11, 0, TAU); x.fill(); }
  }) }), 32); pz.position.y = 0.045; g.add(pz);
  const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.18); g.add(lid);
  lid.add(at(box(0.36, 0.006, 0.36, card, 0.003), 0, 0, 0.18)); lid.rotation.x = -open * 1.9;
  return g;
}
export function football() {
  return shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), mat('#ffffff', 0.5, { map: tex('ball', 256, 128, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = i * 44 + (j % 2) * 22 + 10, cy = j * 44 + 20; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); } x.fill(); } }) })));
}
export function memoryStick() {
  const g = new THREE.Group(); g.add(at(box(0.05, 0.008, 0.018, mat('#C9473A', 0.4), 0.003), 0, 0.004, 0)); g.add(at(box(0.014, 0.005, 0.012, mat('#c4c8ce', 0.3, { metalness: 0.8 }), 0.001), 0.031, 0.004, 0)); return g;
}
export function schoolBook(title = 'MATHS', col = '#4F86C6') {
  return box(0.19, 0.018, 0.26, mat('#ffffff', 0.7, { map: tex('sbook' + title, 256, 360, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = '#fbf6ea'; x.fillRect(30, 60, w - 60, 90); x.fillStyle = '#2a1d14'; x.font = '800 40px Montserrat'; x.textAlign = 'center'; x.fillText(title, w / 2, 120); x.font = '700 28px Caveat'; x.fillText('Year 8', w / 2, 210); }) }), 0.004);
}
export function bpMonitor() {
  const g = new THREE.Group();
  g.add(at(box(0.16, 0.06, 0.12, mat('#e9ecef', 0.4), 0.015), 0, 0.03, 0));
  const lcd = liveTex(256, 160);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.0625), new THREE.MeshBasicMaterial({ map: lcd.tex, color: new THREE.Color(1.3, 1.3, 1.3), toneMapped: false }));
  m.rotation.x = -1.1; m.position.set(0, 0.062, 0.0); g.add(m);
  g.lcd = (key, fn) => lcd.draw(key, fn);
  const tube = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.006, 8, 24, Math.PI * 1.2), mat('#3a3e47', 0.6))); tube.rotation.x = Math.PI / 2; tube.position.set(-0.1, 0.01, 0.06); g.add(tube);
  return g;
}
export const bpScreen = (sys, dia) => (x, w, h) => { x.fillStyle = '#b9cfb0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c2a1c'; x.font = '700 64px "Courier Prime"'; x.textAlign = 'right'; x.fillText(sys, w - 20, 66); x.font = '700 48px "Courier Prime"'; x.fillText(dia, w - 20, 130); x.textAlign = 'left'; x.font = '700 18px Inter'; x.fillText('SYS', 14, 40); x.fillText('DIA', 14, 110); };
export function pillBox() {
  const g = new THREE.Group(); g.add(at(box(0.16, 0.025, 0.05, mat('#f2f2f0', 0.4), 0.006), 0, 0.0125, 0));
  'MTWTFSS'.split('').forEach((d, i) => g.add(at(box(0.019, 0.004, 0.04, mat(['#C9473A', '#E0A93A', '#4E9A62', '#4F86C6', '#7a5aa8', '#d98a3a', '#b8506a'][i], 0.4), 0.002), -0.068 + i * 0.0227, 0.027, 0)));
  return g;
}
export function cake() {
  const g = new THREE.Group();
  g.add(at(cyl(0.16, 0.16, 0.1, mat('#f6e6d2', 0.6), 40), 0, 0.05, 0)); g.add(at(cyl(0.163, 0.163, 0.02, mat('#E3A0A8', 0.5), 40), 0, 0.09, 0));
  g.add(at(cyl(0.2, 0.18, 0.012, mat('#f6f2ea', 0.3), 40), 0, -0.006, 0));
  g.flames = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.add(at(cyl(0.006, 0.006, 0.06, mat(['#4F86C6', '#E0A93A', '#4E9A62', '#C9473A', '#7a5aa8'][i], 0.5), 8), Math.cos(a) * 0.09, 0.13, Math.sin(a) * 0.09));
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), basic('#ffcf6a', 4)); f.scale.y = 1.8; f.position.set(Math.cos(a) * 0.09, 0.172, Math.sin(a) * 0.09); g.add(f); g.flames.push(f); }
  return g;
}
export function envelope(text = 'CHECK-UP') {
  return box(0.2, 0.004, 0.12, mat('#ffffff', 0.7, { map: tex('env' + text, 300, 180, (x, w, h) => { x.fillStyle = '#f4e3c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9b08a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * 0.55); x.lineTo(w, 0); x.stroke(); x.fillStyle = '#C9473A'; x.font = '700 40px Caveat'; x.textAlign = 'center'; x.fillText(text, w / 2, h * 0.86); }) }), 0.002);
}
export function camcorder() {
  const g = new THREE.Group(); g.add(at(box(0.08, 0.07, 0.16, mat('#3a3e47', 0.4), 0.012), 0, 0, 0));
  const lens = cyl(0.028, 0.03, 0.05, glossBlack, 20); lens.rotation.x = Math.PI / 2; lens.position.z = 0.1; g.add(lens);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), basic('#ff3a2a', 4)); led.position.set(0.03, 0.03, 0.075); g.add(led);
  return g;
}
export function torch() {
  const g = new THREE.Group(); const b = cyl(0.016, 0.02, 0.13, mat('#E0A93A', 0.4), 14); b.rotation.x = Math.PI / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), basic('#fff4d0', 4)); f.position.z = 0.066; g.add(f); return g;
}
export function chartPaper() {
  return planeM(0.42, 0.3, mat('#ffffff', 0.85, { map: tex('chartpaper', 560, 400, (x, w, h) => {
    x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 2000, '#8a7a5a', 0.05, 9, 1.5);
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = '#2a1d14'; x.lineWidth = 5; x.beginPath(); x.moveTo(50, 40); x.lineTo(50, 340); x.lineTo(520, 340); x.stroke();
    x.strokeStyle = '#4E9A62'; x.lineWidth = 9; x.beginPath(); x.moveTo(60, 250); x.lineTo(150, 200); x.lineTo(240, 150); x.lineTo(290, 110); x.stroke();
    x.strokeStyle = '#C9473A'; x.beginPath(); x.moveTo(290, 110); x.lineTo(330, 170); x.lineTo(370, 160); x.lineTo(420, 260); x.lineTo(470, 300); x.stroke();
    x.fillStyle = '#C9473A'; x.font = '700 54px Caveat'; x.fillText('SELL!!', 340, 90); x.fillStyle = '#4F86C6'; x.font = '700 40px Caveat'; x.fillText('2008', 400, 385);
    x.strokeStyle = '#C9473A'; x.lineWidth = 5; x.beginPath(); x.moveTo(390, 100); x.lineTo(430, 190); x.lineTo(410, 180); x.moveTo(430, 190); x.lineTo(440, 168); x.stroke();
  }) }));
}

// ======================================================================= ADD A ZERO: props whose numbers grow
// numbers on things are drawn on live textures, so the same prop shows 5, 50, 500 ... as the story goes
const FONT = (w, s) => `${w} ${s}px Montserrat`;
// the banknote: a generic note (no portrait, no real design). setZeros(n) adds n zeros to the 5 and stretches the note
export function banknote() {
  const g = new THREE.Group(), L = liveTex(2048, 192), H = 0.072;
  const m = mat('#ffffff', 0.8, { side: THREE.DoubleSide, map: L.tex });
  const pl = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m), false, true); g.add(pl);
  g.len = 0.14;
  // o.lead: the first digit, o.sym: the currency mark, o.col / o.ink: the note's colours (a generic foreign note for the history part)
  g.setZeros = (n, o = {}) => {
    const lead = o.lead || '5', sym = o.sym || '£', col = o.col || '#9b7fc6', ink = o.ink || '#4b2f78';
    const len = 0.14 + n * 0.042; g.len = len; pl.scale.set(len, H, 1);
    L.draw('z' + n + lead + sym + col, (x, w, h) => {
      const Wv = len / (H / h);                                       // draw in unstretched units: Wv x h, squeezed into the canvas
      x.save(); x.scale(w / Wv, 1);
      x.fillStyle = col; x.fillRect(0, 0, Wv, h);
      x.strokeStyle = 'rgba(70,40,110,0.3)'; x.lineWidth = 2; for (let i = -h; i < Wv; i += 16) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(0, h * 0.12, Wv, h * 0.18);
      x.strokeStyle = ink; x.lineWidth = 7; x.strokeRect(7, 7, Wv - 14, h - 14);
      x.fillStyle = ink; x.beginPath(); x.arc(70, h / 2, 46, 0, TAU); x.fill();
      x.fillStyle = '#efe6fb'; x.font = FONT(900, 70); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sym, 70, h / 2 + 4);
      x.fillStyle = o.text || '#2c1a4a'; x.textAlign = 'left'; x.font = FONT(900, 112); x.fillText(lead + '0'.repeat(n), 132, h / 2 + 8);
      x.restore();
    });
  };
  g.setZeros(0);
  return g;
}
// a stack of pancakes on a plate: setCount(n) shows the bottom n of 30
export function pancakeStack(max = 30) {
  const g = new THREE.Group();
  g.add(at(cyl(0.13, 0.11, 0.015, mat('#f6f2ea', 0.3), 32), 0, 0.0075, 0));
  const pm = mat('#d9a35a', 0.7), top = mat('#e8bf7a', 0.6), cakes = [];
  for (let i = 0; i < max; i++) { const c = shadowy(cyl(0.095 + Math.sin(i * 2.3) * 0.004, 0.097, 0.013, i % 2 ? pm : top, 24)); c.position.set(Math.sin(i * 1.7) * 0.006, 0.022 + i * 0.0125, Math.cos(i * 2.1) * 0.006); c.rotation.y = i; g.add(c); cakes.push(c); }
  const butter = at(box(0.03, 0.01, 0.03, mat('#f6e27a', 0.4), 0.004), 0, 0, 0); g.add(butter);
  g.setCount = (n) => { cakes.forEach((c, i) => (c.visible = i < n)); butter.position.set(0, 0.022 + n * 0.0125 + 0.002, 0); butter.visible = n > 0; };
  g.setCount(3);
  return g;
}
// small screen device: step counter, kitchen timer, watch face, thermometer. setText(main, small)
export function readout(o = {}) {
  const g = new THREE.Group(), L = liveTex(512, 256), w = o.w || 0.07, h = w / 2;
  g.add(at(box(w * 1.18, h * 1.3, o.depth || 0.014, mat(o.body || '#2f3a4f', 0.35), 0.006), 0, 0, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6), map: L.tex }));
  scr.position.z = (o.depth || 0.014) / 2 + 0.0005; g.add(scr);
  g.setText = (main, small = '') => L.draw(main + '|' + small, (x, W, H) => {
    x.fillStyle = o.bg || '#cfe6c6'; x.fillRect(0, 0, W, H);
    x.fillStyle = o.ink || '#1d2a1d'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = 150; x.font = FONT(900, s); while (x.measureText(main).width > W * 0.9 && s > 40) { s -= 6; x.font = FONT(900, s); }
    x.fillText(main, W / 2, H * (small ? 0.42 : 0.52));
    if (small) { x.font = FONT(800, 44); x.fillText(small, W / 2, H * 0.84); }
  });
  g.setText(o.text || '0', o.small || '');
  return g;
}
// a phone with a live screen: setScreen(key, draw(x, w, h))
export function screenPhone() {
  const g = new THREE.Group(), L = liveTex(300, 560);
  g.add(at(box(0.068, 0.135, 0.01, mat('#2a2d33', 0.3, { metalness: 0.5 }), 0.008), 0, 0, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.124), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(1.7, 1.7, 1.7), map: L.tex }));
  scr.position.z = 0.0052; g.add(scr);
  g.setScreen = (key, fn) => L.draw(key, fn);
  return g;
}
// phone screens used in the story
export const PHONE = {
  battery: (pct) => (x, w, h) => {
    x.fillStyle = '#16202e'; x.fillRect(0, 0, w, h);
    const col = pct >= 50 ? '#4E9A62' : pct > 15 ? '#E0A93A' : '#C9473A';
    x.strokeStyle = '#e8eef5'; x.lineWidth = 10; rr(x, 60, 150, 180, 300, 22); x.stroke(); x.fillStyle = '#e8eef5'; rr(x, 115, 128, 70, 26, 8); x.fill();
    x.fillStyle = col; const fh = 276 * pct / 100; rr(x, 72, 438 - fh, 156, fh, 12); x.fill();
    x.fillStyle = '#ffffff'; x.font = FONT(900, 64); x.textAlign = 'center'; x.fillText(pct + '%', w / 2, 530);
  },
  weather: (deg) => (x, w, h) => {
    const g2 = x.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, deg >= 15 ? '#4f9be0' : '#5a6e8a'); g2.addColorStop(1, deg >= 15 ? '#bfe2ff' : '#a9b6c6'); x.fillStyle = g2; x.fillRect(0, 0, w, h);
    if (deg >= 15) { x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(w / 2, 190, 70, 0, TAU); x.fill(); x.strokeStyle = '#ffd34d'; x.lineWidth = 10; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * 88, 190 + Math.sin(a) * 88); x.lineTo(w / 2 + Math.cos(a) * 112, 190 + Math.sin(a) * 112); x.stroke(); } }
    else { x.fillStyle = '#eef2f6'; for (const [cx, cy, r] of [[110, 200, 55], [170, 175, 65], [220, 210, 48], [160, 225, 55]]) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); } }
    x.fillStyle = '#ffffff'; x.font = FONT(900, 120); x.textAlign = 'center'; x.fillText(deg + '°', w / 2, 430);
  },
};
// a sheet of paper with a red score in a circle: setScore('6/10')
export function scorePaper() {
  const g = new THREE.Group(), L = liveTex(420, 594);
  g.add(shadowy(new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), mat('#ffffff', 0.9, { side: THREE.DoubleSide, map: L.tex })), false, true));
  g.setScore = (s) => L.draw(s, (x, w, h) => {
    lined(x, w, h, 4);
    x.fillStyle = '#2A1D14'; x.font = FONT(800, 28); x.fillText('MATHS TEST', 90, 70);
    for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(40,40,80,0.75)'; x.font = '600 24px Caveat'; x.fillText(`${i + 1}.  ${['12 x 4', '81 / 9', '3/4 of 20', '7 x 8', '0.5 + 0.25', '15% of 60', '9 squared', '144 / 12', '2 + 3 x 4', '1000 - 1'][i]} = `, 90, 150 + i * 44); }
    x.save(); x.translate(w - 110, 150); x.rotate(-0.12); x.strokeStyle = '#C9473A'; x.lineWidth = 7; x.beginPath(); x.ellipse(0, 0, 92, 62, 0, 0, TAU); x.stroke();
    x.fillStyle = '#C9473A'; x.font = '700 70px Caveat'; x.textAlign = 'center'; x.textBaseline = 'middle'; let sz = 70; while (x.measureText(s).width > 160) { sz -= 4; x.font = `700 ${sz}px Caveat`; } x.fillText(s, 0, 4); x.restore();
  });
  g.setScore('6/10');
  return g;
}
// wall countdown board: setDays(40)
export function countdownBoard() {
  const g = new THREE.Group(), L = liveTex(768, 512);
  g.add(at(box(0.92, 0.62, 0.03, mat('#8a5a3a', 0.6), 0.01), 0, 0, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.54), mat('#ffffff', 0.9, { map: L.tex })); face.position.z = 0.016; g.add(face);
  g.setDays = (d) => L.draw('d' + d, (x, w, h) => {
    x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 3000, '#fff', 0.05, 3, 2);
    x.fillStyle = '#F3E6CF'; x.textAlign = 'center'; x.font = FONT(900, 58); x.fillText('HOLIDAYS IN', w / 2, 92);
    let s = 230; x.font = FONT(900, s); while (x.measureText(String(d)).width > w * 0.86) { s -= 10; x.font = FONT(900, s); }
    x.fillStyle = '#E0A93A'; x.fillText(String(d), w / 2, 330);
    x.fillStyle = '#F3E6CF'; x.font = FONT(900, 60); x.fillText('DAYS', w / 2, 450);
  });
  g.setDays(40);
  return g;
}
// a plate of chips: setCount(n), up to 1000 (instanced); n > 120 spills them off the plate across the table
export function chipsPile(max = 1000, tableH = 0.745) {
  const g = new THREE.Group(); g.tableH = tableH;
  g.add(at(cyl(0.12, 0.1, 0.015, mat('#f6f2ea', 0.3), 32), 0, 0.0075, 0));
  const geo = new THREE.BoxGeometry(0.012, 0.012, 0.07), im = new THREE.InstancedMesh(geo, mat('#f2c14e', 0.6), max);
  im.castShadow = true; im.receiveShadow = true; g.add(im);
  const r = mulberry(31), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), P = new THREE.Vector3(), Sx = new THREE.Vector3(1, 1, 1);
  const spots = [];
  for (let i = 0; i < max; i++) {
    const onPlate = i < 120, a = r() * TAU, d = onPlate ? Math.sqrt(r()) * 0.085 : 0.09 + Math.pow(r(), 0.7) * 0.75;
    const layer = onPlate ? Math.floor(i / 16) : Math.floor(r() * 3);
    let px = Math.cos(a) * d * (onPlate ? 1 : 1.25), pz = Math.sin(a) * d * (onPlate ? 1 : 0.7), py = 0.02 + layer * 0.012 + r() * 0.004;
    if (!onPlate && Math.abs(pz) > 0.34) { pz = Math.sign(pz) * (0.42 + Math.abs(pz) * 0.9); py = -g.tableH + 0.006 + r() * 0.006; }      // off the table edge: on the floor
    spots.push({ p: [px, py, pz], e: [r() * 0.5 - 0.25, r() * TAU, r() * 0.4 - 0.2], floor: py < 0 });
  }
  g.setCount = (n, spill = 1) => {
    im.count = Math.min(n, max);
    for (let i = 0; i < im.count; i++) {
      const s = spots[i], k = i < 120 ? 1 : spill;
      P.set(s.p[0] * k, s.floor && k < 1 ? 0.02 : s.p[1], s.p[2] * k); Eu.set(s.e[0], s.e[1], s.e[2]); Q.setFromEuler(Eu); M.compose(P, Q, Sx); im.setMatrixAt(i, M);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  g.setCount(10);
  return g;
}
// birds: a pigeon and a duck (simple, friendly shapes)
export function pigeon() {
  const g = new THREE.Group(), body = mat('#8a909a', 0.7), dark = mat('#5a606a', 0.7);
  g.add(at(shadowy(sph(0.09, body, 16, 12)), 0, 0, 0)); g.children[0].scale.set(0.8, 0.75, 1.3);
  g.add(at(shadowy(sph(0.05, mat('#6f8a8f', 0.5), 14, 10)), 0, 0.07, 0.09));
  g.add(at(sph(0.012, mat('#f2a33a', 0.3), 8, 6), 0.03, 0.085, 0.125)); g.add(at(sph(0.012, mat('#f2a33a', 0.3), 8, 6), -0.03, 0.085, 0.125));
  const beak = at(cyl(0.004, 0.012, 0.035, mat('#3a3a40', 0.5), 8), 0, 0.065, 0.145); beak.rotation.x = Math.PI / 2; g.add(beak);
  g.wings = [-1, 1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 0.055, 0.03, -0.01); const m = shadowy(sph(0.1, dark, 14, 8)); m.scale.set(0.95, 0.08, 0.5); m.position.x = sd * 0.09; w.add(m); g.add(w); return w; });
  g.flap = (t) => g.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.15 + Math.sin(t * 12) * 0.35)));
  return g;
}
export function duck(seed = 0) {
  const g = new THREE.Group(), r = mulberry(seed + 5);
  const bodyCol = ['#8a6a4a', '#9a7a5a', '#7a5a3a'][seed % 3];
  const b = shadowy(sph(0.11, mat(bodyCol, 0.7), 16, 12)); b.scale.set(0.85, 0.7, 1.35); b.position.y = 0.09; g.add(b);
  const head = shadowy(sph(0.06, mat(seed % 2 ? '#2f6b4a' : bodyCol, 0.4), 14, 10)); head.position.set(0, 0.2, 0.11); g.add(head); g.head = head;
  const bill = at(box(0.05, 0.015, 0.06, mat('#E0A93A', 0.4), 0.006), 0, 0.19, 0.17); g.add(bill);
  for (const sd of [-1, 1]) { g.add(at(sph(0.009, glossBlack, 8, 6), sd * 0.04, 0.215, 0.14)); }
  g.add(at(box(0.05, 0.02, 0.06, mat('#5a4a3a', 0.7), 0.006), 0, 0.12, -0.15));
  return g;
}
// a little sweet packet (generic), coloured by seed
export function sweetBag(seed = 0) {
  const cols = ['#C9473A', '#E0A93A', '#4E9A62', '#4F86C6', '#b8506a', '#7a5aa8', '#3f9a8a', '#d98a3a'];
  const c = cols[seed % cols.length], g = new THREE.Group();
  const m = mat('#ffffff', 0.35, { map: tex('sweetbag' + (seed % cols.length), 128, 192, (x, w, h) => {
    x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(w / 2, h * 0.55, 34, 0, TAU); x.fill();
    const sc = cols[(seed + 3) % cols.length]; for (let i = 0; i < 5; i++) { x.fillStyle = cols[(seed + i + 1) % cols.length]; x.beginPath(); x.arc(w / 2 - 22 + (i % 3) * 22, h * 0.5 + Math.floor(i / 3) * 22, 9, 0, TAU); x.fill(); }
    x.fillStyle = '#ffffff'; x.font = FONT(900, 26); x.textAlign = 'center'; x.fillText('SWEETS', w / 2, 40); x.fillStyle = sc; x.fillRect(0, h - 18, w, 18);
  }) });
  g.add(at(shadowy(box(0.09, 0.13, 0.03, m, 0.012)), 0, 0.065, 0));
  return g;
}
