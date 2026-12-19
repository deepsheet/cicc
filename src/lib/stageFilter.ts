import { example } from './trail';
import { WORD_STAGES } from '../types';
import type { RelationType, WordChain, WordStage } from '../types';

export type StageFilter = 'all' | WordStage;

export const STAGE_FILTER_KEY = 'word-chain-stage-filter-v1';

export function isStageFilter(value: unknown): value is StageFilter {
  return (
    value === 'all' ||
    (typeof value === 'string' && WORD_STAGES.includes(value as WordStage))
  );
}

export function loadStageFilter(): StageFilter {
  if (typeof window === 'undefined') return 'all';
  try {
    const stored = window.localStorage.getItem(STAGE_FILTER_KEY);
    return isStageFilter(stored) ? stored : 'all';
  } catch {
    return 'all';
  }
}

export function saveStageFilter(filter: StageFilter): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STAGE_FILTER_KEY, filter);
  } catch {
    // 隐私模式或存储空间不足时忽略，筛选仍在本次会话内生效。
  }
}

/** 按筛选后的相邻单词重新描述拼写变化。 */
function describeChange(
  from: string,
  to: string,
): { text: string; type: RelationType } {
  let start = 0;
  let end = 0;
  from = from.toLowerCase();
  to = to.toLowerCase();
  while (start < Math.min(from.length, to.length) && from[start] === to[start])
    start += 1;
  while (
    end < Math.min(from.length, to.length) - start &&
    from.at(-end - 1) === to.at(-end - 1)
  )
    end += 1;
  const oldPart = from.slice(start, from.length - end);
  const nextPart = to.slice(start, to.length - end);

  if (!oldPart) {
    if (start === 0) return { text: `开头加 ${nextPart}`, type: 'add-prefix' };
    if (end === 0) return { text: `末尾加 ${nextPart}`, type: 'add-suffix' };
    return { text: `中间加 ${nextPart}`, type: 'replace-spelling' };
  }
  if (!nextPart) return { text: `去掉 ${oldPart}`, type: 'replace-spelling' };

  const text = `把 ${oldPart} 换成 ${nextPart}`;
  if (start === 0) return { text, type: 'replace-prefix' };
  if (end > 0 && oldPart.length === 1 && nextPart.length === 1)
    return { text, type: 'replace-letter' };
  return {
    text,
    type:
      nextPart.length > oldPart.length ? 'replace-and-add' : 'replace-spelling',
  };
}

/**
 * 按学段过滤词串，并让过滤后的首个词作为起点、
 * 跳跃后的相邻词重新生成拼写变化说明，避免引用其他学段的单词。
 */
export function filterChainByStage(
  chain: WordChain,
  stage: StageFilter,
): WordChain {
  if (stage === 'all') return chain;
  const words = chain.words.filter((word) => word.stage === stage);
  if (!words.length) return { ...chain, words: [] };

  const adjusted = words.map((word, index) => {
    const sourceIndex = chain.words.indexOf(word);
    if (index === 0) {
      if (word.relationType === 'start') return word;
      return {
        ...word,
        relation: '起点',
        relationType: 'start' as const,
        note: example(word) || `当前学段的起点，先读准核心音 ${chain.anchor}`,
      };
    }
    const previous = words[index - 1];
    if (chain.words[sourceIndex - 1] === previous) return word;
    const change = describeChange(previous.word, word.word);
    return {
      ...word,
      note:
        /[a-z]/i.test(word.note) && !/[一-龥]/.test(word.note)
          ? word.note
          : change.text,
      relation: change.text,
      relationType: change.type,
    };
  });

  return {
    ...chain,
    title:
      adjusted.length === 1
        ? adjusted[0].word
        : '从 ' + adjusted[0].word + ' 到 ' + adjusted.at(-1)!.word,
    words: adjusted,
  };
}
