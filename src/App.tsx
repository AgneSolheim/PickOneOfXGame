import { useEffect, useState } from 'react';
import { parseContent } from './game/content';
import { GameController } from './game/controller';
import { createLocalStore } from './game/storage';
import { createReporter, readUserId } from './game/reporting';
import { contentUrl, readLang } from './game/rules';
import { AudioEngine } from './platform/audio';
import { loadFont } from './platform/font';
import { loadText } from './platform/loadBinary';
import { ErrorScreen, LoadingScreen } from './ui/Screens';
import { GameView } from './ui/GameView';
import { Stage } from './ui/Stage';

const LOAD_LIMIT_MS = 10000; // UISPEC §8
const FONT_URL = 'assets/fonts/nunito-700.woff2';

type Boot =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; controller: GameController; audio: AudioEngine };

async function boot(): Promise<Boot> {
  // Content gates the game; the font only makes it prettier, so it never fails the boot.
  const lang = readLang(window.location.search);
  const [text] = await Promise.all([loadText(contentUrl(lang)), loadFont(FONT_URL)]);
  const pool = parseContent(text);
  const audio = new AudioEngine(lang);
  void audio.preloadShared();
  const controller = new GameController({
    pool,
    lang,
    report: createReporter(readUserId(window.location.search)),
    store: createLocalStore(),
  });
  return { status: 'ready', controller, audio };
}

let bootPromise: Promise<Boot> | null = null;

export function App() {
  const [state, setState] = useState<Boot>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    const limit = window.setTimeout(() => active && setState({ status: 'error' }), LOAD_LIMIT_MS);
    if (!bootPromise) bootPromise = boot();
    bootPromise
      .then((ready) => active && setState(ready))
      .catch((error) => {
        console.warn('Content could not be loaded', error);
        if (active) setState({ status: 'error' });
      })
      .finally(() => window.clearTimeout(limit));
    return () => {
      active = false;
      window.clearTimeout(limit);
    };
  }, []);

  return (
    <Stage>
      {state.status === 'loading' ? (
        <LoadingScreen />
      ) : state.status === 'error' ? (
        <ErrorScreen />
      ) : (
        <GameView controller={state.controller} audio={state.audio} />
      )}
    </Stage>
  );
}
