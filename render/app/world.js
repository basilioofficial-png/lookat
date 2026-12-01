// World builders: Icelandic farm (hero longhouse with interior), Law Rock (Althing), phone store.
import { THREE, toon, mesh, box, v3, rand, srand, clouds, canvasTex, outlined } from './engine.js';

const C = {
  grass: 0x7fbf4a, grass2: 0x6aa83e, turf: 0x5f9a3a, turfSide: 0x6f6a3a, wood: 0x9a6a3e, woodDark: 0x6e4a2a, plank: 0xb07a48,
  stone: 0x8f8f96, stoneDark: 0x6c6c74, dirt: 0x7a5a3e, water: 0x3f94d6, mountain: 0x7f8fa8, snow: 0xf4f8ff, fur: 0x8a7a6a,
};

function prism(w, h, len) { // triangular prism, ridge along Z
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, -len / 2); return g;
}

export function turfHouse(parent, x, z, ry = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s);
  g.add(mesh(box(4, 1.4, 6.5), C.turfSide, { y: 0.7 }));
  g.add(mesh(prism(5.2, 2.2, 7.2), C.turf, { y: 1.3 }));
  g.add(mesh(box(1.0, 1.5, 0.3), C.woodDark, { y: 0.75, z: 3.3 }));
  g.add(mesh(prism(4, 1.9, 0.25), C.plank, { y: 1.35, z: 3.32 }));
  parent.add(g); return g;
}

