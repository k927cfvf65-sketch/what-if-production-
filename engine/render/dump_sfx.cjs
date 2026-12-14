// Write the scene effects list (window.SFX_LIST) to episodes/<ep>/audio/sfx.json.  node engine/render/dump_sfx.cjs <ep>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ep = process.argv[2];
const port = process.env.WHATIF_PORT || 8767;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(`http://127.0.0.1:${port}/episodes/${ep}/web/index.html?render=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 90000 });
  const list = await page.evaluate(() => (window.SFX_LIST || []).slice().sort((a, b) => a.t - b.t));
  const out = path.join(__dirname, '..', '..', 'episodes', ep, 'audio', 'sfx.json');
  fs.writeFileSync(out, JSON.stringify(list, null, 0).replace(/\},\{/g, '},\n{'));
  const kinds = {}; list.forEach(e => (kinds[e.k] = (kinds[e.k] || 0) + 1));
  console.log(`${list.length} effects -> ${out}`); console.log(JSON.stringify(kinds));
  if (errs.length) console.log(errs.join('\n'));
  await browser.close();
})();
