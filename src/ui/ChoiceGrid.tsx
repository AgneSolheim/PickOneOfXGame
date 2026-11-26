import { TrialState } from '../game/controller';
import { CheckIcon, CrossIcon } from './Icons';
import { pressHandlers } from './press';

export function ChoiceGrid({ trial, onTap }: { trial: TrialState; onTap: (word: string) => void }) {
  return (
    <div className="grid" data-count={trial.choices.length}>
      {trial.choices.map((word) => {
        const picked = trial.picked === word;
        const correct = picked && word === trial.word;
        const wrong = picked && !correct;
        const locked = trial.done && !picked;
        const state = correct ? 'correct' : wrong ? 'wrong' : locked ? 'locked' : 'idle';
        return (
          <button
            key={word}
            type="button"
            className={`card ${state}`}
            aria-disabled={state !== 'idle'}
            {...pressHandlers(() => {
              if (state === 'idle') onTap(word);
            })}
          >
            <span className="word">{word}</span>
            {correct && <CheckIcon className="card-icon" />}
            {wrong && <CrossIcon className="card-icon" />}
          </button>
        );
      })}
    </div>
  );
}
