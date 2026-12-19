import { useLayoutEffect, useCallback, useEffect, useState } from 'react';
import { chains } from '../data/dictionary';
import { loadProgress, saveProgress, STORAGE_KEY } from '../lib/storage';
import type { ProgressState } from '../types';

export interface ProgressApi {
  progress: ProgressState;
  checkpoint: (resume: ProgressState['resume']) => void;
  attempt: (
    word: string,
    kind: import('../types').Attempt['kind'],
    review: boolean,
  ) => void;
  autoSpeak: boolean;
  totalMastered: number;
  due: string[];
  rate: (word: string, known: boolean) => void;
  toggleAutoSpeak: () => void;
  markMastered: (chainId: string, word: string) => void;
  resetMastered: () => void;
  isMastered: (chainId: string, word: string) => boolean;
  getMasteredCount: (chainId: string) => number;
}

export function useProgress(): ProgressApi {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useLayoutEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setProgress(loadProgress());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleAutoSpeak = useCallback(() => {
    setProgress((current) => ({
      ...current,
      settings: {
        ...current.settings,
        autoSpeak: !current.settings.autoSpeak,
      },
    }));
  }, []);

  const markMastered = useCallback((chainId: string, word: string) => {
    setProgress((current) => {
      const chain = chains.find((item) => item.id === chainId);
      if (!chain || !chain.words.some((entry) => entry.word === word)) {
        return current;
      }
      const mastered = current.chains[chainId]?.mastered ?? [];
      if (mastered.includes(word)) return current;

      return {
        ...current,
        reviews: {
          ...current.reviews,
          [word]: { level: 0, due: Date.now() + 86400000 },
        },
        chains: {
          ...current.chains,
          [chainId]: { mastered: [...mastered, word] },
        },
      };
    });
  }, []);

  const resetMastered = useCallback(() => {
    setProgress((current) => ({
      version: 1,
      chains: Object.fromEntries(
        chains.map((chain) => [chain.id, { mastered: [] }]),
      ),
      // 重置学习记录，但保留用户对自动朗读的选择。
      settings: current.settings,
    }));
  }, []);

  const isMastered = useCallback(
    (chainId: string, word: string) =>
      progress.chains[chainId]?.mastered.includes(word) ?? false,
    [progress],
  );

  const getMasteredCount = useCallback(
    (chainId: string) => progress.chains[chainId]?.mastered.length ?? 0,
    [progress],
  );

  const totalMastered = chains.reduce(
    (total, chain) => total + (progress.chains[chain.id]?.mastered.length ?? 0),
    0,
  );

  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const due = Object.values(progress.chains)
    .flatMap((c) => c.mastered)
    .filter(
      (w) => (progress.reviews?.[w]?.due ?? 0) <= Math.max(now, Date.now()),
    );
  const rate = (word: string, known: boolean) => {
    const time = Date.now();
    setProgress((current) => {
      const old = current.reviews?.[word];
      const level = known
        ? Math.min(5, (old?.level ?? 0) + (old && old.due <= time ? 1 : 0))
        : -1;
      const due = known
        ? Math.max(
            old?.due ?? 0,
            time + [1, 3, 7, 14, 30, 60][level] * 86400000,
          )
        : time;
      return {
        ...current,
        reviews: { ...current.reviews, [word]: { level, due } },
      };
    });
  };
  const checkpoint = useCallback(
    (resume: ProgressState['resume']) => setProgress((s) => ({ ...s, resume })),
    [],
  );
  const attempt = useCallback(
    (
      word: string,
      kind: import('../types').Attempt['kind'],
      review: boolean,
    ) => {
      const time = Date.now();
      setProgress((s) => ({
        ...s,
        attempts: [...(s.attempts ?? []), { word, kind, review, time }].slice(
          -1500,
        ),
      }));
    },
    [],
  );
  return {
    progress,
    attempt,
    checkpoint,
    due,
    rate,
    autoSpeak: progress.settings.autoSpeak,
    totalMastered,
    toggleAutoSpeak,
    markMastered,
    resetMastered,
    isMastered,
    getMasteredCount,
  };
}
