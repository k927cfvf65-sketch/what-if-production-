// ============================================================================
//  world3d — real-time 3D layer for v3 "Story Room 3D" (three.js, WebGL; renders headless via SwiftShader).
//  Sets are built from rounded boxes, cylinders and spheres with procedural canvas textures; light comes from a
//  sun through the windows (soft shadow maps) plus sky fill; characters are posable pebble people with a painted
//  face (the 2D face() from lib_v2 drawn into a texture on the head). The 2D engine draws this canvas, then the
//  grade, vignette, grain, scrapbook overlays and captions on top.
//  Exposes window.W3D. Scenes/sets live in sets3d.js.
// ============================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const GW = 1920, GH = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(GW, GH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const rt = new THREE.WebGLRenderTarget(GW, GH, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
const bokeh = new BokehPass(renderPass.scene, renderPass.camera, { focus: 3, aperture: 0.002, maxblur: 0.008 });
const bloom = new UnrealBloomPass(new THREE.Vector2(GW / 2, GH / 2), 0.35, 0.45, 2.4);
composer.addPass(renderPass); composer.addPass(bokeh); composer.addPass(bloom); composer.addPass(new OutputPass());

// ---------------------------------------------------------------- fast post (default)
// One MSAA scene pass, then small half/quarter-res passes, then ONE full-res pass that does depth of field,
// bloom, tone mapping and sRGB together. About 2x faster than the composer chain under SwiftShader.
// DoF: colour blurred at half res (level 1) and quarter res (level 2) with circle-of-confusion-weighted taps,
// so sharp foreground does not halo into the blurred background; the final pass blends sharp -> L1 -> L2 by
// CoC = min(|dist - focus| * aperture, maxblur) / maxblur (same parameters as the old BokehPass).
// Bloom: the UnrealBloomPass mip chain (same look: threshold 2.4, radius 0.45), added in the final pass.
const HW = GW / 2, HH = GH / 2, QW = GW / 4, QH = GH / 4;
const rtScene = new THREE.WebGLRenderTarget(GW, GH, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(GW, GH) });
rtScene.resolveDepthBuffer = true;
const mkRT = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false });
const hA = mkRT(HW, HH), hB = mkRT(HW, HH), qA = mkRT(QW, QH), qB = mkRT(QW, QH);
const quad = new FullScreenQuad(null);
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const cocGLSL = `
  #include <packing>
  uniform sampler2D tDepth; uniform float focus, aperture, maxblur, cNear, cFar;
  float cocAt(vec2 uv){ float z = -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cNear, cFar);
    return clamp(abs(z - focus) * aperture / maxblur, 0.0, 1.0); }`;
const dofU = () => ({ tDepth: { value: rtScene.depthTexture }, focus: { value: 3 }, aperture: { value: 0.004 }, maxblur: { value: 0.01 }, cNear: { value: 0.1 }, cFar: { value: 100 } });
// full -> half: 4 taps, CoC-weighted; alpha = CoC
const downMat = new THREE.ShaderMaterial({ uniforms: { tColor: { value: rtScene.texture }, px: { value: new THREE.Vector2(1 / GW, 1 / GH) }, ...dofU() }, vertexShader: VS,
  fragmentShader: `uniform sampler2D tColor; uniform vec2 px; varying vec2 vUv; ${cocGLSL}
  void main(){ vec3 s = vec3(0.0); float ws = 0.0, cc = 0.0;
    for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -0.5 : 0.5, i < 2 ? -0.5 : 0.5) * px;
      float c = cocAt(vUv + o); float w = 0.02 + c; s += texture2D(tColor, vUv + o).rgb * w; ws += w; cc += c; }
    gl_FragColor = vec4(s / ws, cc * 0.25); }` });
