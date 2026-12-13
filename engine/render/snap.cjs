// Snapshot frames of an episode page as PNGs.  node engine/render/snap.cjs <ep> <outdir> t1 t2 ...  (times in seconds)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [ep, outDir, ...times] = process.argv.slice(2);
const port = process.env.WHATIF_PORT || 8767;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto(`http://127.0.0.1:${port}/episodes/${ep}/web/index.html?render=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 60000 }).catch(e => errs.push('not ready: ' + e.message));
  for (const t of times) {
    const b64 = await page.evaluate((T) => { window.renderFrame(T); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, parseFloat(t));
    const f = path.join(outDir, `t${parseFloat(t).toFixed(2).padStart(6, '0')}.png`);
    fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log(f);
  }
  if (errs.length) console.log(errs.join('\n'));
  await browser.close();
})();
