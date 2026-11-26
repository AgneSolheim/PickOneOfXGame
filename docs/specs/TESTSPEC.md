# Pick 1 of X (Set 5) — Test Specification (TESTSPEC)

**Version:** 2.7 (MVP)
**Status:** Draft for review
**Related:** [PRD.md](./PRD.md), [DEVSPEC.md](./DEVSPEC.md), [UISPEC.md](./UISPEC.md)

This document defines how the behaviour (DEVSPEC) and the UI (UISPEC) are verified. Each test case traces to a requirement ID.

---

## 1. Test levels

| Level | What it covers | Tooling |
|---|---|---|
| Unit | Round table, choice builder, scoring, mastery rule, content validation, envelope builder | Jest (or the project's runner) |
| Integration | Game flow across trials and rounds, persistence, bridge calls | Jest + jsdom, a mock `ReactNativeWebView` |
| UI / E2E | Screens, taps, feedback, audio states | Browser automation, desktop and device viewports |
| Offline / compliance | `file://` load, zero network, ZIP integrity | Chrome DevTools (Offline), Android WebView on airplane mode |

## 2. Traceability

| Requirement | Test cases |
|---|---|
| DS-01 Set 5 only | TC-01 |
| DS-02 5 words per round | TC-02, TC-03 |
| DS-03 Round 1 choice counts | TC-04 |
| DS-04 Round 2 choice counts | TC-05 |
| DS-05 One target, distinct foils | TC-06 |
| DS-06 Randomization | TC-07, TC-08 |
| DS-07 First tap scored | TC-09, TC-10 |
| DS-08 Pass at 4 of 5 | TC-11, TC-12 |
| DS-09 Failed round repeats same words | TC-13 |
| DS-10 Round 2 pass completes Set 5 | TC-14 |
| DS-11 Persistence | TC-15, TC-16 |
| DS-12 `cr_event` per trial and round | TC-17, TC-18, TC-19 |
| DS-13 No-op outside the container | TC-20 |
| DS-14 No network | TC-21, TC-22 |
| DS-15 Reference canvas and safe area | TC-33, TC-39, TC-44 |
| UI-01 to UI-08 (UISPEC §2–§6) | TC-30 to TC-41 |
| UI-09 Error and loading states (UISPEC §8) | TC-42, TC-43 |

## 3. Behaviour tests (DEVSPEC)

### 3.1 Content

| ID | Case | Expected |
|---|---|---|
| TC-01 | Load the Set 5 file. Check there is no Set 1–4 or 6 content in the game. | Only Set 5 content is read. The game has no other set code paths. |
| TC-02 | Load a file with 4 words. | Validation fails. The error state is shown (UISPEC §8). No round starts. |
| TC-03 | Load a file with a duplicate `object_id`, a trial whose `array_size` differs from its `obj_array` length, or a trial with no target. | Validation fails. Error state. |

### 3.2 Trial construction

| ID | Case | Expected |
|---|---|---|
| TC-04 | Run Round 1 and record choice counts per trial. | 2, 3, 3, 4, 4. |
| TC-05 | Run Round 2 and record choice counts per trial. | 4, 5, 5, 6, 6. |
| TC-06 | Build 1,000 trials from random seeds. | Each has exactly one target, all choices are distinct, no foil equals the target, and no choice count is outside 2–6. |
| TC-07 | Run two attempts of the same round with different seeds. | The word order and the trial choices differ between the attempts. |
| TC-08 | Over many trials, count the target's position in the choice grid. | Every position is used. No position is fixed. |

### 3.3 Scoring and mastery

| ID | Case | Expected |
|---|---|---|
| TC-09 | Tap the wrong card. | The trial is recorded as incorrect (`score: 0`, `correct: false`) and ends. Further taps in the trial are ignored and not scored. |
| TC-10 | Tap the correct card first. | `score: 1`, `correct: true`. |
| TC-11 | Finish a round with 4 correct first taps. | `passed: true`. Score is 4 of 5. |
| TC-12 | Finish a round with 3 correct first taps. | `passed: false`. Score is 3 of 5. |
| TC-13 | Fail Round 1. | The same 5 words are used in the repeat attempt. The order differs. `attempt` is 2. |
| TC-14 | Pass Round 2. | The celebration end state is shown (stars and the play-again icon). No Round 3 starts. |

### 3.4 Persistence

| ID | Case | Expected |
|---|---|---|
| TC-15 | Answer 2 trials, then reload the page. | The game resumes in the same round and attempt. Trial order is reshuffled. The 2 answered trials are not re-emitted. |
| TC-16 | Clear `localStorage` and load. Or store invalid JSON in the key. | The game starts at Round 1, attempt 1. No exception is thrown. |

### 3.5 `cr_event` reporting

| ID | Case | Expected |
|---|---|---|
| TC-17 | Run one full trial with a mock bridge. | Exactly one `set5_trial_result` message. `type` is `cr_event`. `payload.collection` is `user_sessions_data`. `options` is absent. |
| TC-18 | Finish a round with the mock bridge. | Exactly one `set5_round_completed` message after the fifth trial. `max_score` is 5. |
| TC-19 | Check the envelope of every message. | `payload_id` is a UUID v4 and is different on every message. `payload_version` is 1. `timestamp` is ISO-8601 UTC. `sub_app_id` is `pick1ofx-set5`. `cr_user_id` matches the URL, or is `""`. Each message is under 64 KB. |
| TC-20 | Run with no `ReactNativeWebView`. Also run with a bridge whose `postMessage` throws. | No exception reaches gameplay. Gameplay continues. Plain-browser run posts nothing. |
| TC-21 | Post event messages with the network disabled. Check the event count. | Each event is posted once. No batching, queueing, or retry occurs in the game. |
| TC-22 | Run the full game with the network stubbed to fail every request. | No request is made by the game. Zero `NETGUARD_BLOCK` entries in the container log. |

## 4. UI tests (UISPEC)

| ID | Case | Expected |
|---|---|---|
| TC-30 | Start a trial. | The word plays once automatically after about 0.5 s. The duckling bobs and sound-wave arcs pulse while it plays, and stop when it ends. |
| TC-31 | Tap the duckling button during and after a trial. | The word plays again. The score is unchanged. |
| TC-32 | Check the header during each trial. | It shows the two round stars (yellow = finished round, grey with a ring = current round, plain grey = later round, each with its numeral) and five trial circles with the correct filled, outlined, and grey states. |
| TC-33 | Render 2–6 choices in portrait (540 × 1200 canvas) and landscape (1200 × 540 canvas) at 320 × 480, 360 × 640, and 480 × 800. | Grid matches UISPEC §4. Cards are equal size. Gaps are 16 reference units. Every card is inside the safe area. |
| TC-34 | Tap a wrong card. | The card turns amber with a cross and shakes once. Other cards disable. The sad sound plays (no speech). The next trial starts after about 1.5 s. |
| TC-35 | Tap any card after the trial has been answered. | No change. |
| TC-36 | Tap the correct card. | Green state with a check mark and a star. The happy sound plays (no speech). All cards disable. Next trial starts after about 1.5 s. |
| TC-37 | Finish a passed round. | Round result shows the star count and the fanfare plays. After Round 1, the button is the ringed grey star "2" beside the yellow star "1"; there is no arrow. After Round 2 the set is complete: stars and fanfare, then the happy duckling with fireworks behind it for 5 s (not tappable), then the stars disappear and the plain happy duckling is alone on screen as the button. Tapping it restarts Round 1. |
| TC-38 | Finish a failed round. | Stars and the sad sound. A wet, sad duckling is shown under the stars for 5 s (not tappable). Then the stars disappear and the happy duckling is alone on screen as the button. Tapping it restarts the same round. No replay arrow. |
| TC-39 | Check touch targets and text at the smallest supported size (320 × 480 portrait, 480 × 320 landscape). | Targets are at least 96 device px. Text is at least 32 device px. No scrolling. Content clears the status and navigation bars. |
| TC-40 | Check colour contrast of text and the choice card border. | At least 4.5:1 for text. The state is also shown by icon and shape. |
| TC-41 | Set the device to reduced motion. | Animations are removed or shortened. The game remains usable. |
| TC-42 | Remove one audio file. | The duckling button is greyed out with a crossed-out icon. The round continues. |
| TC-43 | Load the game with a missing or invalid content file. Also load it with `cr_lang` set to a language that has no content, and with the content request still pending after 10 s. | The error screen (UISPEC §8.1) is shown: a broken-toy icon (teddy bear with a missing arm) above the text "Something went wrong." in English, and no other icon. The icon is a vector image, not an emoji. No choices, buttons, or timers appear, and no text asks the learner to do anything. Everything is inside the safe area in portrait and landscape. |
| TC-44 | Load the layout at aspect ratios 1.5, 1.78, 2.22, and 2.5 in both orientations. | No interactive element is cut off. Everything sits inside the safe area (UISPEC §9). |

## 5. Offline and packaging tests

| ID | Case | Expected |
|---|---|---|
| TC-50 | Open `build/index.html?cr_lang=english` from `file://` with DevTools set to Offline. | The loading screen clears within 10 s. The game plays. Audio plays. |
| TC-51 | Check the network tab during a full game. | Zero external requests. |
| TC-52 | Reload mid-game in Offline mode. | Progress is restored (TC-15). |
| TC-53 | Run `grep -r "src=['\"]/" build/` and `grep -r "url(/" build/`. | No game-critical absolute local paths. |
| TC-54 | Search the build for `.map` files and `/`-rooted asset paths. | None present. |
| TC-55 | Search the standalone build for Statsig, GTM, Sentry, Workbox, or `serviceWorker.register`. | None present. |
| TC-56 | Check the engine ZIP. | `index.html` at the root. No `lang/` directory. |
| TC-57 | Check the language ZIP. | Contains only `lang/english/` (set5.json and audios). |
| TC-58 | Extract both ZIPs into one folder and open `index.html?cr_lang=english`. | The game plays fully offline. |
| TC-59 | Check that `lang/english/audios/{object_id}.mp3` (or `.wav`) exists for every `object_id` in `object_list`, and that `assets/audios/success.wav`, `sad.wav`, and `fanfare.wav` exist. | All 11 word files and all 3 sound effects exist. No missing files. No audio path is absolute. |
| TC-60 | Run `file *.png` on the icon. | Reports `PNG image data`. Square and at least 192×192. |
| TC-61 | Run a full game in the Android Curious Reader WebView with airplane mode on. | The game completes. Events are queued by the container and sync after reconnecting (checked with the Curious Learning team). |

## 6. Self-verification checklist

Complete all items before submitting the content for upload.

- [ ] TC-01 to TC-22 pass in the unit and integration runs
- [ ] TC-30 to TC-44 pass in the UI run on desktop at 320 × 480, 480 × 320, 360 × 640, 640 × 360, and 480 × 800, and on a real low-end Android phone
- [ ] TC-50 to TC-60 pass with the production build
- [ ] TC-61 passed on a real Android device (before the content is promoted)
- [ ] `sub_app_id` and engine slug confirmed with the Curious Learning team
- [ ] Word list and rhyme-family foil groups approved by the content team (PRD Q1)
- [ ] Retry policy confirmed (PRD Q3)

## Change log

| Version | Date | Change |
|---|---|---|
| 2.7 | 2026-11-25 | TC-37, TC-38: the stars disappear when the duckling button appears (UISPEC v2.7). |
| 2.6 | 2026-11-25 | TC-37, TC-38: sad-duckling and fireworks states with the 5 s wait; the duckling is the button, no icons (UISPEC v2.6). |
| 2.5 | 2026-11-25 | TC-30, TC-31, TC-42: "mouth button" becomes "duckling button"; TC-30 expects bobbing and sound-wave arcs instead of the pulsing ring (UISPEC v2.5). |
| 2.4 | 2026-11-25 | TC-09, TC-32, TC-34..TC-38, TC-59: first tap ends the trial, sound effects replace spoken cues, round stars with numerals replace the round circles and next arrow (UISPEC v2.4, DEVSPEC v2.1). |
| 2.3 | 2026-11-25 | TC-43: expects only the broken-toy icon above the text "Something went wrong." (sad face removed, UISPEC §8.1 v2.3). |
| 2.2 | 2026-11-25 | TC-43: expects the sad-face and broken-toy icons above the text "Something went wrong." (UISPEC §8.1 v2.2). |
| 2.1 | 2026-11-25 | TC-43: expects the error screen of UISPEC §8.1 (sad-face and broken-gear icons plus the message). It now also covers a `cr_lang` with no content and a content request that is still pending after 10 s. |
| 2.0 | n/a | MVP baseline. |
