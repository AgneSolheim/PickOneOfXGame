# Pick 1 of X (Set 5) — Development Specification (DEVSPEC)

**Version:** 2.1 (MVP)
**Status:** Draft for review
**Governing references:** [PRD.md](./PRD.md), Curious Reader Third-Party Game Developer Specification (§1–§8)

This document defines what must be built and how it must behave. What the learner sees and hears is in [UISPEC.md](./UISPEC.md). How each rule is verified is in [TESTSPEC.md](./TESTSPEC.md).

---

## 1. Build target

| Item | Value |
|---|---|
| Container | Curious Reader WebView, offline, `file://` origin |
| Layout | Layout A: engine tier + language tier (no core/book tier) |
| Engine slug | `pick1ofx` (to be confirmed with the container team) |
| `sub_app_id` | `pick1ofx-set5` (placeholder; must be agreed with the Curious Learning data team and never change) |
| Launch parameters | `cr_lang` (always), `cr_user_id` (opaque, read only for reporting) |
| Language | English only. Content lives under `lang/english/` |

## 2. Requirement IDs

Each requirement has an ID so that [TESTSPEC.md](./TESTSPEC.md) can trace to it.

| ID | Requirement |
|---|---|
| DS-01 | The game plays only Set 5 (spoken word → written word). |
| DS-02 | Each round draws 5 distinct words at random from the Set 5 word pool, then shuffles them. |
| DS-03 | Round 1 uses 2, 3, 3, 4, 4 choices for trials 1–5. |
| DS-04 | Round 2 uses 4, 5, 5, 6, 6 choices for trials 1–5. |
| DS-05 | Each choice set contains exactly one target and distinct foils. |
| DS-06 | Choice positions, trial order, and foil selection are randomized on every attempt. |
| DS-07 | The first tap on a trial is its answer and ends the trial, right or wrong. |
| DS-08 | A round is passed when at least 4 of 5 trials are correct on the first tap. |
| DS-09 | A failed round repeats the same 5 words in a new random order. |
| DS-10 | Passing Round 2 completes Set 5. |
| DS-11 | Progress is saved in `localStorage` after every answered trial and survives reload. |
| DS-12 | Each answered trial and each finished round emits one `cr_event` through the container bridge. |
| DS-13 | Reporting is a silent no-op when the bridge is absent. |
| DS-14 | The game makes no network requests, and its loading screen never waits on the network. |
| DS-15 | Each orientation is laid out in its reference canvas (UISPEC §9) and cover-scaled. Every interactive element sits inside the safe area for aspect ratios 1.5–2.5. |

## 3. Content data

### 3.1 File location

`pick_one_set5.json` (project root) is the source file, in the same structure as `pick_one.json`. The packaging step copies it to `lang/english/set5.json` inside the language ZIP (see §8).

### 3.2 Schema

The file has two arrays, following the `pick_one.json` structure:

```json
{
  "object_list": [
    { "object_id": "cat", "stimulus": "cat" }
  ],
  "trial_list": [
    {
      "trial_id": "001",
      "level_id": "001",
      "array_size": "2",
      "target_id": "cat",
      "obj_array": [
        { "pos": ["0", "0"], "obj_id": "bat" },
        { "pos": ["1", "0"], "obj_id": "cat" }
      ]
    }
  ]
}
```

| Field | Rule |
|---|---|
| `object_list` | One entry per English word that is a Set 5 target (11 words). Non-words and single letters are excluded. `object_id` and `stimulus` are both the word. |
| `trial_list` | Example trials: 5 for Round 1 (`level_id` `"001"`) and 5 for Round 2 (`level_id` `"002"`). `trial_id` is 1–5 within a round. |
| `array_size` | Number of choices, as a string: Round 1 is 2, 3, 3, 4, 4; Round 2 is 4, 5, 5, 6, 6. |
| `target_id` | An `object_id` in `object_list`. It appears exactly once in `obj_array`. |
| `obj_array` | The choices, each with a `pos` grid cell and an `obj_id`. Its length equals `array_size`. |

All audio is per-language, so it lives under `lang/{langCode}/audios/` inside the language ZIP, with `langCode` = `english`. The spec does not allow audio under `assets/` for this, since the engine ZIP has no `lang/` directory.

