// Flat 2D stick-figure characters drawn on canvas every frame, shown as cards in the 3D scene.
import { THREE, canvasTex, lerp } from './engine.js';

const INK = '#1e1612';
const CW = 600, CH = 1200;          // character canvas
const LW = 10;                       // outline width (≈0.7% of frame width when card fills frame)

export const LOOKS = {
  she:      { body: '#3f9b5c', apron: '#5fb877', hair: 'braids', hairCol: '#f2c94c', brooch: true, keys: true },
  husband:  { body: '#c9453a', hair: 'beard', hairCol: '#d0652b', belt: '#6b4226', belly: 1.18, armring: true },
  husbandShirt: { body: '#2f74d9', hair: 'beard', hairCol: '#d0652b', belt: '#6b4226', belly: 1.18, vneck: true },
  thord:    { body: '#2c55a8', hair: 'cap', hairCol: '#8a5a2b', pin: true },
  aud:      { body: '#8a8f9c', hair: 'wild', hairCol: '#c8402a', trousers: '#7a5532' },
  oldwoman: { body: '#7a6a8c', hair: 'scarf', hairCol: '#9a5f6a' },
  farmer1:  { body: '#b98a3a', hair: 'hood', hairCol: '#6a6f4a' },
  farmer2:  { body: '#7d8a5a', hair: 'beardBrown', hairCol: '#6b4a2a' },
  farmer3:  { body: '#9a6b4a', hair: 'short', hairCol: '#3a2a1e' },
  girl:     { body: '#c97a5a', hair: 'braids', hairCol: '#7a4a2a' },
  lawman:   { body: '#e8e2d0', hair: 'greyBeard', hairCol: '#c9c9c9', belt: '#8a6a3a' },
  merchant: { body: '#8a5aa0', hair: 'hood', hairCol: '#5a3a6a' },
  modern1:  { body: '#3a6ea5', hair: 'short', hairCol: '#2a2a2a' },
  modern2:  { body: '#d9a43a', hair: 'bob', hairCol: '#6a3a1e' },
  modern3:  { body: '#6a6a6a', hair: 'short', hairCol: '#a06a2a' },
  modern4:  { body: '#c94a6a', hair: 'bun', hairCol: '#2a1a12' },
};

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function line(g, x1, y1, x2, y2, w = 12, col = INK) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function fillStroke(g, fill, lw = LW) { g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }
const rad = (d) => d * Math.PI / 180;

