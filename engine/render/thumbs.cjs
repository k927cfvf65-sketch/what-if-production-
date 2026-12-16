// Render an episode's thumbnails (web/thumbs.html, or PAGE=preview.html for set previews) to PNG.  node engine/render/thumbs.cjs <ep> <outdir> thumb_a thumb_b ...
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [ep, outDir, ...ids] = process.argv.slice(2);
const port = process.env.WHATIF_PORT || 8767;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto(`http://127.0.0.1:${port}/episodes/${ep}/web/${process.env.PAGE || 'thumbs.html'}?render=1`);
  await page.waitForFunction('window.READY === true && window.THUMBS_READY === true', null, { timeout: 90000 }).catch(e => errs.push('not ready: ' + e.message));
  for (const id of ids) {
    const b64 = await page.evaluate((I) => { window.renderThumb(I); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, id);
    const f = path.join(outDir, `${id}.png`); fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log(f);
  }
  if (errs.length) console.log(errs.join('\n'));
  await browser.close();
})();
