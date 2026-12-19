import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FollowReadButton } from '../components/FollowReadButton';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  InfoIcon,
  SlowIcon,
  SpeakerIcon,
} from '../components/Icons';
import { LetterBlocks } from '../components/LetterBlocks';
import { LetterTransformation } from '../components/LetterTransformation';
import { Phonetic } from '../components/Phonetic';
import { StageBadge } from '../components/StageBadge';
import { WordEmoji } from '../components/WordEmoji';
import { PracticePanel, type PracticeMode } from '../components/PracticePanel';
import { sound } from '../lib/trail';
import { navigate, paths } from '../hooks/useHashRoute';
import { cancelSpeech, isSpeechSupported, speakWord } from '../lib/speech';
import type { WordChain } from '../types';

interface LearnPageProps {
  chain: WordChain;
  word: string;
  autoSpeak: boolean;
  isMastered: (chainId: string, word: string) => boolean;
  rate: (word: string, known: boolean) => void;
  onMarkMastered: (chainId: string, word: string) => void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function LearnPage({
  chain,
  word,
  autoSpeak,
  isMastered,
  onMarkMastered,
  rate,
}: LearnPageProps) {
  const wordIndex = Math.max(
    0,
    chain.words.findIndex(
      (entry) => entry.word.toLowerCase() === word.toLowerCase(),
    ),
  );
  const [hidden, setHidden] = useState(false);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('listen');
  const [speechRuntimeError, setSpeechRuntimeError] = useState(false);
  const speechSupported = useMemo(() => isSpeechSupported(), []);
  const autoSpeakTimerRef = useRef<number | null>(null);

  const clearPendingAutoSpeak = useCallback(() => {
    if (autoSpeakTimerRef.current === null) return;
    window.clearTimeout(autoSpeakTimerRef.current);
    autoSpeakTimerRef.current = null;
  }, []);

  const currentWord = chain.words[wordIndex];
  const previousWord = wordIndex > 0 ? chain.words[wordIndex - 1] : undefined;
  const nextWord =
    wordIndex < chain.words.length - 1 ? chain.words[wordIndex + 1] : undefined;
  const mastered = isMastered(chain.id, currentWord.word);
  const spellingClass =
    currentWord.word.length >= 10
      ? 'word-spelling word-spelling--long'
      : currentWord.word.length >= 8
        ? 'word-spelling word-spelling--medium'
        : 'word-spelling';

  const handleSpeak = useCallback(
    (rate = 1) => {
      clearPendingAutoSpeak();
      if (!speechSupported) return;
      const started = speakWord(currentWord.word, rate);
      setSpeechRuntimeError(!started);
    },
    [clearPendingAutoSpeak, currentWord.word, speechSupported],
  );

  useEffect(() => {
    cancelSpeech();
    if ((hidden && practiceMode === 'recall') || !autoSpeak || !speechSupported)
      return;

    const timer = window.setTimeout(() => {
      autoSpeakTimerRef.current = null;
      const started = speakWord(currentWord.word, 1);
      if (!started) setSpeechRuntimeError(true);
    }, 220);
    autoSpeakTimerRef.current = timer;

    // 用户在自动朗读开始前先操作时，优先跟随用户的手动操作。
    const cancelOnInteraction = () => clearPendingAutoSpeak();
    window.addEventListener('pointerdown', cancelOnInteraction, {
      capture: true,
      once: true,
    });

    return () => {
      window.clearTimeout(timer);
      if (autoSpeakTimerRef.current === timer) autoSpeakTimerRef.current = null;
      window.removeEventListener('pointerdown', cancelOnInteraction, {
        capture: true,
      });
    };
  }, [
    clearPendingAutoSpeak,
    currentWord.word,
    autoSpeak,
    speechSupported,
    hidden,
    practiceMode,
  ]);

  useEffect(() => () => cancelSpeech(), []);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [wordIndex]);

  const finishWord = (again: boolean) => {
    onMarkMastered(chain.id, currentWord.word);
    if (again) rate(currentWord.word, false);
    cancelSpeech();
    navigate(paths.learn(chain.id));
  };