// pose: {armL, armR (deg from down, + = outward), elbowL, elbowR, walk (phase), stride, bob, lean,
//        expr, talk(0..1), look (-1..1), sit, propL, propR, blink, scale}
export function drawCharacter(g, look, pose) {
  g.clearRect(0, 0, CW, CH);
  const L = LOOKS[look] || LOOKS.farmer1;
  const p = { armL: 15, armR: 15, elbowL: 0, elbowR: 0, walk: 0, stride: 0, bob: 0, lean: 0, expr: 'neutral', talk: 0, look: 0, ...pose };
  g.save();
  g.translate(CW / 2, CH); g.rotate(rad(p.lean)); g.translate(-CW / 2, -CH);
  g.translate(0, -p.bob);
  const cx = 300, headY = 255, headR = 160, bodyTop = 395, bodyBot = 820, hipY = 790, footY = 1180;
  const bw = 112 * (L.belly || 1);
  // ---- back hair (braids behind shoulders when needed) ----
  // ---- legs ----
  if (!p.sit) {
    const s = p.stride * Math.sin(p.walk);
    if (L.trousers) {
      for (const side of [-1, 1]) {
        const a = rad(s * side * 22);
        const hx = cx + side * 45, fx = hx + Math.sin(a) * 390, fy = hipY + Math.cos(a) * 390;
        g.beginPath(); g.moveTo(hx - 42, hipY); g.lineTo(hx + 42, hipY); g.lineTo(fx + 48, fy - 40); g.lineTo(fx - 48, fy - 40); g.closePath();
        fillStroke(g, L.trousers);
        line(g, fx - 40, fy - 8, fx + 30 * side + 20, fy - 8, 26, '#3a2a1a');
      }
    } else {
      for (const side of [-1, 1]) {
        const a = rad(s * side * 22);
        const hx = cx + side * 42, fx = hx + Math.sin(a) * 390, fy = hipY + Math.cos(a) * 390;
        line(g, hx, hipY, fx, fy, 13);
        line(g, fx, fy, fx + side * 26, fy, 13);
      }
    }
  }
  // ---- body capsule ----
  g.beginPath(); g.ellipse(cx, (bodyTop + bodyBot) / 2, bw, (bodyBot - bodyTop) / 2, 0, 0, Math.PI * 2);
  fillStroke(g, L.body);
  if (L.apron) { g.save(); g.clip(); g.beginPath(); g.ellipse(cx, 680, bw * 0.62, 190, 0, 0, Math.PI * 2); g.fillStyle = L.apron; g.fill(); g.restore();
    g.beginPath(); g.ellipse(cx, 680, bw * 0.62, 190, 0, Math.PI * 1.07, Math.PI * 1.93); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  if (L.vneck) { // absurd deep V down to the belly
    g.beginPath(); g.moveTo(cx - 70, bodyTop + 18); g.lineTo(cx, 760); g.lineTo(cx + 70, bodyTop + 18); g.closePath(); fillStroke(g, '#fbf3e8', 7);
    g.strokeStyle = '#8a4a2a'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const y = 470 + i * 38, x = cx + (i % 2 ? 10 : -12); g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y - 12, x + 9, y); g.stroke(); }
    g.fillStyle = '#ffd34a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(cx + (i % 2 ? 80 : -80), 480 + i * 60, 9, 0, 7); g.fill(); }
  }
  if (L.belt) { g.save(); g.beginPath(); g.ellipse(cx, (bodyTop + bodyBot) / 2, bw, (bodyBot - bodyTop) / 2, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = L.belt; g.fillRect(cx - bw, 655, bw * 2, 34); g.fillStyle = '#d8b04a'; g.fillRect(cx - 18, 652, 36, 40); g.restore(); }
  if (L.brooch) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 62, 470, 26, 18, 0, 0, 7); fillStroke(g, '#c98a2a', 5); }
  if (L.pin) { g.beginPath(); g.arc(cx - 50, 455, 22, 0, 7); fillStroke(g, '#d8b04a', 5); }
  if (L.keys && p.keys !== false) { g.beginPath(); g.arc(cx - bw + 30, 700, 30, 0, 7); g.strokeStyle = '#6a6f78'; g.lineWidth = 7; g.stroke();
    for (let i = 0; i < 3; i++) line(g, cx - bw + 20 + i * 12, 725, cx - bw + 14 + i * 14, 790, 7, '#6a6f78'); }
  // ---- arms ----
  const arm = (side, ang, elbow, prop) => {
    const sx = cx + side * (bw * 0.82), sy = 480;
    const a = rad(ang) * side;
    const ex = sx + Math.sin(a) * 160, ey = sy + Math.cos(a) * 160;
    const a2 = a + rad(elbow) * side;
    const hx = ex + Math.sin(a2) * 160, hy = ey + Math.cos(a2) * 160;
    line(g, sx, sy, ex, ey, 13); line(g, ex, ey, hx, hy, 13);
    g.beginPath(); g.arc(hx, hy, 17, 0, 7); fillStroke(g, '#ffffff', 7);
    if (L.armring && side === 1) { g.beginPath(); g.ellipse((sx + ex) / 2, (sy + ey) / 2, 18, 9, a, 0, 7); g.strokeStyle = '#c9ced8'; g.lineWidth = 8; g.stroke(); }
    if (prop) drawProp(g, prop, hx, hy, a2, side);
  };
  arm(-1, p.armL, p.elbowL, p.propL); arm(1, p.armR, p.elbowR, p.propR);
  // ---- head ----
  const hx = cx + p.look * 6;
  if (L.hair === 'wild') { g.fillStyle = L.hairCol; g.beginPath(); for (let i = 0; i < 18; i++) { const a = Math.PI * (0.95 + i / 17 * 1.1); const r = headR + (i % 2 ? 55 : 15); g.lineTo(hx + Math.cos(a) * r, headY + Math.sin(a) * r * 1.0 + 40); } g.closePath(); fillStroke(g, L.hairCol); }
  if (L.hair === 'hood' || L.hair === 'scarf') { g.beginPath(); g.arc(hx, headY + 10, headR + 26, 0, Math.PI * 2); fillStroke(g, L.hairCol); }
  g.beginPath(); g.arc(hx, headY, headR, 0, Math.PI * 2); fillStroke(g, '#ffffff');
  drawHair(g, L, hx, headY, headR);
  const beardy = ['beard', 'beardBrown', 'greyBeard'].includes(L.hair);
  if (beardy) { drawHairFront(g, L, hx, headY, headR); drawFace(g, L, p, hx, headY); }
  else { drawFace(g, L, p, hx, headY); drawHairFront(g, L, hx, headY, headR); }
  g.restore();
}

