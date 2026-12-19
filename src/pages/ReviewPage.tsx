import { useEffect, useMemo, useState } from 'react';
import { chains } from '../data/dictionary';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  HomeIcon,
  InfoIcon,
  ReplayIcon,
  ShuffleIcon,
  SpeakerIcon,
} from '../components/Icons';
import { Phonetic } from '../components/Phonetic';
import { StageBadge } from '../components/StageBadge';
import { WordEmoji } from '../components/WordEmoji';
import { paths } from '../hooks/useHashRoute';
import { filterChainByStage } from '../lib/stageFilter';
import type { StageFilter } from '../lib/stageFilter';
import { cancelSpeech, isSpeechSupported, speakWord } from '../lib/speech';
import type { ReviewItem } from '../types';

interface ReviewPageProps {
  attempt: import('../hooks/useProgress').ProgressApi['attempt'];
  stageFilter: StageFilter;
  isMastered: (chainId: string, word: string) => boolean;
  due: string[];
  rate: (word: string, known: boolean) => void;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function createReviewPool(
  isMastered: (chainId: string, word: string) => boolean,
  stageFilter: StageFilter,
): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const fullChain of chains) {
    const chain = filterChainByStage(fullChain, stageFilter);
    chain.words.forEach((word, wordIndex) => {
      if (isMastered(chain.id, word.word)) {
        items.push({ chain, word, wordIndex });
      }
    });
  }
  return shuffle(items);
}

