import { CheckIcon, CrossIcon, StarIcon } from './Icons';

// One star per round. Yellow = finished, grey with a ring = the round being played (or about to start),
// plain grey = still to come. The numeral is a hint for children who know it; the star state carries the meaning.
export function RoundStars({ round, large = false }: { round: number; large?: boolean }) {
  return (
    <div className={`round-stars${large ? ' large' : ''}`}>
      {[1, 2].map((r) => {
        const status = r < round ? 'done' : r === round ? 'current' : 'todo';
        return (
          <span key={r} className={`round-star ${status}`} data-status={status}>
            <StarIcon filled={status === 'done'} grey={status !== 'done'} />
            <span className="round-num">{r}</span>
          </span>
        );
      })}
    </div>
  );
}

type TrialStatus = 'right' | 'miss' | 'current' | 'todo';

function statusOf(i: number, trialIndex: number, done: boolean, results: boolean[]): TrialStatus {
  if (i < trialIndex || (i === trialIndex && done)) return results[i] ? 'right' : 'miss';
  return i === trialIndex ? 'current' : 'todo';
}

export function Header(props: {
  round: number;
  trialIndex: number;
  solved: boolean;
  results: boolean[];
}) {
  return (
    <div className="header">
      <RoundStars round={props.round} />
      <div className="trial-dots">
        {[0, 1, 2, 3, 4].map((i) => {
          const status = statusOf(i, props.trialIndex, props.solved, props.results);
          return (
            <span key={i} className={`dot trial ${status}`} data-status={status}>
              {status === 'right' && <CheckIcon />}
              {status === 'miss' && <CrossIcon />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