function drawHair(g, L, x, y, r) {
  g.save();
  const c = L.hairCol;
  if (L.hair === 'braids') {
    g.beginPath(); g.arc(x, y, r, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(x + r * 0.7, y - r * 0.35); g.quadraticCurveTo(x, y - r * 0.55, x - r * 0.7, y - r * 0.35); g.closePath(); fillStroke(g, c);
  } else if (L.hair === 'beard' || L.hair === 'beardBrown') {
    g.beginPath(); g.arc(x, y, r, Math.PI * 1.08, Math.PI * 1.92); g.quadraticCurveTo(x, y - r * 0.6, x - r * 0.9, y - r * 0.42); g.closePath(); fillStroke(g, c);
  } else if (L.hair === 'short' || L.hair === 'bob' || L.hair === 'bun') {
    g.beginPath(); g.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(x + r * 0.2, y - r * 0.45, x - r * 0.92, y - r * 0.3); g.closePath(); fillStroke(g, c);
    if (L.hair === 'bun') { g.beginPath(); g.arc(x, y - r - 30, 48, 0, 7); fillStroke(g, c); }
    if (L.hair === 'bob') { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * (r - 10), y + 30, 40, 110, 0, 0, 7); fillStroke(g, c); } }
  } else if (L.hair === 'greyBeard') {
    g.beginPath(); g.arc(x, y, r, Math.PI * 1.15, Math.PI * 1.25); g.strokeStyle = c; g.lineWidth = 30; g.stroke();
    g.beginPath(); g.arc(x, y, r, Math.PI * 1.75, Math.PI * 1.85); g.stroke();
  }
  g.restore();
}
function drawHairFront(g, L, x, y, r) {
  const c = L.hairCol;
  if (L.hair === 'braids') {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + s * (r - 18), y + 40 + i * 62, 30, 40, 0, 0, 7); fillStroke(g, c, 7); }
  } else if (L.hair === 'beard' || L.hair === 'beardBrown' || L.hair === 'greyBeard') {
    const long = L.hair === 'greyBeard';
    g.beginPath(); g.moveTo(x - r * 0.97, y + 20); g.quadraticCurveTo(x - r * 0.9, y + r * (long ? 1.9 : 1.2), x, y + r * (long ? 2.3 : 1.42)); g.quadraticCurveTo(x + r * 0.9, y + r * (long ? 1.9 : 1.2), x + r * 0.97, y + 20);
    g.quadraticCurveTo(x + r * 0.75, y + r * 0.42, x + r * 0.35, y + r * 0.38); g.quadraticCurveTo(x, y + r * 0.3, x - r * 0.35, y + r * 0.38); g.quadraticCurveTo(x - r * 0.75, y + r * 0.42, x - r * 0.97, y + 20); g.closePath(); fillStroke(g, c);
  } else if (L.hair === 'cap') {
    g.beginPath(); g.moveTo(x - r * 1.02, y - r * 0.25); g.quadraticCurveTo(x - r * 0.6, y - r * 1.6, x + r * 0.5, y - r * 1.75); g.quadraticCurveTo(x + r * 0.2, y - r * 1.1, x + r * 1.02, y - r * 0.25); g.closePath(); fillStroke(g, c);
    rr(g, x - r * 1.05, y - r * 0.38, r * 2.1, 48, 20); fillStroke(g, '#6a4220');
  } else if (L.hair === 'scarf' || L.hair === 'hood') {
    const R = r + 26;
    g.beginPath(); g.arc(x, y + 10, R, Math.PI * 0.92, Math.PI * 2.08); g.arc(x, y + 6, r - 28, Math.PI * 2.0, Math.PI * 1.0, true); g.closePath(); fillStroke(g, c);
    if (L.hair === 'scarf') { g.beginPath(); g.ellipse(x + r * 0.8, y + r * 0.95, 34, 22, 0.5, 0, 7); fillStroke(g, c, 7); }
  } else if (L.hair === 'wild') {
    g.beginPath(); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i / 8 * 0.8); const rr2 = r * (i % 2 ? 0.75 : 0.55); g.lineTo(x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02); g.lineTo(x + Math.cos(a + 0.05) * rr2, y + Math.sin(a + 0.05) * rr2); }
    g.closePath(); fillStroke(g, c);
  }
}

