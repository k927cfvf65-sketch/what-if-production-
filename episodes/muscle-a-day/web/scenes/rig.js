// The growing kid. One rig for every set's copy of YOU, sized by m (0 = Christmas morning, 1 = a year later).
// grow(P, m) sets every scale absolutely, so a frame never depends on the frame before. Call it after P.set(...).
import { W3, THREE } from '../common.js';
const { mat, sph, tex, shadowy } = W3;

// story arithmetic: 84 lb (6 st) on day 0, +1 lb a day. m follows the visible size, not the raw weight
export const lbOn = (day) => 84 + day;
export const dayM = (day) => Math.pow(clamp(day / 365), 0.7);

// a knitted jumper / pyjama top texture for the torso (front = u 0.5)
export function knitTex(key, col, band = '#f4efe6', o = {}) {
  return tex('knit-' + key, 512, 256, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    // knit texture: tiny vee stitches
    x.strokeStyle = 'rgba(0,0,0,0.10)'; x.lineWidth = 1.4;
    for (let yy = 4; yy < h; yy += 8) for (let xx = 0; xx < w; xx += 8) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 4, yy + 5); x.lineTo(xx + 8, yy); x.stroke(); }
    if (o.stripes) { x.fillStyle = band; for (let yy = 18; yy < h; yy += 44) x.fillRect(0, yy, w, 12); }
    else {
      // a band of snowflakes and little trees across the chest
      const by = h * 0.3; x.fillStyle = band; x.fillRect(0, by - 34, w, 6); x.fillRect(0, by + 30, w, 6);
      for (let i = 0; i < 16; i++) {
        const cx = (i + 0.5) * w / 16; x.save(); x.translate(cx, by);
        if (i % 2) { x.fillStyle = o.tree || '#2f7a44'; x.beginPath(); x.moveTo(0, -20); x.lineTo(13, 14); x.lineTo(-13, 14); x.closePath(); x.fill(); }
        else { x.strokeStyle = band; x.lineWidth = 3.5; x.lineCap = 'round'; for (let k = 0; k < 3; k++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(-14, 0); x.lineTo(14, 0); x.stroke(); } }
        x.restore();
      }
      x.fillStyle = band; for (let i = 0; i < 32; i++) { x.beginPath(); x.arc((i + 0.5) * w / 32, by + 52, 3, 0, TAU); x.fill(); x.beginPath(); x.arc((i + 0.5) * w / 32, by - 52, 3, 0, TAU); x.fill(); }
    }
    // ribbed hem
    x.strokeStyle = 'rgba(0,0,0,0.16)'; x.lineWidth = 3; for (let k = 0; k < w; k += 9) { x.beginPath(); x.moveTo(k, h - 24); x.lineTo(k, h); x.stroke(); }
  });
}

// dress a person in a top: { col, tex } (sleeves follow col). Remembers the original look so undress() puts it back.
export function dress(P, look) {
  const G = parts(P);
  if (!P._orig) P._orig = { map: P.torso.material.map, col: G.mat.color.clone() };
  P.torso.material.map = look ? look.tex : P._orig.map; P.torso.material.needsUpdate = true;
  const c = look ? new THREE.Color(look.col) : P._orig.col;
  G.mat.color.copy(c); G.cuff.color.copy(c).offsetHSL(0, 0, -0.06);
  G.hood.forEach(h => (h.visible = !look || !!look.hood));
}

function parts(P) {
  if (P._grow) return P._grow;
  const sleeve = P.arms[0].sh.children[0].material;
  const m2 = sleeve.clone(); m2.color.copy(sleeve.color);
  // arms share one material in makePerson; give the rig its own so dress() can recolour all of them together
  P.arms.forEach(a => { a.sh.children[0].material = m2; const fo = a.el.children[0]; fo.material = m2; });
  const cuffM = P.arms[0].el.children[1].material.clone(); P.arms.forEach(a => { a.el.children[1].material = cuffM; });
  // a hoodie's hood and drawstrings (hips children 1..5, added right after the torso) hide under other tops
  const hood = P.o.kind === 'hoodie' ? P.hips.children.slice(1, 6) : [];
  const G = { mat: m2, cuff: cuffM, hood };
  G.delts = P.arms.map(a => { const d = shadowy(sph(0.07, m2, 24, 16)); a.sh.add(d); return d; });
  G.chest = shadowy(sph(0.2, P.torso.material, 32, 20)); G.chest.position.set(0, 0.34, 0.0); P.hips.add(G.chest);   // torso material: a jumper's pattern carries over the chest
  G.traps = shadowy(sph(0.16, m2, 24, 14)); G.traps.position.set(0, 0.47, -0.03); P.hips.add(G.traps);
  G.base = { sh: P.arms.map(a => a.sh.position.clone()), hip: P.legs.map(l => l.hip.position.clone()), neck: P.neck.position.y, el: P.arms[0].el.position.y, rs: P.root.scale.x };
  P._grow = G; return G;
}

