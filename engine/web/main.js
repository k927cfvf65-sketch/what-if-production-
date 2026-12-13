// Boot: wait for fonts, then either expose renderFrame to the renderer (?render=1) or run the preview player.
(async function () {
  const fams = ['900 46px Nunito', '800 46px Nunito', '800 40px Montserrat', '900 40px Montserrat', '700 40px Montserrat', '600 40px Montserrat',
    '600 40px Caveat', '700 40px Caveat', '400 40px "Patrick Hand"', '600 40px Fredoka', '700 40px Inter', '500 40px Inter', '700 40px "Courier Prime"'];
  await Promise.all(fams.map(f => document.fonts.load(f)));
  if (window.PRELOAD) await window.PRELOAD();          // episode hook: warm caches before the first frame
  const params = new URLSearchParams(location.search);
  if (params.has('render')) { document.body.classList.add('render'); window.READY = true; return; }
  const aud = document.getElementById('aud'), scrub = document.getElementById('scrub'), tc = document.getElementById('tc'), shotEl = document.getElementById('shot'), btn = document.getElementById('play');
  let T = parseFloat(params.get('t') || '0'), playing = false, last = performance.now();
  btn.onclick = () => { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; if (playing) { aud.currentTime = T; aud.play().catch(() => { }); } else aud.pause(); };
  scrub.oninput = () => { T = scrub.value / 1000 * DURATION; aud.currentTime = T; };
  window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); btn.click(); } if (e.code === 'ArrowRight') { T += 2; aud.currentTime = T; } if (e.code === 'ArrowLeft') { T = Math.max(0, T - 2); aud.currentTime = T; } });
  function loop(now) {
    const dt = (now - last) / 1000; last = now;
    if (playing) { T = (!aud.paused && aud.readyState > 2) ? aud.currentTime : T + dt; if (T >= DURATION) { playing = false; btn.textContent = 'Play'; } }
    renderFrame(Math.min(T, DURATION));
    scrub.value = Math.round(T / DURATION * 1000);
    tc.textContent = `${Math.floor(T / 60)}:${(T % 60).toFixed(2).padStart(5, '0')}`;
    shotEl.textContent = shotList[shotIndexAt(T)].id;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