function drawFace(g, L, p, x, y) {
  const ex = 58, ey = y + 5, lx = p.look * 10;
  const e = p.expr;
  g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round';
  // eyes
  if (e === 'shock') {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * ex, ey, 38, 0, 7); fillStroke(g, '#fff', 8); g.beginPath(); g.arc(x + s * ex + lx, ey, 10, 0, 7); g.fillStyle = INK; g.fill(); }
  } else if (e === 'laugh' || e === 'happyClosed') {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * ex, ey + 10, 22, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 10; g.stroke(); }
  } else if (p.blink) {
    for (const s of [-1, 1]) line(g, x + s * ex - 16, ey, x + s * ex + 16, ey, 9);
  } else {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * ex + lx, ey, 15, 0, 7); g.fillStyle = INK; g.fill(); }
    if (e === 'smug' || e === 'sly') for (const s of [-1, 1]) { g.fillStyle = '#ffffff'; g.fillRect(x + s * ex - 24, ey - 30, 48, 24); line(g, x + s * ex - 22, ey - 7, x + s * ex + 22, ey - 7, 8); }
  }
  // brows
  const brow = (s, dy1, dy2) => line(g, x + s * ex - 26, ey - 48 + (s < 0 ? dy1 : dy2), x + s * ex + 26, ey - 48 + (s < 0 ? dy2 : dy1), 9);
  if (e === 'angry') { brow(-1, -12, 14); brow(1, -12, 14); }
  else if (e === 'sad' || e === 'worried') { brow(-1, 12, -12); brow(1, 12, -12); }
  else if (e === 'shock') { brow(-1, -26, -30); brow(1, -26, -30); }
  else if (e === 'smug' || e === 'sly') { brow(-1, -4, -4); brow(1, -14, -6); }
  else { brow(-1, -6, -8); brow(1, -6, -8); }
  // mouth
  const my = y + 85, talk = p.talk;
  g.lineWidth = 9;
  if (e === 'angry') { rr(g, x - 42, my - 18, 84, 38, 8); fillStroke(g, '#fff', 7); for (let i = -1; i <= 1; i++) line(g, x + i * 20, my - 16, x + i * 20, my + 18, 4); }
  else if (e === 'laugh') { g.beginPath(); g.moveTo(x - 50, my - 12); g.quadraticCurveTo(x, my + 80, x + 50, my - 12); g.closePath(); fillStroke(g, '#7a2a2a', 8); }
  else if (e === 'shock') { g.beginPath(); g.ellipse(x, my + 8, 22, 30 + talk * 8, 0, 0, 7); fillStroke(g, '#5a1e1e', 8); }
  else if (e === 'sad') { g.beginPath(); g.arc(x, my + 30, 34, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (e === 'smug' || e === 'sly') { g.beginPath(); g.moveTo(x - 30, my + 4); g.quadraticCurveTo(x + 5, my + 18, x + 40, my - 14); g.stroke(); }
  else if (talk > 0.4) { g.beginPath(); g.ellipse(x, my + 4, 26, 18 * talk + 6, 0, 0, 7); fillStroke(g, '#5a1e1e', 8); }
  else if (e === 'happy' || e === 'neutralHappy') { g.beginPath(); g.arc(x, my - 18, 36, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else line(g, x - 24, my + 4, x + 24, my + 4, 9);
  if (p.sweat) { g.beginPath(); g.moveTo(x + 150, y - 70); g.quadraticCurveTo(x + 175, y - 20, x + 150, y - 10); g.quadraticCurveTo(x + 128, y - 25, x + 150, y - 70); fillStroke(g, '#8fd3ff', 6); }
  if (p.blush) { g.fillStyle = 'rgba(255,120,120,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 100, y + 50, 30, 16, 0, 0, 7); g.fill(); } }
  if (p.purple) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(140,40,120,0.35)'; g.beginPath(); g.arc(x, y, 160, 0, 7); g.fill(); g.restore(); }
}

function drawProp(g, prop, x, y, a, side) {
  g.save(); g.translate(x, y);
  if (prop === 'needle') { g.rotate(-0.6 * side); line(g, 0, -5, 0, -90, 7, '#e8e2d4'); line(g, 0, -90, 0, -95, 4); g.strokeStyle = '#2f74d9'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -88); g.bezierCurveTo(60, -60, 40, 120, 120, 260); g.stroke(); }
  else if (prop === 'shirt') { g.rotate(0.1 * side); g.beginPath(); g.moveTo(-90, -20); g.lineTo(90, -20); g.lineTo(130, 40); g.lineTo(90, 60); g.lineTo(80, 200); g.lineTo(-80, 200); g.lineTo(-90, 60); g.lineTo(-130, 40); g.closePath(); fillStroke(g, '#2f74d9', 8);
    g.beginPath(); g.moveTo(-30, -20); g.lineTo(0, 150); g.lineTo(30, -20); g.closePath(); fillStroke(g, '#fbf3e8', 6); }
  else if (prop === 'keys') { g.beginPath(); g.arc(0, 30, 34, 0, 7); g.strokeStyle = '#7a808a'; g.lineWidth = 9; g.stroke(); for (let i = -2; i <= 2; i++) line(g, i * 12, 60, i * 16, 140, 9, '#7a808a'); }
  else if (prop === 'brooch') { g.beginPath(); g.ellipse(0, -10, 34, 24, 0, 0, 7); fillStroke(g, '#dfe4ee', 7); g.beginPath(); g.arc(0, -10, 10, 0, 7); g.fillStyle = '#4ab0e8'; g.fill(); }
  else if (prop === 'bundle') { g.beginPath(); g.ellipse(0, -60, 70, 60, 0, 0, 7); fillStroke(g, '#c9a46a', 8); line(g, -20, -110, 20, -100, 6); }
  else if (prop === 'horn') { g.rotate(-0.8 * side); g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-20, -100, 40, -150); g.lineTo(70, -130); g.quadraticCurveTo(20, -90, 20, 0); g.closePath(); fillStroke(g, '#e8d8b0', 7); }
  else if (prop === 'ticket') { g.rotate(0.2); rr(g, -26, -60, 52, 70, 6); fillStroke(g, '#ffffff', 6); }
  else if (prop === 'sword') { g.rotate(Math.PI + a * 0.2 - 0.4 * side); rr(g, -10, 10, 20, 300, 8); fillStroke(g, '#dfe6ef', 7); rr(g, -40, -10, 80, 22, 8); fillStroke(g, '#8a6a3a', 6); }
  else if (prop === 'axe') { line(g, 0, 0, 0, -200, 14, '#7a5a3a'); g.beginPath(); g.moveTo(0, -200); g.lineTo(70, -230); g.lineTo(70, -150); g.closePath(); fillStroke(g, '#c9ced8', 6); }
  else if (prop === 'phone') { rr(g, -22, -70, 44, 80, 8); fillStroke(g, '#222', 6); g.fillStyle = '#8fd3ff'; g.fillRect(-16, -62, 32, 60); }
  g.restore();
}

// ---------- horse (side view card) ----------
const HW = 900, HH = 700;
export function drawHorse(g, { gallop = 0, col = '#8a5a3a', mane = '#2a1a12', facing = 1 } = {}) {
  g.clearRect(0, 0, HW, HH);
  g.save(); if (facing < 0) { g.translate(HW, 0); g.scale(-1, 1); }
  const s = Math.sin(gallop), c = Math.cos(gallop);
  // legs
  const legs = [[300, 1], [360, -1], [600, -1], [660, 1]];
  for (const [lx, ph] of legs) { const a = 0.35 * Math.sin(gallop + (ph > 0 ? 0 : Math.PI)) * (lx > 450 ? 1 : -1); const fx = lx + Math.sin(a) * 230, fy = 430 + Math.cos(a) * 230; line(g, lx, 420, fx, fy, 30, INK); line(g, lx, 420, fx, fy, 18, col); g.beginPath(); g.ellipse(fx, fy, 22, 12, 0, 0, 7); fillStroke(g, '#2a1a12', 6); }
  // tail
  g.beginPath(); g.moveTo(230, 300); g.quadraticCurveTo(140, 330 + s * 20, 150, 480); g.quadraticCurveTo(200, 400, 250, 330); g.closePath(); fillStroke(g, mane, 8);
  // body
  g.beginPath(); g.ellipse(480, 340 - c * 6, 260, 120, 0, 0, 7); fillStroke(g, col, 10);
  // neck + head
  g.beginPath(); g.moveTo(660, 290); g.lineTo(760, 130); g.lineTo(840, 150); g.lineTo(880, 240); g.lineTo(830, 270); g.lineTo(780, 230); g.lineTo(730, 380); g.closePath(); fillStroke(g, col, 10);
  g.beginPath(); g.arc(800, 170, 10, 0, 7); g.fillStyle = INK; g.fill();
  // mane
  g.beginPath(); g.moveTo(650, 280); g.lineTo(750, 110); g.lineTo(790, 125); g.lineTo(690, 300); g.closePath(); fillStroke(g, mane, 8);
  g.restore();
}

// ---------- 2D FX sprites ----------
export function drawImpact(g, w, h, k) {
  g.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2; const r = 60 + k * 160;
  g.globalAlpha = Math.max(0, 1 - k * 0.9);
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.strokeStyle = '#ffffff'; g.lineWidth = 26 * (1 - k) + 6; g.stroke();
  g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.arc(cx, cy, r + 14, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 7; star(g, cx + Math.cos(a) * (r + 60), cy + Math.sin(a) * (r + 60), 26, '#ffe04a'); }
  g.globalAlpha = 1;
}
export function star(g, x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const rr2 = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); fillStroke(g, col, 6); }
export function drawGlint(g, w, h, k) {
  g.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2; const r = (w / 2) * Math.sin(Math.PI * Math.min(1, k));
  const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.2, 'rgba(255,250,220,0.8)'); grd.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r * 0.08, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r * 0.08, cy); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx, cy + r * 0.08); g.lineTo(cx + r, cy); g.lineTo(cx, cy - r * 0.08); g.closePath(); g.fill();
}
export function drawBubble(g, w, h) {
  g.clearRect(0, 0, w, h); rr(g, 20, 20, w - 40, h - 90, 60); fillStroke(g, '#ffffff', 12);
  g.beginPath(); g.moveTo(w * 0.35, h - 75); g.lineTo(w * 0.3, h - 15); g.lineTo(w * 0.5, h - 75); g.closePath(); fillStroke(g, '#ffffff', 12);
  g.fillStyle = '#ffffff'; g.fillRect(w * 0.33, h - 84, w * 0.2, 16);
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * 0.3 + i * w * 0.2, (h - 70) / 2 + 10, 22, 0, 7); g.fillStyle = INK; g.fill(); }
}

