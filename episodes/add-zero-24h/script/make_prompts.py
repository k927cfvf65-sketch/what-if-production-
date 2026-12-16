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
A quiet, cosy recording booth. The narrator sits close to a good microphone, relaxed, with a cup of tea next to the script. He loves this story. It's funny, a little bit magical, full of surprising true facts, and it ends with real warmth about family.

### DIRECTOR'S NOTES
Pace: about 155 words a minute. Conversational, never rushed.
Pauses:
- A short beat, about half a second, after each sentence.
- A longer pause, about one second, at each new paragraph.
- A little extra space after a punchline before carrying on, so the joke lands.
- Other voices are added later between some sentences. After these lines, pause for a full second: "Mum stares at the plate." / "Her step counter says one thousand. You add a zero." / "Now there are twenty." / "Your teacher holds it up to the light." / "At break, Theo has another idea." / "No zeros needed." / "Stories you've never heard before."
Comedy: dry and understated. Short jokey sentences like "So far.", "They're all bad.", "It's a mystery." or "He is not happy about it." are deadpan, with a hint of a smile. Never laugh out loud.
The word "zero" in quotes, when the kid thinks it, is said a little softer and more deliberate, like a magic word.
Facts and numbers: clear and slightly impressed, like sharing a surprising true fact. Never lecturing.
Emotion: when the story turns to Mum after work and to Nana's stories, slow down a little and soften. Warm and sincere, never syrupy or sad-voiced.
Consistency: keep exactly the same voice, accent, energy and microphone distance from the first word to the last.
Pronunciation: Nana = NAH-nuh. Brahmagupta = BRAH-muh-GOOP-tuh. Galileo = gal-ih-LAY-oh. Zimbabwe = zim-BAHB-way. "PE" is said as two letters, P E. "Mum", "maths" and "chips" are British. Read numbers exactly as they are spelled out.
'''

NOTES = {
1: ('Part 1 of 3: the power arrives', '''- Opening: bright and curious, pulling the listener in. "Fifty pounds." lands with quiet wonder after a beat. "Still fifty." is delighted disbelief.
- The rules are clear and a little magical, like explaining a secret. "You slept through the first seven." is a small, dry beat.
- The two teasers ("fifteen metres tall", "ten pounds") are playful and ominous. The question at the end is a friendly dare.
- The history of zero: clear and slightly impressed, like sharing an amazing true fact. "That one's yours." is a cheeky smile.
- Home: warm, fond comedy. "Twenty six go in the freezer." and "So far." are deadpan.
- The walk: quick and fun. "The ducks look very confused." and "Your hair gets there a bit later." are deadpan. The sprinter fact is clear and impressed.
- Theo's ideas: "They're all bad." is deadpan. "Zero with a zero on the end is still zero." is patient and dry, like explaining something obvious.'''),
2: ('Part 2 of 3: school, lunch and PE', '''- The maths test: conspiratorial and fun. "It's a mystery." is a deadpan punchline. "Six out of ten has never looked so good." is relieved.
- "Four hundred days to go." lands flat and horrified, then a beat. "A zero doesn't make things better. It just makes them bigger." is the big idea of the story: clear, a little slower, with a knowing smile.
- Lunch: the chips build up and tumble, a little faster, then "She's seen worse." and "You feel sick all afternoon." are deadpan.
- PE: "Fifteen metres." is a big moment of wonder. The view from up high is dreamy and funny. "It doesn't look impressed." is deadpan.
- "Then your knees start to shake." turns a little worried.
- Galileo's idea is clear and impressed; slow down slightly on "a hundred times stronger" and "a thousand times heavier" so the numbers land.
- "Fast." is quick and urgent. "Theo says it's the best PE lesson ever." is a warm smile.'''),
3: ('Part 3 of 3: the money, the evening, Nana and the ending', '''- The money: greedy excitement building on each number ("Five hundred. Five thousand. Fifty thousand."), then a sly "Why stop at you?"
- The corner shop: busy and funny. "Now it costs ten." is a deflated punchline.
- Inflation: clear and friendly, like explaining something to a friend. The Germany and Zimbabwe facts are slightly amazed, clear on every number. "That's a one with fourteen zeros." is impressed.
- "He is not happy about it." is deadpan. "It feels like a lot more." is warm.
- The evening: softer. "She sits down and closes her eyes for a second." is quiet and tender. "No zeros needed." is a small proud smile.
- Nana's minutes: warm and slow. The stories about snow, Grandad and the dance are full of affection. "Of all the zeros you added today, it's the only one you'd keep." is sincere.
- Midnight: slow and quiet. The list of zeros vanishing is gentle and a little funny. "Nobody can take those back." is soft, with real feeling.
- The ending is reflective, with a little smile on each "bigger" line. "They just need someone to notice." and the line about time with someone you love are sincere and simple, never syrupy.
- The last two sentences lift back up, warm and friendly, asking the viewer directly.'''),
}

ALL_NOTE = 'Length: this is the whole episode, about eight and a half minutes. Read every word to the very last sentence, with the same voice and the same pace at the end as at the start. Don\'t speed up as it goes on.\n'
TITLES = {1: 'Beginning (the power arrives)', 2: 'Middle (school, lunch and PE)', 3: 'End (the money, Nana and the ending)'}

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
