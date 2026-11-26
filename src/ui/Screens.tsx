import { useEffect, useState } from 'react';
import { PASS_THRESHOLD, TRIALS_PER_ROUND, LAST_ROUND } from '../game/rules';
import { RoundStars } from './Header';
import { BrokenToyIcon, DuckIcon, FireworksIcon, SadDuckIcon, StarIcon } from './Icons';
import { pressHandlers } from './press';

// UISPEC §5.3, §6: how long the sad or celebrating duckling is shown before it becomes the button.
const RESULT_HOLD_MS = 5000;

function DuckTap(props: { onPress: () => void; label: string }) {
  return (
    <button type="button" className="duck-button" aria-label={props.label} {...pressHandlers(props.onPress)}>
      <DuckIcon className="logo" />
    </button>
  );
}

export function LoadingScreen() {
  return (
    <div className="screen" role="status" aria-label="Loading">
      <DuckIcon className="logo" />
      <div className="spinner" />
    </div>
  );
}

// UISPEC §8.1: the picture tells a child that something is broken; the text is a short label.
export function ErrorScreen() {
  return (
    <div className="screen">
      <BrokenToyIcon className="error-toy" />
      <p className="error-text">Something went wrong.</p>
    </div>
  );
}

export function StartScreen({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="screen">
      <DuckTap onPress={onPlay} label="Play" />
    </div>
  );
}

export function TransitionScreen({ round }: { round: number }) {
  return (
    <div className="screen fade-in">
      <RoundStars round={round} large />
    </div>
  );
}

export function ResultScreen(props: {
  round: number;
  correct: number;
  onContinue: () => void;
}) {
  const passed = props.correct >= PASS_THRESHOLD;
  const complete = passed && props.round === LAST_ROUND;
  const nextRound = passed && !complete;
  const label = !passed ? 'Try again' : complete ? 'Play again' : `Round ${props.round + 1}`;
  // A failed round or a finished set first shows a duckling mood; it is tappable once that is over.
  const [holding, setHolding] = useState(!nextRound);
  useEffect(() => {
    if (!holding) return;
    const id = window.setTimeout(() => setHolding(false), RESULT_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [holding]);

  // Once the hold is over the screen looks like the start screen: the duckling alone.
  if (!nextRound && !holding) {
    return (
      <div className="screen" data-result={complete ? 'complete' : 'failed'} data-hold={false}>
        <DuckTap onPress={props.onContinue} label={label} />
      </div>
    );
  }

  return (
    <div className="screen" data-result={complete ? 'complete' : passed ? 'passed' : 'failed'} data-hold={holding}>
      <div className="stars">
        {Array.from({ length: TRIALS_PER_ROUND }, (_, i) => (
          <StarIcon key={i} filled={i < props.correct} className={i < props.correct ? 'pop' : 'faint'} style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
      {nextRound ? (
        // The next round's ringed grey star is the button: tap it to play that round.
        <button type="button" className="round-button" aria-label={label} {...pressHandlers(props.onContinue)}>
          <RoundStars round={props.round + 1} large />
        </button>
      ) : (
        <div className={complete ? 'celebrate' : 'mood'}>
          {complete ? (
            <>
              <FireworksIcon className="fireworks" />
              <DuckIcon className="logo bobbing" />
            </>
          ) : (
            <SadDuckIcon className="logo" />
          )}
        </div>
      )}
    </div>
  );
}
