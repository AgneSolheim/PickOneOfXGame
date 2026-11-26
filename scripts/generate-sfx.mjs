// Dev-only: writes the three short UI sound effects as 16-bit mono WAV files.
//   success.wav: happy rising chime (correct answer)
//   sad.wav:     soft falling "wah-wah" (wrong answer, round not passed)
//   fanfare.wav: short fanfare with fireworks sparkles (round passed, set complete)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'audios');
mkdirSync(out, { recursive: true });

const RATE = 22050;

const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5 };

// Fixed pseudo-random sequence so the files are reproducible.
let seed = 12345;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const HARMONICS = {
  sine: [1],
  bell: [1, 0.35, 0.15],
  brass: [1, 0.6, 0.4, 0.25, 0.15],
};

// One note: pitch glides from `freq` to `to`, with a quick attack and a smooth release.
function addNote(mix, { freq, to = freq, at, ms, gain = 0.3, tone = 'sine', vibrato = 0 }) {
  const start = Math.floor((RATE * at) / 1000);
  const n = Math.floor((RATE * ms) / 1000);
  const parts = HARMONICS[tone];
  const norm = parts.reduce((x, y) => x + y, 0);
  let phase = 0;
  for (let i = 0; i < n && start + i < mix.length; i++) {
    const t = i / n;
    const f = (freq + (to - freq) * t) * (1 + vibrato * Math.sin((2 * Math.PI * 6 * i) / RATE));
    phase += (2 * Math.PI * f) / RATE;
    const env = Math.min(1, i / 150) * Math.pow(1 - t, 1.5);
    let s = 0;
    parts.forEach((a, h) => (s += a * Math.sin(phase * (h + 1))));
    mix[start + i] += (s / norm) * gain * env;
  }
}

// A firework: a rising whistle, then a burst of crackle and sparkle.
function addFirework(mix, at, base) {
  addNote(mix, { freq: base, to: base * 2, at, ms: 140, gain: 0.1 });
  const burst = Math.floor((RATE * (at + 140)) / 1000);
  const len = Math.floor(RATE * 0.22);
  for (let i = 0; i < len && burst + i < mix.length; i++) {
    const env = Math.pow(1 - i / len, 2.5);
    const crackle = rand() < 0.25 ? rand() * 2 - 1 : 0;
    mix[burst + i] += crackle * 0.22 * env;
  }
  for (let k = 0; k < 3; k++) {
    addNote(mix, { freq: base * (3 + k), to: base * (2.5 + k), at: at + 140 + k * 40, ms: 160, gain: 0.07, tone: 'bell' });
  }
}

function wav(totalMs, build) {
  const mix = new Float32Array(Math.floor((RATE * totalMs) / 1000));
  build(mix);
  const peak = mix.reduce((m, v) => Math.max(m, Math.abs(v)), 0.001);
  const scale = Math.min(1, 0.6 / peak);
  const data = Buffer.alloc(mix.length * 2);
  mix.forEach((s, i) => data.writeInt16LE(Math.round(s * scale * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const success = wav(700, (mix) => {
  addNote(mix, { freq: NOTE.C5, at: 0, ms: 150, tone: 'bell' });
  addNote(mix, { freq: NOTE.E5, at: 110, ms: 150, tone: 'bell' });
  addNote(mix, { freq: NOTE.G5, at: 220, ms: 150, tone: 'bell' });
  addNote(mix, { freq: NOTE.C6, at: 330, ms: 360, tone: 'bell' });
});

const sad = wav(900, (mix) => {
  addNote(mix, { freq: NOTE.E4, to: NOTE.D4, at: 0, ms: 380, gain: 0.35, vibrato: 0.01 });
  addNote(mix, { freq: NOTE.D4, to: NOTE.C4 * 0.94, at: 380, ms: 520, gain: 0.35, vibrato: 0.015 });
});

const fanfare = wav(2600, (mix) => {
  [0, 170, 340].forEach((at) => addNote(mix, { freq: NOTE.G4, at, ms: 150, gain: 0.3, tone: 'brass' }));
  addNote(mix, { freq: NOTE.C5, at: 510, ms: 330, gain: 0.3, tone: 'brass' });
  addNote(mix, { freq: NOTE.E5, at: 860, ms: 170, gain: 0.3, tone: 'brass' });
  addNote(mix, { freq: NOTE.C5, at: 1030, ms: 170, gain: 0.3, tone: 'brass' });
  [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((freq) =>
    addNote(mix, { freq, at: 1200, ms: 1300, gain: 0.2, tone: 'brass', vibrato: 0.004 }),
  );
  [900, 1350, 1650, 1950].forEach((at, i) => addFirework(mix, at, 500 + i * 130));
});

writeFileSync(join(out, 'success.wav'), success);
writeFileSync(join(out, 'sad.wav'), sad);
writeFileSync(join(out, 'fanfare.wav'), fanfare);
console.log('Wrote success.wav, sad.wav and fanfare.wav to', out);