// m: 0..1. opts.spread: extra arm abduction (default follows m; pass 0 for poses that must keep the arms where they are)
export function grow(P, m, opts = {}) {
  const G = parts(P); m = Math.max(0, m);
  const tor = P.torso; tor.scale.set(1 + 1.15 * m, 1 + 0.12 * m, 0.8 * (1 + 1.2 * m));
  // chest and shoulders: hidden inside the torso at m = 0, they push out into a V as m grows
  G.chest.visible = m > 0.02; G.chest.scale.set(1 + 1.85 * m, 0.85 + 0.45 * m, 0.88 + 1.35 * m);
  G.traps.visible = m > 0.05; G.traps.scale.set(1 + 1.6 * m, 0.55 + 0.6 * m, 0.75 + 0.9 * m);
  P.arms.forEach((a, i) => {
    const b = G.base.sh[i];
    a.sh.position.set(b.x * (1 + 1.75 * m), b.y * (1 + 0.1 * m), b.z);
    const up = a.sh.children[0], fo = a.el.children[0], cuff = a.el.children[1];
    up.scale.set(1 + 2.1 * m, 1 + 0.22 * m, 1 + 2.1 * m); up.position.y = -0.085 * (1 + 0.22 * m);
    a.el.position.y = G.base.el * (1 + 0.22 * m);
    fo.scale.set(1 + 1.7 * m, 1 + 0.15 * m, 1 + 1.7 * m); cuff.scale.setScalar(1 + 1.6 * m);
    a.hand.scale.setScalar(1 + 0.75 * m);
    G.delts[i].scale.setScalar(0.85 + 2.6 * m); G.delts[i].visible = m > 0.01;
    const sp = opts.spread ?? 0.32 * m; a.sh.rotation.z += a.side * sp;
  });
  P.legs.forEach((l, i) => {
    const b = G.base.hip[i]; l.hip.position.set(b.x * (1 + 0.95 * m), b.y, b.z);
    const th = l.hip.children[0], shin = l.knee.children[0];
    th.scale.set(1 + 1.65 * m, 1, 1 + 1.65 * m); shin.scale.set(1 + 1.25 * m, 1, 1 + 1.25 * m); l.shoe.scale.set(1 + 0.55 * m, 1 + 0.2 * m, 1 + 0.35 * m);
  });
  P.neck.position.y = G.base.neck * (1 + 0.12 * m) - 0.035 * m;
  if (opts.height !== false) P.root.scale.setScalar(G.base.rs * (1 + 0.1 * m));
  P._m = m;
  return P;
}
export const shrink = (P) => { if (P._grow) grow(P, 0, { spread: 0 }); };

// the kid's body width in metres at m (shoulder to shoulder, arms in), for door and chair checks
export const widthAt = (m) => 2 * (0.2 * (1 + 1.75 * m) + 0.058 * (1 + 2.1 * m) + 0.02);

// stress lines on tight clothes: little arcs at a screen point (p: 0..1)
export function strain(ctx, x, y, s, p, T = 0) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  const j = Math.sin(T * 40) * 1.5;
  for (let i = 0; i < 3; i++) { const a = -0.7 + i * 0.7, r = (34 + i * 4) * s; ctx.globalAlpha = clamp(p * 2 - i * 0.3); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r + j, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * (r + 22 * s) + j, Math.sin(a) * (r + 22 * s)); ctx.stroke(); }
  ctx.restore();
}
