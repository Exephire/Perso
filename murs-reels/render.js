// Rend reel.html image par image (1080x1920) et encode en MP4 via ffmpeg.
// Usage : node render.js ep1 [--stills t1,t2,...] [--fps 30]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ep = process.argv[2] || 'ep1';
const dir = path.join(__dirname, ep);
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const fps = Number(arg('--fps') || 30);
const stills = arg('--stills');
const pageFile = arg('--page') || 'reel.html';

// data.js = timeline + numéro d'épisode, chargé par reel.html
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json')));
tl.episode = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'))).episode;
fs.writeFileSync(path.join(dir, 'data.js'), 'window.TIMELINE = ' + JSON.stringify(tl) + ';\n');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('file://' + path.join(__dirname, pageFile) + `?capture&ep=${ep}`);
  await page.evaluate(() => window.ready);
  const events = await page.evaluate(() => window.EVENTS);
  await page.evaluate(() => window.render(1));
  const miss = await page.evaluate(() => window.MISSES || []);
  if (miss.length) console.error('MOTS INTROUVABLES', [...new Set(miss)].join(' '));
  fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify(events));

  if (stills) {
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of stills.split(',').map(Number)) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(dir, 'stills', `t${t.toFixed(2)}.png`) });
    }
    const m2 = await page.evaluate(() => window.MISSES || []);
    if (m2.length) console.error('MOTS INTROUVABLES', [...new Set(m2)].join(' '));
    await browser.close();
    return;
  }

  const out = path.join(dir, 'video_only.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(tl.duration * fps);
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.render(t), f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) process.stderr.write(`image ${f}/${n}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('ok', out);
})();
