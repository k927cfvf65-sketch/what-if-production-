// node engine/render/thumb2d.cjs <ep> <out.png> [text json]
// Renders episodes/<ep>/web/thumb2d.html (a hand-drawn 2D canvas thumbnail) to a 1920x1080 PNG. Needs ./serve.sh running.
const { chromium } = require('playwright'); const fs = require('fs');
const [ep, out, text] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  if (text) await p.addInitScript(t => { window.T2D_TEXT = JSON.parse(t); }, text);
  if (process.env.T2D_PAL) await p.addInitScript(v => { window.T2D_PAL = v; }, process.env.T2D_PAL);   // palette name, if the page has several
  const page = process.env.T2D_PAGE || 'thumb2d.html';                                              // another version of the page, if the episode has one
  await p.goto(`http://127.0.0.1:${process.env.WHATIF_PORT || 8767}/episodes/${ep}/web/${page}`);
  await p.waitForFunction('window.DONE === true || window.ERR', null, { timeout: 60000 });
  const err = await p.evaluate(() => window.ERR); if (err) { console.log('ERR', err); process.exit(1); }
  const b64 = await p.evaluate(() => document.getElementById('c').toDataURL('image/png').split(',')[1]);
  fs.writeFileSync(out, Buffer.from(b64, 'base64')); await b.close(); console.log('wrote', out);
})();
