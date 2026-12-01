// node render.js preview [P01 P02 ...]   -> contact sheets (3 frames/plan)
// node render.js full [P01 ...]          -> work/clips/P01.mp4 ...
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const TL = require('./timeline.js');
const [mode, ...only] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('file://' + path.resolve('app/index.html')); await p.waitForFunction('window.ready===true', { timeout: 60000 });
  fs.mkdirSync('work/clips', { recursive: true }); fs.mkdirSync('work/preview', { recursive: true });
  for (const sh of TL) {
    if (only.length && !only.includes(sh.id)) continue;
    const t0 = Date.now(); await p.evaluate(id => window.setupShot(id), sh.id);
    const n = Math.round(sh.dur * 30) + 1;
    if (mode === 'preview') {
      const idx = [0, Math.floor(n / 2), n - 1];
      for (const [j, f] of idx.entries()) { await p.evaluate(([id, t, d, l]) => window.renderFrame(id, t, d, l), [sh.id, f / 30, sh.dur, sh.lead]);
        const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.85)); fs.writeFileSync(`work/preview/${sh.id}_${j}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
    } else {
      const ff = spawn('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', `work/clips/${sh.id}.mp4`]);
      for (let f = 0; f < n; f++) { await p.evaluate(([id, t, d, l]) => window.renderFrame(id, t, d, l), [sh.id, f / 30, sh.dur, sh.lead]);
        const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.95)); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
    }
    console.log(sh.id, n, 'frames', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
