export const SUB_APP_ID = 'pick1ofx-set5'; // placeholder, PRD Q2

export interface TrialResultEvent {
  type: 'set5_trial_result';
  lang: string;
  round: number;
  attempt: number;
  trial: number;
  word_id: string;
  choices: number;
  selected_text: string;
  correct: boolean;
  score: number;
  max_score: number;
}

export interface RoundCompletedEvent {
  type: 'set5_round_completed';
  lang: string;
  round: number;
  attempt: number;
  score: number;
  max_score: number;
  passed: boolean;
}

export type GameEvent = TrialResultEvent | RoundCompletedEvent;
export type Reporter = (event: GameEvent) => void;

interface Bridge {
  postMessage: (message: string) => void;
}

declare global {
  interface Window {
    ReactNativeWebView?: Bridge;
  }
}

export function uuidv4(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function readUserId(search: string): string {
  try {
    return new URLSearchParams(search).get('cr_user_id') ?? '';
  } catch {
    return '';
  }
}

export function buildEnvelope(data: GameEvent, userId: string) {
  return {
    payload_id: uuidv4(),
    cr_user_id: userId,
    sub_app_id: SUB_APP_ID,
    payload_version: 1,
    collection: 'user_sessions_data',
    timestamp: new Date().toISOString(),
    data,
  };
}

// DS-12, DS-13: fire-and-forget; silent no-op without the container bridge.
export function createReporter(userId: string): Reporter {
  return (event) => {
    try {
      const bridge = window.ReactNativeWebView;
      if (typeof bridge?.postMessage !== 'function') return;
      bridge.postMessage(JSON.stringify({ type: 'cr_event', payload: buildEnvelope(event, userId) }));
    } catch {
      // Reporting must never affect gameplay.
    }
  };
}