// Hero longhouse: interior + exterior shell, ridge slot (smoke vent) the camera can fly through.
// Long axis = X (length 16), width Z (7). Front wall (door) at z=+3.5.
export function longhouse(parent, { night = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const L = 16, Wd = 7, wallH = 2.4, ridge = 5.0, slot = 0.9;
  // floor
  g.add(mesh(box(L, 0.1, Wd), C.dirt, { y: 0.0, outline: 0 }));
  // walls: outer turf + inner planks; front wall has door gap at x=-3 (w 1.5) and window at x=3
  const wall = (x, z, w, d, h = wallH) => { g.add(mesh(box(w, h, d), C.turfSide, { x, y: h / 2, z })); };
  const inner = (x, z, w, d, h = wallH) => { g.add(mesh(box(w, h, d), C.plank, { x, y: h / 2, z, outline: 0.012 })); };
  wall(0, -Wd / 2 - 0.35, L + 1.4, 0.7); inner(0, -Wd / 2 + 0.05, L, 0.1);
  wall(-L / 2 - 0.35, 0, 0.7, Wd); inner(-L / 2 + 0.05, 0, 0.1, Wd);
  wall(L / 2 + 0.35, 0, 0.7, Wd); inner(L / 2 - 0.05, 0, 0.1, Wd);
  // front wall segments around door (x -3.75..-2.25) and window (x 2.5..3.5, y 1.2..1.9)
  const fz = Wd / 2 + 0.35, fi = Wd / 2 - 0.05;
  const seg = (x0, x1) => { const w = x1 - x0, x = (x0 + x1) / 2; wall(x, fz, w, 0.7); inner(x, fi, w, 0.1); };
  seg(-L / 2 - 0.7, -3.75); seg(-2.25, 2.5); seg(3.5, L / 2 + 0.7);
  g.add(mesh(box(1.5, 0.4, 0.7), C.turfSide, { x: -3, y: 2.2, z: fz })); // over door
  g.add(mesh(box(1.0, 1.2, 0.7), C.turfSide, { x: 3, y: 0.6, z: fz })); g.add(mesh(box(1.0, 0.5, 0.7), C.turfSide, { x: 3, y: 2.15, z: fz }));
  // door frame + open leaf
  g.add(mesh(box(0.15, 2.0, 0.8), C.woodDark, { x: -3.8, y: 1.0, z: fz })); g.add(mesh(box(0.15, 2.0, 0.8), C.woodDark, { x: -2.2, y: 1.0, z: fz }));
  const leaf = mesh(box(1.4, 1.95, 0.08), C.wood, { x: -0.7, y: 0.98, z: 0 }); const hinge = new THREE.Group(); hinge.position.set(-3.7, 0, fz + 0.35); hinge.add(leaf); hinge.rotation.y = -1.9; g.add(hinge);
  // gable ends (triangles above walls)
  for (const sx of [-1, 1]) { const gm = mesh(prism(Wd + 1.4, ridge - wallH, 0.6), C.turfSide, { x: sx * (L / 2 + 0.35), y: wallH, ry: Math.PI / 2 }); g.add(gm); }
  // roof slabs: from wall top (z=±(Wd/2+0.7), y=wallH) up to ridge slot edge (z=±slot/2, y=ridge)
  for (const sz of [-1, 1]) {
    const z0 = sz * (Wd / 2 + 0.9), z1 = sz * slot / 2, y0 = wallH - 0.15, y1 = ridge;
    const len = Math.hypot(z1 - z0, y1 - y0), ang = Math.atan2(y1 - y0, Math.abs(z1 - z0));
    const outer = mesh(box(L + 1.6, 0.5, len), C.turf, { x: 0, y: (y0 + y1) / 2 + 0.25, z: (z0 + z1) / 2, rx: sz * ang });
    const innerR = mesh(box(L, 0.08, len - 0.3), C.woodDark, { x: 0, y: (y0 + y1) / 2 - 0.05, z: (z0 + z1) / 2, rx: sz * ang, outline: 0 });
    g.add(outer); g.add(innerR);
  }
  // interior: posts, beams
  for (let x = -6; x <= 6; x += 3) for (const z of [-2.1, 2.1]) g.add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.6, 8), C.woodDark, { x, y: 1.8, z }));
  for (let x = -6; x <= 6; x += 3) g.add(mesh(box(0.18, 0.18, 4.4), C.woodDark, { x, y: 3.55, z: 0 }));
  // benches along walls
  for (const z of [-2.9, 2.9]) g.add(mesh(box(13, 0.5, 0.9), C.plank, { x: -0.5, y: 0.25, z: z }));
  // hearth (stone ring) + fire
  const hearth = new THREE.Group(); hearth.position.set(0, 0, 0); g.add(hearth);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; hearth.add(mesh(new THREE.DodecahedronGeometry(0.22), C.stone, { x: Math.cos(a) * 0.75, y: 0.15, z: Math.sin(a) * 0.55 })); }
  const flames = [];
  const fcols = [0xff7a1a, 0xffb52a, 0xffe27a];
  fcols.forEach((c, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.35 - i * 0.08, 0.9 - i * 0.15, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.6), toneMapped: false })); f.position.y = 0.45; hearth.add(f); flames.push(f); });
  const fireLight = new THREE.PointLight(0xff9a40, night ? 8 : 7, 18, 1.5); fireLight.position.set(0, 1.0, 0); fireLight.castShadow = false; hearth.add(fireLight);
  // box-bed at the far end (x=+6.4)
  const bed = new THREE.Group(); bed.position.set(6.3, 0, -1.2); g.add(bed);
  bed.add(mesh(box(2.2, 0.6, 2.6), C.wood, { y: 0.3 }));
  bed.add(mesh(box(2.0, 0.25, 2.4), C.fur, { y: 0.72 }));
  bed.add(mesh(box(0.15, 2.2, 2.6), C.woodDark, { x: -1.1, y: 1.1 })); bed.add(mesh(box(2.2, 0.15, 2.6), C.woodDark, { y: 2.2 }));
  bed.add(mesh(box(1.0, 0.3, 0.7), 0xe8e0d0, { x: 0.3, y: 0.9, z: -0.7 }));
  // table near hearth
  const table = new THREE.Group(); table.position.set(-2.4, 0, -1.4); g.add(table);
  table.add(mesh(box(2.4, 0.12, 1.2), C.plank, { y: 0.85 }));
  for (const [a, b] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]]) table.add(mesh(box(0.12, 0.85, 0.12), C.woodDark, { x: a, y: 0.42, z: b }));
  // chest with silver
  const chest = new THREE.Group(); chest.position.set(-5.5, 0, -2.2); g.add(chest);
  chest.add(mesh(box(1.2, 0.7, 0.8), C.wood, { y: 0.35 })); chest.add(mesh(box(1.22, 0.08, 0.82), 0x6a6f78, { y: 0.55 }));
  for (let i = 0; i < 14; i++) chest.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 12), 0xdfe4ee, { x: (rand() - 0.5) * 0.9, y: 0.72 + rand() * 0.06, z: (rand() - 0.5) * 0.5, rx: rand(), outline: 0.008 }));
  // hanging shields on back wall
  for (let x = -6; x <= 4; x += 2.5) g.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 20), [0xc9453a, 0x3f78c9, 0xe0b040][Math.abs(x) % 3], { x, y: 1.7, z: -3.38, rx: Math.PI / 2 }));
  // light shaft from the ridge slot (fake volumetric)
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(L * 0.8, 4.6, slot * 1.2), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.035, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  shaft.position.set(0, 2.6, 0); shaft.rotation.x = 0.25; g.add(shaft);
  // window glow plane (night)
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc070).multiplyScalar(2.2), toneMapped: false, transparent: true, opacity: night ? 1 : 0 }));
  win.position.set(3, 1.55, fz + 0.36); g.add(win);
  return { group: g, flames, fireLight, bed, table, chest, shaft, door: v3(-3, 0, fz), hinge };
}

