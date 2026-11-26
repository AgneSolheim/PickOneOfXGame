export const REF_PORTRAIT = { w: 540, h: 1200 } as const;
export const REF_LANDSCAPE = { w: 1200, h: 540 } as const;
export const SAFE_PORTRAIT = { w: 480, h: 810 } as const;
export const SAFE_LANDSCAPE = { w: 810, h: 480 } as const;

export const TARGET_MIN = 162;
export const MOUTH_SIZE = 162;
export const CARD_H = 168;
export const CARD_W_PORTRAIT = 208;
export const CARD_W_LANDSCAPE = 170;
export const CARD_GAP = 16;
export const WORD_SIZE = 56;

export type Orientation = 'portrait' | 'landscape';

export function orientationFor(width: number, height: number): Orientation {
  return height > width ? 'portrait' : 'landscape';
}