// separable gaussian (9 taps, spacing = step texels), CoC-weighted; alpha carried from centre
const blurMat = new THREE.ShaderMaterial({ uniforms: { tSrc: { value: null }, dir: { value: new THREE.Vector2() }, sigma: { value: 2 } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D tSrc; uniform vec2 dir; uniform float sigma; varying vec2 vUv;
  void main(){ vec4 c0 = texture2D(tSrc, vUv); float step = max(sigma * 0.75, 0.5); vec3 s = vec3(0.0); float ws = 0.0;
    for (int i = -4; i <= 4; i++) { float x = float(i) * step; vec4 t = texture2D(tSrc, vUv + dir * x);
      float w = exp(-x * x / (2.0 * sigma * sigma)) * (0.02 + t.a); s += t.rgb * w; ws += w; }
    gl_FragColor = vec4(s / ws, c0.a); }` });
// half -> quarter (bilinear centre tap averages 2x2), alpha kept
const copyMat = new THREE.ShaderMaterial({ uniforms: { tSrc: { value: null } }, vertexShader: VS,
  fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }' });
const finalMat = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3,
  uniforms: { tColor: { value: rtScene.texture }, tL1: { value: hA.texture }, tL2: { value: qA.texture }, tBloom: { value: null },
    dofOn: { value: 0 }, bloomOn: { value: 0 }, toneMappingExposure: { value: 1 }, ...dofU() },
  defines: { ACES_FILMIC_TONE_MAPPING: '', SRGB_TRANSFER: '' },
  vertexShader: `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; in vec3 position; in vec2 uv; out vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `precision highp float; in vec2 vUv; out vec4 fragColor;
    #define texture2D texture
    uniform sampler2D tColor, tL1, tL2, tBloom; uniform float dofOn, bloomOn;
    ${cocGLSL}
    #include <tonemapping_pars_fragment>
    #include <colorspace_pars_fragment>
    void main(){ vec3 c = texture(tColor, vUv).rgb;
      if (dofOn > 0.5) { float k = cocAt(vUv);
        vec3 b1 = texture(tL1, vUv).rgb, b2 = texture(tL2, vUv).rgb;
        c = k < 0.5 ? mix(c, b1, pow(k * 2.0, 1.7)) : mix(b1, b2, k * 2.0 - 1.0); }   // pow: lerped blur reads softer than its radius
      if (bloomOn > 0.5) c += texture(tBloom, vUv).rgb;
      fragColor = sRGBTransferOETF(vec4(ACESFilmicToneMapping(c), 1.0));
    }` });
function pass(m, target) { quad.material = m; renderer.setRenderTarget(target); quad.render(renderer); }
function bloomMips(src, strength) {           // UnrealBloomPass steps 1-3 without its full-res blend
  const B = bloom;
  B.highPassUniforms.tDiffuse.value = src; B.highPassUniforms.luminosityThreshold.value = B.threshold;
  pass(B.materialHighPassFilter, B.renderTargetBright);
  let inp = B.renderTargetBright;
  for (let i = 0; i < B.nMips; i++) {
    const m = B.separableBlurMaterials[i];
    m.uniforms.colorTexture.value = inp.texture; m.uniforms.direction.value = UnrealBloomPass.BlurDirectionX; pass(m, B.renderTargetsHorizontal[i]);
    m.uniforms.colorTexture.value = B.renderTargetsHorizontal[i].texture; m.uniforms.direction.value = UnrealBloomPass.BlurDirectionY; pass(m, B.renderTargetsVertical[i]);
    inp = B.renderTargetsVertical[i];
  }
  const cm = B.compositeMaterial; cm.uniforms.bloomStrength.value = strength; cm.uniforms.bloomRadius.value = B.radius;
  cm.uniforms.bloomTintColors.value = B.bloomTintColors;
  pass(cm, B.renderTargetsHorizontal[0]);
  return B.renderTargetsHorizontal[0].texture;
}

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// ---------------------------------------------------------------- helpers
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const _mats = new Map();
function mat(color, rough = 0.8, o = {}) {
  const key = color + '|' + rough + '|' + JSON.stringify(o, (k, v) => (v && v.isTexture ? v.uuid : v));
  if (!_mats.has(key)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...o });
    _mats.set(key, m);
  }
  return _mats.get(key);
}
const glossBlack = new THREE.MeshPhysicalMaterial({ color: '#0b0b0e', roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.7 });
const _tex = new Map();
// procedural canvas texture: tex(key, w, h, draw(ctx, w, h), {repeat:[x,y], srgb})
function tex(key, w, h, draw, o = {}) {
  if (_tex.has(key)) return _tex.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  _tex.set(key, t); return t;
}
function shadowy(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }
function box(w, h, d, material, r = 0.02, seg = 3) {
  return shadowy(new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)) : new THREE.BoxGeometry(w, h, d), material));
}
function cyl(rt_, rb, h, material, seg = 32) { return shadowy(new THREE.Mesh(new THREE.CylinderGeometry(rt_, rb, h, seg), material)); }
function sph(r, material, ws = 32, hs = 24) { return shadowy(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), material)); }
function at(obj, x, y, z, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }
function group(...kids) { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; }
function plane(w, h, material) { return shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), material), false, true); }

// ---------------------------------------------------------------- procedural textures
const T2 = {
  wood(c1 = '#b07a4e', seed = 7) {
    return tex('wood|' + c1 + seed, 1024, 1024, (x, w, h) => {
      const r = mulberry(seed); x.fillStyle = c1; x.fillRect(0, 0, w, h);
      const ph = 64;
      for (let i = 0; i < h / ph; i++) {
        let px = -r() * 400;
        while (px < w) {
          const pl = 300 + r() * 420; x.fillStyle = shade(c1, (r() - 0.5) * 0.16); x.fillRect(px, i * ph, pl, ph);
          x.strokeStyle = 'rgba(60,30,10,0.13)'; x.lineWidth = 1.2;
          for (let k = 0; k < 7; k++) { const yy = i * ph + 6 + r() * (ph - 12); x.beginPath(); x.moveTo(px, yy); for (let s = 0; s <= 10; s++) x.lineTo(px + pl * s / 10, yy + Math.sin(s * 1.3 + k) * 2); x.stroke(); }
          x.fillStyle = 'rgba(40,20,8,0.45)'; x.fillRect(px, i * ph, 2, ph);
          px += pl;
        }
        x.fillStyle = 'rgba(40,20,8,0.5)'; x.fillRect(0, i * ph, w, 2);
      }
    }, { repeat: [1, 1] });
  },
  tile(c1 = '#E9DCC3', c2 = '#B9926A') {
    return tex('tile|' + c1 + c2, 512, 512, (x, w, h) => {
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? c1 : c2; x.fillRect(i * s, j * s, s, s); }
      x.strokeStyle = 'rgba(60,40,20,0.25)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
      speckle(x, 0, 0, w, h, 4000, '#000', 0.05, 3, 2);
    }, { repeat: [3, 3] });
  },
  carpet(c1 = '#C7AE8A') {
    return tex('carpet|' + c1, 512, 512, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 26000, shade(c1, -0.35), 0.2, 5, 2.2); speckle(x, 0, 0, w, h, 16000, shade(c1, 0.3), 0.16, 6, 1.8); }, { repeat: [4, 4] });
  },
  paint(c1, seed = 11) {   // matte wall paint with a faint roller texture
    return tex('paint|' + c1, 512, 512, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 9000, '#000', 0.035, seed, 2.5); speckle(x, 0, 0, w, h, 6000, '#fff', 0.04, seed + 1, 2); }, { repeat: [2, 2] });
  },
  wallpaper(c1 = '#EADBC0', motif = '#C9A97A') {
    return tex('wallpaper|' + c1 + motif, 512, 512, (x, w, h) => {
      x.fillStyle = c1; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 6000, '#000', 0.03, 4, 2);
      x.fillStyle = motif;
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
        const cx = i * w / 6 + (j % 2) * w / 12 + w / 24, cy = j * h / 6 + h / 12;
        x.save(); x.translate(cx, cy); x.rotate(0.5);
        for (let k = 0; k < 3; k++) { x.rotate(TAU / 3); x.beginPath(); x.ellipse(0, -9, 4, 9, 0, 0, TAU); x.fill(); }
        x.restore();
      }
    }, { repeat: [3, 2] });
  },
  gingham(c = '#d9623c') {
    return tex('gingham|' + c, 256, 256, (x, w, h) => {
      x.fillStyle = '#f6efe2'; x.fillRect(0, 0, w, h); x.fillStyle = hexA(c, 0.45);
      for (let i = 0; i < 8; i += 2) { x.fillRect(i * w / 8, 0, w / 8, h); x.fillRect(0, i * h / 8, w, h / 8); }
    }, { repeat: [6, 6] });
  },
  stripes(c1, c2, n = 10) {
    return tex('stripes|' + c1 + c2 + n, 256, 256, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); x.fillStyle = c2; for (let i = 0; i < n; i += 2) x.fillRect(i * w / n, 0, w / n * 0.6, h); }, { repeat: [1, 1] });
  },
};