export function animateFire(h, t) {
  h.flames.forEach((f, i) => { const k = 1 + 0.18 * Math.sin(t * 13 + i * 2) + 0.1 * Math.sin(t * 7.3 + i); f.scale.set(1, k, 1); f.rotation.y = t * (i + 1); });
  h.fireLight.intensity *= 1; h.fireLight.userData.base = h.fireLight.userData.base || h.fireLight.intensity;
  h.fireLight.intensity = h.fireLight.userData.base * (0.9 + 0.15 * Math.sin(t * 11) + 0.08 * Math.sin(t * 23));
}

export function farm(scene, { night = false, wedding = false } = {}) {
  srand(7);
  const root = new THREE.Group(); scene.add(root);
  // ground + hills
  root.add(mesh(new THREE.PlaneGeometry(900, 900), C.grass, { rx: -Math.PI / 2, outline: 0, cast: false }));
  for (let i = 0; i < 22; i++) {
    const a = rand() * Math.PI * 2, d = 35 + rand() * 120; const r = 10 + rand() * 25;
    const h = mesh(new THREE.SphereGeometry(r, 16, 10), rand() > 0.5 ? C.grass : C.grass2, { x: Math.cos(a) * d, y: -r * 0.72, z: Math.sin(a) * d + 20, sy: 0.6, outline: 0.15 });
    if (Math.sin(a) * d + 20 < -25) continue; root.add(h);
  }
  // fjord water to the north (negative z)
  const water = mesh(new THREE.PlaneGeometry(900, 300), C.water, { y: 0.05, z: -200, rx: -Math.PI / 2, outline: 0, cast: false, mat: new THREE.MeshToonMaterial({ color: C.water, emissive: 0x0a2a4a }) });
  root.add(water);
  root.add(mesh(box(900, 1.2, 4), 0x9a8a6a, { y: -0.4, z: -48, outline: 0 })); // shore
  // mountains around the fjord
  for (let i = 0; i < 16; i++) {
    const x = -260 + i * 34 + rand() * 10, z = -150 - rand() * 120, h = 60 + rand() * 70, r = 35 + rand() * 25;
    const m = mesh(new THREE.ConeGeometry(r, h, 7), C.mountain, { x, y: h / 2 - 2, z, ry: rand() * 3, outline: 0.4 }); root.add(m);
    root.add(mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 7), C.snow, { x, y: h - h * 0.17 - 2, z, ry: m.rotation.y, outline: 0 }));
  }
  // longship on the fjord
  const ship = new THREE.Group(); ship.position.set(-25, 0.3, -90); root.add(ship);
  ship.add(mesh(box(14, 1.6, 3.2), C.woodDark, { y: 0.6 })); ship.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 10), C.woodDark, { y: 5 }));
  ship.add(mesh(box(0.15, 6, 6), 0xd84a3a, { y: 6, x: 0.2, ry: Math.PI / 2 }));
  ship.add(mesh(new THREE.TorusGeometry(1.4, 0.3, 8, 12, Math.PI), C.woodDark, { x: 7.5, y: 2.2, rz: Math.PI / 2 }));
  // neighbour houses + fence
  turfHouse(root, -18, -6, 0.3); turfHouse(root, 16, -10, -0.4); turfHouse(root, 22, 8, 1.3, 0.9); turfHouse(root, -22, 12, 2.0, 0.85);
  for (let i = 0; i < 26; i++) root.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), C.woodDark, { x: -12 + i * 0.9, y: 0.55, z: 11 }));
  root.add(mesh(box(23, 0.1, 0.1), C.woodDark, { x: -0.7, y: 0.85, z: 11 })); root.add(mesh(box(23, 0.1, 0.1), C.woodDark, { x: -0.7, y: 0.45, z: 11 }));
  // grass tufts & stones
  for (let i = 0; i < 160; i++) { const x = (rand() - 0.5) * 80, z = (rand() - 0.5) * 60 + 5; if (Math.abs(x) < 9.5 && Math.abs(z) < 4.6) continue;
    root.add(mesh(new THREE.ConeGeometry(0.12, 0.5, 4), C.grass2, { x, y: 0.2, z, ry: rand() * 3, outline: 0.01, cast: false })); }
  for (let i = 0; i < 30; i++) { const x = (rand() - 0.5) * 90, z = (rand() - 0.5) * 70; if (Math.abs(x) < 10 && Math.abs(z) < 5) continue; root.add(mesh(new THREE.DodecahedronGeometry(0.3 + rand() * 0.5), C.stone, { x, y: 0.1, z })); }
  const sk = new THREE.Group(); root.add(sk); clouds(sk, night ? 0 : 14);
  if (wedding) { // garland + benches in front of the house
    for (let i = 0; i < 9; i++) root.add(mesh(new THREE.SphereGeometry(0.16, 8, 6), [0xff6a8a, 0xffe04a, 0xffffff][i % 3], { x: -5 + i * 0.6, y: 2.6 - Math.sin(i / 8 * Math.PI) * 0.4, z: 4.4, outline: 0.01 }));
  }
  const house = longhouse(root, { night });
  return { root, house, water, ship };
}

