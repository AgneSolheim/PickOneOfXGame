export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentError';
  }
}

interface ObjectEntry {
  object_id: string;
  stimulus?: string;
}

interface TrialEntry {
  array_size: string | number;
  target_id: string;
  obj_array: { obj_id: string }[];
}

function fail(message: string): never {
  throw new ContentError(message);
}

const MIN_WORDS = 5;
const MIN_FOILS = 5;

// DEVSPEC §3.3. Returns the word pool (object_id list) or throws ContentError.
export function parseContent(text: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return fail('Content is not valid JSON');
  }
  if (typeof data !== 'object' || data === null) return fail('Content is not an object');
  const { object_list, trial_list } = data as Record<string, unknown>;
  if (!Array.isArray(object_list) || !Array.isArray(trial_list)) {
    return fail('object_list and trial_list must be arrays');
  }
  if (object_list.length < MIN_WORDS) return fail('object_list has too few words');

  const ids = new Set<string>();
  for (const entry of object_list as ObjectEntry[]) {
    const id = entry?.object_id;
    if (typeof id !== 'string' || id === '') return fail('object_id must be a non-empty string');
    if (ids.has(id)) return fail(`Duplicate object_id: ${id}`);
    ids.add(id);
  }
  if (ids.size - 1 < MIN_FOILS) return fail('Each word needs at least 5 possible foils');

  for (const trial of trial_list as TrialEntry[]) {
    const choices = trial?.obj_array;
    if (!Array.isArray(choices)) return fail('Trial has no obj_array');
    if (Number(trial.array_size) !== choices.length) return fail('array_size differs from obj_array');
    const picked = choices.map((c) => c?.obj_id);
    if (new Set(picked).size !== picked.length) return fail('Trial choices are not distinct');
    if (picked.some((id) => !ids.has(id))) return fail('Trial uses an unknown object_id');
    if (!ids.has(trial.target_id)) return fail('Trial target is not in object_list');
    if (picked.filter((id) => id === trial.target_id).length !== 1) {
      return fail('Trial must contain its target exactly once');
    }
  }

  return [...ids];
}
