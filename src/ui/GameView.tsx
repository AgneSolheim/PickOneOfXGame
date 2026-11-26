import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { correctCount, GameController, isPassed } from '../game/controller';
import { AudioEngine } from '../platform/audio';
import { ChoiceGrid } from './ChoiceGrid';
import { Header } from './Header';
import { DuckButton } from './DuckButton';
import { ResultScreen, StartScreen, TransitionScreen } from './Screens';

const AUTOPLAY_DELAY_MS = 500;
const NEXT_TRIAL_DELAY_MS = 1500;
const TRANSITION_MS = 1000;

export function GameView(props: { controller: GameController; audio: AudioEngine }) {
  const { controller, audio } = props;
  const state = useSyncExternalStore(controller.subscribe, controller.getState);
  const [playing, setPlaying] = useState(false);
  const [, refresh] = useState(0);
  const timers = useRef<number[]>([]);
  const playToken = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
      audio.stopWord();
    },
    [audio],
  );

  const playWord = useCallback(
    (word: string) => {
      const token = ++playToken.current;
      setPlaying(true);
      void audio.playWord(word, () => {
        if (token === playToken.current) setPlaying(false);
      }).then((started) => {
        if (!started && token === playToken.current) setPlaying(false);
        refresh((n) => n + 1);
      });
    },
    [audio],
  );

  // Preload the round's words as soon as the round is known.
  const wordsKey = state.words.join(',');
  useEffect(() => {
    void audio.preloadWords(state.words).then(() => refresh((n) => n + 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio, wordsKey]);

  // DS/UI §2: auto-play once per trial after a short pause.
  const trialWord = state.trial?.word;
  const trialKey = state.phase === 'trial' ? `${state.round}.${state.attempt}.${state.trialIndex}` : null;
  useEffect(() => {
    if (!trialKey || !trialWord) return;
    const id = window.setTimeout(() => playWord(trialWord), AUTOPLAY_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [trialKey, trialWord, playWord]);

  useEffect(() => {
    if (state.phase === 'transition') {
      const id = window.setTimeout(() => controller.endTransition(), TRANSITION_MS);
      return () => window.clearTimeout(id);
    }
    if (state.phase === 'result') {
      void audio.playSfx(isPassed(state.results) ? 'fanfare' : 'sad');
    }
  }, [state.phase, state.results, controller, audio]);

  const onTap = (word: string) => {
    const outcome = controller.tap(word);
    if (outcome === 'ignored') return;
    void audio.playSfx(outcome === 'correct' ? 'success' : 'sad');
    later(() => controller.advance(), NEXT_TRIAL_DELAY_MS);
  };

  const unlockThen = (fn: () => void) => () => {
    audio.unlock();
    fn();
  };

  if (state.phase === 'start') {
    return <StartScreen onPlay={unlockThen(() => controller.start())} />;
  }
  if (state.phase === 'transition') return <TransitionScreen round={state.round} />;
  if (state.phase === 'result') {
    return (
      <ResultScreen
        key={`${state.round}.${state.attempt}`}
        round={state.round}
        correct={correctCount(state.results)}
        onContinue={unlockThen(() => controller.continueFromResult())}
      />
    );
  }

  const trial = state.trial!;
  const badge = trial.done && trial.picked === trial.word ? 'star' : null;
  return (
    <div className="play">
      <Header
        round={state.round}
        trialIndex={state.trialIndex}
        solved={trial.done}
        results={state.results}
      />
      <DuckButton
        playing={playing}
        unavailable={audio.isWordMissing(trial.word)}
        badge={badge}
        onPress={() => playWord(trial.word)}
      />
      <ChoiceGrid trial={trial} onTap={onTap} />
    </div>
  );
}