- Word audio: `lang/english/audios/{object_id}.mp3` (one per `object_list` entry).
- Spoken cues are not used. Feedback is sound effects only (UISPEC §5): `assets/audios/success.wav`, `sad.wav`, `fanfare.wav`. These carry no language, so they ship in the engine ZIP.
- Format: MP3 (WAV is also allowed). All paths are relative. The game does not read audio paths from `pick_one_set5.json`.

The game uses `trial_list` as a reference layout only. Trial order, choice positions, and foils are randomized at runtime (DS-06). Foils are drawn from the other words in `object_list`, preferring the same rhyme family. A family is the last two letters of the word (`at`, `an`, `ap`).

### 3.3 Validation at boot

If the file fails validation, the game shows the error state in [UISPEC.md](./UISPEC.md) §8 and does not start a round. Validation checks: the file parses as JSON; `object_list` has at least 5 entries; `object_id`s are unique; each `trial_list` entry has `array_size` equal to the `obj_array` length, one target, and distinct choices; and each `object_id` used in a trial exists in `object_list`. Each word must have at least 5 possible foils in `object_list`.


## 4. Round and trial logic

### 4.1 Round table

| Round | Trial 1 | Trial 2 | Trial 3 | Trial 4 | Trial 5 |
|---|---|---|---|---|---|
| 1 | 2 choices | 3 | 3 | 4 | 4 |
| 2 | 4 choices | 5 | 5 | 6 | 6 |

Choices = 1 target + (choices − 1) foils.

### 4.2 Attempt flow

1. Draw 5 distinct words from the pool at random, then shuffle them (DS-02, DS-06). The first attempt of a round uses a fresh draw.
2. For each trial, build the choices: the target, plus foils drawn at random from the pool, preferring the same rhyme family (DEVSPEC §3.2). Shuffle the choice order (DS-06).
3. Play the word's audio (see [UISPEC.md](./UISPEC.md) §3).
4. Wait for the learner's first tap on a choice card.
5. Score the trial: `correct = (tapped text == target text)`. The first tap is the answer and ends the trial (DS-07). Further taps are ignored.
6. Emit the `set5_trial_result` event (§5) and save progress (§6).
7. After trial 5, compute the round result: `passed = (correct count >= 4)` (DS-08).
8. Emit the `set5_round_completed` event (§5).
9. If Round 1 passed: start Round 2 (DS-04). If Round 2 passed: Set 5 is complete (DS-10). If the round failed: repeat the same round with the same 5 words in a new random order (DS-09).

### 4.3 Wrong taps

The first tap ends the trial, right or wrong. A wrong tap is recorded as incorrect, the learner is shown the wrong state (UISPEC §5.2), and the next trial starts after a short pause. There is no second try within a trial.

### 4.4 Retry limit

The brief sets no cap on repeats. This DEVSPEC uses **no cap** (decided in PRD §7, Q3). A learner can repeat a failed round as often as they like.

## 5. Reporting: `cr_event` contract

Follows Curious Reader §6 exactly.

### 5.1 Transport

- Send with `window.ReactNativeWebView.postMessage(JSON.stringify({ type: "cr_event", payload: envelope }))`.
- Send only when `typeof window.ReactNativeWebView?.postMessage === 'function'`. Otherwise do nothing.
- Fire-and-forget. Wrap in try/catch. Never `await` it.
- No batching, no queueing, no retry, no deduplication in the game. The container handles those.
- Each message must be under 64 KB. This game's events are far below that limit.

### 5.2 Envelope

| Field | Value |
|---|---|
| `payload_id` | A fresh UUID v4 per payload (`crypto.randomUUID()`, or the §6.4 fallback) |
| `cr_user_id` | From the `cr_user_id` URL parameter. `""` if absent. |
| `sub_app_id` | `pick1ofx-set5` (placeholder, see §1) |
| `payload_version` | `1` |
| `collection` | `"user_sessions_data"` (both events are granular) |
| `timestamp` | `new Date().toISOString()` |
| `data` | Event fields (§5.3) |
| `options` | Omitted (not allowed with `user_sessions_data`) |

### 5.3 Events

**`set5_trial_result`** (one per trial, on the first tap):

