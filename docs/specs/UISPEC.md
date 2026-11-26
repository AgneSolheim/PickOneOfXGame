# Pick 1 of X (Set 5) — UI Specification (UISPEC)

**Version:** 2.7 (MVP)
**Status:** Draft for review
**Related:** [PRD.md](./PRD.md) (what the game is), [DEVSPEC.md](./DEVSPEC.md) (how it behaves), [TESTSPEC.md](./TESTSPEC.md) (how it is verified)

This document defines what the learner sees, hears, and does. The learner is young and may not read the instructions, so every question is guided by audio and every action uses a large target and a clear visual cue.

---

## 1. Screen layout (portrait and landscape)

```
┌──────────────────────────────────────────┐
│  ◉ ○    ● ○ ○ ○ ○                ★ 1   │  ← header (progress, no text)
├──────────────────────────────────────────┤
│                                          │
│              [ (duckling) ]              │  ← guidance area (replay)
│                                          │
├──────────────────────────────────────────┤
│   ┌────────┐   ┌────────┐   ┌────────┐   │
│   │  cat   │   │  bat   │   │  dog   │   │  ← choice area
│   └────────┘   └────────┘   └────────┘   │
└──────────────────────────────────────────┘
```

| Region | Content |
|---|---|
| Header | Non-verbal progress (§1.1). No written words. The only numerals are the round numbers 1 and 2 inside the round stars. |
| Guidance area | One large duckling button. It is the only way to replay the word. |
| Choice area | 2–6 written word cards. Cards are equal in size and sit in one grid. |
| Feedback layer | Shown over the choice area after a tap (§5). |

Geometry is in reference units (§9). Landscape places the duckling button on the left and the grid on the right:

```
┌───────────────────────────────────────────────────────┐
│  ◉ ○    ● ○ ○ ○ ○                              ★ 1    │  ← header
├──────────────┬────────────────────────────────────────┤
│              │  ┌────────┐  ┌────────┐  ┌────────┐    │
│  [duckling]  │  │  cat   │  │  bat   │  │  pan   │    │  ← choice area
│              │  └────────┘  └────────┘  └────────┘    │
└──────────────┴────────────────────────────────────────┘
```

### 1.1 Non-verbal progress

Learners may not read, so progress is shown with shapes and position first. Numerals are a secondary hint for children who know them.

| Element | Meaning |
|---|---|
| Round stars (left) | One star per round (2 total), each with its numeral inside. Yellow star = finished round. Grey star with a ring around it = the round being played (or about to start). Plain grey star = a later round. |
| Question row (right) | Five circles, one per trial in the round. Filled green = answered correctly. Filled amber = answered wrongly. Outlined = current trial. Grey = not yet played. |

- Shape and fill carry the meaning. Colour is never the only signal (§7).
- The rows update when a trial starts and when it ends.
- Round changes and round results use the same round stars and the duckling/star icons. They never use written words.

## 2. Learner actions

| Action | Result |
|---|---|
| Trial starts | The word is spoken automatically after a short pause (about 0.5 s). |
| Tap the duckling | The word is spoken again. This does not change the score. |
| Tap a card (correct) | Positive feedback (§5.1). The next trial starts after about 1.5 s. |
| Tap a card (wrong) | Wrong feedback (§5.2). The trial ends. The next trial starts after about 1.5 s. |
| Tap a card after the trial is answered | Nothing happens. |

## 3. Audio

- Auto-play the word once when each trial starts. Do not auto-repeat.
- The duckling button is the only audio control. It is 162 reference units square (§9), which is at least 96 device px on the smallest supported phone.
- The duckling is a happy yellow duckling shouting, with its beak wide open. While the word plays it bobs and sound-wave arcs pulse beside its beak. Both stop when playback ends. This replaces the earlier pulsing ring.
- Playback is not interrupted by a tap on a card. A card tap during playback is still scored.
- Feedback is never spoken. Only short sound effects play (bundled WAV files): a happy chime for a correct answer, a sad sound for a wrong answer or a failed round, and a fanfare with firework sparkles for a passed round.
- If the audio file is missing (DEVSPEC §7), the duckling button is greyed out with a crossed-out icon. The trial still runs.

## 4. Choice cards

Grid rules depend on the orientation (§9).

| Choices | Portrait (2 columns) | Landscape (3 columns for 3+) |
|---|---|---|
| 2 | 2 columns, 1 row | 2 columns, 1 row |
| 3 | 2 columns, 2 rows (last card centred) | 3 columns, 1 row |
| 4 | 2 columns, 2 rows | 3 columns, 2 rows (last card centred) |
| 5 | 2 columns, 3 rows (last card centred) | 3 columns, 2 rows (last card centred) |
| 6 | 2 columns, 3 rows | 3 columns, 2 rows |