// night sky extras
export function nightSky(scene) {
  const g = new THREE.Group(); scene.add(g);
  const pts = []; for (let i = 0; i < 900; i++) { const a = rand() * Math.PI * 2, e = 0.15 + rand() * 1.3; pts.push(Math.cos(a) * Math.cos(e) * 800, Math.sin(e) * 800, Math.sin(a) * Math.cos(e) * 800); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff6d8).multiplyScalar(2.0), toneMapped: false, fog: false })); moon.position.set(-260, 260, -520); g.add(moon);
  const aur = new THREE.Mesh(new THREE.PlaneGeometry(1400, 420, 1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { t: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `uniform float t; varying vec2 vUv; void main(){ float x=vUv.x*9.0; float w = sin(x+t*0.6)*0.08 + sin(x*2.3-t)*0.04; float b = smoothstep(0.0,0.35,vUv.y-0.25+w)*smoothstep(1.0,0.45,vUv.y+w);
      float s = 0.6+0.4*sin(x*3.1+t*1.3); vec3 c = mix(vec3(0.15,1.0,0.55), vec3(0.4,0.6,1.0), vUv.y); gl_FragColor = vec4(c*b*s*0.55, 1.0);} `,
  }));
  aur.position.set(0, 330, -620); g.add(aur);
  return { g, aur };
}

