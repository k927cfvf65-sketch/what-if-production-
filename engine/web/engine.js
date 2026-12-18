// ============================================================================
//  ENGINE v2 — deterministic, time-based canvas renderer.  renderFrame(T) draws global time T (seconds).
//  An episode page loads: its timeline.js (window.TIMELINE) -> this file -> lib_v2.js -> its scenes -> main boot.
//  Shots: SHOTS[id] = { draw(ctx, S), trans?, captions?, capUntil?, grain?, vignette?, noPost? }
// ============================================================================
const W = 1920, H = 1080, CX = W / 2, CY = H / 2;
const TL = window.TIMELINE;
const SHOTS = {};
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- math utils
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => (b === a ? (v >= b ? 1 : 0) : clamp((v - a) / (b - a)));
const smooth = t => t * t * (3 - 2 * t);
const E = {
  lin: t => t,
  in2: t => t * t, out2: t => 1 - (1 - t) * (1 - t),
  io2: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  in3: t => t * t * t, out3: t => 1 - Math.pow(1 - t, 3),
  io3: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out4: t => 1 - Math.pow(1 - t, 4), out5: t => 1 - Math.pow(1 - t, 5),
  outExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  ioExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outBack2: t => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  inBack: t => { const c1 = 1.70158; return (c1 + 1) * t * t * t - c1 * t * t; },
  outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1,
  smooth,
};
const P = (t, a, b, ease = E.io3) => ease(inv(a, b, t));
// keyframes [[t, v, ease?], ...]; v may be a number or an array
function KF(t, keys, ease = E.io3) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0, e0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const p = (e0 || ease)(inv(t0, t1, t));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], p)) : lerp(v0, v1, p);
    }
  }
  return keys[keys.length - 1][1];
}
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
function strHash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const pop = (t, a, d = .35) => E.outBack(inv(a, a + d, t));
const fadeIO = (t, a, b, f = .2) => Math.min(inv(a, a + f, t), 1 - inv(b - f, b, t));
function hexRGB(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(hex, a) { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; }
function mix(h1, h2, t) {
  const a = hexRGB(h1), b = hexRGB(h2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
}
const shade = (h, t) => t >= 0 ? mix(h, '#ffffff', t) : mix(h, '#000000', -t);

// ---------------------------------------------------------------- canvases and caches
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
const _cache = new Map();
// cached(key, w, h, fn(x, w, h)) — draw once, reuse every frame (rooms, sprites, blurred backgrounds)
function cached(key, w, h, fn) {
  let c = _cache.get(key);
  if (!c) { c = mkCanvas(w, h); const x = c.getContext('2d'); fn(x, w, h); _cache.set(key, c); }
  return c;
}
// blurred copy of a canvas (computed once): the only sanctioned use of ctx.filter
function blurred(key, src, px) {
  return cached(key + '|blur' + px, src.width, src.height, (x) => { x.filter = `blur(${px}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; });
}
function clearCache(prefix) { for (const k of [..._cache.keys()]) if (k.startsWith(prefix)) _cache.delete(k); }

// ---------------------------------------------------------------- timeline lookup
const shotList = TL.shots.map((s, i) => ({ ...s, end: i + 1 < TL.shots.length ? TL.shots[i + 1].start : TL.duration + 0.5 }));
const cueMap = {};
for (const c of TL.cues || []) (cueMap[c.shot] ||= {})[c.id] = c.t;
const wordsByShot = {};
for (const w of TL.words || []) (wordsByShot[w.shot] ||= []).push(w);
function shotIndexAt(T) {
  let lo = 0, hi = shotList.length - 1, r = 0;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (shotList[m].start <= T) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
}
// global time of a cue: CUE('shot', 'cue')   global start of a shot: START('shot')
const CUE = (shot, cue, fb) => (cueMap[shot] && cueMap[shot][cue] !== undefined ? cueMap[shot][cue] : fb);
const START = (shot) => { const s = shotList.find(x => x.id === shot); return s ? s.start : 0; };
function makeState(sh, T) {
  const cues = cueMap[sh.id] || {};
  return {
    id: sh.id, T, t: T - sh.start, dur: sh.end - sh.start, start: sh.start,
    c: (name, fb = 0) => (cues[name] !== undefined ? cues[name] - sh.start : fb),       // local time of <name>
    w: (word, n = 0, fb = 0) => {                                                        // local time of a spoken word
      const ws = wordsByShot[sh.id] || []; let k = 0;
      for (const x of ws) if (x.w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase())) { if (k++ === n) return x.s - sh.start; }
      return fb;
    },
    words: (wordsByShot[sh.id] || []).map(x => ({ ...x, s: x.s - sh.start, e: x.e - sh.start })),
    rnd: mulberry(strHash(sh.id)),
  };
}

// ---------------------------------------------------------------- camera
// world == screen at z = 1; cam = {x, y, z, r}: the world point at the screen centre
function camApply(ctx, cam) {
  const z = cam.z || 1;
  ctx.translate(CX, CY);
  if (cam.r) ctx.rotate(cam.r);
  ctx.scale(z, z);
  ctx.translate(-(cam.x ?? CX), -(cam.y ?? CY));
}
function withCam(ctx, cam, fn) { ctx.save(); camApply(ctx, cam); fn(ctx); ctx.restore(); }
// gentle handheld drift (pixels) — STYLE: nothing is ever fully still
function drift(t, amp = 1, seed = 0) {
  return { x: noise1(t * 0.3 + seed) * 5 * amp, y: noise1(t * 0.3 + 50 + seed) * 3.5 * amp, r: noise1(t * 0.22 + 99 + seed) * 0.002 * amp };
}
// impact shake (decaying)
function kick(t, at, amp = 10, dur = 0.4) {
  if (t < at || t > at + dur) return { x: 0, y: 0 };
  const p = (t - at) / dur, d = Math.pow(1 - p, 2.2) * amp;
  return { x: Math.sin(t * 90) * d, y: Math.cos(t * 77) * d * .7 };
}

// ---------------------------------------------------------------- post
const POST = {
  vignette(ctx, strength = 0.5, col = '#1a0f08') {
    const v = cached('vignette|' + col, W, H, (x) => {
      const g = x.createRadialGradient(CX, CY * 0.95, H * 0.36, CX, CY, H * 1.05);
      g.addColorStop(0, hexA(col, 0)); g.addColorStop(0.55, hexA(col, 0.28)); g.addColorStop(1, hexA(col, 0.92));
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    ctx.save(); ctx.globalAlpha = strength; ctx.drawImage(v, 0, 0); ctx.restore();
  },
  grain(ctx, T, amount = 0.05) {
    const idx = Math.floor(T * 24) % 8;
    const g = cached('grain' + idx, 512, 512, (x) => {
      const id = x.createImageData(512, 512), r = mulberry(1000 + idx);
      for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      x.putImageData(id, 0, 0);
    });
    ctx.save(); ctx.globalAlpha = amount; ctx.globalCompositeOperation = 'overlay';
    const ox = (idx * 137) % 512, oy = (idx * 271) % 512;
    for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) ctx.drawImage(g, x, y);
    ctx.restore();
  },
};

// ---------------------------------------------------------------- captions v2 (STYLE §5)
// TL.captions: [{ s, e, words: [{ w, s, e }], speaker? }]  — sentence case, ≤ 2 lines of ~34 characters
const CAP = { font: 'Nunito', size: 46, weight: 900, y: H * 0.905, lineH: 58, maxChars: 34, hi: '#FFD84A' };
const SPEAKERS = {};   // name -> { label, col } (episode sets these, e.g. SPEAKERS.nana = { label: 'NANA', col: '#8FB39A' })
const capList = TL.captions || [];
function captionAt(T) {
  let lo = 0, hi = capList.length - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (capList[m].s <= T) { r = m; lo = m + 1; } else hi = m - 1; }
  if (r < 0) return null; const c = capList[r]; return T <= c.e ? c : null;
}
function capLines(c) {
  if (c._lines) return c._lines;
  const lines = [[]]; let n = 0;
  for (const w of c.words) {
    const add = (n ? 1 : 0) + w.w.length;
    if (n + add > CAP.maxChars && lines[lines.length - 1].length) { lines.push([]); n = 0; }
    lines[lines.length - 1].push(w); n += (lines[lines.length - 1].length > 1 ? 1 : 0) + w.w.length;
  }
  // balance two lines
  if (lines.length === 2) {
    const all = c.words, total = all.map(w => w.w.length).reduce((a, b) => a + b, 0) + all.length - 1;
    let best = null;
    for (let k = 1; k < all.length; k++) {
      const a = all.slice(0, k).map(w => w.w.length).reduce((x, y) => x + y, 0) + k - 1;
      const b = total - a - 1;
      if (a <= CAP.maxChars + 4 && b <= CAP.maxChars + 4) { const d = Math.abs(a - b); if (!best || d < best.d) best = { k, d }; }
    }
    if (best) { lines[0] = all.slice(0, best.k); lines[1] = all.slice(best.k); }
  }
  return (c._lines = lines);
}
function drawCaption(ctx, T, opt = {}) {
  const c = captionAt(T); if (!c) return;
  const age = T - c.s, left = c.e - T;
  const a = Math.min(clamp(age / 0.08), clamp(left / 0.1));
  const lines = capLines(c);
  const baseY = (opt.y ?? CAP.y) - (lines.length - 1) * CAP.lineH;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `${CAP.weight} ${CAP.size}px ${CAP.font}`;
  ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const space = ctx.measureText(' ').width;
  // speaker tag above the caption
  if (c.speaker && SPEAKERS[c.speaker] && window.speakerTag) {
    const sp = SPEAKERS[c.speaker];
    const lw = Math.max(...lines.map(l => l.reduce((s, w) => s + ctx.measureText(w.w).width, 0) + space * (l.length - 1)));
    window.speakerTag(ctx, CX - lw / 2 + 10, baseY - CAP.size - 18, c.think ? (sp.thinkLabel || sp.label + ' THINKS') : sp.label, sp.col, clamp(age / 0.25));
    ctx.font = `${CAP.weight} ${CAP.size}px ${CAP.font}`;
  }
  lines.forEach((line, li) => {
    const widths = line.map(w => ctx.measureText(w.w).width);
    const total = widths.reduce((x, y) => x + y, 0) + space * (line.length - 1);
    let x = CX - total / 2; const y = baseY + li * CAP.lineH;
    line.forEach((w, i) => {
      const active = T >= w.s - 0.03 && T < Math.max(w.e, w.s + 0.12);
      const sc = active ? 1 + 0.06 * Math.sin(Math.PI * clamp((T - w.s + 0.03) / 0.18)) : 1;
      ctx.save();
      ctx.translate(x + widths[i] / 2, y - CAP.size * 0.35); ctx.scale(sc, sc); ctx.translate(-widths[i] / 2, CAP.size * 0.35);
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
      ctx.lineWidth = 7 * 2; ctx.strokeStyle = '#1d140e'; ctx.strokeText(w.w, 0, 0);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = active ? CAP.hi : '#ffffff'; ctx.fillText(w.w, 0, 0);
      ctx.restore();
      x += widths[i] + space;
    });
  });
  ctx.restore();
}

// ---------------------------------------------------------------- main render
const mainCanvas = document.getElementById('c');
const mctx = mainCanvas.getContext('2d', { alpha: false });
const bufA = mkCanvas(W, H), bufB = mkCanvas(W, H);
function drawShot(ctx, sh, T) {
  const S = makeState(sh, T);
  const def = SHOTS[sh.id];
  ctx.save();
  ctx.fillStyle = '#120d0a'; ctx.fillRect(0, 0, W, H);
  if (def) def.draw(ctx, S);
  else { ctx.fillStyle = '#3a3029'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#F3E6CF'; ctx.font = '800 60px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(sh.id, CX, CY); }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (def && !def.noPost) POST.vignette(ctx, def.vignette ?? 0.5);
  return S;
}
const TRANS = {};   // extra transition types registered by libraries: TRANS.name = (ctx, prev, sh, T, p, tr) => {}
function renderFrame(T) {
  const ctx = mctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const i = shotIndexAt(T), sh = shotList[i];
  const def = SHOTS[sh.id] || {};
  const lt = T - sh.start, tr = def.trans;
  if (tr && i > 0 && lt < tr.d) {
    const prev = shotList[i - 1], p = lt / tr.d;
    if (tr.type === 'fade') {
      drawShot(ctx, p < 0.5 ? prev : sh, T);
      ctx.fillStyle = `rgba(10,6,4,${1 - Math.abs(p - 0.5) * 2})`; ctx.fillRect(0, 0, W, H);
    } else if (tr.type === 'dissolve') {
      drawShot(bufA.getContext('2d'), prev, T); drawShot(ctx, sh, T);
      ctx.save(); ctx.globalAlpha = 1 - E.io2(p); ctx.drawImage(bufA, 0, 0); ctx.restore();
    } else if (tr.type === 'whip') {
      drawShot(bufA.getContext('2d'), prev, T); drawShot(bufB.getContext('2d'), sh, T);
      const e = E.ioExpo(p), dir = tr.dir || 1, bl = Math.round(Math.sin(p * Math.PI) * 6) * 6;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.filter = bl ? `blur(${bl}px)` : 'none';
      ctx.drawImage(bufA, -e * W * dir, 0); ctx.drawImage(bufB, (1 - e) * W * dir, 0);
      ctx.filter = 'none';
    } else if (TRANS[tr.type]) {
      TRANS[tr.type](ctx, prev, sh, T, p, tr);
    } else drawShot(ctx, sh, T);
  } else drawShot(ctx, sh, T);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (window.OVERLAY) window.OVERLAY(ctx, T, sh, def);         // counter plate, time-skip strip, fact cards (lib_v2)
  if (!def.noGrain) POST.grain(ctx, T, def.grain ?? 0.05);
  if (def.captions !== false && !(def.capUntil !== undefined && lt > def.capUntil)) drawCaption(ctx, T, { y: def.capY });
  const fi = window.FADE_IN ?? 0.5;                            // an episode can open on a hard cut (FADE_IN = 0)
  const f = Math.min(fi > 0 ? clamp(T / fi) : 1, clamp((TL.duration - T) / 1.0));
  if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
}
window.renderFrame = renderFrame;
window.DURATION = TL.duration;
