import { chains } from '../data/dictionary';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  HomeIcon,
  ReplayIcon,
} from '../components/Icons';
import { Phonetic } from '../components/Phonetic';
import { StageBadge } from '../components/StageBadge';
import { WordEmoji } from '../components/WordEmoji';
import { paths } from '../hooks/useHashRoute';
import { filterChainByStage } from '../lib/stageFilter';
import type { StageFilter } from '../lib/stageFilter';
import type { WordChain } from '../types';

interface CompletePageProps {
  chain: WordChain;
  stageFilter: StageFilter;
  isMastered: (chainId: string, word: string) => boolean;
}

export function CompletePage({
  chain,
  stageFilter,
  isMastered,
}: CompletePageProps) {
  const masteredCount = chain.words.filter((word) =>
    isMastered(chain.id, word.word),
  ).length;
  const stagedChains = chains
    .map((item) => filterChainByStage(item, stageFilter))
    .filter((item) => item.words.length > 0);
  const chainIndex = stagedChains.findIndex((item) => item.id === chain.id);
  // 当前学段下只有一条词串时，不再显示“下一组词串”。
  const nextChain =
    stagedChains.length > 1 && chainIndex >= 0
      ? stagedChains[(chainIndex + 1) % stagedChains.length]
      : undefined;

  return (
    <div className="page page--complete">
      <header className="simple-header">
        <a href={paths.home} className="back-link" aria-label="返回首页">
          <ArrowLeftIcon size={18} />
          <span>首页</span>
        </a>
        <span className="chain-chip">{chain.anchor}</span>
      </header>

      <main>
        <section className="complete-hero" aria-labelledby="complete-title">
          <div className="complete-emblem" aria-hidden="true">
            <CheckIcon size={34} />
          </div>
          <p className="eyebrow">{chain.anchor} · 词串完成</p>
          <h1 id="complete-title">这条词串学完了</h1>
          <p className="complete-subtitle">{chain.title}</p>
          <p className="complete-count">
            <strong>{masteredCount}</strong> / {chain.words.length} 个词已学习
          </p>
        </section>

        <section className="review-list-section" aria-labelledby="word-review-title">
          <div className="section-heading">
            <div>
              <h2 id="word-review-title">词串回顾</h2>
              <p>从起点到终点，再看一眼这条词链。</p>
            </div>
          </div>

          <ol className="word-review-list">
            {chain.words.map((word, index) => {
              const mastered = isMastered(chain.id, word.word);
              return (
                <li className="word-review-item" key={word.word}>
                  <span className="word-review-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <WordEmoji
                    word={word}
                    index={index}
                    className="word-review-emoji"
                  />
                  <div className="word-review-copy">
                    <div className="word-review-wordline">
                      <strong>{word.word}</strong>
                      <StageBadge stage={word.stage} />
                      <Phonetic
                        parts={word.phoneticParts}
                        phonetic={word.phonetic}
                        className="phonetic--row"
                      />
                    </div>
                    <span>{word.meaning}</span>
                  </div>
                  <span
                    className={`word-review-status ${
                      mastered ? 'word-review-status--done' : ''
                    }`}
                  >
                    {mastered ? <CheckIcon size={13} /> : null}
                    {mastered ? '已学习' : '未学习'}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="complete-actions">
          <a className="button button--primary" href={paths.learn(chain.id)}>
            <ReplayIcon size={18} />
            再学一遍
          </a>
          <a className="button button--secondary" href={paths.home}>
            <HomeIcon size={18} />
            返回首页
          </a>
          {nextChain ? (
            <a
              className="button button--secondary"
              href={paths.learn(nextChain.id)}
            >
              下一组词串
              <ArrowRightIcon size={18} />
            </a>
          ) : null}
        </div>
        {nextChain ? (
          <p className="next-chain-hint">
            下一条：<strong>{nextChain.title}</strong>
          </p>
        ) : null}
      </main>
    </div>
  );
}
