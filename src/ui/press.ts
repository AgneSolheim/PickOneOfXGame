import { KeyboardEvent, PointerEvent } from 'react';

// UISPEC §9: respond on pointerdown so taps feel immediate; keyboard for desktop testing.
export function pressHandlers(action: () => void) {
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      action();
    },
    onKeyDown: (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        e.preventDefault();
        action();
      }
    },
  };
}
