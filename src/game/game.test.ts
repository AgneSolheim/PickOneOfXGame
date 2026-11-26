import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseContent } from './content';
import { GameController } from './controller';
import { seededRng } from './random';
import { buildEnvelope, createReporter, GameEvent, readUserId, SUB_APP_ID } from './reporting';
import { contentUrl, readLang, ROUND_CHOICES } from './rules';
import { parseProgress, Progress, ProgressStore, STORAGE_KEY } from './storage';
import { buildChoices } from './trials';

const POOL = ['cat', 'mat', 'bat', 'pat', 'cap', 'map', 'nap', 'pan', 'man', 'can', 'ban'];

function memoryStore(initial: Progress | null = null) {
  let value = initial;
  const store: ProgressStore = {
    load: () => value,
    save: (p) => {
      value = structuredClone(p);
    },
  };
  return { store, get: () => value };
}

function setup(seed = 1, initial: Progress | null = null) {
  const events: GameEvent[] = [];
  const mem = memoryStore(initial);
  const ctrl = new GameController({
    pool: POOL,
    lang: 'english',
    rng: seededRng(seed),
    report: (e) => events.push(e),
    store: mem.store,
  });
  return { ctrl, events, mem };
}

type Ctrl = GameController;

function wrongCard(ctrl: Ctrl): string {
  const t = ctrl.getState().trial!;
  return t.choices.find((c) => c !== t.word)!;
}

// Plays one trial with a right or wrong first tap, then advances.
function playTrial(ctrl: Ctrl, firstCorrect: boolean) {
  const t = ctrl.getState().trial!;
  ctrl.tap(firstCorrect ? t.word : wrongCard(ctrl));
  ctrl.advance();
}

function playRound(ctrl: Ctrl, correct: number) {
  for (let i = 0; i < 5; i++) playTrial(ctrl, i < correct);
}

describe('cr_lang launch parameter', () => {
  it('is read from the URL and falls back to english', () => {
    expect(readLang('?cr_lang=isixhosa&cr_user_id=u')).toBe('isixhosa');
    expect(readLang('')).toBe('english');
    expect(readLang('?cr_lang=../etc')).toBe('english');
    expect(contentUrl('isixhosa')).toBe('lang/isixhosa/set5.json');
  });
});

describe('content validation (TC-02, TC-03)', () => {
  const base = () => ({
    object_list: POOL.map((id) => ({ object_id: id, stimulus: id })),
    trial_list: [
      {
        array_size: '2',
        target_id: 'cat',
        obj_array: [{ obj_id: 'bat' }, { obj_id: 'cat' }],
      },
    ],
  });

  it('accepts valid content', () => {
    expect(parseContent(JSON.stringify(base()))).toEqual(POOL);
  });

  it('rejects broken content', () => {
    const few = base();
    few.object_list = few.object_list.slice(0, 4);
    const dup = base();
    dup.object_list[1].object_id = 'cat';
    const size = base();
    size.trial_list[0].array_size = '3';
    const noTarget = base();
    noTarget.trial_list[0].obj_array = [{ obj_id: 'bat' }, { obj_id: 'mat' }];
    for (const bad of [few, dup, size, noTarget]) {
      expect(() => parseContent(JSON.stringify(bad))).toThrow();
    }
    expect(() => parseContent('not json')).toThrow();
  });
});

describe('trial construction (TC-04..TC-08)', () => {
  it('builds valid choice sets for every count', () => {
    const rng = seededRng(7);
    const positions = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const target = POOL[i % POOL.length];
      const count = 2 + (i % 5);
      const choices = buildChoices(target, POOL, count, rng);
      expect(choices).toHaveLength(count);
      expect(new Set(choices).size).toBe(count);
      expect(choices.filter((c) => c === target)).toHaveLength(1);
      if (count === 6) positions.add(choices.indexOf(target));
    }
    expect(positions.size).toBe(6);
  });

  it('prefers the rhyme family for foils', () => {
    const choices = buildChoices('cat', POOL, 4, seededRng(3));
    expect(choices.sort()).toEqual(['bat', 'cat', 'mat', 'pat']);
  });

  it('uses the round table in both rounds', () => {
    const { ctrl } = setup();
    ctrl.start();
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) {
      seen.push(ctrl.getState().trial!.choices.length);
      playTrial(ctrl, true);
    }
    expect(seen).toEqual([...ROUND_CHOICES[1]]);
    ctrl.continueFromResult();
    ctrl.endTransition();
    const seen2: number[] = [];
    for (let i = 0; i < 5; i++) {
      seen2.push(ctrl.getState().trial!.choices.length);
      playTrial(ctrl, true);
    }
    expect(seen2).toEqual([...ROUND_CHOICES[2]]);
  });
});