// ---------------------------------------------------------------- sky backdrops seen through windows
function skyTex(kind = 'morning', street = 'houses') {
  return tex('sky|' + kind + street, 1024, 512, (x, w, h) => {
    const sk = { morning: ['#8fc1ea', '#f8dfb8'], day: ['#77b0e4', '#d6e9f6'], dusk: ['#5c5d9c', '#f4a56c'], night: ['#0e1430', '#2a3365'] }[kind];
    x.fillStyle = lg(x, 0, 0, 0, h, [[0, sk[0]], [1, sk[1]]]); x.fillRect(0, 0, w, h);
    if (kind !== 'night') {
      x.fillStyle = 'rgba(255,255,255,0.85)';
      for (const [cx, cy, s] of [[0.18, 0.2, 1], [0.55, 0.12, 1.3], [0.82, 0.28, 0.8], [0.4, 0.32, 0.6]]) { const X = cx * w, Y = cy * h, R = 34 * s; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.arc(X + R, Y + 8, R * 0.8, 0, TAU); x.arc(X - R, Y + 10, R * 0.7, 0, TAU); x.fill(); }
    } else { const r = mulberry(3); x.fillStyle = '#fff8d0'; for (let i = 0; i < 80; i++) { x.globalAlpha = 0.4 + r() * 0.6; x.fillRect(r() * w, r() * h * 0.6, 2, 2); } x.globalAlpha = 1; }
    const r = mulberry(9), base = h; let hx = -30;
    // far trees
    x.fillStyle = kind === 'night' ? '#1b2342' : mix('#7d9a74', sk[1], 0.35);
    for (let i = 0; i < 22; i++) { x.beginPath(); x.arc(i * 52 + r() * 20, base - h * 0.42 + r() * 30, 40 + r() * 20, 0, TAU); x.fill(); }
    while (hx < w + 30) {
      const hw = 120 + r() * 90, hh = h * (0.3 + r() * 0.12), col = kind === 'night' ? '#252c4c' : mix(['#c08a68', '#d7b48c', '#a8765a', '#cfa184'][Math.floor(r() * 4)], sk[1], 0.25);
      x.fillStyle = col; x.fillRect(hx, base - hh, hw, hh);
      x.beginPath(); x.moveTo(hx - 10, base - hh); x.lineTo(hx + hw / 2, base - hh - 55); x.lineTo(hx + hw + 10, base - hh); x.closePath(); x.fillStyle = shade(col, -0.3); x.fill();
      x.fillStyle = kind === 'night' ? '#ffd27a' : 'rgba(255,255,255,0.45)';
      x.fillRect(hx + hw * 0.22, base - hh * 0.72, 18, 22); x.fillRect(hx + hw * 0.62, base - hh * 0.72, 18, 22);
      hx += hw + 18;
    }
    x.fillStyle = kind === 'night' ? '#141a33' : '#6f8f5a'; x.fillRect(0, h - 30, w, 30);
  });
}

