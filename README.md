# Pick 1 of X — Set 5

A small, offline game for young early readers. The learner hears an English word and taps the matching written word from a set of choices.

**This project covers Set 5 only** (spoken word → written word). Other sets, languages, pictures, letter sounds and phrases are out of scope.

- Two rounds, 5 trials each, one bundled content file (`pick_one_set5.json`).
- No written instructions for the child; prompts are audio or icons.
- Feedback is sound effects only. The first tap ends a trial.
- Built with React, TypeScript and Vite. Runs from `file://` inside the Curious Reader WebView, with no network.

## Game description

Full description of the game: [Google Doc](https://docs.google.com/document/d/18u6JisjhM-WaohM_qO01H7iVIb3aM0SY2PuAo4IXJyA/edit?tab=t.0)

Specifications are in [docs/specs/](./docs/specs/README.md). AI/contributor onboarding is in [AGENTS.md](./AGENTS.md).

## Status

So far the game has **only been tested locally**. It has **not been uploaded to the CMS**.

## Develop

```
npm install
npm run dev        # dev server
npm test           # unit tests
npm run build      # production build into build/
npm run package    # build, audit, and write release/ ZIPs (engine + English language)
```

## License

Code is released under the MIT License; digital content (artwork, audio) under Creative Commons Attribution 4.0 (CC-BY). See [LICENSE](./LICENSE).