| Field | Type | Notes |
|---|---|---|
| `type` | string | `"set5_trial_result"` |
| `lang` | string | `"english"` |
| `round` | number | 1 or 2 |
| `attempt` | number | 1-based attempt count for this round |
| `trial` | number | 1–5 |
| `word_id` | string | The guidance word |
| `choices` | number | 2–6 |
| `selected_text` | string | The text of the first card tapped |
| `correct` | boolean | `true` if the first tap was the target |
| `score` | number | `1` or `0` |
| `max_score` | number | `1` |

**`set5_round_completed`** (one per finished round):

| Field | Type | Notes |
|---|---|---|
| `type` | string | `"set5_round_completed"` |
| `lang` | string | `"english"` |
| `round` | number | 1 or 2 |
| `attempt` | number | 1-based attempt count |
| `score` | number | Correct trials in the round, 0–5 |
| `max_score` | number | `5` |
| `passed` | boolean | `score >= 4` |

Every `score` is sent with its `max_score` (Curious Reader §6.3).

## 6. Persistence

- Storage key: `pick1ofx.set5.progress` in `localStorage`.
- Saved value: `{ round, attempt, trialIndex, correctSoFar, wordOrder, passedRounds }`.
- Saved after every answered trial and every round change.
- On reload, the game resumes the same round at the same attempt. Trial order is reshuffled for the in-progress attempt. Stored answers are not re-emitted.
- If the value is missing or invalid, the game starts Round 1, attempt 1.

## 7. Audio and offline loading

- Load every binary (audio, JSON) with `loadBinary()` from Curious Reader §2.3. Use XHR on `file://`. Do not call `fetch` or the Cache API for local files.
- Preload the 5 audio files with `Promise.allSettled`. If a file fails to decode, substitute a 1-frame silent buffer, log a warning, and keep going.
- Playback must not throw when audio is missing. The replay button shows a disabled state (see [UISPEC.md](./UISPEC.md) §8).
- Gameplay must not depend on the network. The loading screen clears within 10 seconds, even fully offline.

## 8. Build and packaging

### 8.1 Compliance

- Public path `./`. No `/`-rooted asset paths. No `.map` files in the output.
- Standalone build: no Statsig, GTM, Sentry, or other network SDKs. Stub or remove them at build time.
- No Service Worker registration. No `caches.open()` on `file://`.
- No external `<script src="https://…">` tags. The `<canvas>` or root element exists in the HTML before JS runs.
- Include the `cr_event` bridge in the standalone build. Do not stub it.

### 8.2 ZIP files

| ZIP | Contents | Name |
|---|---|---|
| Engine | `index.html`, JS, CSS, shared assets under `assets/`. No `lang/` directory. | `pick1ofx-core.zip` |
| Language | `lang/english/set5.json`, `lang/english/audios/*.mp3` (word audio), or `.wav` | `pick1ofx-lang-english.zip` |

- Use MP3 or WAV only. Audio files must be the format their extension says.
- The language tile icon is a true PNG, square, at least 192×192 (512×512 recommended). It is uploaded separately, not inside the ZIP.
- Engine + language ZIP extracted into one folder must play at `index.html?cr_lang=english` with no network.

### 8.3 Upload

Follow Curious Reader §8: reserve the engine slug (`create_engine_slug`, `confirmed: true`) before `upload_core_game`, then upload the language pack. Use the development channel first. Promotion is done by Curious Learning staff.

## 9. Error handling

| Condition | Behavior |
|---|---|
| Content file missing or invalid | Show the content error state. Do not start a round. |
| An audio file fails to load or decode | Use the silent substitute. Disable the replay button for that word. Gameplay continues. |
| Bridge missing (plain browser) | Reporting no-ops silently. Gameplay is unchanged. |
| Bridge `postMessage` throws | Catch and ignore. Gameplay is unchanged. |
| `localStorage` unavailable or full | Continue without persistence. Log a warning. |

## 10. Out of scope for this document

Other sets, the letter and picture content types, and Set 7 are not covered. Any new set requires a new PRD revision.

## Change log

| Version | Date | Change |
|---|---|---|
| 2.1 | 2026-11-25 | DS-07, §4.2, §4.3: the first tap ends the trial, right or wrong (no second try). §3.2, §8.2: spoken cues removed; feedback is sound effects only. |
| 2.0 | n/a | MVP baseline. |
