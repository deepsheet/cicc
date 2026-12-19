import { chains } from '../data/dictionary';
import type { ChainProgress, ProgressState } from '../types';

export const STORAGE_KEY = 'word-chain-progress-v1';

export function createInitialProgress(): ProgressState {
  return {
    version: 1,
    chains: Object.fromEntries(
      chains.map((chain) => [chain.id, { mastered: [] }]),
    ) as Record<string, ChainProgress>,
    settings: { autoSpeak: true },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 只接受当前版本、当前词表中存在的单词，顺带清理重复值和脏数据。
 */
export function sanitizeProgress(raw: unknown): ProgressState {
  const initial = createInitialProgress();
  if (!isRecord(raw) || raw.version !== 1) return initial;

  const rawChains = isRecord(raw.chains) ? raw.chains : {};
  const nextChains: Record<string, ChainProgress> = {};

  for (const chain of chains) {
    const candidate = rawChains[chain.id];
    const validWords = new Set(chain.words.map((entry) => entry.word));
    const mastered =
      isRecord(candidate) && Array.isArray(candidate.mastered)
        ? Array.from(
            new Set(
              candidate.mastered.filter(
                (word): word is string =>
                  typeof word === 'string' && validWords.has(word),
              ),
            ),
          )
        : [];
    nextChains[chain.id] = { mastered };
  }

  const reviews: NonNullable<ProgressState['reviews']> = {};
  if (isRecord(raw.reviews))
    for (const { mastered } of Object.values(nextChains))
      for (const word of mastered) {
        const r = raw.reviews[word];
        if (
          isRecord(r) &&
          typeof r.due === 'number' &&
          Number.isFinite(r.due) &&
          typeof r.level === 'number' &&
          Number.isInteger(r.level) &&
          r.level >= -1 &&
          r.level <= 5
        )
          reviews[word] = { due: r.due, level: r.level };
      }
  const r = raw.resume;
  const resume =
    isRecord(r) &&
    typeof r.id === 'string' &&
    typeof r.stage === 'string' &&
    typeof r.offset === 'number' &&
    Number.isInteger(r.offset) &&
    typeof r.index === 'number' &&
    Number.isInteger(r.index) &&
    ['learn', 'build', 'recall'].includes(String(r.phase))
      ? (r as ProgressState['resume'])
      : undefined;
  const valid = new Set(chains.flatMap((c) => c.words.map((w) => w.word)));
  const attempts = Array.isArray(raw.attempts)
    ? raw.attempts
        .filter(
          (a) =>
            isRecord(a) &&
            typeof a.word === 'string' &&
            valid.has(a.word) &&
            typeof a.time === 'number' &&
            Number.isFinite(a.time) &&
            typeof a.review === 'boolean' &&
            ['independent', 'hint', 'miss'].includes(String(a.kind)),
        )
        .slice(-1500)
    : [];
  const rawSettings = isRecord(raw.settings) ? raw.settings : {};
  return {
    version: 1,
    chains: nextChains,
    resume,
    attempts,
    reviews,
    settings: {
      autoSpeak:
        typeof rawSettings.autoSpeak === 'boolean'
          ? rawSettings.autoSpeak
          : true,
    },
  };
}

export function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return createInitialProgress();
    return sanitizeProgress(JSON.parse(stored));
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // 隐私模式或存储空间不足时，应用仍可继续使用，只是无法持久化。
  }
}