// ---------- Law Rock / Althing ----------
export function lawRock(scene) {
  srand(21); const root = new THREE.Group(); scene.add(root);
  root.add(mesh(new THREE.PlaneGeometry(900, 900), C.grass, { rx: -Math.PI / 2, outline: 0, cast: false }));
  // rift cliff wall behind (dark basalt blocks)
  for (let i = 0; i < 70; i++) { const x = -45 + i * 1.3 + rand(), h = 5 + rand() * 7; root.add(mesh(box(1.6 + rand(), h, 2 + rand() * 2), rand() > 0.5 ? C.stoneDark : 0x5a5a64, { x, y: h / 2, z: -14 - rand() * 2, ry: rand() * 0.3, outline: 0.04 })); }
  // law rock platform
  root.add(mesh(new THREE.CylinderGeometry(3.2, 3.8, 1.6, 9), C.stone, { x: 0, y: 0.8, z: -7 }));
  root.add(mesh(box(1.2, 0.5, 1.2), C.stoneDark, { x: -2.6, y: 0.25, z: -4.4 })); root.add(mesh(box(1.2, 0.95, 1.2), C.stoneDark, { x: -2.2, y: 0.5, z: -5.4 }));
  // carved pictogram stone
  const tex = canvasTex(800, 1000, (g, w, h) => {
    g.fillStyle = '#9a9aa2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${60 + Math.random() * 60},${70 + Math.random() * 60},0.25)`; g.fillRect(Math.random() * w, Math.random() * h, 6, 6); }
    g.strokeStyle = '#3a3a44'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round';
    // stick man in a dress
    g.beginPath(); g.arc(250, 160, 55, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(250, 215); g.lineTo(170, 420); g.lineTo(330, 420); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(215, 420); g.lineTo(205, 520); g.moveTo(285, 420); g.lineTo(295, 520); g.moveTo(205, 270); g.lineTo(140, 340); g.moveTo(295, 270); g.lineTo(360, 340); g.stroke();
    // beard marks
    g.beginPath(); g.moveTo(215, 200); g.lineTo(250, 245); g.lineTo(285, 200); g.stroke();
    // arrow
    g.beginPath(); g.moveTo(430, 330); g.lineTo(560, 330); g.moveTo(520, 290); g.lineTo(565, 330); g.lineTo(520, 370); g.stroke();
    // broken heart
    g.beginPath(); g.moveTo(670, 420); g.bezierCurveTo(560, 330, 590, 230, 650, 250); g.bezierCurveTo(670, 255, 670, 280, 670, 280); g.bezierCurveTo(670, 280, 670, 255, 690, 250); g.bezierCurveTo(750, 230, 780, 330, 670, 420); g.stroke();
    g.beginPath(); g.moveTo(670, 280); g.lineTo(650, 320); g.lineTo(690, 350); g.lineTo(665, 400); g.stroke();
    // check mark
    g.strokeStyle = '#2e7a3a'; g.lineWidth = 26; g.beginPath(); g.moveTo(300, 760); g.lineTo(390, 850); g.lineTo(560, 640); g.stroke();
  });
  const stone = new THREE.Mesh(box(2.4, 3.0, 0.5), [toon(C.stone), toon(C.stone), toon(C.stone), toon(C.stone), new THREE.MeshToonMaterial({ map: tex }), toon(C.stone)]);
  stone.position.set(3.2, 1.5, -2.5); stone.rotation.y = -0.35; stone.castShadow = true; outlined(stone, 0.03); root.add(stone);
  // river & hills
  root.add(mesh(new THREE.PlaneGeometry(14, 400), C.water, { x: 30, y: 0.04, z: -30, rx: -Math.PI / 2, rz: 0.4, outline: 0, cast: false }));
  for (let i = 0; i < 10; i++) { const r = 14 + rand() * 20; root.add(mesh(new THREE.SphereGeometry(r, 14, 8), C.grass2, { x: -120 + i * 28, y: -r * 0.6, z: 60 + rand() * 30, sy: 0.6, outline: 0.15 })); }
  for (let i = 0; i < 10; i++) { const x = -200 + i * 45, z = -160 - rand() * 60, h = 50 + rand() * 50, r = 40; root.add(mesh(new THREE.ConeGeometry(r, h, 7), C.mountain, { x, y: h / 2 - 2, z, outline: 0.4 })); root.add(mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 7), C.snow, { x, y: h - h * 0.17 - 2, z, outline: 0 })); }
  const sk = new THREE.Group(); root.add(sk); clouds(sk, 12);
  return { root, stone, rockTop: v3(0, 1.6, -7) };
}