// ---------------------------------------------------------------- room shell with window holes
// spec: { w, d, h, wall: material, floor: material, ceil?: material, windows: [{ wall:'back'|'left'|'right', c, y0, w, h }],
//         walls: ['back','left','right'], skirting: color, sky: 'morning' }  Floor centre at the origin; back wall at z = -d/2.
function roomShell(spec) {
  const g = new THREE.Group(), th = 0.12, { w, d, h } = spec;
  const floor = box(w + th * 2, 0.1, d + th * 2, spec.floor, 0); floor.position.y = -0.05; floor.castShadow = false; g.add(floor);
  if (spec.ceil) { const c = box(w + th * 2, 0.1, d + th * 2, spec.ceil, 0); c.position.y = h + 0.05; g.add(c); }
  const wallDefs = {
    back: { len: w, place: (m, a, b) => m.position.set(a, b, -d / 2 - th / 2), rot: 0 },
    left: { len: d, place: (m, a, b) => m.position.set(-w / 2 - th / 2, b, a), rot: Math.PI / 2 },
    right: { len: d, place: (m, a, b) => m.position.set(w / 2 + th / 2, b, -a), rot: -Math.PI / 2 },
  };
  for (const name of spec.walls || ['back', 'left', 'right']) {
    const def = wallDefs[name], wins = (spec.windows || []).filter(o => o.wall === name).sort((a, b) => a.c - b.c);
    const pieces = [];          // [a0, a1, y0, y1] along the wall (a from -len/2 to len/2)
    let a = -def.len / 2 - th;
    for (const o of wins) {
      pieces.push([a, o.c - o.w / 2, 0, h]);
      pieces.push([o.c - o.w / 2, o.c + o.w / 2, 0, o.y0]);
      pieces.push([o.c - o.w / 2, o.c + o.w / 2, o.y0 + o.h, h]);
      a = o.c + o.w / 2;
    }
    pieces.push([a, def.len / 2 + th, 0, h]);
    for (const [a0, a1, y0, y1] of pieces) {
      if (a1 - a0 < 1e-3 || y1 - y0 < 1e-3) continue;
      const m = box(a1 - a0, y1 - y0, th, spec.wall, 0);
      m.rotation.y = def.rot; def.place(m, (a0 + a1) / 2, (y0 + y1) / 2); g.add(m);
    }
    // skirting
    const sk = box(def.len, 0.1, 0.03, mat(spec.skirting || '#efe6d6', 0.6), 0.005); sk.rotation.y = def.rot; def.place(sk, 0, 0.05);
    const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), def.rot); sk.position.addScaledVector(n, th / 2 + 0.015); g.add(sk);
    for (const o of wins) g.add(windowFrame(name, o, def, th, spec));
  }
  return g;
}
function windowFrame(wallName, o, def, th, spec) {
  const g = new THREE.Group(), fm = mat('#f6f1e8', 0.5), fw = 0.06;
  const add = (m, a, y, dz = 0) => { m.rotation.y = def.rot; def.place(m, a, y); const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), def.rot); m.position.addScaledVector(n, dz); g.add(m); };
  add(box(o.w + fw * 2, fw, th + 0.04, fm, 0.01), o.c, o.y0 + o.h + fw / 2);
  add(box(o.w + fw * 2, fw, th + 0.04, fm, 0.01), o.c, o.y0 - fw / 2);
  add(box(fw, o.h, th + 0.04, fm, 0.01), o.c - o.w / 2 - fw / 2, o.y0 + o.h / 2);
  add(box(fw, o.h, th + 0.04, fm, 0.01), o.c + o.w / 2 + fw / 2, o.y0 + o.h / 2);
  add(box(0.035, o.h, 0.04, fm, 0.008), o.c, o.y0 + o.h / 2);                                // mullion
  add(box(o.w, 0.035, 0.04, fm, 0.008), o.c, o.y0 + o.h * 0.55);                              // transom
  add(box(o.w + 0.3, 0.035, 0.2, fm, 0.01), o.c, o.y0 - 0.02, th / 2 + 0.08);                 // sill
  // backdrop outside: a big emissive picture a few metres out
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(o.w * 5, o.h * 3.2), new THREE.MeshBasicMaterial({ map: skyTex(spec.sky || 'morning'), toneMapped: true }));
  add(sky, o.c, o.y0 + o.h * 0.7, -3.2);
  return g;
}

