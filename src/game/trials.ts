import { Rng, shuffle } from './random';
import { TRIALS_PER_ROUND } from './rules';

// DEVSPEC §3.2: a rhyme family is the last two letters of the word.
export function rhymeFamily(word: string): string {
  return word.slice(-2);
}

// DS-02
export function drawWords(pool: readonly string[], rng: Rng, count = TRIALS_PER_ROUND): string[] {
  return shuffle(pool, rng).slice(0, count);
}

// DS-05, DS-06: one target plus distinct foils, same rhyme family first.
export function buildChoices(
  target: string,
  pool: readonly string[],
  count: number,
  rng: Rng,
): string[] {
  const family = rhymeFamily(target);
  const others = pool.filter((w) => w !== target);
  const near = shuffle(
    others.filter((w) => rhymeFamily(w) === family),
    rng,
  );
  const far = shuffle(
    others.filter((w) => rhymeFamily(w) !== family),
    rng,
  );
  const foils = [...near, ...far].slice(0, count - 1);
  return shuffle([target, ...foils], rng);
}
