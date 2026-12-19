import type { WordChain } from '../types';

function hashText(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** 同一个单词每次得到的选项顺序一致，避免重渲染时选项乱跳。 */
export function seededShuffle<T>(items: readonly T[], seedText: string): T[] {
  const result = [...items];
  let seed = hashText(seedText);
  for (let index = result.length - 1; index > 0; index -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function editDistance(source: string, target: string): number {
  const rows = source.length + 1;
  const cols = target.length + 1;
  const table = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0),
  );

  for (let row = 0; row < rows; row += 1) table[row][0] = row;
  for (let col = 0; col < cols; col += 1) table[0][col] = col;

  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      table[row][col] =
        source[row - 1] === target[col - 1]
          ? table[row - 1][col - 1]
          : 1 +
            Math.min(
              table[row - 1][col],
              table[row][col - 1],
              table[row - 1][col - 1],
            );
    }
  }

  return table[source.length][target.length];
}

export function getListeningOptions(
  chain: WordChain,
  wordIndex: number,
): string[] {
  const current = chain.words[wordIndex];
  const distractors = chain.words
    .filter((entry, index) => index !== wordIndex && entry.phonetic !== current.phonetic)
    .map((word) => ({
      word: word.word,
      distance: editDistance(current.word.toLowerCase(), word.word.toLowerCase()),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 2)
    .map((item) => item.word);

  return seededShuffle(
    [current.word, ...distractors],
    `${chain.id}-${current.word}-listen`,
  );
}

export function getRelationOptions(
  chain: WordChain,
  wordIndex: number,
): string[] {
  const current = chain.words[wordIndex];
  const fallbackDistractors = [
    ...new Set(
      chain.words
        .filter((_, index) => index > 0 && index !== wordIndex)
        .map((word) => word.relation)
        .filter((relation) => relation !== current.relation),
    ),
  ];

  if (wordIndex === 0) {
    const options = [
      `起点 · 最基础的 ${chain.anchor} 发音`,
      ...fallbackDistractors.slice(0, 2),
    ];
    return seededShuffle(options, `${chain.id}-${current.word}-relation-start`);
  }

  const distractors = seededShuffle(
    fallbackDistractors,
    `${chain.id}-${current.word}-relation`,
  ).slice(0, 2);

  return seededShuffle(
    [current.relation, ...distractors],
    `${chain.id}-${current.word}-relation-final`,
  );
}
