// Rend trailer.html image par image et encode en MP4 via ffmpeg.
// Usage : node render.js [out.mp4] [fps] [--stills=dir]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const out = process.argv[2] || path.join(__dirname, 'video.mp4');
const fps = Number(process.argv[3] || 60);
const stillsArg = process.argv.find(a => a.startsWith('--stills='));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('file://' + path.join(__dirname, 'trailer.html') + '?capture');
  await page.evaluate(() => window.ready);
  const DUR = await page.evaluate(() => window.DUR);

  if (stillsArg) {
    const dir = stillsArg.split('=')[1];
    const times = process.argv.find(a => a.startsWith('--t='))?.slice(4).split(',').map(Number)
      || [2.5, 5, 8, 11, 15, 18, 21, 24.8, 27, 31, 33, 34.6, 36, 39, 41.5, 43.5, 44.3, 46.5, 48.7, 51, 54, 57.5];
    for (const t of times) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(dir, `still_${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 80 });
    }
    await browser.close();
    return;
  }

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * fps);
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.render(t), f / fps);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) process.stderr.write(`frame ${f}/${n} (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();
