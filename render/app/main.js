// Shot definitions for "Как викингша развелась с помощью рубашки".
import { THREE, W, H, camera, setScene, setGrade, setBloom, render, applyPreset, v3, path, pathN, ease, easeOut, lerp, clamp, mesh, box, canvasTex, srand } from './engine.js';
import { Card, drawImpact, drawGlint, drawBubble, drawCharacter } from './chars.js';
import { farm, nightSky, lawRock, phoneStore, animateFire } from './world.js';

const TINT = { interior: 0xffe2c4, day: 0xffffff, overcast: 0xf2f2f2, golden: 0xffe4bf, morning: 0xeef2ff, sunset: 0xffcdb4, night: 0xa8b8ff, store: 0xf4f8ff };
const SHADOW = { day: 0x8aa4ff, interior: 0xffffff, overcast: 0xffffff, golden: 0xd8a080, morning: 0x9ab0ff, sunset: 0xc08aa0, night: 0x6a7ad0, store: 0xffffff };

let S = null; // current shot state
function setCam(pos, look, fov = 60, roll = 0) {
  camera.fov = fov; camera.updateProjectionMatrix(); camera.position.copy(pos); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(look);
}
function chr(scene, look, x, z, preset, extra = {}) { return new Card(scene, { look, x, y: extra.y || 0, z, tint: extra.tint || TINT[preset], shadowCol: SHADOW[preset], height: extra.h || 1.75, shadow: extra.shadow !== false }); }
function fx(scene, drawFn, size, x, y, z, preset) { return new Card(scene, { kind: 'fx', drawFn, x, y, z, height: size, cw: 512, ch: 512, shadow: false, tint: 0xffffff }); }
function horse(scene, x, z, preset, col = '#8a5a3a') { const c = new Card(scene, { kind: 'horse', x, z, height: 1.55, tint: TINT[preset], shadowCol: SHADOW[preset] }); c.set({ col }); return c; }
const talk = (t, on = true) => on ? (Math.sin(t * 22) > 0 ? 0.9 : 0.2) : 0;
const bob = (t, k = 1, sp = 3) => Math.abs(Math.sin(t * sp)) * 8 * k;

function base(preset, opts = {}) {
  const scene = new THREE.Scene(); setScene(scene);
  const L = applyPreset(scene, preset, opts.preset || {});
  setGrade(L.preset.grade); setBloom(opts.bloom ?? 0.45, opts.th ?? 0.95);
  return { scene, L, preset, cards: [], t: 0 };
}

