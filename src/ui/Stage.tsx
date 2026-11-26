import { ReactNode, useEffect, useState } from 'react';
import {
  orientationFor,
  REF_LANDSCAPE,
  REF_PORTRAIT,
  SAFE_LANDSCAPE,
  SAFE_PORTRAIT,
} from '../game/design';

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);
  return size;
}

// UISPEC §9: fixed reference canvas per orientation, cover-scaled to the device.
export function Stage({ children }: { children: ReactNode }) {
  const { w, h } = useViewport();
  const orientation = orientationFor(w, h);
  const ref = orientation === 'portrait' ? REF_PORTRAIT : REF_LANDSCAPE;
  const safe = orientation === 'portrait' ? SAFE_PORTRAIT : SAFE_LANDSCAPE;
  // Cover-scale, but never so much that the safe area is cropped (devices outside the supported aspect range).
  const scale = Math.min(Math.max(w / ref.w, h / ref.h), w / safe.w, h / safe.h);

  return (
    <div className="viewport">
      <div
        className={`stage ${orientation}`}
        style={{ width: ref.w, height: ref.h, ['--ws-scale' as string]: scale }}
      >
        <div className="safe" style={{ width: safe.w, height: safe.h }}>
          {children}
        </div>
      </div>
    </div>
  );
}
