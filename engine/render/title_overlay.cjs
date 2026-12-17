// node engine/render/title_overlay.cjs <in image> <out prefix> [x y scale] : puts the ADD A / ZERO title (same style as thumb_d) over a 1920x1080 picture
const { chromium } = require('playwright'); const fs = require('fs');
const [inp, out, X = '64', Y = '70', K = '1'] = process.argv.slice(2);
const b64 = fs.readFileSync(inp).toString('base64'), mime = inp.endsWith('.png') ? 'image/png' : 'image/jpeg';
const font = fs.readFileSync('/home/user/WhatIf_Production_System/engine/web/fonts/Montserrat-VF.ttf').toString('base64');
const html = `<style>@font-face{font-family:Montserrat;font-weight:100 900;src:url(data:font/ttf;base64,${font})}body{margin:0}</style>
<canvas id=c width=1920 height=1080></canvas><img id=i src="data:${mime};base64,${b64}">`;
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.setContent(html); await p.evaluate(() => document.fonts.load('900 100px Montserrat'));
  const data = await p.evaluate(([x, y, k]) => {
    const ctx = document.getElementById('c').getContext('2d'), im = document.getElementById('i');
    // cover-fit the picture into 1920x1080
    const s = Math.max(1920 / im.naturalWidth, 1080 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (1920 - w) / 2, (1080 - h) / 2, w, h);
    function bigWords(ctx, x, y, lines, o = {}) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.transform(1, 0, -0.12, 1, 0, 0);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
      let yy = 0;
      for (const L of lines) {
        yy += L.size * 0.86; ctx.font = `900 ${L.size}px Montserrat`;
        ctx.fillStyle = '#07060a'; ctx.strokeStyle = '#07060a'; ctx.lineWidth = L.size * 0.2;
        ctx.strokeText(L.t, L.size * 0.05, yy + L.size * 0.07); ctx.fillText(L.t, L.size * 0.05, yy + L.size * 0.07);
        ctx.lineWidth = L.size * 0.17; ctx.strokeText(L.t, 0, yy);
        if (L.col === 'gold') { const g = ctx.createLinearGradient(0, yy - L.size * 0.75, 0, yy); g.addColorStop(0, '#FFF27A'); g.addColorStop(0.55, '#FFD21A'); g.addColorStop(1, '#FFA800'); ctx.fillStyle = g; }
        else ctx.fillStyle = L.col || '#ffffff';
        ctx.fillText(L.t, 0, yy); yy += L.size * 0.12;
      }
      ctx.restore();
    }
    bigWords(ctx, x, y, [{ t: 'ADD A', size: 165 * k, col: '#ffffff' }, { t: 'ZERO', size: 245 * k, col: 'gold' }], { rot: -0.06 });
    return document.getElementById('c').toDataURL('image/png').split(',')[1];
  }, [+X, +Y, +K]);
  fs.writeFileSync(out + '.png', Buffer.from(data, 'base64')); await br.close();
})();
