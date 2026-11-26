// DS-03, DS-04, DS-08
export const TRIALS_PER_ROUND = 5;
export const PASS_THRESHOLD = 4;
export const LAST_ROUND = 2;

export const ROUND_CHOICES: Record<number, readonly number[]> = {
  1: [2, 3, 3, 4, 4],
  2: [4, 5, 5, 6, 6],
};

export const DEFAULT_LANG = 'english';
export const SFX_DIR = 'assets/audios';

export const contentUrl = (lang: string) => `lang/${lang}/set5.json`;
export const audioDir = (lang: string) => `lang/${lang}/audios`;

// Language comes from the `cr_lang` launch parameter; unusable values fall back to English.
export function readLang(search: string): string {
  try {
    const value = new URLSearchParams(search).get('cr_lang') ?? '';
    return /^[a-z0-9-]+$/.test(value) ? value : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}
