# AGENTS.md — Pick 1 of X (Set 5)

AI onboarding for this repo. Read this file and [docs/specs/README.md](./docs/specs/README.md), then only the spec sections relevant to your request, before changing anything.

## What this is

Pick 1 of X, Set 5 only: a small, offline game for young early readers, built with React, TypeScript and Vite. The learner hears an English word and taps the matching written word from a set of choices. It runs inside the Curious Reader WebView from `file://`, with no network. The production build in `build/` is static files only and needs no server.

Product intent lives in [docs/specs/PRD.md](./docs/specs/PRD.md).

## Scope

- **Set 5 only.** Spoken word → written word. Do not add other sets, languages, pictures, letter sounds, or phrases.
- **MVP is small.** Two rounds, 5 trials per round, one bundled content file (`pick_one_set5.json`), no accounts, no sync, no rewards system.
- **No written instructions for the child.** Every prompt is audio or a pictogram/icon. Do not add visible text labels or instructions for the learner. Written text is limited to the choice words themselves, the round numbers 1 and 2 inside the round stars (UISPEC §1.1), and the short error message ("Something went wrong.") in UISPEC §8.1.
- **Feedback is sound effects only** (happy, sad, fanfare). No spoken praise or "try again" cues. The first tap ends a trial.

## Specs are the source of truth

Four specs in [docs/specs/](./docs/specs/) define the game:

| Spec | Answers |
|---|---|
| [PRD.md](./docs/specs/PRD.md) | What the game is, for whom, and why |
| [DEVSPEC.md](./docs/specs/DEVSPEC.md) | What must be built and how it must behave |
| [UISPEC.md](./docs/specs/UISPEC.md) | What the learner sees, hears, and does |
| [TESTSPEC.md](./docs/specs/TESTSPEC.md) | How behaviour and UI are verified |

Rules for every change:

1. **Read the relevant spec sections before writing code.** Quote the spec ID (for example DS-09, UI-03, TC-13) in your plan.
2. **If the request conflicts with a spec, stop and report the conflict.** The spec wins unless the human decides otherwise.
3. **Do not invent behaviour the specs do not describe.** If a gap appears, ask.
4. **Spec changes come first, and need approval before any code changes.** When a request needs a spec change (it alters behaviour, UI, or anything a spec describes), do this in order: (a) evaluate which spec sections are affected; (b) present the proposed spec edits to the human (spec ID, old text, new text, and the version bump and change-log entry); (c) stop and wait for explicit approval; (d) only then edit the specs, and only after that change the code. Never change code for a behaviour that the approved specs do not yet describe. When a change alters behaviour, bump the spec version and add a dated change entry.
5. **Open assumptions stay open.** Items marked as assumed or pending in the PRD (for example the reporting `sub_app_id` placeholder) must not be treated as confirmed.

## Working style

- **Keep changes small.** One behaviour or one file group per change. Avoid unrelated refactors, renames, and formatting sweeps.
- **Plan first.** Report what is verified (read in the code or specs) versus assumed, then propose a short plan before editing.
- **Verify before reporting done.** Run the TESTSPEC cases that cover your change, in a browser, from `file://`, at the viewports listed in TESTSPEC. Say clearly what you could not test.
- **Keep the stack small.** Use React, TypeScript, Vite and Vitest (already set up). Do not add further frameworks, bundlers, or packages to fix a small problem. Every runtime dependency must be compatible with the offline rules below (no network calls, no service workers, no `fetch` for local files).
- **Run `npm test` and `npm run build`** before reporting done. The build output is `build/` and must keep the standalone-build rules in DEVSPEC §8.1.
- **Comment only where clarification is needed.**

## Offline and container rules (must hold)

These come from the Curious Reader third-party spec (§1–§4). The full text is at https://github.com/tinsleygalyean/word-smash/blob/main/docs/reference/third-party-game-spec.md.

- Everything is loaded with **relative paths** from `index.html`. No absolute `/paths`, no CDN links, no `<script src="https://…">`. Vite uses `base: './'`, and `vite.config.ts` turns the module script into a classic `<script defer>` because module scripts are blocked on `file://`. Keep that, keep the single IIFE bundle, and keep source maps and module preload off.
- **No network calls** of any kind. The NetGuard blocks them, and any block is a bug.
- **Do not use `window.fetch` or the Cache API for local files.** Load JSON and audio with `XMLHttpRequest` (see the `loadBinary()` pattern in the reference spec §2.3). Use `new Audio(relativeUrl)` or Web Audio on buffers from `loadBinary()`.
- **No service workers.** Do not call `navigator.serviceWorker.register()`.
- **Persist state only in `localStorage`.** Do not gate gameplay on `navigator.onLine`.
- **Loading must never wait on the network** and must finish even if an asset is missing.
- **Language data and audio** live in `lang/english/` (`pick_one_set5.json`, `audios/*.mp3` or `.wav`). Shared audio goes in `assets/audios/`. Keep the engine and language ZIPs separate (DEVSPEC §8).
- **`cr_event` reporting** only when `window.ReactNativeWebView` exists. Post each event once, with no batching, queueing, or retry in the game (DEVSPEC §6).

## Repository guide

- `docs/specs/` — PRD, DEVSPEC, UISPEC, TESTSPEC, and the spec README. Source of truth.
- `pick_one_set5.json` — Set 5 content (11 words, 10 example trials). Keep its structure parsable.
- `src/game/` — pure game logic (content validation, trial building, controller, reporting, storage) with Vitest tests. No React or browser audio in here.
- `src/platform/` — `loadBinary` (XHR), Web Audio engine, font loader.
- `src/ui/` and `src/App.tsx` — React components and styles.
- `public/` — copied into `build/`: `lang/english/` (`set5.json`, `audios/`), `assets/audios/` (SFX), `assets/fonts/`. `public/lang/english/set5.json` is a copy of `pick_one_set5.json`; keep them in sync.
- `scripts/` — dev-only tools: placeholder audio generators and `package-zips.mjs`. Replace the placeholder audio with real recordings before release.
- `build/` — production output. `npm run package` builds, audits it against the offline rules, and writes `release/pick1ofx-core.zip` (engine, no `lang/`) and `release/pick1ofx-lang-english.zip` (`lang/english/` only). The engine slug in that script is still unconfirmed (DEVSPEC §1).

## Starting a task (prompt to give the AI)

> Read `AGENTS.md`, `docs/specs/README.md`, and only the spec sections relevant to this request. Inspect the current code before assuming the docs are current. Report what is verified vs. assumed, surface any conflict with the specs, and propose a small scoped plan before making changes. If the plan needs spec changes, present them first and wait for approval before touching specs or code.

## Reference

- Container contract and media rules: [third-party-game-spec.md](https://github.com/tinsleygalyean/word-smash/blob/main/docs/reference/third-party-game-spec.md).
- Spec templates for other CuriousLearning games: `../specs-templates/` at the workspace root.
