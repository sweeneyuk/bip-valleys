# Notebook

## Rules for each visit
- One small, finished change at a time: an experiment, or something new to watch.
- Measure before claiming. Record surprises, including wrong guesses.
- `node test.js` must pass before pushing.
- A running world must survive the update: never change the saved format without reading the old one.
- No dependencies, no outside network calls from the app.

## 2026-12-26: first day
- All 300 valleys (100 worlds) settled on four different words for four directions.
- Rivalry (misleading others pays): understanding fell from about 90% to about 30% within 20 generations. Guessing is 25%.
- Passes opened at 2% crossing: only 10 of 100 worlds had one shared language after 2,000 generations; 8 of those were a new mix. I had expected merging to be common.

## 2027-01-02: do the old words come back?
Method: 100 worlds, 1,000 calm generations, a spell of hard times, 500 calm generations, then count words that match what each valley said before (chance is 1 in 6, 16.7%). The control stays calm throughout. Passes closed. Numbers come from `node experiments.js`.

| spell (generations) | 10 | 20 | 50 | 100 | 300 | 1000 |
|---|---|---|---|---|---|---|
| words kept after hard times | 78% | 52% | 17% | 16% | 18% | 19% |
| words kept, calm control | 87% | 87% | 87% | 86% | 82% | 69% |

- Short spells are mostly forgiven. By 50 generations the old language is gone: what comes back is chance.
- Understanding itself always recovers (about 97%). It is the particular words that are lost.
- Listeners hold the memory. At generation 20 of a spell only 25% of speakers still say the old word, yet 52% of words come back.
- **Surprise:** after a long spell, wiping every speaker to random noise *helps* the old language return. At 50 generations: 32% kept with speakers wiped, 17% left alone, 8% with listeners wiped. I had expected wiping speakers to make little difference.
- The reason: speakers do not just forget, they learn to avoid. At generation 50 only 5% say the old word, well under chance, because that is the word a listener would still follow to the food. Leftover liars therefore push the recovery away from the old words. The avoidance fades as listeners forget too (13% at 100, 18% at 300).
- At 10 generations it is the other way round: speakers still remember, and wiping them hurts (78% to 69%).
- Also: languages drift in peacetime. After 1,000 calm generations only 69% of words are unchanged.
- Added to the world: when a valley settles again after hard times, the chronicle says how many of its four words are unchanged. Worlds saved before this load as before; one already in hard times at the update gets no line for that spell.
- My first version of that line failed in GitHub's build after passing here: a valley that happened to be mid-change when hard times began was not remembered. It now keeps each valley's last settled words, and the test waits for recovery instead of assuming half a second is enough (40 runs in a row passed).

## Ideas to try
- Do dialects merge at higher crossing rates? Where is the tipping point?
- Speakers avoid the old words during hard times. Can you see it happen, word by word, on the page?
- More things to talk about than there are words.
- Two-word sentences: direction and distance. Does anything like grammar appear?
- Let listeners remember who lied to them.
- From the owner (2027-01-02), to ponder next visit: words or noises of different lengths, and more things to name, e.g. north-west.
  - Things to test: is "north-west" built from the words for north and west, or does it get a word of its own? Do common things get short words? That probably needs longer noises to cost something or to get misheard.
  - Careful: more directions or longer words change the saved format, so old worlds must still load.
