"""Paste files -> full Gemini TTS prompts (AI Studio, single speaker) in gemini_prompts/.
   Run make_paste.py --narrator 3 first. The TRANSCRIPT in each prompt is the paste file, word for word."""
import os

HEAD = '''# AUDIO PROFILE: The Narrator
## "What If" storyteller on an animated YouTube channel

Read ONLY the words under TRANSCRIPT, exactly as written. Do not add, skip, repeat or change any word. Do not read any of these headings or notes aloud.

## THE VOICE
- A British man of about thirty with a friendly, neutral Southern English accent.
- Mid-low, warm pitch. A light, natural voice, not deep and booming.
- Sounds like he's smiling. He's telling his best friend an amazing story, talking straight to "you".
- Clear diction, so every word is easy to follow, even for viewers who don't speak English as a first language.
- Not a movie-trailer voice, not a newsreader, not a children's TV presenter. No fake hype, no shouting, no sing-song.

## THE SCENE
A quiet, cosy recording booth. The narrator sits close to a good microphone, relaxed, with a cup of tea next to the script. He loves this story. It's funny, a little bit magical, and it ends with real feeling about friendship and family.

### DIRECTOR'S NOTES
Pace: about 155 words a minute. Conversational, never rushed.
Pauses:
- A short beat, about half a second, after each sentence.
- A longer pause, about one second, at each new paragraph.
- A little extra space after a punchline before carrying on, so the joke lands.
- Other voices are added later between some sentences. After these lines, pause for a full second: "But you can hear her." / "Mum's head is a to do list that never ends." / "She asks if you want to play cards later." / "Your teacher hands out the papers, smiling." / "But inside his head, it's very quiet." / "You listen closer." / "He's the one who taught her to cheat." / "But one thing never moves off the top. You." / "Theo stops joking."
Comedy: dry and understated. Short jokey sentences like "He decides not to." or "It's not even a good song." are deadpan, with a hint of a smile. Never laugh out loud.
The kid's own words in quotes (like "Fine." or "Are you okay? Like, actually okay?") are said in the same voice, just a little more natural and hesitant, as if you're remembering what you said.
Facts and numbers: clear and slightly impressed, like sharing a surprising true fact. Never lecturing.
Emotion: when the story turns to Theo, slow down a little and soften. Warm and sincere, never syrupy or sad-voiced.
Consistency: keep exactly the same voice, accent, energy and microphone distance from the first word to the last.
Pronunciation: Nana = NAH-nuh. "Mum", "maths", "fringe" and "registration" are British. Stanford = STAN-fud. "Chitty chitty bang bang" is said slowly and a little playfully, like a secret password. Read numbers exactly as they are spelled out.
'''

NOTES = {
1: ('Part 1 of 3: the power arrives', '''- Opening lines: intrigued and a little hushed, pulling the listener in. "And your head is loud." lands with a small, puzzled weight.
- "Her mouth isn't moving. But you can hear her." is slow and spooky, then a beat of wonder on "Every single one."
- "He decides not to." is deadpan.
- "It'll run out at midnight." is quiet and certain. The question at the end of the opening is playful and a little daring.
- Mum, the six thousand thoughts, the pancakes and Nana's cardigan: warm, fond comedy. "It only works one way." is deadpan. "You've been losing to that cardigan for six years." is mock-outraged.
- "This is going to be the best day of your life." is excited. Then, after a beat, "For about three hours." is dry and knowing.
- The walk to school: a light, quick comic list. Each little person gets their own small moment. "It's not even a good song." is deadpan.
- The maths test: conspiratorial and fun. "You both get question four wrong." is a deflated punchline.
- The toothpaste: growing panic, then a deep breath. "Nobody is thinking about you at all." is relief and surprise. "They're thinking about chicken nuggets." is a deadpan punchline.
- "That part is real." is a confident, delighted aside. The spotlight effect lines are clear and friendly. End on a knowing smile: "Mostly, they're watching themselves."'''),
2: ('Part 2 of 3: the canteen and Theo', '''- The nice part: warm and a bit surprised. "It's actually really good." is genuinely impressed. "Mum did it herself." is deadpan.
- The liking gap: clear and kind. "And when they do, it's kinder than you think." is warm and simple.
- The canteen: start bright, then the noise builds. Speed up very slightly through "all thinking at once" and "stuck between stations", then drop to quiet and close for "The noise is inside."
- The cocktail party lines: calm, curious, a little hushed, as if the noise is fading.
- "It's Theo. Your best friend." is warm. The jokes and the impression are fond.
- "But inside his head, it's very quiet." is soft and slow. "Asks what? You listen closer." is gentle and worried.
- "And he's having the worst week of his life. He hasn't said a word." is quiet and sincere. Let it sit.
- The afternoon: a mix of awkward comedy and care. "Theo looks at you like you've grown a second head." and "Now he's suspicious." are deadpan.
- "Past his own front door. Twice." and "He's not ready to go in." are slow, soft and simple, with no sad voice.'''),
3: ('Part 3 of 3: the machines, midnight and the ending', '''- The science: curious and impressed, like sharing an amazing true fact with a friend. Clear on the years and numbers.
- "Chitty chitty bang bang." is slow and a little playful, like a secret password.
- "Even the machine needs a password. You didn't." turns quieter and thoughtful. "Nobody invited you in." is soft and serious.
- The evening: tired and warm. "You let the cardigan win." is a fond smile. The line about Grandad is tender.
- "Everybody says fine." is wry. "You." at the top of Mum's list is soft, with real feeling.
- "She asks. Every single day." is simple and sincere.
- Midnight: slow and quiet. "Silence." is almost a whisper. "You didn't know you'd missed them." is a small, relieved smile.
- The next morning: gentle. "Like, actually okay?" is hesitant and caring. "Theo stops joking." is very quiet.
- "It's worth it." and "That's almost true." are warm, with a little smile.
- The ending is reflective and a little slower, with real feeling but no crying voice. "You don't need to read minds. You just need to ask." is sincere and simple.
- The last two sentences lift back up, warm and friendly, asking the viewer directly.'''),
}

ALL_NOTE = 'Length: this is the whole episode, about eight and a half minutes. Read every word to the very last sentence, with the same voice and the same pace at the end as at the start. Don\'t speed up as it goes on.\n'
TITLES = {1: 'Beginning (the power arrives)', 2: 'Middle (the canteen and Theo)', 3: 'End (the machines, midnight and the ending)'}

os.makedirs('gemini_prompts', exist_ok=True)
parts = {i: open(f'voiceover_NARRATOR_PART_{i}_PASTE_INTO_ELEVENLABS.txt').read().strip() for i in (1, 2, 3)}
for i, (title, notes) in NOTES.items():
    txt = HEAD + f'\n### THIS PART ({title})\n{notes}\n\n#### TRANSCRIPT\n{parts[i]}\n'
    open(f'gemini_prompts/NARRATOR_PART_{i}_full_prompt.txt', 'w').write(txt)
    print(f'PART {i}: {len(txt)} chars')
moments = '\n\n'.join(f'#### {TITLES[i]}\n{NOTES[i][1]}' for i in (1, 2, 3))
txt = HEAD + ALL_NOTE + f"\n### THE STORY'S MOMENTS\n{moments}\n\n#### TRANSCRIPT\n" + '\n\n'.join(parts[i] for i in (1, 2, 3)) + '\n'
open('gemini_prompts/NARRATOR_ALL_PARTS_one_prompt.txt', 'w').write(txt)
print(f'ALL: {len(txt)} chars')