describe('scoring and rounds (TC-09..TC-14)', () => {
  let t: ReturnType<typeof setup>;
  beforeEach(() => {
    t = setup();
    t.ctrl.start();
  });

  it('scores the first tap only and ends the trial on a wrong tap', () => {
    const word = t.ctrl.getState().trial!.word;
    expect(t.ctrl.tap(wrongCard(t.ctrl))).toBe('wrong');
    expect(t.ctrl.getState().trial!.done).toBe(true);
    expect(t.ctrl.tap(word)).toBe('ignored');
    const trialEvents = t.events.filter((e) => e.type === 'set5_trial_result');
    expect(trialEvents).toHaveLength(1);
    expect(trialEvents[0]).toMatchObject({ correct: false, score: 0, max_score: 1 });
    t.ctrl.advance();
    expect(t.ctrl.getState().trialIndex).toBe(1);
  });
  it('passes with 4 of 5 and moves to round 2', () => {
    playRound(t.ctrl, 4);
    expect(t.ctrl.getState().phase).toBe('result');
    expect(t.events[t.events.length - 1]).toMatchObject({ type: 'set5_round_completed', score: 4, passed: true });
    t.ctrl.continueFromResult();
    expect(t.ctrl.getState()).toMatchObject({ phase: 'transition', round: 2, attempt: 1 });
  });

  it('fails with 3 of 5 and repeats the same words in a new order', () => {
    const before = [...t.ctrl.getState().words];
    playRound(t.ctrl, 3);
    expect(t.events[t.events.length - 1]).toMatchObject({ type: 'set5_round_completed', score: 3, passed: false });
    t.ctrl.continueFromResult();
    const s = t.ctrl.getState();
    expect(s).toMatchObject({ phase: 'trial', round: 1, attempt: 2 });
    expect([...s.words].sort()).toEqual([...before].sort());
    expect(s.words).not.toEqual(before);
  });

  it('completes the set after passing round 2 and restarts at round 1', () => {
    playRound(t.ctrl, 5);
    t.ctrl.continueFromResult();
    t.ctrl.endTransition();
    playRound(t.ctrl, 5);
    expect(t.ctrl.getState().phase).toBe('result');
    expect(t.ctrl.getState().passedRounds).toEqual([1, 2]);
    t.ctrl.continueFromResult();
    expect(t.ctrl.getState()).toMatchObject({ phase: 'transition', round: 1, attempt: 1 });
  });
});

describe('persistence (TC-15, TC-16)', () => {
  it('resumes in the same round and attempt without re-emitting answers', () => {
    const first = setup(5);
    first.ctrl.start();
    playTrial(first.ctrl, true);
    playTrial(first.ctrl, false);
    const saved = first.mem.get()!;
    expect(saved).toMatchObject({ round: 1, attempt: 1, trialIndex: 2, correctSoFar: 1 });

    const resumed = setup(99, saved);
    expect(resumed.ctrl.getState()).toMatchObject({ phase: 'start', round: 1, attempt: 1 });
    resumed.ctrl.start();
    const s = resumed.ctrl.getState();
    expect(s.trialIndex).toBe(2);
    expect(s.words.slice(0, 2)).toEqual(saved.wordOrder.slice(0, 2));
    expect([...s.words].sort()).toEqual([...saved.wordOrder].sort());
    expect(resumed.events).toHaveLength(0);
  });

  it('starts fresh when the stored value is missing or invalid', () => {
    expect(parseProgress(null, POOL)).toBeNull();
    expect(parseProgress('{oops', POOL)).toBeNull();
    expect(parseProgress(JSON.stringify({ round: 9 }), POOL)).toBeNull();
    expect(setup().ctrl.getState()).toMatchObject({ round: 1, attempt: 1, phase: 'start' });
    expect(STORAGE_KEY).toBe('pick1ofx.set5.progress');
  });
});

describe('reporting (TC-17..TC-20)', () => {
  beforeEach(() => {
    delete window.ReactNativeWebView;
  });

  it('posts one cr_event per answered trial with a complete envelope', () => {
    const post = vi.fn();
    window.ReactNativeWebView = { postMessage: post };
    const ctrl = new GameController({
      pool: POOL,
      lang: 'isixhosa',
      rng: seededRng(2),
      report: createReporter('user-1'),
      store: memoryStore().store,
    });
    ctrl.start();
    playTrial(ctrl, false);
    expect(post).toHaveBeenCalledTimes(1);
    const msg = JSON.parse(post.mock.calls[0][0]);
    expect(msg.type).toBe('cr_event');
    expect(msg.payload).toMatchObject({
      cr_user_id: 'user-1',
      sub_app_id: SUB_APP_ID,
      payload_version: 1,
      collection: 'user_sessions_data',
    });
    expect(msg.payload.options).toBeUndefined();
    expect(msg.payload.payload_id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(new Date(msg.payload.timestamp).toISOString()).toBe(msg.payload.timestamp);
    expect(msg.payload.data).toMatchObject({
      type: 'set5_trial_result',
      lang: 'isixhosa',
      trial: 1,
      correct: false,
    });
  });

  it('is a silent no-op without a bridge or with a throwing bridge', () => {
    const report = createReporter('');
    const event: GameEvent = {
      type: 'set5_round_completed',
      lang: 'english',
      round: 1,
      attempt: 1,
      score: 5,
      max_score: 5,
      passed: true,
    };
    expect(() => report(event)).not.toThrow();
    window.ReactNativeWebView = {
      postMessage: () => {
        throw new Error('boom');
      },
    };
    expect(() => report(event)).not.toThrow();
  });

  it('reads cr_user_id and defaults to an empty string', () => {
    expect(readUserId('?cr_lang=english&cr_user_id=abc')).toBe('abc');
    expect(readUserId('?cr_lang=english')).toBe('');
    expect(buildEnvelope({ type: 'set5_round_completed' } as GameEvent, '').cr_user_id).toBe('');
  });
});