// ---------------------------------------------------------------- lights for a set
// { sun: { dir: [x,y,z] (towards the light), col, int, target:[x,y,z], area }, sky: [skyCol, groundCol, int], fill: [{pos, col, int, dist}] }
function lightRig(scene, o) {
  const s = o.sun || {};
  const sun = new THREE.DirectionalLight(s.col || '#ffd7a3', s.int ?? 3.2);
  const tgt = V3(s.target || [0, 0, 0]);
  sun.position.copy(tgt).add(V3(s.dir || [-2, 4, 3]).normalize().multiplyScalar(12));
  sun.target.position.copy(tgt); scene.add(sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const A = s.area || 6; Object.assign(sun.shadow.camera, { left: -A, right: A, top: A, bottom: -A, near: 0.5, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3; sun.shadow.blurSamples = 12;
  scene.add(sun);
  const [sc, gc, si] = o.sky || ['#fff1dc', '#8a6a50', 1.1];
  const hemi = new THREE.HemisphereLight(sc, gc, si); scene.add(hemi);
  const fills = (o.fill || []).map(f => { const p = new THREE.PointLight(f.col || '#ffd9a8', f.int ?? 2, f.dist ?? 6, 2); p.position.copy(V3(f.pos)); scene.add(p); return p; });
  scene.environment = envTex; scene.environmentIntensity = o.envInt ?? 0.35;
  return { sun, hemi, fills };
}

// ---------------------------------------------------------------- pebble people 3D
// Poses: per arm [abduct, forward, elbow] in radians (forward < 0 raises the arm in front).
const POSES = {
  down: { l: [0.12, 0.05, -0.15], r: [0.12, 0.05, -0.15] },
  relax: { l: [0.18, -0.1, -0.35], r: [0.18, -0.1, -0.35] },
  wave: { l: [0.12, 0.05, -0.15], r: [2.5, -0.25, -0.5] },
  cheer: { l: [2.6, -0.2, -0.3], r: [2.6, -0.2, -0.3] },
  shrug: { l: [0.95, -0.5, -1.4], r: [0.95, -0.5, -1.4] },
  hug: { l: [0.35, -1.35, -0.35], r: [0.35, -1.35, -0.35] },
  reach: { l: [0.2, -1.2, -0.25], r: [0.2, -1.2, -0.25] },
  table: { l: [0.18, -0.75, -0.75], r: [0.18, -0.75, -0.75] },
  write: { l: [0.16, -0.7, -0.85], r: [0.1, -0.85, -0.95] },
  hips: { l: [0.65, 0.25, -1.7], r: [0.65, 0.25, -1.7] },
  think: { l: [0.12, 0.05, -0.15], r: [0.15, -0.55, -2.3] },
  cheeks: { l: [0.4, -0.9, -2.2], r: [0.4, -0.9, -2.2] },
  point: { l: [0.12, 0.05, -0.15], r: [0.25, -1.45, -0.05] },
  hold: { l: [0.18, -0.75, -1.05], r: [0.18, -0.75, -1.05] },          // both hands in front of the chest (book, tin, cards)
  phone: { l: [0.12, 0.05, -0.15], r: [0.12, -0.95, -1.45] },          // looking at a phone in the right hand
  phone2: { l: [0.18, -0.85, -1.3], r: [0.12, -0.95, -1.45] },         // phone in both hands, thumbs typing
  ear: { l: [0.12, 0.05, -0.15], r: [0.55, -0.55, -2.55] },             // phone to the ear
  present: { l: [0.12, 0.05, -0.15], r: [0.35, -2.35, -0.35] },         // holding something up high
  type: { l: [0.2, -0.6, -0.9], r: [0.2, -0.6, -0.9] },                // hands on a keyboard
  facepalm: { l: [0.12, 0.05, -0.15], r: [0.32, -1.05, -2.45] },
  cross: { l: [0.42, -0.75, -1.95], r: [0.42, -0.75, -1.95] },         // arms folded
  beg: { l: [0.3, -1.1, -1.2], r: [0.3, -1.1, -1.2] },                  // hands together, pleading
  knock: { l: [0.12, 0.05, -0.15], r: [0.4, -1.2, -1.7] },
  ball: { l: [0.35, -0.55, -0.95], r: [0.12, 0.05, -0.15] },           // football under the left arm
  stretch: { l: [2.75, -0.1, -0.1], r: [2.75, -0.1, -0.1] },
};
function lerpPose(a, b, t) { const f = (x, y) => x.map((v, i) => lerp(v, y[i], t)); return { l: f(a.l, b.l), r: f(a.r, b.r) }; }

function torsoTex(o) {
  return tex('torso|' + o.col + '|' + o.kind, 512, 256, (x, w, h) => {
    x.fillStyle = o.col; x.fillRect(0, 0, w, h);
    speckle(x, 0, 0, w, h, 5000, '#000', 0.05, 8, 2); speckle(x, 0, 0, w, h, 3000, '#fff', 0.04, 9, 2);
    x.fillStyle = shade(o.col, -0.14); x.fillRect(0, h - 26, w, 26);                     // hem band (bottom of canvas = bottom of torso)
    const cx = w / 2;
    if (o.kind === 'cardigan') {
      x.fillStyle = '#F4ECDD'; x.beginPath(); x.moveTo(cx - 34, 0); x.lineTo(cx + 34, 0); x.lineTo(cx, h * 0.5); x.closePath(); x.fill();
      x.strokeStyle = shade(o.col, -0.3); x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 34, 0); x.lineTo(cx, h * 0.5); x.lineTo(cx + 34, 0); x.moveTo(cx, h * 0.5); x.lineTo(cx, h); x.stroke();
      x.fillStyle = '#efe6d2'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx - 9, h * 0.58 + k * 30, 6, 0, TAU); x.fill(); }
    } else if (o.kind === 'hoodie') {
      x.strokeStyle = shade(o.col, -0.3); x.lineWidth = 4;
      x.beginPath(); x.moveTo(cx - 70, h - 26); x.lineTo(cx - 55, h * 0.5); x.lineTo(cx + 55, h * 0.5); x.lineTo(cx + 70, h - 26); x.stroke();
      x.setLineDash([6, 6]); x.lineWidth = 2; x.strokeStyle = shade(o.col, 0.2); x.beginPath(); x.moveTo(cx - 64, h - 30); x.lineTo(cx - 51, h * 0.53); x.lineTo(cx + 51, h * 0.53); x.lineTo(cx + 64, h - 30); x.stroke(); x.setLineDash([]);
    } else if (o.kind === 'coat' || o.kind === 'labcoat') {
      const lap = o.kind === 'labcoat' ? '#d9dde2' : shade(o.col, -0.25), shirt = o.kind === 'labcoat' ? '#8fb0d6' : '#f1e6d2';
      x.fillStyle = shirt; x.beginPath(); x.moveTo(cx - 40, 0); x.lineTo(cx + 40, 0); x.lineTo(cx, h * 0.55); x.closePath(); x.fill();
      x.fillStyle = lap; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx + sd * 40, 0); x.lineTo(cx + sd * 78, 0); x.lineTo(cx + sd * 30, h * 0.42); x.lineTo(cx, h * 0.58); x.closePath(); x.fill(); }
      x.strokeStyle = shade(o.col, -0.35); x.lineWidth = 3; x.beginPath(); x.moveTo(cx, h * 0.58); x.lineTo(cx, h); x.stroke();
      x.fillStyle = o.kind === 'labcoat' ? '#c9cdd3' : '#2a1d14'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx - 12, h * 0.64 + k * 26, 5.5, 0, TAU); x.fill(); }
      if (o.kind === 'labcoat') { x.strokeStyle = '#b9bec6'; x.lineWidth = 3; x.strokeRect(cx + 40, h * 0.55, 56, 44); x.fillStyle = '#1f3f8a'; x.fillRect(cx + 52, h * 0.5, 6, 22); }
    } else if (o.kind === 'jumper') {
      x.strokeStyle = shade(o.col, -0.22); x.lineWidth = 3; for (let k = 0; k < w; k += 10) { x.beginPath(); x.moveTo(k, h - 26); x.lineTo(k, h); x.stroke(); }
    }
  });
}

