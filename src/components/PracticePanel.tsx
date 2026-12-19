import { sound } from '../lib/trail';
import { useRef, useState, type KeyboardEvent } from 'react';
import { getListeningOptions, getRelationOptions } from '../lib/practice';
import type { WordChain, WordEntry } from '../types';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  InfoIcon,
  SpeakerIcon,
} from './Icons';
import { Phonetic } from './Phonetic';
import { StageBadge } from './StageBadge';
import { WordEmoji } from './WordEmoji';

export type PracticeMode = 'listen' | 'recall' | 'relation';

const modes: Array<{ id: PracticeMode; label: string; index: string }> = [
  { id: 'listen', label: '听音选词', index: '01' },
  { id: 'recall', label: '看图回忆', index: '02' },
  { id: 'relation', label: '变形判断', index: '03' },
];

interface PracticePanelProps {
  chain: WordChain;
  current: WordEntry;
  currentIndex: number;
  mode: PracticeMode;
  onModeChange: (mode: PracticeMode) => void;
  speechSupported: boolean;
  onSpeak: () => void;
  onMastered: () => void;
  hidden: boolean;
  toggle: () => void;
}

export function PracticePanel({
  chain,
  current,
  currentIndex,
  mode,
  onModeChange,
  speechSupported,
  onSpeak,
  onMastered,
  hidden,
  toggle,
}: PracticePanelProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previous = currentIndex > 0 ? chain.words[currentIndex - 1] : undefined;

  const [listenSolved, setListenSolved] = useState(false);
  const [listenWrong, setListenWrong] = useState<string[]>([]);
  const [listenMessage, setListenMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const [recallRevealed, setRecallRevealed] = useState(false);

  const [relationSolved, setRelationSolved] = useState(false);
  const [relationWrong, setRelationWrong] = useState<string[]>([]);
  const [relationMessage, setRelationMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const listenOptions = getListeningOptions(chain, currentIndex);
  const relationOptions = getRelationOptions(chain, currentIndex);
  const startRelation = `起点 · 最基础的 ${chain.anchor} 发音`;
  const correctRelation = currentIndex === 0 ? startRelation : current.relation;

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % modes.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + modes.length) % modes.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = modes.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    onModeChange(modes[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleListenChoice = (option: string) => {
    if (listenSolved) return;
    if (option === current.word) {
      setListenSolved(true);
      setListenMessage({
        tone: 'success',
        text: `选对了！${current.word} 已加入复习计划。`,
      });
      onMastered();
      return;
    }

    setListenWrong((previousWrong) =>
      previousWrong.includes(option)
        ? previousWrong
        : [...previousWrong, option],
    );
    setListenMessage({
      tone: 'error',
      text: '再听一遍，把开头和核心发音一起听清楚。',
    });
  };

  const handleReveal = () => {
    if (recallRevealed) return;
    setRecallRevealed(true);
  };

  const handleRelationChoice = (option: string) => {
    if (relationSolved) return;
    if (option === correctRelation) {
      setRelationSolved(true);
      setRelationMessage({
        tone: 'success',
        text: `判断正确！${current.word} 已加入复习计划。`,
      });
      onMastered();
      return;
    }

    setRelationWrong((previousWrong) =>
      previousWrong.includes(option)
        ? previousWrong
        : [...previousWrong, option],
    );
    setRelationMessage({
      tone: 'error',
      text: '对比两个词的开头、结尾和核心拼写，再试一次。',
    });
  };

  return (
    <section className="practice-card" aria-labelledby="practice-title">
      <div className="practice-heading">
        <div>
          <p className="eyebrow">掌握练习</p>
          <h2 id="practice-title">确认一下，再往下走</h2>
        </div>
        <button
          className="practice-note"
          onClick={toggle}
          aria-pressed={hidden}
        >
          <EyeIcon size={16} />
          {hidden ? '显示词卡' : '隐藏词卡'}
        </button>
      </div>
      <p className="practice-subtitle">
        听音和变形题答对后自动记录。看图回忆时，请自行确认。
      </p>

      <div
        className="practice-tabs"
        role="tablist"
        aria-label="选择掌握练习方式"
      >
        {modes.map((item, index) => (
          <button
            type="button"
            role="tab"
            id={`practice-tab-${item.id}`}
            aria-selected={mode === item.id}
            aria-controls="practice-panel"
            tabIndex={mode === item.id ? 0 : -1}
            className={`practice-tab ${
              mode === item.id ? 'practice-tab--active' : ''
            }`}
            onClick={() => onModeChange(item.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            key={item.id}
          >
            <span className="practice-tab__index">{item.index}</span>
            {item.label}
          </button>
        ))}
      </div>

      <div
        className="practice-panel"
        id="practice-panel"
        role="tabpanel"
        aria-labelledby={`practice-tab-${mode}`}
      >
        {mode === 'listen' ? (
          <div className="quiz">
            <div className="quiz-top">
              <div>
                <p className="quiz-kicker">听音选词</p>
                <h3>听一听，选出刚才的单词</h3>
              </div>
              <button
                type="button"
                className="quiz-audio-button"
                onClick={onSpeak}
                disabled={!speechSupported}
              >
                <SpeakerIcon size={17} />
                播放单词
              </button>
            </div>
            {!speechSupported ? (
              <p className="inline-hint">
                当前浏览器不支持语音朗读，可以对照上方音标完成选择。
              </p>
            ) : null}

            <div className="option-list">
              {listenOptions.map((option, index) => {
                const isCorrect = option === current.word;
                const isWrong = listenWrong.includes(option);
                const classNames = [
                  'option-button',
                  listenSolved && isCorrect ? 'option-button--correct' : '',
                  isWrong ? 'option-button--wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    type="button"
                    className={classNames}
                    key={option}
                    onClick={() => handleListenChoice(option)}
                    disabled={listenSolved}
                  >
                    <span className="option-index" aria-hidden="true">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="option-word">{option}</span>
                    {listenSolved && isCorrect ? (
                      <CheckCircleIcon size={20} />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {listenMessage ? (
              <div
                className={`quiz-feedback quiz-feedback--${listenMessage.tone}`}
                aria-live="polite"
              >
                {listenMessage.tone === 'success' ? (
                  <CheckCircleIcon size={18} />
                ) : (
                  <InfoIcon size={18} />
                )}
                {listenMessage.text}
              </div>
            ) : null}
          </div>
        ) : null}

        {mode === 'recall' ? (
          <div className="quiz">
            <div className="quiz-top">
              <div>
                <p className="quiz-kicker">看图回忆</p>
                <h3>看着图和中文，把单词读出来</h3>
              </div>
            </div>

            <div className="recall-stage">
              <WordEmoji
                word={current}
                index={currentIndex}
                className="recall-emoji"
                animate
              />
              <p className="recall-meaning">{current.meaning}</p>
              <p className="recall-anchor">
                核心发音 <strong>{sound(current)}</strong>
              </p>

              {!recallRevealed ? (
                <button
                  type="button"
                  className="quiz-primary-button"
                  onClick={handleReveal}
                >
                  <EyeIcon size={18} />
                  显示答案
                </button>
              ) : (
                <div className="recall-answer">
                  <div className="recall-answer__wordline">
                    <p
                      className={
                        current.word.length >= 9
                          ? 'recall-answer__word recall-answer__word--long'
                          : 'recall-answer__word'
                      }
                    >
                      {current.word}
                    </p>
                    <StageBadge stage={current.stage} />
                  </div>
                  <Phonetic
                    parts={current.phoneticParts}
                    phonetic={current.phonetic}
                    className="phonetic--practice"
                  />
                  <p className="recall-answer__note">{current.note}</p>
                  <button
                    type="button"
                    className="quiz-audio-button"
                    onClick={onSpeak}
                    disabled={!speechSupported}
                  >
                    <SpeakerIcon size={17} />
                    听标准发音
                  </button>
                  <div
                    className="quiz-feedback quiz-feedback--success"
                    aria-live="polite"
                  >
                    <CheckCircleIcon size={18} />
                    对照发音，再读一遍。
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {mode === 'relation' ? (
          <div className="quiz">
            <div className="quiz-top">
              <div>
                <p className="quiz-kicker">变形判断</p>
                <h3>
                  {currentIndex === 0
                    ? '这是词串起点，哪一句说明是对的？'
                    : '从上一个词到当前词，改动了哪里？'}
                </h3>
              </div>
            </div>

            <div className="word-pair" aria-label="变形前后对比">
              <div className="word-pair__item">
                <span className="word-pair__caption">
                  {previous ? '上一个词' : '词串起点'}
                </span>
                <strong>{previous ? previous.word : chain.anchor}</strong>
                <StageBadge stage={previous?.stage} />
              </div>
              <span className="word-pair__arrow" aria-hidden="true">
                <ArrowRightIcon size={20} />
              </span>
              <div className="word-pair__item word-pair__item--current">
                <span className="word-pair__caption">当前词</span>
                <strong>{current.word}</strong>
                <StageBadge stage={current.stage} />
              </div>
            </div>

            <div className="option-list">
              {relationOptions.map((option, index) => {
                const isCorrect = option === correctRelation;
                const isWrong = relationWrong.includes(option);
                const classNames = [
                  'option-button option-button--text',
                  relationSolved && isCorrect ? 'option-button--correct' : '',
                  isWrong ? 'option-button--wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    type="button"
                    className={classNames}
                    key={option}
                    onClick={() => handleRelationChoice(option)}
                    disabled={relationSolved}
                  >
                    <span className="option-index" aria-hidden="true">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="option-text">{option}</span>
                    {relationSolved && isCorrect ? (
                      <CheckCircleIcon size={20} />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {relationMessage ? (
              <div
                className={`quiz-feedback quiz-feedback--${relationMessage.tone}`}
                aria-live="polite"
              >
                {relationMessage.tone === 'success' ? (
                  <CheckCircleIcon size={18} />
                ) : (
                  <InfoIcon size={18} />
                )}
                {relationMessage.text}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
