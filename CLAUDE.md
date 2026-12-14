# What If — production system (v3 "Story Room 3D")

Animated YouTube explainers ("What If ...?") drawn in code: HTML canvas engine, procedural sound, rendered to MP4.

## Rules from the channel owner (always)
- **Narration**: use the owner's own uploaded narration in full, at original speed, in original order. Never generate, replace or rewrite it.
  Build scene timing, cuts, transitions and sound effects around the actual recording. Keep effects and music under the voice.
  If the narration is not uploaded yet, ask for it before timing or rendering an episode.
  Current plan: owner makes the narrator with Gemini TTS (AI Studio) from the NARRATOR paste files; character lines (Nana, Theo, Mum) are separate clips in `vo/characters/`.
- Output: 1920x1080, 60 fps, H.264 yuv420p, AAC 48 kHz, -14 LUFS integrated, true peak <= -1 dBTP. Deliver under 400 MiB.
- Anything the owner publishes: plain, warm, concise, no emojis. Facts must be real and dated in `script/SOURCES.txt`.
- No brands, logos or real products drawn on screen. No model IDs in commits or files.

## Layout
- `STYLE.md` — the visual and sound style guide (v2, plus v3 3D in section 11). Read before drawing anything.
- `engine/web/` — `engine.js` (timeline, camera, captions, transitions, post), `lib_v2.js` (rooms, pebble people, scrapbook layer, grades),
  `props_v2.js` (sets and props), `main.js` (boot), `fonts/` + `fonts.css`.
- 3D layer (v3): `engine/web/world3d.js` (three.js renderer, rooms, lights, pebble people 3D, DoF camera),
  `sets3d.js` (bedroom, kitchen, props), `vendor/three/` (three.js r186, loaded by an importmap).
  Episode index.html defines `W3D_LOADED` / `SCENES_READY` promises; scene modules await them (see `_styletest3d`).
- `engine/audio/dsp.py` — procedural ambience, effects, felt piano / pizzicato, ducking, true-peak limiter.
- `engine/render/` — `snap.cjs` (PNG frames), `render.cjs` (frame range -> MP4), `render_all.sh` (parallel chunks + mux), `verify_final.sh`.
- `episodes/<ep>/` — `script/` (marked script, paste files, sources), `vo/`, `web/` (index.html, timeline.js, scenes/*.js), `audio/`, `build/` (ignored).
- `episodes/_styletest/` — 12.6 s reference scene for the v2 2D look and mix; `episodes/_styletest3d/` — the same scene in v3 3D (current look).
- `references/` — the owner's reference clips (other creators' videos). Local only, gitignored. Never commit or push.

## Commands (from the repo root)
```
./serve.sh &                                                     # http://127.0.0.1:8767 (WHATIF_PORT)
node engine/render/snap.cjs <ep> <outdir> 1.0 4.5 9.0            # look at frames
.venv/bin/python episodes/<ep>/audio/build_mix.py                # -> episodes/<ep>/build/mix.wav
engine/render/render_all.sh <ep> 4                               # -> episodes/<ep>/build/<ep>_final.mp4
engine/render/verify_final.sh episodes/<ep>/build/<ep>_final.mp4
```
Python venv: `.venv` (numpy, scipy, soundfile, pyloudnorm, pocketsphinx). Playwright + Chromium are preinstalled (`require('playwright')`).

## QA bars
- Word margins (voice over bed, per word): median >= 18 dB, p5 >= 11 dB, p1 >= 8 dB.
- Tonal balance: 30-120 Hz share -12..-16 dB; 6-15 kHz share -18..-22 dB.
- Look at frames (snap / film strip) after every visual change; check every shot at least once.

## Gotchas
- 3D render speed: ~4.6 fps with 4 workers (a 10-minute episode is ~2.2 h). world3d uses its own fast post chain (one MSAA scene pass,
  half/quarter-res DoF and bloom, one full-res final pass); `window.W3D_POST = 'composer'` switches back to the old EffectComposer
  chain for A/B checks. Bloom threshold stays 2.4 (only emissives glow). PCFSoftShadowMap is gone in r186; use PCFShadowMap.
- Video bitrate is capped at 4.5 Mbit/s (render.cjs, MAXRATE) so episodes stay under 400 MiB; verify_final.sh checks the size.
- `ctx.filter` only inside `cached()`/`blurred()` (expensive per frame). Heads use cached sprites (`headSprite`).
- Radial gradients with two different centres paint hard edges; use concentric ones or crescents.
- Everything must be deterministic in T (seeded randomness only) so parallel render chunks match.
- Script markers: `[shot]`, `<cue>`, `|n|` (pause n s), `{SHOWN|spoken}`, `<say_x>` speaker lines. Paste files contain narration only.
- The project was lost once when the container changed: commit and push often.