// o: { col, legCol, shoeCol, iris, kind: 'hoodie'|'cardigan'|'jumper', acc: ['bun','glasses','cap'], s, seed }
function makePerson(o) {
  const s = o.s || 1, col = o.col;
  const cloth = new THREE.MeshStandardMaterial({ color: '#ffffff', map: torsoTex(o), roughness: 0.88 });
  const sleeve = mat(col, 0.88);
  const root = new THREE.Group(); root.scale.setScalar(s);
  const body = new THREE.Group(); root.add(body);                          // squash/stretch + lean pivot at the feet
  const hips = new THREE.Group(); hips.position.y = 0.37; body.add(hips);
  // torso (lathe, front = +z at u = 0.5)
  const prof = [[0.0, 0], [0.19, 0.005], [0.225, 0.04], [0.24, 0.16], [0.235, 0.32], [0.205, 0.42], [0.15, 0.475], [0.07, 0.5], [0.0, 0.505]].map(([r, y]) => new THREE.Vector2(r, y));
  const torsoG = new THREE.LatheGeometry(prof, 40, Math.PI, Math.PI * 2);
  const torso = shadowy(new THREE.Mesh(torsoG, cloth)); torso.scale.z = 0.8; hips.add(torso);
  if (o.kind === 'hoodie') {
    const hood = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 12, 28), mat(shade(col, -0.12), 0.9)));
    hood.rotation.x = Math.PI / 2 - 0.35; hood.position.set(0, 0.48, -0.04); hood.scale.set(1.15, 1, 0.8); hips.add(hood);
    for (const sx of [-0.045, 0.045]) {
      const st = cyl(0.005, 0.005, 0.11, mat('#f6f1ea', 0.7), 8); st.position.set(sx, 0.4, 0.192); st.rotation.x = 0.28; hips.add(st);
      const tip = sph(0.01, mat('#f6f1ea', 0.7), 10, 8); tip.position.set(sx, 0.345, 0.208); hips.add(tip);
    }
  }
  // legs
  const legMat = mat(o.legCol || '#3d4b66', 0.85), shoeMat = mat(o.shoeCol || '#f2ede4', 0.6);
  const legs = [-1, 1].map(side => {
    const hip = new THREE.Group(); hip.position.set(side * 0.1, 0.02, 0); hips.add(hip);
    const thigh = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.12, 6, 14), legMat)); thigh.position.y = -0.09; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.18; hip.add(knee);
    const shin = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.1, 6, 14), legMat)); shin.position.y = -0.08; knee.add(shin);
    const shoe = box(0.13, 0.075, 0.2, shoeMat, 0.035); shoe.position.set(0, -0.17, 0.035); knee.add(shoe);
    return { hip, knee, shoe };
  });
  // arms
  const arms = [-1, 1].map(side => {
    const sh = new THREE.Group(); sh.position.set(side * 0.2, 0.42, 0); hips.add(sh);
    const up = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.12, 6, 14), sleeve)); up.position.y = -0.085; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.17; sh.add(el);
    const fo = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.1, 6, 14), sleeve)); fo.position.y = -0.075; el.add(fo);
    const cuff = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 18), mat(shade(col, -0.15), 0.9))); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.14; el.add(cuff);
    const hand = sph(0.066, glossBlack, 24, 18); hand.position.y = -0.19; el.add(hand);
    const tip = new THREE.Group(); tip.position.y = -0.2; el.add(tip);             // attach props here
    return { sh, el, hand, tip, side };
  });
  // head
  const neck = new THREE.Group(); neck.position.y = 0.49; hips.add(neck);
  const headG = new THREE.Group(); headG.position.y = 0.235; neck.add(headG);
  const R = 0.265;
  const head = sph(R, glossBlack, 48, 36); headG.add(head);
  // painted face on a slightly larger partial sphere
  const fc = document.createElement('canvas'); fc.width = fc.height = 512;
  const faceTex = new THREE.CanvasTexture(fc); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: 0.42, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const PH = 2.0, TH0 = 0.55, THL = 1.8;
  const faceMesh = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 48, 40, Math.PI / 2 - PH / 2, PH, TH0, THL), faceMat);
  faceMesh.renderOrder = 2; headG.add(faceMesh);
  const acc = o.acc || [];
  if (acc.includes('glasses')) {
    const gm = new THREE.MeshStandardMaterial({ color: '#d8b36a', roughness: 0.3, metalness: 0.9 });
    for (const sx of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.009, 10, 32), gm); rim.position.set(sx * 0.093, 0.0, R * 0.96); rim.rotation.y = sx * 0.33; headG.add(rim);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), gm); arm.rotation.x = Math.PI / 2; arm.position.set(sx * 0.2, 0.01, 0.13); arm.rotation.z = 0; headG.add(arm);
    }
    const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16, Math.PI), gm); bridge.position.set(0, 0.012, R * 1.02); headG.add(bridge);
  }
  if (acc.includes('bun')) {
    const hairTex = tex('hair-silver2', 512, 256, (x, w, h) => {
      x.fillStyle = '#dedad3'; x.fillRect(0, 0, w, h); const r = mulberry(21);
      for (let i = 0; i < 260; i++) { const x0 = r() * w; x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(120,112,104,0.22)'; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(x0, 0); x.bezierCurveTo(x0 + 12, h * 0.35, x0 - 10, h * 0.7, x0 + (r() - 0.5) * 20, h); x.stroke(); }
    });
    const hm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: hairTex, roughness: 0.5, envMapIntensity: 0.6 });
    const cap = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 48, 24, 0, TAU, 0, 0.95), hm)); cap.rotation.x = -0.5; headG.add(cap);
    const bun = sph(R * 0.33, hm, 28, 20); bun.scale.set(1, 0.85, 1); bun.position.set(0, R * 0.86, -R * 0.55); headG.add(bun);
    const band = shadowy(new THREE.Mesh(new THREE.TorusGeometry(R * 0.24, R * 0.035, 8, 24), mat('#8FB39A', 0.6))); band.position.copy(bun.position).add(new THREE.Vector3(0, -R * 0.12, R * 0.1)); band.rotation.x = 1.0; headG.add(band);
  }
  if (acc.includes('ponytail')) {
    const tail = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.24, R * 0.55, 8, 16), glossBlack));
    tail.position.set(0, -R * 0.12, -R * 1.08); tail.rotation.x = 0.22; headG.add(tail);
    const tie = shadowy(new THREE.Mesh(new THREE.TorusGeometry(R * 0.2, R * 0.06, 8, 20), mat(o.tieCol || '#E0A93A', 0.5)));
    tie.position.set(0, R * 0.3, -R * 0.98); tie.rotation.x = 1.75; headG.add(tie);
  }
  if (acc.includes('beard')) {
    const bd = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 40, 20, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.62, Math.PI * 0.3), mat('#2a1f18', 0.9)));
    headG.add(bd);
  }
  if (acc.includes('cap')) {
    const cm = mat(o.capCol || '#E0A93A', 0.7);
    const c = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 36, 18, 0, TAU, 0, 1.25), cm)); c.rotation.x = 0.1; headG.add(c);
    const peak = box(R * 1.1, 0.02, R * 0.8, cm, 0.01); peak.position.set(0, R * 0.42, -R * 1.05); peak.rotation.x = 0.25; headG.add(peak);
  }
  const P = { root, body, hips, torso, legs, arms, neck, headG, head, faceMesh, fc, faceTex, R, o, _faceKey: '' };
  if (o.silhouette) {                         // anonymous figure: one matte near-black material, no face
    const sm = mat('#0b0a0c', 0.85); root.traverse(m => { if (m.isMesh && m !== faceMesh) m.material = sm; }); faceMesh.visible = false;
  }
  // props carried in the right hand
  P.hold = (obj, side = 1) => { const a = arms[side > 0 ? 1 : 0]; a.tip.add(obj); return obj; };
  P.set = (st) => setPerson(P, st);
  P.set({});
  return P;
}
// st: { pos:[x,y,z], ry, sq, lean, pose (name|{l,r}), pose2, mix, walk (phase|undefined), seated, headYaw, headPitch, headRoll,
//       face, look:{x,y}, talk, T, blink, bob, armsAdd:{l:[..],r:[..]} }
function setPerson(P, st) {
  const T = st.T || 0, o = P.o;
  if (st.pos) P.root.position.set(st.pos[0], st.pos[1] || 0, st.pos[2]);
  P.root.rotation.y = st.ry || 0;
  const breath = Math.sin(T * 2.1 + (o.seed || 1)) * 0.012;
  const sq = (st.sq ?? 1) * (1 + breath);
  P.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  P.body.rotation.x = st.lean || 0; P.body.rotation.z = st.leanZ || 0;
  // pose
  let pose = typeof st.pose === 'string' ? POSES[st.pose] : (st.pose || POSES.down);
  if (st.pose2) pose = lerpPose(pose, typeof st.pose2 === 'string' ? POSES[st.pose2] : st.pose2, st.mix ?? 0.5);
  const walk = st.walk;
  P.arms.forEach((a, i) => {
    const p = (i ? pose.r : pose.l).slice(), add = st.armsAdd && (i ? st.armsAdd.r : st.armsAdd.l);
    if (add) for (let k = 0; k < 3; k++) p[k] += add[k] || 0;
    if (walk !== undefined) { p[1] += Math.sin(walk + (i ? 0 : Math.PI)) * 0.55; p[2] += -0.35; }
    a.sh.rotation.set(p[1], 0, a.side * p[0], 'ZXY');
    a.el.rotation.set(p[2], 0, 0);
  });
  // legs
  P.hips.position.y = 0.37; P.hips.rotation.set(st.inBed ? -(st.recline || 0) : (st.hipTilt || 0), 0, 0);
  P.legs.forEach((L, i) => {
    L.shoe.visible = !st.inBed;
    if (st.inBed) { L.hip.rotation.set(-Math.PI / 2 + (st.recline || 0), 0, (i ? 1 : -1) * 0.05); L.knee.rotation.set(0, 0, 0); }
    else if (st.seated) { L.hip.rotation.set(-Math.PI / 2 + 0.05, 0, (i ? 1 : -1) * 0.04); L.knee.rotation.set(Math.PI / 2 - 0.1, 0, 0); }
    else if (walk !== undefined) { const ph = walk + (i ? Math.PI : 0); L.hip.rotation.set(-Math.sin(ph) * 0.6, 0, 0); L.knee.rotation.set(Math.max(0, Math.cos(ph)) * 0.9, 0, 0); }
    else L.hip.rotation.set(st.stance ? (i ? -0.08 : 0.08) : 0, 0, (i ? 1 : -1) * 0.03), L.knee.rotation.set(0, 0, 0);
  });
  if (walk !== undefined) P.body.position.y = Math.abs(Math.sin(walk)) * 0.035; else P.body.position.y = st.bob || 0;
  // head
  P.neck.rotation.set(st.headPitch || 0, st.headYaw || 0, st.headRoll || 0, 'YXZ');
  // face texture (only redrawn when something visible changed)
  if (o.silhouette) return;
  const look = st.look || { x: 0, y: 0 };
  const bl = blinkAmt(T, o.seed || 1);
  const talkOpen = st.talk ? ((Math.sin(T * 17 + (o.seed || 1)) + Math.sin(T * 11.3)) > 0.2 ? 1 : 0) : -1;
  const key = [st.face || 'neutral', look.x.toFixed(2), look.y.toFixed(2), bl.toFixed(2), talkOpen, st.lids ?? '', st.braces ? 1 : 0].join('|');
  if (key !== P._faceKey) {
    P._faceKey = key;
    const x = P.fc.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 512, 512);
    x.translate(256, (Math.PI / 2 - 0.55) / 1.8 * 512); x.scale(1, 284 / 256);
    face(x, 0, 0, 236, { face: st.face || 'neutral', look, T, seed: o.seed || 1, iris: o.iris, acc: [], talk: !!st.talk, lids: st.lids, braces: st.braces });
    P.faceTex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- camera + render
const cam = new THREE.PerspectiveCamera(35, GW / GH, 0.05, 60);
// c: { pos:[x,y,z], look:[x,y,z], fov, roll, dof: { focus (m) | 'look', aperture, maxblur }, exposure, bloom }
function render(scene, c) {
  cam.fov = c.fov || 35; cam.position.copy(V3(c.pos)); cam.up.set(0, 1, 0);
  cam.lookAt(V3(c.look)); if (c.roll) cam.rotateZ(c.roll);
  cam.updateProjectionMatrix();
  const dof = c.dof, focus = dof && (dof.focus === undefined || dof.focus === 'look') ? cam.position.distanceTo(V3(c.look)) : dof && dof.focus;
  const strength = c.bloom ?? 0.35;
  if (window.W3D_POST === 'composer') {         // reference path (old chain), kept for A/B checks
    renderPass.scene = scene; renderPass.camera = cam; bokeh.scene = scene; bokeh.camera = cam;
    bokeh.enabled = !!dof;
    if (dof) { const u = bokeh.uniforms; u.focus.value = focus; u.aperture.value = dof.aperture ?? 0.004; u.maxblur.value = dof.maxblur ?? 0.01;
      u.aspect.value = GW / GH; u.nearClip.value = cam.near; u.farClip.value = cam.far; }
    bloom.strength = strength; renderer.toneMappingExposure = c.exposure ?? 1.0;
    composer.render();
    return renderer.domElement;
  }
  renderer.toneMappingExposure = 1.0;
  renderer.setRenderTarget(rtScene); renderer.render(scene, cam);
  const ac = renderer.autoClear; renderer.autoClear = false;
  const fu = finalMat.uniforms;
  fu.dofOn.value = dof ? 1 : 0;
  if (dof) {
    const maxblur = dof.maxblur ?? 0.01, R = 0.4 * maxblur * GW;     // blur radius in full-res px at CoC 1 (as BokehShader: outer taps at 0.4 * dofblur)
    for (const u of [downMat.uniforms, fu]) {
      u.focus.value = focus; u.aperture.value = dof.aperture ?? 0.004; u.maxblur.value = maxblur; u.cNear.value = cam.near; u.cFar.value = cam.far;
    }
    pass(downMat, hA);
    const s1 = R / 4 / 2, s2 = Math.sqrt((R / 2) ** 2 - (R / 4) ** 2) / 4;   // L1 sigma R/4 (CoC 0.5), L2 total sigma R/2 (CoC 1), in their own texels
    const bm = blurMat.uniforms;
    bm.sigma.value = s1; bm.tSrc.value = hA.texture; bm.dir.value.set(1 / HW, 0); pass(blurMat, hB);
    bm.tSrc.value = hB.texture; bm.dir.value.set(0, 1 / HH); pass(blurMat, hA);
    copyMat.uniforms.tSrc.value = hA.texture; pass(copyMat, qA);
    bm.sigma.value = s2; bm.tSrc.value = qA.texture; bm.dir.value.set(1 / QW, 0); pass(blurMat, qB);
    bm.tSrc.value = qB.texture; bm.dir.value.set(0, 1 / QH); pass(blurMat, qA);
  }
  fu.bloomOn.value = strength > 0 ? 1 : 0;
  if (strength > 0) fu.tBloom.value = bloomMips(rtScene.texture, strength);
  fu.toneMappingExposure.value = c.exposure ?? 1.0;
  pass(finalMat, null);
  renderer.autoClear = ac;
  return renderer.domElement;
}

window.W3D = {
  THREE, renderer, mat, glossBlack, tex, T2, box, cyl, sph, plane, at, group, shadowy, roomShell, lightRig, skyTex,
  makePerson, POSES, render, cam,
};
if (window.__w3dResolve) window.__w3dResolve(window.W3D);
