import type { WordChain, WordEntry } from '../types';

export interface ChainMapWord {
  word: WordEntry;
  index: number;
}

export interface ChainMapGroup {
  key: string;
  words: ChainMapWord[];
}

/**
 * 取一个单词的核心拼写（如 igh、ie、ow），统一转小写，
 * 让 I 与 hi 都归到 i 家族。
 */
export function getCoreSpelling(word: WordEntry): string {
  const core = word.spellingParts
    .filter((part) => part.core)
    .map((part) => part.text)
    .join('');
  return (core || word.word).toLowerCase();
}

/**
 * 词图分组：把核心拼写相同的词排在一起，
 * 组与组按首次出现的顺序排列，组内保持学习顺序。
 */
export function groupWordsByCoreSpelling(chain: WordChain): ChainMapGroup[] {
  const groups: ChainMapGroup[] = [];
  const byKey = new Map<string, ChainMapGroup>();

  chain.words.forEach((word, index) => {
    const key = getCoreSpelling(word);
    let group = byKey.get(key);
    if (!group) {
      group = { key, words: [] };
      byKey.set(key, group);
      groups.push(group);
    }
    group.words.push({ word, index });
  });

  return groups;
}