export function ReviewPage({
  attempt,
  stageFilter,
  isMastered,
  due,
  rate,
}: ReviewPageProps) {
  const [reviewOrder, setReviewOrder] = useState<ReviewItem[]>(() =>
    createReviewPool(isMastered, stageFilter)
      .filter((i) => !due.length || due.includes(i.word.word))
      .slice(0, 10),
  );
  const [hint, setHint] = useState(false);
  const [typed, setTyped] = useState('');
  const [missed, setMissed] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const speechSupported = useMemo(() => isSpeechSupported(), []);

  useEffect(() => () => cancelSpeech(), []);

  const currentItem = reviewOrder[currentIndex];
  const previousWord =
    currentItem && currentItem.wordIndex > 0
      ? currentItem.chain.words[currentItem.wordIndex - 1]
      : undefined;

  const handleSpeak = () => {
    if (!currentItem || !speechSupported) return;
    const started = speakWord(currentItem.word.word, 1);
    setSpeechError(!started);
  };

  const handleReveal = () => {
    setRevealed(true);
  };

  const handleNext = (known: boolean) => {
    if (
      typed.trim() &&
      typed.trim().toLowerCase() !== currentItem.word.word.toLowerCase()
    )
      known = false;
    if (typed.trim())
      attempt(
        currentItem.word.word,
        typed.trim().toLowerCase() !== currentItem.word.word.toLowerCase()
          ? 'miss'
          : hint
            ? 'hint'
            : 'independent',
        true,
      );
    if (hint) known = false;
    setHint(false);
    rate(currentItem.word.word, known);
    if (!known) setMissed([...missed, currentItem.word.word]);
    setTyped('');
    window.scrollTo({ top: 0, behavior: 'instant' });
    cancelSpeech();
    if (currentIndex >= reviewOrder.length - 1) {
      setFinished(true);
      return;
    }
    setCurrentIndex((index) => index + 1);
    setRevealed(false);
    setSpeechError(false);
  };

  const handleRestart = () => {
    cancelSpeech();
    setReviewOrder(
      createReviewPool(isMastered, stageFilter)
        .filter((i) =>
          missed.length
            ? missed.includes(i.word.word)
            : !due.length || due.includes(i.word.word),
        )
        .slice(0, 10),
    );
    setMissed([]);
    setTyped('');
    setCurrentIndex(0);
    setRevealed(false);
    setFinished(false);
    setSpeechError(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const suggestedChain = chains
    .map((chain) => filterChainByStage(chain, stageFilter))
    .find((chain) => chain.words.length > 0);

  return (
    <div className="page page--review">
      <header className="simple-header">
        <a href={paths.home} className="back-link" aria-label="返回首页">
          <ArrowLeftIcon size={18} />
          <span>返回</span>
        </a>
        <div className="review-header-title">
          <span className="eyebrow">REVIEW</span>
          <h1>单词复习</h1>
        </div>
        <span className="review-total">{reviewOrder.length} 词</span>
      </header>

      <main>
        {reviewOrder.length === 0 ? (
          <section
            className="empty-review"
            aria-labelledby="empty-review-title"
          >
            <span className="empty-review__icon" aria-hidden="true">
              <ShuffleIcon size={30} />
            </span>
            <p className="eyebrow">还没有复习素材</p>
            <h2 id="empty-review-title">先掌握几个词，再回来抽题</h2>
            <p>学过的单词会在一天后提醒复习，也可以随时提前练习。</p>
            <div className="empty-review__actions">
              {suggestedChain ? (
                <a
                  className="button button--primary"
                  href={paths.trail(suggestedChain.id)}
                >
                  {suggestedChain.title}
                  <ArrowRightIcon size={18} />
                </a>
              ) : null}
            </div>
          </section>
        ) : finished ? (
          <section
            className="review-finished"
            aria-labelledby="review-finished-title"
          >
            <span className="review-finished__mark" aria-hidden="true">
              <CheckCircleIcon size={40} />
            </span>
            <p className="eyebrow">本轮完成</p>
            <h2 id="review-finished-title">这一轮复习完成了</h2>
            <p>
              记住了 {reviewOrder.length - missed.length} 个，待巩固{' '}
              {missed.length} 个。
            </p>
            <div className="review-finished__actions">
              <button
                type="button"
                className="button button--primary"
                onClick={handleRestart}
              >
                <ShuffleIcon size={18} />
                {missed.length ? '重练忘记的词' : '再抽一轮'}
              </button>
              <a className="button button--secondary" href={paths.home}>
                <HomeIcon size={18} />
                返回首页
              </a>
            </div>
          </section>
        ) : currentItem ? (
          <>
            <div className="review-progress">
              <span>
                第 <strong>{currentIndex + 1}</strong> / {reviewOrder.length} 个
              </span>
              <div className="progress-track" aria-hidden="true">
                <span
                  style={{
                    width: `${((currentIndex + 1) / reviewOrder.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <article
              className="review-card"
              aria-labelledby="review-meaning"
              key={`${currentItem.chain.id}-${currentItem.word.word}`}
            >
              <div className="review-card__meta">
                <div className="review-meta-left">
                  复习 · 独立回忆
                  <StageBadge stage={currentItem.word.stage} />
                </div>
              </div>

              <div className="review-lead">
                <WordEmoji
                  word={currentItem.word}
                  index={currentItem.wordIndex}
                  className="review-emoji"
                  animate
                />
                <div>
                  <p className="meaning-label">看着图和意思，先读出来</p>
                  <h2 id="review-meaning">{currentItem.word.meaning}</h2>
                </div>
              </div>

              <details
                className="review-clue"
                onToggle={(e) => {
                  if (e.currentTarget.open && !revealed) setHint(true);
                }}
              >
                <summary>需要提示？看过提示的词将加入重练</summary>
                <span className="review-clue__label">变形线索</span>
                <p>
                  {currentItem.wordIndex === 0
                    ? `这条词串的起点，最基础的 ${currentItem.chain.anchor} 发音`
                    : '回想上一个词，再试着改变拼写'}
                </p>
                {previousWord ? (
                  <span className="review-clue__previous">
                    上一个词 <strong>{previousWord.word}</strong>
                  </span>
                ) : (
                  <span className="review-clue__previous">词串起点</span>
                )}
              </details>

              {!revealed ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleReveal();
                  }}
                >
                  <input
                    className="spell"
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder="试着拼写，或直接显示答案"
                    aria-label="拼写单词"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                  />
                  <button
                    type="submit"
                    className="button button--primary review-reveal"
                  >
                    <EyeIcon size={19} />
                    {typed.trim() ? '核对拼写' : '显示答案'}
                  </button>
                </form>
              ) : (
                <div className="review-answer" aria-live="polite">
                  <span className="review-answer__label">答案</span>
                  <h3
                    className={
                      currentItem.word.word.length >= 9
                        ? 'review-answer__word review-answer__word--long'
                        : 'review-answer__word'
                    }
                  >
                    {currentItem.word.word}
                  </h3>
                  {typed.trim() && (
                    <p>
                      {typed.trim().toLowerCase() ===
                      currentItem.word.word.toLowerCase()
                        ? '拼写正确！'
                        : '你写的是 ' + typed + '，请对照正确拼写。'}
                    </p>
                  )}
                  <Phonetic
                    parts={currentItem.word.phoneticParts}
                    phonetic={currentItem.word.phonetic}
                    className="phonetic--review"
                  />
                  <p>{currentItem.word.note}</p>
                  <div className="review-answer__audio">
                    <button
                      type="button"
                      className="button button--secondary"
                      onClick={handleSpeak}
                      disabled={!speechSupported}
                    >
                      <SpeakerIcon size={18} />
                      听发音
                    </button>
                    {!(
                      hint ||
                      (typed.trim() &&
                        typed.trim().toLowerCase() !==
                          currentItem.word.word.toLowerCase())
                    ) && (
                      <button
                        className="button button--secondary"
                        onClick={() => handleNext(false)}
                      >
                        忘了
                      </button>
                    )}
                    <button
                      type="button"
                      className="button button--primary"
                      onClick={() => handleNext(true)}
                    >
                      {hint ||
                      (typed.trim() &&
                        typed.trim().toLowerCase() !==
                          currentItem.word.word.toLowerCase())
                        ? '加入重练'
                        : '记住了'}
                      <ArrowRightIcon size={18} />
                    </button>
                  </div>
                  {!speechSupported ? (
                    <div className="inline-warning" role="status">
                      <InfoIcon size={17} />
                      当前浏览器不支持语音朗读，请对照音标自己读一遍。
                    </div>
                  ) : null}
                  {speechSupported && speechError ? (
                    <div className="inline-warning" role="status">
                      <InfoIcon size={17} />
                      语音暂时没有启动成功，请再试一次。
                    </div>
                  ) : null}
                </div>
              )}
            </article>

            <div className="review-footer-hint">
              <ReplayIcon size={15} />
              忘记的词可在本轮结束后重练
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
