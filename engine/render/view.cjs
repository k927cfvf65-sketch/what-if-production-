// Debug views of a set without the timeline: node engine/render/view.cjs <ep> <jobs.json> <outdir>
// jobs: [{ name, set, cam: {pos, look, fov, dof?}, fn?: "JS run with S (set), W3, T" }]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [ep, jobsFile, outDir] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error') console.log('console: ' + m.text()); });
  await page.goto(`http://127.0.0.1:${process.env.WHATIF_PORT || 8767}/episodes/${ep}/web/debug.html`);
  await page.waitForFunction('window.DEBUG_READY === true', null, { timeout: 120000 });
  for (const j of jobs) {
    const t0 = Date.now();
    try { const b64 = await page.evaluate(([s, c, f]) => window.view(s, c, f), [j.set, j.cam, j.fn || null]);
      fs.writeFileSync(path.join(outDir, j.name + '.jpg'), Buffer.from(b64, 'base64')); console.log(j.name, Date.now() - t0, 'ms'); }
    catch (e) { console.log(j.name, 'ERROR', e.message.split('\n')[0]); }
  }
  await browser.close();
})();
