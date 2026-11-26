# Pick 1 of X (Set 5) — Product Requirements (PRD)

**Version:** 2.0 (MVP)
**Status:** Draft for review

---

## 1. What the game is

**Pick 1 of X** is a short receptive-reading game for the Curious Reader container. The learner hears a word spoken aloud and chooses the matching written word from a set of written choices.

This MVP builds **Set 5 only**: *word pronunciation (audio) → written word*.

Example: the learner hears "cat" and chooses **cat** from **cat, bat, rat, dog**.

## 2. Who it is for

- **Primary learner:** an early reader (about age 4–8) who recognizes spoken words and is learning to read them.
- **Users of the container:** children in offline and low-connectivity settings, often without a teacher or parent reading instructions aloud.
- **Product owners and content teams:** need a game that is simple to verify and to add content to.

## 3. Why it exists

- It tests whether a child can connect a spoken word with its spelling, which is a core step in learning to read.
- It gives Curious Reader a measurable, offline reading activity that reports results through the container's data bridge.
- It is a small, testable first slice of the wider "Pick 1 of X" interaction paradigm. Other sets (letters, pictures, phrases) are later work.

## 4. MVP scope

| In scope (MVP) | Out of scope (MVP) |
|---|---|
| Set 5: spoken word → written word | Sets 1–4 and 6 (letter sounds, letter names, capital/lowercase, pictures) |
| Two rounds: 2→4 choices, then 4→6 choices | Set 7 (spoken phrase → picture) |
| 5 spoken words per round, from a bundled JSON file | Alphabet expansion beyond the first word set |
| English only | Other languages (the `cr_lang` value is passed through, but only English content ships) |
| Mastery gate of 80% per round | Adaptive difficulty or learner-chosen levels |
| Result reporting through `cr_event` | Accounts, teacher dashboards, or any network sync |
| Unlimited retries of a failed round (no cap) | Star or points rewards (MVP+) |
| | Leaderboards or social features |

## 5. Product goals and success criteria

1. **Learner can complete the game.** A learner can start, finish both rounds, and see a clear end state without help from an adult.
2. **Learner understands each question.** Every question is guided by audio, so a learner who cannot yet read the instructions can still play.
3. **Mastery is measured fairly.** A round is passed when the learner gets at least 4 of 5 trials right on the first tap (80%).
4. **Results are recorded.** Each trial and each round result is reported once through the container's data bridge.
5. **Works offline.** The game plays fully on a device with no network, from `file://`.

## 6. Constraints and assumptions

- **Runtime:** the Curious Reader WebView, loaded from `file://`, with no network access during gameplay.
- **Language:** English only in the MVP. All spoken words and written choices are English.
- **Content:** Set 5 uses the 11 English words in `pick_one.json` (the 14 listed, minus the 3 non-words `nat`, `pam`, `bam`). Words are grouped into rhyme families for foils: -at (cat, bat, mat, pat), -an (man, pan, can, ban), -ap (cap, map, nap). Each round draws 5 of the 11 words.
- **Assumption:** the learner has access to audio. A learner who cannot hear the word cannot take the test, so the game must not rely on text-only prompts.

## 7. Decisions and open questions

| # | Question | Decision | Owner |
|---|---|---|---|
| Q1 | Confirm the 11-word pool and the rhyme-family foil groups. Non-words are excluded. | **Confirmed.** | Content team |
| Q2 | Agreed `sub_app_id` for reporting. | **Deferred.** Keep the placeholder `pick1ofx-set5` for this MVP demo. Replace it before a real release. | Curious Learning data team |
| Q3 | Maximum repeats for a failed round. | **No cap.** A learner can repeat a failed round as often as they like. | Product |
| Q4 | Whether the MVP+ rewards (stars or points) are needed. | **Not in this MVP.** No rewards system. The round-result stars in UISPEC §5 are feedback only, not points. | Product |
