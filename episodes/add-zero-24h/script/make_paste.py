"""script.txt -> paste files for the narration tool (narration only, no labels), a labelled copy, and stats.
   python make_paste.py              full narration (the narrator reads every line)
   python make_paste.py --narrator   narrator only: leaves out the quoted lines and thoughts that other voices say
                                     (<say_x>/<think_x> "..." for mum, nana, theo, teacher); YOU's lines stay in the narrator take"""
import re, sys
NARR = '--narrator' in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith('--')]
CHAR = r'<(?:say|think)_(?:nana|theo|mum|teacher)>\s*"[^"]*"'
TITLE = 'WHAT IF YOU COULD ADD A ZERO TO ANYTHING FOR 24 HOURS?'
src = open('script.txt').read().splitlines()
sections = []                       # [(title, [lines])]
for ln in src:
    if ln.startswith('# =='):
        sections.append((ln[4:].strip(), [])); continue
    if ln.startswith('#') or not ln.strip():
        continue
    if NARR:
        ln = re.sub(r',\s*(<(?:say|think)_(?:nana|theo|mum|teacher)>)', r'. \1', ln)   # 'Theo says,' -> 'Theo says.'
        ln = re.sub(CHAR, ' ', ln)
    t = re.sub(r'\{([^|}]*)\|([^}]*)\}', r'\2', ln)      # spoken words
    t = re.sub(r'\[[^\]]+\]|<[^>]+>|\|[0-9.]+\|', ' ', t)
    t = re.sub(r'\s+', ' ', t).strip()
    if t: sections[-1][1].append(t)
paras = [(title, ' '.join(lines)) for title, lines in sections]
# split into parts at section breaks, as even as possible
PARTS = int(args[0]) if args else 3
PRE = 'voiceover_NARRATOR_PART' if NARR else 'voiceover_PART'
total = sum(len(p) for _, p in paras)
target = total / PARTS
parts, cur, acc = [], [], 0
for title, p in paras:
    if cur and acc + len(p) / 2 > target * (len(parts) + 1) and len(parts) < PARTS - 1:
        parts.append(cur); cur = []
    cur.append((title, p)); acc += len(p)
parts.append(cur)
for i, part in enumerate(parts, 1):
    txt = '\n\n'.join(p for _, p in part) + '\n'
    open(f'{PRE}_{i}_PASTE_INTO_ELEVENLABS.txt', 'w').write(txt)
    print(f'PART {i}: {len(txt)} chars, {len(txt.split())} words, sections: {", ".join(t for t, _ in part)}')
with open('voiceover_NARRATOR_script_labeled.txt' if NARR else 'voiceover_script_labeled.txt', 'w') as f:
    f.write(TITLE + ' — VOICEOVER SCRIPT\n')
    if NARR:
        f.write('(Section labels are for reference only. Record NARRATOR PART 1, 2 and 3 as three separate generations in your '
                'usual voice, pasting the PART files, which have no labels. Mum, Nana, Theo and the teacher are voiced separately.)\n')
    else:
        f.write('(Section labels are for reference only. Record PART 1, PART 2 and PART 3 as three separate generations, '
                'pasting the PART files, which have no labels.)\n')
    for i, part in enumerate(parts, 1):
        f.write(f'\n================ PART {i} ================\n')
        for title, p in part:
            f.write(f'\n[{title}]\n{p}\n')
words = sum(len(p.split()) for _, p in paras)
print(f'total {words} words, {total} chars -> {words/155:.1f} min at 155 wpm, {words/150:.1f} at 150')
allt = ' '.join(p for _, p in paras)
sents = re.split(r'(?<=[.!?])["”]?\s+', allt)
long = [(len(s.split()), s) for s in sents if len(s.split()) > 12]
print(f'{len(sents)} sentences, mean {words/len(sents):.1f} words; over 12 words: {len(long)}')
for n, s in long: print(f'  {n}: {s}')
