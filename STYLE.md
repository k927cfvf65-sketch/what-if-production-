# House style v2: "Story Room" (from December 2026)

Every new episode uses this style. It replaces the earlier flat-2D look, full-screen day cards, long title card,
uppercase 3-word captions and the heavy trailer-style sound. Released episodes keep their own look.

It was built from a study of four viral "What If" videos (the user's reference clips, December 2026):
inspired by what makes them work, never copied from them. Section 8 lists what we must not take.

## 1. Format: a story, not a lecture
- **Length:** 10–14 minutes to start (the references run 18–21 minutes). Grow it as retention allows.
- **"You" plus a small named cast** (2–4 people: best friend, sibling, crush, parent, teacher, boss). Each has
  a fixed colour and one accessory, and they recur. One feeling runs under the gimmick: a want, a fear or a
  relationship.
- **Concrete, sensory details** make it feel real: a pencil chewed to the metal, a song played on the wrong
  instrument, a stain nobody must see. Use names, objects and small funny specifics.
- **Escalation:** every beat bigger, funnier or worse than the last. Something happens every 20–40 seconds:
  a twist, a laugh, or a "here's the part that's actually real" fact.
- **Progress** is shown with the counter plate and time-skip strip (section 4), never with full-screen day cards.
- **Cold open:** the first sentence states the premise in "you" form. The first visible consequence comes
  within 10 s, and the stakes or question within 30 s. No title card: at most a 1.2 s title overlay on top
  of the action.
- **Ending:** an emotional payoff, then one question to the viewer for the comments.

## 2. Script and narration (the user's uploaded take, rules unchanged)
- Present tense, second person. Sentences of 4–9 words, never over 12. One idea per sentence.
- Target 150–165 words a minute, with a short beat (~0.4–0.6 s) after sentences. That is the take's own rhythm,
  so write short sentences rather than inserting pauses.
- **Inserted silence:** only `|0.4|`–`|0.8|` "dead air" beats after punchlines and gut-punch lines, 3–6 per
  episode. No long card pauses.
- **Dialogue:** short quoted lines.
  - Option A: the narrator reads them ("She just says, 'Keep it.'").
  - Option B (stronger, what the references do): each character's lines in a different voice, as separate
    files, and we place them.
  - Ask the user which one for every episode.
- **Real facts:** one per 1–2 minutes, verified and sourced, shown on a Fact Card. Mark estimates as estimates.

## 3. Look
**The world: diorama rooms**
- Rooms in one- or two-point perspective built from shaded planes: back wall, side wall, textured floor (wood,
  tile, carpet), a window with a light shaft and the sky or city outside.
- Props get soft contact shadows. Corners darken (fake ambient occlusion), and lamps throw warm pools.
- The light always has a source: the window by day, lamps by night.
- **Depth, three layers:**
  - a background, pre-blurred with `cached` blur when the camera is close
  - the characters in the midground
  - an occasional dark, blurred foreground prop sliding past the lens
- Subtle film grain and a soft vignette on every shot. Light bloom on lamps and screens.

**Palette and grades**
- **Base:** warm neutrals, one accent colour per scene.
  - cream `#F3E6CF`
  - oat `#E4CFAE`
  - terracotta `#C8643C`
  - walnut `#8A5A3A`
  - sage `#8FB39A`
- **Grades by mood:**
  - **DAY:** warm (the default)
  - **NIGHT:** deep blue `#1B2448` with amber lamp pools
  - **MEMORY:** sepia, heavy vignette and soft edges
  - **TENSION:** desaturated teal-grey with a slow push-in
  - **PAYOFF:** golden hour

**Characters: "pebble people" (ours)**
- **Head:** a glossy black sphere, with:
  - a big soft key highlight top-left, plus a small sharp specular dot
  - a thin warm rim light on one side and a cool bounce light on the other
- **Eyes:** big white ovals with a coloured iris (each character has their own colour) and a catchlight.
  Thick white brows do most of the acting. Mouths are small white shapes. This matches our sticker
  thumbnails.
- **Body:** a rounded hoodie or jacket with fabric shading and a fold or two, round mitten hands, short legs,
  and a contact shadow under the feet.
- **YOU** wears the red hoodie (the channel mascot). Each cast member has a fixed colour and one accessory
  (bun, glasses, beanie, hair tuft, cap, headphones).
- **Acting:**
  - squash and stretch on reactions, with 2–3 frames of anticipation
  - a blink every 3–5 s and an idle breath
  - wide-lens reaction close-ups where the head fills 60–80 % of the frame, with a slight fisheye

**Camera and editing**
- **Pace:** a cut every 2.5–3.5 s on average (our old episodes averaged 6 s). Nothing stays still for more
  than ~1.5 s: a push-in, a drift, a blink, a prop or a tag is always moving.
- **Shot types:**
  - wide establishing diorama
  - medium two-shot
  - wide-lens reaction close-up
  - top-down object insert (a prop on a table)
  - over-the-shoulder phone or screen
  - top-down crowd
  - split-screen then/now
- **Moves:**
  - a slow push-in, 1.00 → 1.06 over the shot
  - a punch-in cut (same angle, 1.5× tighter) on a reaction
  - rack focus between foreground and background
  - whips only for time skips and big location changes
- **Transitions:**
  - about 85 % hard cuts
  - time skip: a quick whip plus the time-skip strip
  - flashback: a polaroid memory photo grows to full screen in the MEMORY grade; the photo drops away when
    we come back

## 4. Graphic language: a scrapbook layer (ours)
- **Tag:** a cream paper luggage tag with a punched hole and a thin string to its object. Text is uppercase
  Montserrat 800. A coloured stripe marks the category: blue = time, green = real fact, red = problem,
  gold = money or value. It pops in with a small swing.
- **Counter plate:** the premise variable on a small ink-and-brass plate with flip digits, top right
  (e.g. NIGHT 3 · +30,000 YEARS). The digits flip with a tick.
- **Time-skip strip:** little calendar pages (MON, TUE, WED) tear off one by one under the plate.
- **Fact Card:** an index card slides in from the side with a red pin and a REAL stamp in the corner. It shows
  one big number, one short line and a tiny source.
- **Lens:** a round magnifier with a warm metal rim for close-up details. A red dashed ring or box marks the
  thing. Stamps (GONE, SOLD, DELETED) thump in at an angle.
- **Speech:** hand-drawn, slightly wobbly white bubbles. **Thoughts:** soft clouds.
- **Phones and screens:** our own simple chat or app screens, never a real app's look.
- Keep every graphic above the caption band (y ≤ 0.78 H).

## 5. Captions
- **Placement:** burned in and centred, baseline at ~0.90 H.
- **Text:** sentence case (not uppercase), Nunito 900 at ~44 px, white with a 7 px dark outline and a soft
  shadow.
- **Length:** at most 2 lines of ~34 characters, phrase by phrase from the timeline.
- **The word being spoken** turns warm yellow `#FFD84A` with a small 6 % scale pop.
- **Dialogue** gets a speaker tag (our tag shape, in the speaker's colour) above the caption.

## 6. Sound
- **Levels:** voice first. Master −14 LUFS, LRA 3–5 LU, music bed 15–20 dB under the voice (the ducker
  stays as it is).
- **A warmer, lighter mix than before:**
  - the 30–120 Hz share of the mix at −12…−16 dB (gold was −6)
  - the 6–15 kHz share at −18…−22 dB (gold was −14)
  - big low booms only 2–3 times per episode
- **Music:** a continuous bed that changes with each scene and mood, with key changes at act turns:
  - comedy: light and playful (pizzicato, marimba or kalimba, felt piano, brushed kit, claps)
  - heart: warm piano and pads
  - tension: low pulses
- **Dead air:** total silence, music out, for 0.4–0.8 s on punchlines and gut-punch lines, 3–6 times per
  episode.
- **Foley** for every visible action (pencil, keys, typing, phone buzz, footsteps, doors, chairs): close and
  subtle, plus room tone for each location.
- **Graphic sounds:**
  - a soft paper tick on tags
  - flip ticks on the counter
  - a page-tear swish on time skips
  - pen scribble for highlights
  - a soft thump for stamps
- **Stereo:** voice centred, music and ambience wide.

## 7. Titles and thumbnails
- **Titles:** personal and relatable, a wish or situation in "you" form, ≤ 60 characters, about everyday
  things (school, a crush, family, money, your body, your home). For example: *What If You Could ...?*,
  *What If You Were ...?*
- **Thumbnails:** keep the sticker style the user chose (a big YOU close-up, two-line text, one glowing
  prop), restyled to this palette: a warm room behind, soft light, coloured irises, and a named cast member
  reacting.

## 8. Don'ts
- **Don't copy the references:**
  - no white pill labels with a dot
  - no grey HUD boxes
  - no YouTube-style UI
  - no 3D-render pastiche of their sets or characters (our 3D world, section 11, uses our own rooms, cast and palette)
  - none of their names, lines or premises
- **Don't bring back the old format:** no full-screen day cards, no long title card, and no diagrams without
  a character in them.
- **Keep the technical rules:** no emoji glyphs, every `save()` gets its `restore()`, keep the caption-safe
  zone, and use cached blurs (never a per-frame `ctx.filter`).

## 9. Build plan (with the first v2 episode)
- **New kit** `engine/web/lib_v2.js`:
  - diorama room builder
  - pebble people v2 (iris eyes, glossy shading, squash and stretch)
  - camera with depth of field and grain
  - captions v2 (word highlight, speaker tags)
  - tag, counter plate, time-skip strip, Fact Card, lens, stamps
  - polaroid flashback
- **Audio:**
  - a light-instrument score kit (pizzicato, marimba, felt piano, brushes)
  - a foley pack
  - graphic sounds
  - a mix preset with the low/high targets above, checked by a new `qa/tonal_balance.py`
- Make a 10-second style test first, show it to the user, then build the episode.

## 10. Reference measurements (from the December 2026 study; the clips themselves were lost with the old machine)
| | Cut every | Voiced | Pause after sentences | Narrator F0 | LUFS / LRA | 30–120 Hz share |
|---|---|---|---|---|---|---|
| Viral references | 2.0–3.6 s | 47–56 % | 0.38–0.66 s | 115–149 Hz (male) | −13.5 to −15.3 / 2.8–4.7 | −9 to −17 dB |
| Gold episode (old style) | 6.0 s | 44 % | 0.78 s | — | −14.2 / 2.7 | −6 dB |

## 11. v3: "Story Room 3D" (from 13 December 2026)
The user asked for the more polished feel of three new reference clips (3D rooms, smooth animation, real
lighting, varied camera angles). Every rule above still holds; only the drawing changes.
- **Engine:** three.js (vendored in `engine/web/vendor/three`, MIT licence) draws the room and characters.
  The 2D engine then lays the grade, vignette, grain, overlays and captions on top.
  - `world3d.js`: renderer, materials, room shell with windows and a sky outside, light rig (sun with
    soft shadows, sky fill, lamp pools), pebble people 3D (`makePerson`, `POSES`), camera with depth of field.
  - `sets3d.js`: sets (`bedroom()`, `kitchen()`) and props. Reuse and extend these for every episode.
- **Look:** glossy black pebble heads with our painted faces, clothes with simple sewn details, warm
  sunlight through a window as the key light, soft fill from the sky, bloom only on lamps, screens and the sun
  (threshold 2.4, so white walls never glow).
- **Camera vocabulary** (mix them; a cut every 2–4 s):
  - low 3/4 wide that shows the whole room
  - close-up with shallow depth of field (aperture 0.010–0.014)
  - high corner wide
  - overhead insert of hands and objects (a pen writing, a phone screen)
  - over-the-shoulder for conversations
  - every shot drifts slowly; nothing is ever fully still
- **Animation:** posed limbs (`POSES` plus lerps), a walk cycle, squash on big moves, head turns toward
  what the character looks at, blinks, talk mouth on their own lines. Ease every move in and out.
- **Render cost:** about 4.6 frames per second with 4 workers, roughly 2.2 hours for a 10-minute episode.
  Depth of field adds about 30% to a shot. Keep scenes lean (reuse sets, one shadow-casting sun).
- **Reference test:** `episodes/_styletest3d` (the same 12.6 s scene as the v2 test).
