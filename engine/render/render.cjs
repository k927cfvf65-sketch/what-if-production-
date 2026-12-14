// Render frames [f0, f1) of an episode page to a silent H.264 MP4 (1920x1080, 60 fps).
//   node engine/render/render.cjs <ep> <f0> <f1> <out.mp4>      (server must be running: ./serve.sh)
// Frames go out of the canvas as high-quality JPEG and are piped into ffmpeg (libx264, CRF 18, -tune animation).
// Bitrate is capped at 4.5 Mbit/s (MAXRATE) so a 12-minute episode stays under the 400 MiB delivery limit.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const [ep, a, b, out] = process.argv.slice(2);
const FPS = +(process.env.FPS || 60), port = process.env.WHATIF_PORT || 8767;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => { console.error('pageerror:', e.message); process.exitCode = 1; });
  await page.goto(`http://127.0.0.1:${port}/episodes/${ep}/web/index.html?render=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 120000 });
  const dur = await page.evaluate('window.DURATION');
  const f0 = +a, f1 = Math.min(+b, Math.ceil(dur * FPS));
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', process.env.MAXRATE || '4500k', '-bufsize', '9000k',
    '-tune', 'animation', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const b64 = await page.evaluate((T) => { window.renderFrame(T); return document.getElementById('c').toDataURL('image/jpeg', 0.95).slice(23); }, f / FPS);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 120 === 0) console.log(`${out}: frame ${f} / ${f1}  (${((f - f0 + 1) / ((Date.now() - t0) / 1000)).toFixed(1)} fps)`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();
