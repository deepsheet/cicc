import { allExamples } from '../data/allExamples';
import type { WordEntry } from '../types';
export const batchSize = 5;
export function startOf(words: WordEntry[], known: (word: string) => boolean) {
  const first = words.findIndex((w) => !known(w.word));
  return Math.floor(Math.max(first, 0) / batchSize) * batchSize;
}
export function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result.every((v, i) => items[i] === v))
    result.push(result.shift()!);
  return result;
}
export function sound(w: WordEntry) {
  return (
    '/' +
    w.phoneticParts
      .filter((p) => p.highlight)
      .map((p) => p.text)
      .join('') +
    '/'
  );
}
export function core(w: WordEntry) {
  return w.spellingParts
    .filter((p) => p.core)
    .map((p) => p.text)
    .join('')
    .replace(/ight$/, 'igh');
}
const examples: Record<string, string> = {
  ...allExamples,
  I: 'I waved from the hill.',
  hi: '“Hi!” I called to my friend.',
  high: 'The kite flew high above us.',
  thigh: 'My thigh hurt after the climb.',
  sigh: 'She let out a long sigh.',
  sight: 'What a beautiful sight!',
  light: 'A light came on in the tent.',
  night: 'We camped there for the night.',
  right: 'Turn right at the bridge.',
  bright: 'The stars were bright.',
  go: 'Let’s go outside.',
  so: 'It was cold, so I put on a coat.',
  no: 'No, thanks.',
  low: 'The clouds hung low.',
  slow: 'We took a slow walk.',
  snow: 'The road was covered in snow.',
  grow: 'These trees grow quickly.',
  show: 'Can you show me the way?',
  blow: 'The wind began to blow.',
  flow: 'Rivers flow into the sea.',
  all: 'All my friends are here.',
  ball: 'Catch the ball!',
  call: 'I’ll call you later.',
  fall: 'Leaves fall in autumn.',
  hall: 'Meet me in the hall.',
  shall: 'Shall we go?',
};
export function example(w: WordEntry) {
  return (
    examples[w.word] ??
    (/[.!?]$/.test(w.note) && !/[\u4e00-\u9fff]/.test(w.note) ? w.note : '')
  );
}
