import { Reporter } from './reporting';
import { Rng, shuffle } from './random';
import { LAST_ROUND, PASS_THRESHOLD, ROUND_CHOICES, TRIALS_PER_ROUND } from './rules';
import { Progress, ProgressStore } from './storage';
import { buildChoices, drawWords } from './trials';

export type Phase = 'start' | 'transition' | 'trial' | 'result';

export interface TrialState {
  word: string;
  choices: string[];
  // The single card the learner tapped, once the trial is over.
  picked: string | null;
  done: boolean;
}

export interface GameState {
  phase: Phase;
  round: number;
  attempt: number;
  words: string[];
  trialIndex: number;
  // First-tap results of the trials scored so far in this attempt.
  results: boolean[];
  trial: TrialState | null;
  passedRounds: number[];
}

export type TapOutcome = 'ignored' | 'wrong' | 'correct';

export interface ControllerDeps {
  pool: string[];
  lang: string;
  report: Reporter;
  store: ProgressStore;
  rng?: Rng;
}

export const correctCount = (results: readonly boolean[]) => results.filter(Boolean).length;
export const isPassed = (results: readonly boolean[]) => correctCount(results) >= PASS_THRESHOLD;

export class GameController {
  private state: GameState;
  private readonly listeners = new Set<() => void>();
  private readonly rng: Rng;

  constructor(private readonly deps: ControllerDeps) {
    this.rng = deps.rng ?? Math.random;
    this.state = this.initialState();
  }

  getState = (): GameState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private initialState(): GameState {
    const saved = this.deps.store.load(this.deps.pool);
    if (!saved) return this.freshState();
    // DEVSPEC §6: the answered trials stay answered; their per-trial detail is not stored.
    const results = [
      ...Array<boolean>(saved.correctSoFar).fill(true),
      ...Array<boolean>(saved.trialIndex - saved.correctSoFar).fill(false),
    ];
    return {
      phase: results.length >= TRIALS_PER_ROUND ? 'result' : 'start',
      round: saved.round,
      attempt: saved.attempt,
      words: saved.wordOrder,
      trialIndex: Math.min(results.length, TRIALS_PER_ROUND - 1),
      results,
      trial: null,
      passedRounds: saved.passedRounds,
    };
  }

  private freshState(): GameState {
    return {
      phase: 'start',
      round: 1,
      attempt: 1,
      words: drawWords(this.deps.pool, this.rng),
      trialIndex: 0,
      results: [],
      trial: null,
      passedRounds: [],
    };
  }

  private set(next: GameState): void {
    this.state = next;
    this.listeners.forEach((l) => l());
  }

  private save(s: GameState): void {
    const progress: Progress = {
      round: s.round,
      attempt: s.attempt,
      trialIndex: s.results.length,
      correctSoFar: correctCount(s.results),
      wordOrder: s.words,
      passedRounds: s.passedRounds,
    };
    this.deps.store.save(progress);
  }

  private makeTrial(round: number, index: number, words: string[]): TrialState {
    const word = words[index];
    return {
      word,
      choices: buildChoices(word, this.deps.pool, ROUND_CHOICES[round][index], this.rng),
      picked: null,
      done: false,
    };
  }

  private startTrial(s: GameState, patch: Partial<GameState>): void {
    const next = { ...s, ...patch };
    this.set({ ...next, phase: 'trial', trial: this.makeTrial(next.round, next.trialIndex, next.words) });
  }

  // Start button: begins the round, or resumes a saved one.
  start(): void {
    const s = this.state;
    if (s.phase !== 'start') return;
    const answered = s.results.length;
    const words = [...s.words.slice(0, answered), ...shuffle(s.words.slice(answered), this.rng)];
    this.startTrial(s, { words, trialIndex: answered });
    this.save(this.state);
  }

  endTransition(): void {
    const s = this.state;
    if (s.phase !== 'transition') return;
    this.startTrial(s, {});
  }

  // DS-07: the first tap of a trial is its answer and ends the trial, right or wrong.
  tap(text: string): TapOutcome {
    const s = this.state;
    const trial = s.trial;
    if (s.phase !== 'trial' || !trial || trial.done) return 'ignored';
    if (!trial.choices.includes(text)) return 'ignored';

    const correct = text === trial.word;
    const results = [...s.results, correct];
    let { passedRounds } = s;

    this.deps.report({
      type: 'set5_trial_result',
      lang: this.deps.lang,
      round: s.round,
      attempt: s.attempt,
      trial: s.trialIndex + 1,
      word_id: trial.word,
      choices: trial.choices.length,
      selected_text: text,
      correct,
      score: correct ? 1 : 0,
      max_score: 1,
    });
    if (results.length === TRIALS_PER_ROUND) {
      const passed = isPassed(results);
      this.deps.report({
        type: 'set5_round_completed',
        lang: this.deps.lang,
        round: s.round,
        attempt: s.attempt,
        score: correctCount(results),
        max_score: TRIALS_PER_ROUND,
        passed,
      });
      if (passed && !passedRounds.includes(s.round)) passedRounds = [...passedRounds, s.round];
    }

    const next = { ...s, results, passedRounds, trial: { ...trial, picked: text, done: true } };
    this.set(next);
    this.save(next);
    return correct ? 'correct' : 'wrong';
  }

  // Called once the answered trial has been shown.
  advance(): void {
    const s = this.state;
    if (s.phase !== 'trial' || !s.trial?.done) return;
    if (s.trialIndex < TRIALS_PER_ROUND - 1) {
      this.startTrial(s, { trialIndex: s.trialIndex + 1 });
    } else {
      this.set({ ...s, phase: 'result', trial: null });
    }
  }

  // DS-09, DS-10: the result screen's single button.
  continueFromResult(): void {
    const s = this.state;
    if (s.phase !== 'result') return;
    let next: GameState;
    if (!isPassed(s.results)) {
      next = {
        ...s,
        attempt: s.attempt + 1,
        words: shuffle(s.words, this.rng),
        trialIndex: 0,
        results: [],
      };
      this.startTrial(next, {});
    } else if (s.round < LAST_ROUND) {
      next = {
        ...s,
        round: s.round + 1,
        attempt: 1,
        words: drawWords(this.deps.pool, this.rng),
        trialIndex: 0,
        results: [],
        phase: 'transition',
        trial: null,
      };
      this.set(next);
    } else {
      next = { ...this.freshState(), phase: 'transition' };
      this.set(next);
    }
    this.save(next);
  }
}
