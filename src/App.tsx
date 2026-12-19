import { TrailPage } from './pages/TrailPage';
import { useEffect } from 'react';
import { chains, getChain } from './data/dictionary';
import { useHashRoute } from './hooks/useHashRoute';
import { useProgress } from './hooks/useProgress';
import { useStageFilter } from './hooks/useStageFilter';
import { filterChainByStage } from './lib/stageFilter';
import { CompletePage } from './pages/CompletePage';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ReviewPage } from './pages/ReviewPage';
import { WordListPage } from './pages/WordListPage';

export default function App() {
  const route = useHashRoute();
  const progress = useProgress();
  const { stageFilter, setStageFilter } = useStageFilter();
  const visibleDue =
    stageFilter === 'all'
      ? progress.due
      : progress.due.filter((word) =>
          chains.some((chain) =>
            chain.words.some(
              (entry) => entry.word === word && entry.stage === stageFilter,
            ),
          ),
        );

  useEffect(() => {
    if (route.name === 'home') {
      document.title = '词串串 · 用发音串起单词';
    } else if (route.name === 'review') {
      document.title = '单词复习 · 词串串';
    } else {
      const chain = getChain(route.chainId);
      document.title = chain
        ? `${chain.title} · 词串串`
        : '没有找到词串串 · 词串串';
    }
  }, [route]);

  if (route.name === 'home') {
    return (
      <HomePage
        resume={progress.progress.resume}
        attempts={progress.progress.attempts ?? []}
        stageFilter={stageFilter}
        onStageFilterChange={setStageFilter}
        due={visibleDue}
        isMastered={progress.isMastered}
        autoSpeak={progress.autoSpeak}
        totalMastered={progress.totalMastered}
        getMasteredCount={progress.getMasteredCount}
        onToggleAutoSpeak={progress.toggleAutoSpeak}
        onResetProgress={progress.resetMastered}
      />
    );
  }

  if (route.name === 'review') {
    return (
      <ReviewPage
        attempt={progress.attempt}
        key={stageFilter}
        stageFilter={stageFilter}
        due={visibleDue}
        rate={progress.rate}
        isMastered={progress.isMastered}
      />
    );
  }

  const chain = getChain(route.chainId);
  if (!chain) return <NotFoundPage />;
  const activeChain = filterChainByStage(chain, stageFilter);

  if (route.name === 'trail' && activeChain.words.length)
    return (
      <TrailPage
        key={chain.id + stageFilter + route.start}
        chain={activeChain}
        stage={stageFilter}
        start={route.start}
        progress={progress}
      />
    );
  if (route.name === 'complete' && activeChain.words.length > 0) {
    return (
      <CompletePage
        chain={activeChain}
        stageFilter={stageFilter}
        isMastered={progress.isMastered}
      />
    );
  }

  const routeWord = route.name === 'learn' ? route.word : undefined;
  const selectedWord = routeWord
    ? activeChain.words.find(
        (entry) => entry.word.toLowerCase() === routeWord.toLowerCase(),
      )
    : undefined;

  if (!selectedWord) {
    return (
      <WordListPage
        key={`wordlist-${chain.id}-${stageFilter}`}
        chain={activeChain}
        stageFilter={stageFilter}
        due={visibleDue}
        isMastered={progress.isMastered}
      />
    );
  }

  return (
    <LearnPage
      key={`${chain.id}-${stageFilter}-${selectedWord.word}`}
      chain={activeChain}
      word={selectedWord.word}
      autoSpeak={progress.autoSpeak}
      isMastered={progress.isMastered}
      rate={progress.rate}
      onMarkMastered={progress.markMastered}
    />
  );
}