- Each card shows only the written word, in a lowercase sans-serif font. Word text is 56 reference units (at least 32 device px on the smallest supported phone).
- Card size: 208 × 168 (portrait) or 170 × 168 (landscape). Cards are separated by 16 reference units.
- Card order is random on each trial (DEVSPEC §4.2). The layout does not reveal the target position.
- Cards have a visible border and a light fill. The default colour contrast is at least 4.5:1 against the background.
- Tap targets are the whole card.

## 5. Feedback

### 5.1 Correct

- The tapped card turns green and shows a large check mark. A large star appears.
- The happy sound plays, if available. No speech and no written text.
- All cards disable.

### 5.2 Wrong

- The tapped card turns amber with a cross icon and shakes once (about 300 ms). Other cards dim and disable.
- The sad sound plays, if available. No speech.
- The trial ends and is recorded as incorrect. The next trial starts after about 1.5 s. There is no second try.

### 5.3 Round result screen

Shown after trial 5 of each round.

| Result | Screen |
|---|---|
| Round passed (4 or 5 correct) | Stars (one per correct answer) and the fanfare. After Round 1 the button is the next round's star: the yellow star "1" beside the grey star "2" with a ring around it. Tapping it starts Round 2. After Round 2 the set is complete (§6). |
| Round failed (0–3 correct) | Stars for the correct answers and the sad sound. Underneath the stars a wet, sad duckling is shown (drooping, with a tear and rain drops) for 5 s and cannot be tapped. Then the stars disappear and the happy duckling appears alone, as on the start screen, and is the button. Tapping it starts the same round with the same words in a new order. |

Round results show the count as stars (score ×1 star, max 5), not as a percentage, to suit young learners.

## 6. Start and end

- **Start:** the happy duckling alone, large and centred, is the button. There is no play icon and no text. Tapping it starts Round 1 (or resumes, DEVSPEC §6).
- **Round change:** a full-screen transition screen for about 1 second. It shows the round stars (§1.1) large, with the round about to start ringed, and no words.
- **End (Set 5 complete):** the stars and the fanfare. The happy duckling is shown with fireworks behind it for 5 s and cannot be tapped. Then the stars disappear and the plain happy duckling appears alone, as on the start screen, and is the button. Tapping it restarts Round 1.

## 7. Accessibility and visual rules

- Minimum tap target: 162 reference units on any side (cards and duckling button), which is at least 96 device px on the smallest supported phone. Tap targets have at least 16 reference units between them.
- Text is at least 56 reference units (at least 32 device px), and all text has at least 4.5:1 contrast.
- Colour is never the only signal. Correct, wrong, and disabled states also use icons or shape.
- Animations are short (under 400 ms) and can be reduced if the device requests reduced motion. Only `transform` and `opacity` are animated, to keep older devices smooth.
- No timers that force a learner to answer. The trial waits for the learner.
- Icons are bundled vector files (SVG or PNG), not emoji. Emoji render differently or not at all on older Android and iOS versions.
- The duckling's eyes and open beak must stay readable when the icon is shown at about 100 reference units.

## 8. Error and loading states

| State | What the learner sees |
|---|---|
| Loading | Duckling logo plus a spinner. Clears within 10 s even offline. If the content is still loading after 10 s, show the error state. |
| Content error (DEVSPEC §3.3) | The error screen (§8.1). No choices are shown. |
| Audio error | Greyed-out duckling button, crossed-out icon. The round continues. |
| Storage error | No visible message. Gameplay continues without saving progress. |

### 8.1 Error screen

The learner may not be able to read, so the error screen is carried by one picture:

- **Picture:** a broken toy: a teddy bear with X eyes that has lost an arm, with stuffing showing and the arm lying beside it. It shows that something is broken, without words. It is a bundled vector icon, not an emoji (§7), about 220 reference units square.
- **Text:** the short message "Something went wrong." (English), centred below the picture, at the text size in §7. It is a label for anyone who can read. The screen gives no instructions, because only a reader could follow them.

No choices, buttons, or timers are shown. The screen is laid out inside the safe area in both orientations (§9).

## 9. Reference canvas and responsive layout

Each orientation is laid out once in a fixed reference canvas and cover-scaled to the device, so every phone shows the same composition. Taps are DOM hit tests on the scaled elements, so no pointer conversion is needed.