// ---------- modern phone store ----------
export function phoneStore(scene) {
  srand(33); const root = new THREE.Group(); scene.add(root);
  const tile = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d8dde2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8bec6'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(8, 12);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 24), new THREE.MeshToonMaterial({ map: tile })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  root.add(mesh(box(16, 4, 0.2), 0xeef2f5, { y: 2, z: -12, outline: 0 })); root.add(mesh(box(0.2, 4, 24), 0xe4eaee, { x: -8, y: 2, outline: 0 })); root.add(mesh(box(0.2, 4, 24), 0xe4eaee, { x: 8, y: 2, outline: 0 }));
  root.add(mesh(box(16, 0.2, 24), 0xf6f8fa, { y: 4, outline: 0 }));
  for (let z = -10; z <= 10; z += 4) root.add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.08, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }))).position.set(0, 3.9, z);
  // shelves with phones on side walls
  for (const sx of [-1, 1]) for (let z = -9; z <= 6; z += 3) {
    root.add(mesh(box(0.6, 0.1, 2.6), 0xffffff, { x: sx * 7.5, y: 1.3, z })); root.add(mesh(box(0.6, 0.1, 2.6), 0xffffff, { x: sx * 7.5, y: 2.0, z }));
    for (let k = 0; k < 4; k++) for (const y of [1.55, 2.25]) { const p = mesh(box(0.05, 0.42, 0.22), 0x1e1e24, { x: sx * 7.4, y, z: z - 0.9 + k * 0.6, outline: 0.01 }); root.add(p);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.36), new THREE.MeshBasicMaterial({ color: [0x6ac8ff, 0xff8ac8, 0x9aff8a][k % 3], toneMapped: false })); scr.position.set(sx * 7.36, y, z - 0.9 + k * 0.6); scr.rotation.y = -sx * Math.PI / 2; root.add(scr); }
  }
  // counter + number board
  root.add(mesh(box(6, 1.1, 1.2), 0xffffff, { y: 0.55, z: -9.5 })); root.add(mesh(box(6.05, 0.15, 1.25), 0xd8232a, { y: 1.1, z: -9.5 }));
  const board = canvasTex(512, 256, () => {});
  const drawBoard = (n) => { const g = board.userData.ctx; g.fillStyle = '#111'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ff3a2a'; g.font = 'bold 170px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 256, 136); board.needsUpdate = true; };
  drawBoard(846);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: board, toneMapped: false })); bm.position.set(0, 3.0, -11.85); root.add(bm);
  root.add(mesh(box(2.6, 1.4, 0.1), 0x222222, { y: 3.0, z: -11.95, outline: 0.01 }));
  // glass door at the entrance (front, z=+11)
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 0.08), new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.35, roughness: 0.1 })); door.position.set(0, 1.5, 11); root.add(door);
  root.add(mesh(box(0.12, 3.0, 0.12), 0x9aa4ae, { x: -1.1, y: 1.5, z: 11 })); root.add(mesh(box(0.12, 3.0, 0.12), 0x9aa4ae, { x: 1.1, y: 1.5, z: 11 })); root.add(mesh(box(2.3, 0.12, 0.12), 0x9aa4ae, { y: 3.0, z: 11 }));
  return { root, drawBoard };
}
