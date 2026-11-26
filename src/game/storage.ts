import { LAST_ROUND, TRIALS_PER_ROUND } from './rules';

export const STORAGE_KEY = 'pick1ofx.set5.progress';

export interface Progress {
  round: number;
  attempt: number;
  trialIndex: number;
  correctSoFar: number;
  wordOrder: string[];
  passedRounds: number[];
}

export interface ProgressStore {
  load(pool: readonly string[]): Progress | null;
  save(progress: Progress): void;
}

const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

export function parseProgress(raw: string | null, pool: readonly string[]): Progress | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Progress>;
    if (!p || !isInt(p.round, 1, LAST_ROUND)) return null;
    if (!isInt(p.attempt, 1, Number.MAX_SAFE_INTEGER)) return null;
    if (!isInt(p.trialIndex, 0, TRIALS_PER_ROUND)) return null;
    if (!isInt(p.correctSoFar, 0, p.trialIndex)) return null;
    const words = p.wordOrder;
    if (
      !Array.isArray(words) ||
      words.length !== TRIALS_PER_ROUND ||
      new Set(words).size !== words.length ||
      words.some((w) => !pool.includes(w))
    ) {
      return null;
    }
    if (!Array.isArray(p.passedRounds) || p.passedRounds.some((r) => !isInt(r, 1, LAST_ROUND))) {
      return null;
    }
    return p as Progress;
  } catch {
    return null;
  }
}

export function createLocalStore(): ProgressStore {
  return {
    load(pool) {
      try {
        return parseProgress(window.localStorage.getItem(STORAGE_KEY), pool);
      } catch {
        return null;
      }
    },
    save(progress) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch (error) {
        console.warn('Progress could not be saved', error);
      }
    },
  };
}