const SHOTS = {
  // ---------------- HOOK ----------------
  P01: { build() { const s = base('interior', { bloom: 0.6 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.38;
      s.she = chr(s.scene, 'she', -1.2, -0.4, 'interior'); return s; },
    update(s, t, d) { animateFire(s.F.house, t); const k = t / d;
      s.she.set({ expr: 'smug', propR: 'needle', armR: lerp(40, -150, easeOut(clamp(t / 0.55))), elbowR: lerp(0, 40, ease(clamp(t / 0.55))), propL: 'shirt', armL: 35, elbowL: -40, bob: bob(t, 0.4) });
      setCam(path([[0, v3(-1.3, 1.4, 3.15)], [d, v3(-1.25, 1.42, 2.05)]], t), v3(-1.2, 1.25, -0.4), 55, 0.035 * k); } },
  P02: { build() { const s = base('interior', { bloom: 0.55 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.38;
      s.hus = chr(s.scene, 'husbandShirt', -4.5, 0.9, 'interior'); s.she = chr(s.scene, 'she', -3.1, 2.4, 'interior'); return s; },
    update(s, t, d) { animateFire(s.F.house, t); const k = t / d;
      s.hus.set({ expr: 'shock', sweat: 1, armL: 25, armR: 25 });
      s.she.group.position.set(-3.05, 0, lerp(2.3, 4.4, ease(k))); s.she.set({ expr: 'smug', propR: 'bundle', armR: 170, elbowR: 0, stride: 1, walk: t * 9, bob: bob(t, 1, 4.5) });
      setCam(path([[0, v3(-4.3, 1.5, -0.9)], [d, v3(-4.9, 1.75, -3.0)]], t, easeOut), v3(-3.4, 1.2, 3.3), 60, -0.03); } },
  // ---------------- CONTEXT ----------------
  P03: { build() { const s = base('day', { bloom: 0.35 }); s.F = farm(s.scene, { wedding: true });
      s.she = chr(s.scene, 'she', -1.5, 5.7, 'day'); s.hus = chr(s.scene, 'husband', -0.2, 5.7, 'day');
      s.guests = [['farmer1', -4, 7.0], ['girl', -3.0, 7.6], ['farmer2', 1.8, 7.2], ['oldwoman', 2.9, 7.8], ['farmer3', -5.2, 8.2]].map(([l, x, z]) => chr(s.scene, l, x, z, 'day')); return s; },
    update(s, t, d) { const k = t / d;
      s.she.set({ expr: 'sad', armL: 10, armR: 10 }); s.hus.set({ expr: 'laugh', armL: 40, armR: 40, bob: bob(t, 0.6, 5) });
      s.guests.forEach((g, i) => g.set({ expr: i % 2 ? 'happy' : 'laugh', armL: 120 + 20 * Math.sin(t * 6 + i), armR: 120 + 20 * Math.sin(t * 6 + i + 1), elbowL: -30, elbowR: -30, bob: bob(t + i, 0.5, 5) }));
      const pos = path([[0, v3(-38, 60, -30)], [0.55 * d, v3(-8, 14, 20)], [d, v3(-0.9, 1.55, 10.6)]], t);
      const look = path([[0, v3(-25, 0, -90)], [0.55 * d, v3(-4, 2, 2)], [d, v3(-0.9, 1.3, 5.7)]], t);
      setCam(pos, look, 58, lerp(-0.09, 0, ease(k))); } },
  P04: { build() { const s = base('interior', { bloom: 0.5 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.42; s.F.house.shaft.material.opacity = 0.05;
      s.hus = chr(s.scene, 'husband', -5.0, -0.9, 'interior'); s.she = chr(s.scene, 'she', -3.4, -0.5, 'interior'); return s; },
    update(s, t, d) { animateFire(s.F.house, t); const give = 1.55;
      if (t < give) { s.hus.set({ expr: 'sad', propR: 'keys', armR: lerp(20, 75, ease(t / 1.2)), elbowR: -10, armL: 15 }); s.she.set({ expr: 'neutral', keys: false, armL: 15, armR: 15 }); }
      else { s.hus.set({ expr: 'sad', propR: null, armR: lerp(75, 20, ease((t - give) / 0.6)), elbowR: 0 }); s.she.set({ expr: 'happy', keys: true, propL: t < give + 1.0 ? 'keys' : null, armL: t < give + 1.0 ? 70 : 20, armR: 15, bob: bob(t, 0.6, 6) }); }
      setCam(path([[0, v3(-4.2, 1.45, 2.7)], [d, v3(-4.15, 1.38, 1.5)]], t), v3(-4.2, 1.1, -0.9), 58, 0.02); } },
  P05: { build() { const s = base('interior', { bloom: 0.5 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.4;
      s.hus = chr(s.scene, 'husband', -4.3, -1.1, 'interior'); s.she = chr(s.scene, 'she', -3.0, -0.8, 'interior'); s.mer = chr(s.scene, 'merchant', -1.6, -1.5, 'interior');
      s.imp = fx(s.scene, (g, w, h, p) => drawImpact(g, w, h, p.k ?? 2), 1.3, -3.0, 0.75, -0.6); return s; },
    update(s, t, d) { animateFire(s.F.house, t); const hit = 11.789 - 10.011;
      s.mer.set({ expr: 'smug', propR: 'brooch', armR: -130, elbowR: 30 });
      if (t < hit - 0.35) { s.she.set({ expr: 'happy', armR: 95, elbowR: -10, talk: talk(t) }); s.hus.set({ expr: 'neutral', armR: 15, armL: 15 }); }
      else if (t < hit) { s.hus.set({ expr: 'angry', purple: 1, armR: lerp(20, 165, (t - hit + 0.35) / 0.35) }); s.she.set({ talk: 0 }); }
      else { s.hus.set({ expr: 'angry', purple: 1, armR: 120 }); s.she.set({ expr: 'shock', armR: 15, lean: clamp((t - hit) * 30, 0, 8) }); }
      const k = clamp((t - hit) / 0.32); s.imp.set({ k: t >= hit ? k : 2 }); s.imp.group.visible = t >= hit && k < 1;
      setGrade({ flash: t >= hit && t < hit + 0.07 ? 0.45 : 0 });
      const shake = t > hit && t < hit + 0.14 ? v3(Math.sin(t * 90) * 0.05, Math.cos(t * 77) * 0.04, 0) : v3(0, 0, 0);
      const pos = t < hit - 0.4 ? path([[0, v3(-2.2, 1.45, 3.0)], [hit - 0.4, v3(-2.3, 1.45, 2.6)]], t) : path([[hit - 0.4, v3(-2.3, 1.45, 2.6)], [hit + 0.1, v3(-2.8, 1.4, 1.3)]], t, easeOut);
      setCam(pos.add(shake), v3(-3.3, 1.2, -0.9), 58); } },
  P06: { build() { const s = base('overcast', { bloom: 0.25 }); s.F = farm(s.scene);
      s.row = ['farmer1', 'farmer2', 'girl', 'farmer3', 'merchant', 'farmer1', 'farmer2', 'girl'].map((l, i) => chr(s.scene, l, -4.2 + i * 1.2, 12.4 + (i % 2) * 0.5, 'overcast'));
      s.old = chr(s.scene, 'oldwoman', 0.2, 14.4, 'overcast'); return s; },
    update(s, t, d) { const shr = (tt) => { const a = Math.max(0, Math.sin(clamp((tt - 0.4) / 0.6) * Math.PI)) + Math.max(0, Math.sin(clamp((tt - 1.3) / 0.6) * Math.PI)); return a; };
      s.row.forEach((c, i) => { const a = shr(t - i * 0.03); c.set({ expr: 'neutral', armL: 20 + a * 70, armR: 20 + a * 70, elbowL: -a * 70, elbowR: -a * 70, bob: a * 10 }); });
      s.old.set({ expr: 'sad', talk: talk(t, t > 1.9), armR: t > 1.9 ? 140 : 20, elbowR: t > 1.9 ? -40 + 15 * Math.sin(t * 14) : 0 });
      setCam(path([[0, v3(0.2, 1.5, 20.4)], [d, v3(0.2, 1.45, 17.3)]], t), v3(0.2, 1.25, 13.3), 58, 0.015); } },
  P07: { build() { const s = base('golden', { bloom: 0.5 }); s.F = farm(s.scene);
      s.th = chr(s.scene, 'thord', 1.8, 10.4, 'golden'); s.she = chr(s.scene, 'she', 3.2, 11.8, 'golden'); return s; },
    update(s, t, d) { const k = t / d;
      s.th.set({ expr: 'sly', talk: talk(t, t < 1.6), armR: 160, elbowR: -100, lean: 6 });
      s.she.set({ expr: t < 1.4 ? 'neutral' : 'smug', look: -1, armL: 15, armR: 15, propR: t > 2.2 ? 'needle' : null });
      setCam(path([[0, v3(0.9, 1.5, 15.2)], [d, v3(3.5, 1.4, 14.5)]], t), path([[0, v3(1.8, 1.4, 10.5)], [d, v3(3.2, 1.25, 11.8)]], t), 52, -0.02); } },
  P08: { build() { const s = base('interior', { bloom: 0.6 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.38;
      const lamp = new THREE.PointLight(0xffb060, 3.5, 6, 1.5); lamp.position.set(-2.0, 1.9, -0.6); s.scene.add(lamp);
      const shirtTex = canvasTex(800, 1000, (g, w, h) => { g.translate(w / 2, 160); g.scale(3.2, 3.2);
        const INK = '#1e1612'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-90, -20); g.lineTo(90, -20); g.lineTo(125, 50); g.lineTo(88, 60); g.lineTo(80, 230); g.lineTo(-80, 230); g.lineTo(-88, 60); g.lineTo(-125, 50); g.closePath(); g.fillStyle = '#2f74d9'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
        g.beginPath(); g.moveTo(-34, -20); g.lineTo(0, 215); g.lineTo(34, -20); g.closePath(); g.fillStyle = '#7a5530'; g.fill(); g.stroke();
        g.fillStyle = '#ffd34a'; for (let i = 0; i < 6; i++) { for (const s2 of [-1, 1]) { g.beginPath(); g.arc(s2 * (44 - i * 4), 10 + i * 35, 4, 0, 7); g.fill(); } } });
      const shirt = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshToonMaterial({ map: shirtTex, transparent: true, alphaTest: 0.1 }));
      shirt.rotation.x = -Math.PI / 2; shirt.position.set(-2.4, 0.915, -1.4); shirt.receiveShadow = true; s.scene.add(shirt);
      s.scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), 0xd0c0a0, { x: -1.6, y: 0.97, z: -1.0 }));
      return s; },
    update(s, t, d) { animateFire(s.F.house, t); const k = t / d;
      const look = path([[0, v3(-2.4, 0.9, -1.95)], [d, v3(-2.4, 0.9, -1.0)]], t);
      setCam(v3(look.x + 0.05, lerp(3.3, 2.15, ease(k)), look.z + 0.5), look, 56, 0); } },
  P09: { build() { const s = base('golden', { bloom: 0.6 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.7;
      s.hus = chr(s.scene, 'husbandShirt', -2.4, -1.4, 'interior', { y: 0.91 });
      s.guests = [['farmer1', -4.6, -2.6, 'horn'], ['girl', -0.6, -2.6, 'horn'], ['farmer2', 0.6, 2.6, 'horn'], ['farmer3', -4.4, 2.5, 'horn'], ['merchant', 1.8, -2.7, 'horn']].map(([l, x, z, pr]) => { const c = chr(s.scene, l, x, z, 'interior'); c.pr = pr; return c; });
      return s; },
    update(s, t, d) { animateFire(s.F.house, t);
      s.hus.set({ expr: 'happy', armL: 120 + 15 * Math.sin(t * 5), armR: 120 - 15 * Math.sin(t * 5), elbowL: -90, elbowR: -90, bob: bob(t, 0.7, 3) });
      s.guests.forEach((g, i) => g.set({ expr: 'happy', propR: g.pr, armR: 150, elbowR: -20, bob: bob(t + i, 0.3, 4) }));
      const pos = path([[0, v3(-2.2, 13, 7)], [0.45 * d, v3(-1.7, 5.4, 0.05)], [0.62 * d, v3(-1.8, 3.4, 0.4)], [d, v3(-2.0, 1.9, 1.9)]], t);
      const look = path([[0, v3(-1.6, 4.2, 0)], [0.45 * d, v3(-2.0, 0.5, -0.4)], [d, v3(-2.4, 1.75, -1.4)]], t);
      setCam(pos, look, 62, 0.02); } },
  P10: { build() { const s = base('interior', { bloom: 0.55 }); s.F = farm(s.scene); s.L.hemi.intensity = 0.4;
      s.hus = chr(s.scene, 'husbandShirt', -2.4, -1.4, 'interior', { y: 0.91 }); s.a = chr(s.scene, 'farmer1', -0.95, 0.75, 'interior'); s.b = chr(s.scene, 'girl', 0.05, 0.85, 'interior'); return s; },
    update(s, t, d) { animateFire(s.F.house, t);
      s.hus.set({ expr: 'happy', armL: 130, armR: 130, elbowL: -90, elbowR: -90 });
      const gig = Math.sin(t * 18) * 3; s.a.set({ expr: 'laugh', armR: 165, elbowR: -95, bob: Math.abs(gig) * 2, look: 1 }); s.b.set({ expr: 'happyClosed', armL: 165, elbowL: -95, bob: Math.abs(gig) * 2, look: -1, talk: 0 });
      setCam(path([[0, v3(-0.1, 1.55, 3.2)], [0.35, v3(-0.1, 1.55, 3.15)], [0.85, v3(-0.45, 1.45, 2.45)], [d, v3(-0.45, 1.45, 2.35)]], t, easeOut), v3(-0.9, 1.3, -0.4), 60); } },
  // ---------------- CLIMAX: one continuous take ----------------
  P11: { build() { const s = base('morning', { bloom: 0.4, preset: { exp: 1.0 } }); s.F = farm(s.scene); s.L.hemi.intensity = 0.75; s.F.house.fireLight.intensity = 1.5;
      s.she = chr(s.scene, 'she', 5.0, 0.6, 'morning', { tint: 0xf4ecf0 });
      s.wit = [['farmer2', 6.3, 1.5], ['oldwoman', 7.2, 1.0], ['farmer1', 5.6, 2.0]].map(([l, x, z]) => chr(s.scene, l, x, z, 'morning', { tint: 0xf0e8ea }));
      s.hus = chr(s.scene, 'husbandShirt', -5.6, 1.8, 'morning', { tint: 0xf0e8ea });
      s.rider = chr(s.scene, 'she', 0, 0, 'morning'); s.rider.set({ sit: true }); s.rh = horse(s.scene, 0, 0, 'morning', '#b08a5a');
      s.cart = new THREE.Group(); s.scene.add(s.cart);
      s.cart.add(mesh(box(2.2, 0.15, 1.4), 0x9a6a3e, { y: 0.55 })); for (const z of [-0.75, 0.75]) s.cart.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 14), 0x6e4a2a, { y: 0.45, z, rx: Math.PI / 2 }));
      const half = canvasTex(256, 256, (g) => { g.fillStyle = '#9a6a3e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff3d0'; g.font = 'bold 190px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('½', 128, 140); });
      const ch = new THREE.Mesh(box(0.9, 0.7, 0.8), [new THREE.MeshToonMaterial({ color: 0x9a6a3e }), new THREE.MeshToonMaterial({ color: 0x9a6a3e }), new THREE.MeshToonMaterial({ color: 0x9a6a3e }), new THREE.MeshToonMaterial({ color: 0x9a6a3e }), new THREE.MeshToonMaterial({ map: half }), new THREE.MeshToonMaterial({ map: half })]);
      ch.position.set(-0.4, 0.98, 0); ch.rotation.y = Math.PI / 2; s.cart.add(ch);
      s.cart.add(mesh(box(0.7, 0.5, 0.6), 0x7a5530, { x: 0.5, y: 0.88, z: 0.2 })); s.cart.add(mesh(box(1.0, 0.08, 0.6), 0xb07a48, { x: 0.5, y: 1.2, z: -0.3, rz: 0.2 }));
      return s; },
    update(s, t, d) { animateFire(s.F.house, t);
      const T1 = 31.721 - 26.833, T2 = 33.591 - 26.833; // door line, ride line
      const walk0 = T1 - 0.9, walk1 = T1 + 0.15;
      // she: bed declaration -> walk to the door -> door declaration -> outside riding
      if (t < walk0) { s.she.group.position.set(5.0, 0, 0.6); s.she.set({ expr: t > 2.2 ? 'smug' : 'neutral', armR: t > 2.6 ? 165 : 20, elbowR: 0, talk: talk(t, t > 2.6 && t < 4.6), stride: 0 }); }
      else if (t < walk1) { const k = ease((t - walk0) / (walk1 - walk0)); s.she.group.position.set(lerp(5.0, -2.9, k), 0, lerp(0.6, 2.9, k)); s.she.set({ expr: 'smug', armR: 20, stride: 1, walk: t * 14, bob: bob(t, 1, 7), talk: 0 }); }
      else { s.she.group.position.set(-2.9, 0, 2.9); s.she.set({ expr: 'smug', stride: 0, armR: 165, talk: talk(t, t < T1 + 1.5), bob: 0 }); }
      s.she.group.visible = t < T2 + 0.25;
      s.wit.forEach((w, i) => { const k = ease(clamp((t - walk0 - 0.1 - i * 0.08) / (walk1 - walk0 + 0.3))); w.group.position.set(lerp([6.3, 7.2, 5.6][i], [-1.6, -0.9, -1.2][i], k), 0, lerp([1.5, 1.0, 2.0][i], [2.0, 1.4, 2.6][i], k)); w.set({ expr: i === 1 ? 'shock' : 'neutral', stride: k > 0 && k < 1 ? 1 : 0, walk: t * 12 + i, armL: 15, armR: 15 }); });
      s.hus.set({ expr: 'shock', sweat: 1 });
      // rider outside
      const rk = clamp((t - T2) / (d - T2));
      const rp = v3(lerp(-2, 9, rk), 0, lerp(8.5, 26, rk));
      s.rh.group.position.copy(rp); s.rh.set({ gallop: t * 9, col: '#b08a5a' }); s.rider.group.position.set(rp.x, 0.56, rp.z + 0.02); s.rider.set({ expr: 'happy', sit: true, armL: 60, armR: 60, bob: Math.abs(Math.sin(t * 9)) * 12, propR: null });
      s.cart.position.set(rp.x - 1.5, 0, rp.z - 2.2); s.cart.rotation.y = -0.6;
      const vis = t > T2 - 0.4; s.rh.group.visible = s.rider.group.visible = s.cart.visible = vis;
      // camera: bed -> track to door -> through the door -> crane up
      const pos = path([[0, v3(2.7, 1.5, 3.0)], [walk0, v3(3.2, 1.45, 2.4)], [walk1, v3(-2.9, 1.5, 0.4)], [T2 - 0.2, v3(-2.95, 1.5, 1.2)], [T2 + 0.9, v3(-3.0, 1.45, 5.2)], [d, v3(-4.5, 7.5, 14.5)]], t);
      const look = path([[0, v3(5.6, 1.2, 0.6)], [walk0, v3(5.0, 1.2, 0.6)], [walk1, v3(-2.9, 1.25, 2.9)], [T2 - 0.2, v3(-3.0, 1.3, 4.0)], [T2 + 0.9, v3(-1.5, 1.0, 9.5)], [d, rp.clone().add(v3(0, 0.5, 0))]], t);
      setCam(pos, look, 62, 0.02); } },
  P12: { build() { const s = base('morning', { bloom: 0.35 }); s.F = farm(s.scene); s.hus = chr(s.scene, 'husbandShirt', -3.0, 4.6, 'morning'); return s; },
    update(s, t, d) { s.hus.set({ expr: 'shock', sweat: 1, armL: 20 + 6 * Math.sin(t * 9), armR: 20, blink: t > 0.7 && t < 0.78, lean: Math.sin(t * 7) * 1.5 });
      setCam(path([[0, v3(-2.6, 1.5, 9.6)], [0.25, v3(-2.6, 1.5, 9.5)], [0.75, v3(-2.9, 1.45, 6.7)], [d, v3(-2.92, 1.45, 6.5)]], t, easeOut), v3(-3.0, 1.35, 4.6), 52); } },
  // ---------------- EXPLANATION ----------------
  P13: { build() { const s = base('day', { bloom: 0.3 }); s.R = lawRock(s.scene);
      s.law = chr(s.scene, 'lawman', 0, -7, 'day', { y: 1.6 }); s.crowd = [];
      const looks = ['farmer1', 'farmer2', 'girl', 'farmer3', 'merchant', 'oldwoman'];
      for (let i = 0; i < 16; i++) s.crowd.push(chr(s.scene, looks[i % 6], -6 + (i % 8) * 1.4 + (i > 7 ? 0.7 : 0), -2.6 + (i > 7 ? 1.4 : 0), 'day'));
      return s; },
    update(s, t, d) { s.law.set({ expr: 'neutral', talk: talk(t), armR: 150 + 10 * Math.sin(t * 3), elbowR: -20 });
      s.crowd.forEach((c, i) => c.set({ expr: 'neutral', look: 0.5, bob: bob(t + i * 0.4, 0.15, 2) }));
      const pos = path([[0, v3(-3, 10, 9)], [0.55 * d, v3(0.2, 3.4, 4.2)], [d, v3(1.9, 1.6, 0.9)]], t);
      const look = path([[0, v3(0, 2.2, -7)], [0.5 * d, v3(1.5, 1.8, -4)], [d, v3(3.1, 1.55, -2.6)]], t);
      setCam(pos, look, 56, lerp(0.05, 0, ease(t / d))); } },
  P14: { build() { const s = base('day', { bloom: 0.5 }); s.F = farm(s.scene);
      s.F.house.group.traverse(o => { if (o.isMesh && Math.abs(o.rotation.x) > 0.3 && o.position.y > 2) o.visible = false; if (o.isMesh && o.position.y > 3.3) o.visible = false; });
      s.F.house.shaft.visible = false;
      s.dots = []; const A = v3(5.4, 0.15, -0.2), B = v3(-3.0, 0.15, 3.3);
      for (let i = 0; i <= 22; i++) { const p = A.clone().lerp(B, i / 22); const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe36a, toneMapped: false })); m.position.copy(p); s.scene.add(m); s.dots.push(m); }
      s.b1 = fx(s.scene, (g, w, h) => drawBubble(g, w, h), 1.6, 5.4, 2.6, -0.2); s.b2 = fx(s.scene, (g, w, h) => drawBubble(g, w, h), 1.6, -3.0, 2.6, 3.3);
      s.she = chr(s.scene, 'she', 1.2, 1.5, 'day'); return s; },
    update(s, t, d) { const k = t / d;
      s.dots.forEach((m, i) => { m.visible = i / 22 < clamp(t / (d * 0.7)); m.scale.setScalar(1 + 0.3 * Math.sin(t * 8 - i * 0.6)); });
      s.b1.group.visible = t > 0.35; s.b2.group.visible = t > 1.6;
      s.she.set({ expr: 'happy', stride: 1, walk: t * 10, bob: bob(t, 0.6, 5) }); s.she.group.position.set(lerp(3.2, -0.6, k), 0, lerp(0.7, 2.2, k));
      const ang = lerp(-0.2, 0.25, ease(k));
      const pos = path([[0, v3(1.5, 9, 9)], [d, v3(1.2, 19, 1.4)]], t); setCam(pos, v3(1.2, 0, 1.0), 62, ang); } },
  P15: { build() { const s = base('store', { bloom: 0.12, th: 1.2 }); s.St = phoneStore(s.scene);
      const looks = ['modern1', 'modern2', 'modern3', 'modern4']; s.q = [];
      for (let i = 0; i < 10; i++) s.q.push(chr(s.scene, looks[i % 4], (i % 2 ? 0.25 : -0.25), -7.5 + i * 1.7, 'store'));
      return s; },
    update(s, t, d) { s.St.drawBoard(t > 2.1 - 0.0 ? 847 : 846);
      s.q.forEach((c, i) => c.set({ expr: i % 3 ? 'sad' : 'neutral', propR: i % 2 ? 'ticket' : 'phone', armR: 50, elbowR: -50, blink: Math.sin(t * 2 + i) > 0.97, bob: bob(t + i, 0.1, 1) }));
      setCam(path([[0, v3(1.6, 1.65, 10.2)], [d, v3(1.1, 1.6, 6.4)]], t), v3(-0.2, 1.5, -7), 60, -0.015); } },
  // ---------------- TWIST ----------------
  P16: { build() { const s = base('sunset', { bloom: 0.55 }); s.F = farm(s.scene);
      s.h1 = horse(s.scene, 0, 14, 'sunset', '#b08a5a'); s.h2 = horse(s.scene, 0, 12.8, 'sunset', '#6a4a3a');
      s.she = chr(s.scene, 'she', 0, 14.02, 'sunset'); s.th = chr(s.scene, 'thord', 0, 12.82, 'sunset'); return s; },
    update(s, t, d) { const x = -6 + t * 1.6;
      s.h1.group.position.set(x + 0.4, 0, 14); s.h2.group.position.set(x - 0.6, 0, 12.8); s.h1.set({ gallop: t * 5, col: '#b08a5a' }); s.h2.set({ gallop: t * 5 + 1, col: '#6a4a3a' });
      const wh = 49.445 - 47.626;
      s.she.group.position.set(x + 0.4, 0.56, 14.02); s.she.set({ sit: true, expr: t > wh ? 'sly' : 'smug', talk: talk(t, t > wh), lean: t > wh ? -8 : 0, armL: 50, armR: 50, bob: Math.abs(Math.sin(t * 5)) * 10 });
      s.th.group.position.set(x - 0.6, 0.56, 12.82); s.th.set({ sit: true, expr: t > wh + 1.0 ? 'shock' : 'neutral', armL: 50, armR: 50, bob: Math.abs(Math.sin(t * 5 + 1)) * 10 });
      const cx = x - 0.1; setCam(path([[0, v3(cx + 1.2, 1.7, 19.5)], [d, v3(cx - 0.4, 1.55, 16.4)]], t), path([[0, v3(cx, 1.4, 13.4)], [d, v3(cx - 0.6, 1.5, 12.8)]], t), 52, 0.03); } },
  P17: { build() { const s = base('sunset', { bloom: 0.5, preset: { sun: [0xff8a4a, 2.6, [-30, 8, 30]] } }); s.R = lawRock(s.scene);
      s.th = chr(s.scene, 'thord', 0, -7, 'sunset', { y: 1.6 }); s.aud = chr(s.scene, 'aud', -3.6, -1.2, 'sunset');
      s.crowd = []; const looks = ['farmer1', 'farmer2', 'girl', 'farmer3', 'merchant', 'oldwoman'];
      for (let i = 0; i < 14; i++) { const x = -6.5 + (i % 7) * 1.8 + (i > 6 ? 0.9 : 0), z = -2.4 + (i > 6 ? 1.5 : 0); if (Math.abs(x + 3.6) < 0.8 && Math.abs(z + 1.2) < 1) continue; s.crowd.push(chr(s.scene, looks[i % 6], x, z, 'sunset')); }
      return s; },
    update(s, t, d) { const wp = 1.55;
      s.th.set({ expr: 'smug', talk: talk(t, t < 1.6), armR: 165, elbowR: 0 });
      s.crowd.forEach((c, i) => c.set({ expr: t > 0.5 ? 'shock' : 'neutral', bob: t > 0.5 ? bob(t + i, 0.3, 6) : 0 }));
      s.aud.set({ expr: 'angry', armL: 30 + 8 * Math.sin(t * 20), armR: 30 - 8 * Math.sin(t * 20), bob: t > wp ? bob(t, 0.5, 9) : 0 });
      const pos = path([[0, v3(0.4, 2.7, -2.6)], [wp, v3(0.3, 2.65, -3.4)], [wp + 0.28, v3(-2.6, 1.6, 2.6)], [d, v3(-3.3, 1.55, 1.6)]], t);
      const look = path([[0, v3(0, 2.9, -7)], [wp, v3(0, 2.9, -7)], [wp + 0.28, v3(-3.6, 1.3, -1.2)], [d, v3(-3.6, 1.3, -1.2)]], t);
      setCam(pos, look, 54, t > wp && t < wp + 0.3 ? 0.08 : 0.02); } },
  // ---------------- PUNCH ----------------
  P18: { build() { const s = base('night', { bloom: 0.8, th: 0.95 }); s.F = farm(s.scene, { night: true }); s.N = nightSky(s.scene); s.F.house.fireLight.intensity = 0.0;
      s.lamp = new THREE.PointLight(0xffa850, 5, 7, 1.4); s.lamp.position.set(5.2, 1.6, 0.4); s.scene.add(s.lamp);
      s.rh = horse(s.scene, 0, 0, 'night', '#5a4a4a'); s.rid = chr(s.scene, 'aud', 0, 0, 'night'); s.rid.set({ sit: true });
      s.th = chr(s.scene, 'thord', 6.2, -0.6, 'interior', { y: 0.45 }); s.au = chr(s.scene, 'aud', 4.9, 1.3, 'night', { tint: 0x4a4a78 });
      s.gl = fx(s.scene, (g, w, h, p) => drawGlint(g, w, h, p.k ?? 0), 1.6, 4.6, 2.3, 1.45); return s; },
    update(s, t, d) { s.N.aur.material.uniforms.t.value = t; const cut = 55.95 - 53.914, glint = 57.85 - 53.914;
      if (t < cut) {
        const k = t / cut; const p = v3(lerp(18, 3, k), 0, lerp(24, 9, k));
        s.rh.group.position.copy(p); s.rh.set({ gallop: t * 11, col: '#5a4a4a' }); s.rid.group.position.set(p.x, 0.56, p.z + 0.02); s.rid.set({ sit: true, expr: 'angry', propR: 'sword', armR: 150, bob: Math.abs(Math.sin(t * 11)) * 14 });
        s.th.group.visible = s.au.group.visible = s.gl.group.visible = false; s.rh.group.visible = s.rid.group.visible = true;
        setCam(p.clone().add(v3(lerp(5.5, 4.2, k), lerp(2.2, 1.6, k), lerp(4.5, 5.5, k))), p.clone().add(v3(-1.5, 1.0, -2.5)), 58, 0.04);
      } else {
        s.th.group.visible = s.au.group.visible = true; s.rh.group.visible = s.rid.group.visible = false;
        const tt = t - cut;
        s.th.set({ sit: true, expr: 'shock', sweat: 1, armL: 40, armR: 40, blink: false });
        s.au.set({ expr: 'angry', propR: 'sword', armR: lerp(30, 160, ease(clamp(tt / 0.8))), elbowR: 0, lean: -4 });
        const gk = clamp((t - glint) / 0.35); s.gl.set({ k: gk }); s.gl.group.visible = t > glint && gk < 1;
        const pos = t < glint ? path([[cut, v3(4.2, 1.55, 3.0)], [glint, v3(4.6, 1.5, 2.4)]], t) : path([[glint, v3(3.1, 1.5, 2.7)], [glint + 0.25, v3(5.55, 1.8, 1.1)], [d, v3(5.6, 1.8, 1.05)]], t, easeOut);
        const look = t < glint ? v3(5.4, 1.1, -0.4) : path([[glint, v3(5.4, 1.1, -0.4)], [glint + 0.25, v3(6.2, 1.8, -0.6)]], t, easeOut);
        setCam(pos, look, 56, 0.02);
      } } },
};

// ----- page API -----
window.setupShot = (name) => { srand(1); const def = SHOTS[name]; S = def.build(); S.def = def; S.cards = []; S.scene.traverse(o => {}); S.allCards = collectCards(S); return true; };
function collectCards(s) { const out = []; for (const k in s) { const v = s[k]; if (v instanceof Card) out.push(v); else if (Array.isArray(v)) v.forEach(x => x instanceof Card && out.push(x)); } return out; }
window.renderFrame = (name, t, d, lead = 0) => { setGrade({ flash: 0 }); S.def.update(S, t - lead, d - lead); S.allCards.forEach(c => c.update(camera)); render(); return true; };
window.ready = true;