- **Reference canvases:** portrait **540 × 1200**; landscape **1200 × 540**. The orientation follows the device (portrait when height > width).
- **Scale:** `--ws-scale = max(vw / refW, vh / refH)`, applied to the stage with a CSS transform. Every size and position in §1, §4, and this section is in reference units.
- **Safe area:** portrait **480 × 810** centred (30 units left and right, 195 top and bottom). Landscape **810 × 480** centred (195 units left and right, 30 top and bottom). All interactive elements sit inside it. Background art may bleed to the device edges.
- **Why these margins:** cover-scaling crops the canvas along one axis. For device aspect ratios from 1.5 (3:2, for example 480 × 800 or 320 × 480) to 2.5, the crop stays within the margins above, so no control is cut off.
- **Portrait layout (safe-area coordinates):** header y 0–56; duckling button 162 × 162 at y 72–234, centred; choice grid y 250–786 (up to 3 rows), centred.
- **Landscape layout (safe-area coordinates):** header x 0–810, y 0–48; duckling button in the left column (x 0–240), centred vertically; choice grid x 264–810, y 56–480 (up to 2 rows).
- **Constants** (proposed `src/game/design.ts`): `REF_PORTRAIT`, `REF_LANDSCAPE`, `SAFE_PORTRAIT`, `SAFE_LANDSCAPE`, `TARGET_MIN = 162`, `MOUTH_SIZE = 162`, `CARD_H = 168`, `CARD_W_PORTRAIT = 208`, `CARD_W_LANDSCAPE = 170`, `CARD_GAP = 16`, `WORD_SIZE = 56`.
- **Smallest supported phone:** 320 px wide (portrait) or 320 px tall (landscape). The scale is then 0.593, so 162 units is about 96 device px and 56 units is about 33 device px.
- **Known limit:** devices narrower than 1.5 (for example 4:3, aspect 1.33) crop about 240 units per side, which cuts into the safe area. They are not supported without a separate layout. This needs a decision before release.
- **Rotation:** rotating the device swaps the layout. The round state is kept, and a rotation mid-trial does not change the score.
- **Viewport:** set the viewport meta to `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no`. Disable double-tap zoom with `touch-action: manipulation`. No hover-only interactions. No scrolling; no content under the status bar, navigation bar, or notch.
- **Touch:** respond on `pointerdown` (or `touchstart`) so taps feel immediate on older WebViews. Ignore taps once a trial is answered (§2).
- **Performance:** no more than 2 SFX and 1 word clip decoded at a time. Images are at most 2× the displayed size. No full-screen blur, large shadows, or video.
- **Data use:** all assets ship in the ZIP (DEVSPEC §8). The game makes no network calls (DS-14).

## 10. Visual style

- Bright, calm palette. Background is light (#FFF9EF). Choice cards are white with a 3 px #2B6CB0 border.
- Correct: green (#2F855A) with a white check. Wrong: amber (#B7791F) with an icon. The colour never replaces the icon.
- Font: a rounded sans-serif bundled in the ZIP and loaded with `FontFace` (DEVSPEC §7).

## Change log

| Version | Date | Change |
|---|---|---|
| 2.7 | 2026-11-25 | §5.3, §6: after the 5 s hold, the stars disappear and the duckling button appears alone, so the screen looks like the start screen. |
| 2.6 | 2026-11-25 | §5.3, §6: the play, replay and play-again icons are removed. The start button is the happy duckling alone. A failed round shows a wet, sad duckling for 5 s, then the happy duckling as the button. A completed set shows the happy duckling with fireworks for 5 s, then the plain duckling as the button. The Round 1 pass screen is unchanged. |
| 2.5 | 2026-11-25 | §1, §1.1, §2, §3, §6, §7, §8, §9: the lips "mouth" icon is replaced by a happy shouting duckling (guidance button, start and loading screens). While the word plays the duckling bobs and sound-wave arcs pulse, replacing the pulsing ring. |
| 2.4 | 2026-11-25 | §2, §5.2: the first tap ends the trial; no "try again" step. §3, §5: spoken feedback removed; happy, sad, and fanfare sound effects only. §1.1, §5.3, §6: round circles and the "next" arrow replaced by round stars (yellow = finished, ringed grey = current/next) with numerals 1 and 2. |
| 2.3 | 2026-11-25 | §8.1: the sad-face icon is removed. The error screen is the broken-toy icon (enlarged to about 220 units) and the text "Something went wrong." |
| 2.2 | 2026-11-25 | §8.1: the broken-gear icon is replaced by a broken toy (a teddy bear that lost an arm). The message is shortened to "Something went wrong." because "Please ask a grown-up for help" could only be read by a grown-up. |
| 2.1 | 2026-11-25 | §8: the content error state now shows a sad-face icon and a broken-gear icon above the message (new §8.1), so a learner who cannot read can see that something is wrong. |
| 2.0 | n/a | MVP baseline. |
