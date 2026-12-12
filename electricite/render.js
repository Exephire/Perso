// Rendu image par image de index.html → MP4 (ffmpeg), en parallèle.
// Usage :
//   node render.js --stills [dossier]        vignettes de contrôle (3 par scène)
//   node render.js --at 12.5,40 [dossier]    images à des instants précis
//   node render.js --timeline                écrit timeline.json (pour la bande-son)
//   node render.js [--fps 30] [--workers 4]  vidéo complète → video_noaudio.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const FPS = Number(opt('--fps', 30));
const WORKERS = Number(opt('--workers', 4));
const URL = 'file://' + path.join(__dirname, 'index.html') + '?capture';

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto(URL);
  await page.evaluate(() => window.ready);
  return page;
}

(async () => {
  const browser = await chromium.launch();
  if (args.includes('--timeline')) {
    const page = await openPage(browser);
    const tl = await page.evaluate(() => window.TIMELINE);
    fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl, null, 1));
    console.log('total', tl.total.toFixed(2), 's —', tl.scenes.length, 'scènes');
    await browser.close(); return;
  }
  if (args.includes('--stills') || args.includes('--at')) {
    const dir = args.find(a => !a.startsWith('--') && !/^[\d.,]+$/.test(a)) || path.join(__dirname, 'stills');
    fs.mkdirSync(dir, { recursive: true });
    const page = await openPage(browser);
    let times;
    if (args.includes('--at')) times = opt('--at').split(',').map(Number);
    else {
      const tl = await page.evaluate(() => window.TIMELINE);
      times = [];
      tl.scenes.forEach(s => { if (s.card) times.push(s.start + 2.2); else [.3, .55, .85].forEach(f => times.push(s.start + s.dur * f)); });
    }
    for (const t of times) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(dir, `t${t.toFixed(1).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 80 });
    }
    console.log(times.length, 'images →', dir);
    await browser.close(); return;
  }

  // vidéo complète : chaque worker rend un segment, puis concaténation
  const page0 = await openPage(browser);
  const total = await page0.evaluate(() => window.TOTAL);
  await page0.close();
  const N = Math.ceil(total * FPS), per = Math.ceil(N / WORKERS);
  const tmp = path.join(__dirname, '.parts'); fs.mkdirSync(tmp, { recursive: true });
  const t0 = Date.now();
  let done = 0;
  await Promise.all([...Array(WORKERS)].map(async (_, w) => {
    const page = await openPage(browser);
    const a = w * per, b = Math.min(N, a + per);
    const out = path.join(tmp, `part${w}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-g', String(FPS * 2), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) {
      await page.evaluate(t => window.render(t), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++done % 300 === 0) { const el = (Date.now() - t0) / 1000; process.stderr.write(`${done}/${N} images · ${el.toFixed(0)} s · reste ≈ ${(el / done * (N - done) / 60).toFixed(1)} min\n`); }
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }));
  fs.writeFileSync(path.join(tmp, 'list.txt'), [...Array(WORKERS)].map((_, w) => `file 'part${w}.mp4'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', path.join(__dirname, 'video_noaudio.mp4')], { stdio: 'inherit' }).on('close', r));
  console.log('vidéo :', N, 'images en', ((Date.now() - t0) / 60000).toFixed(1), 'min');
  await browser.close();
})();
