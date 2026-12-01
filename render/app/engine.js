// Rendering engine: stylized toon 3D world + flat 2D character cards.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const W = 1080, H = 1920;
export { THREE };

// ---------- deterministic random ----------
let _seed = 12345;
export function srand(s) { _seed = s; }
export function rand() { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; }
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => { t = clamp(t); return 1 - (1 - t) * (1 - t) * (1 - t); };
export const easeIn = (t) => { t = clamp(t); return t * t * t; };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function lerpV(a, b, t) { return new THREE.Vector3(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t)); }
// piecewise path through keys [[t, vec], ...] with easing per segment
export function path(keys, t, e = ease) {
  if (t <= keys[0][0]) return keys[0][1].clone();
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) return lerpV(a, b, e((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1].clone();
}
export function pathN(keys, t, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) return lerp(a, b, e((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
}

// ---------- renderer ----------
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

export const camera = new THREE.PerspectiveCamera(42, W / H, 0.05, 2000);

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, lift: { value: 0.07 }, gain: { value: 1.0 }, sat: { value: 1.15 },
    tint: { value: new THREE.Vector3(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float lift, gain, sat, vig, flash; uniform vec3 tint; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb * tint * gain;
      float l = dot(col, vec3(0.299,0.587,0.114));
      col = mix(vec3(l), col, sat);
      col = lift + col*(1.0-lift);
      vec2 d = vUv-0.5; d.x*=0.75; float v = 1.0 - vig*smoothstep(0.25,0.75,length(d));
      col *= v;
      col = mix(col, vec3(1.0), flash);
      gl_FragColor = vec4(clamp(col,0.0,1.0), 1.0);
    }`,
};

export let scene = new THREE.Scene();
let composer, bloom, grade;
export function buildComposer() {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.5, 0.95);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
}
export function setScene(s) { scene = s; buildComposer(); }
export function setGrade(o) { for (const k in o) { if (k === 'tint') grade.uniforms.tint.value.set(...o.tint); else grade.uniforms[k].value = o[k]; } }
export function setBloom(strength, threshold = 0.95, radius = 0.5) { bloom.strength = strength; bloom.threshold = threshold; bloom.radius = radius; }
export function render() { composer.render(); }

// ---------- materials ----------
function gradientMap(steps) {
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => { data.set([v, v, v, 255], i * 4); });
  const t = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
const GRAD = gradientMap([110, 185, 255]);
const matCache = new Map();
export function toon(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (matCache.has(key) && !opts.unique) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...opts });
  delete m.unique;
  matCache.set(key, m); return m;
}
export const outlineMat = new THREE.ShaderMaterial({
  uniforms: { thick: { value: 0.025 }, col: { value: new THREE.Color(0x231a14) } },
  vertexShader: `uniform float thick; void main(){ vec3 p = position + normalize(normal)*thick; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0);} `,
  fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.0);} `,
  side: THREE.BackSide,
});
export function outlined(mesh, thick = 0.025) {
  const o = new THREE.Mesh(mesh.geometry, thick === 0.025 ? outlineMat : outlineMat.clone());
  if (thick !== 0.025) o.material.uniforms.thick.value = thick;
  mesh.add(o); return mesh;
}
export function mesh(geo, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, outline = 0.025, cast = true, recv = true, mat } = {}) {
  const m = new THREE.Mesh(geo, mat || toon(color));
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
  m.castShadow = cast; m.receiveShadow = recv;
  if (outline) outlined(m, outline / Math.max(sx, sy, sz));
  return m;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// canvas texture helper
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData.canvas = c; t.userData.ctx = g; return t;
}

// ---------- sky ----------
export function sky(top, horizon, bottom, sunDir = null, sunCol = 0xffffff) {
  const geo = new THREE.SphereGeometry(900, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(horizon) }, bot: { value: new THREE.Color(bottom) },
      sunDir: { value: sunDir ? sunDir.clone().normalize() : new THREE.Vector3(0, -1, 0) }, sunCol: { value: new THREE.Color(sunCol) } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `uniform vec3 top, hor, bot, sunDir, sunCol; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = h>0.0 ? mix(hor, top, pow(clamp(h*1.6,0.0,1.0),0.7)) : mix(hor, bot, clamp(-h*4.0,0.0,1.0));
        float s = max(dot(vP, sunDir), 0.0); c += sunCol*(pow(s, 600.0)*1.5 + pow(s, 12.0)*0.25);
        gl_FragColor = vec4(c,1.0);} `,
  });
  const s = new THREE.Mesh(geo, m); s.renderOrder = -10; return s;
}
export function clouds(group, n, rng = [150, 400], hRange = [60, 160], col = 0xffffff, emissive = 0x445566) {
  for (let i = 0; i < n; i++) {
    const c = new THREE.Group(); const k = 4 + Math.floor(rand() * 4);
    for (let j = 0; j < k; j++) {
      const r = 8 + rand() * 10;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), toon(col, { emissive }));
      m.position.set(j * 11 - k * 5 + rand() * 4, rand() * 5, rand() * 6); m.scale.y = 0.7; c.add(m);
    }
    const a = rand() * Math.PI * 2, d = lerp(rng[0], rng[1], rand());
    c.position.set(Math.cos(a) * d, lerp(hRange[0], hRange[1], rand()), Math.sin(a) * d);
    c.lookAt(0, c.position.y, 0); group.add(c);
  }
}