  return (
    <div className="page page--learn">
      <header className="learn-header">
        <div className="learn-topbar">
          <a
            className="back-link"
            href={paths.learn(chain.id)}
            aria-label="返回整组单词表"
          >
            <ArrowLeftIcon size={18} />
            <span>词表</span>
          </a>

          <div className="learn-heading">
            <span className="chain-chip">{chain.anchor}</span>
            <h1>{chain.title}</h1>
          </div>

          <div
            className="learn-count"
            aria-label={`进度 ${wordIndex + 1}/${chain.words.length}`}
          >
            <strong>
              {wordIndex + 1}
              <span>/{chain.words.length}</span>
            </strong>
            <small>进度</small>
          </div>
        </div>

        <div
          className={
            chain.words.length > 30
              ? 'learn-stepbar learn-stepbar--dense'
              : 'learn-stepbar'
          }
          aria-hidden="true"
        >
          {chain.words.map((word, index) => {
            const wordIsMastered = isMastered(chain.id, word.word);
            return (
              <span
                className={[
                  'learn-step',
                  index === wordIndex ? 'learn-step--current' : '',
                  wordIsMastered ? 'learn-step--mastered' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                key={word.word}
              />
            );
          })}
        </div>
      </header>

      <main className={hidden ? 'learn-main blind' : 'learn-main'}>
        <article className="word-card" aria-labelledby="current-word">
          <div className="word-card__meta">
            <div className="word-meta-left">
              <div className="word-nav" role="group" aria-label="切换单词">
                {previousWord ? (
                  <a
                    className="word-nav__btn"
                    href={paths.word(chain.id, previousWord.word)}
                    aria-label={`上一个单词：${previousWord.word}`}
                    title={`上一个单词：${previousWord.word}`}
                  >
                    <ArrowLeftIcon size={13} />
                    <span className="word-nav__label">上一个</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="word-nav__btn"
                    disabled
                    aria-label="已经是第一个单词"
                    title="已经是第一个单词"
                  >
                    <ArrowLeftIcon size={13} />
                    <span className="word-nav__label">上一个</span>
                  </button>
                )}
                <span className="word-position">
                  第 {String(wordIndex + 1).padStart(2, '0')} 个词
                </span>
                {nextWord ? (
                  <a
                    className="word-nav__btn"
                    href={paths.word(chain.id, nextWord.word)}
                    aria-label={`下一个单词：${nextWord.word}`}
                    title={`下一个单词：${nextWord.word}`}
                  >
                    <span className="word-nav__label">下一个</span>
                    <ArrowRightIcon size={13} />
                  </a>
                ) : (
                  <button
                    type="button"
                    className="word-nav__btn"
                    disabled
                    aria-label="已经是最后一个单词"
                    title="已经是最后一个单词"
                  >
                    <span className="word-nav__label">下一个</span>
                    <ArrowRightIcon size={13} />
                  </button>
                )}
              </div>
              <StageBadge stage={currentWord.stage} />
            </div>
            <span
              className={`mastery-pill ${mastered ? 'mastery-pill--done' : ''}`}
            >
              {mastered ? <CheckIcon size={14} /> : null}
              {mastered ? '已学习' : '待学习'}
            </span>
          </div>

          <div className="word-lead">
            <WordEmoji
              key={`${chain.id}-${currentWord.word}-emoji`}
              word={currentWord}
              index={wordIndex}
              className="emoji-tile"
              animate
            />
            <div className="meaning-copy">
              <p className="meaning-label">中文意思</p>
              <p className="meaning">{currentWord.meaning}</p>
              <p className="word-note">{currentWord.note}</p>
            </div>
          </div>

          <div className="word-display">
            <h2 className={spellingClass} id="current-word">
              {currentWord.word}
            </h2>
            <p className="phonetic-line">
              <span className="phonetic-label">音标</span>
              <span className="phonetic-wrap">
                <span className="phonetic-core-dot" aria-hidden="true" />
                <span className="phonetic-caption">核心音高亮</span>
              </span>
            </p>
            <div className="word-phonetic-row">
              <Phonetic
                parts={currentWord.phoneticParts}
                phonetic={currentWord.phonetic}
                className="phonetic--hero"
              />
              <span className="word-anchor">{sound(currentWord)}</span>
            </div>
          </div>

          <div className="audio-actions">
            <button
              type="button"
              className="audio-button"
              onClick={() => handleSpeak(1)}
              disabled={!speechSupported}
            >
              <SpeakerIcon size={18} />
              <span>朗读</span>
            </button>
            <button
              type="button"
              className="audio-button"
              onClick={() => handleSpeak(0.7)}
              disabled={!speechSupported}
            >
              <SlowIcon size={18} />
              <span>
                慢速 <small>0.7×</small>
              </span>
            </button>
            <FollowReadButton
              key={`${chain.id}-${currentWord.word}-follow`}
              word={currentWord.word}
              speechSupported={speechSupported}
              onSpeakStandard={() => handleSpeak(1)}
            />
          </div>

          {!speechSupported ? (
            <div className="inline-warning" role="status">
              <InfoIcon size={17} />
              当前浏览器不支持语音朗读。可以对照音标自己读，学习与进度记录仍可正常使用。
            </div>
          ) : null}
          {speechSupported && speechRuntimeError ? (
            <div className="inline-warning" role="status">
              <InfoIcon size={17} />
              语音暂时没有启动成功。请再点一次朗读，或检查系统声音设置。
            </div>
          ) : null}

          <LetterTransformation current={currentWord} previous={previousWord} />
          <LetterBlocks chain={chain} current={currentWord} />
        </article>

        <PracticePanel
          hidden={hidden}
          toggle={() => setHidden(!hidden)}
          key={`${chain.id}-${currentWord.word}`}
          chain={chain}
          current={currentWord}
          currentIndex={wordIndex}
          mode={practiceMode}
          onModeChange={setPracticeMode}
          speechSupported={speechSupported}
          onSpeak={() => handleSpeak(1)}
          onMastered={() => onMarkMastered(chain.id, currentWord.word)}
        />

        <nav className="learn-actions" aria-label="单词学习操作">
          <a
            className="button button--secondary learn-prev"
            href={paths.learn(chain.id)}
          >
            <ArrowLeftIcon size={18} />
            词表
          </a>
          <button
            className="button button--secondary later"
            onClick={() => finishWord(true)}
          >
            稍后再练
          </button>
          <button
            type="button"
            className="button button--primary learn-next"
            onClick={() => finishWord(false)}
          >
            <CheckCircleIcon size={19} />
            {mastered ? '已学会' : '记住了'}
          </button>
        </nav>

        <p className="learn-footnote">
          {autoSpeak
            ? '自动朗读已开启，也可以随时手动重听。'
            : '自动朗读已关闭。'}{' '}
          学完这个词会回到整组词表，再挑下一个不熟的词；「稍后再练」会立即加入待复习。
        </p>
      </main>
    </div>
  );
}