// ---------- Card: canvas-drawn sprite standing in 3D ----------
const shadowTex = canvasTex(256, 128, (g, w, h) => { const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); grd.addColorStop(0, 'rgba(20,15,30,0.55)'); grd.addColorStop(0.6, 'rgba(20,15,30,0.25)'); grd.addColorStop(1, 'rgba(20,15,30,0)'); g.fillStyle = grd; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); });

export class Card {
  // kind: 'char' | 'horse' | 'fx'
  constructor(scene, { kind = 'char', look = 'farmer1', height = 1.75, tint = 0xffffff, shadow = true, shadowCol = null, x = 0, y = 0, z = 0, billboard = true, drawFn = null, cw, ch } = {}) {
    this.kind = kind; this.look = look; this.billboard = billboard; this.pose = {}; this.drawFn = drawFn;
    const w = cw || (kind === 'horse' ? HW : CW), h = ch || (kind === 'horse' ? HH : CH);
    this.tex = canvasTex(w, h, () => {});
    const aspect = w / h; this.h = height; this.w = height * aspect;
    const geo = new THREE.PlaneGeometry(this.w, this.h); geo.translate(0, this.h / 2, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, color: tint, toneMapped: false, side: THREE.DoubleSide });
    this.mat.color.multiplyScalar(kind === 'fx' ? 1 : 0.9);
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.group = new THREE.Group(); this.group.add(this.mesh); this.group.position.set(x, y, z);
    if (shadow) {
      const sm = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, color: shadowCol || 0xffffff, toneMapped: false });
      const sw = kind === 'horse' ? this.w * 0.8 : 1.15;
      this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * 0.42), sm); this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.012; this.shadow.renderOrder = 1;
      this.group.add(this.shadow);
    }
    scene.add(this.group);
  }
  set(pose) { Object.assign(this.pose, pose); return this; }
  update(camera) {
    const g = this.tex.userData.ctx;
    if (this.drawFn) this.drawFn(g, this.tex.userData.canvas.width, this.tex.userData.canvas.height, this.pose);
    else if (this.kind === 'horse') drawHorse(g, this.pose);
    else drawCharacter(g, this.look, this.pose);
    this.tex.needsUpdate = true;
    if (this.billboard) {
      const p = new THREE.Vector3(); this.group.getWorldPosition(p);
      const a = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
      this.mesh.rotation.y = a - (this.group.rotation.y || 0);
    }
  }
}
