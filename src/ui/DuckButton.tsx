import { CrossedOutIcon, DuckIcon, StarIcon } from './Icons';
import { pressHandlers } from './press';

export type Badge = 'star' | null;

export function DuckButton(props: {
  playing: boolean;
  unavailable: boolean;
  badge: Badge;
  onPress: () => void;
}) {
  const { playing, unavailable, badge, onPress } = props;
  return (
    <div className="duck-zone">
      <button
        type="button"
        className={`duck${playing ? ' playing' : ''}${unavailable ? ' unavailable' : ''}`}
        aria-label="Listen"
        aria-disabled={unavailable}
        {...pressHandlers(() => {
          if (!unavailable) onPress();
        })}
      >
        <DuckIcon className="duck-art" />
        {unavailable && <CrossedOutIcon className="duck-cross" />}
      </button>
      {badge && (
        <div className={`badge ${badge}`} key={badge}>
          <StarIcon />
        </div>
      )}
    </div>
  );
}
