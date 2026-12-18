"""script.txt -> the Fish Audio paste file (narration only, short paragraphs, square-bracket delivery tags), plus stats.
   python make_paste.py          writes voiceover_NARRATOR_FISH_AUDIO.txt (everything) and _PART_1..3 (same text, split at paragraphs)"""
import re
TAGS = {'calm', 'curious', 'matter-of-fact', 'thoughtful', 'quietly', 'pause', 'emphasis'}
paras, cur = [], []
for ln in open('script.txt').read().splitlines():
    if ln.startswith('#/'):
        if cur: paras.append(' '.join(cur)); cur = []
        continue
    if ln.startswith('#') or not ln.strip():
        continue
    t = re.sub(r'\{([^|}]*)\|([^}]*)\}', r'\2', ln)                 # spoken words
    for tag in re.findall(r'\^([a-z-]+)', t):
        assert tag in TAGS, f'unknown Fish Audio tag: {tag}'
    t = re.sub(r'\^([a-z-]+)', r'[\1]', t)                            # ^calm -> [calm]
    t = re.sub(r'\[(\w+_\w+)\]|<[^>]+>|\|[0-9.]+\|', ' ', t)          # shot ids, cues, silences
    t = re.sub(r'\s+', ' ', t).strip()
    if t: cur.append(t)
if cur: paras.append(' '.join(cur))
txt = '\n\n'.join(paras) + '\n'
assert '!' not in txt and '(' not in txt and '*' not in txt
open('voiceover_NARRATOR_FISH_AUDIO.txt', 'w').write(txt)
words = len(re.sub(r'\[[a-z-]+\]', ' ', txt).split())
tags = len(re.findall(r'\[[a-z-]+\]', txt))
print(f'{len(paras)} paragraphs, {words} spoken words, {tags} tags, {len(txt)} chars, about {words / 150:.1f} min at 150 wpm')
# three parts of similar length, split at paragraph breaks (in case one request is too long)
target, parts, acc = len(txt) / 3, [[]], 0
for p in paras:
    if parts[-1] and acc > target * len(parts) and len(parts) < 3: parts.append([])
    parts[-1].append(p); acc += len(p) + 2
for i, part in enumerate(parts, 1):
    t = '\n\n'.join(part) + '\n'
    open(f'voiceover_NARRATOR_FISH_AUDIO_PART_{i}.txt', 'w').write(t)
    print(f'part {i}: {len(t)} chars, starts: {part[0][:50]!r}')