// ---------- lighting presets ----------
export const PRESETS = {
  day: { sky: [0x4f9be8, 0xcfe6f7, 0x8fb86a], fog: [0xcfe2f2, 60, 420], hemi: [0xdcecff, 0x6f8f4a, 1.25], sun: [0xfff2dc, 2.6, [30, 40, 25]], exp: 1.0, grade: { lift: 0.07, sat: 1.15, tint: [1, 1, 1], vig: 0.2 } },
  overcast: { sky: [0x8ea9c2, 0xd6dde3, 0x8a9c78], fog: [0xc9d2da, 40, 300], hemi: [0xe2e8ee, 0x6b7a5a, 1.6], sun: [0xeef2f6, 0.9, [10, 40, 20]], exp: 1.0, grade: { lift: 0.09, sat: 0.95, tint: [0.98, 1.0, 1.03], vig: 0.18 } },
  golden: { sky: [0x6a7fc0, 0xffc58a, 0x9a8a5a], fog: [0xf0c89a, 50, 380], hemi: [0xffd9b0, 0x6a5a3a, 0.9], sun: [0xffb062, 2.8, [-40, 12, 20]], exp: 1.0, grade: { lift: 0.07, sat: 1.2, tint: [1.06, 0.98, 0.9], vig: 0.25 } },
  morning: { sky: [0x7fa6cf, 0xe3ecf2, 0x8aa07a], fog: [0xdfe7ee, 30, 260], hemi: [0xd8e6f4, 0x6a7a60, 1.3], sun: [0xf2f0ff, 1.8, [40, 18, 30]], exp: 1.0, grade: { lift: 0.09, sat: 1.0, tint: [0.96, 1.0, 1.06], vig: 0.2 } },
  sunset: { sky: [0x5a4f9a, 0xff8f6a, 0x7a5a5a], fog: [0xe8907a, 40, 340], hemi: [0xffb0a0, 0x5a4a5a, 0.8], sun: [0xff8a4a, 2.6, [-50, 8, -10]], exp: 1.0, grade: { lift: 0.07, sat: 1.25, tint: [1.08, 0.95, 0.92], vig: 0.28 } },
  night: { sky: [0x0c1640, 0x24407a, 0x101a30], fog: [0x1c2f5a, 30, 260], hemi: [0x5a78c8, 0x18203a, 0.75], sun: [0x9ab8ff, 1.2, [-30, 40, -20]], exp: 1.05, grade: { lift: 0.06, sat: 1.25, tint: [0.88, 0.95, 1.12], vig: 0.32 } },
  interior: { sky: [0x4f9be8, 0xcfe6f7, 0x8fb86a], fog: [0x3a2a1e, 25, 140], hemi: [0xffd6a8, 0x3a2a1a, 0.55], sun: [0xfff2dc, 1.6, [30, 40, 25]], exp: 1.0, grade: { lift: 0.08, sat: 1.18, tint: [1.05, 0.98, 0.92], vig: 0.3 } },
  store: { sky: [0xffffff, 0xffffff, 0xffffff], fog: [0xe8eef2, 45, 220], hemi: [0xf2f8ff, 0x9aa4aa, 0.8], sun: [0xf4fbff, 0.5, [0, 30, 10]], exp: 0.82, grade: { lift: 0.08, sat: 0.7, tint: [0.95, 1.0, 1.04], vig: 0.15 } },
};
export function applyPreset(s, name, over = {}) {
  const p = { ...PRESETS[name], ...over };
  const sunPos = v3(...p.sun[2]);
  s.add(sky(p.sky[0], p.sky[1], p.sky[2], sunPos, p.sun[0]));
  s.fog = new THREE.Fog(p.fog[0], p.fog[1], p.fog[2]);
  const hemi = new THREE.HemisphereLight(p.hemi[0], p.hemi[1], p.hemi[2]); s.add(hemi);
  const sun = new THREE.DirectionalLight(p.sun[0], p.sun[1]);
  sun.position.copy(sunPos); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 200;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  s.add(sun); s.add(sun.target);
  renderer.toneMappingExposure = p.exp;
  return { hemi, sun, preset: p };
}
